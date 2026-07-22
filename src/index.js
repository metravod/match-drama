// match-drama — deterministic, spoiler-free scoring of a football match from its events.
//
// Two independent axes, both 0..10:
//   • drama — how hard the outcome resisted expectation (nerves, comebacks, upsets);
//   • show  — pure watchability / "worth a rewatch" (goals, individual brilliance, chances).
//
// Team strength (optional) is injected as Elo-like ratings, so the library is not tied
// to any tournament. With ratings, drama gains "underdog resistance" and show gets a
// predictability deflator + a class ceiling; without them those terms are simply skipped.
//
// Fully deterministic. Returns { score, tags, show: { score, tags } } or null if the
// match has not been played (no final score).

// Elo→goals model constants (only used when ratings are provided).
const ELO_PER_GOAL = 130; // rating gap worth ~1 goal of expected supremacy
const TOTAL_GOALS = 2.6;  // baseline combined expected goals

// Stake multiplier: the deeper in a knockout, the dearer every emotion.
const STAKES = { group: 1, r32: 1.05, r16: 1.1, qf: 1.12, sf: 1.2, final: 1.25, third: 1 };

// Event minute including stoppage time (45+2 -> 47.02, 90+3 -> 90.03).
const evMin = (e) => (e?.m == null ? 999 : +e.m + (e?.x ? +e.x / 100 : 0));

// Russian pluralization for count tags.
function plural(n, one, few, many) {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return few;
  return many;
}

// Tag catalogs — short human labels for *why* a score is what it is.
// English is the default; pass `locale: "ru"` for Russian. Add a locale by
// extending this object; unknown locales fall back to English.
const TAGS = {
  en: {
    shootout: "penalty shootout",
    comeback: (n) => `comeback from −${n}`,
    leadChanges: (n) => `${n} lead change${n === 1 ? "" : "s"}`,
    lateSwing: "decided late",
    reds: (n) => (n > 1 ? `${n} red cards` : "red card"),
    againstRun: "against the run of play",
    underdogHeld: "underdog held on",
    upset: "upset",
    rout: "rout",
    even: "even contest",
    four: "four goals",
    hatTrick: "hat-trick",
    endToEnd: "end-to-end",
    chances: "chances came",
    keeper: "goalkeeping heroics",
    classy: "elite quality",
    goalFest: "goal fest",
  },
  ru: {
    shootout: "серия пенальти",
    comeback: (n) => `камбэк с −${n}`,
    leadChanges: (n) => `${n} ${plural(n, "смена", "смены", "смен")} лидера`,
    lateSwing: "развязка в концовке",
    reds: (n) => (n > 1 ? `${n} удаления` : "удаление"),
    againstRun: "против хода игры",
    underdogHeld: "андердог выстоял",
    upset: "сенсация",
    rout: "разгром",
    even: "равная игра",
    four: "покер",
    hatTrick: "хет-трик",
    endToEnd: "игра на встречных курсах",
    chances: "моменты были",
    keeper: "вратарь тащил",
    classy: "класс мастеров",
    goalFest: "голевая феерия",
  },
};

// Poisson PMF and pre-match outcome probabilities from expected goals.
function poisPmf(k, lam) { let p = Math.exp(-lam); for (let i = 1; i <= k; i++) p *= lam / i; return p; }
function lambdasFrom(eloHome, eloAway) {
  const sup = (eloHome - eloAway) / ELO_PER_GOAL;
  return [Math.max(0.2, TOTAL_GOALS / 2 + sup / 2), Math.max(0.2, TOTAL_GOALS / 2 - sup / 2)];
}
function outcomeProbs(la, lb) {
  let pH = 0, pD = 0, pA = 0;
  for (let i = 0; i <= 10; i++) {
    const ph = poisPmf(i, la);
    for (let j = 0; j <= 10; j++) {
      const p = ph * poisPmf(j, lb);
      if (i > j) pH += p; else if (i < j) pA += p; else pD += p;
    }
  }
  return [pH, pD, pA];
}

