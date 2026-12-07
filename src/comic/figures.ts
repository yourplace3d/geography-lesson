/**
 * The drawn cast of a stop's scene (see talk.ts): small figures in one plain style, built from
 * shared parts so they look like one family. Each is an SVG drawing in a box of 100 × 170 with its
 * feet on the bottom edge, facing right; the stage mirrors the one on the right.
 *
 * Parts that move carry a class (the stage's CSS animates them): `fig-body` bobs, `fig-head` nods,
 * `fig-eyes` blink, the mouth and the gesturing arm come in two states (`-rest`, `-talk`), and the
 * owl's wings flap while it flies. The drawings are our own; nothing is loaded from elsewhere.
 */

import type { FigureId } from './talk';

const INK = '#3b2a23';
const BRONZE = '#c79a3a';

type Wear = 'robe' | 'tunic' | 'modern' | 'dress' | 'jar';
type Hair = 'bald' | 'cap' | 'wild' | 'long' | 'tail' | 'helmet';

interface Look {
  skin: string;
  wear: Wear;
  cloth: string;
  /** the robe's band, the trousers, the armour */
  cloth2: string;
  hair: Hair;
  hairColor: string;
  beard: 'none' | 'full' | 'short';
  /** a child: drawn smaller */
  small?: boolean;
  extra?: 'scroll' | 'shield';
  /** shoes or sandals; none: barefoot */
  shoes?: string;
}

const LOOKS: Record<Exclude<FigureId, 'owl'>, Look> = {
  socrates: { skin: '#e9bb8f', wear: 'robe', cloth: '#efe3c8', cloth2: '#d6c193', hair: 'bald', hairColor: '#c9c4bb', beard: 'full' },
  plato: { skin: '#e2ae82', wear: 'robe', cloth: '#c8643c', cloth2: '#f0e4cc', hair: 'cap', hairColor: '#4a3426', beard: 'full', shoes: '#6b4a33' },
  aristotle: { skin: '#edc49b', wear: 'robe', cloth: '#7f9a5a', cloth2: '#e8dfc0', hair: 'cap', hairColor: '#3a2a20', beard: 'short', extra: 'scroll', shoes: '#6b4a33' },
  diogenes: { skin: '#d9a273', wear: 'jar', cloth: '#a79b86', cloth2: '#b9673c', hair: 'wild', hairColor: '#b9b2a6', beard: 'full' },
  epicurus: { skin: '#e6b98c', wear: 'robe', cloth: '#9fbf8f', cloth2: '#f2ead6', hair: 'cap', hairColor: '#8a6a48', beard: 'full', shoes: '#6b4a33' },
  soldier: { skin: '#e2ae82', wear: 'tunic', cloth: '#a83f32', cloth2: BRONZE, hair: 'helmet', hairColor: '#3a2a20', beard: 'short', extra: 'shield', shoes: '#6b4a33' },
  woman: { skin: '#e9bb8f', wear: 'modern', cloth: '#3f8f8c', cloth2: '#37475a', hair: 'long', hairColor: '#5a3a28', beard: 'none', shoes: '#2f2a28' },
  man: { skin: '#c98e62', wear: 'modern', cloth: '#d9a441', cloth2: '#4a4f5c', hair: 'cap', hairColor: '#2c221c', beard: 'none', shoes: '#2f2a28' },
  girl: { skin: '#edc49b', wear: 'dress', cloth: '#e2725b', cloth2: '#f4e6c8', hair: 'tail', hairColor: '#7a4a2a', beard: 'none', small: true, shoes: '#3f8f8c' },
  boy: { skin: '#a8724a', wear: 'modern', cloth: '#4f86c6', cloth2: '#5c6b4f', hair: 'cap', hairColor: '#1f1814', beard: 'none', small: true, shoes: '#2f2a28' },
};

const stroke = `stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"`;

