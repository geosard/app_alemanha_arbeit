import { useEffect, useMemo, useRef, useState } from "react";
import { Check, RotateCcw, Volume2 } from "lucide-react";
import { phrases, type Phrase } from "@/data/phrases";

type Phase = "aula" | "listen" | "dialogue" | "match" | "done";

function shuffle<T>(items: T[]): T[] {
  const next = [...items];
  for (let i = next.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = next[i];
    next[i] = next[j];
    next[j] = tmp;
  }
  return next;
}

function tone(kind: "ok" | "bad") {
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
}

// Sample dialogue for prototype (Probezeit / first days)
const sampleDialogue = [
  {
    speaker: "Você",
    de: "Wie lange dauert die Probezeit normalerweise?",
    pt: "Quanto tempo dura normalmente o período de experiência?",
  },
  {
    speaker: "Colega",
    de: "In der Regel sechs Monate. Danach wird der Vertrag unbefristet.",
    pt: "Normalmente seis meses. Depois o contrato vira por tempo indeterminado.",
  },
  {
    speaker: "Você",
    de: "Und welche Krankenkasse empfehlt ihr?",
    pt: "E qual plano de saúde vocês recomendam?",
  },
  {
    speaker: "Colega",
    de: "Die meisten nehmen die TK oder die Barmer. Beide sind gut für Arbeitnehmer.",
    pt: "A maioria escolhe a TK ou a Barmer. As duas são boas para empregados.",
  },
];

export function Lesson() {
  const [phase, setPhase] = useState<Phase>("aula");
  const [index, setIndex] = useState(0);
  const [hits, setHits] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [voiceNote, setVoiceNote] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const phrase = phrases[index] || phrases[0];

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
    };
  }, []);

  function playAudio(src: string) {
    audioRef.current?.pause();
    const audio = new Audio(src);
    audioRef.current = audio;
    setPlaying(true);
    setVoiceNote(null);
    audio.onended = () => setPlaying(false);
    audio.onerror = () => {
      setPlaying(false);
      setVoiceNote("O áudio não carregou.");
    };
    void audio.play().catch(() => {
      setPlaying(false);
      setVoiceNote("Toque de novo para ouvir.");
    });
  }

  function restart() {
    audioRef.current?.pause();
    setPhase("aula");
    setIndex(0);
    setHits(0);
    setVoiceNote(null);
  }

  const step =
    phase === "aula" ? 1 : phase === "listen" ? 2 : phase === "dialogue" ? 3 : phase === "match" ? 4 : 4;

  const steps: { id: Phase; label: string; icon: string }[] = [
    { id: "aula", label: "Aula", icon: "📝" },
    { id: "listen", label: "Ouvir", icon: "🔊" },
    { id: "dialogue", label: "Diálogo", icon: "🗣️" },
    { id: "match", label: "Pares", icon: "🔗" },
  ];
  const headlines: Record<Phase, string> = {
    aula: "Primeiro o contexto",
    listen: "Agora só o ouvido",
    dialogue: "Agora a conversa",
    match: "Agora os pares",
    done: "Ciclo fechado",
  };
  const order: Phase[] = ["aula", "listen", "dialogue", "match", "done"];
  const current = Math.max(0, order.indexOf(phase));

  function stopAudio() {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setPlaying(false);
  }

  function go(next: Phase) {
    stopAudio();
    setPhase(next);
  }

  return (
    <div className="mx-auto min-h-screen max-w-lg px-4 pt-6 pb-28">
      <header className="mb-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.22em] text-gold uppercase">Estudo pronto</p>
            <h1 className="mt-1 font-serif text-4xl leading-none font-semibold text-ink">{headlines[phase]}</h1>
          </div>
          <p className="text-right text-xs font-semibold tracking-wide text-muted tabular-nums">
            {String(Math.min(step, 4)).padStart(2, "0")}
            <span className="text-line"> / 04</span>
          </p>
        </div>
        <nav className="mt-4 grid grid-cols-4 gap-1.5" aria-label="Etapas">
          {steps.map((item, i) => (
            <button
              key={item.id}
              type="button"
              onClick={() => go(item.id)}
              className="flex flex-col items-center gap-1"
              aria-current={phase === item.id ? "step" : undefined}
            >
              <span className={`h-1 w-full ${i < step ? "bg-flag" : "bg-line"}`} />
              <span className={`text-center text-[11px] font-semibold ${phase === item.id ? "text-ink" : "text-muted"}`}>
                <span aria-hidden>{item.icon}</span> {item.label}
              </span>
            </button>
          ))}
        </nav>
        <p className="mt-4 text-pretty text-sm text-muted">
          Estudando com IA, ela responde qualquer coisa. Este app já traz o estudo pronto como o que você vai precisar falar no trabalho.
        </p>
      </header>

      {phase === "aula" ? <Aula setPhase={setPhase} index={index} setIndex={setIndex} phrase={phrase} playAudio={playAudio} playing={playing} voiceNote={voiceNote} stopAudio={stopAudio} /> : null}

      {phase === "listen" ? <Listen setPhase={setPhase} phrase={phrase} playAudio={playAudio} playing={playing} stopAudio={stopAudio} /> : null}

      {phase === "dialogue" ? <Dialogue setPhase={setPhase} playAudio={playAudio} playing={playing} stopAudio={stopAudio} /> : null}

      {phase === "match" ? (
        <MatchBoard
          onDone={(score) => {
            setHits(score);
            setPhase("done");
          }}
          onBack={() => go("dialogue")}
        />
      ) : null}

      {phase === "done" ? <Done misses={hits} onRestart={restart} /> : null}

      <nav className="fixed inset-x-0 bottom-0 border-t border-line bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-lg gap-2 px-4 py-3">
          <button
            type="button"
            disabled={current === 0}
            onClick={() => go(order[current - 1])}
            className="min-h-12 flex-1 rounded-xl border border-line text-sm font-medium disabled:opacity-40"
          >
            Anterior
          </button>
          <button
            type="button"
            disabled={current >= order.length - 1}
            onClick={() => go(order[current + 1])}
            className="min-h-12 flex-1 rounded-xl bg-ink text-sm font-semibold text-paper disabled:opacity-40"
          >
            {current >= order.length - 1 ? "Fim" : "Próximo"}
          </button>
        </div>
      </nav>
    </div>
  );
}

