// STATUS: PENDENTE REVISÃO NATIVA
import type { Pack } from "./schema";

export const packs: Pack[] = [
  {
    id: "entrevista-rh-oferta",
    slug: "entrevista-rh-oferta",
    title: "Entrevista de RH, Triagem e Oferta Salarial",
    subtitle:
      "Apresentação, pretensão salarial, aviso prévio, benefícios e negociação antes de assinar.",
    status: "active",
    phrases: [
      {
        id: "p1-01",
        situation: "Abertura da entrevista",
        de: "Ich arbeite seit fünf Jahren im Produkt- und IT-Bereich und suche eine neue Herausforderung in Deutschland.",
        pt: "Trabalho há cinco anos na área de produto e TI e busco um novo desafio na Alemanha.",
        term: "eine neue Herausforderung",
        termPt: "um novo desafio",
        note: "Use logo no início para resumir experiência e objetivo em uma frase.",
        audio: "audio/p1-01.mp3",
        lesson:
          "Na triagem de RH na Alemanha, respostas diretas de 30 a 60 segundos funcionam melhor do que contar todo o currículo em ordem cronológica.",
      },
      {
        id: "p1-02",
        situation: "Triagem de RH — Motivação",
        de: "Meine Wechselmotivation ist es, in einem internationalen Team fachlich weiterzuwachsen.",
        pt: "Minha motivação para mudar é continuar crescendo tecnicamente em um time internacional.",
        term: "Wechselmotivation",
        termPt: "motivação para mudar de emprego",
        note: "Pergunta clássica do RH; evite criticar a empresa atual.",
        audio: "audio/p1-02.mp3",
        lesson:
          "Recrutadores alemães costumam perguntar diretamente o que motiva a troca de vaga. Foque no que você quer construir no próximo passo.",
      },
      {
        id: "p1-03",
        situation: "Triagem de RH — Pretensão salarial",
        de: "Meine Gehaltsvorstellung liegt zwischen 65.000 und 72.000 Euro brutto im Jahr.",
        pt: "Minha pretensão salarial está entre 65.000 e 72.000 euros brutos por ano.",
        term: "Gehaltsvorstellung",
        termPt: "pretensão salarial",
        note: "Na Alemanha, o valor sempre é informado anual e bruto (Jahresbruttogehalt).",
        audio: "audio/p1-03.mp3",
        lesson:
          "Falar salário mensal ou líquido pode gerar ruído na triagem. Traga sempre uma faixa anual bruta pesquisada para o cargo e cidade.",
      },
      {
        id: "p1-04",
        situation: "Negociação — Esclarecer valor",
        de: "Bezieht sich diese Gehaltsspanne auf das Brutto- oder das Nettogehalt?",
        pt: "Essa faixa salarial se refere ao salário bruto ou ao líquido?",
        term: "Brutto / Netto",
        termPt: "bruto / líquido",
        note: "Confirme sempre quando houver bônus ou parte variável no pacote.",
        audio: "audio/p1-04.mp3",
        lesson:
          "Os descontos de impostos e seguridade social na Alemanha são altos e variam conforme a Steuerklasse. Antes de comparar ofertas, confirme se o valor é bruto fixo ou inclui bônus.",
      },
      {
        id: "p1-05",
        situation: "Disponibilidade de início",
        de: "Meine Kündigungsfrist beträgt einen Monat zum Monatsende.",
        pt: "Meu aviso prévio é de um mês até o final do mês.",
        term: "Kündigungsfrist",
        termPt: "aviso prévio",
        note: "Muitas empresas perguntam isso junto com a data mais próxima de início.",
        audio: "audio/p1-05.mp3",
        lesson:
          "A expressão \"zum Monatsende\" indica que o prazo só termina no último dia do mês seguinte ao pedido de demissão.",
      },
      {
        id: "p1-06",
        situation: "Modelo de trabalho",
        de: "Wie ist das Arbeitsmodell geregelt — Homeoffice, hybrid oder vor Ort?",
        pt: "Como funciona o modelo de trabalho — remoto, híbrido ou presencial?",
        term: "Arbeitsmodell",
        termPt: "modelo de trabalho",
        note: "Vale confirmar quantos dias presenciais por semana são exigidos.",
        audio: "audio/p1-06.mp3",
        lesson:
          "Na Alemanha, \"Homeoffice\" costuma ser o termo mais usado para trabalho remoto, enquanto \"vor Ort\" significa presencial no escritório.",
      },
      {
        id: "p1-07",
        situation: "Fechamento da etapa",
        de: "Wie sehen die nächsten Schritte im Bewerbungsprozess aus?",
        pt: "Como são os próximos passos do processo seletivo?",
        term: "nächste Schritte",
        termPt: "próximos passos",
        note: "Mostra organização e ajuda você a alinhar prazos com outras entrevistas.",
        audio: "audio/p1-07.mp3",
        lesson:
          "Perguntar sobre etapas e previsão de retorno é esperado no final de qualquer conversa com o RH.",
      },
      {
        id: "p1-08",
        situation: "Ligação de triagem",
        de: "Könnten Sie das bitte etwas langsamer wiederholen? Ich möchte sicherstellen, dass ich Sie richtig verstehe.",
        pt: "Você poderia repetir isso um pouco mais devagar? Quero garantir que entendi corretamente.",
        term: "langsamer wiederholen",
        termPt: "repetir mais devagar",
        note: "Educado e profissional — melhor do que concordar sem ter entendido.",
        audio: "audio/p1-08.mp3",
        lesson:
          "Em ligações rápidas com recrutadores, pedir para repetir de forma objetiva evita mal-entendidos sobre salário, data de início ou requisitos da vaga.",
      },
      {
        id: "p1-09",
        situation: "Nível de idioma",
        de: "Mein Deutsch liegt aktuell auf B1-Niveau, und ich arbeite täglich daran, es im Berufsalltag zu verbessern.",
        pt: "Meu alemão está atualmente no nível B1 e trabalho diariamente para melhorá-lo no dia a dia profissional.",
        term: "im Berufsalltag",
        termPt: "no cotidiano profissional",
        note: "Transmite transparência e comprometimento sem diminuir sua experiência.",
        audio: "audio/p1-09.mp3",
        lesson:
          "Na entrevista, honestidade sobre o nível real do idioma evita frustração depois da contratação. Combine o nível atual com o esforço prático de evolução.",
      },
      {
        id: "p1-10",
        situation: "Mudança internacional",
        de: "Bietet das Unternehmen Unterstützung bei der Relocation oder beim Visum an?",
        pt: "A empresa oferece apoio na mudança ou no processo de visto?",
        term: "Unterstützung bei der Relocation",
        termPt: "apoio para mudança",
        note: "Pergunta essencial se você ainda está fora da Alemanha.",
        audio: "audio/p1-10.mp3",
        lesson:
          "Algumas empresas oferecem auxílio-mudança, moradia temporária ou assessoria para o visto, enquanto outras apenas emitem os documentos obrigatórios.",
      },
      {
        id: "p1-11",
        situation: "Pontos fortes",
        de: "Eine meiner Stärken ist es, komplexe Aufgaben strukturiert und zuverlässig umzusetzen.",
        pt: "Um dos meus pontos fortes é executar tarefas complexas de forma estruturada e confiável.",
        term: "zuverlässig umzusetzen",
        termPt: "executar com confiabilidade",
        note: "Sempre complete a frase com um exemplo concreto de entrega.",
        audio: "audio/p1-11.mp3",
        lesson:
          "Palavras como \"strukturiert\" e \"zuverlässig\" têm alto peso no mercado alemão, mas só convencem quando acompanhadas de um resultado real.",
      },
      {
        id: "p1-12",
        situation: "Lacunas ou transição de área",
        de: "In dieser Zeit habe ich eine Weiterbildung gemacht, um meine Kenntnisse gezielt zu vertiefen.",
        pt: "Nesse período fiz uma capacitação para aprofundar meus conhecimentos de forma direcionada.",
        term: "Weiterbildung",
        termPt: "capacitação / formação complementar",
        note: "Útil para explicar pausas no currículo ou mudança de área com objetividade.",
        audio: "audio/p1-12.mp3",
        lesson:
          "Entrevistadores alemães costumam notar qualquer intervalo no currículo. Uma explicação curta, factual e voltada para aprendizado resolve a dúvida rápido.",
      },
      {
        id: "p1-13",
        situation: "Perguntas para a empresa",
        de: "Wie würden Sie die Teamkultur beschreiben, und welche Sprache wird im Alltag gesprochen?",
        pt: "Como você descreveria a cultura do time e qual idioma é falado no dia a dia?",
        term: "Teamkultur",
        termPt: "cultura do time",
        note: "Ajuda a descobrir se reuniões, documentação e conversas informais são em alemão.",
        audio: "audio/p1-13.mp3",
        lesson:
          "Mesmo quando a vaga anuncia inglês como idioma oficial, a rotina de corredor e muitos documentos internos podem continuar em alemão.",
      },
      {
        id: "p1-14",
        situation: "Pacote de benefícios",
        de: "Gehören ein Deutschlandticket oder zusätzliche Urlaubstage zum Leistungspaket?",
        pt: "Um Deutschlandticket ou dias extras de férias fazem parte do pacote de benefícios?",
        term: "Leistungspaket",
        termPt: "pacote de benefícios",
        note: "O mínimo legal são 20 dias úteis/ano (jornada de 5 dias), mas 28–30 dias é comum.",
        audio: "audio/p1-14.mp3",
        lesson:
          "Quando há pouca margem para subir o salário fixo, negociar benefícios como Urlaubstage, Deutschlandticket ou bônus pode compensar a diferença.",
      },
      {
        id: "p1-15",
        situation: "Recebimento da proposta",
        de: "Vielen Dank für das Angebot. Hätte ich ein paar Tage Bedenkzeit, um alles in Ruhe zu prüfen?",
        pt: "Muito obrigado pela oferta. Eu teria alguns dias para pensar e analisar tudo com calma?",
        term: "Bedenkzeit",
        termPt: "tempo para refletir / analisar",
        note: "É totalmente normal pedir de 3 a 7 dias úteis antes de responder.",
        audio: "audio/p1-15.mp3",
        lesson:
          "Nunca se sinta obrigado a aceitar uma proposta na hora da ligação. Pedir Bedenkzeit demonstra maturidade profissional.",
      },
      {
        id: "p1-16",
        situation: "Entrevista — a oferta",
        de: "Im Vorstellungsgespräch möchte ich mein Gehalt verhandeln.",
        pt: "Na entrevista de emprego quero negociar meu salário.",
        term: "Gehalt verhandeln",
        termPt: "negociar salário",
        note: "Use na fase final, quando a empresa já fez uma oferta.",
        audio: "audio/gehalt.mp3",
        lesson:
          "Negociar de forma respeitosa e baseada em dados de mercado é esperado na Alemanha, especialmente depois que a empresa confirma interesse.",
      },
      {
        id: "p1-17",
        situation: "Formalizar a proposta",
        de: "Könnten Sie mir das Angebot bitte noch schriftlich per E-Mail zusenden?",
        pt: "Você poderia me enviar a proposta também por escrito, por e-mail?",
        term: "schriftliches Angebot",
        termPt: "proposta por escrito",
        note: "Apenas a proposta escrita confirma salário, férias, bônus e data de início.",
        audio: "audio/p1-17.mp3",
        lesson:
          "Não tome decisões definitivas — como pedir demissão no emprego atual — antes de ter os termos confirmados por escrito.",
      },
      {
        id: "p1-18",
        situation: "Encerramento da entrevista",
        de: "Vielen Dank für das angenehme Gespräch. Ich freue mich auf Ihre Rückmeldung.",
        pt: "Muito obrigado pela conversa agradável. Fico no aguardo do seu retorno.",
        term: "Rückmeldung",
        termPt: "retorno / resposta",
        note: "Frase curta e elegante para fechar tanto ligação quanto videoconferência.",
        audio: "audio/p1-18.mp3",
        lesson:
          "Encerrar de forma direta e cordial combina bem com o tom corporativo alemão e serve também para e-mails de agradecimento.",
      },
    ],
    dialogues: [
      {
        id: "dlg-p1-01",
        title: "Negociando Brutto/Netto na oferta",
        context:
          "Conversa final com o RH sobre faixa salarial, pacote de benefícios e envio da oferta por escrito.",
        audio: "audio/dlg-p1-01.mp3",
        lines: [
          {
            speaker: "rh",
            de: "Wie sehen Ihre Gehaltsvorstellungen für diese Position aus?",
            pt: "Qual é a sua pretensão salarial para esta vaga?",
          },
          {
            speaker: "voce",
            de: "Meine Gehaltsvorstellung liegt zwischen 65.000 und 72.000 Euro brutto im Jahr.",
            pt: "Minha pretensão salarial está entre 65.000 e 72.000 euros brutos por ano.",
          },
          {
            speaker: "rh",
            de: "Wir können Ihnen 66.000 Euro brutto sowie 30 Urlaubstage anbieten.",
            pt: "Podemos oferecer 66.000 euros brutos e 30 dias de férias.",
          },
          {
            speaker: "voce",
            de: "Vielen Dank für das Angebot. Könnten Sie mir das bitte schriftlich zusenden, und hätte ich ein paar Tage Bedenkzeit?",
            pt: "Muito obrigado pela proposta. Você poderia me enviar por escrito e me dar alguns dias para analisar?",
          },
        ],
      },
    ],
  },
  {
    id: "primeiros-90-dias",
    slug: "primeiros-90-dias",
    title: "Primeiros 90 Dias: Contrato, Probezeit e Burocracia",
    subtitle:
      "Cláusulas do contrato, período de experiência, plano de saúde, impostos, férias e atestados.",
    status: "active",
    phrases: [
      {
        id: "p2-01",
        situation: "Assinatura de contrato",
        de: "Ich habe noch eine Frage zu einer Klausel im Arbeitsvertrag, bevor ich unterschreibe.",
        pt: "Ainda tenho uma dúvida sobre uma cláusula no contrato de trabalho antes de assinar.",
        term: "Arbeitsvertrag",
        termPt: "contrato de trabalho",
        note: "É normal e esperado pedir esclarecimentos antes de devolver o contrato assinado.",
        audio: "audio/p2-01.mp3",
        lesson:
          "O contrato alemão define regras detalhadas sobre aviso prévio, horas extras, férias e trabalho paralelo. Sempre revise ponto a ponto antes de assinar.",
      },
      {
        id: "p2-02",
        situation: "Contrato",
        de: "Die Probezeit dauert in der Regel sechs Monate.",
        pt: "O período de experiência dura normalmente seis meses.",
        term: "Probezeit",
        termPt: "período de experiência",
        note: "Quase todo contrato alemão começa com esse prazo.",
        audio: "audio/probezeit.mp3",
        lesson:
          "Durante a Probezeit, ambas as partes avaliam a adaptação e o aviso prévio costuma ser bem mais curto — normalmente duas semanas.",
      },
      {
        id: "p2-03",
        situation: "Ausência por saúde",
        de: "Guten Morgen, ich bin heute leider krank und kann nicht arbeiten. Ich melde mich, sobald ich wieder fit bin.",
        pt: "Bom dia, infelizmente estou doente hoje e não posso trabalhar. Aviso assim que estiver bem novamente.",
        term: "Krankmeldung",
        termPt: "aviso de doença",
        note: "Avise gestor e RH logo cedo, antes do início do expediente.",
        audio: "audio/p2-03.mp3",
        lesson:
          "Na Alemanha, não se explica em detalhes qual é a doença para a empresa — basta avisar que está incapacitado para trabalhar e informar a previsão de retorno.",
      },
      {
        id: "p2-04",
        situation: "Atestado médico",
        de: "Brauchen Sie für die elektronische Arbeitsunfähigkeitsbescheinigung noch etwas von mir?",
        pt: "Vocês precisam de mais alguma coisa da minha parte para o atestado médico eletrônico?",
        term: "eAU / Arbeitsunfähigkeitsbescheinigung",
        termPt: "atestado médico eletrônico",
        note: "Verifique a partir de qual dia de ausência a empresa exige o atestado (geralmente a partir do 3º dia).",
        audio: "audio/p2-04.mp3",
        lesson:
          "Quem tem plano público (GKV) normalmente tem o atestado enviado eletronicamente (eAU) à empresa após informar as datas ao RH.",
      },
      {
        id: "p2-05",
        situation: "Primeiros dias no emprego",
        de: "Welche Krankenkasse empfehlt ihr für Arbeitnehmer?",
        pt: "Qual plano de saúde vocês recomendam para empregados?",
        term: "Krankenkasse",
        termPt: "plano de saúde",
        note: "No emprego alemão você escolhe um seguro de saúde público.",
        audio: "audio/krankenkasse.mp3",
        lesson:
          "A escolha da Krankenkasse é responsabilidade do empregado; você envia apenas o nome e comprovante ao RH para registro na folha.",
      },
      {
        id: "p2-06",
        situation: "Folha de pagamento e impostos",
        de: "Hier ist meine Steuer-ID. Können Sie prüfen, ob meine Steuerklasse korrekt hinterlegt ist?",
        pt: "Aqui está meu número de identificação fiscal. Vocês podem conferir se minha classe tributária está cadastrada corretamente?",
        term: "Steuerklasse / Steuer-ID",
        termPt: "classe tributária / ID fiscal",
        note: "Sem a Steuer-ID, o RH pode alocar você temporariamente na classe 6 (maior desconto).",
        audio: "audio/p2-06.mp3",
        lesson:
          "A Steuerklasse influencia diretamente quanto imposto é retido todo mês no salário. Confira logo no primeiro holerite.",
      },
      {
        id: "p2-07",
        situation: "Holerite mensal",
        de: "Könnten Sie mir bitte kurz einen Abzug auf meiner Gehaltsabrechnung erklären?",
        pt: "Você poderia me explicar rapidamente um desconto no meu holerite?",
        term: "Gehaltsabrechnung",
        termPt: "holerite / contracheque",
        note: "Guarde todos os holerites — eles são pedidos em aluguel, visto e financiamento.",
        audio: "audio/p2-07.mp3",
        lesson:
          "O primeiro contracheque alemão costuma assustar pela quantidade de siglas (LSt, KV, RV, AV, PV). Pedir esclarecimento ao RH ou folha é comum.",
      },
      {
        id: "p2-08",
        situation: "Pedido de férias",
        de: "Wie stelle ich einen Urlaubsantrag, und gilt eine Sperre während der Probezeit?",
        pt: "Como eu faço um pedido de férias e existe alguma restrição durante o período de experiência?",
        term: "Urlaubsantrag",
        termPt: "pedido de férias",
        note: "Em muitas empresas há uma Urlaubssperre nos primeiros meses, mas vale confirmar.",
        audio: "audio/p2-08.mp3",
        lesson:
          "Na Alemanha você acumula férias proporcionalmente mês a mês; combinar viagens com antecedência evita conflitos com a equipe.",
      },
      {
        id: "p2-09",
        situation: "Banco de horas",
        de: "Wie werden Überstunden bei Ihnen erfasst — als Freizeitausgleich oder ausgezahlt?",
        pt: "Como as horas extras são registradas aqui — como folga compensatória ou pagas?",
        term: "Überstunden",
        termPt: "horas extras",
        note: "Alguns contratos incluem um número fixo de horas extras no salário.",
        audio: "audio/p2-09.mp3",
        lesson:
          "Antes de trabalhar além do horário com frequência, confirme a política da empresa e se o registro de ponto (Zeiterfassung) é obrigatório.",
      },
      {
        id: "p2-10",
        situation: "Regras na experiência",
        de: "Wie lang ist die Kündigungsfrist während der Probezeit?",
        pt: "Qual é o prazo de aviso prévio durante o período de experiência?",
        term: "Kündigungsfrist in der Probezeit",
        termPt: "aviso prévio no período de experiência",
        note: "Por lei, o prazo padrão na Probezeit é de 2 semanas.",
        audio: "audio/p2-10.mp3",
        lesson:
          "Durante a experiência, o desligamento pode ocorrer em prazo curto por qualquer um dos lados, sem precisar justificar por escrito.",
      },
      {
        id: "p2-11",
        situation: "Registro de endereço",
        de: "Mein Termin für die Anmeldung ist erst nächste Woche. Kann ich die Bescheinigung nachreichen?",
        pt: "Meu agendamento para o registro de endereço é só na semana que vem. Posso enviar o comprovante depois?",
        term: "Anmeldung",
        termPt: "registro de residência",
        note: "Conseguir vaga no Bürgeramt costuma demorar em cidades grandes.",
        audio: "audio/p2-11.mp3",
        lesson:
          "RH e bancos alemães estão acostumados com atrasos na Anmeldung. Avisar com antecedência e informar a data do agendamento resolve o atrito.",
      },
      {
        id: "p2-12",
        situation: "Visto de trabalho",
        de: "Ich habe die Blue Card beantragt, um in Deutschland zu arbeiten.",
        pt: "Solicitei o Cartão Azul para trabalhar na Alemanha.",
        term: "Blue Card",
        termPt: "Cartão Azul",
        note: "Autorização para profissionais qualificados.",
        audio: "audio/bluecard.mp3",
        lesson:
          "Para renovar ou apresentar documentos à Ausländerbehörde, você pode precisar pedir ao RH uma Arbeitgeberbescheinigung confirmando seu vínculo ativo.",
      },
      {
        id: "p2-13",
        situation: "Integração inicial",
        de: "An wen kann ich mich während der Einarbeitung wenden, wenn mir ein Zugang fehlt?",
        pt: "A quem posso recorrer durante a integração se estiver faltando algum acesso?",
        term: "Einarbeitung",
        termPt: "integração / onboarding",
        note: "Ótima pergunta para a primeira semana, junto com pedidos de equipamento.",
        audio: "audio/p2-13.mp3",
        lesson:
          "Na cultura alemã, pedir cedo pelo acesso certo ou documentação correta evita bloqueios silenciosos durante o período de adaptação.",
      },
      {
        id: "p2-14",
        situation: "Carta de referência",
        de: "Wäre es möglich, nach dem Projekt ein kurzes Zwischenzeugnis zu bekommen?",
        pt: "Seria possível receber uma carta de referência intermediária após o projeto?",
        term: "Zwischenzeugnis",
        termPt: "carta de referência intermediária",
        note: "Documentos de Arbeitszeugnis têm grande peso em candidaturas futuras na Alemanha.",
        audio: "audio/p2-14.mp3",
        lesson:
          "As cartas de referência alemãs seguem um código formal próprio e podem ser pedidas em mudanças de gestor ou encerramento de grandes entregas.",
      },
      {
        id: "p2-15",
        situation: "Estrutura da empresa",
        de: "Gibt es im Unternehmen einen Betriebsrat, an den man sich bei Fragen wenden kann?",
        pt: "Existe um conselho de trabalhadores na empresa ao qual se pode recorrer em caso de dúvidas?",
        term: "Betriebsrat",
        termPt: "conselho de trabalhadores",
        note: "O Betriebsrat representa os empregados em temas de jornada, regras e direitos.",
        audio: "audio/p2-15.mp3",
        lesson:
          "Empresas maiores na Alemanha têm Betriebsrat, que atua de forma independente da gestão e pode orientar sobre acordos internos.",
      },
      {
        id: "p2-16",
        situation: "Calendário anual",
        de: "Welche regionalen Feiertage gelten an unserem Standort, und sind Brückentage üblich?",
        pt: "Quais feriados regionais valem na nossa unidade e é comum emendar feriados?",
        term: "Feiertage / Brückentag",
        termPt: "feriados / emenda de feriado",
        note: "Feriados na Alemanha variam bastante de um estado (Bundesland) para outro.",
        audio: "audio/p2-16.mp3",
        lesson:
          "Um Brückentag é o dia útil entre um feriado (ex.: quinta-feira) e o fim de semana. Muitos colegas reservam férias nesses dias com meses de antecedência.",
      },
      {
        id: "p2-17",
        situation: "Regras contratuais",
        de: "Muss eine Nebentätigkeit vorher genehmigt werden, und was regelt die Vertragsstrafe genau?",
        pt: "Um trabalho paralelo precisa ser autorizado antes e o que exatamente regula a multa contratual?",
        term: "Nebentätigkeit / Vertragsstrafe",
        termPt: "trabalho paralelo / multa contratual",
        note: "Confirme antes de aceitar freelas ou projetos paralelos fora do expediente.",
        audio: "audio/p2-17.mp3",
        lesson:
          "A maioria dos contratos alemães exige comunicar qualquer atividade remunerada paralela por escrito para evitar conflito de interesse ou excesso de jornada.",
      },
      {
        id: "p2-18",
        situation: "Avaliação da experiência",
        de: "Könnten wir vor dem Ende der Probezeit ein kurzes Feedbackgespräch vereinbaren?",
        pt: "Poderíamos marcar uma conversa breve de feedback antes do fim do período de experiência?",
        term: "Feedbackgespräch",
        termPt: "conversa de feedback",
        note: "Marque com 4 a 6 semanas de antecedência para não ser pego de surpresa.",
        audio: "audio/p2-18.mp3",
        lesson:
          "Não espere o último dia do sexto mês para saber se o time está satisfeito. Pedir feedback estruturado demonstra iniciativa e reduz ansiedade.",
      },
    ],
    dialogues: [
      {
        id: "dlg-p2-01",
        title: "Primeiros dias — Probezeit e Krankenkasse",
        context:
          "Conversa típica com um colega sobre período de experiência e escolha de plano de saúde.",
        audio: "audio/dialogo.mp3",
        lines: [
          {
            speaker: "voce",
            de: "Wie lange dauert die Probezeit normalerweise?",
            pt: "Quanto tempo dura normalmente o período de experiência?",
          },
          {
            speaker: "colega",
            de: "In der Regel sechs Monate. Danach wird der Vertrag unbefristet.",
            pt: "Normalmente seis meses. Depois o contrato vira por tempo indeterminado.",
          },
          {
            speaker: "voce",
            de: "Und welche Krankenkasse empfehlt ihr?",
            pt: "E qual plano de saúde vocês recomendam?",
          },
          {
            speaker: "colega",
            de: "Die meisten nehmen die TK oder die Barmer. Beide sind gut für Arbeitnehmer.",
            pt: "A maioria escolhe a TK ou a Barmer. As duas são boas para empregados.",
          },
        ],
      },
    ],
  },
  {
    id: "reunioes-times-mistos",
    slug: "reunioes-times-mistos",
    title: "Reuniões, Projetos e Times Mistos",
    subtitle:
      "Alinhamentos, prazos e transições entre alemão e inglês no dia a dia de TI e Engenharia.",
    status: "coming_soon",
    phrases: [],
    dialogues: [],
  },
  {
    id: "small-talk-escritorio",
    slug: "small-talk-escritorio",
    title: "Small Talk no Escritório e Almoço (Pausenraum)",
    subtitle:
      "Conversas informais no café, almoço e integração cultural com colegas alemães.",
    status: "coming_soon",
    phrases: [],
    dialogues: [],
  },
  {
    id: "telefonemas-fala-rapida",
    slug: "telefonemas-fala-rapida",
    title: "Telefonemas, E-mails e Pedir Repetição sem Travar",
    subtitle:
      "Treino auditivo para ligações rápidas, sotaques regionais e comunicação escrita objetiva.",
    status: "coming_soon",
    phrases: [],
    dialogues: [],
  },
  {
    id: "saude-enfermagem",
    slug: "saude-enfermagem",
    title: "Saúde & Enfermagem (Pflege)",
    subtitle:
      "Rotina clínica, passagem de plantão e comunicação no processo de Anerkennung.",
    status: "coming_soon",
    phrases: [],
    dialogues: [],
  },
];

export const activePacks = packs.filter((pack) => pack.status === "active");

export const comingSoonPacks = packs.filter((pack) => pack.status === "coming_soon");

export function getPackById(id: string): Pack | undefined {
  return packs.find((pack) => pack.id === id);
}

export function getPackBySlug(slug: string): Pack | undefined {
  return packs.find((pack) => pack.slug === slug);
}

export function getAllPhrases() {
  return activePacks.flatMap((pack) => pack.phrases);
}
