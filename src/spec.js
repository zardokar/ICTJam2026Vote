// spec.js — DESIGN assertions for the vote page: the ballot rules of the old form (4 awards, 1 pick each),
// the id rule, the order of screens, the keyboard and the sparkle burst. Driven through the ballot functions.
window.__spec = async function (world) {
  const out = [];
  const V = ZG.vote;
  world.state = ZG.game.init(world.ctx);
  const s = world.state;
  const R = ZG.voteResults;
  out.push(["voting closed: the page opens on the reveal of award 1", s.screen === V.SCR_RESULTS &&
    s.award === R.FIRST_VIEW && R.FIRST_VIEW === -5]);
  let steps = 0;
  while (R.step(s, 1)) {
    steps += 1;
  }
  out.push(["results: back is dim on the first reveal; next walks 4 reveals, winners, 4 rankings, everyone",
    !R.canStep({ award: R.FIRST_VIEW }, -1) && steps === 9 && s.award === 4]);
  const sn = R.SNAPSHOT;
  out.push(["snapshot: 75 ballots, every award counts 75 votes", sn.ballots === 75 && ["a1", "a2", "a3", "a4"].every(function (k) {
    return Object.keys(sn.counts[k]).reduce(function (t, id) {
      return t + sn.counts[k][id];
    }, 0) === 75;
  })]);
  out.push(["snapshot winners: HUSS HUSS HUSS, Say Aaah!, XOII, PARALLAX", ["a1", "a2", "a3", "a4"].map(function (k, i) {
    return R.rows(sn.counts[k], i < 3 ? "G" : "A")[0].title;
  }).join("|") === "HUSS HUSS HUSS|Say Aaah!|XOII|PARALLAX"]);
  R.cheer(s, 100, 100);
  out.push(["a winner landing throws sparkles", s.bursts.length === 1 && s.bursts[0].n > 0]);
  s.bursts = [];
  V.goAward(s, 1);
  out.push(["results: a pip opens that award's ranking", s.screen === V.SCR_RESULTS && s.award === 1]);
  const rr = R.rows({ G1: 34, G3: 7, G12: 7, G2: 0 }, "G");
  out.push(["results: most votes first, ranks 1, 2, 3 never repeat, 0 votes has no rank", rr[0].id === "G1" &&
    rr[0].top && rr[1].rank === 2 && rr[2].rank === 3 && rr[1].votes === 7 && !rr[1].top && rr[3].rank === 0 &&
    rr.length === 19]);
  out.push(["results: the animation award lists the 5 animations", R.rows({}, "A").length === 5]);
  s.screen = V.SCR_SIGN;
  s.award = 0;
  out.push(["(vote flow, kept for reopening) sign in with no pick", s.screen === V.SCR_SIGN && s.picks.join("") === ""]);
  out.push(["a 9-digit id passes, letters / 3 digits / 11 digits do not",
    V.sidOk("123456789") && V.sidOk("12345678") && !V.sidOk("68a310333") && !V.sidOk("681") && !V.sidOk("12345678901")]);
  V.signedIn(s, "demo@example.com");
  s.sid = "68";
  out.push(["a bad id does not move on", V.next(s) === false && s.screen === V.SCR_ID]);
  s.sid = "123456789";
  V.next(s);
  out.push(["award 1 lists the 19 games", s.screen === V.SCR_AWARD && V.list(s).length === 19]);
  out.push(["next waits for a pick", V.canNext(s) === false]);
  world.forced = { moveX: 1 };
  world.runSteps(20);
  world.forced = {};
  world.runSteps(2);
  out.push(["holding right moves the focus one card", s.focus === 1, "focus=" + s.focus]);
  world.forced = { jumpBuffered: true };
  world.runSteps(1);
  world.forced = {};
  out.push(["Space picks the focused card", s.picks[0] === V.list(s)[1].id, s.picks[0]]);
  world.runSteps(2);
  out.push(["a pick throws sparkles", world.probe().sparks > 0, "n=" + world.probe().sparks]);
  V.next(s);
  V.pick(s, "G5", 0, 0);
  V.next(s);
  V.pick(s, "G9", 0, 0);
  V.next(s);
  out.push(["award 4 lists the 5 animations", s.award === 3 && V.list(s).length === 5]);
  V.pick(s, "G1", 0, 0);
  out.push(["a game cannot be picked for the animation award", s.picks[3] === ""]);
  V.pick(s, "A3", 0, 0);
  V.next(s);
  out.push(["after 4 picks the review can be sent", s.screen === V.SCR_REVIEW && V.canNext(s)]);
  V.back(s);
  out.push(["back from review returns to award 4", s.screen === V.SCR_AWARD && s.award === 3]);
  V.goAward(s, 0);
  const before = s.picks[0];
  s.typing = true;
  world.forced = { jumpBuffered: true, moveX: 1 };
  world.runSteps(1);
  world.forced = {};
  out.push(["Space on Next / a pip / the id box never changes a pick", s.picks[0] === before, s.picks[0]]);
  s.typing = false;
  V.signOut(s);
  out.push(["changing account clears the id and the picks", s.screen === V.SCR_SIGN && s.sid === "" && s.picks.join("") === ""]);
  s.picks = ["G1", "G2", "G3", "A1"];
  s.sid = "123456789";
  V.signedIn(s, "again@example.com");
  out.push(["signing in again with a full ballot opens the review", s.screen === V.SCR_REVIEW]);
  V.sentOk(s);
  const kept = s.picks.join(",");
  V.pick(s, "G9", 0, 0);
  out.push(["a sent ballot is final: no back, no new pick", V.back(s) === false && s.screen === V.SCR_DONE && s.picks.join(",") === kept]);
  V.signOut(s);
  V.alreadySent(s);
  out.push(["a Gmail that already voted lands on the done screen", s.screen === V.SCR_DONE && s.sent === true]);
  world.forced = null;
  world.state = ZG.game.init(world.ctx);
  return out;
};
