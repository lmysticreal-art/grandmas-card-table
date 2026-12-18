// scene.js — every picture in the game, drawn in code: the warm kitchen,
// Grandma (four moods), Biscuit the cat, and the biscuit jar.
// Flat shapes, big expressions: readable at thumbnail size.

export function kitchenSvg() {
  const jars = [0, 1, 2, 3].map((i) => `
    <g transform="translate(${452 + i * 62},64)">
      <rect x="-20" y="0" width="40" height="52" rx="9" fill="${['#e8a13a', '#c6283c', '#1e7a4f', '#6b3fa0'][i]}" opacity="0.85"/>
      <rect x="-23" y="-9" width="46" height="12" rx="5" fill="#7a3b12"/>
      <circle cx="0" cy="26" r="10" fill="#fff7e6" opacity="0.8"/>
    </g>`).join('');
  const checks = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 16; c++) {
    if ((r + c) % 2 === 0) checks.push(`<rect x="${c * 80}" y="${676 + r * 31}" width="80" height="31" fill="#c6283c" opacity="0.16"/>`);
  }
  return `<svg viewBox="0 0 1280 800" preserveAspectRatio="none" aria-hidden="true">
    <rect width="1280" height="800" fill="#f2cf9b"/>
    <rect y="676" width="1280" height="124" fill="#fff3da"/>${checks.join('')}
    <g><rect x="1010" y="36" width="220" height="250" rx="14" fill="#bfe3ef" stroke="#7a3b12" stroke-width="10"/>
      <circle cx="1168" cy="96" r="30" fill="#ffd94d"/>
      <path d="M1010 226 Q1070 176 1130 216 T1230 206 V286 H1010Z" fill="#7fbf6a"/>
      <path d="M1120 36 V286 M1010 160 H1230" stroke="#7a3b12" stroke-width="8"/>
      <path d="M1002 30 h44 l-10 150 h-34Z M1238 30 h-44 l10 150 h34Z" fill="#c6283c" opacity="0.88"/></g>
    <rect x="420" y="118" width="300" height="14" rx="6" fill="#7a3b12"/>${jars}
    <g transform="translate(88,52)"><path d="M0 0 h14 l4 44 h-22Z" fill="#5a2c0c"/><ellipse cx="7" cy="66" rx="52" ry="24" fill="#e8a13a"/><circle cx="7" cy="88" r="13" fill="#fff2b0"/></g>
    <g transform="translate(1186,420)"><ellipse cx="0" cy="34" rx="46" ry="36" fill="#1e7a4f"/><path d="M-44 22 q-30 -6 -34 -30 l20 4 q6 16 22 18Z" fill="#14503a"/><path d="M40 10 q34 -18 30 8 q-3 20 -32 14" fill="none" stroke="#14503a" stroke-width="9"/><rect x="-16" y="-16" width="32" height="14" rx="6" fill="#14503a"/><path d="M-8 -30 q6 -14 0 -24 M10 -30 q6 -14 0 -24" stroke="#fff" stroke-width="5" fill="none" opacity="0.75" stroke-linecap="round"/></g>
    <g font-size="30"><text x="36" y="560">🌻</text><text x="1216" y="640">🧁</text><text x="60" y="650">🍪</text></g>
    <path d="M0 676 H1280" stroke="#b33a3a" stroke-width="5" opacity="0.5"/>
  </svg>`;
}

const MOODS = {
  happy: { mouth: 'M118 196 Q150 228 182 196', browL: 'M96 118 Q116 108 136 116', browR: 'M164 116 Q184 108 204 118', eyes: 'open' },
  smug: { mouth: 'M124 204 Q156 222 186 198', browL: 'M96 124 Q116 116 136 122', browR: 'M164 110 Q186 100 206 112', eyes: 'half' },
  shocked: { mouth: 'M138 210 a13 16 0 1 0 24 0 a13 16 0 1 0 -24 0', browL: 'M96 104 Q116 94 136 102', browR: 'M164 102 Q184 94 204 104', eyes: 'wide' },
  think: { mouth: 'M126 208 Q150 200 176 208', browL: 'M96 116 Q116 124 136 114', browR: 'M164 114 Q184 124 204 116', eyes: 'side' },
};

