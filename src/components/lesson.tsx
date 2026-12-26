import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Check, RotateCcw, Volume2 } from "lucide-react";
import { activePacks, getPackById, type Dialogue, type Pack, type Phrase } from "@/data";
import { resolveAssetUrl } from "@/lib/assets";
import { trackEvent } from "@/lib/tracking";
import {
  createDefaultProgress,
  createDefaultStore,
  getDueSm2Items,
  loadStudyStore,
  recordSm2Error,
  reviewSm2Item,
  saveStudyStore,
  type AudioSpeed,
  type PackProgress,
  type StudyPhase,
  type StudyStore,
} from "@/lib/storage";

const MATCH_ROUND_SIZE = 6;

/** Hash determinístico simples para embaralhamento estável por ID (evita re-embaralhar e hydration mismatch). */
function hashSeed(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function seededShuffle<T>(items: T[], seed: string): T[] {
  const next = [...items];
  let state = hashSeed(seed) || 1;
  for (let i = next.length - 1; i > 0; i--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = state % (i + 1);
    const tmp = next[i];
    next[i] = next[j];
    next[j] = tmp;
  }
  return next;
}

function tone(kind: "ok" | "bad") {
  if (typeof window === "undefined" || typeof AudioContext === "undefined") return;
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = kind === "ok" ? "sine" : "triangle";
    osc.frequency.value = kind === "ok" ? 660 : 196;
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
    osc.start();
    osc.stop(ctx.currentTime + 0.22);
    osc.onended = () => void ctx.close();
  } catch {
    // Ignore audio context errors on restricted browsers
  }
}

function SpeedToggle({
  speed,
  onChange,
}: {
  speed: AudioSpeed;
  onChange: (next: AudioSpeed) => void;
}) {
  return (
    <div
      className="inline-flex items-center rounded-lg border border-line bg-paper p-0.5"
      role="group"
      aria-label="Velocidade do áudio"
    >
      {([0.8, 1.0] as const).map((val) => {
        const active = speed === val;
        return (
          <button
            key={val}
            type="button"
            onClick={() => onChange(val)}
            aria-pressed={active}
            className={`min-h-9 rounded-md px-2.5 text-xs font-semibold tabular-nums transition-colors ${
              active ? "bg-ink text-paper" : "text-muted hover:text-ink"
            }`}
          >
            {val === 0.8 ? "0,8x" : "1,0x"}
          </button>
        );
      })}
    </div>
  );
}

