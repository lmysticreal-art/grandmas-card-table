// main.js — Grandma's Card Table: state, rendering, input, screens.
// One complete trick-taking game vs Grandma: call your tricks, follow
// suit, Wild 7s, trump, point cards, best of two hands. Keyboard + mouse.
import { buildDeck, cardPoints, isWild, legalCards, makeRng, rankLabel, shuffle, sortHand, suitOf, trickPot, trickWinner } from './cards.js';
import { grandmaFollow, grandmaLead, grandmaReaction } from './ai.js';
import { catSvg, faceArtSvg, grandmaSvg, jarSvg, kitchenSvg } from './scene.js';
import { sfx, soundOn, toggleSound } from './sound.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const FAST = params.has('shot') || params.has('selftest');
const delay = (ms) => (FAST ? 0 : ms);

const state = {
  rng: makeRng(Number(params.get('seed')) || 7),
  phase: 'title', gen: 0, quiet: false,
  scoreYou: 0, scoreGran: 0, handNo: 1, call: null,
  handYou: [], handGran: [], trump: null, leader: 'you',
  trick: { lead: null, follow: null }, tricks: [], // 'you' | 'gran' per trick this hand
  selected: 0, mood: 'happy', catMood: 'happy', bubble: '', message: '',
  ledger: 0, // every biscuit awarded, for the self-test audit
};

// ---------- card faces ----------
function cardHtml(card, cls = '') {
  const suit = suitOf(card.suit);
  const label = rankLabel(card.rank);
  const centre = card.rank >= 11
    ? `<div class="faceArt">${faceArtSvg(card, suit.color)}</div>`
    : `<div class="pip">${suit.glyph}</div>`;
  const wild = isWild(card) ? '<span class="wildTag">WILD 7</span>' : '';
  const pts = cardPoints(card) ? `<span class="ptsTag">+${cardPoints(card)} 🍪</span>` : '';
  const glow = state.trump && card.suit === state.trump.id && !cls.includes('mini') ? ' trumpGlow' : '';
  return `<div class="card ${cls}${glow}" data-id="${card.id}" style="--suit:${suit.color}" role="button" aria-label="${label} of ${suit.name}">
    <div class="corner"><b>${label}</b><i>${suit.glyph}</i></div>${centre}${wild}${pts}
    <div class="suitName">${suit.glyph} ${suit.name}</div>
    <div class="corner br"><b>${label}</b><i>${suit.glyph}</i></div></div>`;
}

// ---------- rendering ----------
function render() {
  if (state.quiet) return;
  $('scoreYou').textContent = state.scoreYou;
  $('scoreGran').textContent = state.scoreGran;
  $('handLabel').textContent = state.handNo <= 2 ? `Hand ${state.handNo} of 2` : 'Decider hand!';
  const pips = state.tricks.map((t) => `<span class="${t === 'you' ? 'py' : 'pg'}">●</span>`).join('')
    + '<span class="pe">' + '○'.repeat(Math.max(0, 8 - state.tricks.length)) + '</span>';
  $('trickPips').innerHTML = pips;
  const won = state.tricks.filter((t) => t === 'you').length;
  $('callLabel').textContent = state.call == null
    ? 'Call your tricks!'
    : `You called ${state.call} · won ${won} so far`;
  $('grandma').innerHTML = grandmaSvg(state.mood);
  $('cat').innerHTML = catSvg(state.catMood);
  $('bubble').textContent = state.bubble;
  $('message').textContent = state.message;
  $('status').textContent = state.message;

  $('oppHand').innerHTML = state.handGran.map((_, i) =>
    `<div class="back" style="--tilt:${(i - 3.5) * 2.4}deg"></div>`).join('');
  $('trumpCard').innerHTML = state.trump
    ? cardHtml({ suit: state.trump.id, rank: state.trump.rank, id: 'trump' }, 'mini')
    : '';
  $('trumpLabel').innerHTML = state.trump ? `Trump<br>${state.trump.glyph} ${state.trump.name}` : 'Trump';

  const slot = (el, entry, who) => {
    const box = $(el).querySelector('.slotCard');
    box.className = 'slotCard' + (entry ? ' filled' : '');
    box.innerHTML = entry ? cardHtml(entry.card, `played-${who}${state.trick.winner === who ? ' trickWinner' : ''}`) : '';
  };
  const lead = state.trick.lead, follow = state.trick.follow;
  slot('slotGran', lead?.by === 'gran' ? lead : follow?.by === 'gran' ? follow : null, 'gran');
  slot('slotYou', lead?.by === 'you' ? lead : follow?.by === 'you' ? follow : null, 'you');
  const inTrick = [lead, follow].filter(Boolean).map((e) => e.card);
  $('potLabel').textContent = trickPot(inTrick.length ? inTrick : []);

  const ledSuit = lead && !follow ? lead.card.suit : null;
  const legal = new Set(legalCards(state.handYou, state.phase === 'play' && ledSuit ? ledSuit : null).map((c) => c.id));
  $('playerHand').innerHTML = state.handYou.map((card, i) =>
    cardHtml(card, `${legal.has(card.id) ? 'legal' : 'illegal'}${i === state.selected ? ' selected' : ''}`))
    .join('');
  document.querySelectorAll('#playerHand .card').forEach((el, i) => {
    el.style.animationDelay = `${i * 60}ms`;
    el.addEventListener('click', () => { state.selected = i; playPlayerCard(state.handYou[i]); });
  });
}

