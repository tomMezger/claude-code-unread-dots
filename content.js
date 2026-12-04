// Claude Code Web – Ungelesen-Punkte
// Idee: Die Web-Version zeigt nur, ob ein Chat gerade arbeitet (Ladekreis/Animation).
// Wird ein Chat fertig (Animation hört auf), während du ihn nicht offen hast,
// merken wir ihn uns als "ungelesen" und setzen einen blauen Punkt. Öffnest du ihn,
// verschwindet der Punkt. Die Erweiterung liest nur die Seite, sendet nichts.
//
// Fehlersuche: in der Konsole von claude.ai  localStorage.ccuDebug = "1"  setzen
// und Seite neu laden; dann steht alle paar Sekunden ein Bericht in der Konsole.

(() => {
  const POLL_MS = 1500;
  const MAX_STORED = 300;
  const DEBUG = localStorage.getItem("ccuDebug") === "1";

  let unread = new Set();
  const busyBefore = new Map(); // Chat-ID -> war beim letzten Blick am Arbeiten?
  let lastCount = -1;
  let lastDebug = 0;

  // ---------- Chat-ID aus Links und Adresse ----------
  function idFromPath(pathname) {
    const m = /^\/code\/([^/?#]+)/.exec(pathname || "");
    if (!m) return null;
    const id = m[1];
    // echte Chat-IDs sind lang und enthalten Ziffern (z. B. session_01AbC...)
    if (id.length < 8 || !/\d/.test(id)) return null;
    return id;
  }

  function idFromLink(a) {
    try {
      return idFromPath(new URL(a.getAttribute("href"), location.origin).pathname);
    } catch (e) {
      return null;
    }
  }

  // ---------- "Arbeitet gerade?" erkennen ----------
  // Alle laufenden Endlos-Animationen der Seite (Ladekreise, Schimmer-Text usw.).
  // Pulsierende Punkte ("wartet auf dich") zählen NICHT als "arbeitet".
  function runningTargets() {
    const targets = [];
    let anims = [];
    try {
      anims = document.getAnimations();
    } catch (e) {
      return targets;
    }
    for (const an of anims) {
      if (an.playState !== "running" || !an.effect) continue;
      const timing = an.effect.getTiming ? an.effect.getTiming() : {};
      if (timing.iterations !== Infinity) continue;
      const name = an.animationName || "";
      if (/pulse|ping|blink|bounce/i.test(name)) continue;
      const t = an.effect.target;
      if (t) targets.push(t);
    }
    return targets;
  }

  function rowOf(a) {
    // Zeile = nächstes <li> oder Elternelement, solange darin nur dieser eine Chat steckt
    const candidates = [a.closest("li"), a.parentElement];
    for (const c of candidates) {
      if (!c) continue;
      const links = c.querySelectorAll('a[href*="/code/"]');
      if (links.length <= 1) return c;
    }
    return a;
  }

  // Laut gespeicherter Seite (04.12.2026) markiert claude.ai einen laufenden Chat so:
  //   <span data-session-status> Läuft</span>  im Link und  .df-tab-dot-running  daneben.
  const RUNNING_TEXT = /l(ä|ae)uft|running|working|arbeitet/i;

  function rowIsBusy(row, targets) {
    if (row.querySelector(".df-tab-dot-running")) return true;
    for (const s of row.querySelectorAll("[data-session-status]")) {
      if (RUNNING_TEXT.test(s.textContent || "")) return true;
    }
    if (row.matches('[aria-busy="true"]') ||
        row.querySelector('[aria-busy="true"], [role="progressbar"], .animate-spin, animateTransform')) {
      return true;
    }
    for (const t of targets) {
      if (row === t || row.contains(t)) return true;
    }
    return false;
  }

  // ---------- Speichern / Laden ----------
  function save() {
    const arr = Array.from(unread).slice(-MAX_STORED);
    chrome.storage.local.set({ unread: arr });
  }

  chrome.storage.local.get({ unread: [] }, (res) => {
    unread = new Set(res.unread || []);
    tick();
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.unread) {
      unread = new Set(changes.unread.newValue || []);
      render(document.querySelectorAll('a[href*="/code/"]'));
    }
  });

  // ---------- Hauptschleife ----------
  function tick() {
    const links = document.querySelectorAll('a[href*="/code/"]');
    const current = idFromPath(location.pathname);
    const looking = document.visibilityState === "visible" && document.hasFocus();
    const targets = runningTargets();

    // Zustand pro Chat sammeln (ein Chat kann mehrere Links haben)
    const busyNow = new Map();
    for (const a of links) {
      const id = idFromLink(a);
      if (!id) continue;
      const b = rowIsBusy(rowOf(a), targets);
      busyNow.set(id, (busyNow.get(id) || false) || b);
    }

    let changed = false;
    for (const [id, b] of busyNow) {
      const before = busyBefore.get(id);
      if (before === true && b === false) {
        // Chat ist gerade fertig geworden
        if (!(id === current && looking) && !unread.has(id)) {
          unread.add(id);
          changed = true;
        }
      }
      busyBefore.set(id, b);
    }

    // Offener Chat, den du gerade anschaust, gilt als gelesen
    if (current && looking && unread.has(current)) {
      unread.delete(current);
      changed = true;
    }

    if (changed) save();
    render(links);

    if (DEBUG && Date.now() - lastDebug > 5000) {
      lastDebug = Date.now();
      const busyIds = [...busyNow].filter(([, b]) => b).map(([id]) => id);
      console.log("[Ungelesen-Punkte]", {
        chatLinksGefunden: busyNow.size,
        arbeitenGerade: busyIds,
        ungelesen: [...unread],
        offenerChat: current,
        laufendeAnimationen: targets.length,
      });
    }
  }

  function render(links) {
    let count = 0;
    const seen = new Set();
    for (const a of links) {
      const id = idFromLink(a);
      if (!id) continue;
      const on = unread.has(id);
      if (on) {
        if (!a.hasAttribute("data-ccu-unread")) a.setAttribute("data-ccu-unread", "");
        if (!seen.has(id)) {
          seen.add(id);
          count++;
        }
      } else if (a.hasAttribute("data-ccu-unread")) {
        a.removeAttribute("data-ccu-unread");
      }
    }
    // gezählt werden alle gemerkten, auch wenn gerade nicht sichtbar
    count = Math.max(count, unread.size);

    // Zahl vorne im Tab-Titel, z. B. "(2) Claude"
    const base = document.title.replace(/^\(\d+\) /, "");
    const want = count > 0 ? `(${count}) ${base}` : base;
    if (document.title !== want) document.title = want;

    if (count !== lastCount) {
      lastCount = count;
      try {
        const p = chrome.runtime.sendMessage({ type: "ccu-count", count });
        if (p && p.catch) p.catch(() => {});
      } catch (e) {
        /* Erweiterung wurde neu geladen – egal */
      }
    }
  }

  setInterval(tick, POLL_MS);
  window.addEventListener("focus", tick);
  document.addEventListener("visibilitychange", tick);
})();