/** A limb: a rounded line in a colour with an ink edge. */
const limb = (d: string, color: string, w = 7): string =>
  `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 4.4}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

const hand = (x: number, y: number, skin: string): string => `<circle cx="${x}" cy="${y}" r="4.6" fill="${skin}" ${stroke}/>`;

function legs(look: Look): string {
  const foot = (x: number) =>
    look.shoes ? `<ellipse cx="${x}" cy="161" rx="8.5" ry="4.4" fill="${look.shoes}" ${stroke}/>` : `<ellipse cx="${x}" cy="161.5" rx="8" ry="4" fill="${look.skin}" ${stroke}/>`;
  if (look.wear === 'modern') {
    const leg = (x: number) => `<path d="M${x - 6} 102 L${x + 6} 102 L${x + 5} 156 L${x - 5} 156 Z" fill="${look.cloth2}" ${stroke}/>`;
    return leg(42) + leg(58) + foot(40) + foot(60);
  }
  const from = look.wear === 'robe' ? 136 : look.wear === 'dress' ? 120 : 110;
  return limb(`M42 ${from} L42 156`, look.skin) + limb(`M58 ${from} L58 156`, look.skin) + foot(40) + foot(60);
}

function body(look: Look): string {
  switch (look.wear) {
    case 'robe':
      return (
        `<path d="M31 66 C40 59 60 59 69 66 L75 134 C62 141 38 141 25 134 Z" fill="${look.cloth}" ${stroke}/>` +
        // the cloak's band, from the shoulder across to the hip
        `<path d="M33 65 C38 62 43 61 48 60 L75 118 L75 134 C72 136 69 137.5 65 138.5 Z" fill="${look.cloth2}" ${stroke}/>` +
        `<path d="M37 84 C40 102 38 120 34 136" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round" opacity=".45"/>`
      );
    case 'tunic':
      return (
        `<path d="M31 66 C40 59 60 59 69 66 L73 112 C60 117 40 117 27 112 Z" fill="${look.cloth}" ${stroke}/>` +
        // the breastplate
        `<path d="M33 66 C41 60 59 60 67 66 L68 94 C58 99 42 99 32 94 Z" fill="${look.cloth2}" ${stroke}/>` +
        `<path d="M50 70 L50 94" fill="none" stroke="${INK}" stroke-width="1.5" opacity=".5"/>`
      );
    case 'dress':
      return `<path d="M33 66 C41 60 59 60 67 66 L64 94 L77 122 C60 128 40 128 23 122 L36 94 Z" fill="${look.cloth}" ${stroke}/><path d="M36 94 L64 94" fill="none" stroke="${look.cloth2}" stroke-width="3.4" stroke-linecap="round"/>`;
    case 'modern':
      return `<path d="M31 66 C40 59 60 59 69 66 L68 106 L32 106 Z" fill="${look.cloth}" ${stroke}/>`;
    case 'jar':
      return '';
  }
}

/** The arms: the left one rests; the right one rests or is raised to speak. `dy` lowers them (in the jar). */
function arms(look: Look): string {
  const sleeve = look.wear === 'modern' ? look.cloth : look.skin;
  if (look.wear === 'jar') {
    return (
      limb('M37 92 C30 98 26 108 25 118', look.skin) +
      hand(25, 120, look.skin) +
      `<g class="fig-arm-rest">${limb('M63 92 C70 98 74 108 75 118', look.skin)}${hand(75, 120, look.skin)}</g>` +
      `<g class="fig-arm-talk">${limb('M63 92 C74 94 82 86 86 72', look.skin)}${hand(86.5, 69, look.skin)}</g>`
    );
  }
  const left = look.extra === 'shield' ? '' : limb('M33 70 C28 82 27 94 28 104', sleeve) + hand(28, 107, look.skin);
  return (
    left +
    `<g class="fig-arm-rest">${limb('M67 70 C72 82 73 94 72 104', sleeve)}${hand(72, 107, look.skin)}</g>` +
    `<g class="fig-arm-talk">${limb('M67 70 C76 78 83 78 86 64', sleeve)}${hand(86.5, 61, look.skin)}</g>`
  );
}

function hairBehind(look: Look): string {
  if (look.hair === 'long') return `<path d="M28 36 C24 8 76 8 72 36 L76 70 C68 75 60 68 50 68 C40 68 32 75 24 70 Z" fill="${look.hairColor}" ${stroke}/>`;
  if (look.hair === 'tail') return `<path d="M68 26 C86 22 92 44 82 60 C82 46 78 38 68 36 Z" fill="${look.hairColor}" ${stroke}/>`;
  return '';
}