export function grandmaSvg(mood = 'happy') {
  const m = MOODS[mood] || MOODS.happy;
  const eye = (cx) => m.eyes === 'half'
    ? `<path d="M${cx - 13} 140 Q${cx} 150 ${cx + 13} 140" stroke="#40200a" stroke-width="6" fill="none" stroke-linecap="round"/>`
    : `<circle cx="${cx}" cy="140" r="${m.eyes === 'wide' ? 12 : 9}" fill="#40200a"/><circle cx="${cx + 3}" cy="136" r="3.5" fill="#fff"/>`;
  return `<svg viewBox="0 0 300 340" aria-hidden="true">
    <path d="M40 340 Q46 252 104 236 L196 236 Q254 252 260 340Z" fill="#b33a6b"/>
    <path d="M104 236 L150 292 L196 236 L176 228 L150 258 L124 228Z" fill="#fff7e6"/>
    ${[70, 110, 190, 230].map((x) => `<circle cx="${x}" cy="300" r="9" fill="#ffd98a"/><circle cx="${x}" cy="300" r="3.5" fill="#c6283c"/>`).join('')}
    <circle cx="150" cy="52" r="40" fill="#e8e4da"/><circle cx="118" cy="66" r="26" fill="#d8d2c4"/><circle cx="182" cy="66" r="26" fill="#d8d2c4"/>
    <ellipse cx="150" cy="152" rx="86" ry="96" fill="#f6c79b"/>
    <path d="M64 140 Q58 52 150 48 Q242 52 236 140 Q228 84 186 76 Q150 96 112 76 Q72 86 64 140Z" fill="#e8e4da"/>
    <circle cx="92" cy="186" r="17" fill="#f49b8a" opacity="0.8"/><circle cx="208" cy="186" r="17" fill="#f49b8a" opacity="0.8"/>
    <path d="${m.browL}" stroke="#8a7a66" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="${m.browR}" stroke="#8a7a66" stroke-width="7" fill="none" stroke-linecap="round"/>
    ${eye(116)}${eye(184)}
    <circle cx="116" cy="142" r="30" fill="none" stroke="#7a3b12" stroke-width="6"/>
    <circle cx="184" cy="142" r="30" fill="none" stroke="#7a3b12" stroke-width="6"/>
    <path d="M146 140 h8 M86 136 L66 128 M214 136 L234 128" stroke="#7a3b12" stroke-width="6" stroke-linecap="round"/>
    <path d="M150 152 q8 18 -3 26 q7 6 15 1" stroke="#d98a63" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="${m.mouth}" stroke="#a03a3a" stroke-width="7" fill="${mood === 'shocked' ? '#7a2436' : 'none'}" stroke-linecap="round"/>
    <circle cx="66" cy="196" r="8" fill="#e8a13a"/><circle cx="234" cy="196" r="8" fill="#e8a13a"/>
    <g transform="translate(238,268) rotate(18)"><rect x="-30" y="-44" width="60" height="88" rx="9" fill="#fffdf4" stroke="#c6283c" stroke-width="5"/><text y="16" text-anchor="middle" font-size="44" fill="#c6283c">♥</text></g>
    <circle cx="232" cy="300" r="17" fill="#f6c79b"/>
  </svg>`;
}

