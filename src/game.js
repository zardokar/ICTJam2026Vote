/* GAME ICTJam_Vote — the canvas behind the vote page: the poster's cream paper with halftone dots, its orange /
   yellow sparkles twinkling, and a burst of sparkles on every pick. The ballot itself is in vote_logic.js. */
window.ZG = window.ZG || {};
(function (ZG) {
  "use strict";
  /* ---- TYPES ---- */
  const VoteProbe = { screen: "int", award: "int", picks: "str[]", focus: "int", sparks: "int", sent: "bool",
    picksMade: "int", sid: "str" };
  const Game = { __module: "game", init: "fn():Ballot", step: "fn(Ballot, IntentPlat?, num, Ctx):void",
    target: "fn(Ballot):Target", draw: "fn(Ballot, DrawList, Ctx):void", hud: "fn(Ballot):str[][]",
    probe: "fn(Ballot):VoteProbe" };

  /* ---- SETTINGS ---- */
  // colours measured on the poster (Koh 12:26): paper #fef9ec, dots #f7dc99, sparkle #e39532 / #efbd60, logo pink #ff9698
  const PAPER = [0.996, 0.976, 0.925];
  const DOT = [0.969, 0.863, 0.6];
  const DOT_A = 0.55;
  const DOT_STEP = 24.0;           // px between dots
  const DOT_MAX = 5.0;             // px radius at the heavy corner (bottom right, like the poster)
  const TINTS = [[0.89, 0.584, 0.196], [0.937, 0.741, 0.376], [1.0, 0.588, 0.596]];
  const STARS = [[0.07, 0.3, 26.0], [0.93, 0.22, 20.0], [0.9, 0.8, 30.0], [0.05, 0.86, 18.0], [0.5, 0.95, 14.0]];
  const TWINKLE = 1.6;             // rad / s
  const SPARK_V = [140.0, 360.0];  // px / s
  const SPARK_LIFE = [0.45, 0.85]; // s
  const SPARK_SIZE = [7.0, 15.0];  // px
  const SPARK_G = 380.0;           // px / s², a light fall

  /* ---- LOGICAL ---- */
  function init() {
    return ZG.vote.create();
  }
  function step(s, it, dt, ctx) {
    s.t += dt;
    if (ZG.vote.keys(s, it)) {
      ctx.consume("jump");
    }
    if (s.bursts.length > 0) {
      ctx.sfx("coin", 1.0 + (s.picksMade % 4) * 0.08);
    }
    sparks(s, dt, ctx.rng);
  }
  function lerp(r, a, b) {
    return a + (b - a) * r;
  }
  function sparks(s, dt, rng) {
    s.bursts.forEach(function (b) {
      for (let i = 0; i < b.n; i++) {
        const ang = rng() * Math.PI * 2;
        const v = lerp(rng(), SPARK_V[0], SPARK_V[1]);
        const life = lerp(rng(), SPARK_LIFE[0], SPARK_LIFE[1]);
        s.sparks.push({ x: b.x, y: b.y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v - 120, life: life, max: life,
          size: lerp(rng(), SPARK_SIZE[0], SPARK_SIZE[1]), rot: rng() * 0.8, spin: (rng() - 0.5) * 6, tint: i % 3 });
      }
    });
    s.bursts = [];
    s.sparks.forEach(function (p) {
      p.vy += SPARK_G * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.spin * dt;
      p.life -= dt;
    });
    s.sparks = s.sparks.filter(function (p) {
      return p.life > 0;
    });
  }

  function target() {
    return { x: 640, y: 360, z: 0, yaw: 0 };
  }
  // a 4-point star: two crossed slim rects and a round core
  function star(dl, x, y, size, rot, rgb, a) {
    ZG.draw.rect(dl, x, y, size * 0.3, size * 1.7, rgb, a, rot);
    ZG.draw.rect(dl, x, y, size * 1.7, size * 0.3, rgb, a, rot);
    ZG.draw.circle(dl, x, y, size * 0.32, rgb, a);
  }
  function dots(dl, w, h) {
    for (let y = DOT_STEP / 2; y < h; y += DOT_STEP) {
      const row = Math.round(y / DOT_STEP) % 2;
      for (let x = row * DOT_STEP / 2; x < w; x += DOT_STEP) {
        const k = (x / w) * 0.45 + (y / h) * 0.75 - 0.35;
        if (k > 0) {
          ZG.draw.circle(dl, x, y, Math.min(1, k) * DOT_MAX, DOT, DOT_A);
        }
      }
    }
  }
  function draw(s, dl, ctx) {
    ZG.draw.clear(dl, PAPER);
    ZG.draw.screen2d(dl);
    const v = ctx.view();
    dots(dl, v.w, v.h);
    STARS.forEach(function (st, i) {
      const k = 0.55 + 0.45 * Math.sin(s.t * TWINKLE + i * 1.7);
      star(dl, st[0] * v.w, st[1] * v.h, st[2] * k, 0.0, TINTS[i % 2], 0.9);
    });
    s.sparks.forEach(function (p) {
      star(dl, p.x, p.y, p.size * (p.life / p.max), p.rot, TINTS[p.tint], 1.0);
    });
  }
  function hud() {
    return [];
  }
  function probe(s) {
    return { screen: s.screen, award: s.award, picks: s.picks.slice(), focus: s.focus, sparks: s.sparks.length,
      sent: s.sent, picksMade: s.picksMade, sid: s.sid };
  }

  ZG.game = Object.assign(ZG.game || {}, { init, step, target, draw, hud, probe });
})(window.ZG);
