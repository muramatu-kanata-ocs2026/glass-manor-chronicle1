/* =========================================================
   アセット管理エンジン v2
   （背景5枚＋通常立ち絵5枚＋表情差分10枚の自動検出・フォールバック）
   ========================================================= */
window.GameAssets = (() => {
  "use strict";

  const BG_SPECS = [
    { key: "manor", label: "硝子館・外観", file: "bg_manor.jpg" },
    { key: "study", label: "2F・当主の書斎", file: "bg_study.jpg" },
    { key: "salon", label: "1F・大サロン", file: "bg_salon.jpg" },
    { key: "conservatory", label: "1F・ガラス温室", file: "bg_conservatory.jpg" },
    { key: "vault", label: "B1F・地下美術収蔵庫", file: "bg_vault.jpg" }
  ];

  // 各キャラの基本立ち絵＋表情差分スロット定義
  const CHAR_SPECS = {
    aoi: {
      name: "蒼井 朔",
      role: "私立探偵",
      expressions: [
        { expr: "normal", label: "通常", file: "char_aoi.png" },
        { expr: "serious", label: "真剣・推理", file: "char_aoi_serious.png" },
        { expr: "surprised", label: "驚き", file: "char_aoi_surprised.png" }
      ],
      fallbackMap: {
        serious: ["serious", "normal"],
        surprised: ["surprised", "normal"],
        nervous: ["surprised", "serious", "normal"],
        breakdown: ["surprised", "serious", "normal"],
        normal: ["normal"]
      }
    },
    shiori: {
      name: "白瀬 栞",
      role: "探偵助手",
      expressions: [
        { expr: "normal", label: "通常", file: "char_shiori.png" },
        { expr: "serious", label: "真剣", file: "char_shiori_serious.png" },
        { expr: "surprised", label: "驚き・焦り", file: "char_shiori_surprised.png" }
      ],
      fallbackMap: {
        serious: ["serious", "normal"],
        surprised: ["surprised", "normal"],
        nervous: ["surprised", "serious", "normal"],
        breakdown: ["surprised", "normal"],
        normal: ["normal"]
      }
    },
    reina: {
      name: "九条 玲奈",
      role: "当主の姪",
      expressions: [
        { expr: "normal", label: "通常", file: "char_reina.png" },
        { expr: "surprised", label: "驚き・動揺", file: "char_reina_surprised.png" },
        { expr: "breakdown", label: "涙・崩壊", file: "char_reina_breakdown.png" }
      ],
      fallbackMap: {
        serious: ["serious", "normal"],
        surprised: ["surprised", "normal"],
        nervous: ["nervous", "surprised", "normal"],
        breakdown: ["breakdown", "surprised", "normal"],
        normal: ["normal"]
      }
    },
    kurosawa: {
      name: "黒沢 誠司",
      role: "老執事",
      expressions: [
        { expr: "normal", label: "通常", file: "char_kurosawa.png" },
        { expr: "nervous", label: "焦り・冷や汗", file: "char_kurosawa_nervous.png" },
        { expr: "breakdown", label: "狼狽・崩壊", file: "char_kurosawa_breakdown.png" }
      ],
      fallbackMap: {
        serious: ["serious", "normal"],
        nervous: ["nervous", "normal"],
        surprised: ["surprised", "nervous", "normal"],
        breakdown: ["breakdown", "nervous", "normal"],
        normal: ["normal"]
      }
    },
    mikage: {
      name: "御影 悠真",
      role: "主治医",
      expressions: [
        { expr: "normal", label: "通常", file: "char_mikage.png" },
        { expr: "surprised", label: "驚き・動揺", file: "char_mikage_surprised.png" },
        { expr: "breakdown", label: "苦悩・観念", file: "char_mikage_breakdown.png" }
      ],
      fallbackMap: {
        serious: ["serious", "normal"],
        surprised: ["surprised", "normal"],
        nervous: ["nervous", "surprised", "normal"],
        breakdown: ["breakdown", "surprised", "normal"],
        normal: ["normal"]
      }
    }
  };

  // オプションで追加配置されていれば自動で拾う予備表情
  const OPTIONAL_EXPRS = [
    ["reina", "serious"],
    ["reina", "nervous"],
    ["kurosawa", "serious"],
    ["kurosawa", "surprised"],
    ["mikage", "serious"],
    ["mikage", "nervous"]
  ];

  const resolvedBG = {};
  const resolvedChar = {}; // key: `${charId}:${expr}` -> url

  function probeImage(candidates) {
    return new Promise((resolve) => {
      let idx = 0;
      const next = () => {
        if (idx >= candidates.length) return resolve(null);
        const url = candidates[idx++];
        const img = new Image();
        img.onload = () => resolve(url);
        img.onerror = next;
        img.src = url;
      };
      next();
    });
  }

  function makeCandidates(stem, preferJpg = false) {
    return preferJpg
      ? [`assets/images/${stem}.jpg`, `assets/images/${stem}.jpeg`, `assets/images/${stem}.png`, `assets/images/${stem}.webp`]
      : [`assets/images/${stem}.png`, `assets/images/${stem}.webp`, `assets/images/${stem}.jpg`, `assets/images/${stem}.jpeg`];
  }

  async function init() {
    const tasks = [];

    BG_SPECS.forEach((bg) => {
      tasks.push(
        probeImage(makeCandidates(`bg_${bg.key}`, true)).then((url) => {
          if (url) resolvedBG[bg.key] = url;
        })
      );
    });

    Object.entries(CHAR_SPECS).forEach(([charId, spec]) => {
      spec.expressions.forEach((ex) => {
        const stem = ex.expr === "normal" ? `char_${charId}` : `char_${charId}_${ex.expr}`;
        tasks.push(
          probeImage(makeCandidates(stem, false)).then((url) => {
            if (url) resolvedChar[`${charId}:${ex.expr}`] = url;
          })
        );
      });
    });

    OPTIONAL_EXPRS.forEach(([charId, expr]) => {
      tasks.push(
        probeImage(makeCandidates(`char_${charId}_${expr}`, false)).then((url) => {
          if (url) resolvedChar[`${charId}:${expr}`] = url;
        })
      );
    });

    await Promise.all(tasks);
    return getStatus();
  }

  function getFallbackBG(key) {
    const themes = {
      manor: ["#070d1d", "#1b2e52", "#d9a955", "硝子館・外観"],
      study: ["#18121f", "#341e27", "#23805c", "2F・当主の書斎"],
      salon: ["#121628", "#2d1d2d", "#e3ba68", "1F・大サロン"],
      conservatory: ["#081c24", "#153d47", "#67d4f0", "ガラス温室"],
      vault: ["#110e16", "#2c1b22", "#c2253a", "地下美術収蔵庫"]
    };
    const [c1, c2, accent, title] = themes[key] || themes.manor;
    return `
      <svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="fb_${key}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${c1}"/>
            <stop offset="100%" stop-color="${c2}"/>
          </linearGradient>
        </defs>
        <rect width="1280" height="720" fill="url(#fb_${key})"/>
        <text x="640" y="345" text-anchor="middle" fill="${accent}" opacity="0.55"
              font-family="serif" font-size="34" letter-spacing="8">${title}</text>
      </svg>
    `;
  }

  function getFallbackChar(charId) {
    const palette = {
      aoi: ["#1f2e4d", "#9e2538", "#3a6bb5", "蒼井 朔"],
      shiori: ["#694732", "#f0e3cf", "#d19336", "白瀬 栞"],
      reina: ["#191426", "#7d172b", "#a93b88", "九条 玲奈"],
      kurosawa: ["#cbd5e1", "#141824", "#d6b267", "黒沢 誠司"],
      mikage: ["#33241d", "#1e3a32", "#4ca388", "御影 悠真"]
    };
    const [hair, coat, eye, name] = palette[charId] || palette.aoi;
    return `
      <svg viewBox="0 0 360 480" xmlns="http://www.w3.org/2000/svg">
        <path d="M58,480 L88,288 Q180,256 272,288 L302,480 Z" fill="${coat}" stroke="#d6b267" stroke-opacity="0.35" stroke-width="2"/>
        <rect x="160" y="218" width="40" height="52" rx="12" fill="#f3dcc8"/>
        <ellipse cx="180" cy="158" rx="60" ry="72" fill="#f3dcc8"/>
        <path d="M114,148 C114,72 246,72 246,148 C232,112 206,104 180,118 C154,104 128,112 114,148 Z" fill="${hair}"/>
        <circle cx="156" cy="162" r="7" fill="${eye}"/>
        <circle cx="204" cy="162" r="7" fill="${eye}"/>
        <text x="180" y="454" text-anchor="middle" fill="#f7df9f" font-family="serif" font-size="18">${name}</text>
      </svg>
    `;
  }

  function renderBackground(container, key) {
    if (resolvedBG[key]) {
      const prev = container.querySelector("img");
      if (prev && prev.getAttribute("src") === resolvedBG[key]) return;
      container.innerHTML = `<img src="${resolvedBG[key]}" alt="${key}" draggable="false" />`;
    } else {
      container.innerHTML = getFallbackBG(key);
    }
  }

  function resolveCharacterSprite(charId, expr = "normal") {
    const spec = CHAR_SPECS[charId];
    if (!spec) return { url: null, usedExpr: "normal", isDedicatedExpr: false };

    const chain = spec.fallbackMap[expr] || [expr, "normal"];
    for (const candidateExpr of chain) {
      const url = resolvedChar[`${charId}:${candidateExpr}`];
      if (url) {
        return {
          url,
          usedExpr: candidateExpr,
          isDedicatedExpr: candidateExpr !== "normal"
        };
      }
    }
    return { url: null, usedExpr: "normal", isDedicatedExpr: false };
  }

  function renderCharacter(charId, expr = "normal") {
    const res = resolveCharacterSprite(charId, expr);
    if (res.url) {
      return {
        html: `<img src="${res.url}" alt="${charId}_${res.usedExpr}" draggable="false" />`,
        url: res.url,
        hasExprSprite: res.isDedicatedExpr
      };
    }
    return {
      html: getFallbackChar(charId),
      url: null,
      hasExprSprite: false
    };
  }

  function getStatus() {
    const bgLoaded = BG_SPECS.filter((b) => Boolean(resolvedBG[b.key])).length;
    let baseLoaded = 0;
    let exprLoaded = 0;
    let exprTotal = 0;

    Object.entries(CHAR_SPECS).forEach(([charId, spec]) => {
      spec.expressions.forEach((ex) => {
        const exists = Boolean(resolvedChar[`${charId}:${ex.expr}`]);
        if (ex.expr === "normal") {
          if (exists) baseLoaded++;
        } else {
          exprTotal++;
          if (exists) exprLoaded++;
        }
      });
    });

    return {
      bgLoaded,
      bgTotal: BG_SPECS.length,
      baseLoaded,
      baseTotal: Object.keys(CHAR_SPECS).length,
      exprLoaded,
      exprTotal,
      loadedTotal: bgLoaded + baseLoaded + exprLoaded,
      expectedTotal: BG_SPECS.length + Object.keys(CHAR_SPECS).length + exprTotal
    };
  }

  function getInventory() {
    return {
      bgs: BG_SPECS.map((b) => ({
        ...b,
        url: resolvedBG[b.key] || null,
        loaded: Boolean(resolvedBG[b.key])
      })),
      chars: Object.entries(CHAR_SPECS).map(([id, spec]) => ({
        id,
        name: spec.name,
        role: spec.role,
        expressions: spec.expressions.map((ex) => ({
          ...ex,
          url: resolvedChar[`${id}:${ex.expr}`] || null,
          loaded: Boolean(resolvedChar[`${id}:${ex.expr}`])
        }))
      }))
    };
  }

  return {
    init,
    renderBackground,
    renderCharacter,
    getFallbackBG,
    getFallbackChar,
    getStatus,
    getInventory
  };
})();
