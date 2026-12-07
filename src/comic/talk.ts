/**
 * A stop's scene: drawn figures stand on the model and speak in bubbles, one line per press of Next,
 * like a comic. The scene is written as a short script, one bubble per line:
 *
 *   Sokrates: Was ist Mut?            a figure says something
 *   Laches: (Hm … da bin ich unsicher.)   wholly in brackets: the figure thinks it
 *   Am nächsten Morgen …              no name: the narrator's box
 *   Platon: [[cave-shadows]] Stellt euch eine Höhle vor …   a picture panel in the bubble
 *
 * A name the cast knows (in any of the app's languages) gets its drawn figure; any other name gets
 * a plain figure and keeps the name as written, so a teacher can let anyone speak. The script is
 * the stop's `talk`, the same text in the link and in the file.
 */

/** The whole script, its lines and each line: enough for a short dialogue, short enough for bubbles. */
export const TALK_MAX = 1500;
export const TALK_LINES = 12;
export const TALK_LINE_MAX = 240;
/** a name before the colon */
const NAME_MAX = 24;

export const FIGURES = ['socrates', 'plato', 'aristotle', 'diogenes', 'epicurus', 'soldier', 'owl', 'woman', 'man', 'girl', 'boy'] as const;
export type FigureId = (typeof FIGURES)[number];

/** Picture panels a bubble can show (comic/art.ts). */
export const ARTS = ['cave-shadows', 'cave-turn', 'cave-sun', 'balance'] as const;
export type ArtId = (typeof ARTS)[number];

export interface TalkLine {
  /** the speaker's name as written; null for the narrator */
  name: string | null;
  /** the drawn figure that speaks; null for the narrator */
  figure: FigureId | null;
  kind: 'say' | 'think' | 'caption';
  text: string;
  /** a picture panel shown in the bubble, above its text */
  art: ArtId | null;
}

/**
 * The names each figure answers to, lower case and without accents: German, English, Spanish and
 * Portuguese, so a script in the lesson's language finds its figures.
 */
const NAMES: Record<FigureId, readonly string[]> = {
  socrates: ['sokrates', 'socrates'],
  plato: ['platon', 'plato', 'platao'],
  aristotle: ['aristoteles', 'aristotle'],
  diogenes: ['diogenes'],
  epicurus: ['epikur', 'epicurus', 'epicuro'],
  soldier: ['laches', 'laques', 'feldherr', 'soldat', 'krieger', 'general', 'soldier', 'warrior', 'soldado', 'guerrero', 'guerreiro'],
  owl: ['eule', 'owl', 'buho', 'lechuza', 'coruja'],
  woman: ['frau', 'lehrerin', 'mutter', 'woman', 'teacher', 'mother', 'mujer', 'maestra', 'madre', 'mulher', 'professora', 'mae'],
  man: ['mann', 'lehrer', 'vater', 'man', 'father', 'hombre', 'maestro', 'padre', 'homem', 'professor', 'pai'],
  girl: ['madchen', 'schulerin', 'girl', 'nina', 'alumna', 'menina', 'aluna'],
  boy: ['junge', 'schuler', 'kind', 'boy', 'child', 'pupil', 'nino', 'alumno', 'menino', 'aluno', 'crianca'],
};

/** Lower case, without accents or anything but letters: "Sókrates " and "sokrates" are the same name. */
export function plainName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ß/g, 'ss')
    .toLowerCase()
    .replace(/[^a-z]/g, '');
}

/** The figure a name gets: the cast's if it knows the name, else one of the plain figures, always the same for that name. */
export function figureFor(name: string): FigureId {
  const plain = plainName(name);
  for (const id of FIGURES) if (NAMES[id].includes(plain)) return id;
  let sum = 0;
  for (const ch of plain) sum += ch.charCodeAt(0);
  return sum % 2 ? 'woman' : 'man';
}

const SPEAKER = new RegExp(`^(\\p{L}[\\p{L} .'’-]{0,${NAME_MAX - 1}}?)\\s*:\\s+(\\S.*)$`, 'u');
const ART = /^\[\[([a-z-]{2,24})\]\]\s*(.*)$/;
const THOUGHT = /^[(（](.+)[)）]$/;

