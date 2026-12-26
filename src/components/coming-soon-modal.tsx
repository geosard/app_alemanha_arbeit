import { useEffect, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import type { Pack } from "@/data";
import { trackEvent, type UserSituation } from "@/lib/tracking";

const SITUATIONS: UserSituation[] = [
  "Procurando vaga",
  "Já tenho entrevista/oferta",
  "Já trabalho na Alemanha",
  "Outra área",
];

export function ComingSoonModal({
  pack,
  onClose,
}: {
  pack: Pack | null;
  onClose: () => void;
}) {
  const [situation, setSituation] = useState<UserSituation | null>(null);
  const [email, setEmail] = useState("");
  const [blocker, setBlocker] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!pack) return;
    setSituation(null);
    setEmail("");
    setBlocker("");
    setError(null);
    setSubmitted(false);
  }, [pack]);

  useEffect(() => {
    if (!pack) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [pack, onClose]);

  if (!pack) return null;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!pack) return;
    if (!situation) {
      setError("Escolha sua situação hoje antes de enviar.");
      return;
    }
    setError(null);
    void trackEvent({
      event: "coming_soon_submit",
      packId: pack.id,
      situacao: situation,
      email: email.trim() || undefined,
      comentario: blocker.trim() || undefined,
      timestamp: new Date().toISOString(),
    });
    setSubmitted(true);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 p-0 sm:items-center sm:p-4"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="coming-soon-title"
        className="w-full max-w-md rounded-t-2xl border border-line bg-card p-5 shadow-xl sm:rounded-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.18em] text-gold uppercase">
              Em breve · {pack.title}
            </p>
            <h2 id="coming-soon-title" className="mt-1 font-serif text-xl font-semibold text-ink">
              Estamos decidindo qual pacote produzir primeiro.
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-paper text-ink"
          >
            <X size={18} aria-hidden />
          </button>
        </div>

        {submitted ? (
          <div className="mt-5">
            <div className="rounded-xl border border-ok bg-ok-bg px-4 py-3 text-sm text-ok">
              Voto registrado. Obrigado por ajudar a priorizar o próximo pacote!
            </div>
            <button
              type="button"
              onClick={onClose}
              className="mt-4 min-h-12 w-full rounded-xl bg-ink text-sm font-semibold text-paper"
            >
              Voltar aos pacotes
            </button>
          </div>
        ) : (
          <form className="mt-4 flex flex-col gap-4" onSubmit={handleSubmit}>
            <fieldset>
              <legend className="text-sm font-semibold text-ink">Qual sua situação hoje?</legend>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {SITUATIONS.map((opt) => {
                  const active = situation === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setSituation(opt);
                        setError(null);
                      }}
                      aria-pressed={active}
                      className={`min-h-11 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-colors ${
                        active
                          ? "border-ink bg-ink text-paper"
                          : "border-line bg-paper text-ink hover:border-ink/40"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div>
              <label htmlFor="cs-email" className="block text-xs font-semibold text-muted">
                E-mail para aviso de lançamento (opcional)
              </label>
              <input
                id="cs-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="voce@exemplo.com"
                className="mt-1 min-h-11 w-full rounded-xl border border-line bg-paper px-3 text-sm text-ink placeholder:text-muted/70"
              />
            </div>

            <div>
              <label htmlFor="cs-blocker" className="block text-xs font-semibold text-muted">
                Qual situação mais trava você hoje? (opcional)
              </label>
              <input
                id="cs-blocker"
                type="text"
                maxLength={140}
                value={blocker}
                onChange={(e) => setBlocker(e.target.value)}
                placeholder="Ex.: ligação do RH, negociar salário, entender fala rápida…"
                className="mt-1 min-h-11 w-full rounded-xl border border-line bg-paper px-3 text-sm text-ink placeholder:text-muted/70"
              />
            </div>

            {error ? (
              <p className="text-xs font-medium text-bad" role="alert">
                {error}
              </p>
            ) : null}

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="min-h-12 flex-1 rounded-xl border border-line bg-paper text-sm font-medium text-ink"
              >
                Agora não
              </button>
              <button
                type="submit"
                className="min-h-12 flex-1 rounded-xl bg-ink text-sm font-semibold text-paper"
              >
                Enviar voto
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