function hairFront(look: Look): string {
  const c = look.hairColor;
  switch (look.hair) {
    case 'bald':
      return `<path d="M30 30 C25 36 26 45 30 50" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M30 30 C25 36 26 45 30 50" fill="none" stroke="${c}" stroke-width="4.4" stroke-linecap="round"/><path d="M70 30 C75 36 74 45 70 50" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M70 30 C75 36 74 45 70 50" fill="none" stroke="${c}" stroke-width="4.4" stroke-linecap="round"/>`;
    case 'cap':
    case 'tail':
      return `<path d="M29.5 37 C26 9 74 9 70.5 37 C66 26 58 22 50 22 C42 22 34 26 29.5 37 Z" fill="${c}" ${stroke}/>`;
    case 'long':
      return `<path d="M29.5 37 C26 9 74 9 70.5 37 C64 28 56 25 50 27 C44 25 36 28 29.5 37 Z" fill="${c}" ${stroke}/>`;
    case 'wild':
      return `<path d="M28 41 L21 32 L29 29 L24 17 L35 21 L37 8 L46 17 L52 6 L57 17 L65 9 L65 21 L76 17 L71 29 L79 32 L72 41 C66 27 58 22 50 22 C42 22 34 27 28 41 Z" fill="${c}" ${stroke}/>`;
    case 'helmet':
      return (
        // the crest, then the helmet with its nose guard
        `<path d="M32 15 C38 -3 62 -3 68 15 C58 8 42 8 32 15 Z" fill="#b03a2e" ${stroke}/>` +
        `<path d="M27 42 C24 9 76 9 73 42 L73 50 L65 50 L65 37 C60 32 54 31 52.5 31 L52.5 47 L47.5 47 L47.5 31 C46 31 40 32 35 37 L35 50 L27 50 Z" fill="${BRONZE}" ${stroke}/>`
      );
  }
}

function beard(look: Look): string {
  if (look.beard === 'full') return `<path d="M29.5 42 C29 67 41 79 50 79 C59 79 71 67 70.5 42 C66 51 58 54 50 54 C42 54 34 51 29.5 42 Z" fill="${look.hairColor}" ${stroke}/>`;
  if (look.beard === 'short') return `<path d="M32 47 C33 62 42 70 50 70 C58 70 67 62 68 47 C62 55 56 57 50 57 C44 57 38 55 32 47 Z" fill="${look.hairColor}" ${stroke}/>`;
  return '';
}

function face(look: Look, who: string): string {
  const bearded = look.beard !== 'none';
  const y = bearded ? (look.beard === 'full' ? 62 : 61) : 50;
  const mouth =
    `<path class="fig-mouth-rest" d="M${bearded ? 44.5 : 43} ${y} q${bearded ? 5.5 : 7} ${bearded ? 3.6 : 5} ${bearded ? 11 : 14} 0" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>` +
    `<ellipse class="fig-mouth-talk" cx="50" cy="${y + 1.5}" rx="4.4" ry="3.6" fill="#5a2d22" stroke="${INK}" stroke-width="1.6"/>`;
  // Socrates is known for his snub nose
  const nose = who === 'socrates' ? `<circle cx="50" cy="45.5" r="3.6" fill="${look.skin}" stroke="${INK}" stroke-width="1.8"/>` : `<path d="M50 41 q4 5 -1 7.5" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>`;
  const brows = look.hair === 'helmet' ? '' : `<path d="M38 31.5 q4 -2.6 8 0 M54 31.5 q4 -2.6 8 0" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/>`;
  return `<g class="fig-eyes"><circle cx="42" cy="38.5" r="2.7" fill="${INK}"/><circle cx="58" cy="38.5" r="2.7" fill="${INK}"/></g>${brows}${nose}${mouth}`;
}

function head(look: Look, who: string): string {
  const ears = look.hair === 'helmet' ? '' : `<circle cx="29.5" cy="40" r="4.2" fill="${look.skin}" ${stroke}/><circle cx="70.5" cy="40" r="4.2" fill="${look.skin}" ${stroke}/>`;
  const skull = `<circle cx="50" cy="38" r="21" fill="${look.skin}" ${stroke}/>`;
  // the helmet covers the brow, the beard lies under the mouth: order matters
  return `${hairBehind(look)}${ears}${skull}${beard(look)}${face(look, who)}${hairFront(look)}`;
}

function extras(look: Look): string {
  if (look.extra === 'scroll') return `<rect x="16" y="101" width="19" height="10" rx="5" fill="#f4ead2" ${stroke}/><path d="M21 101 L21 111 M30 101 L30 111" fill="none" stroke="${INK}" stroke-width="1.2" opacity=".5"/>`;
  if (look.extra === 'shield') return `<circle cx="24" cy="92" r="18" fill="${BRONZE}" ${stroke}/><circle cx="24" cy="92" r="11" fill="none" stroke="${INK}" stroke-width="1.6" opacity=".55"/><circle cx="24" cy="92" r="3" fill="${INK}" opacity=".55"/>`;
  return '';
}

