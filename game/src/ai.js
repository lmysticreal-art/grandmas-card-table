// ai.js — Grandma's brain. Readable on purpose: she pounces on point
// cards, saves her trump for a fat pot, dumps crumbs when a trick is lost,
// and leads her aces early. Her speech bubbles telegraph all of it, so a
// player can learn her habits and counter them.
import { cardPoints, effectiveSuit, isWild, legalCards, trickPot } from './cards.js';

const byRank = (a, b) => a.rank - b.rank;

// Would `card`, played second against `leadCard`, take the trick?
function beats(card, leadCard, trumpSuit) {
  const led = leadCard.suit;
  const suit = effectiveSuit(card, led);
  const leadStrength = led === trumpSuit ? 200 + leadCard.rank : 100 + leadCard.rank;
  const strength = suit === trumpSuit ? 200 + card.rank : suit === led ? 100 + card.rank : card.rank;
  return strength > leadStrength;
}

export function grandmaLead(hand, trumpSuit, tricksLeft) {
  const nonTrump = hand.filter((c) => c.suit !== trumpSuit && !isWild(c));
  const aces = nonTrump.filter((c) => c.rank === 14);
  if (aces.length) return { card: aces[0], line: 'My ace first, dear. Catch it if you can!' };
  const kings = nonTrump.filter((c) => c.rank === 13);
  if (kings.length && tricksLeft > 2) return { card: kings[0], line: 'A king to start. Mind your manners.' };
  const trumps = hand.filter((c) => c.suit === trumpSuit && !isWild(c)).sort(byRank);
  if (trumps.length >= 3 && tricksLeft <= 3) {
    return { card: trumps[trumps.length - 1], line: 'Trump time! I saved these for you.' };
  }
  const pool = (nonTrump.length ? nonTrump : hand).slice().sort(byRank);
  const card = pool[Math.floor(pool.length / 2)];
  return { card, line: 'Let us see what you do with this one.' };
}

export function grandmaFollow(hand, leadCard, trumpSuit, tricksLeft) {
  const legal = legalCards(hand, leadCard.suit);
  const pot = trickPot([leadCard]);
  const winners = legal.filter((c) => beats(c, leadCard, trumpSuit)).sort(byRank);
  const cheapWin = winners.find((c) => c.suit !== trumpSuit) || winners[0];
  const dump = legal.slice().sort((a, b) => (cardPoints(a) - cardPoints(b)) || (a.rank - b.rank))[0];

  if (cheapWin && (pot >= 15 || tricksLeft <= 2)) {
    return { card: cheapWin, line: pot >= 20 ? 'Ooh, biscuits! Those are mine.' : 'I will just take that, thank you.' };
  }
  if (cheapWin && cheapWin.suit === leadCard.suit && cheapWin.rank <= 10) {
    return { card: cheapWin, line: 'Cheap trick, dear. I am not proud.' };
  }
  if (!winners.length) {
    return { card: dump, line: 'Yours, dear. I never liked that card.' };
  }
  // She can win but the pot is thin: duck, keep the good card, say so.
  return { card: dump, line: 'Not worth my good card. Ducking!' };
}

export function grandmaReaction(event, rng) {
  const lines = {
    wonTrick: ['Ha! Into the jar it goes.', 'Grandma still has it, dear.', 'Biscuit approves of that one.'],
    lostTrick: ['Well played. More tea?', 'Hmph. Lucky shuffle.', 'Biscuit, stop looking so pleased.'],
    trumped: ['Trumped me! Cheeky thing.', 'Oh! You kept that hidden well.'],
    wild: ['Wild jam! You sneaky dear.', 'A seven? Grandma taught you too well.'],
    callExact: ['Called it exactly. Show-off.', 'You counted well, dear.'],
  };
  const pool = lines[event] || lines.lostTrick;
  return pool[Math.floor(rng() * pool.length)];
}