export function Lesson({
  initialPackId,
  initialPhase = "aula",
  onBackHome,
}: {
  initialPackId?: string;
  initialPhase?: StudyPhase;
  onBackHome?: () => void;
} = {}) {
  const defaultPackId = initialPackId ?? activePacks[0].id;
  const [store, setStore] = useState<StudyStore>(() => createDefaultStore(defaultPackId));
  const [hydrated, setHydrated] = useState(false);
  const [phase, setPhase] = useState<StudyPhase>(initialPhase);
  const [matchMisses, setMatchMisses] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [voiceNote, setVoiceNote] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const dialoguePlayedRef = useRef<Set<string>>(new Set());
  const dialogueCompletedRef = useRef<Set<string>>(new Set());
  const paresCompletedRef = useRef<Set<string>>(new Set());

  function trackDialoguePlayed(packId: string, dialogueId: string) {
    const key = `${packId}:${dialogueId}`;
    if (dialoguePlayedRef.current.has(key)) return;
    dialoguePlayedRef.current.add(key);
    void trackEvent({
      event: "dialogo_played",
      packId,
      dialogueId,
      timestamp: new Date().toISOString(),
    });
  }

  function trackDialogueCompleted(packId: string, dialogueId: string) {
    const key = `${packId}:${dialogueId}`;
    if (dialogueCompletedRef.current.has(key)) return;
    dialogueCompletedRef.current.add(key);
    void trackEvent({
      event: "dialogo_completed",
      packId,
      dialogueId,
      timestamp: new Date().toISOString(),
    });
  }

  function trackParesCompleted(packId: string, misses: number) {
    if (paresCompletedRef.current.has(packId)) return;
    paresCompletedRef.current.add(packId);
    void trackEvent({
      event: "pares_completed",
      packId,
      misses,
      timestamp: new Date().toISOString(),
    });
  }

  useEffect(() => {
    const loaded = loadStudyStore(defaultPackId);
    const resolvedPackId = initialPackId ?? loaded.activePackId;
    setStore({ ...loaded, activePackId: resolvedPackId });
    setHydrated(true);
    if (initialPhase !== "review") {
      void trackEvent({
        event: "pack_started",
        packId: resolvedPackId,
        timestamp: new Date().toISOString(),
      });
    }
  }, [defaultPackId, initialPackId, initialPhase]);

  useEffect(() => {
    if (!hydrated) return;
    saveStudyStore(store);
  }, [store, hydrated]);

  const stopAudio = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setPlaying(false);
    setVoiceNote(null);
  }, []);

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
    };
  }, []);

  const currentPack: Pack = getPackById(store.activePackId) ?? activePacks[0];
  const phrases = currentPack.phrases;
  const progress: PackProgress = store.packProgress[currentPack.id] ?? createDefaultProgress();
  const aulaIndex = Math.min(progress.aulaIndex, Math.max(0, phrases.length - 1));
  const listenIndex = Math.min(progress.listenIndex, Math.max(0, phrases.length - 1));
  const currentPhrase = phrases[aulaIndex] ?? phrases[0];

  const dueItems = useMemo(() => getDueSm2Items(store.sm2), [store.sm2]);
  const dueCount = dueItems.length;

  function playAudio(src: string, onEndedExtra?: () => void) {
    stopAudio();
    const audio = new Audio(resolveAssetUrl(src));
    audio.playbackRate = store.audioSpeed;
    audioRef.current = audio;
    setPlaying(true);
    setVoiceNote(null);
    audio.onended = () => {
      setPlaying(false);
      onEndedExtra?.();
    };
    audio.onerror = () => {
      setPlaying(false);
      setVoiceNote("Áudio ainda não disponível neste protótipo.");
    };
    void audio.play().catch(() => {
      setPlaying(false);
      setVoiceNote("Toque de novo para ouvir.");
    });
  }

  function changeSpeed(next: AudioSpeed) {
    if (audioRef.current) {
      audioRef.current.playbackRate = next;
    }
    setStore((prev) => ({ ...prev, audioSpeed: next }));
  }

  function updatePackProgress(packId: string, updater: (prev: PackProgress) => PackProgress) {
    setStore((prev) => {
      const current = prev.packProgress[packId] ?? createDefaultProgress();
      return {
        ...prev,
        packProgress: {
          ...prev.packProgress,
          [packId]: {
            ...updater(current),
            updatedAt: Date.now(),
          },
        },
      };
    });
  }

  function markPhaseCompleted(packId: string, completed: "aula" | "listen" | "dialogue" | "match") {
    updatePackProgress(packId, (p) => ({
      ...p,
      completedPhases: p.completedPhases.includes(completed) ? p.completedPhases : [...p.completedPhases, completed],
    }));
  }

  function selectPack(packId: string) {
    stopAudio();
    setStore((prev) => ({ ...prev, activePackId: packId }));
    setPhase("aula");
    void trackEvent({
      event: "pack_started",
      packId,
      timestamp: new Date().toISOString(),
    });
  }

  function go(next: StudyPhase) {
    stopAudio();
    setPhase(next);
  }

  function handlePhraseError(phraseId: string, packId: string) {
    setStore((prev) => ({
      ...prev,
      sm2: recordSm2Error(prev.sm2, phraseId, packId),
    }));
  }

  function handleReviewAnswer(phraseId: string, packId: string, correct: boolean) {
    setStore((prev) => ({
      ...prev,
      sm2: reviewSm2Item(prev.sm2, phraseId, packId, correct),
    }));
  }

  function restartPack() {
    stopAudio();
    updatePackProgress(currentPack.id, () => createDefaultProgress());
    setMatchMisses(0);
    setPhase("aula");
  }

  const stepMap: Record<StudyPhase, number> = {
    aula: 1,
    listen: 2,
    dialogue: 3,
    match: 4,
    review: 5,
    done: 4,
  };
  const step = stepMap[phase];

  const steps: { id: StudyPhase; label: string; icon: string; badge?: number }[] = [
    { id: "aula", label: "Aula", icon: "📝" },
    { id: "listen", label: "Ouvir", icon: "🔊" },
    { id: "dialogue", label: "Diálogo", icon: "🗣️" },
    { id: "match", label: "Pares", icon: "🔗" },
    { id: "review", label: "Revisão", icon: "🔁", badge: dueCount > 0 ? dueCount : undefined },
  ];

  const headlines: Record<StudyPhase, string> = {
    aula: "Primeiro o contexto",
    listen: "Agora só o ouvido",
    dialogue: "Agora a conversa",
    match: "Agora os pares",
    review: "Revisar meus erros",
    done: "Ciclo fechado",
  };

  return (
    <div className="min-h-screen bg-paper">
      {/* Acento fino superior da bandeira alemã */}
      <div className="h-1 w-full bg-flag" aria-hidden />

      <div className="mx-auto max-w-lg px-4 pt-5 pb-12">
        {onBackHome ? (
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                stopAudio();
                onBackHome();
              }}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-line bg-card px-3 text-xs font-semibold text-ink hover:border-ink/40"
            >
              <ArrowLeft size={14} aria-hidden />
              Início
            </button>
          </div>
        ) : null}

        {/* Seletor rápido de cenários ativos + atalho SM-2 */}
        <section className="mb-5 flex flex-col gap-2" aria-label="Cenários ativos">
          <div className="grid grid-cols-2 gap-2">
            {activePacks.map((pack, idx) => {
              const isSelected = pack.id === currentPack.id;
              const pProg = store.packProgress[pack.id];
              const donePhases = pProg?.completedPhases.length ?? 0;
              return (
                <button
                  key={pack.id}
                  type="button"
                  onClick={() => selectPack(pack.id)}
                  aria-pressed={isSelected}
                  className={`flex flex-col items-start rounded-xl border px-3 py-2.5 text-left transition-colors ${
                    isSelected
                      ? "border-ink bg-card shadow-xs"
                      : "border-line bg-paper/80 text-muted hover:border-ink/40"
                  }`}
                >
                  <span className="text-[10px] font-semibold tracking-[0.16em] text-gold uppercase">
                    Pacote {idx + 1} · {donePhases}/4 etapas
                  </span>
                  <span className="mt-0.5 line-clamp-1 text-xs font-semibold text-ink">{pack.title}</span>
                </button>
              );
            })}
          </div>

          {dueCount > 0 && phase !== "review" ? (
            <button
              type="button"
              onClick={() => go("review")}
              className="flex items-center justify-between rounded-xl border border-gold bg-other px-3.5 py-2.5 text-left"
            >
              <span className="text-xs font-semibold text-ink">
                {dueCount === 1
                  ? "1 frase que você ainda erra de ouvido"
                  : `${dueCount} frases que você ainda erra de ouvido`}
              </span>
              <span className="rounded-lg bg-ink px-2.5 py-1 text-[11px] font-semibold text-paper">
                Revisar
              </span>
            </button>
          ) : null}
        </section>

        <header className="mb-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.22em] text-gold uppercase">
                {currentPack.title}
              </p>
              <h1 className="mt-1 font-serif text-3xl leading-tight font-semibold text-ink sm:text-4xl">
                {headlines[phase]}
              </h1>
            </div>
            <p className="shrink-0 text-right text-xs font-semibold tracking-wide text-muted tabular-nums">
              {String(step).padStart(2, "0")}
              <span className="text-line"> / 05</span>
            </p>
          </div>

          <nav className="mt-4 grid grid-cols-5 gap-1.5" aria-label="Etapas">
            {steps.map((item, i) => {
              const active = phase === item.id;
              const passed = item.id !== "review" && i + 1 < step && phase !== "review";
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => go(item.id)}
                  className={`relative flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl border px-1 py-2 transition-colors ${
                    active
                      ? "border-ink bg-ink text-paper"
                      : passed
                        ? "border-gold bg-gold/20 text-ink"
                        : "border-line bg-card text-muted hover:text-ink"
                  }`}
                  aria-current={active ? "step" : undefined}
                >
                  {item.badge ? (
                    <span
                      className={`absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold tabular-nums ${
                        active ? "bg-gold text-ink" : "bg-ink text-paper"
                      }`}
                    >
                      {item.badge}
                    </span>
                  ) : null}
                  <span className="text-lg leading-none sm:text-xl" aria-hidden>
                    {item.icon}
                  </span>
                  <span className="text-center text-[11px] font-semibold leading-tight">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </header>

        {phase === "aula" ? (
          <Aula
            pack={currentPack}
            index={aulaIndex}
            setIndex={(nextIdx) => {
              stopAudio();
              updatePackProgress(currentPack.id, (p) => ({ ...p, aulaIndex: nextIdx }));
            }}
            phrase={currentPhrase}
            playAudio={playAudio}
            playing={playing}
            voiceNote={voiceNote}
            speed={store.audioSpeed}
            onChangeSpeed={changeSpeed}
            onNextPhase={() => {
              markPhaseCompleted(currentPack.id, "aula");
              go("listen");
            }}
          />
        ) : null}

        {phase === "listen" ? (
          <Listen
            key={`${currentPack.id}-${listenIndex}`}
            pack={currentPack}
            index={listenIndex}
            onChangeIndex={(nextIdx) => {
              stopAudio();
              updatePackProgress(currentPack.id, (p) => ({ ...p, listenIndex: nextIdx }));
            }}
            playAudio={playAudio}
            playing={playing}
            voiceNote={voiceNote}
            speed={store.audioSpeed}
            onChangeSpeed={changeSpeed}
            onCorrect={(phraseId) => {
              updatePackProgress(currentPack.id, (p) => ({
                ...p,
                listenCorrectIds: p.listenCorrectIds.includes(phraseId)
                  ? p.listenCorrectIds
                  : [...p.listenCorrectIds, phraseId],
              }));
            }}
            onMiss={(phraseId) => handlePhraseError(phraseId, currentPack.id)}
            onNextPhase={() => {
              markPhaseCompleted(currentPack.id, "listen");
              void trackEvent({
                event: "ouvir_completed",
                packId: currentPack.id,
                timestamp: new Date().toISOString(),
              });
              go("dialogue");
            }}
          />
        ) : null}

        {phase === "dialogue" ? (
          <DialoguePhase
            pack={currentPack}
            playAudio={playAudio}
            playing={playing}
            voiceNote={voiceNote}
            speed={store.audioSpeed}
            onChangeSpeed={changeSpeed}
            onStopAudio={stopAudio}
            onPlayDialogue={(dialogueId) => trackDialoguePlayed(currentPack.id, dialogueId)}
            onDialogueEnded={(dialogueId) => trackDialogueCompleted(currentPack.id, dialogueId)}
            onNextPhase={() => {
              markPhaseCompleted(currentPack.id, "dialogue");
              go("match");
            }}
          />
        ) : null}

        {phase === "match" ? (
          <MatchBoard
            key={currentPack.id}
            pack={currentPack}
            onMiss={(phraseId) => handlePhraseError(phraseId, currentPack.id)}
            onDone={(misses) => {
              stopAudio();
              setMatchMisses(misses);
              markPhaseCompleted(currentPack.id, "match");
              trackParesCompleted(currentPack.id, misses);
              void trackEvent({
                event: "pack_completed",
                packId: currentPack.id,
                misses,
                timestamp: new Date().toISOString(),
              });
              setPhase("done");
            }}
            onBack={() => go("dialogue")}
          />
        ) : null}

        {phase === "review" ? (
          <ReviewPhase
            dueItems={dueItems}
            playAudio={playAudio}
            playing={playing}
            voiceNote={voiceNote}
            speed={store.audioSpeed}
            onChangeSpeed={changeSpeed}
            onStopAudio={stopAudio}
            onAnswer={handleReviewAnswer}
            onBackToStudy={() => go("aula")}
          />
        ) : null}

        {phase === "done" ? (
          <Done
            pack={currentPack}
            misses={matchMisses}
            dueCount={dueCount}
            onReviewErrors={() => go("review")}
            onSelectNextPack={(nextPackId) => selectPack(nextPackId)}
            onRestart={restartPack}
          />
        ) : null}
      </div>
    </div>
  );
}

