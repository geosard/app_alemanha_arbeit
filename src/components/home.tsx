import { useEffect, useMemo, useState } from "react";
import { ArrowRight, BookOpen, Lock, RotateCcw } from "lucide-react";
import { activePacks, comingSoonPacks, type Pack } from "@/data";
import { ComingSoonModal } from "@/components/coming-soon-modal";
import {
  createDefaultStore,
  getDueSm2Items,
  loadStudyStore,
  type PackProgress,
  type StudyPhase,
  type StudyStore,
} from "@/lib/storage";
import { PACK2_INTEREST_GATE_ENABLED, trackEvent } from "@/lib/tracking";

function computePackPercent(pack: Pack, progress?: PackProgress): number {
  if (!progress) return 0;
  const completedCount = progress.completedPhases.length;
  if (completedCount >= 4) return 100;
  const phraseCount = Math.max(1, pack.phrases.length);
  const partialFromAula = progress.aulaIndex > 0 ? Math.round(((progress.aulaIndex + 1) / phraseCount) * 15) : 0;
  const partialFromListen = Math.round((progress.listenCorrectIds.length / phraseCount) * 15);
  return Math.min(95, completedCount * 25 + Math.max(partialFromAula, partialFromListen));
}

export function HomeScreen({
  onStartPack,
  onStartReview,
}: {
  onStartPack: (packId: string) => void;
  onStartReview: () => void;
}) {
  const defaultPackId = activePacks[0].id;
  const [store, setStore] = useState<StudyStore>(() => createDefaultStore(defaultPackId));
  const [comingSoonTarget, setComingSoonTarget] = useState<Pack | null>(null);
  const [pack2GateOpen, setPack2GateOpen] = useState(false);
  const [pack2Email, setPack2Email] = useState("");
  const [pack2InterestSent, setPack2InterestSent] = useState(false);

  useEffect(() => {
    setStore(loadStudyStore(defaultPackId));
  }, [defaultPackId]);

  const dueItems = useMemo(() => getDueSm2Items(store.sm2), [store.sm2]);
  const dueCount = dueItems.length;

  const pack1 = activePacks[0];
  const pack2 = activePacks[1];
  const pack1Progress = store.packProgress[pack1.id];
  const pack1Percent = computePackPercent(pack1, pack1Progress);
  const pack1Completed = (pack1Progress?.completedPhases.length ?? 0) >= 4;

  function handleOpenPack(pack: Pack, index: number) {
    if (index === 1 && PACK2_INTEREST_GATE_ENABLED && !pack1Completed) {
      setPack2InterestSent(false);
      setPack2Email("");
      setPack2GateOpen(true);
      void trackEvent({
        event: "pack2_interest",
        packId: pack.id,
        action: "opened_gate",
        timestamp: new Date().toISOString(),
      });
      return;
    }
    onStartPack(pack.id);
  }

  function handleClickComingSoon(pack: Pack) {
    void trackEvent({
      event: "coming_soon_click",
      packId: pack.id,
      timestamp: new Date().toISOString(),
    });
    setComingSoonTarget(pack);
  }

  return (
    <div className="min-h-screen bg-paper">
      {/* Acento fino superior da bandeira alemã */}
      <div className="h-1 w-full bg-flag" aria-hidden />

      <div className="mx-auto max-w-lg px-4 pt-6 pb-12">
        {/* Cabeçalho direto com proposta de valor + acesso em 1 toque */}
        <header className="rounded-[var(--radius-card)] border border-line bg-card p-5 shadow-sm">
          <p className="text-[11px] font-semibold tracking-[0.2em] text-gold uppercase">
            Alemão no trabalho · Beta
          </p>
          <h1 className="mt-1.5 font-serif text-2xl leading-snug font-semibold text-ink sm:text-3xl">
            Alemão no trabalho na Alemanha — Entrevista, Contrato e Primeiros 90 Dias
          </h1>
          <p className="mt-2 text-sm text-muted">
            Sem login e sem prompt de IA: ouça frases reais em ritmo natural, treine o ouvido e revise só o que errou.
          </p>

          <button
            type="button"
            onClick={() => onStartPack(pack1.id)}
            className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-ink px-4 text-sm font-semibold text-paper"
          >
            <BookOpen size={17} aria-hidden />
            {pack1Percent > 0 ? `Continuar Pacote 1 (${pack1Percent}%)` : "Começar Pacote 1 grátis"}
            <ArrowRight size={16} aria-hidden />
          </button>
        </header>

        {/* Atalho em destaque para fila SM-2 */}
        {dueCount > 0 ? (
          <button
            type="button"
            onClick={onStartReview}
            className="mt-4 flex w-full items-center justify-between rounded-xl border border-gold bg-other px-4 py-3 text-left shadow-xs"
          >
            <div className="flex items-center gap-2.5">
              <RotateCcw size={18} className="shrink-0 text-ink" aria-hidden />
              <div>
                <p className="text-sm font-semibold text-ink">Revisar meus erros ({dueCount})</p>
                <p className="text-xs text-muted">
                  {dueCount === 1
                    ? "1 frase pendente na fila SM-2"
                    : `${dueCount} frases pendentes na fila SM-2`}
                </p>
              </div>
            </div>
            <span className="rounded-lg bg-ink px-3 py-1.5 text-xs font-semibold text-paper">
              Revisar
            </span>
          </button>
        ) : null}

        {/* Lista dos 2 pacotes ativos */}
        <section className="mt-6" aria-labelledby="active-packs-heading">
          <h2
            id="active-packs-heading"
            className="text-xs font-semibold tracking-[0.16em] text-muted uppercase"
          >
            Pacotes disponíveis agora
          </h2>
          <div className="mt-3 flex flex-col gap-3">
            {activePacks.map((pack, idx) => {
              const progress = store.packProgress[pack.id];
              const percent = computePackPercent(pack, progress);
              return (
                <article
                  key={pack.id}
                  className="rounded-[var(--radius-card)] border border-line bg-card p-4 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="inline-block border border-gold/40 px-2 py-0.5 text-[10px] font-semibold tracking-[0.14em] text-gold uppercase">
                        {idx === 0 ? "Pacote 1 · Gratuito" : "Pacote 2 · Degustação"}
                      </span>
                      <h3 className="mt-1.5 font-serif text-lg font-semibold text-ink">
                        {pack.title}
                      </h3>
                    </div>
                    <span className="shrink-0 text-xs font-bold text-ink tabular-nums">
                      {percent}% concluído
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-muted">{pack.subtitle}</p>

                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-paper">
                    <div
                      className="h-full bg-gold transition-all"
                      style={{ width: `${percent}%` }}
                    />
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <span className="text-xs text-muted tabular-nums">
                      {pack.phrases.length} frases · {pack.dialogues.length} diálogo
                    </span>
                    <button
                      type="button"
                      onClick={() => handleOpenPack(pack, idx)}
                      className="min-h-10 rounded-xl bg-ink px-4 text-xs font-semibold text-paper"
                    >
                      {percent > 0 ? "Continuar" : idx === 0 ? "Estudar agora" : "Testar pacote"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Seção Próximos pacotes (Em breve) — Painted Door */}
        <section className="mt-7" aria-labelledby="coming-soon-heading">
          <div className="flex items-baseline justify-between gap-2">
            <h2
              id="coming-soon-heading"
              className="text-xs font-semibold tracking-[0.16em] text-muted uppercase"
            >
              Próximos pacotes (Em breve)
            </h2>
            <span className="text-[11px] text-muted">Toque para votar</span>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {comingSoonPacks.map((pack) => (
              <button
                key={pack.id}
                type="button"
                onClick={() => handleClickComingSoon(pack)}
                className="flex flex-col items-start justify-between rounded-[var(--radius-card)] border border-line bg-card/80 p-4 text-left transition-colors hover:border-ink/40"
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded border border-line bg-paper px-2 py-0.5 text-[10px] font-semibold tracking-wide text-muted uppercase">
                    <Lock size={11} aria-hidden />
                    Em breve
                  </span>
                </div>
                <h3 className="mt-2 font-serif text-base leading-snug font-semibold text-ink">
                  {pack.title}
                </h3>
                <p className="mt-1 text-xs text-muted">{pack.subtitle}</p>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Modal Painted Door dos 4 cards Em breve */}
      <ComingSoonModal pack={comingSoonTarget} onClose={() => setComingSoonTarget(null)} />

      {/* Passo leve de interesse do Pacote 2 (configurável por PACK2_INTEREST_GATE_ENABLED) */}
      {pack2GateOpen && pack2 ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 p-0 sm:items-center sm:p-4"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPack2GateOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="pack2-gate-title"
            className="w-full max-w-md rounded-t-2xl border border-line bg-card p-5 shadow-xl sm:rounded-2xl"
          >
            <p className="text-[11px] font-semibold tracking-[0.18em] text-gold uppercase">
              Pacote 2 · Primeiros 90 Dias
            </p>
            <h2 id="pack2-gate-title" className="mt-1 font-serif text-xl font-semibold text-ink">
              Quer testar este pacote antes de terminar o Pacote 1?
            </h2>
            <p className="mt-1.5 text-sm text-muted">
              No beta você pode testar livremente. Se quiser, deixe seu e-mail para saber quando a versão completa com todos os áudios estiver pronta.
            </p>

            {pack2InterestSent ? (
              <p className="mt-3 rounded-xl border border-ok bg-ok-bg px-3 py-2 text-xs font-medium text-ok">
                Interesse registrado! Você já pode abrir e testar o Pacote 2.
              </p>
            ) : (
              <form
                className="mt-4 flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  void trackEvent({
                    event: "pack2_interest",
                    packId: pack2.id,
                    action: "submitted_interest",
                    email: pack2Email.trim() || undefined,
                    timestamp: new Date().toISOString(),
                  });
                  setPack2InterestSent(true);
                }}
              >
                <input
                  type="email"
                  value={pack2Email}
                  onChange={(e) => setPack2Email(e.target.value)}
                  placeholder="E-mail opcional para aviso"
                  className="min-h-11 flex-1 rounded-xl border border-line bg-paper px-3 text-sm text-ink placeholder:text-muted/70"
                />
                <button
                  type="submit"
                  className="min-h-11 rounded-xl border border-line bg-paper px-3 text-xs font-semibold text-ink"
                >
                  Tenho interesse
                </button>
              </form>
            )}

            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => setPack2GateOpen(false)}
                className="min-h-12 flex-1 rounded-xl border border-line bg-paper text-sm font-medium text-ink"
              >
                Voltar
              </button>
              <button
                type="button"
                onClick={() => {
                  setPack2GateOpen(false);
                  void trackEvent({
                    event: "pack2_interest",
                    packId: pack2.id,
                    action: "continued_to_test",
                    timestamp: new Date().toISOString(),
                  });
                  onStartPack(pack2.id);
                }}
                className="min-h-12 flex-1 rounded-xl bg-ink text-sm font-semibold text-paper"
              >
                Testar Pacote 2 agora
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export type AppView =
  | { mode: "home" }
  | { mode: "study"; packId: string; phase: StudyPhase };
