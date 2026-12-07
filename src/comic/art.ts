/**
 * Picture panels a bubble can show (see talk.ts: `[[cave-shadows]]` at the start of a line), for
 * what the model can't show because it has no place: a thought experiment, a rule.
 *
 * Each is an SVG drawing in a box of 320 × 200 with a few moving parts (the stage's CSS animates the
 * `art-…` classes; they stand still where the device asks for less motion). Our own drawings.
 *
 * - cave-shadows, cave-turn, cave-sun: Plato's cave (Republic 514a–517a) in three pictures: the
 *   prisoners watch shadows on the wall; one turns round and sees what casts them, carried past a
 *   fire; outside, in the sun, are the things themselves.
 * - balance: Aristotle's mean (Nicomachean Ethics II 6): too little on one side, too much on the
 *   other, and the right measure in the middle, where the plank comes to rest.
 */

import type { ArtId } from './talk';

const INK = '#3b2a23';
let serial = 0;

/** Things carried past the fire, each on its stick: a jar, a bird, a little figure, a fish. */
const CARRIED = [
  'M-7 -40 h14 v7 c12 6 15 20 11 31 c-3 9 -8 14 -11 16 h-14 c-3 -2 -8 -7 -11 -16 c-4 -11 -1 -25 11 -31 Z',
  'M-20 -22 c8 -14 24 -14 30 -4 l12 -3 l-8 9 c-3 12 -14 16 -24 14 l-14 8 l6 -12 c-3 -3 -4 -8 -2 -12 Z',
  'M0 -44 a7 7 0 1 0 0.1 0 Z M-9 -28 h18 l5 26 h-28 Z',
  'M-22 -22 c10 -12 28 -12 38 0 l10 -8 v16 l-10 -8 c-10 12 -28 12 -38 0 Z',
];

function parade(fill: string, sticks: boolean): string {
  // the row twice over, so that it runs round without a gap (one round is 360 wide)
  let out = '';
  for (let k = 0; k < 8; k++) {
    const x = 40 + k * 90;
    out += `<g transform="translate(${x} 96)">${sticks ? `<path d="M0 0 V60" stroke="${fill}" stroke-width="3"/>` : ''}<path d="${CARRIED[k % 4]}" fill="${fill}"/></g>`;
  }
  return out;
}

const flames = (x: number, y: number, s = 1): string =>
  `<g transform="translate(${x} ${y}) scale(${s})"><g class="art-fire"><path d="M0 0 c-16 -8 -14 -26 -4 -36 c0 10 8 10 6 -4 c12 10 16 28 -2 40 Z" fill="#f2a13a"/><path d="M0 -2 c-8 -5 -7 -15 -2 -21 c1 6 5 6 4 -1 c6 6 7 15 -2 22 Z" fill="#f8dc7a"/></g></g>`;

/** Heads and shoulders from behind. */
const watcher = (x: number, y: number): string => `<circle cx="${x}" cy="${y - 22}" r="13" fill="#140e0a"/><path d="M${x - 26} ${y + 14} c0 -22 12 -30 26 -30 c14 0 26 8 26 30 Z" fill="#140e0a"/>`;

function caveShadows(id: string): string {
  return (
    `<defs><clipPath id="${id}"><path d="M0 0 H232 C224 44 236 96 226 150 H0 Z"/></clipPath></defs>` +
    `<rect width="320" height="200" fill="#241a14"/>` +
    `<path d="M0 0 H232 C224 44 236 96 226 150 H0 Z" fill="#6f563f"/>` +
    `<ellipse class="art-glow" cx="118" cy="78" rx="130" ry="74" fill="#f0a94a" opacity=".3"/>` +
    `<g clip-path="url(#${id})"><g class="art-parade" opacity=".82">${parade('#1c130e', true)}</g></g>` +
    `<path d="M0 150 H226 L250 200 H0 Z" fill="#32241a"/>` +
    watcher(62, 176) +
    watcher(124, 180) +
    watcher(186, 176) +
    // the chain that holds them
    `<path d="M36 186 H212" fill="none" stroke="#8d8479" stroke-width="3" stroke-dasharray="7 5" stroke-linecap="round"/>` +
    `<ellipse class="art-glow" cx="300" cy="150" rx="46" ry="60" fill="#f0a94a" opacity=".35"/>` +
    flames(296, 176, 1.1)
  );
}