function Aula({
  pack,
  index,
  setIndex,
  phrase,
  playAudio,
  playing,
  voiceNote,
  speed,
  onChangeSpeed,
  onNextPhase,
}: {
  pack: Pack;
  index: number;
  setIndex: (n: number) => void;
  phrase: Phrase;
  playAudio: (src: string) => void;
  playing: boolean;
  voiceNote: string | null;
  speed: AudioSpeed;
  onChangeSpeed: (s: AudioSpeed) => void;
  onNextPhase: () => void;
}) {
  const total = pack.phrases.length;
  return (
    <article className="rounded-[var(--radius-card)] border border-line bg-card p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <span className="border border-gold/40 px-2 py-1 text-[11px] font-semibold tracking-[0.14em] text-gold uppercase">
          {phrase.situation}
        </span>
        <span className="text-sm font-medium text-muted tabular-nums">
          {index + 1} / {total}
        </span>
      </div>

      {phrase.lesson ? <p className="mb-4 text-pretty text-sm text-muted">{phrase.lesson}</p> : null}

      <p className="font-serif text-2xl leading-snug font-semibold text-balance text-ink">{phrase.de}</p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => playAudio(phrase.audio)}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line bg-paper px-4 text-sm font-medium text-ink"
        >
          <Volume2 size={18} aria-hidden />
          {playing ? "Ouvindo…" : "Ouvir a frase"}
        </button>
        <SpeedToggle speed={speed} onChange={onChangeSpeed} />
      </div>
      {voiceNote ? <p className="mt-2 text-sm text-muted">{voiceNote}</p> : null}

      <div className="mt-5 border-l-2 border-gold bg-paper px-4 py-3">
        <p className="text-xs font-semibold tracking-wide text-muted uppercase">Tradução</p>
        <p className="mt-1 text-pretty text-ink">{phrase.pt}</p>
      </div>

      <p className="mt-4 text-sm text-muted">
        <span className="font-semibold text-ink">{phrase.term}</span>
        {" = "}
        {phrase.termPt}. {phrase.note}
      </p>

      <div className="mt-6 border-t border-line pt-4">
        <p className="mb-2 text-sm text-muted">
          {index < total - 1 ? "Próximo exercício: próxima frase" : "Próximo exercício: ouvir e escolher"}
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={index === 0}
            onClick={() => setIndex(index - 1)}
            className="min-h-12 flex-1 rounded-xl border border-line text-sm font-medium text-ink disabled:opacity-40"
          >
            Anterior
          </button>
          {index < total - 1 ? (
            <button
              type="button"
              onClick={() => setIndex(index + 1)}
              className="min-h-12 flex-1 rounded-xl bg-ink text-sm font-semibold text-paper"
            >
              Próxima frase
            </button>
          ) : (
            <button
              type="button"
              onClick={onNextPhase}
              className="min-h-12 flex-1 rounded-xl bg-ink text-sm font-semibold text-paper"
            >
              Ouvir e escolher
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

function Listen({
  pack,
  index,
  onChangeIndex,
  playAudio,
  playing,
  voiceNote,
  speed,
  onChangeSpeed,
  onCorrect,
  onMiss,
  onNextPhase,
}: {
  pack: Pack;
  index: number;
  onChangeIndex: (n: number) => void;
  playAudio: (src: string) => void;
  playing: boolean;
  voiceNote: string | null;
  speed: AudioSpeed;
  onChangeSpeed: (s: AudioSpeed) => void;
  onCorrect: (phraseId: string) => void;
  onMiss: (phraseId: string) => void;
  onNextPhase: () => void;
}) {
  const total = pack.phrases.length;
  const phrase = pack.phrases[index] ?? pack.phrases[0];

  // Opções determinísticas e estáveis: NUNCA re-embaralham enquanto o áudio toca ou ao repetir o áudio
  const options = useMemo(() => {
    const distractors = seededShuffle(
      pack.phrases.filter((p) => p.id !== phrase.id).map((p) => p.pt),
      `${pack.id}:${phrase.id}:distractors`,
    ).slice(0, 2);
    return seededShuffle([phrase.pt, ...distractors], `${pack.id}:${phrase.id}:options`);
  }, [pack.id, pack.phrases, phrase.id, phrase.pt]);

  const [selected, setSelected] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<"ok" | "bad" | null>(null);

  function choose(opt: string) {
    if (feedback) return;
    setSelected(opt);
    if (opt === phrase.pt) {
      tone("ok");
      setFeedback("ok");
      onCorrect(phrase.id);
    } else {
      tone("bad");
      setFeedback("bad");
      onMiss(phrase.id);
    }
  }

  const isLast = index >= total - 1;

  return (
    <article className="rounded-[var(--radius-card)] border border-line bg-card p-5 shadow-sm">
      <div className="mb-3 flex items-center justify-between gap-3">
        <span className="border border-gold/40 px-2 py-1 text-[11px] font-semibold tracking-[0.14em] text-gold uppercase">
          {phrase.situation}
        </span>
        <span className="text-sm font-medium text-muted tabular-nums">
          {index + 1} / {total}
        </span>
      </div>

      <h2 className="text-lg font-semibold text-ink">Ouça e selecione a tradução</h2>
      <p className="mt-1 text-sm text-muted">Sem texto em alemão. Toque para ouvir e escolha o sentido correto.</p>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => playAudio(phrase.audio)}
            className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-ink text-paper ${
              playing ? "playing-pulse" : ""
            }`}
            aria-label="Ouvir a frase"
          >
            <Volume2 size={26} />
          </button>
          <p className="text-sm text-muted">
            {playing ? "Ouvindo a frase…" : "Toque para ouvir (sem texto)."}
          </p>
        </div>
        <SpeedToggle speed={speed} onChange={onChangeSpeed} />
      </div>
      {voiceNote ? <p className="mt-2 text-sm text-muted">{voiceNote}</p> : null}

      <div className="mt-6 flex flex-col gap-3">
        {options.map((opt) => {
          const isCorrect = opt === phrase.pt;
          const isSelected = selected === opt;
          let style = "border-line bg-paper text-ink";
          if (feedback && isCorrect) style = "feedback-ok border-ok bg-ok text-paper";
          else if (feedback && isSelected && !isCorrect) style = "feedback-bad border-bad bg-bad-bg text-bad";
          else if (isSelected) style = "border-gold bg-gold/20 text-ink";
          return (
            <button
              key={opt}
              type="button"
              onClick={() => choose(opt)}
              className={`min-h-14 rounded-xl border px-4 py-3 text-left text-sm font-medium ${style}`}
            >
              {opt}
            </button>
          );
        })}
      </div>

      <p className="feedback-note mt-3 min-h-5 text-sm" aria-live="polite">
        {feedback === "ok"
          ? "Certo. Pode seguir."
          : feedback === "bad"
            ? "Não foi essa. A frase entrou na sua fila de revisão."
            : ""}
      </p>

      <div className="mt-6 border-t border-line pt-4">
        <p className="mb-2 text-sm text-muted">
          {isLast ? "Próximo exercício: diálogo" : "Próximo exercício: próxima frase"}
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={index === 0}
            onClick={() => onChangeIndex(index - 1)}
            className="min-h-12 flex-1 rounded-xl border border-line text-sm font-medium text-ink disabled:opacity-40"
          >
            Anterior
          </button>
          {feedback ? (
            <button
              type="button"
              onClick={() => (isLast ? onNextPhase() : onChangeIndex(index + 1))}
              className="min-h-12 flex-1 rounded-xl bg-ink text-sm font-semibold text-paper"
            >
              {isLast ? "Ir para o diálogo" : "Próxima frase"}
            </button>
          ) : (
            <button
              type="button"
              disabled
              className="min-h-12 flex-1 rounded-xl border border-line bg-paper text-sm font-medium text-muted opacity-60"
            >
              Responda para avançar
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

const SPEAKER_LABEL: Record<"voce" | "colega" | "rh", string> = {
  voce: "Você",
  colega: "Colega",
  rh: "RH",
};

function DialoguePhase({
  pack,
  playAudio,
  playing,
  voiceNote,
  speed,
  onChangeSpeed,
  onStopAudio,
  onPlayDialogue,
  onDialogueEnded,
  onNextPhase,
}: {
  pack: Pack;
  playAudio: (src: string, onEndedExtra?: () => void) => void;
  playing: boolean;
  voiceNote: string | null;
  speed: AudioSpeed;
  onChangeSpeed: (s: AudioSpeed) => void;
  onStopAudio: () => void;
  onPlayDialogue: (dialogueId: string) => void;
  onDialogueEnded: (dialogueId: string) => void;
  onNextPhase: () => void;
}) {
  const [dlgIndex, setDlgIndex] = useState(0);
  const [hasPlayed, setHasPlayed] = useState(false);
  const dialogues = pack.dialogues;
  const dialogue: Dialogue | undefined = dialogues[dlgIndex] ?? dialogues[0];

  if (!dialogue) {
    return (
      <article className="rounded-[var(--radius-card)] border border-line bg-card p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-ink">Diálogo indisponível</h2>
        <p className="mt-1 text-sm text-muted">Este pacote ainda não possui diálogo cadastrado.</p>
        <div className="mt-6 border-t border-line pt-4">
          <p className="mb-2 text-sm text-muted">Próximo exercício: combine os pares</p>
          <button
            type="button"
            onClick={onNextPhase}
            className="min-h-12 w-full rounded-xl bg-ink text-sm font-semibold text-paper"
          >
            Combinar os pares
          </button>
        </div>
      </article>
    );
  }

  return (
    <article className="rounded-[var(--radius-card)] border border-line bg-card p-5 shadow-sm">
      {dialogues.length > 1 ? (
        <div className="mb-4 flex flex-wrap gap-2">
          {dialogues.map((d, i) => (
            <button
              key={d.id}
              type="button"
              onClick={() => {
                onStopAudio();
                setDlgIndex(i);
                setHasPlayed(false);
              }}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                i === dlgIndex ? "border-ink bg-ink text-paper" : "border-line bg-paper text-muted"
              }`}
            >
              Diálogo {i + 1}
            </button>
          ))}
        </div>
      ) : null}

      <h2 className="text-lg font-semibold text-ink">{dialogue.title}</h2>
      <p className="mt-1 text-sm text-muted">{dialogue.context}</p>

      <div className="mt-5 flex flex-col gap-3">
        {dialogue.lines.map((turn, i) => {
          const isYou = turn.speaker === "voce";
          return (
            <div key={`${dialogue.id}-${i}`} className={`flex ${isYou ? "justify-start" : "justify-end"}`}>
              <div
                className={`max-w-[85%] rounded-lg px-4 py-3 ${
                  isYou ? "border-l-2 border-flag bg-paper" : "border-r-2 border-gold bg-other"
                }`}
              >
                <p className="text-xs font-semibold text-muted">{SPEAKER_LABEL[turn.speaker]}</p>
                <p className="mt-1 font-serif text-base font-medium text-ink">{turn.de}</p>
                <p className="mt-1 text-sm text-muted">{turn.pt}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setHasPlayed(true);
            onPlayDialogue(dialogue.id);
            playAudio(dialogue.audio, () => onDialogueEnded(dialogue.id));
          }}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line bg-paper px-4 text-sm font-medium text-ink"
        >
          <Volume2 size={18} aria-hidden />
          {playing ? "Ouvindo…" : "Ouvir o diálogo"}
        </button>
        <SpeedToggle speed={speed} onChange={onChangeSpeed} />
      </div>
      {voiceNote ? <p className="mt-2 text-sm text-muted">{voiceNote}</p> : null}

      <div className="mt-6 border-t border-line pt-4">
        <p className="mb-2 text-sm text-muted">Próximo exercício: combine os pares</p>
        <button
          type="button"
          onClick={() => {
            if (hasPlayed) {
              onDialogueEnded(dialogue.id);
            }
            onNextPhase();
          }}
          className="min-h-12 w-full rounded-xl bg-ink text-sm font-semibold text-paper"
        >
          Combinar os pares
        </button>
      </div>
    </article>
  );
}

