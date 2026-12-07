/**
 * Operators: the verbs a task is built on ("beschreibe", "erkläre", "beurteile"), each in one of the
 * three levels of demand (Anforderungsbereiche) German curricula share: I reproduce, II explain and
 * apply, III judge.
 *
 * The lists and levels are the KMK's, from its exam requirements (Einheitliche Prüfungsanforderungen
 * in der Abiturprüfung, Beschluss vom 01.12.1989 i. d. F. vom 10.02.2005) for history and for
 * geography, and i. d. F. vom 16.11.2006 for ethics; the states adapt them for lower secondary. **The level depends on the subject:**
 * "vergleichen" is level II in geography and level III in history, and in history "interpretieren",
 * "erörtern" and "darstellen" ask for all three levels at once; in ethics "begründen" is level III
 * (II in history), and "gestalten", "entwerfen" and "debattieren", which the ethics requirements name
 * for new forms of tasks, can ask for all three. An operator a subject's list doesn't have has no level
 * in that subject. "lokalisieren" is not in geography's verb list but in its
 * description of level I ("Lokalisieren grundlegender geographischer Gegebenheiten").
 *
 * A stop names its operator by id (the German infinitive, as teachers know it). The hint is a
 * pupil's one-line reminder of what the operator asks for, in plain words, after the KMK's
 * definitions where it gives them (history) and its descriptions of the levels (geography).
 */

import type { Lang } from './i18n';

export type Subject = 'geo' | 'hist' | 'eth';
export const SUBJECTS: readonly Subject[] = ['geo', 'hist', 'eth'];

export type Level = 1 | 2 | 3;
/** a level, or 'all' for an operator that asks for all three at once */
export type Span = Level | 'all';
export const SPANS: readonly Span[] = [1, 2, 3, 'all'];

type Words = Record<Lang, string>;

export interface Operator {
  id: string;
  /** its level in each subject whose list has it */
  levels: Partial<Record<Subject, Span>>;
  name: Words;
  hint: Words;
  /** a hint for one subject, where the operator asks for more there */
  hintIn?: Partial<Record<Subject, Words>>;
}

const w = (de: string, en: string, es: string, pt: string): Words => ({ de, en, es, pt });

