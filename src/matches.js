// A small hand-encoded set of iconic matches for the demo and tests.
// Only goals/cards/pens + rough era Elo are encoded — enough for deterministic scoring.
// Stats/xG are intentionally omitted for old matches rather than fabricated.
// Ratings are set as-of the match's era (2005 ≠ today), not current form.
//
// This is a development/demo fixture, NOT part of the published package (see the
// `files` field in package.json) — the display strings here are Russian on purpose,
// for the demo page. The library itself has no built-in match data.

export const TEAMS = {
  ARG: "Аргентина", FRA: "Франция", MIL: "Милан", LIV: "Ливерпуль", BAY: "Бавария",
  MUN: "Ман Юнайтед", BRA: "Бразилия", GER: "Германия", ESP: "Испания", NED: "Нидерланды",
  POR: "Португалия", MCI: "Ман Сити", QPR: "КПР", RMA: "Реал Мадрид", ATM: "Атлетико",
  BAR: "Барселона", PSG: "ПСЖ", CHE: "Челси",
};

export const MATCHES = [
  {
    id: "arg-fra-2022", short: "Аргентина — Франция", comp: "Финал ЧМ-2022 · Лусаил",
    home: "ARG", away: "FRA", hs: 3, as: 3, stage: "final",
    eloHome: 2080, eloAway: 2075, pens: [4, 2], penTxt: "серия пенальти 4:2 — Аргентина",
    goals: [
      { team: "ARG", scorer: "Messi", m: 23 }, { team: "ARG", scorer: "Di María", m: 36 },
      { team: "FRA", scorer: "Mbappé", m: 80 }, { team: "FRA", scorer: "Mbappé", m: 81 },
      { team: "ARG", scorer: "Messi", m: 108 }, { team: "FRA", scorer: "Mbappé", m: 118 },
    ], cards: [],
  },
  {
    id: "liv-mil-2005", short: "Милан — Ливерпуль", comp: "Финал ЛЧ-2005 · Стамбул",
    home: "MIL", away: "LIV", hs: 3, as: 3, stage: "final",
    eloHome: 2010, eloAway: 1985, pens: [2, 3], penTxt: "серия пенальти 3:2 — Ливерпуль",
    goals: [
      { team: "MIL", scorer: "Maldini", m: 1 }, { team: "MIL", scorer: "Crespo", m: 39 },
      { team: "MIL", scorer: "Crespo", m: 44 }, { team: "LIV", scorer: "Gerrard", m: 54 },
      { team: "LIV", scorer: "Šmicer", m: 56 }, { team: "LIV", scorer: "Alonso", m: 60 },
    ], cards: [],
  },
  {
    id: "che-liv-2009", short: "Челси — Ливерпуль", comp: "1/4 финала ЛЧ-2009 · Стэмфорд Бридж",
    firstLeg: "Первый матч: Челси 3:1 · по сумме 7:5",
    home: "CHE", away: "LIV", hs: 4, as: 4, stage: "qf", eloHome: 2000, eloAway: 1990,
    goals: [
      { team: "LIV", scorer: "Aurélio", m: 19 }, { team: "LIV", scorer: "Alonso", m: 28 },
      { team: "CHE", scorer: "Drogba", m: 51 }, { team: "CHE", scorer: "Alex", m: 57 },
      { team: "CHE", scorer: "Lampard", m: 76 }, { team: "LIV", scorer: "Lucas", m: 81 },
      { team: "LIV", scorer: "Kuyt", m: 83 }, { team: "CHE", scorer: "Lampard", m: 89 },
    ], cards: [],
  },
  {
    id: "por-esp-2018", short: "Португалия — Испания", comp: "Группа ЧМ-2018 · Сочи",
    home: "POR", away: "ESP", hs: 3, as: 3, stage: "group", eloHome: 1985, eloAway: 2050,
    goals: [
      { team: "POR", scorer: "Ronaldo", m: 4 }, { team: "ESP", scorer: "Costa", m: 24 },
      { team: "POR", scorer: "Ronaldo", m: 44 }, { team: "ESP", scorer: "Costa", m: 55 },
      { team: "ESP", scorer: "Nacho", m: 58 }, { team: "POR", scorer: "Ronaldo", m: 88 },
    ], cards: [],
  },
  {
    id: "mun-bay-1999", short: "Бавария — Ман Юнайтед", comp: "Финал ЛЧ-1999 · Камп Ноу",
    home: "BAY", away: "MUN", hs: 1, as: 2, stage: "final", eloHome: 1990, eloAway: 1985,
    goals: [
      { team: "BAY", scorer: "Basler", m: 6 },
      { team: "MUN", scorer: "Sheringham", m: 90, x: 1 }, { team: "MUN", scorer: "Solskjær", m: 90, x: 3 },
    ], cards: [],
  },
  {
    id: "mci-qpr-2012", short: "Ман Сити — КПР", comp: "АПЛ 2011/12 · последний тур",
    home: "MCI", away: "QPR", hs: 3, as: 2, stage: "group", eloHome: 1970, eloAway: 1720,
    goals: [
      { team: "MCI", scorer: "Zabaleta", m: 39 }, { team: "QPR", scorer: "Cissé", m: 48 },
      { team: "QPR", scorer: "Mackie", m: 66 }, { team: "MCI", scorer: "Džeko", m: 90, x: 2 },
      { team: "MCI", scorer: "Agüero", m: 90, x: 4 },
    ], cards: [{ card: "R", player: "Barton", m: 55 }],
  },
  {
    id: "rma-atm-2014", short: "Реал — Атлетико", comp: "Финал ЛЧ-2014 · Лиссабон · д.в.",
    home: "RMA", away: "ATM", hs: 4, as: 1, stage: "final", eloHome: 2010, eloAway: 1955,
    goals: [
      { team: "ATM", scorer: "Godín", m: 36 }, { team: "RMA", scorer: "Ramos", m: 90, x: 3 },
      { team: "RMA", scorer: "Bale", m: 110 }, { team: "RMA", scorer: "Marcelo", m: 118 },
      { team: "RMA", scorer: "Ronaldo", m: 120, x: 1 },
    ], cards: [],
  },
  {
    id: "bra-ger-2014", short: "Бразилия — Германия", comp: "1/2 финала ЧМ-2014 · Белу-Оризонти",
    home: "BRA", away: "GER", hs: 1, as: 7, stage: "sf", eloHome: 1975, eloAway: 2010,
    goals: [
      { team: "GER", scorer: "Müller", m: 11 }, { team: "GER", scorer: "Klose", m: 23 },
      { team: "GER", scorer: "Kroos", m: 24 }, { team: "GER", scorer: "Kroos", m: 26 },
      { team: "GER", scorer: "Khedira", m: 29 }, { team: "GER", scorer: "Schürrle", m: 69 },
      { team: "GER", scorer: "Schürrle", m: 79 }, { team: "BRA", scorer: "Oscar", m: 90 },
    ], cards: [],
  },
  {
    id: "bar-psg-2017", short: "Барселона — ПСЖ", comp: "1/8 финала ЛЧ-2017 · ответный матч",
    firstLeg: "Первый матч: ПСЖ 4:0 · по сумме 6:5",
    home: "BAR", away: "PSG", hs: 6, as: 1, stage: "r16", eloHome: 2000, eloAway: 1930,
    goals: [
      { team: "BAR", scorer: "Suárez", m: 3 }, { team: "BAR", scorer: "Kurzawa", m: 40, og: true },
      { team: "BAR", scorer: "Messi", m: 50 }, { team: "PSG", scorer: "Cavani", m: 62 },
      { team: "BAR", scorer: "Neymar", m: 88 }, { team: "BAR", scorer: "Neymar", m: 90, x: 1 },
      { team: "BAR", scorer: "Sergi Roberto", m: 90, x: 5 },
    ], cards: [],
  },
  {
    id: "esp-ned-2010", short: "Испания — Нидерланды", comp: "Финал ЧМ-2010 · Йоханнесбург · д.в.",
    home: "ESP", away: "NED", hs: 1, as: 0, stage: "final", eloHome: 2070, eloAway: 1985,
    goals: [{ team: "ESP", scorer: "Iniesta", m: 116 }],
    cards: [{ card: "YR", player: "Heitinga", m: 109 }],
  },
];
