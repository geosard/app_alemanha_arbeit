/**
 * Endpoint do Google Apps Script para captura real de demanda e telemetria anônima.
 */
export const FEEDBACK_ENDPOINT =
  "https://script.google.com/macros/s/AKfycbwgeoY3uxjtmpCS854DORVoautdwmBXTPINivzsj2zpmpw7u3r-QNkUzfYUoyXEtGIZLA/exec";

/**
 * Flag configurável para o beta: quando true, exibe um passo leve de intenção de
 * interesse se o usuário abrir o Pacote 2 antes de concluir o Pacote 1 (sem impedir o teste).
 */
export const PACK2_INTEREST_GATE_ENABLED = true;

export type UserSituation =
  | "Procurando vaga"
  | "Já tenho entrevista/oferta"
  | "Já trabalho na Alemanha"
  | "Outra área";

export type TrackingEvent =
  | {
      event: "coming_soon_click";
      packId: string;
      timestamp: string;
    }
  | {
      event: "coming_soon_submit";
      packId: string;
      situacao: UserSituation;
      email?: string;
      comentario?: string;
      timestamp: string;
    }
  | {
      event: "pack_started";
      packId: string;
      timestamp: string;
    }
  | {
      event: "ouvir_completed";
      packId: string;
      timestamp: string;
    }
  | {
      event: "pack_completed";
      packId: string;
      misses: number;
      timestamp: string;
    }
  | {
      event: "pack2_interest";
      packId: string;
      action: "opened_gate" | "submitted_interest" | "continued_to_test";
      email?: string;
      timestamp: string;
    };

const LOCAL_EVENTS_KEY = "alemao-no-trabalho:events:v1";
const MAX_LOCAL_EVENTS = 100;

function persistEventLocally(payload: TrackingEvent): void {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(LOCAL_EVENTS_KEY);
    const list: TrackingEvent[] = raw ? (JSON.parse(raw) as TrackingEvent[]) : [];
    const next = [...list.slice(-(MAX_LOCAL_EVENTS - 1)), payload];
    window.localStorage.setItem(LOCAL_EVENTS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
}

export function getTrackedEvents(): TrackingEvent[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_EVENTS_KEY);
    return raw ? (JSON.parse(raw) as TrackingEvent[]) : [];
  } catch {
    return [];
  }
}

function buildAppsScriptBody(payload: TrackingEvent): string {
  const situacao =
    "situacao" in payload
      ? payload.situacao
      : "action" in payload
        ? payload.action
        : "";
  const email = "email" in payload ? (payload.email ?? "") : "";
  const comentario =
    "comentario" in payload
      ? (payload.comentario ?? "")
      : "misses" in payload
        ? `misses:${payload.misses}`
        : "";

  return JSON.stringify({
    timestamp: payload.timestamp || new Date().toISOString(),
    event: payload.event,
    packId: payload.packId,
    situacao,
    email,
    comentario,
  });
}

export async function trackEvent(payload: TrackingEvent): Promise<void> {
  persistEventLocally(payload);

  const endpoint = FEEDBACK_ENDPOINT.trim();
  if (!endpoint || typeof fetch === "undefined") return;
  if (typeof navigator !== "undefined" && navigator.onLine === false) return;

  try {
    await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },
      body: buildAppsScriptBody(payload),
      keepalive: true,
    });
  } catch {
    // Fallback silencioso caso o navegador bloqueie leitura de resposta/redirect CORS ou esteja offline
  }
}