export const OPERATORS: readonly Operator[] = [
  // ---- level I in both
  {
    id: 'nennen',
    levels: { geo: 1, hist: 1 },
    name: w('nennen', 'name', 'nombrar', 'nomear'),
    hint: w('Ohne Erklärung aufzählen.', 'List them, without explaining.', 'Enumerar, sin explicar.', 'Enumerar, sem explicar.'),
  },
  {
    id: 'beschreiben',
    levels: { geo: 1, hist: 1, eth: 1 },
    name: w('beschreiben', 'describe', 'describir', 'descrever'),
    hint: w(
      'Genau und geordnet in eigenen Worten sagen, was zu sehen ist.',
      'Say exactly and in order, in your own words, what you see.',
      'Decir con exactitud y en orden, con tus palabras, lo que ves.',
      'Dizer com exatidão e em ordem, com suas palavras, o que você vê.',
    ),
  },
  {
    id: 'wiedergeben',
    levels: { geo: 1, hist: 1, eth: 1 },
    name: w('wiedergeben', 'restate', 'reproducir', 'reproduzir'),
    hint: w(
      'Mit eigenen Worten sagen, ohne den Sinn zu ändern.',
      'Put it in your own words without changing the meaning.',
      'Decirlo con tus palabras sin cambiar el sentido.',
      'Dizer com suas palavras sem mudar o sentido.',
    ),
    hintIn: {
      eth: w(
        'Einen Gedankengang geordnet und mit eigenen Worten zusammenfassen.',
        'Sum up a line of thought in order, in your own words.',
        'Resumir un razonamiento en orden, con tus palabras.',
        'Resumir um raciocínio em ordem, com suas palavras.',
      ),
    },
  },
  {
    id: 'aufzeigen',
    levels: { geo: 1, hist: 1 },
    name: w('aufzeigen', 'point out', 'señalar', 'apontar'),
    hint: w('Das Wesentliche erkennen und klar benennen.', 'Spot what matters and state it clearly.', 'Reconocer lo esencial y decirlo con claridad.', 'Reconhecer o essencial e dizê-lo com clareza.'),
  },
  // ---- level I in ethics only
  {
    id: 'benennen',
    levels: { eth: 1 },
    name: w('benennen', 'state', 'mencionar', 'mencionar'),
    hint: w('Ohne Erklärung aufzählen.', 'List them, without explaining.', 'Enumerar, sin explicar.', 'Enumerar, sem explicar.'),
  },
  // ---- level I in one subject
  {
    id: 'zusammenfassen',
    levels: { hist: 1, eth: 1 },
    name: w('zusammenfassen', 'summarise', 'resumir', 'resumir'),
    hint: w('Das Wichtigste kurz und geordnet wiedergeben.', 'Give the main points, short and in order.', 'Dar lo más importante, breve y en orden.', 'Dar o mais importante, de forma curta e em ordem.'),
  },
  {
    id: 'bezeichnen',
    levels: { hist: 1 },
    name: w('bezeichnen', 'label', 'denominar', 'denominar'),
    hint: w('Erkennen, was etwas ist, und es treffend benennen.', 'Recognise what something is and name it accurately.', 'Reconocer qué es algo y nombrarlo con precisión.', 'Reconhecer o que algo é e nomeá-lo com precisão.'),
  },
  {
    id: 'schildern',
    levels: { hist: 1 },
    name: w('schildern', 'recount', 'relatar', 'relatar'),
    hint: w('Erkennen, was geschah, und es treffend erzählen.', 'Recognise what happened and tell it accurately.', 'Reconocer lo que pasó y contarlo con precisión.', 'Reconhecer o que aconteceu e contá-lo com precisão.'),
  },
  {
    id: 'skizzieren',
    levels: { hist: 1, eth: 1 },
    name: w('skizzieren', 'outline', 'esbozar', 'esboçar'),
    hint: w('Das Wesentliche knapp und treffend in Worte fassen.', 'Put the main points into a few accurate words.', 'Expresar lo esencial en pocas palabras precisas.', 'Expressar o essencial em poucas palavras precisas.'),
  },
  {
    id: 'lokalisieren',
    levels: { geo: 1 },
    name: w('lokalisieren', 'locate', 'localizar', 'localizar'),
    hint: w('Die Lage angeben: wo, in welcher Richtung, wie weit.', 'Say where it is: in which direction, how far.', 'Decir dónde está: en qué dirección, a qué distancia.', 'Dizer onde fica: em que direção, a que distância.'),
  },
  {
    id: 'ermitteln',
    levels: { geo: 1 },
    name: w('ermitteln', 'find out', 'averiguar', 'descobrir'),
    hint: w(
      'Aus Modell, Karte oder Material herausfinden, z. B. eine Höhe oder Entfernung.',
      'Find it out from the model, the map or the material, e.g. a height or a distance.',
      'Averiguarlo con el modelo, el mapa o el material, p. ej. una altura o una distancia.',
      'Descobrir pelo modelo, pelo mapa ou pelo material, p. ex. uma altura ou uma distância.',
    ),
  },
  {
    id: 'bestimmen',
    levels: { geo: 1 },
    name: w('bestimmen', 'identify', 'determinar', 'identificar'),
    hint: w('An seinen Merkmalen eindeutig feststellen, was es ist.', 'Tell exactly what it is, from its features.', 'Determinar con exactitud qué es, por sus rasgos.', 'Identificar com exatidão o que é, por suas características.'),
  },
  // ---- level II in both
  {
    id: 'einordnen',
    levels: { geo: 2, hist: 2, eth: 2 },
    name: w('einordnen', 'place in context', 'situar en su contexto', 'situar no contexto'),
    hint: w('In einen größeren Zusammenhang stellen: Zeit, Raum, Thema.', 'Fit it into a larger picture: time, place, topic.', 'Situarlo en un marco mayor: tiempo, lugar, tema.', 'Situar num quadro maior: tempo, lugar, tema.'),
  },
  {
    id: 'erklären',
    levels: { geo: 2, hist: 2, eth: 2 },
    name: w('erklären', 'explain', 'explicar', 'explicar'),
    hint: w('Sagen, warum etwas so ist: Ursachen und Folgen verbinden.', 'Say why it is so: link causes and effects.', 'Decir por qué es así: unir causas y consecuencias.', 'Dizer por que é assim: ligar causas e consequências.'),
  },
  {
    id: 'erläutern',
    levels: { geo: 2, hist: 2, eth: 2 },
    name: w('erläutern', 'explain with examples', 'explicar con ejemplos', 'explicar com exemplos'),
    hint: w('Erklären und mit Beispielen oder Belegen veranschaulichen.', 'Explain, and show it with examples or evidence.', 'Explicar y mostrarlo con ejemplos o pruebas.', 'Explicar e mostrar com exemplos ou evidências.'),
  },
  {
    id: 'analysieren',
    levels: { geo: 2, hist: 2, eth: 2 },
    name: w('analysieren', 'analyse', 'analizar', 'analisar'),
    hint: w('Ein Material Schritt für Schritt nach Gesichtspunkten untersuchen.', 'Examine a source step by step, point by point.', 'Examinar un material paso a paso, según criterios.', 'Examinar um material passo a passo, segundo critérios.'),
  },
  // ---- level II in geography, level III in history
  {
    id: 'vergleichen',
    levels: { geo: 2, hist: 3, eth: 2 },
    name: w('vergleichen', 'compare', 'comparar', 'comparar'),
    hint: w(
      'Gemeinsamkeiten und Unterschiede nach Gesichtspunkten darlegen.',
      'Set out what is the same and what differs, point by point.',
      'Exponer semejanzas y diferencias, según criterios.',
      'Expor semelhanças e diferenças, segundo critérios.',
    ),
    hintIn: {
      hist: w(
        'Nach Gesichtspunkten gegenüberstellen und die Gemeinsamkeiten und Unterschiede beurteilen.',
        'Set them side by side, point by point, and judge what is the same and what differs.',
        'Contraponer según criterios y juzgar semejanzas y diferencias.',
        'Contrapor segundo critérios e julgar semelhanças e diferenças.',
      ),
    },
  },
  // ---- level II in one subject
  {
    id: 'kennzeichnen',
    levels: { geo: 2 },
    name: w('kennzeichnen', 'bring out the features', 'señalar los rasgos', 'apontar as características'),
    hint: w('Die typischen Merkmale herausstellen.', 'Bring out its typical features.', 'Destacar sus rasgos típicos.', 'Destacar suas características típicas.'),
  },
  {
    id: 'erarbeiten',
    levels: { geo: 2 },
    name: w('erarbeiten', 'work out', 'elaborar', 'elaborar'),
    hint: w('Aus den Materialien selbstständig Ergebnisse gewinnen.', 'Work out results from the materials yourself.', 'Obtener resultados de los materiales por tu cuenta.', 'Obter resultados dos materiais por conta própria.'),
  },
  {
    id: 'anwenden',
    levels: { geo: 2 },
    name: w('anwenden', 'apply', 'aplicar', 'aplicar'),
    hint: w('Eine bekannte Regel oder ein Modell auf diesen Fall anwenden.', 'Use a rule or a model you know on this case.', 'Usar una regla o un modelo que conoces en este caso.', 'Usar uma regra ou um modelo que você conhece neste caso.'),
  },
  {
    id: 'übertragen',
    levels: { geo: 2 },
    name: w('übertragen', 'transfer', 'transferir', 'transferir'),
    hint: w('Gelerntes auf einen anderen Raum oder Fall übertragen.', 'Carry what you learned over to another place or case.', 'Llevar lo aprendido a otro lugar o caso.', 'Levar o aprendido para outro lugar ou caso.'),
  },
  {
    id: 'erstellen',
    levels: { geo: 2 },
    name: w('erstellen', 'draw up', 'confeccionar', 'confeccionar'),
    hint: w('Eine Grafik, Skizze oder Karte anlegen.', 'Make a chart, a sketch or a map.', 'Hacer un gráfico, un croquis o un mapa.', 'Fazer um gráfico, um croqui ou um mapa.'),
  },
  {
    id: 'begründen',
    levels: { hist: 2, eth: 3 },
    name: w('begründen', 'give reasons', 'fundamentar', 'fundamentar'),
    hint: w('Eine Aussage mit Argumenten, Beispielen und Belegen stützen.', 'Back up a statement with arguments, examples and evidence.', 'Apoyar una afirmación con argumentos, ejemplos y pruebas.', 'Apoiar uma afirmação com argumentos, exemplos e evidências.'),
    hintIn: {
      eth: w(
        'Eine Aussage mit Argumenten stützen, die andere nachvollziehen können.',
        'Back up a statement with arguments others can follow.',
        'Apoyar una afirmación con argumentos que otros puedan seguir.',
        'Apoiar uma afirmação com argumentos que outros possam seguir.',
      ),
    },
  },
  {
    id: 'charakterisieren',
    levels: { hist: 2 },
    name: w('charakterisieren', 'characterise', 'caracterizar', 'caracterizar'),
    hint: w('Das Typische beschreiben und unter einem Gesichtspunkt zusammenfassen.', 'Describe what is typical and sum it up under one heading.', 'Describir lo típico y resumirlo bajo un aspecto.', 'Descrever o típico e resumi-lo sob um aspecto.'),
  },
  {
    id: 'herausarbeiten',
    levels: { hist: 2, eth: 2 },
    name: w('herausarbeiten', 'bring out', 'deducir', 'depreender'),
    hint: w(
      'Im Material finden, was nicht ausdrücklich dasteht, und Zusammenhänge herstellen.',
      'Find in the material what is not stated outright, and link it up.',
      'Encontrar en el material lo que no se dice explícitamente y relacionarlo.',
      'Encontrar no material o que não está dito explicitamente e relacioná-lo.',
    ),
  },
  {
    id: 'gegenüberstellen',
    levels: { hist: 2, eth: 2 },
    name: w('gegenüberstellen', 'contrast', 'contraponer', 'contrapor'),
    hint: w('Zwei Seiten knapp nebeneinanderstellen und mit Argumenten gewichten.', 'Set two sides out briefly and weigh them with arguments.', 'Poner dos lados uno junto a otro y sopesarlos con argumentos.', 'Pôr dois lados lado a lado e pesá-los com argumentos.'),
    hintIn: {
      eth: w(
        'Gemeinsamkeiten und Unterschiede herausfinden.',
        'Find out what is the same and what differs.',
        'Encontrar semejanzas y diferencias.',
        'Encontrar semelhanças e diferenças.',
      ),
    },
  },
  {
    id: 'widerlegen',
    levels: { hist: 2 },
    name: w('widerlegen', 'refute', 'refutar', 'refutar'),
    hint: w('Mit Argumenten zeigen, dass eine Behauptung nicht stimmt.', 'Show with arguments that a claim is wrong.', 'Mostrar con argumentos que una afirmación no es cierta.', 'Mostrar com argumentos que uma afirmação não é verdadeira.'),
  },
  // ---- level II in ethics only
  {
    id: 'untersuchen',
    levels: { eth: 2 },
    name: w('untersuchen', 'examine', 'examinar', 'examinar'),
    hint: w('Genau hinsehen und herausfinden, was für die Frage wichtig ist.', 'Look closely and find out what matters for the question.', 'Mirar con atención y encontrar lo importante para la pregunta.', 'Olhar com atenção e descobrir o que importa para a pergunta.'),
  },
  // ---- level III in both
  {
    id: 'beurteilen',
    levels: { geo: 3, hist: 3, eth: 3 },
    name: w('beurteilen', 'judge', 'juzgar', 'julgar'),
    hint: w(
      'Prüfen, ob etwas stimmt oder passt, und begründet urteilen, ohne eigene Werte (Sachurteil).',
      'Check whether it holds or fits, and come to a reasoned judgement, leaving your own values aside.',
      'Comprobar si es cierto o adecuado y juzgar con razones, sin tus propios valores.',
      'Verificar se é certo ou adequado e julgar com razões, sem seus próprios valores.',
    ),
    hintIn: {
      eth: w(
        'Ein eigenes Urteil bilden und mit Gründen vertreten.',
        'Form your own judgement and back it with reasons.',
        'Formar un juicio propio y defenderlo con razones.',
        'Formar um juízo próprio e defendê-lo com razões.',
      ),
    },
  },
  {
    id: 'bewerten',
    levels: { geo: 3, hist: 3, eth: 3 },
    name: w('bewerten', 'evaluate', 'valorar', 'avaliar'),
    hint: w(
      'Begründet urteilen und dabei die eigenen Maßstäbe offenlegen (Werturteil).',
      'Judge with reasons, and say which values you judge by.',
      'Juzgar con razones y decir con qué valores juzgas.',
      'Julgar com razões e dizer com que valores você julga.',
    ),
  },
  {
    id: 'stellungnehmen',
    levels: { geo: 3, hist: 3, eth: 3 },
    name: w('Stellung nehmen', 'take a position', 'tomar posición', 'tomar posição'),
    hint: w('Eine eigene, begründete Meinung sagen und ihre Maßstäbe offenlegen.', 'Give your own reasoned view, and the values behind it.', 'Dar tu opinión razonada y los valores en que se basa.', 'Dar sua opinião fundamentada e os valores em que se baseia.'),
  },
  {
    id: 'entwickeln',
    levels: { geo: 3, hist: 3, eth: 3 },
    name: w('entwickeln', 'develop', 'desarrollar', 'desenvolver'),
    hint: w('Aus den Ergebnissen eine eigene Deutung oder Lösung entwickeln.', 'Build your own interpretation or solution from the results.', 'Construir una interpretación o solución propia a partir de los resultados.', 'Construir uma interpretação ou solução própria a partir dos resultados.'),
  },
  {
    id: 'überprüfen',
    levels: { geo: 3, hist: 3 },
    name: w('überprüfen', 'check', 'comprobar', 'verificar'),
    hint: w('Eine Aussage an den Fakten prüfen: Stimmt sie, passt sie?', 'Test a statement against the facts: does it hold, does it fit?', 'Contrastar una afirmación con los hechos: ¿es cierta, encaja?', 'Testar uma afirmação com os fatos: é certa, faz sentido?'),
  },
  {
    id: 'diskutieren',
    levels: { geo: 3, hist: 3 },
    name: w('diskutieren', 'debate', 'debatir', 'debater'),
    hint: w('Zu einer These Argumente entwickeln und zu einem begründeten Urteil kommen.', 'Argue about a claim and come to a reasoned judgement.', 'Argumentar sobre una tesis y llegar a un juicio razonado.', 'Argumentar sobre uma tese e chegar a um juízo fundamentado.'),
  },
  // ---- level III in geography, all three levels at once in history
  {
    id: 'erörtern',
    levels: { geo: 3, hist: 'all', eth: 3 },
    name: w('erörtern', 'discuss', 'discutir', 'discutir'),
    hint: w(
      'Gründe dafür und dagegen abwägen und zu einem eigenen Urteil kommen.',
      'Weigh reasons for and against, and come to your own judgement.',
      'Sopesar razones a favor y en contra y llegar a un juicio propio.',
      'Pesar razões a favor e contra e chegar a um juízo próprio.',
    ),
  },
  // ---- level III in geography only
  {
    id: 'reflektieren',
    levels: { geo: 3 },
    name: w('reflektieren', 'reflect', 'reflexionar', 'refletir'),
    hint: w('Über das eigene Vorgehen und Ergebnis nachdenken und es einschätzen.', 'Think about how you worked and what you found, and assess it.', 'Pensar en cómo trabajaste y qué encontraste, y valorarlo.', 'Pensar em como você trabalhou e no que encontrou, e avaliar.'),
  },
  {
    id: 'präsentieren',
    levels: { geo: 3 },
    name: w('präsentieren', 'present', 'presentar', 'apresentar'),
    hint: w('Ergebnisse geordnet und passend für die Zuhörer vortragen.', 'Present your results in order, suited to your audience.', 'Presentar tus resultados en orden, adaptados al público.', 'Apresentar seus resultados em ordem, adequados ao público.'),
  },
  // ---- level I in geography, all three levels at once in history
  {
    id: 'darstellen',
    levels: { geo: 1, hist: 'all', eth: 1 },
    name: w('darstellen', 'set out', 'exponer', 'expor'),
    hint: w('Geordnet und in Fachsprache wiedergeben, auch als Grafik.', 'Set it out in order, in the subject’s terms, also as a chart.', 'Exponerlo en orden, con términos de la materia, también en un gráfico.', 'Expor em ordem, com os termos da disciplina, também num gráfico.'),
    hintIn: {
      eth: w(
        'Geordnet und mit eigenen Worten wiedergeben.',
        'Set it out in order, in your own words.',
        'Exponerlo en orden, con tus palabras.',
        'Expor em ordem, com suas palavras.',
      ),
      hist: w(
        'Einen Zusammenhang mit Quellen beschreiben, erklären und beurteilen.',
        'Describe, explain and judge how things hang together, using sources.',
        'Describir, explicar y juzgar un proceso con ayuda de fuentes.',
        'Descrever, explicar e julgar um processo com a ajuda de fontes.',
      ),
    },
  },
  // ---- level III in ethics only
  {
    id: 'auseinandersetzen',
    levels: { eth: 3 },
    name: w('sich auseinandersetzen', 'weigh up', 'confrontar', 'confrontar'),
    hint: w('Gründe dafür und dagegen prüfen und begründet Stellung nehmen.', 'Test the reasons for and against, and take a reasoned position.', 'Examinar razones a favor y en contra y tomar una posición razonada.', 'Examinar razões a favor e contra e tomar uma posição fundamentada.'),
  },
  {
    id: 'prüfen',
    levels: { eth: 3 },
    name: w('prüfen', 'test', 'poner a prueba', 'pôr à prova'),
    hint: w('Untersuchen, ob eine Aussage stimmt und passt.', 'Find out whether a statement holds and fits.', 'Averiguar si una afirmación es cierta y encaja.', 'Averiguar se uma afirmação é certa e faz sentido.'),
  },
  // ---- all three levels at once, ethics only (the requirements name them for new forms of tasks)
  {
    id: 'gestalten',
    levels: { eth: 'all' },
    name: w('gestalten', 'create', 'crear', 'criar'),
    hint: w('Aus dem, was du weißt, etwas Eigenes machen: einen Text, ein Bild, eine Szene.', 'Make something of your own from what you know: a text, a picture, a scene.', 'Hacer algo propio con lo que sabes: un texto, una imagen, una escena.', 'Fazer algo seu com o que você sabe: um texto, uma imagem, uma cena.'),
  },
  {
    id: 'entwerfen',
    levels: { eth: 'all' },
    name: w('entwerfen', 'draft', 'diseñar', 'projetar'),
    hint: w('Eine eigene Idee oder Lösung ausdenken und vorstellen.', 'Think up an idea or solution of your own and present it.', 'Idear una propuesta o solución propia y presentarla.', 'Pensar numa ideia ou solução própria e apresentá-la.'),
  },
  {
    id: 'debattieren',
    levels: { eth: 'all' },
    name: w('debattieren', 'hold a debate', 'debatir con reglas', 'debater com regras'),
    hint: w('In einem Streitgespräch nach Regeln eine Seite vertreten.', 'Speak for one side in a debate with rules.', 'Defender una postura en un debate con reglas.', 'Defender um lado num debate com regras.'),
  },
  // ---- all three levels at once, history only
  {
    id: 'interpretieren',
    levels: { hist: 'all' },
    name: w('interpretieren', 'interpret', 'interpretar', 'interpretar'),
    hint: w(
      'Eine Quelle erschließen, erläutern und begründet deuten.',
      'Unlock a source, explain it and give a reasoned reading of it.',
      'Desentrañar una fuente, explicarla e interpretarla con razones.',
      'Desvendar uma fonte, explicá-la e interpretá-la com razões.',
    ),
  },
];

export function operatorById(id: string | null | undefined): Operator | null {
  return OPERATORS.find((o) => o.id === id) ?? null;
}

/** The operator's level in a subject, or null if that subject's list doesn't have it. */
export function levelOf(op: Operator, subject: Subject): Span | null {
  return op.levels[subject] ?? null;
}

/** The operators of a subject's list, in the order of the list above. */
export function operatorsFor(subject: Subject): Operator[] {
  return OPERATORS.filter((o) => o.levels[subject] != null);
}

export function hintOf(op: Operator, subject: Subject, lang: Lang): string {
  return (op.hintIn?.[subject] ?? op.hint)[lang];
}

export const LEVEL_MARK: Record<Span, string> = { 1: 'I', 2: 'II', 3: 'III', all: 'I–III' };

/** A task at level III, or one asking for all three at once, is a judgement. */
export const judges = (s: Span): boolean => s === 3 || s === 'all';