function say(bubble, message, mood) {
  if (bubble) state.bubble = bubble;
  if (message) state.message = message;
  if (mood) state.mood = mood;
  render();
}

// ---------- match flow ----------
function newMatch(seed) {
  state.gen++;
  state.rng = makeRng(seed ?? (Number(params.get('seed')) || 7));
  state.scoreYou = 0; state.scoreGran = 0; state.handNo = 1; state.ledger = 0;
  startHand('you');
}

function startHand(leader) {
  const deck = shuffle(buildDeck(), state.rng);
  state.handYou = sortHand(deck.slice(0, 8));
  state.handGran = sortHand(deck.slice(8, 16));
  const flip = deck[16];
  state.trump = { ...suitOf(flip.suit), rank: flip.rank };
  state.call = null;
  state.tricks = [];
  state.trick = { lead: null, follow: null, winner: null };
  state.leader = leader;
  state.selected = 0;
  state.phase = 'call';
  sfx.deal();
  say(`Trump is ${state.trump.name}, dear. How many tricks will you take?`,
    `Trump is ${state.trump.glyph} ${state.trump.name} — call your tricks!`, 'think');
  showCallPanel();
}

function chooseCall(n) {
  state.call = n;
  state.phase = 'play';
  hideOverlay();
  if (state.leader === 'gran') {
    say(`Bold! You call ${n}. I lead first, dear.`, 'Grandma leads…', 'smug');
    scheduleGran();
  } else {
    say(`You call ${n} tricks. Lead us off, dear.`, 'Your lead — pick a card!', 'happy');
  }
}

function scheduleGran() {
  if (FAST) return; // staging/self-test drive Grandma synchronously
  const gen = state.gen;
  setTimeout(() => { if (gen === state.gen && state.phase === 'play') granMove(); }, delay(750));
}

function granMove() {
  const tricksLeft = state.handGran.length;
  const move = state.trick.lead
    ? grandmaFollow(state.handGran, state.trick.lead.card, state.trump.id, tricksLeft)
    : grandmaLead(state.handGran, state.trump.id, tricksLeft);
  state.handGran = state.handGran.filter((c) => c.id !== move.card.id);
  sfx.play();
  applyCard('gran', move.card, move.line);
}

function playPlayerCard(card) {
  if (state.phase !== 'play' || !card) return;
  const lead = state.trick.lead;
  if (lead && lead.by === 'you') return; // waiting on Grandma
  const ledSuit = lead ? lead.card.suit : null;
  if (!legalCards(state.handYou, ledSuit).some((c) => c.id === card.id)) {
    sfx.illegal();
    say(`Follow ${suitOf(ledSuit).name} if you can, dear — or play a Wild 7.`,
      `You must follow ${suitOf(ledSuit).glyph} ${suitOf(ledSuit).name} (or a Wild 7)!`, 'think');
    const el = document.querySelector(`#playerHand [data-id="${card.id}"]`);
    el?.classList.add('shake');
    return;
  }
  state.handYou = state.handYou.filter((c) => c.id !== card.id);
  state.selected = Math.max(0, Math.min(state.selected, state.handYou.length - 1));
  sfx.snap();
  applyCard('you', card, null);
}