/** One line of the script as a bubble, or null for an empty line. */
function parseLine(raw: string): TalkLine | null {
  const line = raw.trim().slice(0, TALK_LINE_MAX);
  if (!line) return null;
  const m = SPEAKER.exec(line);
  let name: string | null = null;
  let text = line;
  if (m) {
    name = m[1].trim();
    text = m[2].trim();
  }
  let art: ArtId | null = null;
  const a = ART.exec(text);
  if (a) {
    // a panel this app doesn't have (a newer one's) is left out; its line stays
    if ((ARTS as readonly string[]).includes(a[1])) art = a[1] as ArtId;
    text = a[2].trim();
  }
  let kind: TalkLine['kind'] = name ? 'say' : 'caption';
  const t = THOUGHT.exec(text);
  if (name && t) {
    kind = 'think';
    text = t[1].trim();
  }
  if (!text && !art) return null;
  return { name, figure: name ? figureFor(name) : null, kind, text, art };
}

/** The script as bubbles in order: at most TALK_LINES, empty lines left out. */
export function parseTalk(script: string | null | undefined): TalkLine[] {
  if (!script) return [];
  const out: TalkLine[] = [];
  for (const raw of script.split('\n')) {
    const line = parseLine(raw);
    if (line) out.push(line);
    if (out.length >= TALK_LINES) break;
  }
  return out;
}

/** A script as it is kept: trimmed lines, no empty ones, within the limits; '' if nothing is left. */
export function cleanTalk(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const lines = raw
    .replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ')
    .split('\n')
    .map((l) => l.trim().slice(0, TALK_LINE_MAX))
    .filter(Boolean)
    .slice(0, TALK_LINES);
  return lines.join('\n').slice(0, TALK_MAX);
}

/** Who stands where and says what, once `shown` lines have come. */
export interface Stage {
  /** the figures on stage, left and right; each with its latest line, if it has spoken */
  left: Voice | null;
  right: Voice | null;
  /** the narrator's line, while it is the latest line or the one before it */
  caption: TalkLine | null;
  /** whose line came last: the one the class reads now */
  current: 'left' | 'right' | 'caption' | null;
}

export interface Voice {
  name: string;
  figure: FigureId;
  /** the figure's latest line among those shown; null while it only stands there */
  line: TalkLine | null;
}

const sameVoice = (v: Voice | null, l: TalkLine): boolean => !!v && plainName(v.name) === plainName(l.name ?? '');

/**
 * The stage after `shown` lines. The first two speakers of the scene stand there from the start, so
 * the class sees who is about to speak; a third speaker takes the place of whoever spoke longest ago.
 * Each voice shows its latest line: at most two bubbles and the narrator's box at a time. The
 * narrator's box makes room again once the scene has moved on by two lines.
 */
export function stageAt(lines: readonly TalkLine[], shown: number): Stage {
  const stage: Stage = { left: null, right: null, caption: null, current: null };
  /** which side spoke last, to know whom a third speaker replaces */
  let lastSide: 'left' | 'right' | null = null;
  const enter = (l: TalkLine): 'left' | 'right' => {
    if (sameVoice(stage.left, l)) return 'left';
    if (sameVoice(stage.right, l)) return 'right';
    const side: 'left' | 'right' = !stage.left ? 'left' : !stage.right ? 'right' : lastSide === 'left' ? 'right' : 'left';
    stage[side] = { name: l.name!, figure: l.figure!, line: null };
    return side;
  };
  // the first two speakers stand there before anyone speaks
  for (const l of lines) {
    if (!l.name) continue;
    if (stage.left && stage.right) break;
    enter(l);
  }
  const n = Math.max(0, Math.min(lines.length, shown));
  for (let i = 0; i < n; i++) {
    const l = lines[i];
    if (!l.name) {
      // the narrator's box stays for the line that follows it, then it leaves
      stage.caption = i >= n - 2 ? l : null;
      stage.current = 'caption';
      continue;
    }
    const side = enter(l);
    stage[side]!.line = l;
    lastSide = side;
    stage.current = side;
  }
  return stage;
}

/** The figures a scene needs, in order of appearance (for the editor's preview and for tests). */
export function castOf(lines: readonly TalkLine[]): FigureId[] {
  const out: FigureId[] = [];
  for (const l of lines) if (l.figure && !out.includes(l.figure)) out.push(l.figure);
  return out;
}
