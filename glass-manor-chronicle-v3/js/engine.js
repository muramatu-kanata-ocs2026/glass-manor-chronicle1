/* =========================================================
   『雨夜の硝子館 〜紅い鐘と四つの密室〜』v3 本格推理エディション
   Cross-Examination, 2-Clue Combo, Logic Clock & Visual Novel Engine
   ========================================================= */
(() => {
  "use strict";

  const SAVE_PREFIX = "glass_manor_chronicle_v3_slot_";
  const Data = window.GameData;
  const Assets = window.GameAssets;
  const Audio = window.GameAudio;

  /* -------------------------------------------------------
     天候 Canvas（雨粒＆遠雷）
     ------------------------------------------------------- */
  const Weather = {
    canvas: null,
    ctx: null,
    drops: [],
    intensity: 0.9,
    lightningAlpha: 0,
    nextLightning: 260,

    init(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.resize();
      window.addEventListener("resize", () => this.resize());
      for (let i = 0; i < 120; i++) this.drops.push(this.newDrop());
      this.tick();
    },

    resize() {
      const rect = this.canvas.parentElement.getBoundingClientRect();
      this.canvas.width = rect.width;
      this.canvas.height = rect.height;
    },

    newDrop() {
      return {
        x: Math.random() * 1400,
        y: Math.random() * 780,
        len: 14 + Math.random() * 20,
        speed: 10 + Math.random() * 8,
        alpha: 0.12 + Math.random() * 0.24
      };
    },

    setIntensity(v) {
      this.intensity = v;
      Audio.setRainLevel(v);
    },

    tick() {
      const { ctx, canvas } = this;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (this.intensity > 0.01) {
        ctx.strokeStyle = "rgba(195, 220, 255, 0.45)";
        ctx.lineWidth = 1;
        const count = Math.floor(this.drops.length * this.intensity);
        for (let i = 0; i < count; i++) {
          const d = this.drops[i];
          ctx.globalAlpha = d.alpha * this.intensity;
          ctx.beginPath();
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(d.x - d.len * 0.22, d.y + d.len);
          ctx.stroke();
          d.x -= d.speed * 0.22;
          d.y += d.speed;
          if (d.y > canvas.height + 24 || d.x < -24) {
            d.x = Math.random() * (canvas.width + 220);
            d.y = -25;
          }
        }
        ctx.globalAlpha = 1;

        this.nextLightning--;
        if (this.nextLightning <= 0) {
          this.lightningAlpha = 0.20 * this.intensity;
          this.nextLightning = 320 + Math.floor(Math.random() * 440);
        }
        if (this.lightningAlpha > 0.005) {
          ctx.fillStyle = `rgba(215, 232, 255, ${this.lightningAlpha})`;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          this.lightningAlpha *= 0.85;
        }
      }
      requestAnimationFrame(() => this.tick());
    }
  };

  /* -------------------------------------------------------
     ゲーム状態
     ------------------------------------------------------- */
  const State = {
    difficulty: "hard", // hard | normal
    mode: "title",
    chapterId: 0,
    location: "manor",
    clues: new Set(),
    testimonies: new Set(),
    backlog: [],
    insight: 3,
    maxInsight: 3,
    totalMistakes: 0,
    deductionStep: 0,
    // Deduction sub-states
    currentStepObj: null,
    ceIndex: 0,
    ceUnlocked: new Set(),
    cePresenting: false,
    comboSelection: [],
    evidenceFilter: "all", // all | 1 | 2 | 3
    // Script player
    scriptQueue: [],
    scriptIndex: 0,
    onScriptDone: null,
    typingTimer: null,
    autoTimer: null,
    isTyping: false,
    autoPlay: false,
    currentText: "",
    activeTab: "clues",
    activeGalleryTab: "chars",
    saveModalMode: "save",
    slotState: { left: null, center: null, right: null }
  };

  const DOM = {};

  function cacheDOM() {
    const ids = [
      "game-stage", "scene-bg", "scene-tint", "weather-canvas", "flash-overlay",
      "char-slot-left", "char-slot-center", "char-slot-right",
      "hotspots-layer", "suspect-overlay", "suspect-grid",
      "hud", "chapter-badge", "diff-badge", "location-label",
      "progress-pill", "clue-count", "clue-total", "testimony-count", "testimony-total",
      "insight-gauge", "insight-lamps",
      "btn-notebook", "btn-backlog", "btn-save", "btn-audio",
      "explore-bar", "explore-hint", "explore-actions",
      "deduction-panel", "deduction-tag", "deduction-mode-tag", "deduction-step-label",
      "deduction-prompt", "deduction-subhint", "btn-deduction-hint", "btn-deduction-notebook",
      "cross-exam-area", "ce-speaker", "ce-dots", "ce-counter", "ce-text", "ce-new-badge",
      "btn-ce-prev", "btn-ce-press", "btn-ce-present", "btn-ce-next",
      "combo-bar", "combo-slot-1", "combo-slot-2", "btn-combo-clear", "btn-combo-submit",
      "evidence-picker-area", "evidence-filter-bar", "btn-ce-cancel-present", "deduction-options",
      "logic-input-area", "logic-label", "logic-text-input", "btn-logic-submit",
      "dialogue-box", "speaker-name", "speaker-role", "dialogue-text",
      "btn-auto", "btn-skip-text",
      "cutin-banner", "cutin-sub", "cutin-main",
      "chapter-card", "cc-en", "cc-num", "cc-title", "cc-lead",
      "toast", "toast-label", "toast-title",
      "title-screen", "btn-diff-hard", "btn-diff-normal",
      "btn-start-new", "btn-continue", "btn-chapters", "btn-gallery", "asset-status-badge",
      "notebook-modal", "notebook-content",
      "backlog-modal", "backlog-content",
      "save-modal", "save-modal-title", "save-slots",
      "chapter-modal", "chapter-list",
      "gallery-modal", "gallery-content",
      "ending-screen", "ending-tag", "ending-title", "ending-summary", "ending-stats",
      "btn-retry-showdown", "btn-replay"
    ];
    ids.forEach((id) => (DOM[id] = document.getElementById(id)));
  }

  function getChapter(id = State.chapterId) {
    return Data.CHAPTERS.find((c) => c.id === id) || Data.CHAPTERS[0];
  }

  function setDifficulty(diff) {
    State.difficulty = diff === "normal" ? "normal" : "hard";
    DOM["btn-diff-hard"].classList.toggle("active", State.difficulty === "hard");
    DOM["btn-diff-normal"].classList.toggle("active", State.difficulty === "normal");
    DOM["diff-badge"].textContent = State.difficulty === "hard" ? "HARD" : "NORMAL";
    DOM["diff-badge"].classList.toggle("normal", State.difficulty === "normal");
  }

  /* -------------------------------------------------------
     背景・立ち絵（表情差分切替対応）・演出制御
     ------------------------------------------------------- */
  function setScene(bgKey, weather = 0.35, tint = "") {
    State.location = bgKey;
    Assets.renderBackground(DOM["scene-bg"], bgKey);
    DOM["scene-tint"].className = tint || "";
    Weather.setIntensity(weather);
    DOM["location-label"].textContent = Data.LOCATIONS[bgKey] || "";
  }

  function clearCharacters() {
    ["left", "center", "right"].forEach((s) => {
      const el = DOM[`char-slot-${s}`];
      el.className = "char-slot";
      el.innerHTML = "";
      State.slotState[s] = null;
    });
  }

  function exprBadgeHTML(expr) {
    if (expr === "surprised") return `<span class="expr-badge shock">！？</span>`;
    if (expr === "nervous") return `<span class="expr-badge sweat">💧</span>`;
    if (expr === "breakdown") return `<span class="expr-badge dark">💢</span>`;
    return "";
  }

  function renderCharacters(line) {
    let list = line.chars;
    if (!list && line.speaker && Data.CHARACTERS[line.speaker]) {
      list = [{ id: line.speaker, slot: line.slot || "center", expr: line.expr || "normal" }];
    }

    const activeSlots = new Set();
    if (list && list.length > 0) {
      list.forEach((c) => {
        const slot = c.slot || "center";
        const slotEl = DOM[`char-slot-${slot}`];
        if (!slotEl || !Data.CHARACTERS[c.id]) return;

        activeSlots.add(slot);
        const expr = c.expr || "normal";
        const isSpeaker = !line.speaker || line.speaker === c.id;
        const sprite = Assets.renderCharacter(c.id, expr);
        const needBadge = isSpeaker && !sprite.hasExprSprite && expr !== "normal" && expr !== "serious";

        const sig = `${c.id}:${sprite.url || "svg"}:${needBadge ? expr : ""}`;
        if (State.slotState[slot] !== sig) {
          slotEl.innerHTML = sprite.html + (needBadge ? exprBadgeHTML(expr) : "");
          State.slotState[slot] = sig;
        }

        const exprClass = isSpeaker && expr ? `expr-${expr}` : "";
        slotEl.className = `char-slot visible ${isSpeaker ? "active-speaker" : "dimmed"}`;
        if (exprClass) {
          void slotEl.offsetWidth;
          slotEl.classList.add(exprClass);
        }
      });
    }

    ["left", "center", "right"].forEach((s) => {
      if (!activeSlots.has(s)) {
        const el = DOM[`char-slot-${s}`];
        el.className = "char-slot";
        el.innerHTML = "";
        State.slotState[s] = null;
      }
    });
  }

  function triggerEffect(effect) {
    if (effect === "impact") {
      Audio.playImpact();
      DOM["flash-overlay"].className = "flash-white";
      DOM["game-stage"].classList.add("shake");
      setTimeout(() => {
        DOM["flash-overlay"].className = "";
        DOM["game-stage"].classList.remove("shake");
      }, 430);
    } else if (effect === "crimson") {
      Audio.playImpact();
      DOM["flash-overlay"].className = "flash-crimson";
      DOM["game-stage"].classList.add("shake");
      setTimeout(() => {
        DOM["flash-overlay"].className = "";
        DOM["game-stage"].classList.remove("shake");
      }, 520);
    } else if (effect === "bell") {
      Audio.playBell();
      DOM["flash-overlay"].className = "flash-crimson";
      setTimeout(() => (DOM["flash-overlay"].className = ""), 480);
    }
  }

  function showCutin(sub, main) {
    DOM["cutin-sub"].textContent = sub;
    DOM["cutin-main"].textContent = main;
    DOM["cutin-banner"].classList.remove("hidden");
    clearTimeout(State.cutinTimer);
    State.cutinTimer = setTimeout(() => DOM["cutin-banner"].classList.add("hidden"), 950);
  }

  function showToast(label, title) {
    DOM["toast-label"].textContent = label;
    DOM["toast-title"].textContent = title;
    DOM["toast"].classList.remove("hidden");
    clearTimeout(State.toastTimer);
    State.toastTimer = setTimeout(() => DOM["toast"].classList.add("hidden"), 2800);
  }

  function showChapterCard(chapter, onContinue) {
    State.mode = "chapter_card";
    DOM["hud"].classList.add("hidden");
    DOM["dialogue-box"].classList.add("hidden");
    DOM["explore-bar"].classList.add("hidden");
    DOM["hotspots-layer"].classList.add("hidden");
    DOM["suspect-overlay"].classList.add("hidden");
    clearCharacters();

    DOM["cc-en"].textContent = chapter.en;
    DOM["cc-num"].textContent = chapter.num;
    DOM["cc-title"].textContent = chapter.title;
    DOM["cc-lead"].textContent = chapter.lead;
    DOM["chapter-card"].classList.remove("hidden");
    Audio.playBell();

    let closed = false;
    const proceed = () => {
      if (closed) return;
      closed = true;
      DOM["chapter-card"].classList.add("hidden");
      DOM["chapter-card"].removeEventListener("click", proceed);
      clearTimeout(timer);
      onContinue();
    };
    DOM["chapter-card"].addEventListener("click", proceed);
    const timer = setTimeout(proceed, 3200);
  }

  /* -------------------------------------------------------
     HUD更新
     ------------------------------------------------------- */
  function updateHUD() {
    const ch = getChapter();
    DOM["chapter-badge"].textContent = ch.num;
    DOM["diff-badge"].textContent = State.difficulty === "hard" ? "HARD" : "NORMAL";
    DOM["diff-badge"].classList.toggle("normal", State.difficulty === "normal");

    if (ch.requiredClues) {
      const foundClues = ch.requiredClues.filter((id) => State.clues.has(id)).length;
      const foundTests = ch.requiredTestimonies.filter((id) => State.testimonies.has(id)).length;
      DOM["clue-count"].textContent = foundClues;
      DOM["clue-total"].textContent = ch.requiredClues.length;
      DOM["testimony-count"].textContent = foundTests;
      DOM["testimony-total"].textContent = ch.requiredTestimonies.length;
    }

    const lampsWrap = DOM["insight-lamps"];
    lampsWrap.innerHTML = "";
    for (let i = 0; i < State.maxInsight; i++) {
      const span = document.createElement("span");
      span.className = `lamp ${i < State.insight ? "active" : ""}`;
      span.textContent = "◆";
      lampsWrap.appendChild(span);
    }
  }

  /* -------------------------------------------------------
     スクリプト再生（タイプライター＋AUTO＋バックログ）
     ------------------------------------------------------- */
  function playScript(lines, onDone) {
    State.mode = "script";
    State.scriptQueue = lines;
    State.scriptIndex = 0;
    State.onScriptDone = onDone;

    DOM["hud"].classList.remove("hidden");
    DOM["hotspots-layer"].classList.add("hidden");
    DOM["suspect-overlay"].classList.add("hidden");
    DOM["explore-bar"].classList.add("hidden");
    DOM["deduction-panel"].classList.add("hidden");
    DOM["dialogue-box"].classList.remove("hidden");

    renderLine();
  }

  function renderLine() {
    clearTimeout(State.autoTimer);
    const line = State.scriptQueue[State.scriptIndex];
    if (!line) {
      DOM["dialogue-box"].classList.add("hidden");
      clearCharacters();
      if (State.onScriptDone) State.onScriptDone();
      return;
    }

    if (line.bg) setScene(line.bg, line.weather ?? 0.35, line.tint || "");
    else if (line.tint !== undefined) DOM["scene-tint"].className = line.tint;
    if (line.effect) triggerEffect(line.effect);
    if (line.cutin) showCutin(line.cutin[0], line.cutin[1]);

    if (line.speaker && Data.CHARACTERS[line.speaker]) {
      const ch = Data.CHARACTERS[line.speaker];
      DOM["speaker-name"].textContent = ch.name;
      DOM["speaker-role"].textContent = ch.role;
      State.backlog.push({ name: ch.name, text: line.text });
    } else {
      DOM["speaker-name"].textContent = "";
      DOM["speaker-role"].textContent = "";
      State.backlog.push({ name: "ナレーション", text: line.text });
    }
    if (State.backlog.length > 100) State.backlog.shift();

    renderCharacters(line);
    typeText(line.text);
  }

  function typeText(text) {
    clearInterval(State.typingTimer);
    clearTimeout(State.autoTimer);
    State.currentText = text;
    State.isTyping = true;
    DOM["dialogue-text"].textContent = "";
    let i = 0;
    State.typingTimer = setInterval(() => {
      i++;
      DOM["dialogue-text"].textContent = text.slice(0, i);
      if (i >= text.length) {
        clearInterval(State.typingTimer);
        State.isTyping = false;
        if (State.autoPlay) {
          State.autoTimer = setTimeout(() => advanceDialogue(true), 1500);
        }
      }
    }, 18);
  }

  function advanceDialogue(fromAuto = false) {
    if (DOM["dialogue-box"].classList.contains("hidden")) return;
    if (!fromAuto) Audio.playClick();
    if (State.isTyping) {
      clearInterval(State.typingTimer);
      DOM["dialogue-text"].textContent = State.currentText;
      State.isTyping = false;
      return;
    }
    State.scriptIndex++;
    renderLine();
  }

  /* -------------------------------------------------------
     チャプター進行管理
     ------------------------------------------------------- */
  function startChapter(chapterId, skipCard = false) {
    State.chapterId = chapterId;
    const ch = getChapter(chapterId);
    Audio.playBGM(ch.bgm || "mystery");
    updateHUD();

    const begin = () => {
      autoSave();
      if (chapterId === 0) {
        DOM["progress-pill"].classList.add("hidden");
        DOM["insight-gauge"].classList.add("hidden");
        playScript(ch.script, () => startChapter(1));
      } else if (ch.introScript) {
        DOM["progress-pill"].classList.add("hidden");
        DOM["insight-gauge"].classList.add("hidden");
        playScript(ch.introScript, () => enterExplore(ch.defaultLocation));
      } else {
        enterExplore(ch.defaultLocation);
      }
    };

    if (skipCard) begin();
    else showChapterCard(ch, begin);
  }

  /* -------------------------------------------------------
     探索パート（現場検証＆聞き込み）
     ------------------------------------------------------- */
  function enterExplore(locId) {
    const ch = getChapter();
    State.mode = "explore";
    Audio.playBGM(ch.bgm || "explore");

    DOM["hud"].classList.remove("hidden");
    DOM["progress-pill"].classList.remove("hidden");
    DOM["insight-gauge"].classList.add("hidden");
    DOM["dialogue-box"].classList.add("hidden");
    DOM["deduction-panel"].classList.add("hidden");
    DOM["explore-bar"].classList.remove("hidden");
    clearCharacters();

    const weatherMap = { study: 0.3, salon: 0.25, conservatory: 0.55, vault: 0.06 };
    setScene(locId, weatherMap[locId] ?? 0.3);

    const allClues = ch.requiredClues.every((id) => State.clues.has(id));
    const allTests = ch.requiredTestimonies.every((id) => State.testimonies.has(id));
    const readyShowdown = allClues && allTests;

    const actions = DOM["explore-actions"];
    actions.innerHTML = "";
    ch.exploreLocations.forEach((loc) => {
      const btn = document.createElement("button");
      btn.className = `nav-btn ${loc.id === locId ? "active" : ""}`;
      btn.textContent = loc.label;
      btn.addEventListener("click", () => {
        Audio.playClick();
        enterExplore(loc.id);
      });
      actions.appendChild(btn);
    });

    if (readyShowdown) {
      const showdownBtn = document.createElement("button");
      showdownBtn.className = "nav-btn gold";
      showdownBtn.textContent = ch.showdown.isFinal ? "最終推理対決へ進む！" : `${ch.num}・推理対決へ進む！`;
      showdownBtn.addEventListener("click", () => {
        Audio.playImpact();
        startShowdown();
      });
      actions.appendChild(showdownBtn);
    }

    if (ch.hotspots && ch.hotspots[locId]) {
      DOM["suspect-overlay"].classList.add("hidden");
      DOM["explore-hint"].textContent = readyShowdown
        ? "すべての証拠と証言が揃った！手帳を確認し、推理対決へ挑もう。"
        : "現場の調査ポイントをクリックして証拠品を集めよう（ミスリードも含まれる）";
      renderHotspots(ch.hotspots[locId], locId);
    } else if (ch.interrogations && ch.interrogations[locId]) {
      DOM["hotspots-layer"].classList.add("hidden");
      DOM["explore-hint"].textContent = readyShowdown
        ? "すべての証言が集まった！右下のボタンから推理対決へ進もう。"
        : "人物をクリックして証言を聞き出そう";
      renderInterrogations(ch.interrogations[locId], locId);
    }

    updateHUD();
    autoSave();
  }

  function renderHotspots(spots, locId) {
    const layer = DOM["hotspots-layer"];
    layer.innerHTML = "";
    layer.classList.remove("hidden");

    spots.forEach((spot) => {
      const checked = State.clues.has(spot.clueId);
      const el = document.createElement("div");
      el.className = `hotspot ${checked ? "checked" : ""}`;
      el.style.left = `${spot.x}%`;
      el.style.top = `${spot.y}%`;
      el.innerHTML = `
        <div class="hotspot-ring">${checked ? "✓" : "🔍"}</div>
        <div class="hotspot-label">${spot.label}</div>
      `;
      el.addEventListener("click", () => {
        Audio.playClick();
        const isNew = !State.clues.has(spot.clueId);
        playScript(spot.script, () => {
          if (isNew) {
            State.clues.add(spot.clueId);
            Audio.playClue();
            showToast("新たな証拠を記録", Data.CLUES[spot.clueId].title);
          }
          enterExplore(locId);
        });
      });
      layer.appendChild(el);
    });
  }

  function renderInterrogations(list, locId) {
    const grid = DOM["suspect-grid"];
    grid.innerHTML = "";
    DOM["suspect-overlay"].classList.remove("hidden");

    list.forEach((item) => {
      const char = Data.CHARACTERS[item.charId];
      const done = State.testimonies.has(item.id);
      const sprite = Assets.renderCharacter(item.charId, "normal");
      const card = document.createElement("div");
      card.className = "suspect-card";
      card.innerHTML = `
        <span class="suspect-status ${done ? "done" : ""}">${done ? "聴取済" : "未聴取"}</span>
        <div class="suspect-portrait">${sprite.html}</div>
        <div class="suspect-name">${char.name}</div>
        <div class="suspect-role">${char.role}</div>
      `;
      card.addEventListener("click", () => {
        Audio.playClick();
        const isNew = !State.testimonies.has(item.id);
        playScript(item.script, () => {
          if (isNew) {
            State.testimonies.add(item.id);
            Audio.playClue();
            showToast("新たな証言を記録", item.title);
          }
          enterExplore(locId);
        });
      });
      grid.appendChild(card);
    });
  }

  /* -------------------------------------------------------
     本格推理対決パート（全5メカニクス対応）
     ------------------------------------------------------- */
  function startShowdown() {
    const ch = getChapter();
    const sd = ch.showdown;
    State.mode = "showdown";
    const bonus = State.difficulty === "normal" ? 1 : 0;
    State.maxInsight = (sd.maxInsight || 3) + bonus;
    State.insight = State.maxInsight;
    State.deductionStep = 0;

    Audio.playBGM(sd.bgm || "showdown");
    setScene("salon", 0.4);
    DOM["progress-pill"].classList.add("hidden");
    DOM["insight-gauge"].classList.remove("hidden");
    DOM["explore-bar"].classList.add("hidden");
    DOM["hotspots-layer"].classList.add("hidden");
    DOM["suspect-overlay"].classList.add("hidden");
    DOM["chapter-badge"].textContent = sd.title;
    updateHUD();

    runDeductionStep();
  }

  function runDeductionStep() {
    const ch = getChapter();
    const sd = ch.showdown;
    const step = sd.steps[State.deductionStep];

    if (!step) {
      if (sd.isFinal) {
        const trueThreshold = State.difficulty === "hard" ? 2 : 3;
        if (State.insight >= trueThreshold) {
          Audio.playBGM("dawn");
          playScript(Data.TRUE_EPILOGUE, () => showEnding("true"));
        } else {
          Audio.playBGM("dawn");
          showEnding("normal");
        }
      } else {
        startChapter(State.chapterId + 1);
      }
      return;
    }

    State.currentStepObj = step;
    State.ceIndex = 0;
    State.ceUnlocked = new Set();
    State.cePresenting = false;
    State.comboSelection = [];
    State.evidenceFilter = "all";

    playScript(step.intro, () => openDeductionPanel(step, sd));
  }

  function getActiveCluePool(step) {
    if (State.difficulty === "hard") {
      // HARD: これまで集めた全証拠（最大24種・章をまたぐプール）から選択！
      return Object.keys(Data.CLUES).filter((cid) => State.clues.has(cid));
    }
    return step.normalPool || Object.keys(Data.CLUES).filter((cid) => State.clues.has(cid));
  }

  function openDeductionPanel(step, sd) {
    State.mode = "showdown";
    DOM["deduction-tag"].textContent = sd.title;
    DOM["deduction-step-label"].textContent = `STEP ${State.deductionStep + 1} / ${sd.steps.length}`;
    DOM["deduction-prompt"].textContent = step.prompt;
    DOM["deduction-subhint"].classList.add("hidden");
    DOM["deduction-subhint"].textContent = step.hint || "";

    // NORMALモードのみヒントボタンを表示（HARDは自力推理！）
    DOM["btn-deduction-hint"].classList.toggle("hidden", State.difficulty === "hard" || !step.hint);

    const modeLabels = {
      cross_exam: "証言尋問（ゆさぶる＆つきつけ）",
      combo_clue: "二証拠コンボ立証",
      logic_input: "時刻ロジック計算",
      clue: "証拠つきつけ",
      suspect: "真犯人指名"
    };
    DOM["deduction-mode-tag"].textContent = modeLabels[step.type] || "推理";

    // 全サブエリアを一度リセット
    DOM["cross-exam-area"].classList.add("hidden");
    DOM["combo-bar"].classList.add("hidden");
    DOM["evidence-picker-area"].classList.add("hidden");
    DOM["logic-input-area"].classList.add("hidden");
    DOM["btn-ce-cancel-present"].classList.add("hidden");

    if (step.type === "cross_exam") {
      renderCrossExam(step);
    } else if (step.type === "combo_clue") {
      DOM["combo-bar"].classList.remove("hidden");
      DOM["evidence-picker-area"].classList.remove("hidden");
      updateComboBar();
      renderEvidencePicker(step, "combo");
    } else if (step.type === "logic_input") {
      DOM["logic-input-area"].classList.remove("hidden");
      DOM["logic-label"].textContent = step.label || "時刻を入力（HH:MM）";
      if (!DOM["logic-text-input"].value || DOM["logic-text-input"].dataset.stepKey !== `${State.chapterId}_${State.deductionStep}`) {
        DOM["logic-text-input"].value = step.initialValue || "23:00";
        DOM["logic-text-input"].dataset.stepKey = `${State.chapterId}_${State.deductionStep}`;
      }
      setTimeout(() => DOM["logic-text-input"].focus(), 50);
    } else if (step.type === "clue") {
      DOM["evidence-picker-area"].classList.remove("hidden");
      renderEvidencePicker(step, "single");
    } else if (step.type === "suspect") {
      DOM["evidence-picker-area"].classList.remove("hidden");
      renderSuspectPicker(step);
    }

    DOM["deduction-panel"].classList.remove("hidden");
  }

  /* --- 1. 尋問（Cross-Examination） --- */
  function getVisibleStatements(step) {
    return step.statements.filter((st) => !st.hidden || State.ceUnlocked.has(st.id));
  }

  function renderCrossExam(step) {
    const visible = getVisibleStatements(step);
    if (State.ceIndex >= visible.length) State.ceIndex = 0;
    if (State.ceIndex < 0) State.ceIndex = visible.length - 1;

    const current = visible[State.ceIndex];
    const witness = Data.CHARACTERS[step.witnessId];

    // 証人を背後に表示
    renderCharacters({ speaker: step.witnessId, chars: [{ id: step.witnessId, slot: "center", expr: "normal" }] });

    if (State.cePresenting) {
      DOM["cross-exam-area"].classList.add("hidden");
      DOM["evidence-picker-area"].classList.remove("hidden");
      DOM["btn-ce-cancel-present"].classList.remove("hidden");
      DOM["deduction-prompt"].textContent = `証言『${current.text}』の矛盾を崩す証拠をつきつけろ！`;
      renderEvidencePicker(step, "ce_present");
      return;
    }

    DOM["deduction-prompt"].textContent = step.prompt;
    DOM["cross-exam-area"].classList.remove("hidden");
    DOM["evidence-picker-area"].classList.add("hidden");

    DOM["ce-speaker"].textContent = `${witness.name} の証言`;
    DOM["ce-counter"].textContent = `${State.ceIndex + 1} / ${visible.length}`;
    DOM["ce-text"].textContent = current.text;
    DOM["ce-new-badge"].classList.toggle("hidden", !current.hidden);

    const dotsWrap = DOM["ce-dots"];
    dotsWrap.innerHTML = "";
    visible.forEach((st, idx) => {
      const dot = document.createElement("span");
      dot.className = `ce-dot ${idx === State.ceIndex ? "active" : ""} ${st.hidden ? "unlocked" : ""}`;
      dot.addEventListener("click", () => {
        Audio.playClick();
        State.ceIndex = idx;
        renderCrossExam(step);
      });
      dotsWrap.appendChild(dot);
    });
  }

  function pressCurrentStatement() {
    const step = State.currentStepObj;
    if (!step || step.type !== "cross_exam") return;
    const visible = getVisibleStatements(step);
    const current = visible[State.ceIndex];
    if (!current) return;

    Audio.playImpact();
    DOM["deduction-panel"].classList.add("hidden");
    showCutin("HOLD IT!", "待った！");

    const willUnlock = current.unlocks && !State.ceUnlocked.has(current.unlocks);
    playScript(current.pressScript, () => {
      if (willUnlock) {
        State.ceUnlocked.add(current.unlocks);
        Audio.playClue();
        showToast("新たな証言を引き出した！", "証言リストに追加されました");
        const updated = getVisibleStatements(step);
        const newIdx = updated.findIndex((s) => s.id === current.unlocks);
        if (newIdx >= 0) State.ceIndex = newIdx;
      }
      openDeductionPanel(step, getChapter().showdown);
    });
  }

  /* --- 2. 証拠フィルタ＆証拠ピッカー（単一 / 尋問つきつけ / 2証拠コンボ） --- */
  function renderEvidencePicker(step, pickMode) {
    const pool = getActiveCluePool(step);
    const filterBar = DOM["evidence-filter-bar"];
    filterBar.innerHTML = "";

    const chaptersPresent = Array.from(new Set(pool.map((cid) => Data.CLUES[cid].chapter))).sort();
    const filters = [{ key: "all", label: `すべて (${pool.length})` }];
    if (chaptersPresent.length > 1) {
      chaptersPresent.forEach((chNum) => {
        const cnt = pool.filter((cid) => Data.CLUES[cid].chapter === chNum).length;
        filters.push({ key: String(chNum), label: `第${chNum}章 (${cnt})` });
      });
    }

    if (!filters.some((f) => f.key === State.evidenceFilter)) State.evidenceFilter = "all";

    filters.forEach((f) => {
      const btn = document.createElement("button");
      btn.className = `filter-pill ${State.evidenceFilter === f.key ? "active" : ""}`;
      btn.textContent = f.label;
      btn.addEventListener("click", () => {
        Audio.playClick();
        State.evidenceFilter = f.key;
        renderEvidencePicker(step, pickMode);
      });
      filterBar.appendChild(btn);
    });

    const shownIds = State.evidenceFilter === "all"
      ? pool
      : pool.filter((cid) => String(Data.CLUES[cid].chapter) === State.evidenceFilter);

    const wrap = DOM["deduction-options"];
    wrap.innerHTML = "";

    shownIds.forEach((cid) => {
      const clue = Data.CLUES[cid];
      const isSelected = pickMode === "combo" && State.comboSelection.includes(cid);
      const btn = document.createElement("button");
      btn.className = `deduction-choice ${isSelected ? "selected" : ""}`;
      btn.innerHTML = `
        <div class="choice-head">
          <div class="choice-title">✦ ${clue.title}</div>
          <span class="choice-chap">第${clue.chapter}章</span>
        </div>
        <div class="choice-desc">${clue.short}</div>
      `;
      btn.addEventListener("click", () => {
        Audio.playClick();
        if (pickMode === "combo") {
          toggleComboClue(cid, step);
        } else if (pickMode === "ce_present") {
          submitCrossExamPresent(step, cid);
        } else {
          submitSingleAnswer(step, cid);
        }
      });
      wrap.appendChild(btn);
    });
  }

  function renderSuspectPicker(step) {
    DOM["evidence-filter-bar"].innerHTML = "";
    const wrap = DOM["deduction-options"];
    wrap.innerHTML = "";
    step.suspectPool.forEach((sid) => {
      const c = Data.CHARACTERS[sid];
      const btn = document.createElement("button");
      btn.className = "deduction-choice";
      btn.innerHTML = `
        <div class="choice-title">${c.name}</div>
        <div class="choice-desc">${c.role} — ${c.bio.slice(0, 48)}…</div>
      `;
      btn.addEventListener("click", () => submitSingleAnswer(step, sid));
      wrap.appendChild(btn);
    });
  }

  function toggleComboClue(cid, step) {
    const idx = State.comboSelection.indexOf(cid);
    if (idx >= 0) {
      State.comboSelection.splice(idx, 1);
    } else {
      if (State.comboSelection.length >= 2) State.comboSelection.shift();
      State.comboSelection.push(cid);
    }
    updateComboBar();
    renderEvidencePicker(step, "combo");
  }

  function updateComboBar() {
    const [c1, c2] = State.comboSelection;
    const s1 = DOM["combo-slot-1"];
    const s2 = DOM["combo-slot-2"];
    if (c1 && Data.CLUES[c1]) {
      s1.textContent = `① ${Data.CLUES[c1].title}`;
      s1.classList.remove("empty");
    } else {
      s1.textContent = "証拠 ① 未選択";
      s1.classList.add("empty");
    }
    if (c2 && Data.CLUES[c2]) {
      s2.textContent = `② ${Data.CLUES[c2].title}`;
      s2.classList.remove("empty");
    } else {
      s2.textContent = "証拠 ② 未選択";
      s2.classList.add("empty");
    }
    DOM["btn-combo-submit"].disabled = State.comboSelection.length !== 2;
  }

  /* --- 3. 回答判定ロジック --- */
  function handleWrong(replyLines) {
    Audio.playWrong();
    State.insight--;
    State.totalMistakes++;
    updateHUD();
    DOM["game-stage"].classList.add("shake");
    setTimeout(() => DOM["game-stage"].classList.remove("shake"), 430);

    playScript(replyLines, () => {
      if (State.insight <= 0) {
        showEnding("bad");
      } else {
        openDeductionPanel(State.currentStepObj, getChapter().showdown);
      }
    });
  }

  function handleRight(replyLines) {
    playScript(replyLines, () => {
      State.deductionStep++;
      runDeductionStep();
    });
  }

  function submitCrossExamPresent(step, clueId) {
    DOM["deduction-panel"].classList.add("hidden");
    const visible = getVisibleStatements(step);
    const current = visible[State.ceIndex];
    const rightStatement = step.validTargets.includes(current.id);
    const rightEvidence = clueId === step.answer;

    if (rightStatement && rightEvidence) {
      State.cePresenting = false;
      handleRight(step.rightReply);
    } else if (!rightStatement) {
      State.cePresenting = false;
      handleWrong(step.wrongStatementReply);
    } else {
      handleWrong(step.wrongEvidenceReply);
    }
  }

  function submitComboAnswer() {
    const step = State.currentStepObj;
    if (!step || step.type !== "combo_clue" || State.comboSelection.length !== 2) return;
    DOM["deduction-panel"].classList.add("hidden");
    const chosenSet = new Set(State.comboSelection);
    const matched = step.answers.every((ans) => chosenSet.has(ans));
    if (matched) {
      handleRight(step.rightReply);
    } else {
      handleWrong(step.wrongReply);
    }
  }

  function submitSingleAnswer(step, chosenId) {
    DOM["deduction-panel"].classList.add("hidden");
    if (chosenId === step.answer) {
      handleRight(step.rightReply);
    } else {
      handleWrong(step.wrongReply);
    }
  }

  function normalizeTimeInput(raw) {
    // 全角数字・コロンを半角に変換
    const half = raw
      .trim()
      .replace(/[０-９]/g, (s) => String.fromCharCode(s.charCodeAt(0) - 0xfee0))
      .replace(/[：]/g, ":")
      .replace(/\s+/g, "");
    if (/^\d{4}$/.test(half)) {
      return `${half.slice(0, 2)}:${half.slice(2)}`;
    }
    if (/^\d{1,2}:\d{2}$/.test(half)) {
      const [h, m] = half.split(":");
      return `${h.padStart(2, "0")}:${m}`;
    }
    return half;
  }

  function adjustClockInput(deltaMinutes) {
    const norm = normalizeTimeInput(DOM["logic-text-input"].value || "00:00");
    const match = norm.match(/^(\d{2}):(\d{2})$/);
    let total = match ? parseInt(match[1], 10) * 60 + parseInt(match[2], 10) : 0;
    total = (total + deltaMinutes + 1440) % 1440;
    const hh = String(Math.floor(total / 60)).padStart(2, "0");
    const mm = String(total % 60).padStart(2, "0");
    DOM["logic-text-input"].value = `${hh}:${mm}`;
  }

  function submitLogicAnswer() {
    const step = State.currentStepObj;
    if (!step || step.type !== "logic_input") return;
    const norm = normalizeTimeInput(DOM["logic-text-input"].value);
    DOM["deduction-panel"].classList.add("hidden");
    const accepted = step.validAnswers.map(normalizeTimeInput);
    if (accepted.includes(norm)) {
      handleRight(step.rightReply);
    } else {
      handleWrong(step.wrongReply);
    }
  }

  /* -------------------------------------------------------
     ギャラリー＆表情差分プレビューモーダル
     ------------------------------------------------------- */
  function openGallery() {
    Audio.playClick();
    DOM["gallery-modal"].classList.remove("hidden");
    renderGalleryTab(State.activeGalleryTab);
  }

  function renderGalleryTab(tab) {
    State.activeGalleryTab = tab;
    document.querySelectorAll(".gtab-btn").forEach((b) =>
      b.classList.toggle("active", b.dataset.gtab === tab)
    );
    const box = DOM["gallery-content"];
    box.innerHTML = "";
    const inv = Assets.getInventory();

    if (tab === "chars") {
      inv.chars.forEach((ch) => {
        const row = document.createElement("div");
        row.className = "gallery-char-row";
        const cardsHTML = ch.expressions
          .map((ex) => {
            const thumb = ex.url
              ? `<img src="${ex.url}" alt="${ch.id}_${ex.expr}" />`
              : Assets.getFallbackChar(ch.id);
            return `
              <div class="expr-card ${ex.loaded ? "loaded" : ""}">
                <div class="expr-thumb">${thumb}</div>
                <div class="expr-label">${ex.label}</div>
                <div class="expr-file">${ex.file}</div>
                <span class="status-chip ${ex.loaded ? "ok" : "missing"}">${ex.loaded ? "読込済" : "未配置"}</span>
              </div>
            `;
          })
          .join("");
        row.innerHTML = `
          <div class="gallery-char-head">
            <h4>${ch.name}</h4>
            <span>${ch.role}</span>
          </div>
          <div class="expr-cards-grid">${cardsHTML}</div>
        `;
        box.appendChild(row);
      });
    } else if (tab === "bgs") {
      const grid = document.createElement("div");
      grid.className = "bg-gallery-grid";
      inv.bgs.forEach((bg) => {
        const thumb = bg.url ? `<img src="${bg.url}" alt="${bg.key}" />` : Assets.getFallbackBG(bg.key);
        grid.innerHTML += `
          <div class="bg-card">
            <div class="bg-thumb">${thumb}</div>
            <div class="bg-meta">
              <div>
                <div class="expr-label">${bg.label}</div>
                <div class="expr-file">${bg.file}</div>
              </div>
              <span class="status-chip ${bg.loaded ? "ok" : "missing"}">${bg.loaded ? "読込済" : "未配置"}</span>
            </div>
          </div>
        `;
      });
      box.appendChild(grid);
    } else {
      const st = Assets.getStatus();
      box.innerHTML += `
        <div class="note-item">
          <h4>配置状況サマリー：合計 ${st.loadedTotal} / ${st.expectedTotal} 枚</h4>
          <p>背景イラスト：${st.bgLoaded}/${st.bgTotal}枚 ｜ 基本立ち絵：${st.baseLoaded}/${st.baseTotal}枚 ｜ 表情差分：${st.exprLoaded}/${st.exprTotal}枚</p>
        </div>
      `;
      inv.chars.forEach((ch) => {
        const listText = ch.expressions
          .map((ex) => `${ex.loaded ? "✅" : "⬜"} ${ex.file}（${ex.label}）`)
          .join("　/　");
        box.innerHTML += `<div class="note-item"><h4>${ch.name}</h4><p>${listText}</p></div>`;
      });
    }
  }

  /* -------------------------------------------------------
     探偵手帳・バックログ・セーブ＆ロード・チャプター選択
     ------------------------------------------------------- */
  function openNotebook() {
    Audio.playClick();
    DOM["notebook-modal"].classList.remove("hidden");
    renderNotebookTab(State.activeTab);
  }

  function getAllTestimoniesMap() {
    const map = {};
    Data.CHAPTERS.forEach((ch) => {
      if (!ch.interrogations) return;
      Object.values(ch.interrogations).forEach((arr) => {
        arr.forEach((t) => (map[t.id] = { ...t, chapterNum: ch.num }));
      });
    });
    return map;
  }

  function renderNotebookTab(tab) {
    State.activeTab = tab;
    document.querySelectorAll(".tab-btn").forEach((b) =>
      b.classList.toggle("active", b.dataset.tab === tab)
    );
    const box = DOM["notebook-content"];
    box.innerHTML = "";

    if (tab === "clues") {
      if (State.clues.size === 0) {
        box.innerHTML = `<div class="note-empty">まだ証拠品を記録していません。現場を調べてみましょう。</div>`;
        return;
      }
      State.clues.forEach((id) => {
        const c = Data.CLUES[id];
        if (!c) return;
        box.innerHTML += `<div class="note-item"><h4>✦ ${c.title}<span class="note-tag">第${c.chapter}章</span></h4><p>${c.detail}</p></div>`;
      });
    } else if (tab === "testimonies") {
      if (State.testimonies.size === 0) {
        box.innerHTML = `<div class="note-empty">まだ証言を聞き取っていません。サロンで聞き込みをしましょう。</div>`;
        return;
      }
      const allT = getAllTestimoniesMap();
      State.testimonies.forEach((id) => {
        const t = allT[id];
        if (!t) return;
        box.innerHTML += `<div class="note-item"><h4>❝ ${t.title}</h4><p>${t.summary}</p></div>`;
      });
    } else if (tab === "timeline") {
      const visible = Data.TIMELINE.filter((item) => item.chapter <= State.chapterId);
      visible.forEach((ev) => {
        box.innerHTML += `<div class="note-item"><h4>⏱ ${ev.time}</h4><p>${ev.text}</p></div>`;
      });
    } else {
      Object.values(Data.CHARACTERS).forEach((ch) => {
        box.innerHTML += `<div class="note-item"><h4>${ch.name}（${ch.role}）</h4><p>${ch.bio}</p></div>`;
      });
    }
  }

  function openBacklog() {
    Audio.playClick();
    const box = DOM["backlog-content"];
    if (State.backlog.length === 0) {
      box.innerHTML = `<div class="note-empty">会話履歴はまだありません。</div>`;
    } else {
      box.innerHTML = State.backlog
        .slice()
        .reverse()
        .map((b) => `<div class="note-item"><h4>${b.name}</h4><p>${b.text}</p></div>`)
        .join("");
    }
    DOM["backlog-modal"].classList.remove("hidden");
  }

  function serializeState() {
    return {
      difficulty: State.difficulty,
      chapterId: State.chapterId,
      location: State.location,
      clues: Array.from(State.clues),
      testimonies: Array.from(State.testimonies),
      totalMistakes: State.totalMistakes,
      savedAt: new Date().toLocaleString("ja-JP")
    };
  }

  function autoSave() {
    if (State.chapterId < 1) return;
    try {
      localStorage.setItem(SAVE_PREFIX + "auto", JSON.stringify(serializeState()));
    } catch (_) {}
  }

  function loadFromData(raw) {
    setDifficulty(raw.difficulty || "hard");
    State.clues = new Set(raw.clues || []);
    State.testimonies = new Set(raw.testimonies || []);
    State.totalMistakes = raw.totalMistakes || 0;
    State.chapterId = raw.chapterId || 1;
    DOM["title-screen"].classList.add("hidden");
    DOM["save-modal"].classList.add("hidden");
    DOM["ending-screen"].classList.add("hidden");
    const ch = getChapter(State.chapterId);
    enterExplore(raw.location && ch.exploreLocations?.some((l) => l.id === raw.location) ? raw.location : ch.defaultLocation);
    showToast("セーブデータを読み込み", `${ch.num}：${ch.title}`);
  }

  function openSaveModal(mode = "save") {
    Audio.playClick();
    State.saveModalMode = mode;
    DOM["save-modal-title"].textContent = mode === "save" ? "捜査データのセーブ / ロード" : "セーブデータから再開";
    const container = DOM["save-slots"];
    container.innerHTML = "";

    const slots = [
      { key: "auto", label: "オートセーブ" },
      { key: "1", label: "スロット 1" },
      { key: "2", label: "スロット 2" },
      { key: "3", label: "スロット 3" }
    ];

    slots.forEach((s) => {
      let saved = null;
      try {
        const txt = localStorage.getItem(SAVE_PREFIX + s.key);
        if (txt) saved = JSON.parse(txt);
      } catch (_) {}

      const chInfo = saved ? getChapter(saved.chapterId) : null;
      const diffTxt = saved ? (saved.difficulty === "normal" ? "NORMAL" : "HARD") : "";
      const row = document.createElement("div");
      row.className = "slot-row";
      row.innerHTML = `
        <div>
          <h4 style="color:var(--gold-bright);margin-bottom:4px;">${s.label}</h4>
          <p style="font-size:12.5px;color:var(--muted);">
            ${saved ? `[${diffTxt}] ${chInfo.num}『${chInfo.title}』 / 証拠 ${saved.clues.length}個 (${saved.savedAt})` : "データなし"}
          </p>
        </div>
        <div class="slot-actions"></div>
      `;
      const act = row.querySelector(".slot-actions");

      if (mode === "save" && s.key !== "auto" && State.chapterId >= 1) {
        const btnS = document.createElement("button");
        btnS.className = "nav-btn";
        btnS.textContent = "保存";
        btnS.addEventListener("click", () => {
          localStorage.setItem(SAVE_PREFIX + s.key, JSON.stringify(serializeState()));
          Audio.playClue();
          showToast("セーブ完了", `${s.label} に記録しました`);
          openSaveModal(mode);
        });
        act.appendChild(btnS);
      }

      if (saved) {
        const btnL = document.createElement("button");
        btnL.className = "nav-btn active";
        btnL.textContent = "読込";
        btnL.addEventListener("click", () => {
          Audio.init();
          Audio.playClick();
          loadFromData(saved);
        });
        act.appendChild(btnL);
      }

      container.appendChild(row);
    });

    DOM["save-modal"].classList.remove("hidden");
  }

  function openChapterSelect() {
    Audio.playClick();
    const list = DOM["chapter-list"];
    list.innerHTML = "";
    Data.CHAPTERS.forEach((ch) => {
      const row = document.createElement("div");
      row.className = "slot-row";
      row.innerHTML = `
        <div>
          <h4 style="color:var(--gold-bright);margin-bottom:4px;">${ch.num}：${ch.title}</h4>
          <p style="font-size:12.5px;color:var(--muted);">${ch.lead}</p>
        </div>
        <button class="nav-btn active">ここから開始</button>
      `;
      row.querySelector("button").addEventListener("click", () => {
        Audio.init();
        Audio.playClick();
        DOM["chapter-modal"].classList.add("hidden");
        DOM["title-screen"].classList.add("hidden");
        State.clues.clear();
        State.testimonies.clear();
        State.backlog = [];
        State.totalMistakes = 0;
        Data.CHAPTERS.forEach((prev) => {
          if (prev.id > 0 && prev.id < ch.id) {
            (prev.requiredClues || []).forEach((id) => State.clues.add(id));
            (prev.requiredTestimonies || []).forEach((id) => State.testimonies.add(id));
          }
        });
        startChapter(ch.id);
      });
      list.appendChild(row);
    });
    DOM["chapter-modal"].classList.remove("hidden");
  }

  /* -------------------------------------------------------
     エンディング表示（3種＋ランク評価）
     ------------------------------------------------------- */
  function showEnding(type) {
    State.mode = "ending";
    DOM["hud"].classList.add("hidden");
    DOM["dialogue-box"].classList.add("hidden");
    DOM["deduction-panel"].classList.add("hidden");
    clearCharacters();

    const diffLabel = State.difficulty === "hard" ? "本格推理(HARD)" : "ストーリー重視(NORMAL)";
    DOM["ending-tag"].className = "ending-tag";

    if (type === "true") {
      Audio.playVictory();
      setScene("manor", 0.0, "dawn");
      const rank = State.difficulty === "hard" && State.totalMistakes === 0
        ? "SS（伝説の名探偵・完全論破）"
        : State.difficulty === "hard"
          ? "S（本格名探偵）"
          : "S（名探偵）";
      DOM["ending-tag"].textContent = "TRUE END";
      DOM["ending-title"].textContent = "硝子館の夜明け";
      DOM["ending-summary"].innerHTML =
        "10分進んでいた懐中時計、00時30分の氷タイマー、23時35分の遅効性ジギタリス、そして地下収蔵庫の名画『紅の鐘』。<br/>" +
        "数々の偽証とミスリードをくぐり抜け、蒼井朔と白瀬栞は四つの密室と10年前の放火の真相を完全に解き明かした。<br/>" +
        "嵐の去った朝焼けの中、名画の真の作者の名誉はついに守られた――。";
      DOM["ending-stats"].textContent = `難易度：${diffLabel} ｜ 証拠：${State.clues.size}/24 ｜ 誤答：${State.totalMistakes}回 ｜ ランク：${rank}`;
      DOM["btn-retry-showdown"].classList.add("hidden");
    } else if (type === "normal") {
      Audio.playVictory();
      setScene("manor", 0.15, "dawn");
      DOM["ending-tag"].textContent = "NORMAL END";
      DOM["ending-tag"].classList.add("normal");
      DOM["ending-title"].textContent = "雨上がりの鐘";
      DOM["ending-summary"].innerHTML =
        "激しい頭脳戦の末、ついに真犯人・九条玲奈を追い詰めることに成功した。<br/>" +
        "しかし度重なる推理の迷いが、事件の余韻に微かな影を落としている。<br/>" +
        "最終推理対決で洞察力をより多く残して論破すると、真のエピローグ『TRUE END』へ到達できます。";
      DOM["ending-stats"].textContent = `難易度：${diffLabel} ｜ 証拠：${State.clues.size}/24 ｜ 誤答：${State.totalMistakes}回 ｜ ランク：A`;
      DOM["btn-retry-showdown"].classList.remove("hidden");
    } else {
      setScene("manor", 1.0, "");
      DOM["ending-tag"].textContent = "BAD END";
      DOM["ending-tag"].classList.add("bad");
      DOM["ending-title"].textContent = "紅い鐘の余韻";
      DOM["ending-summary"].innerHTML =
        "巧妙な偽証とトリックの矛盾を突ききれず、洞察力と信頼を失ってしまった。<br/>" +
        "やがて三度目の紅い鐘が嵐の夜に鳴り響き、硝子館の真実は深い霧の底へと沈んでいった――。<br/><br/>" +
        "探偵手帳の証拠・証言・事件年表の時刻を見直し、もう一度推理対決へ挑もう。";
      DOM["ending-stats"].textContent = `難易度：${diffLabel} ｜ 到達：${getChapter().num} ｜ 誤答：${State.totalMistakes}回`;
      DOM["btn-retry-showdown"].classList.remove("hidden");
    }

    DOM["ending-screen"].classList.remove("hidden");
  }

  function resetToTitle() {
    Audio.playClick();
    State.mode = "title";
    State.chapterId = 0;
    State.clues.clear();
    State.testimonies.clear();
    State.backlog = [];
    State.totalMistakes = 0;
    DOM["ending-screen"].classList.add("hidden");
    DOM["hud"].classList.add("hidden");
    DOM["explore-bar"].classList.add("hidden");
    DOM["dialogue-box"].classList.add("hidden");
    DOM["hotspots-layer"].classList.add("hidden");
    DOM["suspect-overlay"].classList.add("hidden");
    DOM["deduction-panel"].classList.add("hidden");
    DOM["title-screen"].classList.remove("hidden");
    clearCharacters();
    setScene("manor", 0.9);
  }

  /* -------------------------------------------------------
     初期化 & イベント登録
     ------------------------------------------------------- */
  async function init() {
    cacheDOM();
    Weather.init(DOM["weather-canvas"]);
    setDifficulty("hard");

    const st = await Assets.init();
    DOM["asset-status-badge"].textContent =
      `背景 ${st.bgLoaded}/${st.bgTotal} ｜ 基本立ち絵 ${st.baseLoaded}/${st.baseTotal} ｜ 表情差分 ${st.exprLoaded}/${st.exprTotal}`;

    setScene("manor", 0.9);

    // 難易度ボタン
    DOM["btn-diff-hard"].addEventListener("click", () => { Audio.playClick(); setDifficulty("hard"); });
    DOM["btn-diff-normal"].addEventListener("click", () => { Audio.playClick(); setDifficulty("normal"); });

    DOM["btn-start-new"].addEventListener("click", () => {
      Audio.init();
      Audio.playClick();
      DOM["title-screen"].classList.add("hidden");
      State.clues.clear();
      State.testimonies.clear();
      State.backlog = [];
      State.totalMistakes = 0;
      startChapter(0);
    });

    DOM["btn-continue"].addEventListener("click", () => openSaveModal("load"));
    DOM["btn-chapters"].addEventListener("click", openChapterSelect);
    DOM["btn-gallery"].addEventListener("click", openGallery);

    DOM["dialogue-box"].addEventListener("click", (e) => {
      if (e.target.closest("button")) return;
      advanceDialogue(false);
    });

    DOM["btn-auto"].addEventListener("click", (e) => {
      e.stopPropagation();
      State.autoPlay = !State.autoPlay;
      DOM["btn-auto"].classList.toggle("active", State.autoPlay);
      if (State.autoPlay && !State.isTyping) advanceDialogue(true);
    });

    DOM["btn-skip-text"].addEventListener("click", (e) => {
      e.stopPropagation();
      openBacklog();
    });

    DOM["btn-notebook"].addEventListener("click", openNotebook);
    DOM["btn-deduction-notebook"].addEventListener("click", openNotebook);
    DOM["btn-deduction-hint"].addEventListener("click", () => {
      Audio.playClick();
      DOM["deduction-subhint"].classList.toggle("hidden");
    });

    DOM["btn-backlog"].addEventListener("click", openBacklog);
    DOM["btn-save"].addEventListener("click", () => openSaveModal("save"));

    DOM["btn-audio"].addEventListener("click", () => {
      Audio.init();
      const on = Audio.toggle();
      DOM["btn-audio"].textContent = on ? "🔊 音あり" : "🔇 ミュート";
    });

    // 尋問操作
    DOM["btn-ce-prev"].addEventListener("click", () => {
      Audio.playClick();
      State.ceIndex--;
      renderCrossExam(State.currentStepObj);
    });
    DOM["btn-ce-next"].addEventListener("click", () => {
      Audio.playClick();
      State.ceIndex++;
      renderCrossExam(State.currentStepObj);
    });
    DOM["btn-ce-press"].addEventListener("click", pressCurrentStatement);
    DOM["btn-ce-present"].addEventListener("click", () => {
      Audio.playClick();
      State.cePresenting = true;
      renderCrossExam(State.currentStepObj);
    });
    DOM["btn-ce-cancel-present"].addEventListener("click", () => {
      Audio.playClick();
      State.cePresenting = false;
      renderCrossExam(State.currentStepObj);
    });

    // 二証拠コンボ操作
    DOM["btn-combo-clear"].addEventListener("click", () => {
      Audio.playClick();
      State.comboSelection = [];
      updateComboBar();
      renderEvidencePicker(State.currentStepObj, "combo");
    });
    DOM["btn-combo-submit"].addEventListener("click", submitComboAnswer);

    // 時刻ロジック入力操作
    document.querySelectorAll(".step-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        Audio.playClick();
        adjustClockInput(parseInt(btn.dataset.delta, 10));
      });
    });
    DOM["btn-logic-submit"].addEventListener("click", submitLogicAnswer);
    DOM["logic-text-input"].addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        submitLogicAnswer();
      }
    });

    document.querySelectorAll(".close-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        Audio.playClick();
        const target = btn.dataset.close;
        if (target && DOM[target]) DOM[target].classList.add("hidden");
      });
    });

    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        Audio.playClick();
        renderNotebookTab(btn.dataset.tab);
      });
    });

    document.querySelectorAll(".gtab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        Audio.playClick();
        renderGalleryTab(btn.dataset.gtab);
      });
    });

    DOM["btn-retry-showdown"].addEventListener("click", () => {
      Audio.playClick();
      DOM["ending-screen"].classList.add("hidden");
      DOM["hud"].classList.remove("hidden");
      startShowdown();
    });

    DOM["btn-replay"].addEventListener("click", resetToTitle);

    window.addEventListener("keydown", (e) => {
      if (document.activeElement === DOM["logic-text-input"]) return;
      if ((e.key === "Enter" || e.key === " ") && !DOM["dialogue-box"].classList.contains("hidden")) {
        e.preventDefault();
        advanceDialogue(false);
      } else if (e.key === "Escape") {
        ["notebook-modal", "backlog-modal", "save-modal", "chapter-modal", "gallery-modal"].forEach((id) =>
          DOM[id].classList.add("hidden")
        );
      }
    });
  }

  window.addEventListener("DOMContentLoaded", init);
})();
