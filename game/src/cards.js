// cards.js — the deck, the suits, and the pure trick-taking rules.
// Four original suits, told apart by colour AND shape AND name:
// Rose (red heart), Lemon (gold diamond), Leaf (green club), Plum (purple spade).
export const SUITS = [
  { id: 'rose', name: 'Rose', glyph: '♥', color: '#c6283c' },
  { id: 'lemon', name: 'Lemon', glyph: '♦', color: '#d98a00' },
  { id: 'leaf', name: 'Leaf', glyph: '♣', color: '#1e7a4f' },
  { id: 'plum', name: 'Plum', glyph: '♠', color: '#6b3fa0' },
];
export const RANKS = [7, 8, 9, 10, 11, 12, 13, 14]; // 11 J, 12 Q, 13 K, 14 A
export const rankLabel = (r) => ({ 11: 'J', 12: 'Q', 13: 'K', 14: 'A' })[r] || String(r);
export const suitOf = (id) => SUITS.find((s) => s.id === id);

// Deterministic RNG so ?seed= and the self-test replay the same deal.
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildDeck() {
  const deck = [];
  for (const suit of SUITS) for (const rank of RANKS) deck.push({ suit: suit.id, rank, id: `${suit.id}-${rank}` });
  return deck;
}

export function shuffle(deck, rng) {
  const d = deck.slice();
  for (let i = d.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [d[i], d[j]] = [d[j], d[i]];
  }
  return d;
}

// Bonus biscuits hiding in a trick: Aces are golden, Queens carry jam.
export const cardPoints = (card) => (card.rank === 14 ? 10 : card.rank === 12 ? 5 : 0);
export const trickPot = (cards) => 10 + cards.reduce((sum, c) => sum + cardPoints(c), 0);

// A 7 is Wild Jam: it may be played on any lead and counts as the led suit.
export const isWild = (card) => card.rank === 7;
export function effectiveSuit(card, ledSuit) {
  return isWild(card) && ledSuit ? ledSuit : card.suit;
}

// Legal plays: follow the led suit if you can; a Wild 7 is always legal.
export function legalCards(hand, ledSuit) {
  if (!ledSuit) return hand.slice();
  const follow = hand.filter((c) => c.suit === ledSuit || isWild(c));
  return follow.length ? follow : hand.slice();
}

// Who takes the trick? Trump beats the led suit; otherwise highest of the led suit.
export function trickWinner(leadCard, followCard, trumpSuit) {
  const led = leadCard.suit;
  const strength = (card, isLead) => {
    const suit = isLead ? card.suit : effectiveSuit(card, led);
    if (suit === trumpSuit) return 200 + card.rank;
    if (suit === led) return 100 + card.rank;
    return card.rank;
  };
  return strength(followCard, false) > strength(leadCard, true) ? 'follow' : 'lead';
}

// Sort a hand for display: suit by suit, high to low, wilds last in their suit.
export function sortHand(hand) {
  const order = Object.fromEntries(SUITS.map((s, i) => [s.id, i]));
  return hand.slice().sort((a, b) => order[a.suit] - order[b.suit] || b.rank - a.rank);
}
