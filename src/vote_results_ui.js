/* GAME ICTJam_Vote — the results (voting closed, Koh 16:27): first the four winners landing one by one with a count-up
   and a sparkle burst (Koh 16:34 "สรุปรางวัลแบบมี animation"; the numbers are hidden by CSS, Koh 16:45 "แค่ซ่อน"), then each award ranked in full, then every entry of
   the jam with its team and link ("แนะนำของทุกคนด้วย"). Numbers come from the frozen snapshot in vote_results.js. */
window.ZG = window.ZG || {};
(function (ZG) {
  "use strict";
  /* ---- ADAPTER : dom ---- */
  const LAND_GAP_MS = 260;         // between two winner cards
  const COUNT_MS = 900;            // the vote number counts up after its card lands
  const TOP_N = 5;                 // places 1-5 numbered (Koh 16:41 "เอาแค่ 1-5 พอ"), the rest faint, no number (16:42)
  const COVERS_WAIT_MS = 1500;     // the winners land once, with their covers: wait for covers/index.js this long
  const live = { data: null, at: "", shown: -99, late: false };

  function still() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  function build(main) {
    const U = ZG.voteUi;
    const sc = U.el("section", "vt-scr", main);
    sc.id = "vt-results";
    const head = U.el("header", "vt-head", sc);
    U.el("h2", "vt-h vt-band", head).id = "vt-rname";
    U.el("p", "vt-en", head).id = "vt-ren";
    U.el("p", "vt-live", head).id = "vt-rlive";
    const list = U.el("div", "vt-list vt-rlist", sc);
    list.id = "vt-rlist";
    list.setAttribute("data-zg-focus", "");
  }
  function countUp(el, n) {
    const t0 = performance.now();
    function tick(t) {
      const k = Math.min(1, (t - t0) / COUNT_MS);
      el.textContent = String(Math.round(n * (1 - Math.pow(1 - k, 3))));
      if (k < 1) {
        requestAnimationFrame(tick);
      }
    }
    requestAnimationFrame(tick);
  }
  function landed(card, votes) {
    const s = window.__zg && window.__zg.state;
    const r = card.getBoundingClientRect();
    if (s) {
      ZG.voteResults.cheer(s, r.left + r.width / 2, r.top + 4);
    }
    votes.forEach(function (v) {
      countUp(v.el, v.n);
    });
  }
  function winners(host, animate) {
    const U = ZG.voteUi;
    host.className = "vt-list vt-rlist vt-wins";
    ZG.voteData.AWARDS.forEach(function (a, i) {
      const top = ZG.voteResults.rows(live.data.counts[a.id], a.kind).filter(function (r) {
        return r.top;
      });
      const c = U.el("button", "vt-win" + (animate ? " land" : ""), host);
      c.type = "button";
      c.setAttribute("data-award", String(i));
      c.style.animationDelay = i * LAND_GAP_MS + "ms";
      U.el("span", "vt-wname", c).textContent = a.name;
      const votes = [];
      top.forEach(function (r) {
        ZG.voteCards.cover(ZG.voteCards.byId(r.id), c);
        U.el("b", "vt-wtitle", c).textContent = r.title;
        const v = U.el("b", "vt-votes", c);
        v.textContent = animate ? "0" : String(r.votes);
        votes.push({ el: v, n: r.votes });
      });
      if (animate) {
        c.addEventListener("animationend", function () {
          landed(c, votes);
        }, { once: true });
      }
    });
  }
  function everyone(host) {
    const U = ZG.voteUi;
    host.className = "vt-list vt-rlist vt-show";
    ZG.voteData.ENTRIES.forEach(function (e) {
      const c = U.el("div", "vt-scard", host);
      ZG.voteCards.cover(e, c);
      U.el("b", "vt-name", c).textContent = e.title;
      U.el("small", "vt-team", c).textContent = e.team;
      if (e.link.indexOf("https://") === 0) {
        const a = U.el("a", "vt-open", c);
        a.href = e.link;
        a.target = "_blank";
        a.rel = "noopener";
        a.setAttribute("data-tip", ZG.config.text.open);
        a.setAttribute("aria-label", ZG.config.text.open + " " + e.title);
        a.innerHTML = U.svg("link");
      }
    });
  }
  function row(r, max, host) {
    const U = ZG.voteUi;
    const d = U.el("div", "vt-rrow" + (r.top ? " top" : "") + (r.rank === 0 ? " faint" : ""), host);
    U.el("b", "vt-rank", d).textContent = r.rank > 0 ? String(r.rank) : "";
    ZG.voteCards.cover(ZG.voteCards.byId(r.id), d);
    const t = U.el("div", "vt-rmid", d);
    U.el("span", "vt-rtitle", t).textContent = r.title;
    const bar = U.el("i", "vt-bar", U.el("span", "vt-track", t));
    bar.style.width = (max > 0 ? Math.round((r.votes / max) * 100) : 0) + "%";
    U.el("b", "vt-votes", d).textContent = String(r.votes);
  }
  function heads(name, en) {
    document.getElementById("vt-rname").textContent = name;
    document.getElementById("vt-ren").textContent = en;
  }
  function render(s) {
    if (ZG.voteRevealUi.busy()) {
      return;
    }
    const T = ZG.config.text;
    const d = live.data;
    const host = document.getElementById("vt-rlist");
    if (!window.ZG_COVERS && !live.late) {
      return;
    }
    const animate = s.award !== live.shown && s.award < 0 && !still();
    live.shown = s.award;
    host.textContent = "";
    document.getElementById("vt-rlive").textContent = ZG.util.fillText(T.liveLine, { n: String(d.ballots), at: live.at });
    if (ZG.voteRevealUi.isReveal(s)) {
      const r = ZG.voteData.AWARDS[s.award - ZG.voteResults.FIRST_VIEW];
      heads(r.name, r.en);
      ZG.voteRevealUi.render(s, host);
      return;
    }
    if (s.award < 0) {
      heads(T.results, "");
      winners(host, animate);
      return;
    }
    if (s.award >= ZG.voteData.AWARDS.length) {
      heads(T.everyone, "");
      everyone(host);
      return;
    }
    host.className = "vt-list vt-rlist";
    const a = ZG.voteData.AWARDS[s.award];
    heads(a.name, a.en);
    const rs = ZG.voteResults.rows(d.counts[a.id], a.kind).map(function (r, i) {
      r.rank = i < TOP_N ? r.rank : 0;
      return r;
    });
    const max = rs.length ? rs[0].votes : 0;
    rs.forEach(function (r) {
      row(r, max, host);
    });
  }
  // with the mouse the list lets clicks through to the canvas (the gate clicks it) and scrolls by the wheel;
  // touch screens keep the native scroll
  function start() {
    live.data = ZG.voteResults.SNAPSHOT;
    live.at = ZG.voteResults.SNAPSHOT.at;
    ZG.voteRevealUi.start();
    setTimeout(function () {
      const s = window.__zg && window.__zg.state;
      live.late = true;
      if (s) {
        s.dirty = true;
      }
    }, COVERS_WAIT_MS);
    window.addEventListener("wheel", function (ev) {
      const s = window.__zg && window.__zg.state;
      if (s && s.screen === ZG.vote.SCR_RESULTS) {
        document.getElementById("vt-rlist").scrollBy(0, ev.deltaY);
      }
    }, { passive: true });
  }

  ZG.voteResultsUi = { build, render, start };
})(window.ZG);