function MatchBoard({
  pack,
  onMiss,
  onDone,
  onBack,
}: {
  pack: Pack;
  onMiss: (phraseId: string) => void;
  onDone: (misses: number) => void;
  onBack: () => void;
}) {
  const rounds = useMemo(() => {
    const chunks: Phrase[][] = [];
    for (let i = 0; i < pack.phrases.length; i += MATCH_ROUND_SIZE) {
      chunks.push(pack.phrases.slice(i, i + MATCH_ROUND_SIZE));
    }
    return chunks;
  }, [pack.phrases]);

  const [roundIndex, setRoundIndex] = useState(0);
  const [shuffleNonce, setShuffleNonce] = useState(0);
  const roundItems = useMemo(() => rounds[roundIndex] ?? rounds[0] ?? [], [rounds, roundIndex]);

  const left = useMemo(
    () => seededShuffle(roundItems, `${pack.id}:match-left:${roundIndex}:${shuffleNonce}`),
    [pack.id, roundItems, roundIndex, shuffleNonce],
  );
  const right = useMemo(
    () => seededShuffle(roundItems, `${pack.id}:match-right:${roundIndex}:${shuffleNonce}`),
    [pack.id, roundItems, roundIndex, shuffleNonce],
  );

  const [pickedLeft, setPickedLeft] = useState<string | null>(null);
  const [pickedRight, setPickedRight] = useState<string | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [wrong, setWrong] = useState(false);
  const [misses, setMisses] = useState(0);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  function pick(side: "left" | "right", id: string) {
    if (matched.includes(id) || wrong) return;
    const nextLeft = side === "left" ? id : pickedLeft;
    const nextRight = side === "right" ? id : pickedRight;
    if (side === "left") setPickedLeft(id);
    else setPickedRight(id);
    if (!nextLeft || !nextRight) return;

    if (nextLeft === nextRight) {
      tone("ok");
      const done = [...matched, nextLeft];
      setMatched(done);
      setPickedLeft(null);
      setPickedRight(null);
      if (done.length === roundItems.length) {
        if (roundIndex < rounds.length - 1) {
          timeoutRef.current = window.setTimeout(() => {
            setRoundIndex((r) => r + 1);
            setMatched([]);
            setPickedLeft(null);
            setPickedRight(null);
          }, 350);
        } else {
          onDone(misses);
        }
      }
    } else {
      tone("bad");
      setWrong(true);
      const nextMisses = misses + 1;
      setMisses(nextMisses);
      onMiss(nextLeft);
      timeoutRef.current = window.setTimeout(() => {
        setPickedLeft(null);
        setPickedRight(null);
        setWrong(false);
      }, 450);
    }
  }

  function tile(side: "left" | "right", item: Phrase) {
    const id = item.id;
    const active = side === "left" ? pickedLeft === id : pickedRight === id;
    const locked = matched.includes(id);
    const bad = wrong && active;
    let style = "border-line bg-card text-ink";
    if (locked) style = "feedback-ok border-ok bg-ok text-paper";
    else if (bad) style = "feedback-bad border-bad bg-bad-bg text-bad";
    else if (active) style = "border-gold bg-gold/30 text-ink";
    return (
      <button
        key={`${side}-${id}`}
        type="button"
        disabled={locked}
        onClick={() => pick(side, id)}
        className={`min-h-14 rounded-lg border px-2.5 py-2 text-left text-sm font-medium ${style}`}
      >
        {side === "left" ? item.term : item.termPt}
      </button>
    );
  }

  return (
    <section className="rounded-[var(--radius-card)] border border-line bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-ink">Combine os lados</h2>
        <span className="text-sm font-medium text-muted tabular-nums">
          Rodada {roundIndex + 1} / {rounds.length}
        </span>
      </div>
      <p className="mt-1 text-sm text-muted">
        Alemão à esquerda, português à direita. Feche os pares para seguir.
      </p>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold tracking-wide text-muted uppercase">Alemão</p>
          {left.map((item) => tile("left", item))}
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold tracking-wide text-muted uppercase">Português</p>
          {right.map((item) => tile("right", item))}
        </div>
      </div>

      <p className="feedback-note mt-3 min-h-5 text-sm" aria-live="polite">
        {wrong
          ? "Não combina. Essa expressão entrou na sua fila de revisão."
          : matched.length
            ? `${matched.length} par${matched.length > 1 ? "es" : ""} fechado${matched.length > 1 ? "s" : ""}.`
            : ""}
      </p>

      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={() => {
            setRoundIndex(0);
            setShuffleNonce((n) => n + 1);
            setPickedLeft(null);
            setPickedRight(null);
            setMatched([]);
            setWrong(false);
            setMisses(0);
          }}
          className="min-h-12 flex-1 rounded-xl border border-line text-sm font-medium text-ink"
        >
          Reiniciar
        </button>
        <button
          type="button"
          onClick={onBack}
          className="min-h-12 flex-1 rounded-xl border border-line text-sm font-medium text-ink"
        >
          Voltar
        </button>
      </div>

      <div className="mt-6 border-t border-line pt-4">
        <p className="text-sm text-muted">
          {roundIndex < rounds.length - 1
            ? "Próximo exercício: próxima rodada de pares"
            : "Próximo exercício: resultado"}
        </p>
      </div>
    </section>
  );
}

