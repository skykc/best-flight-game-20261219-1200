# SENJA RUNWAY — kurir pos udara Nusantara: 12 sortie, 4 pesawat, 24 refit, 3 front cuaca

[![make.fun competition](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/skykc/best-flight-game-20261219-1200/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/skykc/best-flight-game-20261219-1200/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)

Entry for the make.fun bounty [Make the best flight game](https://make.fun/bounty/best-flight-game-20261219-1200).

You are a mail pilot flying sacks of letters between grass strips across
the archipelago at sunset. Every sortie is a chain of priced decisions:
cross the weather front for the on-time mail bonus, or divert to the
reserve strip and lose the window. The DECISION panel always shows both
options with their fuel, time, damage risk and score consequences.

- **12 named sorties** over terraced sawah, a smoking volcano, coast,
  river, lake, rainforest and mountain passes.
- **4 aircraft** with different speed, fuel, cargo and rough-strip
  manners, unlocked up the career ladder.
- **24 garage refits** in four families that move the numbers the
  decision panel prices.
- **3 weather fronts** — tropical rain, mountain wind with downdraught,
  dawn fog — each with a closing clock.
- Seven lit instruments, speed/altitude/heading tapes, guidance rings,
  crosswind landings, go-around discipline, per-surface damage, a fuel
  planner, flight recorder and a season ledger.

## Play

Serve `game/` with any static server, or:

```sh
node serve.ts
# open http://localhost:8080
```

Controls: WASD / arrow keys for the stick, Shift/Ctrl throttle,
**1 / 2** choose the priced decision, **F** flaps, **G** gear,
**Space** pass the guidance ring, **Tab** garage/codex, **L** season
ledger, **P** pause, **M** sound. Mouse drag also works as a stick,
and the decision panels are clickable.

## Hand in

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

copies `game/` and `screenshots/` to the output directory and writes
`dossier.json` with the vendored make.fun library.
