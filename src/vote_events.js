/* GAME ICTJam_Vote — page events: clicks and typing call the ballot functions (vote_logic.js); a themed tooltip for
   every icon; sizes, focus and the typing flag go into the ballot each frame. */
window.ZG = window.ZG || {};
(function (ZG) {
  "use strict";
  /* ---- ADAPTER : dom ---- */
  const TIP_GAP = 8;
  const NAV_KEYS = ["Space", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"];
  const ERR_MS = 3200;
  let errT = 0;

  function showErr(text) {
    const e = document.getElementById("vt-err");
    e.querySelector("b").textContent = ZG.config.text.errTitle;
    e.querySelector("span").textContent = text;
    e.classList.add("show");
    clearTimeout(errT);
    errT = setTimeout(function () {
      e.classList.remove("show");
    }, ERR_MS);
  }
  function state() {
    return window.__zg && window.__zg.state;
  }
  function digits(v) {
    let out = "";
    for (let i = 0; i < v.length; i++) {
      const c = v.charCodeAt(i);
      if (c >= 48 && c <= 57) {
        out += v.charAt(i);
      }
    }
    return out;
  }
  function goNext(s) {
    if (!ZG.vote.next(s) && s.screen === ZG.vote.SCR_ID) {
      document.getElementById("vt-sid").classList.add("bad");
      ZG.voteEvents.showErr(ZG.config.text.errSid);
    }
  }
  function onClick(ev) {
    const s = state();
    const t = ev.target.closest("button");
    if (!s || !t) {
      return;
    }
    if (t.classList.contains("vt-card")) {
      const r = t.getBoundingClientRect();
      ZG.vote.pick(s, t.parentNode.getAttribute("data-id"), r.left + r.width / 2, r.top + r.height / 2);
    } else if (t.hasAttribute("data-award") && s.screen >= ZG.vote.SCR_AWARD && s.screen !== ZG.vote.SCR_DONE) {
      ZG.vote.goAward(s, Number(t.getAttribute("data-award")));
    } else if (s.screen === ZG.vote.SCR_RESULTS && (t.id === "vt-back" || t.id === "vt-next")) {
      ZG.voteResults.step(s, t.id === "vt-next" ? 1 : -1);
    } else if (t.id === "vt-back") {
      ZG.vote.back(s);
    } else if (t.id === "vt-next") {
      goNext(s);
    } else if (t.id === "vt-send") {
      ZG.voteNet.send(s);
    } else if (t.classList.contains("vt-acct")) {
      ZG.voteNet.signOut(s);
    }
  }
  function tip(ev) {
    const t = ev.target.closest && ev.target.closest("[data-tip]");
    const box = document.getElementById("vt-tip");
    if (!t) {
      box.classList.remove("show");
      return;
    }
    box.textContent = t.getAttribute("data-tip");
    const r = t.getBoundingClientRect();
    const w = box.offsetWidth;
    const below = r.top < 64;
    box.style.left = Math.max(4, Math.min(window.innerWidth - w - 4, r.left + r.width / 2 - w / 2)) + "px";
    box.style.top = (below ? r.bottom + TIP_GAP : r.top - box.offsetHeight - TIP_GAP) + "px";
    box.classList.add("show");
  }
  // the list fades at the bottom while more is below; at the end it stops fading
  function fade() {
    ["vt-grid", "vt-list"].forEach(function (id) {
      const e = document.getElementById(id);
      e.classList.toggle("more", e.scrollTop + e.clientHeight < e.scrollHeight - 4);
    });
  }
  // the engine's own buttons carry a browser tooltip (title): move it to the themed one
  function themeTitles() {
    ["zg-info", "zg-close"].forEach(function (id) {
      const e = document.getElementById(id);
      if (e && e.title) {
        e.setAttribute("data-tip", e.title);
        e.setAttribute("aria-label", e.title);
        e.removeAttribute("title");
      }
    });
  }
  function hideTip() {
    document.getElementById("vt-tip").classList.remove("show");
  }
  function wire(ui) {
    const root = ui.root;
    root.addEventListener("click", onClick);
    document.addEventListener("pointerover", tip);
    document.addEventListener("pointerout", hideTip);
    ["vt-grid", "vt-list"].forEach(function (id) {
      document.getElementById(id).addEventListener("scroll", fade);
    });
    root.addEventListener("focusin", function (ev) {
      const s = state();
      const c = ev.target.closest(".vt-cell");
      if (s && c) {
        const cells = Array.prototype.slice.call(document.querySelectorAll("#vt-grid .vt-cell"));
        s.focus = cells.indexOf(c);
        ui.focus = s.focus;
      }
    });
    const inp = document.getElementById("vt-sid");
    inp.addEventListener("input", function () {
      const s = state();
      inp.value = digits(inp.value);
      inp.classList.remove("bad");
      s.sid = inp.value;
      s.dirty = true;
    });
    inp.addEventListener("keydown", function (ev) {
      if (ev.code === "Enter" || ev.code === "NumpadEnter") {
        goNext(state());
      }
    });
    document.getElementById("vt-grid").addEventListener("keydown", function (ev) {
      if (NAV_KEYS.indexOf(ev.code) >= 0) {
        ev.preventDefault();
      }
    });
  }
  function sync(ui, s) {
    s.vw = window.innerWidth;
    s.vh = window.innerHeight;
    // keys pick a card only while a card, the page or the canvas has the focus (never on Next, a pip or the id box)
    const a = document.activeElement;
    s.typing = !!a && a !== document.body && a.id !== "zg-canvas" && !a.classList.contains("vt-card");
    s.cols = parseInt(getComputedStyle(ui.root).getPropertyValue("--cols"), 10) || 2;
    const c = document.querySelectorAll("#vt-grid .vt-card")[s.focus];
    if (c && s.screen === ZG.vote.SCR_AWARD) {
      const r = c.getBoundingClientRect();
      s.fx = r.left + r.width / 2;
      s.fy = r.top + r.height / 2;
    }
    const inp = document.getElementById("vt-sid");
    if (inp.value !== s.sid && a !== inp) {
      inp.value = s.sid;
    }
  }
  // keys moved the focus on the same screen: move the page focus with it; a new screen: the id box gets the caret
  function focusMoved(ui, s) {
    if (s.screen === ZG.vote.SCR_AWARD && ui.screen === s.screen && ui.focus !== s.focus) {
      const c = document.querySelectorAll("#vt-grid .vt-card")[s.focus];
      if (c) {
        c.focus();
        c.scrollIntoView({ block: "nearest" });
      }
    }
    if (s.screen === ZG.vote.SCR_ID && ui.screen !== s.screen) {
      document.getElementById("vt-sid").focus();
    }
    ui.focus = s.focus;
  }

  ZG.voteEvents = { wire, sync, focusMoved, digits, fade, themeTitles, showErr };
})(window.ZG);
