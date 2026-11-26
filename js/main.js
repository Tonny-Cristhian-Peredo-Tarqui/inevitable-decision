(function () {
  "use strict";

  const M = window.DI_MEDIA;
  const audio = window.felineAudio;

  // ---------- DOM ----------
  const $ = (id) => document.getElementById(id);
  const header = $("header");
  const catCard = $("catCard");
  const dogCard = $("dogCard");
  const catBtn = $("catBtn");
  const dogBtn = $("dogBtn");
  const catImage = $("catImage");
  const dogImage = $("dogImage");
  const victoryImage = $("victoryImage");
  const tauntToast = $("tauntToast");
  const tauntText = $("tauntText");
  const victoryOverlay = $("victoryOverlay");
  const statsSummary = $("statsSummary");
  const replayPurrBtn = $("replayPurrBtn");
  const resetBtn = $("resetBtn");
  const confettiLayer = $("confetti-layer");

  // ---------- State ----------
  const DOG_MIN_SCALE = 0.07;
  const MEGA_AT = 5; // from this attempt on, the cat card takes (almost) the whole screen
  const state = {
    attempts: 0,
    won: false,
    dogScale: 1,
    catGrow: 1,
    catWidth: 0,
    catBase: { w: 0, h: 0, frameH: 0, pad: 0 },
    dogEvading: false,
    lastEvade: -1000,
    toastTimer: null,
    tauntQueue: [],
    pointer: { x: -9999, y: -9999 },
    cats: { list: [], i: 0 },
    dogs: { list: [], i: 0 }
  };

  // ---------- Placeholders (never show a broken image) ----------
  function placeholder(label, bg, fg) {
    const svg =
      "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300'>" +
      "<rect width='400' height='300' fill='" + bg + "'/>" +
      "<text x='200' y='175' font-family='Georgia,serif' font-weight='bold' font-size='72' " +
      "letter-spacing='8' text-anchor='middle' fill='" + fg + "'>" + label + "</text></svg>";
    return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
  }
  const CAT_PLACEHOLDER = placeholder("CAT", "#2a1d12", "#f59e0b");
  const DOG_PLACEHOLDER = placeholder("DOG", "#1e2530", "#94a3b8");
  catImage.src = CAT_PLACEHOLDER;
  dogImage.src = DOG_PLACEHOLDER;

  // ---------- Image gallery loading ----------
  function probe(url) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(true);
      img.onerror = () => resolve(false);
      img.src = url;
    });
  }

  async function onlyLoadable(urls) {
    const results = await Promise.all(urls.map(async (u) => ((await probe(u)) ? u : null)));
    return results.filter(Boolean);
  }

  async function buildGallery(local, remote, fallback) {
    let list = await onlyLoadable(local);
    if (!list.length) list = await onlyLoadable(remote);
    return list.length ? list : [fallback];
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  async function loadGalleries() {
    const [cats, dogs] = await Promise.all([
      buildGallery(M.LOCAL_CATS, M.REMOTE_CATS, CAT_PLACEHOLDER),
      buildGallery(M.LOCAL_DOGS, M.REMOTE_DOGS, DOG_PLACEHOLDER)
    ]);
    state.cats.list = shuffle(cats);
    state.dogs.list = shuffle(dogs);
    catImage.src = state.cats.list[0];
    dogImage.src = state.dogs.list[0];
  }

  function nextImage(group, imgEl) {
    if (!group.list.length) return;
    group.i = (group.i + 1) % group.list.length;
    imgEl.src = group.list[group.i];
  }

  // ---------- Messages (comparative/superlative highlighting) ----------
  function markup(text) {
    return text
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/\[c\](.*?)\[\/c\]/g, '<mark class="cmp">$1</mark>')
      .replace(/\[s\](.*?)\[\/s\]/g, '<mark class="sup">$1</mark>');
  }

  function nextTaunt() {
    // Every 4th attempt: a live message with the real numbers of the game
    if (state.attempts % 4 === 0) {
      const smaller = Math.round((1 - state.dogScale) * 100);
      const times = (state.catWidth / state.catBase.w).toFixed(1);
      return "The dog button is now " + smaller + "% [c]smaller[/c]. The cat card is " + times +
             "x [c]bigger[/c]. Numbers don't lie!";
    }
    if (!state.tauntQueue.length) state.tauntQueue = shuffle(M.TAUNTS);
    return state.tauntQueue.pop();
  }

  function showTaunt() {
    tauntText.innerHTML = markup(nextTaunt());
    tauntToast.classList.add("visible");
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => tauntToast.classList.remove("visible"), 3200);
  }

  // ---------- Cat card growth ----------
  function measureCat() {
    catCard.style.width = "";
    catCard.style.removeProperty("--grow");
    const frame = catCard.querySelector(".media-frame");
    const cs = getComputedStyle(catCard);
    state.catBase = {
      w: Math.max(catCard.offsetWidth, 1),
      h: Math.max(catCard.offsetHeight, 1),
      frameH: Math.max(frame.offsetHeight, 1),
      pad: parseFloat(cs.paddingLeft) || 0
    };
    state.catWidth = state.catBase.w;
  }

  function estimateCatHeight(w, grow) {
    const b = state.catBase;
    const extras = (b.h - b.frameH) * grow;
    const frameH = (w - 2 * b.pad) * (b.frameH / (b.w - 2 * b.pad));
    return extras + frameH;
  }

  function enterMega() {
    if (catCard.classList.contains("mega")) return;
    catCard.classList.add("mega");
    state.catWidth = Math.min(window.innerWidth * 0.94, 1100);
    catCard.style.setProperty("--grow", Math.min(2.2, state.catWidth / state.catBase.w).toFixed(3));
    header.classList.add("hide");
  }

  function growCat() {
    const b = state.catBase;
    header.classList.add("compact"); // hide badge/subtitle to free space

    if (state.attempts >= MEGA_AT) {
      enterMega();
      return;
    }

    state.catGrow *= 1.16;
    const maxByWidth = Math.max(b.w, window.innerWidth - 32);
    const available = Math.max(b.h, window.innerHeight - header.offsetHeight - 90);
    let w = Math.min(b.w * state.catGrow, maxByWidth);

    // Keep the whole card inside the screen height
    while (w > b.w && estimateCatHeight(w, w / b.w) > available) w *= 0.97;
    w = Math.max(w, b.w);

    state.catWidth = w;
    catCard.style.setProperty("--grow", (w / b.w).toFixed(3));
    catCard.style.width = Math.round(w) + "px";
    if (w / b.w > 1.2) header.classList.add("dim");
  }

  // ---------- Dog card evasion ----------
  function placeDogRandomly() {
    const w = dogCard.offsetWidth * state.dogScale;
    const h = dogCard.offsetHeight * state.dogScale;
    const pad = 12;
    const maxL = Math.max(pad, window.innerWidth - w - pad);
    const maxT = Math.max(pad, window.innerHeight - h - pad);
    const minDist = Math.min(280, Math.min(window.innerWidth, window.innerHeight) * 0.4);

    let best = null;
    for (let i = 0; i < 16; i++) {
      const left = pad + Math.random() * (maxL - pad);
      const top = pad + Math.random() * (maxT - pad);
      const dist = Math.hypot(left + w / 2 - state.pointer.x, top + h / 2 - state.pointer.y);
      if (!best || dist > best.dist) best = { left, top, dist };
      if (dist > minDist) break;
    }
    dogCard.style.left = Math.round(best.left) + "px";
    dogCard.style.top = Math.round(best.top) + "px";
  }

  function takeDogOutOfLayout() {
    if (state.dogEvading) return;
    const r = dogCard.getBoundingClientRect();
    dogCard.style.width = r.width + "px";
    dogCard.style.left = r.left + "px";
    dogCard.style.top = r.top + "px";
    dogCard.classList.add("evading");
    void dogCard.offsetWidth; // force reflow so the first jump is animated
    state.dogEvading = true;
  }

  function evadeDog(event) {
    if (state.won) return;
    if (event && event.cancelable) event.preventDefault();

    const now = performance.now();
    if (now - state.lastEvade < 180) return;
    state.lastEvade = now;

    state.attempts += 1;
    nextImage(state.dogs, dogImage);

    takeDogOutOfLayout();
    state.dogScale = Math.max(DOG_MIN_SCALE, state.dogScale * 0.84);
    dogCard.style.transform = "scale(" + state.dogScale + ")";
    placeDogRandomly();

    growCat();
    showTaunt();
  }

  // ---------- Victory ----------
  function spawnConfetti() {
    confettiLayer.innerHTML = "";
    const shapes = ["c-dot", "c-bar", "c-diamond"];
    const colors = ["#fcd34d", "#f59e0b", "#d97706", "#fdf6ec", "#7dd3fc"];
    for (let i = 0; i < 40; i++) {
      const s = document.createElement("span");
      s.className = "paw-confetti " + shapes[i % shapes.length];
      s.style.background = colors[i % colors.length];
      s.style.left = Math.random() * 100 + "vw";
      s.style.animationDuration = 2.2 + Math.random() * 2.4 + "s";
      s.style.animationDelay = Math.random() * 0.6 + "s";
      confettiLayer.appendChild(s);
    }
  }

  function chooseCats() {
    if (state.won) return;
    state.won = true;
    tauntToast.classList.remove("visible");

    statsSummary.innerHTML = markup(
      state.attempts === 0
        ? "First try! You made [s]the smartest[/s] choice possible."
        : "You made [s]the best[/s] choice after " + state.attempts + " failed attempt" +
          (state.attempts === 1 ? "" : "s") + ". Cats are [c]better[/c], aren't they?"
    );

    if (state.cats.list.length) {
      victoryImage.src = state.cats.list[(state.cats.i + 1) % state.cats.list.length];
    } else {
      victoryImage.src = CAT_PLACEHOLDER;
    }

    victoryOverlay.classList.add("active");
    victoryOverlay.setAttribute("aria-hidden", "false");
    spawnConfetti();
    audio.play();
    resetBtn.focus({ preventScroll: true });
  }

  function resetGame() {
    state.won = false;
    state.attempts = 0;
    state.dogScale = 1;
    state.catGrow = 1;
    state.dogEvading = false;
    state.tauntQueue = [];

    audio.stop();
    clearTimeout(state.toastTimer);
    tauntToast.classList.remove("visible");
    header.classList.remove("dim", "compact", "hide");
    catCard.classList.remove("mega");

    dogCard.classList.remove("evading");
    dogCard.style.cssText = "";
    measureCat();

    victoryOverlay.classList.remove("active");
    victoryOverlay.setAttribute("aria-hidden", "true");
    confettiLayer.innerHTML = "";
  }

  // ---------- Events ----------
  // Track the pointer so the dog never lands right under it
  function trackPointer(e) {
    state.pointer.x = e.clientX;
    state.pointer.y = e.clientY;
  }
  document.addEventListener("pointermove", trackPointer, { passive: true });
  document.addEventListener("pointerdown", trackPointer, { passive: true });

  // Cat photos change when the mouse touches the card
  catCard.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse" && !state.won) nextImage(state.cats, catImage);
  });

  // Dog: runs away when the cursor gets close, touches it, or the button is focused
  dogCard.addEventListener("pointerenter", evadeDog);
  dogCard.addEventListener("pointerdown", (e) => { if (e.pointerType !== "touch") evadeDog(e); });
  // Touch screens: preventDefault stops the "ghost click" that could land on the cat card
  dogCard.addEventListener("touchstart", evadeDog, { passive: false });
  dogBtn.addEventListener("click", evadeDog);
  dogBtn.addEventListener("focus", evadeDog);

  document.addEventListener("pointermove", (e) => {
    if (state.won || e.pointerType !== "mouse") return;
    const r = dogCard.getBoundingClientRect();
    const margin = 70;
    if (
      e.clientX > r.left - margin && e.clientX < r.right + margin &&
      e.clientY > r.top - margin && e.clientY < r.bottom + margin
    ) {
      evadeDog();
    }
  }, { passive: true });

  // Cat: victory
  catBtn.addEventListener("click", (e) => { e.stopPropagation(); chooseCats(); });
  catCard.addEventListener("click", chooseCats);

  replayPurrBtn.addEventListener("click", () => audio.play());
  resetBtn.addEventListener("click", resetGame);

  // Keep everything inside the screen if the window changes size
  let resizeTimer = null;
  let lastW = window.innerWidth;
  let lastH = window.innerHeight;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const sameWidth = window.innerWidth === lastW;
      const smallHeightChange = Math.abs(window.innerHeight - lastH) < 140;
      lastW = window.innerWidth;
      lastH = window.innerHeight;

      // The mobile address bar hiding/showing changes only the height: ignore it
      if (sameWidth && smallHeightChange) {
        if (state.dogEvading) placeDogRandomly();
        return;
      }
      if (state.won || catCard.classList.contains("mega")) {
        if (state.dogEvading) placeDogRandomly();
        return;
      }
      const grow = state.catGrow;
      measureCat();
      if (grow > 1) {
        state.catGrow = grow / 1.16;
        growCat();
      }
      if (state.dogEvading) placeDogRandomly();
    }, 200);
  });

  // ---------- Start ----------
  measureCat();
  loadGalleries();
  window.addEventListener("load", () => { if (state.attempts === 0 && !state.won) measureCat(); });
})();
