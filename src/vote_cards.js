/* GAME ICTJam_Vote — the parts drawn from the ballot: the award grid of cover cards, the review rows, the picked chip. */
window.ZG = window.ZG || {};
(function (ZG) {
  "use strict";
  /* ---- ADAPTER : dom ---- */
  function byId(id) {
    return ZG.voteData.ENTRIES.filter(function (e) {
      return e.id === id;
    })[0] || null;
  }
  // covers/index.js lists the cover files that exist (written by tools/update_covers.py): no request for a missing one
  function loadCovers(ui) {
    const sc = document.createElement("script");
    sc.src = ZG.voteArt.covers + "index.js";
    sc.onload = function () {
      const s = window.__zg && window.__zg.state;
      ui.award = -99;
      if (s) {
        s.dirty = true;
      }
    };
    document.head.appendChild(sc);
  }
  // the cover file of an entry; no file (404) -> the group number in its place
  function cover(e, parent) {
    const U = ZG.voteUi;
    const ids = window.ZG_COVERS;
    if (!ids || ids.indexOf(e.id) < 0) {
      const d = U.el("div", "vt-cover vt-noimg", parent);
      d.textContent = "#" + e.n;
      return d;
    }
    const img = U.el("img", "vt-cover", parent);
    img.alt = "";
    img.loading = "lazy";
    img.onerror = function () {
      const d = document.createElement("div");
      d.className = "vt-cover vt-noimg";
      d.textContent = "#" + e.n;
      img.replaceWith(d);
    };
    img.src = ZG.voteArt.covers + e.id + ".jpg";
    return img;
  }
  function cell(e, host) {
    const U = ZG.voteUi;
    const c = U.el("div", "vt-cell", host);
    c.setAttribute("data-id", e.id);
    const b = U.el("button", "vt-card", c);
    b.type = "button";
    b.setAttribute("aria-pressed", "false");
    cover(e, b);
    U.el("span", "vt-name", b).textContent = e.title;
    U.el("div", "vt-badge", c).innerHTML = U.svg("check");
    if (e.link.indexOf("https://") === 0) {
      const a = U.el("a", "vt-open", c);
      a.href = e.link;
      a.target = "_blank";
      a.rel = "noopener";
      a.setAttribute("data-tip", ZG.config.text.open);
      a.setAttribute("aria-label", ZG.config.text.open + " " + e.title);
      a.innerHTML = U.svg("link");
    }
  }
  function grid(s, host, rebuild) {
    if (rebuild) {
      host.textContent = "";
      ZG.vote.list(s).forEach(function (e) {
        cell(e, host);
      });
      host.scrollTop = 0;
      host.querySelectorAll(".vt-name").forEach(function (n) {
        if (n.scrollWidth > n.clientWidth) {
          n.parentNode.setAttribute("data-tip", n.textContent);
        }
      });
    }
    host.querySelectorAll(".vt-cell").forEach(function (c) {
      c.querySelector(".vt-card").setAttribute("aria-pressed", String(c.getAttribute("data-id") === s.picks[s.award]));
    });
  }
  function rows(s, host) {
    const U = ZG.voteUi;
    host.textContent = "";
    ZG.voteData.AWARDS.forEach(function (a, i) {
      const r = U.el("div", "vt-row", host);
      const e = byId(s.picks[i]);
      if (e) {
        cover(e, r);
      } else {
        U.el("div", "vt-cover vt-noimg", r).textContent = "?";
      }
      const t = U.el("div", "", r);
      U.el("small", "", t).textContent = a.name + " (" + a.en + ")";
      U.el("b", "", t).textContent = e ? e.title : "—";
      const ed = U.btn("vt-edit", "edit", ZG.config.text.edit, r);
      ed.setAttribute("data-award", String(i));
    });
  }
  function chip(s, host) {
    const e = s.screen === ZG.vote.SCR_AWARD ? byId(s.picks[s.award]) : null;
    const key = e ? e.id : "";
    if (host.getAttribute("data-id") === key) {
      return;
    }
    host.setAttribute("data-id", key);
    host.textContent = "";
    if (e) {
      if (!window.ZG_COVERS || window.ZG_COVERS.indexOf(e.id) < 0) {
        ZG.voteUi.el("span", "", host).textContent = e.title;
        return;
      }
      const img = ZG.voteUi.el("img", "", host);
      img.alt = "";
      img.onerror = function () {
        img.remove();
      };
      img.src = ZG.voteArt.covers + e.id + ".jpg";
      ZG.voteUi.el("span", "", host).textContent = e.title;
    }
  }

  ZG.voteCards = { byId, cover, grid, rows, chip, loadCovers };
})(window.ZG);
