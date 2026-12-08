# Landing Page + Mini-App de Validação  
**Alemão útil para o trabalho na Alemanha**

Arquivo atualizado para refletir o MVP focado em utilidade real (situações de entrevista, reuniões e trabalho), não frases genéricas.  
O protótipo deve oferecer uma amostra fiel do que o app entrega: estudo contextualizado de termos/frases profissionais + prática.

## Objetivo
Validar se o público se interessa por um app que ensina o alemão que realmente aparece no mercado de trabalho (especialmente TI, mas aberto a outras áreas).  
Mostrar o fluxo Estudo (com contexto real) → Prática.  
Coletar feedback qualitativo + métricas anônimas + interesse por outras profissões.

## Estrutura de arquivos sugerida

```
/
├── index.html
├── style.css
├── app.js
├── analytics.js          (opcional)
├── terms.json
├── README.md
└── assets/
```

Hospedagem: GitHub Pages, Netlify ou Vercel.

## Requisitos funcionais

### 1. Cabeçalho
- Título: “Alemão para o trabalho na Alemanha”
- Subtítulo: “Termos e frases reais de entrevistas, reuniões e dia a dia profissional. Não é ‘o urso come a maçã’.”
- Mobile-first, dark mode.

### 2. Mini-app fiel ao app (Estudo → Prática)
**Fase 1 – Estudo (principal, acima da dobra)**
- Mostrar termos/frases com:
  - Alemão
  - Tradução
  - Exemplo real de uso profissional
  - Contexto curto (“Quando usar” / situação)
  - Botão de pronúncia (TTS)
- Navegação: Próximo / Anterior
- Botão claro: “Já estudei estes – ir praticar”
- 8–10 itens bem escolhidos de situações reais (entrevista, reunião, burocracia de trabalho).

**Fase 2 – Prática**
- Matching simples com os itens estudados (DE → PT).
- Feedback imediato.
- Opção de voltar a estudar.

Tudo client-side, rápido e bom no celular.

### 3. Seção de contexto
- Explicar em 2–3 frases que o app completo terá mais termos organizados por situação (entrevista técnica, RH, reuniões, processos), repetição espaçada e progresso por objetivo real.
- Deixar claro que o protótipo é uma amostra do fluxo e do tipo de conteúdo.

### 4. Formulário de baixa fricção + mapeamento de profissões
- “Você usaria algo assim?” (Sim / Talvez / Não)
- Campo aberto: “O que mais falta?”
- **Pergunta chave anônima**: “Qual sua área/profissão ou a que você pretende seguir na Alemanha?”  
  (opções rápidas + campo livre: TI, Saúde, Engenharia, Administração, Outra)
- E-mail opcional (“Quer ser avisado?”)
- Nenhum campo obrigatório.
- Isso permite mapear demanda por packs futuros sem identificar a pessoa.

### 5. Rodapé
- Menção a estatísticas anônimas.
- Protótipo de validação.

## Amostra de termos (fiel ao posicionamento)

1. Gehalt verhandeln → Negociar salário  
   Exemplo: “Im Vorstellungsgespräch möchte ich mein Gehalt verhandeln.”  
   Contexto: Fase final da entrevista ou oferta.

2. Sprint-Review → Revisão de sprint  
   Exemplo: “In der Sprint-Review präsentieren wir die Ergebnisse dem Team.”  
   Contexto: Reuniões ágeis em empresas de TI.

3. Probezeit → Período de experiência  
   Exemplo: “Die Probezeit dauert in der Regel sechs Monate.”  
   Contexto: Contrato de trabalho.

4. Code-Review → Revisão de código  
   Exemplo: “Kannst du bitte ein Code-Review machen, bevor wir mergen?”  
   Contexto: Dia a dia de desenvolvimento.

5. Blue Card → Cartão Azul  
   Exemplo: “Ich habe die Blue Card beantragt, um in Deutschland zu arbeiten.”  
   Contexto: Visto/autorização de trabalho qualificado.

6. Stand-up-Meeting → Reunião diária  
   Exemplo: “Im täglichen Stand-up besprechen wir die Fortschritte.”  
   Contexto: Equipes ágeis.

7. Technical Debt → Dívida técnica  
   Exemplo: “Wir müssen die Technical Debt reduzieren, bevor wir neue Features starten.”  
   Contexto: Planejamento técnico.

8. Krankenkasse → Plano de saúde  
   Exemplo: “Welche Krankenkasse empfehlt ihr für Arbeitnehmer?”  
   Contexto: Primeiros passos após chegar / emprego.

(Usar 8 destes no protótipo.)

## Rastreamento de profissões / interesse em packs

**Sim, é possível e recomendado de forma anônima.**

Formas práticas:
- No formulário da página: pergunta de múltipla escolha + campo livre sobre área/profissão (sem nome, e-mail ou qualquer identificador). Dados agregados.
- No post dos grupos: perguntar diretamente nos comentários (“Qual área vocês mais precisam? TI, saúde, engenharia…?”). Costuma gerar respostas boas.
- Analytics: evento `profession_selected` (valor anônimo: “ti”, “saude”, etc.).

Isso ajuda a decidir se vale a pena packs futuros (saúde, engenharia etc.) sem complicar privacidade.

## Eventos a rastrear (anônimos)
- page_view, study_start, term_viewed, pronunciation_played
- study_to_practice, game_start, round_completed
- form_viewed, form_submitted
- profession_selected (se implementado)

## Requisitos não-funcionais
- Mobile-first, dark mode, vanilla JS, rápido, privacidade (sem cookies de terceiros).

## Design
- Estudo com contexto real como elemento principal.
- Tom direto: utilidade para o trabalho, não curso genérico.
- Sessão curta.

## Próximos passos para codar
1. HTML/CSS com foco no estudo contextualizado.
2. terms.json com os exemplos e contextos acima.
3. Lógica estudo → prática.
4. Formulário com pergunta de profissão.
5. Analytics + publicação.

---
Quando for codar, este arquivo é a referência.  
Alinhado com o `mvp-reestruturado.md`.
