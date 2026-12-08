# MVP Reestruturado – Arquitetura Focada em Utilidade Real
**App Android: Alemão útil para entrevista e trabalho em TI na Alemanha**

Documento atualizado com modos de estudo inspirados na forma (não no conteúdo) de apps de língua.

## Lacuna explorada (vs Duolingo e Babbel)

Duolingo e Babbel cobrem bem alemão geral, gramática inicial e hábito.
Eles não cobrem bem frases e situações reais de entrevista técnica, reuniões de equipe, processos ágeis, negociação de salário, Probezeit e burocracia ligada ao emprego.

O app se posiciona como complemento especializado: “o que você precisa falar e entender no trabalho de TI na Alemanha”.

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
   - Botão “Ouvir o diálogo” que reproduz as falas em sequência.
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