function ReviewPhase({
  dueItems,
  playAudio,
  playing,
  voiceNote,
  speed,
  onChangeSpeed,
  onStopAudio,
  onAnswer,
  onBackToStudy,
}: {
  dueItems: ReturnType<typeof getDueSm2Items>;
  playAudio: (src: string) => void;
  playing: boolean;
  voiceNote: string | null;
  speed: AudioSpeed;
  onChangeSpeed: (s: AudioSpeed) => void;
  onStopAudio: () => void;
  onAnswer: (phraseId: string, packId: string, correct: boolean) => void;
  onBackToStudy: () => void;
}) {
  const activeItem = dueItems[0];

  const resolved = useMemo(() => {
    if (!activeItem) return null;
    const pack = getPackById(activeItem.packId);
    const phrase = pack?.phrases.find((p) => p.id === activeItem.phraseId);
    if (!pack || !phrase) return null;
    const distractors = seededShuffle(
      pack.phrases.filter((p) => p.id !== phrase.id).map((p) => p.pt),
      `sm2:${phrase.id}:distractors`,
    ).slice(0, 2);
    const options = seededShuffle([phrase.pt, ...distractors], `sm2:${phrase.id}:options`);
    return { pack, phrase, options };
  }, [activeItem]);

  const [selected, setSelected] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<"ok" | "bad" | null>(null);
  const [reviewedCount, setReviewedCount] = useState(0);
  const [reviewMisses, setReviewMisses] = useState(0);

  if (!activeItem || !resolved) {
    return (
      <article className="rounded-[var(--radius-card)] border border-line bg-card p-5 shadow-sm">
        <p className="text-[11px] font-semibold tracking-[0.18em] text-ok uppercase">Fila em dia</p>
        <h2 className="mt-1 font-serif text-2xl font-semibold text-ink">Nenhuma frase pendente</h2>
        <p className="mt-2 text-sm text-muted">
          As frases que você errar no modo Ouvir ou Pares aparecem aqui automaticamente para revisão espaçada (SM-2).
        </p>
        <div className="mt-6 border-t border-line pt-4">
          <p className="mb-2 text-sm text-muted">Próximo exercício: continuar estudando</p>
          <button
            type="button"
            onClick={onBackToStudy}
            className="min-h-12 w-full rounded-xl bg-ink text-sm font-semibold text-paper"
          >
            Voltar para a aula
          </button>
        </div>
      </article>
    );
  }

  const { pack, phrase, options } = resolved;

  function choose(opt: string) {
    if (feedback) return;
    setSelected(opt);
    if (opt === phrase.pt) {
      tone("ok");
      setFeedback("ok");
    } else {
      tone("bad");
      setFeedback("bad");
    }
  }

  function advance() {
    onStopAudio();
    const wasCorrect = feedback === "ok";
    const nextReviewedCount = reviewedCount + 1;
    const nextReviewMisses = reviewMisses + (wasCorrect ? 0 : 1);
    setReviewedCount(nextReviewedCount);
    setReviewMisses(nextReviewMisses);
    if (wasCorrect && dueItems.length === 1) {
      void trackEvent({
        event: "revisao_completed",
        packId: pack.id,
        reviewedCount: nextReviewedCount,
        misses: nextReviewMisses,
        timestamp: new Date().toISOString(),
      });
    }
    setSelected(null);
    setFeedback(null);
    onAnswer(phrase.id, pack.id, wasCorrect);
  }

  return (
    <article className="rounded-[var(--radius-card)] border border-line bg-card p-5 shadow-sm">
      <div className="mb-3 flex items-center justify-between gap-3">
        <span className="border border-gold/40 px-2 py-1 text-[11px] font-semibold tracking-[0.14em] text-gold uppercase">
          Revisão SM-2
        </span>
        <span className="text-xs font-semibold text-muted tabular-nums">
          {dueItems.length === 1
            ? "1 frase que você ainda erra de ouvido"
            : `${dueItems.length} frases que você ainda erra de ouvido`}
        </span>
      </div>

      <h2 className="text-lg font-semibold text-ink">Ouça e confirme o significado</h2>
      <p className="mt-1 text-sm text-muted">
        Termo-alvo: <span className="font-semibold text-ink">{phrase.term}</span> · {pack.title}
      </p>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => playAudio(phrase.audio)}
          className={`inline-flex min-h-12 items-center gap-2 rounded-xl bg-ink px-4 text-sm font-semibold text-paper ${
            playing ? "playing-pulse" : ""
          }`}
        >
          <Volume2 size={20} aria-hidden />
          {playing ? "Ouvindo…" : "Ouvir a frase"}
        </button>
        <SpeedToggle speed={speed} onChange={onChangeSpeed} />
      </div>
      {voiceNote ? <p className="mt-2 text-sm text-muted">{voiceNote}</p> : null}

      <div className="mt-5 flex flex-col gap-3">
        {options.map((opt) => {
          const isCorrect = opt === phrase.pt;
          const isSelected = selected === opt;
          let style = "border-line bg-paper text-ink";
          if (feedback && isCorrect) style = "feedback-ok border-ok bg-ok text-paper";
          else if (feedback && isSelected && !isCorrect) style = "feedback-bad border-bad bg-bad-bg text-bad";
          else if (isSelected) style = "border-gold bg-gold/20 text-ink";
          return (
            <button
              key={opt}
              type="button"
              onClick={() => choose(opt)}
              className={`min-h-14 rounded-xl border px-4 py-3 text-left text-sm font-medium ${style}`}
            >
              {opt}
            </button>
          );
        })}
      </div>

      {feedback ? (
        <div className="mt-4 rounded-lg border-l-2 border-gold bg-paper px-4 py-3">
          <p className="font-serif text-base font-semibold text-ink">{phrase.de}</p>
          <p className="mt-1 text-xs text-muted">{phrase.note}</p>
        </div>
      ) : null}

      <div className="mt-6 border-t border-line pt-4">
        <p className="mb-2 text-sm text-muted">
          {feedback === "ok"
            ? "Próximo exercício: agendar próxima revisão"
            : feedback === "bad"
              ? "Próximo exercício: manter na fila de revisão"
              : "Próximo exercício: confirmar resposta"}
        </p>
        {feedback ? (
          <button
            type="button"
            onClick={advance}
            className="min-h-12 w-full rounded-xl bg-ink text-sm font-semibold text-paper"
          >
            {feedback === "ok" ? "Marcar como lembrada" : "Continuar revisando"}
          </button>
        ) : (
          <button
            type="button"
            disabled
            className="min-h-12 w-full rounded-xl border border-line bg-paper text-sm font-medium text-muted opacity-60"
          >
            Escolha uma opção acima
          </button>
        )}
      </div>
    </article>
  );
}

