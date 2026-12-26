export type PackStatus = "active" | "coming_soon";

export type DialogueSpeaker = "voce" | "colega" | "rh";

export interface Phrase {
  /** ID imutável para preservar o histórico de revisão espaçada (SM-2). Ex.: "p1-01", "p2-01". */
  id: string;
  situation: string;
  de: string;
  pt: string;
  term: string;
  termPt: string;
  note: string;
  /** Caminho do arquivo de áudio .mp3 (obrigatório no build final). */
  audio: string;
  /** Contexto curto em português (2–4 linhas). */
  lesson: string;
}

export interface DialogueLine {
  speaker: DialogueSpeaker;
  de: string;
  pt: string;
}

export interface Dialogue {
  /** ID imutável do diálogo. Ex.: "dlg-p1-01". */
  id: string;
  title: string;
  context: string;
  /** Caminho do .mp3 completo com duas vozes distintas. */
  audio: string;
  lines: DialogueLine[];
}

export interface Pack {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  status: PackStatus;
  phrases: Phrase[];
  dialogues: Dialogue[];
}
