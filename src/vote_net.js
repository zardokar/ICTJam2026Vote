/* GAME ICTJam_Vote — Sign in with Google (Google Identity Services) and the Apps Script web app that writes the
   ballot into the sheet ICTSUJam2026 (server/Code.gs). The server checks the Google token; the page never trusts
   its own copy of the e-mail. Koh fills CLIENT_ID and API_URL (SETUP.md); ?cid=…&api=… in the URL also works. */
window.ZG = window.ZG || {};
(function (ZG) {
  "use strict";
  /* ---- ADAPTER : dom ---- */
  const CLIENT_ID = "960090324374-egb47hl6nbodd3cehootdbcb4copugqq.apps.googleusercontent.com";
  const API_URL = "https://script.google.com/macros/s/AKfycbxfKtOXABHez9ccMFhXvZo1F5sAVjCIqR59x8K3QQYz5zepTTmAes_3dfpOcpua_nqpfA/exec";
  const GSI_SRC = "https://accounts.google.com/gsi/client";
  const API_PREFIX = "https://script.google.com/macros/s/";
  const TIMEOUT_MS = 15000;
  const net = { token: "", cid: "", api: "", gsi: false };

  function setting(name, fallback) {
    const v = new URLSearchParams(window.location.search).get(name);
    return v ? v : fallback;
  }
  // a link may only point at an Apps Script web app: a token must never go to another server
  function apiOk(u) {
    return u.indexOf(API_PREFIX) === 0 && u.slice(-5) === "/exec" && u.indexOf("?") < 0;
  }
  function err(text) {
    ZG.voteEvents.showErr(text);
  }
  function boxNote(text) {
    const host = document.getElementById("vt-gsi");
    host.textContent = "";
    const n = ZG.voteUi.el("div", "vt-err show", host);
    n.style.cssText = "position:static;transform:none;opacity:1;pointer-events:auto";
    n.innerHTML = "<b></b><span></span>";
    n.querySelector("b").textContent = ZG.config.text.errTitle;
    n.querySelector("span").textContent = text;
  }
  function payload(token) {
    const part = token.split(".")[1] || "";
    const b64 = part.replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(b64 + "===".slice((b64.length + 3) % 4));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    return JSON.parse(new TextDecoder().decode(bytes));
  }
  function post(body) {
    const ctl = new AbortController();
    const timer = setTimeout(function () {
      ctl.abort();
    }, TIMEOUT_MS);
    return fetch(net.api, { method: "POST", body: JSON.stringify(body), redirect: "follow", signal: ctl.signal,
      headers: { "Content-Type": "text/plain;charset=utf-8" } }).then(function (r) {
      return r.json();
    }).finally(function () {
      clearTimeout(timer);
    });
  }
  // the saved ballot fills only what this visit has not chosen yet
  function applyHello(s, res) {
    if (res && res.ok && res.done && res.picks) {
      s.picks = ZG.voteData.AWARDS.map(function (a) {
        return typeof res.picks[a.id] === "string" ? res.picks[a.id] : "";
      });
    }
    if (res && res.ok && res.sid && s.sid === "") {
      s.sid = String(res.sid);
    }
    if (res && res.ok && res.picks) {
      ZG.voteData.AWARDS.forEach(function (a, i) {
        if (typeof res.picks[a.id] === "string" && s.picks[i] === "") {
          s.picks[i] = res.picks[a.id];
        }
      });
    }
  }
  function onCredential(resp) {
    const s = window.__zg.state;
    net.token = resp.credential;
    let email = "";
    try {
      email = String(payload(net.token).email || "");
    } catch (e) {
      email = "";
    }
    s.busy = true;
    post({ action: "hello", token: net.token }).then(function (res) {
      s.busy = false;
      if (res && !res.ok && res.err === "token") {
        err(ZG.config.text.errToken);
        return;
      }
      if (res && res.ok && res.open === false) {
        err(ZG.config.text.errClosed);
        return;
      }
      applyHello(s, res);
      s.email = email;
      if (res && res.ok && res.done) {
        ZG.vote.alreadySent(s);
      } else {
        ZG.vote.signedIn(s, email);
      }
    }).catch(function () {
      s.busy = false;
      ZG.vote.signedIn(s, email);
    });
  }
  function startGsi() {
    const g = window.google.accounts.id;
    g.initialize({ client_id: net.cid, callback: onCredential, auto_select: false, use_fedcm_for_button: true });
    g.renderButton(document.getElementById("vt-gsi"), { theme: "outline", size: "large", shape: "pill",
      text: "signin_with", locale: "th", width: 260 });
    net.gsi = true;
  }
  function start() {
    net.cid = setting("cid", CLIENT_ID);
    net.api = setting("api", API_URL);
    if (net.api && !apiOk(net.api)) {
      net.api = "";
    }
    if (ZG.voteResults.CLOSED) {
      ZG.voteResultsUi.start();
      return;
    }
    if (window.location.protocol !== "https:" && window.location.hostname !== "localhost") {
      boxNote(ZG.config.text.errFile);
      return;
    }
    if (!net.cid || !net.api) {
      boxNote(ZG.config.text.errCfg);
      return;
    }
    const sc = document.createElement("script");
    sc.src = GSI_SRC;
    sc.async = true;
    sc.onload = startGsi;
    sc.onerror = function () {
      boxNote(ZG.config.text.errGsi);
    };
    document.head.appendChild(sc);
  }
  function picksOut(s) {
    const out = {};
    ZG.voteData.AWARDS.forEach(function (a, i) {
      out[a.id] = s.picks[i];
    });
    return out;
  }
  function send(s) {
    if (!ZG.vote.canNext(s) || s.screen !== ZG.vote.SCR_REVIEW) {
      return;
    }
    s.busy = true;
    s.dirty = true;
    post({ action: "vote", token: net.token, sid: s.sid, picks: picksOut(s) }).then(function (res) {
      s.busy = false;
      s.dirty = true;
      if (res && res.ok) {
        ZG.vote.sentOk(s);
      } else if (res && res.err === "done") {
        err(ZG.config.text.errDone);
        ZG.vote.alreadySent(s);
      } else if (res && res.err === "token") {
        err(ZG.config.text.errToken);
        ZG.vote.goSign(s);
      } else {
        const T = ZG.config.text;
        const map = { closed: T.errClosed, sid: T.errSid, pick: T.errPick };
        err(res && map[res.err] ? map[res.err] : T.errNet);
      }
    }).catch(function () {
      s.busy = false;
      s.dirty = true;
      err(ZG.config.text.errNet);
    });
  }
  function signOut(s) {
    if (net.gsi) {
      window.google.accounts.id.disableAutoSelect();
    }
    net.token = "";
    ZG.vote.signOut(s);
  }

  ZG.voteNet = { start, send, signOut, payload };
})(window.ZG);
