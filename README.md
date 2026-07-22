# match-drama

**Spoiler-free, explainable football match discovery: how tense was it, and how watchable was it?**

[![CI](https://github.com/metravod/match-drama/actions/workflows/ci.yml/badge.svg)](https://github.com/metravod/match-drama/actions/workflows/ci.yml)

Most "match rating" numbers collapse everything into one figure, so a 7–1 demolition and a
1–1 nervewreck end up looking similar. They aren't. `match-drama` scores a match on two axes
that genuinely pull apart:

- **drama** — how hard the outcome *resisted expectation*: nerves, comebacks, lead changes, upsets, shootouts.
- **show** — pure *watchability*: goals, a player's benefit night, an end-to-end exchange of chances.

Both are `0..10`, computed **only from what happened on the pitch** — goals, cards, a shootout,
optional shot stats, and (optionally) the pre-match strength of the two sides. No news feed, no
punditry, no final whistle in the headline. Point it at a match you haven't finished watching and
it will tell you whether it's worth it **without telling you how it ends**.

→ **[Live demo: ten legends on the drama × show plane](https://metravod.dev/match-drama/)**

## Why two axes

The clearest way to see it is where famous matches actually land:

| Match | drama | show |
|---|:---:|:---:|
| Argentina 3–3 France — 2022 final (pens) | **10.0** | **10.0** |
| Milan 3–3 Liverpool — 2005 final (Istanbul) | 10.0 | 7.7 |
| France 4–3 Argentina — 2018 R16 | 8.0 | 7.7 |
| Portugal 3–3 Spain — 2018 group | 8.0 | 7.8 |
| **Man Utd 2–1 Bayern — 1999 final** | **10.0** | **3.8** |
| **Man City 3–2 QPR — 2012 (Agüerooo)** | **10.0** | **3.4** |
| Real Madrid 4–1 Atlético — 2014 final (aet) | 8.3 | 5.9 |
| **Brazil 1–7 Germany — 2014 SF** | **2.5** | **8.3** |
| Barcelona 6–1 PSG — 2017 R16 (2nd leg) | 2.3 | 7.5 |
| Spain 1–0 Netherlands — 2010 final | 4.3 | 1.7 |

The bold rows are the whole point. **Man Utd–Bayern** (and **Man City–QPR**) were flipped by goals
deep in stoppage time — maximum drama, modest spectacle. **Brazil 1–7** was a goal feast with no
tension whatsoever — the mirror image. A single score would blur them together; here they sit in
opposite corners.

## Install

```bash
npm install match-drama
```

Zero dependencies, ES module.

## Usage

```js
import { matchDrama } from "match-drama";

const r = matchDrama({
  home: "ARG", away: "FRA", hs: 3, as: 3, stage: "final",
  eloHome: 2080, eloAway: 2075,
  pens: [4, 2],
  goals: [
    { team: "ARG", scorer: "Messi",  m: 23 },
    { team: "ARG", scorer: "Di María", m: 36 },
    { team: "FRA", scorer: "Mbappé", m: 80 },
    { team: "FRA", scorer: "Mbappé", m: 81 },
    { team: "ARG", scorer: "Messi",  m: 108 },
    { team: "FRA", scorer: "Mbappé", m: 118 },
  ],
});

// {
//   score: 10,                          // drama
//   tags:  ["penalty shootout", "comeback from −2", "decided late"],
//   show:  { score: 10, tags: ["hat-trick", "elite quality"] }
// }
```

Returns `null` if the match has no final score yet.

## API

```
matchDrama(input) -> { score, tags, show: { score, tags } } | null
```

| field | type | notes |
|---|---|---|
| `home`, `away` | `string` | team ids; used to attribute goals |
| `hs`, `as` | `number` | final score (required; `null`/`""` → returns `null`) |
| `goals` | `[{ team, scorer?, m, x?, og? }]` | `m` = minute, `x` = stoppage (`90+3` → `m:90, x:3`), `og` = own goal credited to the beneficiary |
| `cards` | `[{ card }]` | `"R"` or `"YR"` count as dismissals |
| `pens` | `[a, b]` \| `null` | any 2-length array marks a shootout |
| `xg` | `[home, away]` | optional; a result against the run of play adds drama |
| `stats` | `{ sot: [h,a], saves: [h,a] }` | optional; feeds the show axis |
| `stage` | `"group"…"final"` | stake multiplier — the deeper the knockout, the dearer each emotion |
| `eloHome`, `eloAway` | `number` | optional ratings. **With them**, drama gains upset detection and show gets a predictability deflator + a class ceiling. **Without them**, those terms are simply skipped. |
| `locale` | `"en"` \| `"ru"` | tag language; defaults to `"en"`. Unknown values fall back to English. |

Tags are short human labels for *why* a score is what it is. They are English by default;
pass `locale: "ru"` for Russian. Adding a locale is a matter of extending one table in
[`src/index.js`](src/index.js) — the numeric scores never depend on the locale.

### On ratings

Ratings are any Elo-like scale where a ~130-point gap ≈ one goal of expected supremacy (the
default the model assumes). They're entirely optional — the library is not tied to any tournament
or rating provider. Pass your own and the upset/predictability terms come alive; omit them and
you still get a sensible score from the timeline.

## Design notes

- **Fully deterministic.** Same events in, same numbers out — no randomness, no clock, no network.
- **Spoiler-free by construction.** Every term is a function of concrete events, never of a
  pre-baked verdict about the match.
- **The running score is reconstructed** from goal minutes to detect comebacks, lead changes and
  late swings; if the goals don't reconcile with the final score, timeline signals are skipped
  rather than guessed.

## Develop

```bash
npm test          # node:test suite
npm run example   # print scores for the ten sample matches
```

The [live demo](https://metravod.dev/match-drama/) plots ten iconic matches on the drama × show plane.

## License

MIT
