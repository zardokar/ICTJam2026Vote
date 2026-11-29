/* GAME ICTJam_Vote — the page (ported from wireframe wf_vote_1, OK by Koh 12:26): STATUS bar (logos, award pips,
   account), CONTENT (sign in / student id / award grid / review / done), COMMANDS (back, picked chip, next / send). */
window.ZG = window.ZG || {};
(function (ZG) {
  "use strict";
  /* ---- ADAPTER : dom ---- */
  const IC = { back: "M15 6l-6 6 6 6", next: "M9 6l6 6-6 6", check: "M5 12l5 5 9-10", send: "M4 12l16-8-6 16-3-7z",
    edit: "M4 20h4l10-10-4-4L4 16z M13.5 6.5l4 4", user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21a8 8 0 0 1 16 0",
    link: "M14 4h6v6 M20 4l-9 9 M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" };
  const NAMES = ["sign", "id", "award", "review", "done", "results"];
  const ui = { root: null, s: null, award: -1, focus: -1, screen: -1 };

  function svg(name) {
    return "<svg class=\"vt-ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"" + IC[name] + "\"/></svg>";
  }
  function el(tag, cls, parent) {
    const e = document.createElement(tag);
    if (cls) {
      e.className = cls;
    }
    if (parent) {
      parent.appendChild(e);
    }
    return e;
  }
  function btn(cls, icon, tip, parent) {
    const b = el("button", cls, parent);
    b.type = "button";
    b.innerHTML = svg(icon);
    b.setAttribute("data-tip", tip);
    b.setAttribute("aria-label", tip);
    return b;
  }
  function screen(id, cls, main) {
    const sc = el("section", "vt-scr " + cls, main);
    sc.id = id;
    return sc;
  }
  function buildTop(T, A, top) {
    const logo = el("img", "vt-logo", top);
    logo.src = A.logo;
    logo.alt = T.jam;
    const fac = el("img", "vt-fac", top);
    fac.src = A.faculty;
    fac.alt = "";
    const steps = el("nav", "vt-steps", top);
    ZG.voteData.AWARDS.forEach(function (a, i) {
      if (i > 0) {
        el("span", "vt-line", steps);
      }
      const p = el("button", "vt-pip", steps);
      p.type = "button";
      p.setAttribute("data-tip", a.name + " (" + a.en + ")");
      p.setAttribute("aria-label", a.name + " (" + a.en + ")");
      p.setAttribute("data-award", String(i));
    });
    const acct = btn("vt-acct", "user", T.account, top);
    el("span", "", acct);
  }
  function buildScreens(T, A, main) {
    const sign = screen("vt-sign", "vt-sign", main);
    const hero = el("img", "vt-hero", sign);
    hero.src = A.hero;
    hero.alt = T.jam;
    const box = el("div", "vt-signbox", sign);
    const mark = el("img", "vt-biglogo", box);
    mark.src = A.logo;
    mark.alt = T.jam;
    el("div", "vt-date", box).textContent = T.date;
    el("div", "vt-gsi", box).id = "vt-gsi";
    box.setAttribute("data-zg-focus", "");
    const idb = el("div", "vt-box", screen("vt-id", "", main));
    const lab = el("label", "vt-label", idb);
    lab.textContent = T.sid;
    lab.htmlFor = "vt-sid";
    const inp = el("input", "vt-in", idb);
    inp.id = "vt-sid";
    inp.inputMode = "numeric";
    inp.autocomplete = "off";
    inp.maxLength = 10;
    inp.placeholder = T.sidHint;
    inp.setAttribute("data-zg-focus", "");
    const aw = screen("vt-award", "", main);
    const head = el("header", "vt-head", aw);
    el("h2", "vt-h", head).id = "vt-aname";
    el("p", "vt-en", head).id = "vt-aen";
    el("div", "vt-grid", aw).id = "vt-grid";
    aw.querySelector(".vt-grid").setAttribute("data-zg-focus", "");
    const rv = screen("vt-review", "", main);
    const rh = el("header", "vt-head", rv);
    el("h2", "vt-h", rh).textContent = T.review;
    el("p", "vt-warn", rh).textContent = T.warnOnce;
    el("div", "vt-list", rv).id = "vt-list";
    rv.querySelector(".vt-list").setAttribute("data-zg-focus", "");
    const dn = screen("vt-done", "vt-done", main);
    const big = el("div", "vt-big", dn);
    big.innerHTML = svg("check");
    big.setAttribute("data-zg-focus", "");
    el("h2", "vt-h", dn).textContent = T.sent;
  }
  function build() {
    const T = ZG.config.text;
    const A = ZG.voteArt;
    const root = el("div", "", document.body);
    root.id = "vt";
    buildTop(T, A, el("header", "vt-top", root));
    const main = el("main", "vt-main", root);
    buildScreens(T, A, main);
    ZG.voteResultsUi.build(main);
    ZG.voteCards.loadCovers(ui);
    const cmd = el("footer", "vt-cmd", root);
    btn("vt-btn", "back", T.back, cmd).id = "vt-back";
    el("div", "vt-chip", cmd).id = "vt-chip";
    btn("vt-btn", "next", T.next, cmd).id = "vt-next";
    const send = el("button", "vt-send", cmd);
    send.type = "button";
    send.id = "vt-send";
    send.innerHTML = svg("send") + "<span></span>";
    const err = el("div", "vt-err", document.body);
    err.id = "vt-err";
    err.setAttribute("role", "alert");
    err.innerHTML = "<b></b><span></span>";
    el("div", "vt-tip", document.body).id = "vt-tip";
    ui.root = root;
    ZG.voteEvents.wire(ui);
  }
  function render(s) {
    const T = ZG.config.text;
    ui.root.setAttribute("data-screen", NAMES[s.screen]);
    ui.root.querySelectorAll(".vt-pip").forEach(function (p, i) {
      const res = s.screen === 5;
      p.className = "vt-pip" + (s.picks[i] !== "" && !res ? " done" : "") + ((s.screen === 2 || res) && (s.award === i || s.award - ZG.voteResults.FIRST_VIEW === i) ? " cur" : "");
      p.innerHTML = s.picks[i] !== "" && !res ? svg("check") : String(i + 1);
    });
    const acct = ui.root.querySelector(".vt-acct");
    acct.querySelector("span").textContent = s.email;
    acct.hidden = s.email === "";
    acct.setAttribute("data-tip", s.email + " · " + T.account);
    if (s.screen === 2) {
      const a = ZG.voteData.AWARDS[s.award];
      document.getElementById("vt-aname").textContent = a.name;
      document.getElementById("vt-aen").textContent = a.en;
      ZG.voteCards.grid(s, document.getElementById("vt-grid"), ui.award !== s.award || ui.s !== s);
      ui.award = s.award;
    }
    if (s.screen === 3) {
      ZG.voteCards.rows(s, document.getElementById("vt-list"));
    }
    ZG.voteCards.chip(s, document.getElementById("vt-chip"));
    const closed = s.screen === ZG.vote.SCR_RESULTS;
    if (closed) {
      ZG.voteResultsUi.render(s);
    }
    document.getElementById("vt-back").disabled = s.busy || (closed && !ZG.voteResults.canStep(s, -1));
    const next = document.getElementById("vt-next");
    const can = closed ? ZG.voteResults.canStep(s, 1) : ZG.vote.canNext(s);
    if (can && next.disabled && s.screen === ZG.vote.SCR_AWARD) {
      next.classList.remove("pop");
      void next.offsetWidth;
      next.classList.add("pop");
    }
    next.disabled = !can;
    const send = document.getElementById("vt-send");
    send.disabled = !ZG.vote.canNext(s);
    send.querySelector("span").textContent = s.busy ? T.sending : T.send;
    ZG.voteEvents.fade();
    ZG.voteEvents.themeTitles();
  }
  // every frame: sizes and focus into the ballot, the ballot onto the page when it changed
  function watch() {
    const world = window.__zg;
    if (world && world.ready && world.state && document.body) {
      const s = world.state;
      if (!ui.root) {
        build();
        ZG.voteNet.start();
      }
      ZG.voteEvents.sync(ui, s);
      if (s.dirty || ui.s !== s || ui.screen !== s.screen || ui.focus !== s.focus) {
        render(s);
        ZG.voteEvents.focusMoved(ui, s);
        ui.s = s;
        ui.screen = s.screen;
        s.dirty = false;
      }
    }
    requestAnimationFrame(watch);
  }
  if (typeof window.addEventListener === "function" && typeof requestAnimationFrame === "function") {
    window.addEventListener("load", function () {
      requestAnimationFrame(watch);
    });
  }

  ZG.voteUi = { ui, svg, el, btn };
})(window.ZG);