function applyCard(by, card, line) {
  const entry = { by, card };
  if (!state.trick.lead) {
    state.trick.lead = entry;
    if (by === 'gran') {
      say(line, `Grandma led ${rankLabel(card.rank)} ${suitOf(card.suit).glyph} — follow ${suitOf(card.suit).name}!`, 'smug');
      selectFirstLegal();
    } else {
      say(isWild(card) ? grandmaReaction('wild', state.rng) : null, 'Grandma is thinking…', 'think');
      scheduleGran();
    }
    render();
    return;
  }
  state.trick.follow = entry;
  resolveTrick(line);
}

function resolveTrick(granLine) {
  const { lead, follow } = state.trick;
  const winner = trickWinner(lead.card, follow.card, state.trump.id) === 'lead' ? lead.by : follow.by;
  const pot = trickPot([lead.card, follow.card]);
  state.trick.winner = winner;
  state.tricks.push(winner);
  state.ledger += pot;
  if (winner === 'you') state.scoreYou += pot; else state.scoreGran += pot;
  const trumped = winner === 'you' && follow.by === 'you' && follow.card.suit === state.trump.id && lead.card.suit !== state.trump.id;
  const wilded = winner === 'you' && follow.by === 'you' && isWild(follow.card);
  state.catMood = winner === 'you' ? 'happy' : 'shocked';
  if (winner === 'you') sfx.winTrick(); else sfx.loseTrick();
  say(trumped ? grandmaReaction('trumped', state.rng)
      : wilded ? grandmaReaction('wild', state.rng)
      : winner === 'you' ? grandmaReaction('lostTrick', state.rng)
      : (granLine || grandmaReaction('wonTrick', state.rng)),
    winner === 'you' ? `You take the trick: +${pot} biscuits! 🍪` : `Grandma takes the trick: +${pot} biscuits.`,
    winner === 'you' ? 'shocked' : 'smug');
  state.phase = 'trickEnd';
  if (FAST) return; // staging/self-test clear the trick synchronously
  const gen = state.gen;
  setTimeout(() => { if (gen === state.gen && state.phase === 'trickEnd') clearTrick(); }, delay(1250));
}

function clearTrick() {
  const winner = state.trick.winner;
  state.trick = { lead: null, follow: null, winner: null };
  state.leader = winner;
  if (!state.handYou.length) return endHand();
  state.phase = 'play';
  if (winner === 'gran') {
    say(null, 'Grandma won that one — she leads again…', 'smug');
    scheduleGran();
  } else {
    say(null, 'Your trick! You lead the next one.', 'happy');
    selectFirstLegal();
  }
  render();
}

function endHand() {
  const won = state.tricks.filter((t) => t === 'you').length;
  const bonus = won === state.call ? 30 : Math.abs(won - state.call) === 1 ? 10 : 0;
  state.scoreYou += bonus;
  state.ledger += bonus;
  state.phase = 'handEnd';
  const tied = state.scoreYou === state.scoreGran;
  if (state.handNo >= 2 && !tied) return endMatch(won, bonus);
  say(bonus === 30 ? grandmaReaction('callExact', state.rng) : 'Tea break, dear. Then we go again.',
    `Hand over: you took ${won} of 8 tricks${bonus ? `, call bonus +${bonus}` : ''}.`, bonus === 30 ? 'shocked' : 'happy');
  showPanel(`<h2>${state.handNo >= 2 ? 'All tied up!' : `Hand ${state.handNo} done`}</h2>
    <p class="sub">You took <b>${won} of 8</b> tricks (called ${state.call})${bonus ? ` — call bonus <b>+${bonus} 🍪</b>` : ' — no call bonus'}.</p>
    <p class="finalScore"><span class="fy">You ${state.scoreYou}</span> · <span class="fg">Grandma ${state.scoreGran}</span></p>
    <button class="bigBtn" id="nextHandBtn">${state.handNo >= 2 ? 'Play the decider!' : 'Next hand'} →</button>`);
  $('nextHandBtn').addEventListener('click', () => {
    state.handNo++;
    hideOverlay();
    startHand(state.handNo % 2 === 0 ? 'gran' : 'you');
  });
}