/** Diogenes' home: a large storage jar, lying open towards us; he looks out of it. */
function jar(look: Look): string {
  return (
    `<path d="M20 98 C5 118 10 152 30 166 L70 166 C90 152 95 118 80 98 Z" fill="${look.cloth2}" ${stroke}/>` +
    `<path d="M13 130 C32 139 68 139 87 130" fill="none" stroke="#8f4c2a" stroke-width="3.2" stroke-linecap="round"/>` +
    `<ellipse cx="50" cy="98" rx="31" ry="8.5" fill="#8f4c2a" ${stroke}/><ellipse cx="50" cy="99" rx="25" ry="5.6" fill="#4a2a1c"/>`
  );
}

function human(who: Exclude<FigureId, 'owl'>): string {
  const look = LOOKS[who];
  let inner: string;
  if (look.wear === 'jar') {
    // shoulders and head look out over the rim; the arms hang over it
    inner =
      jar(look) +
      `<g class="fig-body"><path d="M34 99 C35 82 65 82 66 99 Z" fill="${look.cloth}" ${stroke}/>` +
      `<g class="fig-head" transform="translate(0 24)">${head(look, who)}</g>${arms(look)}</g>`;
  } else {
    inner =
      `<g class="fig-body">${legs(look)}${body(look)}${arms(look)}${extras(look)}` +
      `<rect x="45" y="55" width="10" height="10" fill="${look.skin}" ${stroke}/>` +
      `<g class="fig-head">${head(look, who)}</g></g>`;
  }
  // a child stands on the same ground, smaller
  return look.small ? `<g transform="translate(12 39.8) scale(0.76)">${inner}</g>` : inner;
}

/** Athena's owl, the guide: it stands about half as tall as a person and flies between the stops. */
function owl(): string {
  const brown = '#8a6642';
  const dark = '#6a4c30';
  const feet = `<path d="M38 164 l4 -5 l4 5 M54 164 l4 -5 l4 5" fill="none" stroke="#e39b2d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
  const wing = (cls: string, d: string) => `<path class="${cls}" d="${d}" fill="${dark}" ${stroke}/>`;
  return (
    `<g class="fig-body">${feet}` +
    wing('owl-wing owl-wing-l', 'M25 116 C10 128 14 152 29 158 C32 144 31 128 25 116 Z') +
    wing('owl-wing owl-wing-r', 'M75 116 C90 128 86 152 71 158 C68 144 69 128 75 116 Z') +
    `<ellipse cx="50" cy="130" rx="27" ry="33" fill="${brown}" ${stroke}/>` +
    `<ellipse cx="50" cy="140" rx="17" ry="21" fill="#ead9b6"/>` +
    `<path d="M43 134 l3 3 l3 -3 M51 134 l3 3 l3 -3 M47 144 l3 3 l3 -3 M40 146 l2.5 2.5 l2.5 -2.5 M55 146 l2.5 2.5 l2.5 -2.5" fill="none" stroke="#b79a6c" stroke-width="1.6" stroke-linecap="round"/>` +
    `<g class="fig-head"><path d="M29 106 L32 89 L43 100 Z" fill="${brown}" ${stroke}/><path d="M71 106 L68 89 L57 100 Z" fill="${brown}" ${stroke}/>` +
    `<circle cx="39" cy="112" r="12.5" fill="#f5ead0" ${stroke}/><circle cx="61" cy="112" r="12.5" fill="#f5ead0" ${stroke}/>` +
    `<g class="fig-eyes"><circle cx="40" cy="113" r="5.4" fill="${INK}"/><circle cx="60" cy="113" r="5.4" fill="${INK}"/><circle cx="41.8" cy="111" r="1.7" fill="#fff"/><circle cx="61.8" cy="111" r="1.7" fill="#fff"/></g>` +
    `<path d="M45.5 119 L54.5 119 L50 128 Z" fill="#e39b2d" ${stroke}/></g></g>`
  );
}

/** A figure's drawing: the inside of an SVG with viewBox "0 0 100 170". */
export function figureMarkup(id: FigureId): string {
  return id === 'owl' ? owl() : human(id);
}

/** A figure as an SVG element, facing right. */
export function figureSvg(id: FigureId): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 100 170');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('fig', `fig-${id}`);
  svg.innerHTML = figureMarkup(id);
  return svg;
}
