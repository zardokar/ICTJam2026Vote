/* GAME ICTJam_Vote — the ballot as data: screens, the 4 picks, keyboard focus, sparkle bursts (LOGICAL, portable).
   The page (vote_ui.js) only reads this state and calls these functions; it never keeps a second copy of a pick. */
window.ZG = window.ZG || {};
(function (ZG) {
  "use strict";
  /* ---- TYPES ---- */
  const Spark = { x: "num", y: "num", vx: "num", vy: "num", life: "num", max: "num", size: "num", rot: "num",
    spin: "num", tint: "int" };
  const Burst = { x: "num", y: "num", n: "int" };
  const Ballot = { t: "num", screen: "int", award: "int", picks: "str[]", focus: "int", cols: "int", sid: "str",
    email: "str", typing: "bool", busy: "bool", sent: "bool", dirty: "bool", sparks: "Spark[]", bursts: "Burst[]",
    heldX: "int", heldY: "int", fx: "num", fy: "num", vw: "num", vh: "num", picksMade: "int" };
  const Vote = { __module: "vote", create: "fn():Ballot", list: "fn(Ballot):Entry[]", sidOk: "fn(str):bool",
    allPicked: "fn(Ballot):bool", canNext: "fn(Ballot):bool", next: "fn(Ballot):bool", back: "fn(Ballot):bool",
    pick: "fn(Ballot, str, num, num):void", goAward: "fn(Ballot, int):void", goSign: "fn(Ballot):void", signOut: "fn(Ballot):void", alreadySent: "fn(Ballot):void", signedIn: "fn(Ballot, str):void",
    sentOk: "fn(Ballot):void", keys: "fn(Ballot, IntentPlat?):bool" };

  /* ---- SETTINGS ---- */
  const SCR_SIGN = 0;
  const SCR_ID = 1;
  const SCR_AWARD = 2;
  const SCR_REVIEW = 3;
  const SCR_DONE = 4;
  const SCR_RESULTS = 5;          // voting closed (Koh 16:27): the page opens on the results
  const SID_MIN = 6;               // the shortest id in the sheet is 6 digits (Animation group 1), the longest 9
  const SID_MAX = 10;
  const BURST_N = 12;              // sparkles per pick (poster's orange / yellow stars)
  const AXIS = 0.5;

  /* ---- LOGICAL ---- */
  function create() {
    return { t: 0.0, screen: ZG.voteResults.CLOSED ? SCR_RESULTS : SCR_SIGN,
      award: ZG.voteResults.CLOSED ? ZG.voteResults.FIRST_VIEW : 0, picks: ["", "", "", ""], focus: 0, cols: 5, sid: "", email: "",
      typing: false, busy: false, sent: false, dirty: true, sparks: [], bursts: [], heldX: 0, heldY: 0, fx: 0.0,
      fy: 0.0, vw: 1280.0, vh: 720.0, picksMade: 0 };
  }
  function list(s) {
    const kind = ZG.voteData.AWARDS[s.award].kind;
    return ZG.voteData.ENTRIES.filter(function (e) {
      return e.kind === kind;
    });
  }
  function sidOk(sid) {
    if (sid.length < SID_MIN || sid.length > SID_MAX) {
      return false;
    }
    for (let i = 0; i < sid.length; i++) {
      const c = sid.charCodeAt(i);
      if (c < 48 || c > 57) {
        return false;
      }
    }
    return true;
  }
  function allPicked(s) {
    return s.picks.every(function (p) {
      return p !== "";
    });
  }
  function focusOf(s) {
    const l = list(s);
    for (let i = 0; i < l.length; i++) {
      if (l[i].id === s.picks[s.award]) {
        return i;
      }
    }
    return 0;
  }
  function go(s, screen, award) {
    s.screen = screen;
    s.award = award;
    s.focus = screen === SCR_AWARD ? focusOf(s) : 0;
    s.heldX = 0;
    s.heldY = 0;
    s.dirty = true;
  }
  function canNext(s) {
    if (s.busy) {
      return false;
    }
    if (s.screen === SCR_ID) {
      return sidOk(s.sid);
    }
    if (s.screen === SCR_AWARD) {
      return s.picks[s.award] !== "";
    }
    return s.screen === SCR_REVIEW && allPicked(s) && sidOk(s.sid);
  }
  // ID -> award 1 -> … -> award 4 -> review; the send itself is the page's job (vote_net.js)
  function next(s) {
    if (!canNext(s) || s.screen === SCR_REVIEW) {
      return false;
    }
    if (s.screen === SCR_ID) {
      go(s, SCR_AWARD, 0);
    } else if (s.award < ZG.voteData.AWARDS.length - 1) {
      go(s, SCR_AWARD, s.award + 1);
    } else {
      go(s, SCR_REVIEW, 0);
    }
    return true;
  }
  function back(s) {
    if (s.busy || s.screen === SCR_SIGN || s.screen === SCR_DONE || s.screen === SCR_RESULTS) {
      return false;
    }
    if (s.screen === SCR_ID) {
      go(s, SCR_SIGN, 0);
    } else if (s.screen === SCR_AWARD && s.award === 0) {
      go(s, SCR_ID, 0);
    } else if (s.screen === SCR_AWARD) {
      go(s, SCR_AWARD, s.award - 1);
    } else {
      go(s, SCR_AWARD, ZG.voteData.AWARDS.length - 1);
    }
    return true;
  }
  function goAward(s, i) {
    if (s.screen === SCR_RESULTS) {
      s.award = i;
      s.dirty = true;
    } else if (!s.busy && !s.sent) {
      go(s, SCR_AWARD, i);
    }
  }
  function pick(s, id, x, y) {
    const l = list(s);
    for (let i = 0; i < l.length; i++) {
      if (l[i].id === id && !s.busy && !s.sent) {
        s.picks[s.award] = id;
        s.focus = i;
        s.picksMade += 1;
        s.sent = false;
        s.bursts.push({ x: x, y: y, n: BURST_N });
        s.dirty = true;
      }
    }
  }
  function goSign(s) {
    if (!s.busy) {
      go(s, SCR_SIGN, 0);
    }
  }
  function signedIn(s, email) {
    s.email = email;
    go(s, allPicked(s) && sidOk(s.sid) ? SCR_REVIEW : SCR_ID, 0);
  }
  // a shared lab PC: the next student must not see the last ballot
  function signOut(s) {
    s.email = "";
    s.sid = "";
    s.picks = ["", "", "", ""];
    s.sent = false;
    s.busy = false;
    go(s, SCR_SIGN, 0);
  }
  // Koh 13:40: a ballot once sent is final (one Gmail, one send); signing in again shows the done screen
  function alreadySent(s) {
    s.sent = true;
    s.busy = false;
    go(s, SCR_DONE, 0);
  }
  function sentOk(s) {
    s.busy = false;
    s.sent = true;
    go(s, SCR_DONE, 0);
    s.bursts.push({ x: s.vw / 2, y: s.vh / 2, n: BURST_N * 2 });
  }
  function edge(v) {
    return v > AXIS ? 1 : v < -AXIS ? -1 : 0;
  }
  // arrows / A D W S move the focus one card (W S one row), Space picks it; returns true when a pick was made
  function keys(s, it) {
    if (!it || s.typing || s.screen !== SCR_AWARD) {
      return false;
    }
    const n = list(s).length;
    const dx = edge(it.moveX);
    const dy = edge(it.moveY);
    const d = (dx !== 0 && dx !== s.heldX ? dx : 0) + (dy !== 0 && dy !== s.heldY ? dy * s.cols : 0);
    s.heldX = dx;
    s.heldY = dy;
    if (d !== 0) {
      s.focus = Math.max(0, Math.min(n - 1, s.focus + d));
      s.dirty = true;
    }
    if (it.jumpBuffered) {
      pick(s, list(s)[s.focus].id, s.fx, s.fy);
      return true;
    }
    return false;
  }
  ZG.vote = { SCR_SIGN, SCR_ID, SCR_AWARD, SCR_REVIEW, SCR_DONE, SCR_RESULTS, create, list, sidOk, allPicked, canNext, next,
    back, pick, goAward, goSign, signOut, alreadySent, signedIn, sentOk, keys };
})(window.ZG);
