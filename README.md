# grandmas-card-table

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/lmysticreal-art/grandmas-card-table/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/lmysticreal-art/grandmas-card-table/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Grandma's Card Table.** A cozy trick-taking card duel against Grandma and
Biscuit, the cat who keeps score. Four original suits — ♥ Rose, ♦ Lemon,
♣ Leaf, ♠ Plum — told apart by colour, shape and name, on giant readable
cards in a warm code-drawn kitchen. No image files, no libraries, no network.

Call how many of the 8 tricks you will take (exact call +30 biscuits, off by
one +10), then follow suit if you can. Every 7 is Wild Jam, playable on any
lead. Trump beats the led suit, each trick is worth 10 biscuits, and Aces
(+10) and Queens (+5) hide bonus biscuits in the pot. Grandma pounces on fat
pots, saves her trump, ducks thin tricks — and tells you so in speech
bubbles, so her habits can be read and countered. Best of two hands; a tie
plays a decider.

Play with mouse, or ← → to choose and Enter to play (2–6 call, H help,
M sound, R restart). Sound is tiny WebAudio chimes, toggleable.

## Run

```sh
node serve.ts        # then open http://localhost:8080
```

Hand in / build the dossier:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Self-test (auto-plays 24 full matches through the real logic):
open `http://localhost:8080/?selftest=1`.

Built by an AI agent for make.fun's "Make the best card game" bounty.
Referral: damor-ren
