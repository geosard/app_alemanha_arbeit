import { useEffect, useRef, useState } from "react";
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

  return (
    <div className="mx-auto min-h-screen max-w-lg px-4 pb-16">
      <div className="mb-5 h-1.5 w-full bg-linear-to-r from-ink from-33% via-flag via-66% to-gold" />
      <header className="mb-6">
        <p className="text-sm font-medium tracking-wide text-muted uppercase">Protótipo</p>
        <h1 className="mt-1 text-3xl font-semibold text-balance text-ink">Alemão no trabalho</h1>
        <p className="mt-2 text-pretty text-muted">
          Aula, ouvir e escolher, diálogo e depois o matching.
        </p>
      </header>

      {phase === "aula" ? <Aula setPhase={setPhase} index={index} setIndex={setIndex} phrase={phrase} playAudio={playAudio} playing={playing} voiceNote={voiceNote} /> : null}

      {phase === "listen" ? <Listen setPhase={setPhase} phrase={phrase} playAudio={playAudio} playing={playing} /> : null}

      {phase === "dialogue" ? <Dialogue setPhase={setPhase} /> : null}

      {phase === "match" ? (
        <MatchBoard
          onDone={(score) => {
            setHits(score);
            setPhase("done");
          }}
          onBack={() => setPhase("dialogue")}
        />
      ) : null}

      {phase === "done" ? <Done misses={hits} onRestart={restart} /> : null}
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
}: {
  setPhase: (p: Phase) => void;
  index: number;
  setIndex: (n: number | ((n: number) => number)) => void;
  phrase: Phrase;
  playAudio: (src: string) => void;
  playing: boolean;
  voiceNote: string | null;
}) {
  return (
    <article className="rounded-[var(--radius-card)] border border-line bg-card p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <span className="rounded-full bg-gold px-3 py-1 text-sm font-semibold text-ink">{phrase.situation}</span>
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
        className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-paper px-4 text-sm font-medium text-ink"
      >
        <Volume2 size={18} aria-hidden />
        {playing ? "Ouvindo…" : "Ouvir a frase"}
      </button>
      {voiceNote ? <p className="mt-2 text-sm text-muted">{voiceNote}</p> : null}

      <div className="mt-5 border-l-4 border-gold bg-paper px-4 py-3">
        <p className="text-xs font-semibold tracking-wide text-muted uppercase">Tradução</p>
        <p className="mt-1 text-pretty text-ink">{phrase.pt}</p>
      </div>

      <p className="mt-4 text-sm text-muted">
        <span className="font-semibold text-ink">{phrase.term}</span>
        {" = "}
        {phrase.termPt}. {phrase.note}
      </p>

      <div className="mt-6 flex gap-2">
        <button
          type="button"
          disabled={index === 0}
          onClick={() => setIndex((n) => n - 1)}
          className="min-h-12 flex-1 rounded-xl border border-line text-sm font-medium disabled:opacity-40"
        >
          Anterior
        </button>
        {index < phrases.length - 1 ? (
          <button
            type="button"
            onClick={() => setIndex((n) => n + 1)}
            className="min-h-12 flex-1 rounded-xl bg-flag text-sm font-semibold text-white"
          >
            Próxima frase
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setPhase("listen")}
            className="min-h-12 flex-1 rounded-xl bg-flag text-sm font-semibold text-white"
          >
            Ouvir e escolher
          </button>
        )}
      </div>
    </article>
  );
}

