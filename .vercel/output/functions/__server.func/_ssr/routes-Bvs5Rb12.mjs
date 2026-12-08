import { i as __toESM } from "../_runtime.mjs";
import { K as require_react, b as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as Check, r as RotateCcw, t as Volume2 } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-Bvs5Rb12.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var phrases = [
	{
		id: "gehalt",
		situation: "Entrevista — a oferta",
		de: "Im Vorstellungsgespräch möchte ich mein Gehalt verhandeln.",
		pt: "Na entrevista de emprego quero negociar meu salário.",
		term: "Gehalt verhandeln",
		termPt: "negociar salário",
		note: "Use na fase final, quando a empresa já fez uma oferta.",
		audio: "/audio/gehalt.mp3"
	},
	{
		id: "sprint",
		situation: "Reunião ágil",
		de: "In der Sprint-Review präsentieren wir die Ergebnisse dem Team.",
		pt: "Na revisão de sprint apresentamos os resultados ao time.",
		term: "Sprint-Review",
		termPt: "revisão de sprint",
		note: "Reunião em que o time mostra o que ficou pronto.",
		audio: "/audio/sprint.mp3"
	},
	{
		id: "probezeit",
		situation: "Contrato",
		de: "Die Probezeit dauert in der Regel sechs Monate.",
		pt: "O período de experiência dura normalmente seis meses.",
		term: "Probezeit",
		termPt: "período de experiência",
		note: "Quase todo contrato alemão começa com esse prazo.",
		audio: "/audio/probezeit.mp3"
	},
	{
		id: "codereview",
		situation: "Dia a dia de código",
		de: "Kannst du bitte ein Code-Review machen, bevor wir mergen?",
		pt: "Pode fazer uma revisão de código antes de darmos merge?",
		term: "Code-Review",
		termPt: "revisão de código",
		note: "Pedido comum no chat do time, antes de juntar o código.",
		audio: "/audio/codereview.mp3"
	},
	{
		id: "bluecard",
		situation: "Visto de trabalho",
		de: "Ich habe die Blue Card beantragt, um in Deutschland zu arbeiten.",
		pt: "Solicitei o Cartão Azul para trabalhar na Alemanha.",
		term: "Blue Card",
		termPt: "Cartão Azul",
		note: "Autorização para profissionais qualificados.",
		audio: "/audio/bluecard.mp3"
	},
	{
		id: "standup",
		situation: "Reunião diária",
		de: "Im täglichen Stand-up besprechen wir die Fortschritte.",
		pt: "No stand-up diário discutimos os progressos.",
		term: "Stand-up-Meeting",
		termPt: "reunião diária",
		note: "Costuma durar quinze minutos, de pé ou no remoto.",
		audio: "/audio/standup.mp3"
	},
	{
		id: "debt",
		situation: "Planejamento técnico",
		de: "Wir müssen die Technical Debt reduzieren, bevor wir neue Features starten.",
		pt: "Precisamos reduzir a dívida técnica antes de começar novas features.",
		term: "Technical Debt",
		termPt: "dívida técnica",
		note: "Atalhos de código que vão cobrar um preço depois.",
		audio: "/audio/debt.mp3"
	},
	{
		id: "krankenkasse",
		situation: "Primeiros dias no emprego",
		de: "Welche Krankenkasse empfehlt ihr für Arbeitnehmer?",
		pt: "Qual plano de saúde vocês recomendam para empregados?",
		term: "Krankenkasse",
		termPt: "plano de saúde",
		note: "No emprego alemão você escolhe um seguro de saúde público.",
		audio: "/audio/krankenkasse.mp3"
	}
];
function shuffle(items) {
	const next = [...items];
	for (let i = next.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		const tmp = next[i];
		next[i] = next[j];
		next[j] = tmp;
	}
	return next;
}
function tone(kind) {
	const ctx = new AudioContext();
	const osc = ctx.createOscillator();
	const gain = ctx.createGain();
	osc.connect(gain);
	gain.connect(ctx.destination);
	osc.type = kind === "ok" ? "sine" : "triangle";
	osc.frequency.value = kind === "ok" ? 660 : 196;
	gain.gain.setValueAtTime(.08, ctx.currentTime);
	gain.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + .22);
	osc.start();
	osc.stop(ctx.currentTime + .22);
	osc.onended = () => void ctx.close();
}
function Lesson() {
	const [index, setIndex] = (0, import_react.useState)(0);
	const [phase, setPhase] = (0, import_react.useState)("read");
	const [hits, setHits] = (0, import_react.useState)(0);
	const [playing, setPlaying] = (0, import_react.useState)(false);
	const [voiceNote, setVoiceNote] = (0, import_react.useState)(null);
	const audioRef = (0, import_react.useRef)(null);
	const phrase = phrases[index];
	(0, import_react.useEffect)(() => {
		return () => {
			audioRef.current?.pause();
		};
	}, []);
	function playPhrase(item) {
		audioRef.current?.pause();
		const audio = new Audio(item.audio);
		audioRef.current = audio;
		setPlaying(true);
		setVoiceNote(null);
		audio.onended = () => setPlaying(false);
		audio.onerror = () => {
			setPlaying(false);
			setVoiceNote("O áudio gravado não carregou neste aparelho.");
		};
		audio.play().catch(() => {
			setPlaying(false);
			setVoiceNote("Toque de novo para ouvir. O navegador bloqueou o primeiro play.");
		});
	}
	function restart() {
		audioRef.current?.pause();
		setIndex(0);
		setPhase("read");
		setHits(0);
		setVoiceNote(null);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto min-h-screen max-w-lg px-4 pb-16",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mb-5 h-1.5 w-full bg-linear-to-r from-ink from-33% via-flag via-66% to-gold" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "mb-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-medium tracking-wide text-muted uppercase",
						children: "Protótipo"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-1 text-3xl font-semibold text-balance text-ink",
						children: "Alemão no trabalho"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-pretty text-muted",
						children: "Primeiro a frase no contexto. Depois o par: alemão à esquerda, português à direita."
					})
				]
			}),
			phase === "read" && phrase ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "rounded-[var(--radius-card)] border border-line bg-card p-5 shadow-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-4 flex items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rounded-full bg-gold px-3 py-1 text-sm font-semibold text-ink",
							children: phrase.situation
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-sm font-medium text-muted tabular-nums",
							children: [
								index + 1,
								" / ",
								phrases.length
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-serif text-2xl leading-snug font-semibold text-balance text-ink",
						children: phrase.de
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => playPhrase(phrase),
						className: "mt-4 inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-paper px-4 text-sm font-medium text-ink",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, {
							size: 18,
							"aria-hidden": true
						}), playing ? "Ouvindo…" : "Ouvir a frase"]
					}),
					voiceNote ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted",
						children: voiceNote
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-5 border-l-4 border-gold bg-paper px-4 py-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-semibold tracking-wide text-muted uppercase",
							children: "Tradução"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-pretty text-ink",
							children: phrase.pt
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-4 text-sm text-muted",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-semibold text-ink",
								children: phrase.term
							}),
							" = ",
							phrase.termPt,
							". ",
							phrase.note
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: index === 0,
							onClick: () => setIndex((n) => n - 1),
							className: "min-h-12 flex-1 rounded-xl border border-line text-sm font-medium disabled:opacity-40",
							children: "Anterior"
						}), index < phrases.length - 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setIndex((n) => n + 1),
							className: "min-h-12 flex-1 rounded-xl bg-flag text-sm font-semibold text-white",
							children: "Próxima frase"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setPhase("match"),
							className: "min-h-12 flex-1 rounded-xl bg-flag text-sm font-semibold text-white",
							children: "Praticar os pares"
						})]
					})
				]
			}) : null,
			phase === "match" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MatchBoard, {
				onDone: (score) => {
					setHits(score);
					setPhase("done");
				},
				onBack: () => setPhase("read")
			}) : null,
			phase === "done" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Done, {
				misses: hits,
				onRestart: restart
			}) : null
		]
	});
}
function MatchBoard({ onDone, onBack }) {
	const [left, setLeft] = (0, import_react.useState)(() => shuffle(phrases));
	const [right, setRight] = (0, import_react.useState)(() => shuffle(phrases));
	const [pickedLeft, setPickedLeft] = (0, import_react.useState)(null);
	const [pickedRight, setPickedRight] = (0, import_react.useState)(null);
	const [matched, setMatched] = (0, import_react.useState)([]);
	const [wrong, setWrong] = (0, import_react.useState)(false);
	const [misses, setMisses] = (0, import_react.useState)(0);
	function pick(side, id) {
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
	function tile(side, item) {
		const id = item.id;
		const active = side === "left" ? pickedLeft === id : pickedRight === id;
		const locked = matched.includes(id);
		const bad = wrong && active;
		let style = "border-line bg-card text-ink";
		if (locked) style = "border-ok bg-ok text-white";
		else if (bad) style = "border-bad bg-bad-bg text-bad";
		else if (active) style = "border-gold bg-gold/30 text-ink";
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			disabled: locked,
			onClick: () => pick(side, id),
			className: `min-h-14 rounded-xl border px-2 py-2 text-sm font-medium ${style}`,
			children: side === "left" ? item.term : item.termPt
		}, `${side}-${id}`);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-[var(--radius-card)] border border-line bg-card p-5 shadow-sm",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-lg font-semibold text-ink",
				children: "Combine os lados"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-pretty text-muted",
				children: "Alemão fica só na esquerda. Português fica só na direita. Um par nunca divide a mesma coluna."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 grid grid-cols-2 gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold tracking-wide text-muted uppercase",
						children: "Alemão"
					}), left.map((item) => tile("left", item))]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold tracking-wide text-muted uppercase",
						children: "Português"
					}), right.map((item) => tile("right", item))]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => {
						setLeft(shuffle(phrases));
						setRight(shuffle(phrases));
						setPickedLeft(null);
						setPickedRight(null);
						setMatched([]);
						setWrong(false);
						setMisses(0);
					},
					className: "min-h-12 flex-1 rounded-xl border border-line text-sm font-medium",
					children: "Reiniciar"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onBack,
					className: "min-h-12 flex-1 rounded-xl border border-line text-sm font-medium",
					children: "Voltar a estudar"
				})]
			})
		]
	});
}
function Done({ misses, onRestart }) {
	const [sent, setSent] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "rounded-[var(--radius-card)] border border-line bg-card p-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-2 flex items-center gap-2 text-ok",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
						size: 18,
						"aria-hidden": true
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-semibold",
						children: "Pares fechados"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-serif text-3xl font-semibold text-ink tabular-nums",
					children: misses === 0 ? "Nenhum erro" : `${misses} ${misses === 1 ? "erro" : "erros"}`
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: onRestart,
					className: "mt-4 inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-4 text-sm font-medium",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, {
						size: 16,
						"aria-hidden": true
					}), "Refazer a amostra"]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "rounded-[var(--radius-card)] border border-line bg-card p-5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-lg font-semibold text-ink",
				children: "Feedback anônimo"
			}), sent ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-muted",
				children: "Obrigado. A resposta ficou só neste aparelho."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-4 flex flex-col gap-3",
				onSubmit: (event) => {
					event.preventDefault();
					const data = Object.fromEntries(new FormData(event.currentTarget));
					const prev = JSON.parse(localStorage.getItem("arbeitsdeutsch-feedback") ?? "[]");
					prev.push({
						...data,
						at: (/* @__PURE__ */ new Date()).toISOString()
					});
					localStorage.setItem("arbeitsdeutsch-feedback", JSON.stringify(prev));
					setSent(true);
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm font-medium",
						children: ["Você usaria algo assim?", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							name: "usaria",
							className: "mt-1 min-h-11 w-full rounded-xl border border-line bg-paper px-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "",
									children: "Opcional"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "sim",
									children: "Sim"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "talvez",
									children: "Talvez"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "nao",
									children: "Não"
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm font-medium",
						children: ["Sua área, ou a que pretende seguir", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							name: "area",
							className: "mt-1 min-h-11 w-full rounded-xl border border-line bg-paper px-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "",
									children: "Opcional"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "ti",
									children: "TI"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "saude",
									children: "Saúde"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "engenharia",
									children: "Engenharia"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "administracao",
									children: "Administração"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "outra",
									children: "Outra"
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm font-medium",
						children: ["O que mudaria?", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							name: "nota",
							rows: 3,
							placeholder: "Opcional",
							className: "mt-1 w-full rounded-xl border border-line bg-paper px-3 py-2"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						className: "min-h-12 rounded-xl bg-ink text-base font-semibold text-paper",
						children: "Enviar"
					})
				]
			})]
		})]
	});
}
function Home() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lesson, {}) });
}
//#endregion
export { Home as component };
