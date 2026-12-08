export type Phrase = {
  id: string;
  situation: string;
  de: string;
  pt: string;
  term: string;
  termPt: string;
  note: string;
  audio: string;
};

export const phrases: Phrase[] = [
  {
    id: "gehalt",
    situation: "Entrevista — a oferta",
    de: "Im Vorstellungsgespräch möchte ich mein Gehalt verhandeln.",
    pt: "Na entrevista de emprego quero negociar meu salário.",
    term: "Gehalt verhandeln",
    termPt: "negociar salário",
    note: "Use na fase final, quando a empresa já fez uma oferta.",
    audio: "/audio/gehalt.mp3",
  },
  {
    id: "sprint",
    situation: "Reunião ágil",
    de: "In der Sprint-Review präsentieren wir die Ergebnisse dem Team.",
    pt: "Na revisão de sprint apresentamos os resultados ao time.",
    term: "Sprint-Review",
    termPt: "revisão de sprint",
    note: "Reunião em que o time mostra o que ficou pronto.",
    audio: "/audio/sprint.mp3",
  },
  {
    id: "probezeit",
    situation: "Contrato",
    de: "Die Probezeit dauert in der Regel sechs Monate.",
    pt: "O período de experiência dura normalmente seis meses.",
    term: "Probezeit",
    termPt: "período de experiência",
    note: "Quase todo contrato alemão começa com esse prazo.",
    audio: "/audio/probezeit.mp3",
  },
  {
    id: "codereview",
    situation: "Dia a dia de código",
    de: "Kannst du bitte ein Code-Review machen, bevor wir mergen?",
    pt: "Pode fazer uma revisão de código antes de darmos merge?",
    term: "Code-Review",
    termPt: "revisão de código",
    note: "Pedido comum no chat do time, antes de juntar o código.",
    audio: "/audio/codereview.mp3",
  },
  {
    id: "bluecard",
    situation: "Visto de trabalho",
    de: "Ich habe die Blue Card beantragt, um in Deutschland zu arbeiten.",
    pt: "Solicitei o Cartão Azul para trabalhar na Alemanha.",
    term: "Blue Card",
    termPt: "Cartão Azul",
    note: "Autorização para profissionais qualificados.",
    audio: "/audio/bluecard.mp3",
  },
  {
    id: "standup",
    situation: "Reunião diária",
    de: "Im täglichen Stand-up besprechen wir die Fortschritte.",
    pt: "No stand-up diário discutimos os progressos.",
    term: "Stand-up-Meeting",
    termPt: "reunião diária",
    note: "Costuma durar quinze minutos, de pé ou no remoto.",
    audio: "/audio/standup.mp3",
  },
  {
    id: "debt",
    situation: "Planejamento técnico",
    de: "Wir müssen die Technical Debt reduzieren, bevor wir neue Features starten.",
    pt: "Precisamos reduzir a dívida técnica antes de começar novas features.",
    term: "Technical Debt",
    termPt: "dívida técnica",
    note: "Atalhos de código que vão cobrar um preço depois.",
    audio: "/audio/debt.mp3",
  },
  {
    id: "krankenkasse",
    situation: "Primeiros dias no emprego",
    de: "Welche Krankenkasse empfehlt ihr für Arbeitnehmer?",
    pt: "Qual plano de saúde vocês recomendam para empregados?",
    term: "Krankenkasse",
    termPt: "plano de saúde",
    note: "No emprego alemão você escolhe um seguro de saúde público.",
    audio: "/audio/krankenkasse.mp3",
  },
];
