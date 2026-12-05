/**
 * Operators: the verbs a task is built on ("beschreibe", "erkläre", "beurteile"), each in one of the
 * three levels of demand that German curricula share (I reproduce, II explain and apply, III judge).
 * The list is the common core of the KMK exam rules' operator lists for history and geography; each
 * state words its own list slightly differently.
 *
 * A stop names its operator by id (the German infinitive, as teachers know it); the level follows
 * from the operator. The hint is a pupil's one-line reminder of what the operator asks for.
 */

import type { Lang } from './i18n';

export type Level = 1 | 2 | 3;

export interface Operator {
  id: string;
  level: Level;
  name: Record<Lang, string>;
  hint: Record<Lang, string>;
}

const op = (id: string, level: Level, name: Record<Lang, string>, hint: Record<Lang, string>): Operator => ({ id, level, name, hint });

export const OPERATORS: readonly Operator[] = [
  op(
    'nennen',
    1,
    { de: 'nennen', en: 'name', es: 'nombrar', pt: 'nomear' },
    {
      de: 'Ohne Erklärung aufzählen.',
      en: 'List them, without explaining.',
      es: 'Enumerar, sin explicar.',
      pt: 'Enumerar, sem explicar.',
    },
  ),
  op(
    'beschreiben',
    1,
    { de: 'beschreiben', en: 'describe', es: 'describir', pt: 'descrever' },
    {
      de: 'Genau und geordnet in eigenen Worten sagen, was zu sehen ist.',
      en: 'Say exactly and in order, in your own words, what you see.',
      es: 'Decir con exactitud y en orden, con tus palabras, lo que ves.',
      pt: 'Dizer com exatidão e em ordem, com suas palavras, o que você vê.',
    },
  ),
  op(
    'zusammenfassen',
    1,
    { de: 'zusammenfassen', en: 'summarise', es: 'resumir', pt: 'resumir' },
    {
      de: 'Das Wichtigste kurz und geordnet wiedergeben.',
      en: 'Give the main points, short and in order.',
      es: 'Dar lo más importante, breve y en orden.',
      pt: 'Dar o mais importante, de forma curta e em ordem.',
    },
  ),
  op(
    'lokalisieren',
    1,
    { de: 'lokalisieren', en: 'locate', es: 'localizar', pt: 'localizar' },
    {
      de: 'Die Lage angeben: wo, in welcher Richtung, wie weit.',
      en: 'Say where it is: in which direction, how far.',
      es: 'Decir dónde está: en qué dirección, a qué distancia.',
      pt: 'Dizer onde fica: em que direção, a que distância.',
    },
  ),
  op(
    'erklären',
    2,
    { de: 'erklären', en: 'explain', es: 'explicar', pt: 'explicar' },
    {
      de: 'Sagen, warum etwas so ist: Ursachen und Folgen verbinden.',
      en: 'Say why it is so: link causes and effects.',
      es: 'Decir por qué es así: unir causas y consecuencias.',
      pt: 'Dizer por que é assim: ligar causas e consequências.',
    },
  ),
  op(
    'erläutern',
    2,
    { de: 'erläutern', en: 'explain with examples', es: 'explicar con ejemplos', pt: 'explicar com exemplos' },
    {
      de: 'Erklären und mit Beispielen oder Belegen veranschaulichen.',
      en: 'Explain, and show it with examples or evidence.',
      es: 'Explicar y mostrarlo con ejemplos o pruebas.',
      pt: 'Explicar e mostrar com exemplos ou evidências.',
    },
  ),
  op(
    'analysieren',
    2,
    { de: 'analysieren', en: 'analyse', es: 'analizar', pt: 'analisar' },
    {
      de: 'Ein Material Schritt für Schritt nach Gesichtspunkten untersuchen.',
      en: 'Examine a source step by step, point by point.',
      es: 'Examinar un material paso a paso, según criterios.',
      pt: 'Examinar um material passo a passo, segundo critérios.',
    },
  ),
  op(
    'vergleichen',
    2,
    { de: 'vergleichen', en: 'compare', es: 'comparar', pt: 'comparar' },
    {
      de: 'Gemeinsamkeiten und Unterschiede nach Gesichtspunkten darlegen.',
      en: 'Set out what is the same and what differs, point by point.',
      es: 'Exponer semejanzas y diferencias, según criterios.',
      pt: 'Expor semelhanças e diferenças, segundo critérios.',
    },
  ),
  op(
    'einordnen',
    2,
    { de: 'einordnen', en: 'place in context', es: 'situar en su contexto', pt: 'situar no contexto' },
    {
      de: 'In einen größeren Zusammenhang stellen: Zeit, Raum, Thema.',
      en: 'Fit it into a larger picture: time, place, topic.',
      es: 'Situarlo en un marco mayor: tiempo, lugar, tema.',
      pt: 'Situar num quadro maior: tempo, lugar, tema.',
    },
  ),
  op(
    'beurteilen',
    3,
    { de: 'beurteilen', en: 'judge', es: 'juzgar', pt: 'julgar' },
    {
      de: 'Prüfen, ob etwas stimmt oder passt, und begründet urteilen.',
      en: 'Check whether it holds or fits, and come to a reasoned judgement.',
      es: 'Comprobar si es cierto o adecuado y juzgar con razones.',
      pt: 'Verificar se é certo ou adequado e julgar com razões.',
    },
  ),
  op(
    'bewerten',
    3,
    { de: 'bewerten', en: 'evaluate', es: 'valorar', pt: 'avaliar' },
    {
      de: 'Begründet urteilen und dabei die eigenen Maßstäbe offenlegen.',
      en: 'Judge with reasons, and say which values you judge by.',
      es: 'Juzgar con razones y decir con qué valores juzgas.',
      pt: 'Julgar com razões e dizer com que valores você julga.',
    },
  ),
  op(
    'erörtern',
    3,
    { de: 'erörtern', en: 'discuss', es: 'debatir', pt: 'discutir' },
    {
      de: 'Gründe dafür und dagegen abwägen und zu einem eigenen Urteil kommen.',
      en: 'Weigh reasons for and against, and come to your own judgement.',
      es: 'Sopesar razones a favor y en contra y llegar a un juicio propio.',
      pt: 'Pesar razões a favor e contra e chegar a um juízo próprio.',
    },
  ),
];

export function operatorById(id: string | null | undefined): Operator | null {
  return OPERATORS.find((o) => o.id === id) ?? null;
}

export const LEVEL_MARK: Record<Level, string> = { 1: 'I', 2: 'II', 3: 'III' };