function caveTurn(): string {
  return (
    `<rect width="320" height="200" fill="#241a14"/>` +
    // the wall with its shadow, behind the one who has turned round
    `<path d="M0 0 H96 C90 50 98 100 92 156 H0 Z" fill="#6f563f"/>` +
    `<path d="${CARRIED[0]}" transform="translate(44 100)" fill="#1c130e" opacity=".8"/>` +
    `<path d="M0 156 H320 V200 H0 Z" fill="#32241a"/>` +
    `<ellipse class="art-glow" cx="258" cy="120" rx="90" ry="90" fill="#f0a94a" opacity=".3"/>` +
    flames(276, 164, 1.7) +
    // a low wall, and behind it someone carrying the jar on a stick
    `<path d="M148 118 H236 V200 H148 Z" fill="#4c382a" stroke="${INK}" stroke-width="2"/>` +
    `<g class="art-carry"><path d="M192 118 V84" stroke="#c9b08a" stroke-width="4" stroke-linecap="round"/><path d="${CARRIED[0]}" transform="translate(192 84)" fill="#c8643c" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/></g>` +
    // the freed prisoner, in profile, looking at it
    `<path d="M98 196 c-2 -40 2 -62 14 -72 c14 10 18 32 16 72 Z" fill="#b89472" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` +
    `<circle cx="113" cy="106" r="16" fill="#e2ae82" stroke="${INK}" stroke-width="2.4"/><path d="M128 104 l7 4 l-7 3" fill="#e2ae82" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><circle cx="120" cy="103" r="2.2" fill="${INK}"/>` +
    `<path d="M96 196 h10 M122 196 h14" stroke="#8d8479" stroke-width="3" stroke-dasharray="5 4" stroke-linecap="round"/>` +
    // he is startled
    `<g class="art-mark" fill="#f8dc7a" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"><path d="M108 58 h10 l-2.4 20 h-5.2 Z"/><circle cx="113" cy="85" r="3.4"/></g>`
  );
}

function caveSun(id: string): string {
  return (
    `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9e0f5"/><stop offset="1" stop-color="#fdf2cf"/></linearGradient></defs>` +
    `<rect width="320" height="200" fill="url(#${id})"/>` +
    `<g transform="translate(258 48)"><g class="art-rays" stroke="#f6b93b" stroke-width="5" stroke-linecap="round"><path d="M0 -40 V-31 M0 31 V40 M-40 0 H-31 M31 0 H40 M-28 -28 L-22 -22 M22 22 L28 28 M-28 28 L-22 22 M22 -22 L28 -28"/></g><circle r="23" fill="#f9c846" stroke="${INK}" stroke-width="2.4"/></g>` +
    `<path d="M0 148 C60 122 140 132 204 142 C252 149 292 134 320 140 V200 H0 Z" fill="#8fbf6a"/>` +
    // a tree, and the things themselves, in colour
    `<path d="M196 140 V110" stroke="#7a5236" stroke-width="7" stroke-linecap="round"/><circle cx="196" cy="94" r="24" fill="#4f9a4a" stroke="${INK}" stroke-width="2.4"/>` +
    `<g class="art-bird"><path d="${CARRIED[1]}" transform="translate(120 60)" fill="#c8643c" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/></g>` +
    `<path d="${CARRIED[0]}" transform="translate(252 172) scale(.7)" fill="#c8643c" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>` +
    // the mouth of the cave, and the one who came out, a hand over the eyes
    `<path d="M0 44 C44 36 78 74 84 200 H0 Z" fill="#2b2018"/>` +
    `<path d="M92 196 c-2 -36 2 -56 13 -64 c12 8 15 28 14 64 Z" fill="#efe3c8" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` +
    `<circle cx="105" cy="118" r="14" fill="#e2ae82" stroke="${INK}" stroke-width="2.4"/><circle cx="111" cy="117" r="2" fill="${INK}"/>` +
    `<path d="M112 138 C124 132 124 116 116 108" fill="none" stroke="${INK}" stroke-width="9.4" stroke-linecap="round"/><path d="M112 138 C124 132 124 116 116 108" fill="none" stroke="#e2ae82" stroke-width="5" stroke-linecap="round"/>`
  );
}

function balance(): string {
  return (
    `<rect width="320" height="200" fill="#f6efe0"/>` +
    `<path d="M24 172 H296" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" opacity=".5"/>` +
    `<path d="M160 126 L186 172 H134 Z" fill="#8f7a66" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` +
    // the plank tips to too little, to too much, and comes to rest in the middle
    `<g class="art-plank"><rect x="46" y="118" width="228" height="9" rx="4" fill="#b9673c" stroke="${INK}" stroke-width="2.4"/>` +
    `<circle cx="66" cy="108" r="8" fill="#cfc7b8" stroke="${INK}" stroke-width="2.4"/>` +
    `<circle cx="252" cy="96" r="20" fill="#cfc7b8" stroke="${INK}" stroke-width="2.4"/>` +
    `<g class="art-star"><circle cx="160" cy="103" r="13.5" fill="#f9c846" stroke="${INK}" stroke-width="2.4"/>` +
    `<path d="M160 70 V80 M141 76 L146 84 M179 76 L174 84" stroke="#f6b93b" stroke-width="3.4" stroke-linecap="round"/></g></g>`
  );
}

/** A panel's drawing: the inside of an SVG with viewBox "0 0 320 200". */
export function artMarkup(id: ArtId): string {
  const uid = `art-${id}-${++serial}`;
  switch (id) {
    case 'cave-shadows':
      return caveShadows(uid);
    case 'cave-turn':
      return caveTurn();
    case 'cave-sun':
      return caveSun(uid);
    case 'balance':
      return balance();
  }
}

/** A panel as an SVG element. */
export function artSvg(id: ArtId): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 320 200');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('art', `art-${id}`);
  svg.innerHTML = artMarkup(id);
  return svg;
}
