/* GAME ICTJam_Vote — the award reveal (Koh 16:48 "ลุ้นหน่อย", 16:49 "เสียงกลอง แล้วก็เปิดผ้า"): each award under a red
   curtain; "เปิดผล" (or Next / → / PageDown / Space) rolls the drums, then a crash, the curtain opens, the winner lands
   with sparkles. The winner's name enters the page only when the curtain opens. */
window.ZG = window.ZG || {};
(function (ZG) {
  "use strict";
  /* ---- ADAPTER : dom ---- */
  const DRUM_MS = 3000;            // roll length; the hits speed up 9 -> 26 per second and swell
  const OPEN_MS = 900;             // curtain opening
  const NEXT_KEYS = ["ArrowRight", "PageDown", "Space", "Enter", "NumpadEnter"];
  const BACK_KEYS = ["ArrowLeft", "PageUp"];
  const CSS = [
    ".vt-reveal{display:flex;flex-direction:column;align-items:center;gap:var(--m);padding-top:var(--g)}",
    ".vt-rv{position:relative;width:min(440px,86vw);padding:12px;background:var(--cream);border:3px solid var(--ink);",
    "border-radius:var(--r);box-shadow:6px 6px 0 var(--ink);overflow:hidden}",
    ".vt-rv .vt-cover{border-width:2px}.vt-rvname{display:block;margin-top:10px;font:700 28px var(--font);text-align:center}",
    ".vt-rvq{display:grid;place-items:center;aspect-ratio:630/500;border-radius:6px;background:var(--ink);",
    "color:var(--paper);font:900 96px var(--font)}",
    ".vt-cl,.vt-cr{position:absolute;top:0;bottom:0;width:51%;z-index:2;border:3px solid var(--ink);",
    "background:repeating-linear-gradient(90deg,#c4002b 0 14px,#f70036 14px 26px,#a80025 26px 34px);",
    "transition:transform " + OPEN_MS + "ms cubic-bezier(.16,1,.3,1)}",
    ".vt-cl{left:0;border-radius:var(--r) 0 0 var(--r);transform-origin:0 0}.vt-cr{right:0;border-radius:0 var(--r) var(--r) 0;",
    "transform-origin:100% 0}",
    ".vt-cl::after,.vt-cr::after{content:'';position:absolute;left:0;right:0;bottom:0;height:18px;",
    "background:repeating-linear-gradient(90deg,var(--yellow) 0 8px,var(--orange) 8px 12px);border-top:3px solid var(--ink)}",
    ".vt-rv.roll .vt-cl,.vt-rv.roll .vt-cr{animation:vt-shake 140ms linear infinite}",
    "@keyframes vt-shake{0%,100%{transform:none}50%{transform:skewX(1.5deg) translateX(2px)}}",
    ".vt-rv.open .vt-cl{transform:translateX(-104%) skewX(-8deg)}.vt-rv.open .vt-cr{transform:translateX(104%) skewX(8deg)}",
    ".vt-rv.won{border-color:var(--red);box-shadow:8px 8px 0 var(--red)}.vt-rv.won .vt-rvname{color:var(--red)}",
    ".vt-rv.won.pop{animation:vt-jelly 620ms ease-out}",
    ".vt-go{height:60px;padding:0 36px;background:var(--orange);color:#fff;border:3px solid var(--ink);border-radius:var(--r);",
    "box-shadow:5px 5px 0 var(--ink);font:700 24px var(--font);cursor:pointer;pointer-events:auto}",
    ".vt-go:disabled{opacity:.4;cursor:default}",
    "@media (hover:hover){.vt-go:hover:not(:disabled){animation:vt-jelly 460ms ease-out forwards}}",
    "@media (prefers-reduced-motion:reduce){.vt-rv.roll .vt-cl,.vt-rv.roll .vt-cr,.vt-rv.won.pop{animation:none}}"
  ];
  const rv = { revealed: [false, false, false, false], busy: false, ac: null };

  function view(s) {
    return s.award - ZG.voteResults.FIRST_VIEW;
  }
  function isReveal(s) {
    return s.screen === ZG.vote.SCR_RESULTS && view(s) >= 0 && view(s) < ZG.voteData.AWARDS.length;
  }
  function pending(s) {
    return isReveal(s) && !rv.revealed[view(s)];
  }
  function winner(k) {
    const a = ZG.voteData.AWARDS[k];
    const top = ZG.voteResults.rows(ZG.voteResults.SNAPSHOT.counts[a.id], a.kind)[0];
    return ZG.voteCards.byId(top.id);
  }
  function fill(card, k) {
    const pic = card.querySelector(".vt-rvq");
    const e = winner(k);
    const c = ZG.voteCards.cover(e, card);
    card.insertBefore(c, pic);
    pic.remove();
    card.querySelector(".vt-rvname").textContent = e.title;
  }
  function render(s, host) {
    const U = ZG.voteUi;
    const k = view(s);
    host.className = "vt-list vt-rlist vt-reveal";
    const card = U.el("div", "vt-rv", host);
    card.id = "vt-rv";
    U.el("div", "vt-rvq", card).textContent = "?";
    U.el("b", "vt-rvname", card).textContent = "?";
    U.el("i", "vt-cl", card);
    U.el("i", "vt-cr", card);
    if (rv.revealed[k]) {
      fill(card, k);
      card.classList.add("open", "won");
      return;
    }
    const go = U.el("button", "vt-go", host);
    go.type = "button";
    go.id = "vt-go";
    go.textContent = ZG.config.text.reveal;
  }
  function busy() {
    return rv.busy;
  }
  // procedural sound (Claude cannot hear it: Koh checks it): snare hits = filtered noise, crash = long bright noise
  function audio() {
    if (!rv.ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      rv.ac = AC ? new AC() : null;
    }
    return rv.ac;
  }
  function noise(ac, at, dur, gain, freq, type) {
    const buf = ac.createBuffer(1, Math.ceil(ac.sampleRate * dur), ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2);
    }
    const src = ac.createBufferSource();
    const f = ac.createBiquadFilter();
    const g = ac.createGain();
    src.buffer = buf;
    f.type = type;
    f.frequency.value = freq;
    g.gain.value = gain;
    src.connect(f).connect(g).connect(ac.destination);
    src.start(at);
  }
  function drums(ms) {
    const ac = audio();
    if (!ac) {
      return;
    }
    ac.resume();
    const t0 = ac.currentTime + 0.05;
    let t = 0;
    while (t < ms / 1000) {
      const k = t / (ms / 1000);
      noise(ac, t0 + t, 0.06, 0.18 + 0.5 * k, 1800, "bandpass");
      t += 1 / (9 + 17 * k);
    }
    noise(ac, t0 + ms / 1000, 1.6, 0.9, 5000, "highpass");
    noise(ac, t0 + ms / 1000, 0.35, 1.0, 140, "lowpass");
  }
  function reveal(s) {
    const card = document.getElementById("vt-rv");
    const k = view(s);
    if (!pending(s) || rv.busy || !card) {
      return;
    }
    rv.busy = true;
    document.getElementById("vt-go").disabled = true;
    drums(DRUM_MS);
    card.classList.add("roll");
    setTimeout(function () {
      fill(card, k);
      card.classList.remove("roll");
      card.classList.add("open");
      setTimeout(function () {
        const r = card.getBoundingClientRect();
        card.classList.add("won", "pop");
        ZG.voteResults.cheer(s, r.left + r.width / 2, r.top + 4);
        ZG.voteResults.cheer(s, r.left + r.width / 2, r.top + r.height / 2);
        rv.revealed[k] = true;
        rv.busy = false;
        document.getElementById("vt-go").remove();
      }, OPEN_MS / 3);
    }, DRUM_MS);
  }
  // one press = one step of the ceremony: an award still under its curtain opens first
  function nav(s, id) {
    if (rv.busy) {
      return;
    }
    if (id === "vt-go" || (id === "vt-next" && pending(s))) {
      reveal(s);
    } else {
      ZG.voteResults.step(s, id === "vt-back" ? -1 : 1);
    }
  }
  function start() {
    const el = document.createElement("style");
    el.textContent = CSS.join("\n");
    document.head.appendChild(el);
    window.addEventListener("keydown", function (ev) {
      const s = window.__zg && window.__zg.state;
      const next = NEXT_KEYS.indexOf(ev.code) >= 0;
      if (!s || s.screen !== ZG.vote.SCR_RESULTS || (!next && BACK_KEYS.indexOf(ev.code) < 0)) {
        return;
      }
      ev.preventDefault();
      nav(s, next ? "vt-next" : "vt-back");
    });
  }

  ZG.voteRevealUi = { isReveal, pending, render, reveal, nav, busy, start };
})(window.ZG);