function Aula({
  setPhase,
  index,
  setIndex,
  phrase,
  playAudio,
  playing,
  voiceNote,
  stopAudio,
}: {
  setPhase: (p: Phase) => void;
  index: number;
  setIndex: (n: number | ((n: number) => number)) => void;
  phrase: Phrase;
  playAudio: (src: string) => void;
  playing: boolean;
  voiceNote: string | null;
  stopAudio: () => void;
}) {
  return (
    <article className="rounded-[var(--radius-card)] border border-line bg-card p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <span className="border border-gold/40 px-2 py-1 text-[11px] font-semibold tracking-[0.14em] text-gold uppercase">
          {phrase.situation}
        </span>
        <span className="text-sm font-medium text-muted tabular-nums">
          {index + 1} / {phrases.length}
        </span>
      </div>

      <p className="mb-4 text-pretty text-muted">
        Esta frase aparece de verdade nessa situação. Leia o contexto, ouça e veja o termo útil.
      </p>

      <p className="font-serif text-2xl leading-snug font-semibold text-balance text-ink">{phrase.de}</p>

      <button
        type="button"
        onClick={() => playAudio(phrase.audio)}
        className="mt-4 inline-flex min-h-11 items-center gap-2 border border-line bg-paper px-4 text-sm font-medium text-ink"
      >
        <Volume2 size={18} aria-hidden />
        {playing ? "Ouvindo…" : "Ouvir a frase"}
      </button>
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
          {index < phrases.length - 1
            ? "Próximo exercício: próxima frase"
            : "Próximo exercício: ouvir e escolher"}
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={index === 0}
            onClick={() => {
              stopAudio();
              setIndex((n) => n - 1);
            }}
            className="min-h-12 flex-1 rounded-xl border border-line text-sm font-medium disabled:opacity-40"
          >
            Anterior
          </button>
          {index < phrases.length - 1 ? (
            <button
              type="button"
              onClick={() => {
                stopAudio();
                setIndex((n) => n + 1);
              }}
              className="min-h-12 flex-1 rounded-xl bg-ink text-sm font-semibold text-paper"
            >
              Próxima frase
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                stopAudio();
                setPhase("listen");
              }}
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
  setPhase,
  phrase,
  playAudio,
  playing,
  stopAudio,
}: {
  setPhase: (p: Phase) => void;
  phrase: Phrase;
  playAudio: (src: string) => void;
  playing: boolean;
  stopAudio: () => void;
}) {
  const options = useMemo(
    () =>
      shuffle([
        phrase.pt,
        ...shuffle(phrases.filter((p) => p.id !== phrase.id).map((p) => p.pt)).slice(0, 2),
      ]),
    [phrase.id, phrase.pt],
  );
  const [selected, setSelected] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<"ok" | "bad" | null>(null);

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

  return (
    <article className="rounded-[var(--radius-card)] border border-line bg-card p-5 shadow-sm">
      <h2 className="text-lg font-semibold text-ink">Ouça e selecione a tradução</h2>
      <p className="mt-1 text-sm text-muted">Toque no botão, ouça a frase e escolha o significado correto.</p>

      <div className="mt-6 flex items-center gap-4">
        <button
          type="button"
          onClick={() => playAudio(phrase.audio)}
          className={`flex h-14 w-14 items-center justify-center bg-ink text-paper ${playing ? "playing-pulse" : ""}`}
          aria-label="Ouvir a frase"
        >
          <Volume2 size={26} />
        </button>
        <p className="text-sm text-muted">{playing ? "Ouvindo a frase…" : "Sem texto na tela. Só o áudio."}</p>
      </div>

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
        {feedback === "ok" ? "Certo. Pode seguir." : feedback === "bad" ? "Não foi essa. A correta ficou marcada." : ""}
      </p>

      <div className="mt-6 border-t border-line pt-4">
        <p className="mb-2 text-sm text-muted">Próximo exercício: diálogo</p>
        {feedback ? (
          <button
            type="button"
            onClick={() => {
              stopAudio();
              setPhase("dialogue");
            }}
            className="min-h-12 w-full rounded-xl bg-ink text-sm font-semibold text-paper"
          >
            Ir para o diálogo
          </button>
        ) : (
          <p className="text-sm text-ink">Responda para continuar.</p>
        )}
      </div>
    </article>
  );
}