export function catSvg(mood = 'happy') {
  const eyes = mood === 'shocked'
    ? '<circle cx="72" cy="86" r="13" fill="#40200a"/><circle cx="122" cy="86" r="13" fill="#40200a"/>'
    : '<path d="M58 86 Q72 74 86 86 M108 86 Q122 74 136 86" stroke="#40200a" stroke-width="6" fill="none" stroke-linecap="round"/>';
  return `<svg viewBox="0 0 190 190" aria-hidden="true">
    <path d="M150 150 Q188 132 178 92" stroke="#e07b2a" stroke-width="17" fill="none" stroke-linecap="round"/>
    <ellipse cx="97" cy="150" rx="58" ry="36" fill="#f09a3e"/>
    <path d="M40 62 L30 14 L76 40Z M154 62 L164 14 L118 40Z" fill="#f09a3e"/>
    <path d="M45 52 L40 28 L64 42Z M149 52 L154 28 L130 42Z" fill="#f6b8c4"/>
    <circle cx="97" cy="92" r="58" fill="#f5a94b"/>
    <path d="M70 42 v16 M97 36 v18 M124 42 v16" stroke="#c96a1e" stroke-width="7" stroke-linecap="round"/>
    ${eyes}
    <path d="M90 104 h14 l-7 9Z" fill="#c6283c"/>
    <path d="M97 113 q0 10 -12 10 M97 113 q0 10 12 10" stroke="#40200a" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M28 100 h34 M32 116 l32 -6 M166 100 h-34 M162 116 l-32 -6" stroke="#fff7e6" stroke-width="4" stroke-linecap="round"/>
    <g transform="translate(146,138) rotate(-14)"><rect x="-24" y="-34" width="48" height="68" rx="8" fill="#fffdf4" stroke="#1e7a4f" stroke-width="4"/><text y="13" text-anchor="middle" font-size="34" fill="#1e7a4f">♣</text></g>
    <ellipse cx="140" cy="160" rx="17" ry="12" fill="#f5a94b"/>
  </svg>`;
}

export function jarSvg() {
  return `<svg viewBox="0 0 100 100" aria-hidden="true">
    <rect x="18" y="22" width="64" height="70" rx="14" fill="#dff2f7" opacity="0.85" stroke="#fff7e6" stroke-width="4"/>
    <rect x="13" y="10" width="74" height="16" rx="7" fill="#c6283c"/>
    ${[[36, 72], [58, 80], [68, 58], [40, 50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="#d99a55" stroke="#a86a2e" stroke-width="3"/><circle cx="${x - 4}" cy="${y - 3}" r="2.4" fill="#5a2c0c"/><circle cx="${x + 5}" cy="${y + 4}" r="2.4" fill="#5a2c0c"/>`).join('')}
  </svg>`;
}

// Face-card art: crown for K/Q, knight shield for J, golden biscuit for A.
export function faceArtSvg(card, color) {
  if (card.rank === 14) return `<svg viewBox="0 0 80 96"><circle cx="40" cy="48" r="32" fill="#e8b45a" stroke="#a86a2e" stroke-width="5"/><circle cx="28" cy="38" r="4" fill="#5a2c0c"/><circle cx="50" cy="34" r="4" fill="#5a2c0c"/><circle cx="42" cy="56" r="4" fill="#5a2c0c"/><circle cx="26" cy="60" r="3.4" fill="#5a2c0c"/><circle cx="56" cy="58" r="3.4" fill="#5a2c0c"/></svg>`;
  if (card.rank === 11) return `<svg viewBox="0 0 80 96"><path d="M14 12 h52 v38 q0 26 -26 36 q-26 -10 -26 -36Z" fill="${color}" opacity="0.9"/><path d="M40 20 l6 14 h15 l-12 9 4 15 -13 -9 -13 9 4 -15 -12 -9 h15Z" fill="#ffd98a"/></svg>`;
  const gems = card.rank === 12 ? '#f6b8c4' : '#ffd94d';
  return `<svg viewBox="0 0 80 96"><path d="M8 74 L16 30 L34 52 L40 20 L46 52 L64 30 L72 74Z" fill="#e8a13a" stroke="#a86a2e" stroke-width="4"/><rect x="8" y="74" width="64" height="12" rx="5" fill="${color}"/><circle cx="40" cy="62" r="8" fill="${gems}"/><circle cx="20" cy="66" r="5" fill="${gems}"/><circle cx="60" cy="66" r="5" fill="${gems}"/></svg>`;
}