function endMatch(won, bonus) {
  state.phase = 'matchEnd';
  const youWin = state.scoreYou > state.scoreGran;
  if (youWin) { sfx.fanfare(); biscuitRain(); } else sfx.sad();
  say(youWin ? 'You beat Grandma! Biscuit, fetch the good jar.' : 'Grandma wins. More practice, dear.',
    youWin ? '🏆 You win the biscuit jar!' : 'Grandma keeps the biscuit jar… this time.',
    youWin ? 'shocked' : 'smug');
  state.catMood = youWin ? 'happy' : 'shocked';
  render();
  showPanel(`<h2>${youWin ? '🏆 You Win!' : 'Grandma Wins'}</h2>
    <p class="sub">${youWin
      ? 'The biscuit jar is yours, dear. Grandma is already shuffling for a rematch.'
      : 'Grandma keeps the jar — but she saved you two biscuits and a rematch.'}</p>
    <p class="finalScore"><span class="fy">You ${state.scoreYou} 🍪</span> · <span class="fg">Grandma ${state.scoreGran} 🍪</span></p>
    <p class="sub">Last hand: ${won} of 8 tricks (called ${state.call})${bonus ? `, call bonus +${bonus}` : ''}.</p>
    <button class="bigBtn" id="againBtn">Play again</button>`);
  $('againBtn').addEventListener('click', () => { hideOverlay(); newMatch((Math.random() * 1e9) | 0); });
}

function biscuitRain() {
  const box = $('confetti');
  box.innerHTML = Array.from({ length: FAST ? 13 : 26 }, (_, i) =>
    `<span class="biscuit" style="left:${(i * 31) % 1240}px;${FAST ? `top:${(i * 53) % 720}px;` : ''}animation-duration:${1.6 + (i % 7) * 0.22}s;animation-delay:${(i % 9) * 0.09}s">🍪</span>`).join('');
  setTimeout(() => { box.innerHTML = ''; }, FAST ? 60000 : 4200);
}

// ---------- panels ----------
function showPanel(html) {
  const o = $('overlay');
  o.innerHTML = `<div class="panel">${html}</div>`;
  o.className = 'show';
}
function hideOverlay() { $('overlay').className = ''; $('overlay').innerHTML = ''; }

function showTitle() {
  state.phase = 'title';
  showPanel(`<h1>Grandma's<br>Card Table</h1>
    <p class="sub">Beat Grandma (and Biscuit the cat) at her own trick-taking game.</p>
    <div class="rules3">
      <div><b>1 · Call it</b>Promise 2–6 tricks. Exact call: +30 🍪</div>
      <div><b>2 · Follow suit</b>♥ Rose ♦ Lemon ♣ Leaf ♠ Plum. 7s are Wild Jam!</div>
      <div><b>3 · Grab points</b>Trick = 10, Aces +10, Queens +5. Trump beats all.</div>
    </div>
    <button class="bigBtn" id="playBtn">Sit down &amp; play</button>
    <p class="sub">Mouse or ← → + Enter · best of two hands</p>`);
  $('playBtn').addEventListener('click', () => { hideOverlay(); newMatch((Math.random() * 1e9) | 0); });
}

function showCallPanel() {
  showPanel(`<h2>Call your tricks</h2>
    <p class="sub">Trump is <b>${state.trump.glyph} ${state.trump.name}</b>. Your hand is below — how many of the 8 tricks will you take?<br>
    Exact call <b>+30 🍪</b> · off by one <b>+10 🍪</b></p>
    <div class="callRow">${[2, 3, 4, 5, 6].map((n) =>
      `<button class="callBtn" data-call="${n}">${n}<small>tricks</small></button>`).join('')}</div>
    <p class="sub">Keys 2–6 work too. Grandma is watching your face…</p>`);
  document.querySelectorAll('[data-call]').forEach((b) =>
    b.addEventListener('click', () => chooseCall(Number(b.dataset.call))));
}