function Dialogue({
  setPhase,
  playAudio,
  playing,
  stopAudio,
}: {
  setPhase: (p: Phase) => void;
  playAudio: (src: string) => void;
  playing: boolean;
  stopAudio: () => void;
}) {
  return (
    <article className="rounded-[var(--radius-card)] border border-line bg-card p-5 shadow-sm">
      <h2 className="text-lg font-semibold text-ink">Diálogo — primeiros dias</h2>
      <p className="mt-1 text-sm text-muted">Conversa típica com um colega sobre Probezeit e Krankenkasse.</p>

      <div className="mt-5 flex flex-col gap-3">
        {sampleDialogue.map((turn, i) => {
          const isYou = turn.speaker === "Você";
          return (
            <div key={i} className={`flex ${isYou ? "justify-start" : "justify-end"}`}>
              <div
                className={`max-w-[85%] px-4 py-3 ${
                  isYou ? "border-l-2 border-flag bg-paper" : "border-r-2 border-gold bg-other"
                }`}
              >
                <p className="text-xs font-semibold text-muted">{turn.speaker}</p>
                <p className="mt-1 font-serif text-base font-medium text-ink">{turn.de}</p>
                <p className="mt-1 text-sm text-muted">{turn.pt}</p>
              </div>
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => playAudio("/audio/dialogo.mp3?v=2")}
        className="mt-5 inline-flex min-h-11 items-center gap-2 border border-line bg-paper px-4 text-sm font-medium text-ink"
      >
        <Volume2 size={18} aria-hidden />
        {playing ? "Ouvindo…" : "Ouvir o diálogo"}
      </button>

      <div className="mt-6 border-t border-line pt-4">
        <p className="mb-2 text-sm text-muted">Próximo exercício: combine os pares</p>
        <button
          type="button"
          onClick={() => {
            stopAudio();
            setPhase("match");
          }}
          className="min-h-12 w-full rounded-xl bg-ink text-sm font-semibold text-paper"
        >
          Combinar os pares
        </button>
      </div>
    </article>
  );
}

function MatchBoard({ onDone, onBack }: { onDone: (score: number) => void; onBack: () => void }) {
  const [left, setLeft] = useState(() => shuffle(phrases));
  const [right, setRight] = useState(() => shuffle(phrases));
  const [pickedLeft, setPickedLeft] = useState<string | null>(null);
  const [pickedRight, setPickedRight] = useState<string | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [wrong, setWrong] = useState(false);
  const [misses, setMisses] = useState(0);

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
      if (done.length === phrases.length) onDone(misses);
    } else {
      tone("bad");
      setWrong(true);
      setMisses((n) => n + 1);
      window.setTimeout(() => {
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
        className={`min-h-14 border px-2 py-2 text-left text-sm font-medium ${style}`}
      >
        {side === "left" ? item.term : item.termPt}
      </button>
    );
  }

  return (
    <section className="rounded-[var(--radius-card)] border border-line bg-card p-5 shadow-sm">
      <h2 className="text-lg font-semibold text-ink">Combine os lados</h2>
      <p className="mt-1 text-sm text-muted">Feche os pares para seguir.</p>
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
        {wrong ? "Não combina. Tente outro par." : matched.length ? `${matched.length} par${matched.length > 1 ? "es" : ""} fechado${matched.length > 1 ? "s" : ""}.` : ""}
      </p>
      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={() => {
            setLeft(shuffle(phrases));
            setRight(shuffle(phrases));
            setPickedLeft(null);
            setPickedRight(null);
            setMatched([]);
            setWrong(false);
            setMisses(0);
          }}
          className="min-h-12 flex-1 rounded-xl border border-line text-sm font-medium"
        >
          Reiniciar
        </button>
        <button type="button" onClick={onBack} className="min-h-12 flex-1 rounded-xl border border-line text-sm font-medium">
          Voltar
        </button>
      </div>
      <div className="mt-6 border-t border-line pt-4">
        <p className="text-sm text-muted">Próximo exercício: resultado</p>
      </div>
    </section>
  );
}

function Done({ misses, onRestart }: { misses: number; onRestart: () => void }) {
  const [sent, setSent] = useState(false);
  const ready = misses <= 1;
  const closed = ["📝 Aula", "🔊 Ouvir", "🗣️ Diálogo", "🔗 Pares"];

  return (
    <div className="flex flex-col gap-4">
      <section className="rounded-[var(--radius-card)] border border-line bg-card p-5">
        <p className="text-[11px] font-semibold tracking-[0.18em] text-gold uppercase">Cenário fechado</p>
        <h2 className="mt-1 font-serif text-3xl font-semibold text-ink">Primeiros dias</h2>
        <p className="mt-1 text-sm text-muted">
          {ready
            ? "Você consegue usar Probezeit e Krankenkasse numa conversa real."
            : "O ciclo fechou. Vale repetir o que errou antes da conversa real."}
        </p>
        <ul className="mt-4 grid grid-cols-2 gap-2">
          {closed.map((item) => (
            <li key={item} className="flex items-center gap-2 border border-line bg-paper px-3 py-2 text-sm text-ink">
              <Check size={14} className="text-ok" aria-hidden />
              {item}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-ink">
          {misses === 0 ? "Nenhum erro nos pares." : `${misses} erro${misses > 1 ? "s" : ""} nos pares.`}
        </p>
      </section>

      <section className="rounded-[var(--radius-card)] border border-gold/40 bg-card p-5">
        <p className="text-[11px] font-semibold tracking-[0.18em] text-gold uppercase">Próximo cenário</p>
        <p className="mt-1 text-sm font-semibold text-ink">Oferta de emprego</p>
        <p className="mt-1 text-sm text-muted">Gehalt verhandeln. O mesmo ciclo: contexto, ouvido, conversa, pares.</p>
      </section>

      <section className="rounded-[var(--radius-card)] border border-line bg-card p-5">
        <h3 className="text-sm font-semibold text-ink">O que você faz profissionalmente?</h3>
        <p className="mt-1 text-xs text-muted">Ajuda a priorizar os próximos packs. Anônimo.</p>
        {sent ? (
          <p className="mt-3 text-sm text-ok">Obrigado. Isso ajuda a decidir o conteúdo.</p>
        ) : (
          <form
            className="mt-3 flex flex-col gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
            }}
          >
            <input
              type="text"
              placeholder="Ex.: desenvolvedor, QA, PM, suporte…"
              className="min-h-11 border border-line bg-paper px-3 text-sm text-ink placeholder:text-muted"
            />
            <button type="submit" className="min-h-11 rounded-xl bg-ink text-sm font-medium text-paper">
              Enviar
            </button>
          </form>
        )}
      </section>

      <button
        type="button"
        onClick={onRestart}
        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line text-sm font-medium"
      >
        <RotateCcw size={16} aria-hidden />
        Recomeçar
      </button>
    </div>
  );
}