function Done({
  pack,
  misses,
  dueCount,
  onReviewErrors,
  onSelectNextPack,
  onRestart,
}: {
  pack: Pack;
  misses: number;
  dueCount: number;
  onReviewErrors: () => void;
  onSelectNextPack: (packId: string) => void;
  onRestart: () => void;
}) {
  const ready = misses <= 1;
  const closed = ["📝 Aula", "🔊 Ouvir", "🗣️ Diálogo", "🔗 Pares"];
  const nextPack = activePacks.find((p) => p.id !== pack.id);

  return (
    <div className="flex flex-col gap-4">
      <section className="rounded-[var(--radius-card)] border border-line bg-card p-5">
        <p className="text-[11px] font-semibold tracking-[0.18em] text-gold uppercase">Cenário fechado</p>
        <h2 className="mt-1 font-serif text-3xl font-semibold text-ink">{pack.title}</h2>
        <p className="mt-1 text-sm text-muted">
          {ready
            ? "Você completou todas as etapas deste cenário com segurança."
            : "O ciclo fechou. Vale revisar os itens que você errou antes da conversa real."}
        </p>
        <ul className="mt-4 grid grid-cols-2 gap-2">
          {closed.map((item) => (
            <li
              key={item}
              className="flex items-center gap-2 rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink"
            >
              <Check size={14} className="text-ok" aria-hidden />
              {item}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-ink">
          {misses === 0 ? "Nenhum erro nos pares." : `${misses} erro${misses > 1 ? "s" : ""} nos pares.`}
        </p>
      </section>

      {dueCount > 0 ? (
        <section className="rounded-[var(--radius-card)] border border-gold bg-other p-5">
          <p className="text-[11px] font-semibold tracking-[0.18em] text-gold uppercase">Fila SM-2</p>
          <p className="mt-1 text-sm font-semibold text-ink">
            {dueCount === 1
              ? "1 frase que você ainda erra de ouvido"
              : `${dueCount} frases que você ainda erra de ouvido`}
          </p>
          <button
            type="button"
            onClick={onReviewErrors}
            className="mt-3 min-h-11 w-full rounded-xl bg-ink text-sm font-semibold text-paper"
          >
            Revisar meus erros agora
          </button>
        </section>
      ) : null}

      {nextPack ? (
        <section className="rounded-[var(--radius-card)] border border-gold/40 bg-card p-5">
          <p className="text-[11px] font-semibold tracking-[0.18em] text-gold uppercase">Próximo cenário</p>
          <p className="mt-1 text-sm font-semibold text-ink">{nextPack.title}</p>
          <p className="mt-1 text-sm text-muted">{nextPack.subtitle}</p>
          <button
            type="button"
            onClick={() => onSelectNextPack(nextPack.id)}
            className="mt-3 min-h-11 w-full rounded-xl bg-ink text-sm font-semibold text-paper"
          >
            Estudar este pacote
          </button>
        </section>
      ) : null}

      <button
        type="button"
        onClick={onRestart}
        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line bg-card text-sm font-medium text-ink"
      >
        <RotateCcw size={16} aria-hidden />
        Recomeçar pacote
      </button>
    </div>
  );
}