function showHelp() {
  const back = state.phase;
  showPanel(`<h2>How to play</h2>
    <div class="helpText">
      <p><b>Goal:</b> more biscuits than Grandma after two hands (a tie plays a decider).</p>
      <p><b>Call:</b> before each hand, promise 2–6 of the 8 tricks. Exact = +30 🍪, off by one = +10 🍪.</p>
      <p><b>Tricks:</b> the leader plays a card; you must <b>follow that suit</b> if you can.
      Highest card of the led suit wins — unless a <b>trump</b> card is played, which beats everything else.
      The trick winner leads next.</p>
      <p><b>Wild Jam:</b> every <b>7</b> can be played on any lead and counts as the led suit (rank 7, so it rarely wins — it saves your good cards).</p>
      <p><b>Points:</b> each trick is 10 🍪, plus <b>Aces +10</b> and <b>Queens +5</b> hiding in it.
      Grandma pounces on fat pots and saves trump — watch her bubbles and bait her.</p>
      <p><b>Keys:</b> ← → choose, Enter play, 2–6 call, H help, M sound, R restart.</p>
    </div>
    <button class="bigBtn" id="helpClose">Back to the table</button>`);
  $('helpClose').addEventListener('click', () => {
    hideOverlay();
    if (back === 'call') showCallPanel();
    else if (back === 'title') showTitle();
  });
}

function selectFirstLegal() {
  const ledSuit = state.trick.lead && state.trick.lead.by === 'gran' ? state.trick.lead.card.suit : null;
  const legal = legalCards(state.handYou, ledSuit);
  const i = state.handYou.findIndex((c) => legal.some((l) => l.id === c.id));
  if (i >= 0) state.selected = i;
}

// ---------- auto-player (self-test + screenshot staging, real logic) ----------
function autoPlayerCard(smart) {
  const lead = state.trick.lead;
  if (!smart) { // deliberately dreadful: feed Grandma every point card
    const legal = legalCards(state.handYou, lead ? lead.card.suit : null);
    return legal.slice().sort((a, b) => (cardPoints(b) - cardPoints(a)) || (a.rank - b.rank))[0];
  }
  const move = lead
    ? grandmaFollow(state.handYou, lead.card, state.trump.id, state.handYou.length)
    : grandmaLead(state.handYou, state.trump.id, state.handYou.length);
  return move.card;
}

function autoTrick(smart = true) {
  // Play one whole trick synchronously through the real apply/resolve path.
  for (let guard = 0; guard < 4 && state.phase === 'play'; guard++) {
    const lead = state.trick.lead;
    const turn = !lead ? state.leader : lead.by === 'you' ? 'gran' : 'you';
    if (turn === 'gran') {
      const move = lead
        ? grandmaFollow(state.handGran, lead.card, state.trump.id, state.handGran.length)
        : grandmaLead(state.handGran, state.trump.id, state.handGran.length);
      state.handGran = state.handGran.filter((c) => c.id !== move.card.id);
      applyCard('gran', move.card, move.line);
    } else {
      const card = autoPlayerCard(smart);
      state.handYou = state.handYou.filter((c) => c.id !== card.id);
      applyCard('you', card, null);
    }
  }
  if (state.phase === 'trickEnd') clearTrick();
}

function autoMatch(smart = true) {
  let guard = 0;
  while (state.phase !== 'matchEnd' && guard++ < 200) {
    if (state.phase === 'call') { state.call = 4; state.phase = 'play'; hideOverlay(); }
    else if (state.phase === 'play') autoTrick(smart);
    else if (state.phase === 'handEnd') {
      state.handNo++;
      hideOverlay();
      startHand(state.handNo % 2 === 0 ? 'gran' : 'you');
    } else break;
  }
}

// ---------- screenshot staging + self-test ----------
function stageShot(name) {
  if (name === 'title') {
    newMatch(7);
    state.phase = 'title';
    say('Sit down, dear!', 'A trick-taking duel for the biscuit jar.', 'happy');
    showTitle();
  } else if (name === 'play') {
    newMatch(Number(params.get('seed')) || 21);
    state.call = 4; state.phase = 'play'; hideOverlay();
    autoTrick(true); autoTrick(true); autoTrick(true);
    // Stop mid-trick: Grandma has led, your legal cards glow.
    if (!state.trick.lead) {
      state.leader = 'gran';
      const move = grandmaLead(state.handGran, state.trump.id, state.handGran.length);
      state.handGran = state.handGran.filter((c) => c.id !== move.card.id);
      applyCard('gran', move.card, move.line);
    }
    selectFirstLegal();
    render();
  } else if (name === 'win' || name === 'loss') {
    const wantWin = name === 'win';
    for (let seed = 1; seed < 400; seed++) {
      state.quiet = true;
      newMatch(seed);
      autoMatch(wantWin);
      state.quiet = false;
      if ((state.scoreYou > state.scoreGran) === wantWin && state.phase === 'matchEnd') break;
    }
    render();
    const won = state.tricks.filter((t) => t === 'you').length;
    const bonus = won === state.call ? 30 : Math.abs(won - state.call) === 1 ? 10 : 0;
    endMatch(won, bonus);
  }
}

