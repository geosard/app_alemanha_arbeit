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
      event: "dialogo_played";
      packId: string;
      dialogueId: string;
      timestamp: string;
    }
  | {
      event: "dialogo_completed";
      packId: string;
      dialogueId: string;
      timestamp: string;
    }
  | {
      event: "pares_completed";
      packId: string;
      misses: number;
      timestamp: string;
    }
  | {
      event: "revisao_completed";
      packId: string;
      reviewedCount: number;
      misses: number;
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
const SESSION_ID_KEY = "alemao-no-trabalho:session-id:v1";
const MAX_LOCAL_EVENTS = 100;

export function getSessionId(): string {
  if (typeof window === "undefined") return "s_ssr";
  try {
    const existing = window.sessionStorage.getItem(SESSION_ID_KEY);
    if (existing) return existing;
    const rand = Math.random().toString(36).slice(2, 10).padEnd(8, "0").slice(0, 8);
    const created = `s_${rand}`;
    window.sessionStorage.setItem(SESSION_ID_KEY, created);
    return created;
  } catch {
    return "s_anon";
  }
}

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

  let comentario = "";
  if ("comentario" in payload && payload.comentario) {
    comentario = payload.comentario;
  } else if ("dialogueId" in payload) {
    comentario = `dialogueId:${payload.dialogueId}`;
  } else if ("reviewedCount" in payload) {
    comentario = `reviewedCount:${payload.reviewedCount},misses:${payload.misses}`;
  } else if ("misses" in payload) {
    comentario = `misses:${payload.misses}`;
  }

  return JSON.stringify({
    timestamp: payload.timestamp || new Date().toISOString(),
    sessionId: getSessionId(),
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