// Reconstruct the running score from goals. Returns timeline signals, or null if the
// goal count does not match the final score (broken/incomplete data).
// flipOg toggles which side an own-goal is credited to.
function timeline(goals, home, away, hs, as, flipOg) {
  let h = 0, a = 0, prevLeader = 0, lastLeader = 0;
  let leadChanges = 0, equalizers = 0, lateSwing = 0, maxDefH = 0, maxDefA = 0;
  const sorted = goals.slice().sort((x, y) => evMin(x) - evMin(y));
  for (const g of sorted) {
    let t = g.team === home ? 1 : g.team === away ? -1 : 0;
    if (t === 0) return null;                 // goal not attributable to either side
    if (g.og && flipOg) t = -t;               // own goal counts for the opponent
    if (t === 1) h++; else a++;
    const diff = h - a;
    const leader = diff > 0 ? 1 : diff < 0 ? -1 : 0;
    const late = evMin(g) >= 80 && evMin(g) < 130;
    if (leader === 0 && prevLeader !== 0) equalizers++;                          // equalized
    if (leader !== 0 && lastLeader !== 0 && leader !== lastLeader) leadChanges++; // came from behind to lead
    if (late && leader !== prevLeader) lateSwing += evMin(g) >= 90 ? 1.5 : 1;    // late decisive swing
    if (leader !== 0) lastLeader = leader;
    prevLeader = leader;
    if (-diff > maxDefH) maxDefH = -diff;
    if (diff > maxDefA) maxDefA = diff;
  }
  if (h !== hs || a !== as) return null;
  const fl = hs > as ? 1 : hs < as ? -1 : 0;
  let comeback = 0;                            // deepest deficit that was clawed back
  if (fl >= 0) comeback = Math.max(comeback, maxDefH);
  if (fl <= 0) comeback = Math.max(comeback, maxDefA);
  return { leadChanges, equalizers, lateSwing, comeback };
}

/**
 * Score a match on the drama and show axes.
 *
 * @param {object}   m
 * @param {string}   m.home    home team id (used to attribute goals)
 * @param {string}   m.away    away team id
 * @param {number}   m.hs      home final score
 * @param {number}   m.as      away final score
 * @param {Array}    [m.goals] [{ team, scorer, m, x, og }]  m=minute, x=stoppage, og=own goal
 * @param {Array}    [m.cards] [{ card: "R" | "YR" | ... }]
 * @param {Array}    [m.pens]  penalty shootout as a 2-length array (any contents) if it happened
 * @param {Array}    [m.xg]    [homeXg, awayXg]
 * @param {object}   [m.stats] { sot: [h,a], saves: [h,a], ... } shots on target / saves
 * @param {string}   [m.stage] group | r32 | r16 | qf | sf | final | third
 * @param {number}   [m.eloHome] home rating (enables upset/predictability/class terms)
 * @param {number}   [m.eloAway] away rating
 * @param {string}   [m.locale]  tag language: "en" (default) | "ru"
 * @returns {{score:number, tags:string[], show:{score:number, tags:string[]}} | null}
 */