function selftest() {
  const lines = [];
  let pass = true;
  for (let seed = 1; seed <= 24; seed++) {
    state.quiet = true;
    newMatch(seed * 13 + 5);
    autoMatch(seed % 2 === 0);
    state.quiet = false;
    const ok = state.phase === 'matchEnd'
      && state.handYou.length === 0 && state.handGran.length === 0
      && state.scoreYou + state.scoreGran === state.ledger
      && state.scoreYou !== state.scoreGran;
    pass = pass && ok;
    lines.push(`seed ${seed}: you ${state.scoreYou} gran ${state.scoreGran} ledger ${state.ledger} ${ok ? 'ok' : 'BAD'}`);
  }
  // Rules spot-checks through the pure helpers.
  const checks = [
    trickWinner({ suit: 'rose', rank: 14 }, { suit: 'leaf', rank: 8 }, 'leaf') === 'follow',
    trickWinner({ suit: 'rose', rank: 14 }, { suit: 'rose', rank: 13 }, 'leaf') === 'lead',
    trickWinner({ suit: 'rose', rank: 9 }, { suit: 'plum', rank: 7 }, 'leaf') === 'lead',
    legalCards([{ suit: 'plum', rank: 7, id: 'w' }, { suit: 'plum', rank: 9, id: 'x' }], 'rose').length === 1,
  ];
  pass = pass && checks.every(Boolean);
  lines.push(`rules checks: ${checks.map((c) => (c ? 'ok' : 'BAD')).join(' ')}`);
  const verdict = pass ? 'SELFTEST PASS' : 'SELFTEST FAIL';
  document.title = verdict;
  showPanel(`<h2>${verdict}</h2><div class="helpText">${lines.map((l) => `<div>${l}</div>`).join('')}</div>`);
  render();
  return verdict;
}

// ---------- input ----------
document.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  if (key === 'm') return setSoundLabel(toggleSound());
  if (key === 'h') return showHelp();
  if (key === 'r') { hideOverlay(); return newMatch((Math.random() * 1e9) | 0); }
  if (state.phase === 'call' && ['2', '3', '4', '5', '6'].includes(key)) return chooseCall(Number(key));
  if (state.phase !== 'play') {
    if (key === 'enter' || key === ' ') document.querySelector('.panel .bigBtn')?.click();
    return;
  }
  if (key === 'arrowleft' || key === 'arrowright') {
    const d = key === 'arrowleft' ? -1 : 1;
    state.selected = (state.selected + d + state.handYou.length) % Math.max(1, state.handYou.length);
    render();
  } else if (key === 'enter' || key === ' ') {
    e.preventDefault();
    playPlayerCard(state.handYou[state.selected]);
  }
});

function setSoundLabel(on) { $('soundBtn').textContent = `Sound: ${on ? 'on' : 'off'}`; }
$('helpBtn').addEventListener('click', showHelp);
$('soundBtn').addEventListener('click', () => setSoundLabel(toggleSound()));
$('restartBtn').addEventListener('click', () => { hideOverlay(); newMatch((Math.random() * 1e9) | 0); });

function fitStage() {
  const s = Math.min(innerWidth / 1280, innerHeight / 800);
  $('stage').style.transform = `scale(${s})`;
}
addEventListener('resize', fitStage);

// ---------- boot ----------
if (FAST) document.body.classList.add('fast');
$('kitchen').innerHTML = kitchenSvg();
$('jar').innerHTML = jarSvg();
fitStage();
setSoundLabel(soundOn());
if (params.has('selftest')) selftest();
else if (params.has('shot')) stageShot(params.get('shot'));
else { newMatch(Number(params.get('seed')) || 7); state.phase = 'title'; showTitle(); render(); }
