# MVP Reestruturado – Arquitetura Focada em Utilidade Real
**App Android: Alemão útil para entrevista e trabalho em TI na Alemanha**

Documento atualizado com modos de estudo inspirados na forma (não no conteúdo) de apps de língua.

## Lacuna explorada (vs Duolingo e Babbel)

Duolingo e Babbel cobrem bem alemão geral, gramática inicial e hábito.
Eles não cobrem bem frases e situações reais de entrevista técnica, reuniões de equipe, processos ágeis, negociação de salário, Probezeit e burocracia ligada ao emprego.

O app se posiciona como complemento especializado: “o que você precisa falar e entender no trabalho de TI na Alemanha”.

## Diferencial contra IA gratuita

A IA gera frases boas e responde qualquer situação na hora. O app não compete nisso.

O diferencial é o caminho pronto para um resultado específico: passar na entrevista e sobreviver aos primeiros 90 dias no emprego de TI na Alemanha.

| Necessidade | IA gratuita | Este app |
|---|---|---|
| Saber o que perguntar | A pessoa precisa saber | O pack já escolheu |
| Ouvir sem ver o texto | Quase sempre mostra a frase | Ouvir e escolher esconde o alemão |
| Lembrar depois | Só se colar o histórico | Revisão guarda o que errou |
| Confiar em Probezeit, Blue Card, Krankenkasse | Pode inventar detalhe | Conteúdo revisado para emprego de TI |
| 5 minutos offline | Abre chat, digita, espera | Abre e treina |
| Saber o que já cobriu | Sem currículo | Fecha por cenário |

Frase de produto: a IA é um tutor que você dirige. O app é o caminho já preparado.

### O que isso exige no produto
- Mostrar a curadoria na tela: situação, “quando usar”, e que o item foi revisado para TI na Alemanha.
- Manter “ouvir sem texto” como modo principal. É o que o chat faz mal.
- Fechar por cenário (“você treinou: negociar salário na oferta”), não só por lição genérica.
- Revisão do que a pessoa errou, mesmo que o SRS do MVP seja simples.
- Não colocar “pergunte à IA” no centro. Se existir, fica como extra.

### Marketing
Não dizer “melhor que ChatGPT”. Dizer o trabalho que a IA não faz pela pessoa.

- Título: Alemão que aparece no trabalho. Sem precisar saber o que perguntar.
- Subtítulo: Frases de entrevista, reunião e burocracia de emprego na Alemanha. Você ouve, treina e revisa. Offline.
- Contraste: “Estudando com IA, ela responde qualquer coisa. Este app já traz o estudo pronto como o que você vai precisar falar no trabalho.”
- Prova: packs nomeados (Entrevista técnica, RH, Reuniões, Ágil, Primeiros dias) + áudio + “quando usar”.
- Para quem já usa IA: “Use a IA para a dúvida pontual. Use o app para não esquecer e para treinar o ouvido.”

Público que paga: quem tem entrevista ou oferta e não quer chegar no stand-up ou na conversa de Probezeit improvisando no chat.

## Gamificação que cabe neste app

Não usar vidas, ranking, moedas ou mascote. Isso parece Duolingo e desvia do trabalho.

O jogo é fechar um cenário real.

- Unidade de progresso: cenário (oferta, primeiros dias, stand-up), não XP.
- Recompensa: “você consegue usar isto numa conversa real”, mais o próximo cenário.
- Loop: errou → volta só no que errou. Acertou → cenário fecha.
- Streak só se for “dias até a entrevista”, não culpa de coruja.
- Sem competição. O adversário é a reunião de amanhã.

## Princípio do conteúdo
Cada item responde: “Isso aparece de verdade numa entrevista, reunião ou situação de trabalho?”

## Modos de estudo e prática

Três formatos complementares. Nenhum substitui o outro. Todos priorizam utilidade real no trabalho.

1. **Aula curta (explicação + exemplos práticos)**
   - Título da situação (ex.: “Na oferta de emprego”, “Pedido de code review”).
   - 2–4 linhas de contexto em português explicando quando e por que a frase aparece.
   - 1–2 frases reais em alemão com tradução logo abaixo.
   - Destaque do termo útil.
   - Serve para apresentar o “quando e como” antes de qualquer teste.

2. **Ouvir e escolher**
   - Botão de áudio (ícone de volume, sem texto em alemão na tela).
   - Usuário escuta a frase e seleciona a tradução correta entre 3 opções em português.
   - Treina compreensão auditiva no contexto profissional, sem depender de imagem ou texto escrito.
   - Opções distratoras vêm de outras frases do mesmo pack.

3. **Diálogo**
   - Bolhas de conversa (colegas de time, RH, funcionário do governo, imigrante em situação burocrática).
   - Cada fala mostra alemão + tradução.
   - Termos-chave podem ser destacados.
   - Botão “Ouvir o diálogo” que reproduz as falas em sequência, com voz diferente para cada lado.
   - No app isso é simples: o áudio é gravado na produção do conteúdo, uma voz por falante (ex.: você e colega), e o player só toca os turnos em ordem. Não depende da voz do celular.
   - Exemplos: stand-up, pedido de code review, conversa sobre Probezeit, Blue Card ou negociação de salário.

Após os modos de estudo, a prática de matching (colunas separadas: alemão à esquerda, português à direita) e a revisão espaçada continuam disponíveis.

## Visão geral do fluxo

1. Home com progresso por objetivo real
2. Aula curta da situação
3. Ouvir e escolher
4. Diálogo (quando a situação tiver conversa natural)
5. Matching (quando fizer sentido)
6. Revisão SRS
7. Estatísticas por cenário

## Esquema de dados (extensão)

Além dos itens atuais (de, pt, examples, context, tags, scenario), o conteúdo pode ter:

- `lesson` (texto curto de contexto em PT)
- `dialogue` (array de turnos: speaker, de, pt, highlight opcional)
- `listen` (áudio da frase + opções de tradução)

## Escopo mínimo do MVP

- 120–180 itens de alta utilidade real.
- Categorias: Entrevista técnica, Entrevista RH, Reuniões, Processos ágeis, Burocracia de emprego.
- Os três modos acima em pelo menos uma situação de cada categoria principal.
- SM-2 básico, offline, ads + compra única.

## Estimativa
4–7 semanas part-time. Gargalo continua sendo conteúdo contextualizado e revisado.

---
Este documento é a referência principal da arquitetura.