export function matchDrama({
  home, away, goals = [], cards = [], pens = null, xg = null, stats = null,
  hs, as, stage = "group", eloHome = null, eloAway = null, locale = "en",
} = {}) {
  if (hs == null || as == null || hs === "" || as === "") return null;
  hs = +hs; as = +as;
  if (Number.isNaN(hs) || Number.isNaN(as)) return null;

  const T = TAGS[locale] || TAGS.en;
  const total = hs + as;
  const margin = Math.abs(hs - as);
  const tags = [];        // drama axis
  const showTags = [];    // show axis
  const pair = (k) => (stats && Array.isArray(stats[k]) ? [+stats[k][0] || 0, +stats[k][1] || 0] : null);

  // --- pre-match expectation from ratings (optional) ---
  // over ∈ [0..1]: 0 for even sides, ~1 for a clear favorite. surprise — how much the
  // actual outcome resisted expectation (feeds drama).
  let favWinProb = 0, over = 0, surprise = 0, favWon = false, eloMin = null;
  if (eloHome != null && eloAway != null) {
    const eh = +eloHome, ea = +eloAway;
    eloMin = Math.min(eh, ea);
    const [la, lb] = lambdasFrom(eh, ea);
    const [pH, pD, pA] = outcomeProbs(la, lb);
    void pD;
    const favIsHome = eh >= ea;
    favWinProb = favIsHome ? pH : pA;
    over = Math.max(0, Math.min(1, (favWinProb - 0.45) / 0.55));
    favWon = (hs > as && favIsHome) || (as > hs && !favIsHome);
    const underdogWon = (hs > as && !favIsHome) || (as > hs && favIsHome);
    if (margin === 0) surprise = over;                  // draw against expectation
    else if (underdogWon) surprise = 0.5 + over * 0.5;  // an upset always registers
    // favorite won — expected, no resistance
  }

  // ============================ DRAMA ============================
  let s = 0;
  // goal volume — light contribution (comebacks/closeness capture the rest)
  s += Math.min(total, 7) * 0.3;
  // closeness of the finish
  if (margin === 0) s += 1.4;
  else if (margin === 1) s += 1.0;
  else if (margin === 2) s += 0.3;

  // penalty shootout (knockouts only) — peak tension
  if (Array.isArray(pens) && pens.length === 2) { s += 2.5; tags.push(T.shootout); }

  // timeline signals: try own-goal "as given" first, then flipped
  const tl = timeline(goals, home, away, hs, as, false) || timeline(goals, home, away, hs, as, true);
  if (tl) {
    if (tl.comeback >= 2) { s += tl.comeback * 1.0; tags.push(T.comeback(tl.comeback)); }
    if (tl.leadChanges) { s += tl.leadChanges * 1.3; tags.push(T.leadChanges(tl.leadChanges)); }
    if (tl.lateSwing) { s += tl.lateSwing * 1.0; tags.push(T.lateSwing); }
    if (tl.equalizers) s += tl.equalizers * 0.8;
  }

  // dismissals — rising nerves
  const reds = cards.filter((c) => c.card === "R" || c.card === "YR").length;
  if (reds) { s += Math.min(reds, 2) * 0.6; tags.push(T.reds(reds)); }

  // xG modifier: result went against the run of play
  if (Array.isArray(xg) && xg.length === 2) {
    const xh = +xg[0], xa = +xg[1];
    if (!Number.isNaN(xh) && !Number.isNaN(xa)) {
      const fl = hs > as ? 1 : hs < as ? -1 : 0;
      const xl = xh > xa ? 1 : xh < xa ? -1 : 0;
      if (fl !== 0 && xl !== 0 && fl !== xl) { s += 0.6; tags.push(T.againstRun); }
    }
  }

  // underdog resistance from ratings
  if (surprise > 0) {
    s += surprise * 2.0;
    if (over >= 0.5) tags.push(margin === 0 ? T.underdogHeld : T.upset);
  }

  // fallback drama tags if nothing vivid fired
  if (tags.length === 0) {
    if (margin >= 4) tags.push(T.rout);
    else if (margin === 0 && total >= 2) tags.push(T.even);
  }

  s *= STAKES[stage] || 1;
  const score = Math.max(0, Math.min(10, Math.round(s * 10) / 10));

  // ============================ SHOW ============================
  // goals — the core of watchability
  const goalsTerm = Math.min(total, 7) * 0.85;

  // one player's benefit night (brace / hat-trick / four) — what the scoreline hides
  const byScorer = {};
  for (const g of goals) { if (g?.og) continue; const k = g?.scorer || "?"; byScorer[k] = (byScorer[k] || 0) + 1; }
  const topScorer = Object.values(byScorer).reduce((mx, n) => Math.max(mx, n), 0);
  let brilliance = 0;
  if (topScorer >= 4) { brilliance = 3.2; showTags.push(T.four); }
  else if (topScorer === 3) { brilliance = 2.2; showTags.push(T.hatTrick); }
  else if (topScorer === 2) { brilliance = 0.5; }   // brace — light, no tag (not an achievement)

  // sharpness: shots on target (especially both ways) and goalkeeping heroics
  let chances = 0;
  const sot = pair("sot");
  const saves = pair("saves");
  const sotTot = sot ? sot[0] + sot[1] : 0;
  if (sotTot > 6) chances += Math.min(sotTot - 6, 6) * 0.22;            // density (up to ~+1.3)
  if (sot && sot[0] >= 4 && sot[1] >= 4) { chances += 0.7; showTags.push(T.endToEnd); }
  if (total <= 1 && sotTot >= 9) { chances += 0.6; showTags.push(T.chances); }
  let keeper = 0;
  if (saves && Math.max(saves[0], saves[1]) >= 7) { keeper = 0.7; showTags.push(T.keeper); }

  // show base is damped by a predictability deflator; brilliance and class are not
  let sv = goalsTerm + chances + keeper;
  if (favWon && favWinProb > 0.5) {
    const d = Math.min(1, (favWinProb - 0.5) / 0.5) * 0.30;            // an obvious script
    sv *= 1 - d;
  }
  sv += brilliance;
  if (eloMin != null) {
    const cls = Math.max(0, Math.min(1, (eloMin - 1800) / 280)) * 0.8; // class ceiling of the opponents
    if (cls > 0) { sv += cls; if (cls >= 0.5) showTags.push(T.classy); }
  }

  if (showTags.length === 0 && total >= 5) showTags.push(T.goalFest);

  sv *= STAKES[stage] || 1;
  const showScore = Math.max(0, Math.min(10, Math.round(sv * 10) / 10));

  return { score, tags: tags.slice(0, 3), show: { score: showScore, tags: showTags.slice(0, 3) } };
}

export default matchDrama;
