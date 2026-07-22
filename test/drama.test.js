import { test } from "node:test";
import assert from "node:assert/strict";
import { matchDrama } from "../src/index.js";
import { MATCHES } from "../src/matches.js";

const byId = Object.fromEntries(MATCHES.map((m) => [m.id, matchDrama(m)]));

test("returns null for an unplayed match", () => {
  assert.equal(matchDrama({ home: "A", away: "B" }), null);
  assert.equal(matchDrama({ home: "A", away: "B", hs: "", as: "" }), null);
  assert.equal(matchDrama({ home: "A", away: "B", hs: 1, as: "x" }), null);
});

test("both scores stay within 0..10", () => {
  for (const m of MATCHES) {
    const r = matchDrama(m);
    assert.ok(r.score >= 0 && r.score <= 10, `${m.id} drama in range`);
    assert.ok(r.show.score >= 0 && r.show.score <= 10, `${m.id} show in range`);
  }
});

test("is deterministic — same input, same output", () => {
  for (const m of MATCHES) {
    assert.deepEqual(matchDrama(m), matchDrama(m), m.id);
  }
});

test("the two axes are independent: a blowout can out-show a thriller it under-dramas", () => {
  // Germany 7-1 Brazil: high show, low drama.
  // Man Utd 2-1 Bayern (late double in a final): low show, high drama.
  const blowout = byId["bra-ger-2014"];
  const thriller = byId["mun-bay-1999"];
  assert.ok(blowout.show.score > thriller.show.score, "blowout is the bigger show");
  assert.ok(thriller.score > blowout.score, "thriller is the bigger drama");
});

test("a hat-trick in a six-goal thriller shows on both axes", () => {
  const r = byId["por-esp-2018"]; // Ronaldo hat-trick, 3-3, late equalizer
  assert.ok(r.show.tags.includes("hat-trick"));
  assert.ok(r.score >= 7, "a 3-3 with late swings is high drama");
});

test("a red card lifts drama and is tagged", () => {
  const r = byId["mci-qpr-2012"]; // Barton sent off, last-gasp comeback
  assert.ok(r.tags.includes("red card"));
});

test("a penalty shootout raises drama and is tagged", () => {
  const base = { home: "A", away: "B", hs: 1, as: 1, stage: "final", goals: [{ team: "A", m: 20 }, { team: "B", m: 70 }] };
  const withPens = matchDrama({ ...base, pens: [4, 3] });
  const without = matchDrama(base);
  assert.ok(withPens.score > without.score);
  assert.ok(withPens.tags.includes("penalty shootout"));
});

test("locale: 'ru' switches tags to Russian; default stays English", () => {
  const base = {
    home: "A", away: "B", hs: 1, as: 1, stage: "final",
    pens: [4, 3], goals: [{ team: "A", m: 20 }, { team: "B", m: 70 }],
  };
  assert.ok(matchDrama(base).tags.includes("penalty shootout"));
  assert.ok(matchDrama({ ...base, locale: "ru" }).tags.includes("серия пенальти"));
  // an unknown locale falls back to English rather than throwing
  assert.ok(matchDrama({ ...base, locale: "xx" }).tags.includes("penalty shootout"));
});

test("a clawed-back deficit registers as a comeback", () => {
  const r = matchDrama({
    home: "A", away: "B", hs: 3, as: 3, stage: "final",
    goals: [
      { team: "B", m: 10 }, { team: "B", m: 20 }, { team: "B", m: 30 }, // 0-3
      { team: "A", m: 55 }, { team: "A", m: 60 }, { team: "A", m: 65 }, // 3-3
    ],
  });
  assert.ok(r.tags.some((t) => t.startsWith("comeback")), "has a comeback tag");
});

test("an own goal is credited to the beneficiary, not the scorer's side", () => {
  // A wins 1-0 on B's own goal; the running score must reconcile (no null timeline).
  const r = matchDrama({ home: "A", away: "B", hs: 1, as: 0, goals: [{ team: "A", scorer: "own", m: 30, og: true }] });
  assert.ok(r && r.score >= 0);
});

test("ratings enable the upset term; without ratings drama is lower", () => {
  const upset = { home: "MINNOW", away: "GIANT", hs: 1, as: 0, stage: "r16", eloHome: 1650, eloAway: 2080, goals: [{ team: "MINNOW", m: 70 }] };
  const withElo = matchDrama(upset);
  const noElo = matchDrama({ ...upset, eloHome: null, eloAway: null });
  assert.ok(withElo.score > noElo.score, "the upset is dramatised only with ratings");
  assert.ok(withElo.tags.includes("upset"));
});

test("a hat-trick shows up on the show axis", () => {
  const r = matchDrama({
    home: "A", away: "B", hs: 3, as: 0,
    goals: [{ team: "A", scorer: "star", m: 10 }, { team: "A", scorer: "star", m: 40 }, { team: "A", scorer: "star", m: 75 }],
  });
  assert.ok(r.show.tags.includes("hat-trick"));
});

test("no more than three tags per axis", () => {
  for (const m of MATCHES) {
    const r = matchDrama(m);
    assert.ok(r.tags.length <= 3 && r.show.tags.length <= 3, m.id);
  }
});
