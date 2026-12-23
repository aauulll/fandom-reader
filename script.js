(() => {
  "use strict";

  /* Helpers */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  const store = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage penuh / diblokir */ }
    },
    remove(key) {
      try { localStorage.removeItem(key); } catch { /* abaikan */ }
    }
  };

  const RACES = [
    { id: "r01", gp: "Australian GP",         flag: "🇦🇺", date: "2026-03-08", grid: 5,  pos: 0,  points: 0,  note: "DNS (tidak start di race utama)." },
    { id: "r02", gp: "Chinese GP",            flag: "🇨🇳", date: "2026-03-15", grid: 5,  pos: 0,  points: 0,  note: "DNS di race utama (3 pts dari sesi lain)." },
    { id: "r03", gp: "Japanese GP",           flag: "🇯🇵", date: "2026-03-29", grid: 3,  pos: 2,  points: 18, note: "Podium P2 di Suzuka." },
    { id: "r04", gp: "Miami GP",              flag: "🇺🇸", date: "2026-05-03", grid: 7,  pos: 3,  points: 15, note: "Podium P3 (total 22 pts pekan itu)." },
    { id: "r05", gp: "Canadian GP",           flag: "🇨🇦", date: "2026-05-24", grid: 4,  pos: 11, points: 0,  note: "Finis P11 di Montreal (5 pts pekan itu)." },
    { id: "r06", gp: "Monaco GP",             flag: "🇲🇨", date: "2026-06-07", grid: 7,  pos: 4,  points: 12, note: "Finis P4 di Monte Carlo." },
    { id: "r07", gp: "Barcelona-Catalunya GP",flag: "🇪🇸", date: "2026-06-14", grid: 7,  pos: 5,  points: 10, note: "Finis P5 di Barcelona." },
    { id: "r08", gp: "Austrian GP",           flag: "🇦🇹", date: "2026-06-28", grid: 7,  pos: 4,  points: 12, note: "Finis P4 di Red Bull Ring." },
    { id: "r09", gp: "British GP",            flag: "🇬🇧", date: "2026-07-05", grid: 8,  pos: 11, points: 0,  note: "Finis P11 di Silverstone (2 pts pekan itu)." },
    { id: "r10", gp: "Belgian GP",            flag: "🇧🇪", date: "2026-07-19", grid: 6,  pos: 5,  points: 10, note: "Finis P5 di Spa-Francorchamps." },
    { id: "r11", gp: "Hungarian GP",          flag: "🇭🇺", date: "2026-07-26", grid: 3,  pos: 0,  points: 0,  note: "DNF di Hungaroring." },
    { id: "r12", gp: "Dutch GP",              flag: "🇳🇱", date: "2026-08-23", grid: 4,  pos: 6,  points: 8,  note: "Finis P6 di Zandvoort (12 pts pekan itu)." },
    { id: "r13", gp: "Italian GP",            flag: "🇮🇹", date: "2026-09-06", grid: 6,  pos: 5,  points: 10, note: "Finis P5 di Monza." },
    { id: "r14", gp: "Spanish GP (Madrid)",     flag: "🇪🇸", date: "2026-09-13", grid: 7,  pos: 8,  points: 4,  note: "Finis P8 di Madring." },
    { id: "r15", gp: "Azerbaijan GP",         flag: "🇦🇿", date: "2026-09-26", grid: 3,  pos: 13, points: 0,  note: "Finis P13 di Baku." },
    { id: "r16", gp: "Bahrain GP (Sepang)",     flag: "🇧🇭", date: "2026-10-04", grid: 6,  pos: 6,  points: 8,  note: "Finis P6 di Sepang." },
    { id: "r17", gp: "Singapore GP",          flag: "🇸🇬", date: "2026-10-11", grid: 6,  pos: 5,  points: 10, note: "Finis P5 di Marina Bay." },
    { id: "r18", gp: "United States GP",      flag: "🇺🇸", date: "2026-10-25", grid: 7,  pos: 7,  points: 6,  note: "Finis P7 di Austin." },
    { id: "r19", gp: "Mexico City GP",        flag: "🇲🇽", date: "2026-11-01", grid: 12, pos: 13, points: 0,  note: "Finis P13 di Autódromo Hermanos Rodríguez." },
    { id: "r20", gp: "Brazilian GP",          flag: "🇧🇷", date: "2026-11-08", grid: 10, pos: 6,  points: 8,  note: "Finis P6 di Interlagos." },
    { id: "r21", gp: "Las Vegas GP",          flag: "🇺🇸", date: "2026-11-21", grid: 17, pos: 3,  points: 15, note: "Comeback podium P3 dari P17." },
    { id: "r22", gp: "Qatar GP",              flag: "🇶🇦", date: "2026-11-29", grid: 4,  pos: 3,  points: 15, note: "Podium P3 di Lusail." },
    { id: "r23", gp: "Abu Dhabi GP",          flag: "🇦🇪", date: "2026-12-06", grid: 5,  pos: 2,  points: 18, note: "Penutup musim P2 di Yas Marina." }
  ];

  const QUOTES = [
    { text: "Stop telling me to ****ing be careful.", meta: "Team radio · Las Vegas GP 2026" },
    { text: "Stop telling me useless shit.", meta: "Team radio · Abu Dhabi GP 2026" },
    { text: "I mean, we said that a slow pit stop was part of racing. I don't really get what's changed here. But if you really want to do it, then I'll do it.", meta: "Team radio · Italian GP 2025" },
    { text: "Alpine still manages to find a way to fuck me over all these years later.", meta: "Team radio · Austrian GP 2025" },
    { text: "Yep, move of a world champion that one.", meta: "Team radio · komentar sarkastik di lintasan" },
    { text: "It is always a nice confidence booster when you come out on top, because you are racing against the best of the best, but you can't get caught up in it.", meta: "Wawancara McLaren · 2025" },
    { text: "I understand that, without my agreement...", meta: "Pernyataan ikonik · Alpine Fiasco 2022" }
  ];

  /* Navbar */
  const navToggle = $("#navToggle");
  const navLinks = $("#navLinks");

  function setMenu(open) {
    navLinks.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
  }
  navToggle.addEventListener("click", () => setMenu(!navLinks.classList.contains("is-open")));
  $$("a", navLinks).forEach(a => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });

  // Highlight link aktif sesuai section yang terlihat
  const sectionIds = $$("a", navLinks).map(a => a.getAttribute("href").slice(1));
  const navObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      $$("a", navLinks).forEach(a =>
        a.classList.toggle("active", a.getAttribute("href") === `#${entry.target.id}`)
      );
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  sectionIds.forEach(id => { const el = document.getElementById(id); if (el) navObserver.observe(el); });

  /* Reveal on scroll */
  $$(".section-head, .stat-card, .radio, .game").forEach(el => el.classList.add("reveal"));
  const revealObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  $$(".reveal").forEach(el => revealObserver.observe(el));

  /* Career Telemetry: counter */
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function animateCounter(el) {
    const target = Number(el.dataset.target);
    const format = el.dataset.format === "id" ? n => n.toLocaleString("id-ID") : n => String(n);
    if (reduceMotion) { el.textContent = format(target); return; }

    const duration = 1600;
    const start = performance.now();
    const easeOut = t => 1 - Math.pow(1 - t, 3);

    function frame(now) {
      const progress = Math.min((now - start) / duration, 1);
      el.textContent = format(Math.round(target * easeOut(progress)));
      if (progress < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  const counterObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.6 });
  $$(".stat-value").forEach(el => counterObserver.observe(el));

  /* Race Tracker */
  const WATCH_KEY = "op81_watched";
  const raceList = $("#raceList");
  const watchedCount = $("#watchedCount");
  let activeFilter = "all";
  let watched = new Set(store.get(WATCH_KEY, []));

  const formatDate = iso =>
    new Date(iso + "T00:00:00").toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });

  function matchesFilter(race) {
    if (activeFilter === "wins") return race.pos === 1;
    if (activeFilter === "podiums") return race.pos <= 3;
    return true;
  }

  function renderRaces() {
    const visible = RACES.filter(matchesFilter);

    if (!visible.length) {
      raceList.innerHTML = `<li class="empty-state">Belum ada balapan untuk filter ini.</li>`;
    } else {
      raceList.innerHTML = visible.map(r => {
        const classes = [
          "race-item",
          r.pos === 1 ? "is-win" : "",
          r.pos <= 3 ? "is-podium" : "",
          watched.has(r.id) ? "is-watched" : ""
        ].filter(Boolean).join(" ");

        return `
          <li class="${classes}">
            <span class="race-pos" aria-label="Posisi finis ${r.pos}">P${r.pos}</span>
            <div class="race-info">
              <h3>${r.flag} ${r.gp}</h3>
              <p>${formatDate(r.date)} · Grid P${r.grid} · ${r.note}</p>
            </div>
            <span class="race-points"><b>+${r.points}</b> poin</span>
            <label class="watch-toggle">
              <input type="checkbox" data-id="${r.id}" ${watched.has(r.id) ? "checked" : ""} />
              Sudah Nonton
            </label>
          </li>`;
      }).join("");
    }

    const total = RACES.length;
    const done = RACES.filter(r => watched.has(r.id)).length;
    watchedCount.innerHTML = `Ditonton: <strong>${done}</strong> / ${total} balapan`;
  }

  raceList.addEventListener("change", e => {
    const input = e.target.closest("input[type='checkbox'][data-id]");
    if (!input) return;
    input.checked ? watched.add(input.dataset.id) : watched.delete(input.dataset.id);
    store.set(WATCH_KEY, [...watched]);
    renderRaces();
  });

  $$("#tracker .chip").forEach(chip => {
    chip.addEventListener("click", () => {
      activeFilter = chip.dataset.filter;
      $$("#tracker .chip").forEach(c => {
        const on = c === chip;
        c.classList.toggle("is-active", on);
        c.setAttribute("aria-pressed", String(on));
      });
      renderRaces();
    });
  });

  renderRaces();

  /* Team Radio Check */
  const radioBtn = $("#radioBtn");
  const radioBox = $(".radio-quote");
  const radioText = $("#radioText");
  const radioMeta = $("#radioMeta");
  const waveform = $("#waveform");
  let quoteIndex = -1;
  let waveTimer = null;

  // Variasi tinggi & delay tiap bar gelombang suara
  $$("span", waveform).forEach((bar, i) => {
    bar.style.setProperty("--i", i);
    bar.style.setProperty("--h", `${14 + Math.round(Math.random() * 34)}px`);
  });

  function nextQuote() {
    let next;
    do { next = Math.floor(Math.random() * QUOTES.length); }
    while (QUOTES.length > 1 && next === quoteIndex);
    quoteIndex = next;

    const q = QUOTES[quoteIndex];
    radioText.textContent = `“${q.text}”`;
    radioMeta.textContent = `— ${q.meta}`;

    // Restart animasi ganti teks
    radioBox.classList.remove("is-swapping");
    void radioBox.offsetWidth;
    radioBox.classList.add("is-swapping");

    // Gelombang suara aktif sebentar
    waveform.classList.add("is-active");
    clearTimeout(waveTimer);
    waveTimer = setTimeout(() => waveform.classList.remove("is-active"), 1800);
  }
  radioBtn.addEventListener("click", nextQuote);

  /* Lights Out Reaction Test */
  const BEST_KEY = "op81_best_reaction";
  const gantry = $("#gantry");
  const cols = $$(".light-col", gantry);
  const gameBtn = $("#gameBtn");
  const gameStatus = $("#gameStatus");
  const gameTime = $("#gameTime");
  const bestScoreEl = $("#bestScore");
  const resetBest = $("#resetBest");

  // idle -> sequence -> waiting -> go -> idle
  let state = "idle";
  let timers = [];
  let goTimestamp = 0;

  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
  const setLights = count => cols.forEach((c, i) => c.classList.toggle("on", i < count));

  function setStatus(text, mode = "") {
    gameStatus.textContent = text;
    gameStatus.className = "game-status" + (mode ? ` is-${mode}` : "");
  }

  function renderBest() {
    const best = store.get(BEST_KEY, null);
    bestScoreEl.textContent = typeof best === "number" ? `${best} ms` : "—";
  }

  function startRound() {
    clearTimers();
    state = "sequence";
    setLights(0);
    gameTime.textContent = "— ms";
    setStatus("Lampu menyala... tahan jarimu.");
    gameBtn.textContent = "Tunggu...";

    // 5 lampu menyala satu per satu (tiap 800 ms)
    for (let i = 1; i <= 5; i++) {
      timers.push(setTimeout(() => {
        setLights(i);
        if (i === 5) {
          state = "waiting";
          // Lampu padam setelah jeda acak 0.8 – 3.2 detik
          const delay = 800 + Math.random() * 2400;
          timers.push(setTimeout(lightsOut, delay));
        }
      }, i * 800));
    }
  }

  function lightsOut() {
    setLights(0);
    state = "go";
    goTimestamp = performance.now();
    setStatus("LIGHTS OUT! KLIK SEKARANG!", "go");
    gameBtn.textContent = "KLIK!";
  }

  function finishRound(message, mode, timeText) {
    clearTimers();
    state = "idle";
    setStatus(message, mode);
    gameTime.textContent = timeText;
    gameBtn.textContent = "Coba Lagi";
  }

  function jumpStart() {
    setLights(0);
    finishRound("JUMP START! Kamu bereaksi sebelum lampu padam.", "bad", "Jump Start");
  }

  function recordReaction() {
    const ms = Math.round(performance.now() - goTimestamp);
    const best = store.get(BEST_KEY, null);
    const isBest = typeof best !== "number" || ms < best;
    if (isBest) store.set(BEST_KEY, ms);

    let rating = "Masih bisa lebih cepat.";
    if (ms < 200) rating = "Luar biasa! Refleks kelas F1.";
    else if (ms < 250) rating = "Sangat cepat!";
    else if (ms < 320) rating = "Solid, di atas rata-rata.";

    finishRound(isBest ? `Rekor baru! ${rating}` : rating, "go", `${ms} ms`);
    renderBest();
  }

  gameBtn.addEventListener("click", () => {
    switch (state) {
      case "idle": startRound(); break;
      case "sequence":
      case "waiting": jumpStart(); break;
      case "go": recordReaction(); break;
    }
  });

  resetBest.addEventListener("click", () => {
    store.remove(BEST_KEY);
    renderBest();
  });

  renderBest();

  /* Moment & Meme Vault */
  const FAV_KEY = "op81_vault_favs";

  const CATEGORY = {
    deadpan: { label: "Deadpan", colors: ["#06302D", "#00D2BE"] },
    wins:    { label: "Wins",    colors: ["#5C2B00", "#FF8000"] },
    memes:   { label: "Memes",   colors: ["#2A1850", "#FF8000"] }
  };

  // teks besar di ilustrasi placeholder (maks. 3 karakter)
  const MOMENTS = [
    { id: "m01", cat: "deadpan", glyph: ":|",  title: "The Poker Face",        caption: "Podium beres, ekspresi tetap datar kayak telemetri." },
    { id: "m02", cat: "deadpan", glyph: "OK",  title: "Zero Drama Radio",      caption: "Balasan singkat di pit radio, lanjut push." },
    { id: "m03", cat: "deadpan", glyph: "...", title: "Interview Mode",        caption: "Jawaban padat, tatapan lurus, nol basa-basi." },
    { id: "m04", cat: "wins",    glyph: "P1",  title: "Papaya Front Row",      caption: "Berburu posisi terdepan bareng McLaren." },
    { id: "m05", cat: "wins",    glyph: "81",  title: "Number 81 Archive",     caption: "Koleksi momen terbaik dari era #81." },
    { id: "m06", cat: "wins",    glyph: "P2",  title: "Yas Marina Finale",     caption: "Menutup musim 2026 dengan podium P2 di Abu Dhabi." },
    { id: "m07", cat: "memes",   glyph: "P17", title: "Vegas Recovery",        caption: "Dari P17 di grid sampai naik podium P3 di Las Vegas." },
    { id: "m08", cat: "memes",   glyph: "0°",  title: "Ice in the Veins",      caption: "Trek panas, ban kerja keras, kepala tetap dingin." },
    { id: "m09", cat: "memes",   glyph: "GO",  title: "Lights Out, Brain On",  caption: "Lampu padam, refleks jalan, sisanya urusan strategi." }
  ];


  const vaultGrid = $("#vaultGrid");
  const vaultCount = $("#vaultCount");
  const modal = $("#vaultModal");
  const modalArt = $("#modalArt");
  const modalBadge = $("#modalBadge");
  const modalTitle = $("#modalTitle");
  const modalCaption = $("#modalCaption");
  const modalFav = $("#modalFav");
  const modalCopy = $("#modalCopy");
  const modalPrev = $("#modalPrev");
  const modalNext = $("#modalNext");
  const modalPos = $("#modalPos");
  const modalClose = $("#modalClose");

  let vaultFilter = "all";
  let favs = new Set(store.get(FAV_KEY, []));
  let modalList = [];
  let modalIndex = 0;
  let lastFocus = null;

  const visibleMoments = () => MOMENTS.filter(m =>
    vaultFilter === "all" ? true :
    vaultFilter === "fav" ? favs.has(m.id) :
    m.cat === vaultFilter
  );

  // Ilustrasi placeholder: gradient + garis miring + glyph outline (tanpa gambar eksternal)
  function artSVG(m, uid) {
    const [c1, c2] = CATEGORY[m.cat].colors;
    const fontSize = m.glyph.length > 2 ? 120 : 170;
    return `
      <svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Ilustrasi placeholder: ${m.title}">
        <defs>
          <linearGradient id="g-${uid}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/>
          </linearGradient>
        </defs>
        <rect width="400" height="300" fill="url(#g-${uid})"/>
        <g fill="#fff" opacity="0.13">
          <polygon points="270,0 310,0 190,300 150,300"/>
          <polygon points="322,0 336,0 216,300 202,300"/>
        </g>
        <text x="200" y="${m.glyph.length > 2 ? 190 : 215}" text-anchor="middle" font-family="Space Grotesk, Arial, sans-serif" font-weight="700" font-size="${fontSize}" fill="none" stroke="#fff" stroke-opacity="0.4" stroke-width="3">${m.glyph}</text>
        <text x="16" y="284" font-family="Space Grotesk, Arial, sans-serif" font-size="12" letter-spacing="2" fill="#fff" opacity="0.55">OP81 · PLACEHOLDER</text>
      </svg>`;
  }

  function renderVault() {
    const list = visibleMoments();

    vaultGrid.innerHTML = list.length ? list.map(m => {
      const isFav = favs.has(m.id);
      return `
        <li class="vault-card">
          <button class="vault-open" type="button" data-open="${m.id}" aria-label="Buka pratinjau: ${m.title}">
            <span class="vault-art">${artSVG(m, "c-" + m.id)}<span class="badge badge-${m.cat}">${CATEGORY[m.cat].label}</span></span>
            <span class="vault-meta">
              <span class="vault-title">${m.title}</span>
              <span class="vault-caption">${m.caption}</span>
            </span>
          </button>
          <button class="fav-btn ${isFav ? "is-fav" : ""}" type="button" data-fav="${m.id}" aria-pressed="${isFav}" aria-label="Favorit: ${m.title}">${isFav ? "♥" : "♡"}</button>
        </li>`;
    }).join("") : `<li class="empty-state">${vaultFilter === "fav" ? "Belum ada favorit. Tekan ♡ pada sebuah kartu." : "Belum ada momen di kategori ini."}</li>`;

    vaultCount.innerHTML = `<strong>${list.length}</strong> momen · <strong>${favs.size}</strong> favorit`;
  }

  function toggleFav(id) {
    favs.has(id) ? favs.delete(id) : favs.add(id);
    store.set(FAV_KEY, [...favs]);
    renderVault();
    if (!modal.hidden) syncModalFav();
  }

  /* Modal */
  function syncModalFav() {
    const isFav = favs.has(modalList[modalIndex].id);
    modalFav.textContent = `${isFav ? "♥" : "♡"} Favorit`;
    modalFav.setAttribute("aria-pressed", String(isFav));
  }

  function fillModal() {
    const m = modalList[modalIndex];
    modalArt.innerHTML = artSVG(m, "m-" + m.id);
    modalBadge.textContent = CATEGORY[m.cat].label;
    modalBadge.className = `badge badge-${m.cat}`;
    modalTitle.textContent = m.title;
    modalCaption.textContent = m.caption;
    modalPos.textContent = `${modalIndex + 1} / ${modalList.length}`;
    modalPrev.disabled = modalNext.disabled = modalList.length < 2;
    modalCopy.textContent = "Salin Caption";
    syncModalFav();
  }

  function openModal(id) {
    modalList = visibleMoments();
    modalIndex = Math.max(0, modalList.findIndex(m => m.id === id));
    lastFocus = document.activeElement;
    fillModal();
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    modalClose.focus();
  }

  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function stepModal(dir) {
    modalIndex = (modalIndex + dir + modalList.length) % modalList.length;
    fillModal();
  }

  async function copyCaption() {
    const m = modalList[modalIndex];
    const text = `${m.title} — ${m.caption} #OP81`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback untuk konteks non-secure (mis. file://)
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch { /* abaikan */ }
      ta.remove();
    }
    modalCopy.textContent = "Tersalin ✓";
    setTimeout(() => { modalCopy.textContent = "Salin Caption"; }, 1600);
  }

  /* Events */
  vaultGrid.addEventListener("click", e => {
    const favBtn = e.target.closest("[data-fav]");
    if (favBtn) {
      const id = favBtn.dataset.fav;
      toggleFav(id);
      const again = vaultGrid.querySelector(`[data-fav="${id}"]`);
      if (again) again.focus();
      return;
    }
    const openBtn = e.target.closest("[data-open]");
    if (openBtn) openModal(openBtn.dataset.open);
  });

  $$("#vaultFilters .chip").forEach(chip => {
    chip.addEventListener("click", () => {
      vaultFilter = chip.dataset.vfilter;
      $$("#vaultFilters .chip").forEach(c => {
        const on = c === chip;
        c.classList.toggle("is-active", on);
        c.setAttribute("aria-pressed", String(on));
      });
      renderVault();
    });
  });

  $("#vaultRandom").addEventListener("click", () => {
    const list = visibleMoments();
    if (list.length) openModal(list[Math.floor(Math.random() * list.length)].id);
  });

  modal.addEventListener("click", e => { if (e.target.closest("[data-close]")) closeModal(); });
  modalPrev.addEventListener("click", () => stepModal(-1));
  modalNext.addEventListener("click", () => stepModal(1));
  modalFav.addEventListener("click", () => toggleFav(modalList[modalIndex].id));
  modalCopy.addEventListener("click", copyCaption);

  document.addEventListener("keydown", e => {
    if (modal.hidden) return;
    if (e.key === "Escape") { closeModal(); return; }
    if (e.key === "ArrowLeft" && modalList.length > 1) { stepModal(-1); return; }
    if (e.key === "ArrowRight" && modalList.length > 1) { stepModal(1); return; }
    if (e.key === "Tab") {
      // Jaga fokus tetap di dalam modal
      const items = $$("button:not([disabled])", modal);
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  renderVault();
})();