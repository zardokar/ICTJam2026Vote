/* GAME ICTJam_Vote — voting closed (Koh 16:27): the page opens on the results, one award at a time, live from the
   sheet tab "result",
   frozen at 16:32 and kept in SNAPSHOT (Koh 16:32: the page does not need the sheet any more). This file: the switch, the poll period and the ranking (LOGICAL). */
window.ZG = window.ZG || {};
(function (ZG) {
  "use strict";
  /* ---- TYPES ---- */
  const ResultRow = { id: "str", title: "str", n: "int", votes: "int", rank: "int", top: "bool" };
  const ResultSnap = { ballots: "int", at: "str", counts: "map<map<int>>" };
  const VoteResults = { __module: "voteResults", CLOSED: "bool", POLL_MS: "int", SNAPSHOT: "ResultSnap", FIRST_VIEW: "int", rows: "fn(map<int>, str):ResultRow[]",
    step: "fn(Ballot, int):bool", canStep: "fn(Ballot, int):bool",
    cheer: "fn(Ballot, num, num):void" };

  /* ---- SETTINGS ---- */
  const CLOSED = true;
  const POLL_MS = 15000;
  const FIRST_VIEW = -5;           // -5..-2 = the four reveals (vote_reveal_ui.js), the page opens on the first
  const CHEER_N = 24;              // sparkles when a winner card lands (burst from its top edge)
  // frozen from the sheet tab "result" at 2026-11-29 16:32 (Koh 16:32 "duplicate ตอนนี้เลย"), 75 ballots
  const SNAPSHOT = { ballots: 75, at: "16:32", counts: {"a1": {"G1": 46, "G2": 2, "G3": 12, "G4": 2, "G5": 0, "G6": 0, "G7": 1, "G8": 1, "G9": 1, "G10": 1, "G11": 0, "G12": 4, "G13": 3, "G14": 1, "G15": 0, "G16": 1, "G17": 0, "G18": 0, "G19": 0}, "a2": {"G1": 0, "G2": 3, "G3": 6, "G4": 7, "G5": 5, "G6": 0, "G7": 35, "G8": 0, "G9": 5, "G10": 1, "G11": 0, "G12": 6, "G13": 1, "G14": 1, "G15": 3, "G16": 0, "G17": 2, "G18": 0, "G19": 0}, "a3": {"G1": 5, "G2": 4, "G3": 10, "G4": 3, "G5": 0, "G6": 0, "G7": 7, "G8": 1, "G9": 12, "G10": 0, "G11": 0, "G12": 8, "G13": 15, "G14": 1, "G15": 3, "G16": 1, "G17": 5, "G18": 0, "G19": 0}, "a4": {"A1": 2, "A2": 28, "A3": 33, "A4": 7, "A5": 5}} };

  /* ---- LOGICAL ---- */
  // every entry of one award kind, most votes first (title breaks a tie); ranks run 1, 2, 3 … with no repeat
  // (Koh 16:41: a repeated 5 reads as a mistake); 0 votes = no rank; top = the most votes (a tie there keeps both)
  function rows(counts, kind) {
    const out = ZG.voteData.ENTRIES.filter(function (e) {
      return e.kind === kind;
    }).map(function (e) {
      const c = counts ? counts[e.id] : undefined;
      const v = typeof c === "number" ? c : 0;
      return { id: e.id, title: e.title, n: e.n, votes: v, rank: 0, top: false };
    });
    out.sort(function (a, b) {
      return b.votes - a.votes || (a.title < b.title ? -1 : a.title > b.title ? 1 : 0);
    });
    out.forEach(function (r, i) {
      r.rank = r.votes > 0 ? i + 1 : 0;
      r.top = r.votes > 0 && r.votes === out[0].votes;
    });
    return out;
  }
  // award -5..-2 = one award revealed under a curtain, -1 = the four winners, 0..3 = one award ranked in full,
  // 4 = every entry of the jam with its team (Koh 16:34: "แนะนำของทุกคนด้วย")
  function canStep(s, d) {
    const i = s.award + d;
    return i >= FIRST_VIEW && i <= ZG.voteData.AWARDS.length;
  }
  function step(s, d) {
    if (!canStep(s, d)) {
      return false;
    }
    s.award += d;
    s.dirty = true;
    return true;
  }

  function cheer(s, x, y) {
    s.bursts.push({ x: x, y: y, n: CHEER_N });
  }

  ZG.voteResults = { CLOSED, POLL_MS, SNAPSHOT, FIRST_VIEW, rows, step, canStep, cheer };
})(window.ZG);