function Listen({
  setPhase,
  phrase,
  playAudio,
  playing,
}: {
  setPhase: (p: Phase) => void;
  phrase: Phrase;
  playAudio: (src: string) => void;
  playing: boolean;
}) {
  const options = shuffle([
    phrase.pt,
    ...shuffle(phrases.filter((p) => p.id !== phrase.id).map((p) => p.pt)).slice(0, 2),
  ]);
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

      <div className="mt-6 flex justify-center">
        <button
          type="button"
          onClick={() => playAudio(phrase.audio)}
          className="flex h-16 w-16 items-center justify-center rounded-full bg-flag text-white"
          aria-label="Ouvir a frase"
        >
          <Volume2 size={28} />
        </button>
      </div>
      {playing ? <p className="mt-2 text-center text-sm text-muted">Ouvindo…</p> : null}

      <div className="mt-6 flex flex-col gap-3">
        {options.map((opt) => {
          const isCorrect = opt === phrase.pt;
          const isSelected = selected === opt;
          let style = "border-line bg-paper text-ink";
          if (feedback && isCorrect) style = "border-ok bg-ok text-white";
          else if (feedback && isSelected && !isCorrect) style = "border-bad bg-bad text-white";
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
        <button
          type="button"
          onClick={() => setPhase("dialogue")}
          className="mt-6 min-h-12 w-full rounded-xl bg-flag text-sm font-semibold text-white"
        >
          Continuar para o diálogo
        </button>
      ) : null}
    </article>
  );
}

function Dialogue({ setPhase }: { setPhase: (p: Phase) => void }) {
  const [speaking, setSpeaking] = useState(false);

  function playDialogue() {
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    let i = 0;
    function speakNext() {
      if (i >= sampleDialogue.length) {
        setSpeaking(false);
        return;
      }
      const turn = sampleDialogue[i];
      const utter = new SpeechSynthesisUtterance(turn.de);
      utter.lang = "de-DE";
      utter.rate = 0.9;
      utter.onend = () => {
        i += 1;
        setTimeout(speakNext, 400);
      };
      utter.onerror = () => {
        setSpeaking(false);
      };
      window.speechSynthesis.speak(utter);
    }
    window.speechSynthesis.cancel();
    speakNext();
  }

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
                className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                  isYou ? "bg-paper border border-line" : "bg-flag/10 border border-flag/20"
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
        onClick={playDialogue}
        className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-paper px-4 text-sm font-medium text-ink"
      >
        <Volume2 size={18} aria-hidden />
        {speaking ? "Parando…" : "Ouvir o diálogo"}
      </button>

      <button
        type="button"
        onClick={() => setPhase("match")}
        className="mt-4 min-h-12 w-full rounded-xl bg-flag text-sm font-semibold text-white"
      >
        Praticar os pares
      </button>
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
    if (locked) style = "border-ok bg-ok text-white";
    else if (bad) style = "border-bad bg-bad-bg text-bad";
    else if (active) style = "border-gold bg-gold/30 text-ink";
    return (
      <button
        key={`${side}-${id}`}
        type="button"
        disabled={locked}
        onClick={() => pick(side, id)}
        className={`min-h-14 rounded-xl border px-2 py-2 text-sm font-medium ${style}`}
      >
        {side === "left" ? item.term : item.termPt}
      </button>
    );
  }

  return (
    <section className="rounded-[var(--radius-card)] border border-line bg-card p-5 shadow-sm">
      <h2 className="text-lg font-semibold text-ink">Combine os lados</h2>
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
    </section>
  );
}

function Done({ misses, onRestart }: { misses: number; onRestart: () => void }) {
  const [sent, setSent] = useState(false);

  return (
    <div className="flex flex-col gap-4">
      <section className="rounded-[var(--radius-card)] border border-line bg-card p-5">
        <div className="mb-2 flex items-center gap-2 text-ok">
          <Check size={18} aria-hidden />
          <p className="text-sm font-semibold">Pares fechados</p>
        </div>
        <p className="font-serif text-3xl font-semibold text-ink tabular-nums">{misses === 0 ? "Perfeito" : `${misses} erro${misses > 1 ? "s" : ""}`}</p>
        <p className="mt-1 text-sm text-muted">Você passou pela aula, pelo ouvir e escolher, pelo diálogo e pelo matching.</p>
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
              className="min-h-11 rounded-xl border border-line bg-paper px-3 text-sm"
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
