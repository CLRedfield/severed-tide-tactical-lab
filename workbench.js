// 《深渊：断潮》手机端与桌面端 · 改卡工坊、新增单位向导与存档管理模块
(function () {
  const DATA = window.SEVERED_TIDE_REVIEW_DATA;
  const MAPS_TRAITS = window.SEVERED_TIDE_MAPS_AND_TRAITS;
  const STORAGE_KEY = "SeveredTide_CardReview_v2";
  const SLOTS_KEY = "SeveredTide_SaveSlots_v1";

  const RARITY_LABELS = {
    common: "白·普通",
    rare: "蓝·精锐",
    epic: "紫·史诗",
    legendary: "橙·传说"
  };

  const STATUS_META = {
    pending: { label: "⏳ 待审阅", short: "待审" },
    approved: { label: "✅ 通过", short: "通过" },
    adjust: { label: "✏️ 微调", short: "微调" },
    rework: { label: "🔄 重做", short: "重做" }
  };

  // 核心持久化状态（向后兼容 v2 存档，并新增 simTraits / simSpell / allowFlexDeck）
  let reviewState = {
    version: "3.7-v22-ingame",
    factionNotes: {},
    itemEdits: {},
    customCards: {},
    proposalFeedback: {}, // { [propId]: { decision: "approve"|"reject"|"pending", comment: "" } }
    proposalPreviewActive: true,
    appliedProposalVersion: "",
    settings: {
      useEditedInSim: true,
      allowFlexDeck: true
    }
  };

  let saveSlots = [null, null, null];

  let ui = {
    mainMode: "sim",          // "sim" | "cards" | "audit" | "skills" | "sync"
    auditSubTab: "proposal",  // "proposal" | "stats"
    activeFaction: "GDI",     // GDI | ST | ZOCOM | NOD | BH
    categoryFilter: "all",    // all | default30 | infra | t1 | t2 | spell | customPool
    tierFilter: "all",        // all | T0 | T1 | T2 | 奇谋
    statusFilter: "all",
    searchQuery: "",
    viewMode: "grid",         // "grid" | "strips" | "table"
    stripScope: "faction",    // "faction" | "all5"
    stripKind: "units",       // "units" | "units_bld" | "all"
    stripSort: "default",     // "default" | "cost_asc" | "atk_desc" | "hp_desc" | "sp_desc"
    propCatFilter: "all",     // "all" | "range_nerf" | "de_armor" | "low_buff" | "parity"
    serverConnected: false,
    drawerItemKey: null       // { factionKey, group, itemId }
  };

  let saveTimer = null;

  // ==================== 工具函数 ====================
  function esc(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showToast(msg) {
    const el = document.getElementById("toastBox");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove("show"), 2300);
  }

  function getFaction(key) {
    return DATA.factions.find(f => f.key === key) || DATA.factions[0];
  }

  function getAllCardsForFaction(faction) {
    const customs = reviewState.customCards[faction.key] || [];
    return [...faction.cards, ...customs];
  }

  function getEdit(itemId) {
    return reviewState.itemEdits[itemId] || { status: "pending", note: "", tags: [], overrides: {}, simTraits: null, simSpell: null };
  }

  function ensureEdit(itemId) {
    if (!reviewState.itemEdits[itemId]) {
      reviewState.itemEdits[itemId] = { status: "pending", note: "", tags: [], overrides: {}, simTraits: null, simSpell: null };
    }
    const ed = reviewState.itemEdits[itemId];
    if (!ed.overrides) ed.overrides = {};
    if (!ed.tags) ed.tags = [];
    return ed;
  }

  function effectiveVal(item, field, ignoreEdits = false) {
    if (!ignoreEdits) {
      const ov = reviewState.itemEdits[item.id]?.overrides;
      if (ov && ov[field] !== undefined && ov[field] !== "" && ov[field] !== null) {
        return ov[field];
      }
    }
    return item[field];
  }

  function isFieldModified(item, field) {
    if (field === "_proposalApplied" || field === "spellPartsOverride") return false;
    const ov = reviewState.itemEdits[item.id]?.overrides;
    if (!ov || ov[field] === undefined || ov[field] === "") return false;
    return String(ov[field]) !== String(item[field] ?? "");
  }

  function getEffectiveTraits(card, ignoreEdits = false) {
    if (!ignoreEdits) {
      const ed = reviewState.itemEdits[card.id];
      if (ed && Array.isArray(ed.simTraits)) return [...ed.simTraits];
    }
    return Array.isArray(card.simTraits) ? [...card.simTraits] : inferDefaultSimTraits(card, ignoreEdits);
  }

  // 为内置卡牌自动推断基础可执行词条（自动感知 overrides 中的 keywords / effect 变更）
  function inferDefaultSimTraits(card, ignoreEdits = false) {
    const kwsArr = effectiveVal(card, "keywords", ignoreEdits) || card.keywords || [];
    const effTxt = effectiveVal(card, "effect", ignoreEdits) || card.effect || "";
    const kws = (Array.isArray(kwsArr) ? kwsArr.join(" ") : String(kwsArr)) + " " + effTxt;
    const list = [];
    if (kws.includes("窄轨急行")) list.push("railMove");
    if (kws.includes("战线协同")) list.push("frontSynergy");
    if (kws.includes("观测标记")) list.push("spotMark");
    if (kws.includes("热能切裂")) list.push("thermalCut");
    if (kws.includes("排烟掩护") || kws.includes("寒雾落弹")) list.push("mistGen");
    if (kws.includes("稳固落锚")) list.push("anchored");
    if (kws.includes("行军蓄能")) list.push("marchShield");
    if (kws.includes("外骨骼焊修")) list.push("welder");
    if (kws.includes("重甲援护")) list.push("zoc");
    if (kws.includes("电磁超速穿甲")) list.push("railPierce");
    if (kws.includes("声波贯穿 2")) list.push("sonic2");
    if (kws.includes("声波贯穿 3") || kws.includes("声波贯穿 4") || kws.includes("声波贯穿 5")) list.push("sonic3");
    if (kws.includes("陶瓷偏转")) list.push("ceramic");
    if (kws.includes("移动净空源")) list.push("cleanAura");
    if (kws.includes("震荡击退")) list.push("knockback");
    if (kws.includes("光学迷彩") || kws.includes("永久迷彩")) list.push("camo");
    if (kws.includes("高速破袭")) list.push("highSpeedRaid");
    if (kws.includes("战后漂移") || kws.includes("极速漂移")) list.push("drift1");
    if (kws.includes("持续引燃") || kws.includes("亡语泄漏引燃")) list.push("burn1");
    if (kws.includes("白磷升阶")) list.push("burn2");
    if (kws.includes("余烬引爆")) list.push("emberPop");
    if (kws.includes("油罐殉爆")) list.push("oilDeath");
    if (kws.includes("空降奇袭")) list.push("airdrop");
    if (kws.includes("飞越岩脊")) list.push("flyRidge");
    if (kws.includes("气垫悬浮") || kws.includes("两栖机动") || kws.includes("喷气越障")) list.push("hover");
    if (kws.includes("进场+2护盾")) list.push("enterShield2");
    if (kws.includes("迅捷出击(2格)")) list.push("rapid2");
    else if (kws.includes("落地+1移") || kws.includes("迅捷出击(1格)")) list.push("rapid1");
    if (kws.includes("反步兵+1") || kws.includes("攻击步兵 +1")) list.push("antiInf1");
    if (kws.includes("反装甲+2")) list.push("antiVeh2");
    if (kws.includes("攻城+3") || kws.includes("对建筑额外造成 +3") || kws.includes("+4对建筑")) list.push("siege3");
    if (kws.includes("深海岩芯巨钻") || kws.includes("+5 伤害")) list.push("siege5");
    if (kws.includes("曲射破掩体")) list.push("ignoreCover");
    return list;
  }

  function isItemNeedingAction(item) {
    const ed = reviewState.itemEdits[item.id];
    if (!ed) return false;
    if (ed.status === "adjust" || ed.status === "rework") return true;
    if (ed.note && ed.note.trim().length > 0) return true;
    if (ed.tags && ed.tags.length > 0) return true;
    if (Array.isArray(ed.simTraits)) return true;
    if (ed.simSpell) return true;
    if (ed.overrides) {
      for (const k of Object.keys(ed.overrides)) {
        if (isFieldModified(item, k)) return true;
      }
    }
    return false;
  }

  function countFactionActionItems(faction) {
    let count = 0;
    if ((reviewState.factionNotes[faction.key] || "").trim()) count++;
    const allItems = [
      ...faction.skills,
      ...faction.traits,
      ...faction.hqBuildings,
      ...getAllCardsForFaction(faction)
    ];
    for (const it of allItems) {
      if (isItemNeedingAction(it) || it.isUserAdded) count++;
    }
    return count;
  }

  function countGlobalStats() {
    let reviewed = 0, total = 0, actionCount = 0, customUnitCount = 0;
    for (const f of DATA.factions) {
      if ((reviewState.factionNotes[f.key] || "").trim()) actionCount++;
      const customs = reviewState.customCards[f.key] || [];
      customUnitCount += customs.length;
      const allItems = [...f.skills, ...f.traits, ...f.hqBuildings, ...f.cards, ...customs];
      total += allItems.length;
      for (const it of allItems) {
        const ed = reviewState.itemEdits[it.id];
        const touched = it.isUserAdded || isItemNeedingAction(it) || (ed && ed.status && ed.status !== "pending");
        if (touched) reviewed++;
        if (isItemNeedingAction(it) || it.isUserAdded) actionCount++;
      }
    }
    return { reviewed, total, actionCount, customUnitCount };
  }

  // ==================== 供模拟对战引擎调用的实时卡组与数值编译接口 ====================
  function parsePowerNumber(powerStr) {
    if (powerStr === null || powerStr === undefined || powerStr === "") return { supply: 0, draw: 0 };
    const n = parseInt(String(powerStr).replace(/\s+/g, ""), 10);
    if (isNaN(n) || n === 0) return { supply: 0, draw: 0 };
    return n > 0 ? { supply: n, draw: 0 } : { supply: 0, draw: Math.abs(n) };
  }

  function getEffectiveFactionSpec(factionKey, useEdits = true) {
    const f = getFaction(factionKey);
    const ignore = !useEdits;

    // 1. HQ 与直建科技建筑
    const hqBuildMap = {};
    f.hqBuildings.forEach((b, idx) => {
      const p = parsePowerNumber(effectiveVal(b, "power", ignore));
      const role = idx === 0 ? "hq" : idx === 1 ? "infantry" : idx === 2 ? "vehicle" : "tech";
      hqBuildMap[role] = {
        id: b.id,
        role,
        name: effectiveVal(b, "name", ignore),
        cost: Number(effectiveVal(b, "cost", ignore) || 0),
        hp: Number(effectiveVal(b, "hp", ignore) || 8),
        arm: Number(effectiveVal(b, "arm", ignore) || 0),
        powerSupply: p.supply,
        powerDraw: p.draw,
        techTier: effectiveVal(b, "techTier", ignore),
        art: b.art,
        effect: effectiveVal(b, "effect", ignore)
      };
    });

    // 2. 指挥官与总部技能
    const skills = f.skills.map(sk => ({
      id: sk.id,
      slot: sk.slot,
      name: effectiveVal(sk, "name", ignore),
      cost: Number(effectiveVal(sk, "cost", ignore) || 0),
      techTier: effectiveVal(sk, "techTier", ignore),
      effect: effectiveVal(sk, "effect", ignore)
    }));

    // 3. 卡组与全量卡牌定义
    const sourceCards = ignore ? f.cards : getAllCardsForFaction(f);
    const compiledCards = sourceCards.map(c => {
      const p = parsePowerNumber(effectiveVal(c, "power", ignore));
      const ed = reviewState.itemEdits[c.id];
      const sub = c.subRole || "";
      let unitClass = "infantry";
      if (c.kind === "building") unitClass = "building";
      else if (c.kind === "spell" || c.kind === "awakening") unitClass = "spell";
      else if (sub.includes("载具") || sub.includes("机甲") || sub.includes("空骑") || sub.includes("潜航")) {
        // 注意白鹫渡鸦空骑虽是空骑但在伞降营生产；我们用 producer 明确区分生产建筑
        unitClass = "vehicle";
      }

      const prereqText = String(effectiveVal(c, "prereq", ignore) || "");
      let producer = "any";
      if (c.kind === "unit" || c.kind === "hero") {
        if (prereqText.includes("或")) {
          producer = "any";
        } else if (prereqText.includes("守备营") || prereqText.includes("工坊") || prereqText.includes("营房") || prereqText.includes("警备营") || prereqText.includes("伞降营") || prereqText.includes("兵营")) {
          producer = "infantry";
        } else if (prereqText.includes("检修厂") || prereqText.includes("装配厂") || prereqText.includes("车辆厂") || prereqText.includes("车厂") || prereqText.includes("地勤坪") || prereqText.includes("重工") || prereqText.includes("堡垒")) {
          producer = "vehicle";
        } else {
          producer = unitClass === "vehicle" ? "vehicle" : "infantry";
        }
      }

      const mustBuildOn = (c.id.includes("_mine") || prereqText.includes("矿石") || prereqText.includes("Ore")) ? "tiberium" : "";

      return {
        id: c.id,
        slot: c.slot,
        isUserAdded: !!c.isUserAdded,
        inDefaultDeck: !!c.inDefaultDeck,
        kind: c.kind, // building | unit | hero | spell | awakening
        unitClass,    // infantry | vehicle | building | spell
        producer,     // infantry | vehicle | any
        mustBuildOn,
        subRole: c.subRole || "作战单位",
        rarity: c.rarity || "common",
        count: Math.max(0, Number(effectiveVal(c, "count", ignore) ?? 0)),
        maxCount: c.maxCount || 3,
        name: effectiveVal(c, "name", ignore),
        subtitle: effectiveVal(c, "subtitle", ignore) || c.subtitle || "",
        cost: Math.max(0, Number(effectiveVal(c, "cost", ignore) ?? 1)),
        overdriveCost: Math.max(0, Number(effectiveVal(c, "overdriveCost", ignore) ?? 0)),
        techTier: effectiveVal(c, "techTier", ignore) || "T1",
        prereq: prereqText,
        powerSupply: p.supply,
        powerDraw: p.draw,
        hp: effectiveVal(c, "hp", ignore) !== null && effectiveVal(c, "hp", ignore) !== "" && effectiveVal(c, "hp", ignore) !== undefined ? Number(effectiveVal(c, "hp", ignore)) : null,
        atk: effectiveVal(c, "atk", ignore) !== null && effectiveVal(c, "atk", ignore) !== "" && effectiveVal(c, "atk", ignore) !== undefined ? Number(effectiveVal(c, "atk", ignore)) : 0,
        arm: effectiveVal(c, "arm", ignore) !== null && effectiveVal(c, "arm", ignore) !== "" && effectiveVal(c, "arm", ignore) !== undefined ? Number(effectiveVal(c, "arm", ignore)) : 0,
        mov: effectiveVal(c, "mov", ignore) !== null && effectiveVal(c, "mov", ignore) !== "" && effectiveVal(c, "mov", ignore) !== undefined ? Number(effectiveVal(c, "mov", ignore)) : 0,
        rng: effectiveVal(c, "rng", ignore) !== null && effectiveVal(c, "rng", ignore) !== "" && effectiveVal(c, "rng", ignore) !== undefined ? Number(effectiveVal(c, "rng", ignore)) : 1,
        keywords: effectiveVal(c, "keywords", ignore) || c.keywords || [],
        simTraits: getEffectiveTraits(c, ignore),
        simSpell: (!ignore && ed?.simSpell) ? ed.simSpell : (c.simSpell || null),
        spellSpOverride: (!ignore && ed?.overrides?.spellSpOverride !== undefined) ? ed.overrides.spellSpOverride : (c.spellSpOverride ?? null),
        spellPartsOverride: (!ignore && ed?.overrides?.spellPartsOverride !== undefined) ? ed.overrides.spellPartsOverride : (c.spellPartsOverride ?? null),
        effect: effectiveVal(c, "effect", ignore) || "",
        overdriveDesc: c.overdriveDesc || "",
        activeSkill: c.activeSkill ? {
          ...c.activeSkill,
          desc: (!ignore && ed?.overrides?.activeDesc) ? ed.overrides.activeDesc : c.activeSkill.desc
        } : null,
        art: c.art || f.emblem
      };
    });

    return {
      key: f.key,
      name: f.name,
      fullName: f.fullName,
      accent: f.accent,
      accentSoft: f.accentSoft,
      emblem: f.emblem,
      commanderName: f.commanderName,
      commanderPortrait: f.commanderPortrait,
      residue: f.key === "BH" ? "high" : f.key === "NOD" ? "light" : "none",
      hqBuildings: hqBuildMap,
      skills,
      cards: compiledCards
    };
  }

  // ==================== 持久化与同步 ====================
  function updateBadges() {
    const stats = countGlobalStats();
    const modBadge = document.getElementById("navModBadge");
    const mobModBadge = document.getElementById("mobModBadge");
    if (modBadge) {
      modBadge.textContent = stats.actionCount;
      modBadge.style.display = stats.actionCount > 0 ? "inline-flex" : "none";
    }
    if (mobModBadge) {
      mobModBadge.textContent = stats.actionCount;
      mobModBadge.style.display = stats.actionCount > 0 ? "inline-flex" : "none";
    }
    const statusText = document.getElementById("headerStatusSub");
    if (statusText) {
      statusText.textContent = `已改 ${stats.actionCount} 项` + (stats.customUnitCount > 0 ? ` · 新增 ${stats.customUnitCount} 单位` : "");
    }
  }

  function schedulePersist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reviewState));
    } catch (_) {}
    updateBadges();
    clearTimeout(saveTimer);
    saveTimer = setTimeout(pushToServer, 450);
  }

  async function pushToServer() {
    // 仅在本地 127.0.0.1 / localhost 打开时尝试连接 Python 本地落盘接口，GitHub Pages 上静默跳过不报 404
    const host = window.location.hostname;
    if (host !== "127.0.0.1" && host !== "localhost") {
      ui.serverConnected = false;
      return;
    }
    try {
      const md = buildMarkdownReport();
      const resp = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ state: reviewState, markdown: md })
      });
      if (resp.ok) ui.serverConnected = true;
    } catch (_) {
      ui.serverConnected = false;
    }
  }

  async function loadInitialState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          reviewState = Object.assign(reviewState, parsed);
          if (!reviewState.settings) reviewState.settings = { useEditedInSim: true, allowFlexDeck: true };
        }
      }
    } catch (_) {}

    try {
      const rawSlots = localStorage.getItem(SLOTS_KEY);
      if (rawSlots) {
        const parsedSlots = JSON.parse(rawSlots);
        if (Array.isArray(parsedSlots)) saveSlots = parsedSlots;
      }
    } catch (_) {}

    // 默认自动同步实装版(v2.2)数值进沙盘（除非玩家在当前 v2.2 版本下手动点击了“撤回恢复原版”）
    if (window.ST_BALANCE_PROPOSAL && reviewState.appliedProposalVersion !== window.ST_BALANCE_PROPOSAL.version && reviewState.appliedProposalVersion !== "manual-reverted-v22") {
      syncProposalOverridesSilent(true);
    }

    // 立即同步首屏渲染（0毫秒白屏等待），后台连接本地服务若发现更新再热刷新
    // 支持 URL #audit 直达 v2.1 改前vs改后对比看板
    if (window.location.hash === "#audit") {
      ui.mainMode = "audit";
      ui.auditSubTab = "proposal";
    }
    updateBadges();
    renderMainMode();

    const host = window.location.hostname;
    if (host === "127.0.0.1" || host === "localhost") {
      try {
        const resp = await fetch("/api/feedback", { cache: "no-store" });
        if (resp.ok) {
          const res = await resp.json();
          ui.serverConnected = true;
          if (res.exists && res.data && Object.keys(reviewState.itemEdits || {}).length === 0) {
            reviewState = Object.assign(reviewState, res.data);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(reviewState));
            updateBadges();
            if (ui.mainMode !== "sim") renderWorkbench();
          }
        }
      } catch (_) {}
    }
  }

  // ==================== 顶层模式路由 ====================
  function setMainMode(mode, factionKey) {
    ui.mainMode = mode;
    if (factionKey) ui.activeFaction = factionKey;

    document.querySelectorAll("[data-nav-mode]").forEach(btn => {
      btn.classList.toggle("active", btn.getAttribute("data-nav-mode") === mode);
    });

    const simView = document.getElementById("simRootView");
    const wbView = document.getElementById("workbenchRootView");

    if (mode === "sim") {
      simView.classList.remove("hidden");
      wbView.classList.add("hidden");
      if (window.ST_SIM_UI) window.ST_SIM_UI.onEnterSimTab();
    } else {
      simView.classList.add("hidden");
      wbView.classList.remove("hidden");
      renderWorkbench();
    }
  }

  function renderMainMode() {
    setMainMode(ui.mainMode);
  }

  // ==================== 渲染改卡/技能/存档工作台 ====================
  function computeDeckTelemetry(faction) {
    const allCards = getAllCardsForFaction(faction);
    let totalCards = 0, weightedCost = 0;
    const curve = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    let infraCount = 0, infCount = 0, vehCount = 0, spellCount = 0;

    for (const c of allCards) {
      const cnt = Number(effectiveVal(c, "count") ?? 0);
      if (cnt <= 0) continue;
      const cost = Number(effectiveVal(c, "cost") ?? 0);
      totalCards += cnt;
      weightedCost += cost * cnt;
      curve[Math.min(9, Math.max(0, Math.round(cost)))] += cnt;

      if (c.kind === "building") infraCount += cnt;
      else if (c.kind === "spell" || c.kind === "awakening") spellCount += cnt;
      else if ((c.subRole || "").includes("载具") || (c.subRole || "").includes("机甲") || (c.subRole || "").includes("空骑")) vehCount += cnt;
      else infCount += cnt;
    }
    const avgCost = totalCards > 0 ? (weightedCost / totalCards).toFixed(2) : "0.00";
    return { totalCards, avgCost, curve, infraCount, infCount, vehCount, spellCount };
  }

  function renderFactionStrip() {
    const faction = getFaction(ui.activeFaction);
    document.documentElement.style.setProperty("--accent", faction.accent);
    document.documentElement.style.setProperty("--accent-soft", faction.accentSoft);

    return `
      <div class="faction-pill-strip">
        ${DATA.factions.map(f => {
          const modC = countFactionActionItems(f);
          const act = f.key === ui.activeFaction;
          return `
            <button class="faction-pill-btn ${act ? "active" : ""}"
                    style="--f-color:${f.accent};--f-soft:${f.accentSoft};"
                    data-pick-faction="${f.key}">
              <img src="${esc(f.emblem)}" alt="${esc(f.name)}" />
              <span>${esc(f.name)}</span>
              ${modC > 0 ? `<em class="mini-mod-dot">${modC}</em>` : ""}
            </button>
          `;
        }).join("")}
      </div>
    `;
  }

  function renderWorkbench() {
    const root = document.getElementById("workbenchRootView");
    if (!root) return;

    if (ui.mainMode === "audit") {
      root.innerHTML = renderBalanceAuditView();
      bindBalanceAuditEvents();
      return;
    }

    if (ui.mainMode === "sync") {
      root.innerHTML = renderSyncView();
      bindSyncEvents();
      return;
    }

    const faction = getFaction(ui.activeFaction);
    if (ui.mainMode === "skills") {
      root.innerHTML = renderFactionStrip() + renderSkillsAndTechView(faction);
      bindFactionSwitchEvents();
      bindSkillsEvents(faction);
      return;
    }

    // 默认 ui.mainMode === "cards"
    root.innerHTML = renderFactionStrip() + renderCardsWorkshopView(faction);
    bindFactionSwitchEvents();
    bindCardsWorkshopEvents(faction);
  }

  // 对单张原始卡牌对象执行实时 SP 模型分核算
  function evaluateRawItemSP(rawCard, factionKey) {
    if (!window.ST_SP_THEORY) return null;
    const spec = getEffectiveFactionSpec(factionKey, true);
    const compiled = spec.cards.find(x => x.id === rawCard.id);
    if (!compiled) return null;
    return window.ST_SP_THEORY.evaluateCardSP(compiled, factionKey);
  }

  function renderSpBreakdownBox(spEv, compact = false) {
    if (!spEv) return "";
    const partsHtml = spEv.parts.map(p => `<span class="sp-part-chip">${esc(p)}</span>`).join("");
    const flagsHtml = (spEv.redFlags || []).map(fl => `<div class="sp-flag-line">${esc(fl)}</div>`).join("");
    return `
      <div class="sp-eval-box">
        <div class="sp-eval-head">
          <div class="sp-score-main">
            📐 模型分 <strong>${spEv.actualSP} SP</strong>
            <span class="sp-anchor-sub">｜ ${spEv.cost}费标准锚点 ${spEv.budgetSP} SP</span>
          </div>
          <span class="sp-verdict-pill ${spEv.verdict.cls}">${esc(spEv.verdict.text)}</span>
        </div>
        <div class="sp-parts-row">${partsHtml}</div>
        ${flagsHtml ? `<div class="sp-flags-wrap">${flagsHtml}</div>` : ""}
        ${!compact ? `<div class="sp-prose-comment">${esc(spEv.theoryComment)}</div>` : ""}
      </div>
    `;
  }

  function bindFactionSwitchEvents() {
    document.querySelectorAll("[data-pick-faction]").forEach(btn => {
      btn.addEventListener("click", () => {
        ui.activeFaction = btn.getAttribute("data-pick-faction");
        renderWorkbench();
      });
    });
  }

  // ==================== Tab 2: 改卡与新增单位主视图 ====================
  function renderCardsWorkshopView(faction) {
    const tele = computeDeckTelemetry(faction);
    const maxBucket = Math.max(4, ...tele.curve);
    const filteredCards = filterCards(getAllCardsForFaction(faction));
    const customsCount = (reviewState.customCards[faction.key] || []).length;

    const curveHtml = tele.curve.map((val, idx) => {
      const h = Math.round((val / maxBucket) * 38);
      return `
        <div class="curve-col">
          <span class="curve-val">${val || ""}</span>
          <div class="curve-bar" style="height:${Math.max(val > 0 ? 5 : 2, h)}px;opacity:${val > 0 ? 1 : 0.2};"></div>
          <span class="curve-lbl">${idx === 9 ? "9+" : idx}</span>
        </div>
      `;
    }).join("");

    const audit = window.ST_SP_THEORY ? window.ST_SP_THEORY.computeFullBalanceReport() : null;
    const fAudit = audit ? audit.factionsReport.find(x => x.key === faction.key) : null;

    return `
      <!-- 紧凑型手机友好的阵营仪表盘 + 一键开测 / 新增单位大按钮 -->
      <section class="wb-hero-card">
        <div class="wb-hero-top">
          <img class="wb-cmd-avatar" src="${esc(faction.commanderPortrait)}" alt="${esc(faction.commanderName)}" />
          <div class="wb-hero-info">
            <div class="wb-hero-title-row">
              <h2>${esc(faction.fullName)}</h2>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                ${fAudit ? `<span class="deck-total-badge" style="background:rgba(251,191,36,0.18);border-color:${fAudit.tier.color};color:${fAudit.tier.color};">🏆 ${esc(fAudit.tier.label)}</span>` : ""}
                <span class="deck-total-badge ${tele.totalCards === 30 ? "" : "warn"}">
                  卡组 ${tele.totalCards}/30 张
                </span>
              </div>
            </div>
            <div class="wb-cmd-sub">
              ${esc(faction.commanderName)} · 均费 ${tele.avgCost}
              ${fAudit ? ` · <strong>卡组总模型分 ${fAudit.deckTotalSP} SP</strong>（单费转化 <strong>${fAudit.spPerCost} SP/费</strong> · 平均交火 ${fAudit.avgHtk} 刀）` : ""}
            </div>
            <div class="wb-quick-actions">
              <button class="btn-big-cta add-unit" id="btnOpenNewUnitWizard">
                ➕ 新增单位 / 卡牌
              </button>
              <button class="btn-big-cta play-faction" id="btnTestFactionNow">
                ⚔️ 用【${esc(faction.name)}】实战测试
              </button>
              <button class="btn-action strip-mode-cta ${ui.viewMode === "strips" ? "active" : ""}" id="btnQuickStripToggle">
                ${ui.viewMode === "strips" ? "🃏 切回图文卡片" : "📊 纯数值横条列表"}
              </button>
              <button class="btn-action gold" id="btnGoAuditFromCards">
                📋 平衡调整方案 & 强度统计
              </button>
            </div>
          </div>
        </div>

        <!-- 预设 30 张流派构筑一键切换条 -->
        ${(faction.deckPresets && faction.deckPresets.length) ? `
          <div class="preset-deck-strip">
            <span class="pds-label">🎯 一键切换预设流派构筑 (共23种卡牌池)：</span>
            <div class="pds-btns">
              ${faction.deckPresets.map(pr => `
                <button type="button" class="pds-btn" data-apply-preset="${esc(pr.id)}" title="${esc(pr.desc)}">
                  ${esc(pr.name)}
                </button>
              `).join("")}
            </div>
          </div>
        ` : ""}

        <div class="wb-curve-strip">
          <div class="curve-bars">${curveHtml}</div>
        </div>
      </section>

      <!-- 手机横向滑动筛选芯片 -->
      <div class="mobile-filter-scroll">
        ${renderFilterChip("categoryFilter", "all", "全部卡牌")}
        ${renderFilterChip("categoryFilter", "default30", "携带中(>0张)")}
        ${renderFilterChip("categoryFilter", "t1", "T1 单位")}
        ${renderFilterChip("categoryFilter", "t2", "T2 决战")}
        ${renderFilterChip("categoryFilter", "infra", "基建/防塔")}
        ${renderFilterChip("categoryFilter", "spell", "奇谋/觉醒")}
        ${renderFilterChip("categoryFilter", "customPool", "➕ 新增与拓展")}
      </div>

      <div class="wb-search-row">
        <input type="text" class="search-input" id="cardSearchInput" placeholder="🔍 搜索单位名称 / 词条 / 效果..." value="${esc(ui.searchQuery)}" />
        <div class="view-mode-seg" role="group" aria-label="视图切换">
          <button type="button" class="vm-seg-btn ${ui.viewMode === "grid" ? "active" : ""}" data-set-view="grid">🃏 图文卡片</button>
          <button type="button" class="vm-seg-btn strips-btn ${ui.viewMode === "strips" ? "active" : ""}" data-set-view="strips">📊 纯数值横条</button>
          <button type="button" class="vm-seg-btn ${ui.viewMode === "table" ? "active" : ""}" data-set-view="table">📋 拆解总表</button>
        </div>
      </div>

      <div id="cardsListContainer">
        ${renderActiveCardListView(faction, filteredCards)}
      </div>
    `;
  }

  function renderFilterChip(field, val, label) {
    const active = ui[field] === val ? "active" : "";
    return `<button class="filter-chip ${active}" data-filter-field="${field}" data-filter-val="${val}">${esc(label)}</button>`;
  }

  function filterCards(cards) {
    return cards.filter(c => {
      const cnt = Number(effectiveVal(c, "count") ?? 0);
      const tier = effectiveVal(c, "techTier");
      const ed = getEdit(c.id);

      if (ui.categoryFilter === "default30" && cnt <= 0) return false;
      if (ui.categoryFilter === "infra" && c.kind !== "building") return false;
      if (ui.categoryFilter === "t1" && !((c.kind === "unit" || c.kind === "hero") && tier === "T1")) return false;
      if (ui.categoryFilter === "t2" && !((c.kind === "unit" || c.kind === "hero") && tier === "T2")) return false;
      if (ui.categoryFilter === "spell" && c.kind !== "spell" && c.kind !== "awakening") return false;
      if (ui.categoryFilter === "customPool" && c.inDefaultDeck && !c.isUserAdded) return false;

      if (ui.searchQuery.trim()) {
        const q = ui.searchQuery.trim().toLowerCase();
        const hay = [
          effectiveVal(c, "name"), c.subtitle, c.subRole,
          effectiveVal(c, "prereq"), effectiveVal(c, "effect"),
          (c.keywords || []).join(" "), ed.note || ""
        ].join(" ").toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderStatChip(item, field, icon, label, suffix = "") {
    const base = item[field];
    const cur = effectiveVal(item, field);
    if ((cur === null || cur === undefined || cur === "") && (base === null || base === undefined || base === "")) {
      return "";
    }
    const mod = isFieldModified(item, field);
    return `
      <span class="stat-chip ${mod ? "modified" : ""}">
        <span class="lbl">${icon}${label}</span>
        ${mod && base !== null && base !== undefined && base !== "" ? `<span class="old-val">${esc(base)}</span>` : ""}
        <span class="val">${esc(cur)}${suffix}</span>
      </span>
    `;
  }

  function renderCardsGrid(cards) {
    if (cards.length === 0) {
      return `<div class="empty-hint-box">当前分类下暂无卡牌，点击上方「➕ 新增单位 / 卡牌」立即创建！</div>`;
    }
    const traitMap = {};
    MAPS_TRAITS.executableTraits.forEach(t => { traitMap[t.id] = t.label; });

    return `<div class="cards-grid">` + cards.map(c => {
      const ed = getEdit(c.id);
      const st = ed.status || "pending";
      const curName = effectiveVal(c, "name");
      const curCost = effectiveVal(c, "cost");
      const curOd = Number(effectiveVal(c, "overdriveCost") || 0);
      const curCount = Number(effectiveVal(c, "count") ?? 0);
      const curTier = effectiveVal(c, "techTier");
      const curPrereq = effectiveVal(c, "prereq");
      const curEffect = effectiveVal(c, "effect");
      const effectMod = isFieldModified(c, "effect");
      const tierClass = curTier === "T2" ? "T2" : curTier === "奇谋" ? "spell" : "";

      const statsHtml = [
        renderStatChip(c, "power", "⚡", "", "电"),
        renderStatChip(c, "hp", "❤️", "HP"),
        renderStatChip(c, "atk", "⚔️", "ATK"),
        renderStatChip(c, "arm", "🛡️", "ARM"),
        renderStatChip(c, "mov", "👟", "MOV"),
        renderStatChip(c, "rng", "🎯", "RNG")
      ].filter(Boolean).join("");

      const activeTraits = getEffectiveTraits(c);
      const customTraitBadges = Array.isArray(ed.simTraits)
        ? activeTraits.map(tid => `<span class="kw-tag sim-live-tag">${esc(traitMap[tid] || tid)}</span>`).join("")
        : (c.keywords || []).map(k => `<span class="kw-tag">${esc(k)}</span>`).join("");

      const spEv = evaluateRawItemSP(c, ui.activeFaction);

      return `
        <article class="game-card rarity-${c.rarity} status-${st}" data-card-box="${c.id}">
          <div class="card-top">
            <div class="card-art-box" data-open-item="${c.id}" data-item-group="card" style="cursor:pointer;">
              <img src="${esc(c.art || "./assets/logo_mark.png")}" alt="${esc(curName)}" onerror="this.src='./assets/logo_mark.png'" />
              <span class="cost-orb">${isFieldModified(c, "cost") ? `${c.cost}→` : ""}${esc(curCost)}费</span>
              ${curOd > 0 ? `<span class="overdrive-orb">🔥${esc(curOd)}</span>` : ""}
            </div>

            <div class="card-head-info">
              <div class="card-slot-row">
                <span class="slot-code">${esc(c.slot)} · ${esc(c.subRole)}</span>
                <div class="badge-row">
                  <span class="rarity-pill ${c.rarity}">${RARITY_LABELS[c.rarity] || c.rarity}</span>
                  ${c.isUserAdded ? `<span class="change-pill" style="background:rgba(34,197,94,0.2);color:#86efac;">玩家新增</span>` : ""}
                </div>
              </div>
              <div class="card-name">${esc(curName)}</div>
              <div class="card-tech-line">
                <span class="tier-tag ${tierClass}">${esc(curTier)}</span>
                <span class="prereq-text">${esc(curPrereq)}</span>
              </div>
              <!-- 手机端一键增减卡组携带张数 -->
              <div class="quick-deck-stepper">
                <span class="qds-label">编入牌组：</span>
                <button type="button" class="qds-btn" data-step-count="${c.id}" data-delta="-1">−</button>
                <strong class="qds-val ${curCount > 0 ? "in-deck" : ""}">${curCount} 张</strong>
                <button type="button" class="qds-btn" data-step-count="${c.id}" data-delta="1">+</button>
              </div>
            </div>
          </div>

          ${statsHtml ? `<div class="stat-strip">${statsHtml}</div>` : ""}

          <div class="card-body">
            ${customTraitBadges ? `<div class="kw-row">${customTraitBadges}</div>` : ""}
            <div class="${effectMod ? "effect-override-banner" : "effect-text"}">
              ${effectMod ? `<strong>【已改效果】</strong>` : ""}${esc(curEffect)}
            </div>
            ${c.activeSkill ? `
              <div class="hero-active-box">
                <div class="hero-active-title">★ 主动技【${esc(c.activeSkill.name)}】(${c.activeSkill.cost}费/CD${c.activeSkill.cd})</div>
                <div>${esc(ed.overrides?.activeDesc || c.activeSkill.desc)}</div>
              </div>
            ` : ""}
            ${c.overdriveDesc ? `<div class="overdrive-box">🔥 ${esc(c.overdriveDesc)}</div>` : ""}

            <!-- SP 理论模型分拆解与单卡分值诊断 -->
            ${renderSpBreakdownBox(spEv, false)}

            ${ed.note ? `<div class="effect-override-banner">📝 备注：${esc(ed.note)}</div>` : ""}
          </div>

          <div class="card-review-footer">
            <div class="status-btn-row">
              <button class="btn-edit-primary" data-open-item="${c.id}" data-item-group="card">
                🎛️ 修改数值 / 词条 / 效果
              </button>
              ${c.isUserAdded ? `<button class="btn-del-custom" data-del-custom="${c.id}" title="删除此自定义卡牌">🗑️</button>` : ""}
            </div>
          </div>
        </article>
      `;
    }).join("") + `</div>`;
  }

  function renderCardsTable(cards) {
    return `
      <div class="compact-table-wrap">
        <table class="compact-table">
          <thead>
            <tr>
              <th>名称</th>
              <th>费/张</th>
              <th>面板数值</th>
              <th>📐 SP 模型分拆解与评价</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            ${cards.map(c => {
              const spEv = evaluateRawItemSP(c, ui.activeFaction);
              const statParts = [];
              if (effectiveVal(c, "power")) statParts.push(`⚡${effectiveVal(c, "power")}`);
              if (effectiveVal(c, "hp") !== null && effectiveVal(c, "hp") !== undefined) statParts.push(`HP ${effectiveVal(c, "hp")}`);
              if (effectiveVal(c, "atk") !== null && effectiveVal(c, "atk") !== undefined) statParts.push(`ATK ${effectiveVal(c, "atk")}`);
              if (effectiveVal(c, "arm") !== null && effectiveVal(c, "arm") !== undefined) statParts.push(`ARM ${effectiveVal(c, "arm")}`);
              if (effectiveVal(c, "mov") !== null && effectiveVal(c, "mov") !== undefined) statParts.push(`MOV ${effectiveVal(c, "mov")}`);
              if (effectiveVal(c, "rng") !== null && effectiveVal(c, "rng") !== undefined) statParts.push(`RNG ${effectiveVal(c, "rng")}`);
              return `
                <tr>
                  <td><strong>${esc(effectiveVal(c, "name"))}</strong><br><span style="font-size:11px;color:var(--text-muted);">${esc(effectiveVal(c, "techTier"))} · ${esc(c.subRole)}</span></td>
                  <td><strong>${esc(effectiveVal(c, "cost"))}费</strong><br>×${esc(effectiveVal(c, "count"))}张</td>
                  <td style="white-space:nowrap;font-size:12px;">${esc(statParts.join(" / ") || "—")}</td>
                  <td style="font-size:12px;">
                    ${spEv ? `<div style="margin-bottom:4px;"><strong>${spEv.actualSP} SP</strong> <span class="sp-verdict-pill ${spEv.verdict.cls}">${esc(spEv.verdict.text)}</span></div><div style="color:#cbd5e1;">${esc(spEv.theoryComment)}</div>` : esc(effectiveVal(c, "effect"))}
                  </td>
                  <td><button class="btn-open-drawer" data-open-item="${c.id}" data-item-group="card">🎛️ 改卡</button></td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderActiveCardListView(faction, filteredCards) {
    if (ui.viewMode === "strips") return renderCardsStrips(faction, filteredCards);
    if (ui.viewMode === "table") return renderCardsTable(filteredCards);
    return renderCardsGrid(filteredCards);
  }

  function renderStripNumCell(item, field, label, extraCls = "", fallback = "—") {
    const base = item[field];
    const cur = effectiveVal(item, field);
    const hasVal = cur !== null && cur !== undefined && cur !== "";
    if (!hasVal) {
      return `<div class="ss-cell ${extraCls} is-empty"><span class="ss-k">${label}</span><span class="ss-v dim">${fallback}</span></div>`;
    }
    const mod = isFieldModified(item, field);
    const displayVal = (field === "rng" && Number(cur) >= 99) ? "全图" : esc(cur);
    const oldPart = (mod && base !== null && base !== undefined && base !== "")
      ? `<del class="ss-old">${esc(base)}</del>`
      : "";
    return `
      <div class="ss-cell ${extraCls} ${mod ? "is-mod" : ""}">
        <span class="ss-k">${label}</span>
        <span class="ss-v">${oldPart}${displayVal}</span>
      </div>
    `;
  }

  // 📊 纯数值横条列表视图：彻底隐去立绘与长段效果文案，单条对齐纵向排列展示核心数值
  function renderCardsStrips(faction, filteredCards) {
    const rawPool = ui.stripScope === "all5"
      ? DATA.factions.flatMap(f => filterCards(getAllCardsForFaction(f)).map(c => ({ card: c, fSpec: f })))
      : filteredCards.map(c => ({ card: c, fSpec: faction }));

    const cntUnits = rawPool.filter(x => x.card.kind === "unit" || x.card.kind === "hero").length;
    const cntUnitsBld = rawPool.filter(x => x.card.kind === "unit" || x.card.kind === "hero" || x.card.kind === "building").length;
    const cntAll = rawPool.length;

    // 若顶部筛选芯片专门选中了基建或奇谋，自动放行对应类型避免空列表
    let effKind = ui.stripKind;
    if (ui.categoryFilter === "infra" && effKind === "units") effKind = "units_bld";
    if (ui.categoryFilter === "spell") effKind = "all";

    let entries = rawPool.filter(({ card: c }) => {
      if (effKind === "units") return c.kind === "unit" || c.kind === "hero";
      if (effKind === "units_bld") return c.kind === "unit" || c.kind === "hero" || c.kind === "building";
      return true;
    });

    // 预编译一次各阵营有效数据，极速计算 SP 分
    const specCache = {};
    const evalFastSP = (c, fKey) => {
      if (!window.ST_SP_THEORY) return null;
      if (!specCache[fKey]) specCache[fKey] = getEffectiveFactionSpec(fKey, true);
      const compiled = specCache[fKey].cards.find(x => x.id === c.id);
      return compiled ? window.ST_SP_THEORY.evaluateCardSP(compiled, fKey) : null;
    };

    const enriched = entries.map(entry => ({
      ...entry,
      spEv: evalFastSP(entry.card, entry.fSpec.key),
      curCost: Number(effectiveVal(entry.card, "cost") ?? 0),
      curAtk: effectiveVal(entry.card, "atk"),
      curHp: effectiveVal(entry.card, "hp")
    }));

    if (ui.stripSort === "cost_asc") {
      enriched.sort((a, b) => (a.curCost - b.curCost) || ((b.curAtk ?? -1) - (a.curAtk ?? -1)));
    } else if (ui.stripSort === "atk_desc") {
      enriched.sort((a, b) => ((b.curAtk ?? -1) - (a.curAtk ?? -1)) || (a.curCost - b.curCost));
    } else if (ui.stripSort === "hp_desc") {
      enriched.sort((a, b) => ((b.curHp ?? -1) - (a.curHp ?? -1)) || (a.curCost - b.curCost));
    } else if (ui.stripSort === "sp_desc") {
      enriched.sort((a, b) => ((b.spEv ? b.spEv.actualSP : -1) - (a.spEv ? a.spEv.actualSP : -1)));
    }

    const toolbarHtml = `
      <div class="stat-strips-toolbar">
        <div class="sst-group">
          <span class="sst-lbl">范围：</span>
          <button type="button" class="sst-pill ${ui.stripScope === "faction" ? "active" : ""}" data-strip-opt="stripScope" data-strip-val="faction">${esc(faction.name)}单阵营</button>
          <button type="button" class="sst-pill ${ui.stripScope === "all5" ? "active" : ""}" data-strip-opt="stripScope" data-strip-val="all5">🌐 五国同屏对比</button>
        </div>
        <div class="sst-group">
          <span class="sst-lbl">类型：</span>
          <button type="button" class="sst-pill ${effKind === "units" ? "active" : ""}" data-strip-opt="stripKind" data-strip-val="units">⚔️ 仅战斗单位 (${cntUnits})</button>
          <button type="button" class="sst-pill ${effKind === "units_bld" ? "active" : ""}" data-strip-opt="stripKind" data-strip-val="units_bld">🏛️ 含建筑 (${cntUnitsBld})</button>
          <button type="button" class="sst-pill ${effKind === "all" ? "active" : ""}" data-strip-opt="stripKind" data-strip-val="all">📜 全卡牌 (${cntAll})</button>
        </div>
        <div class="sst-group">
          <span class="sst-lbl">排序：</span>
          <button type="button" class="sst-pill ${ui.stripSort === "default" ? "active" : ""}" data-strip-opt="stripSort" data-strip-val="default">默认</button>
          <button type="button" class="sst-pill ${ui.stripSort === "cost_asc" ? "active" : ""}" data-strip-opt="stripSort" data-strip-val="cost_asc">💎 费用↑</button>
          <button type="button" class="sst-pill ${ui.stripSort === "atk_desc" ? "active" : ""}" data-strip-opt="stripSort" data-strip-val="atk_desc">⚔️ 攻击↓</button>
          <button type="button" class="sst-pill ${ui.stripSort === "hp_desc" ? "active" : ""}" data-strip-opt="stripSort" data-strip-val="hp_desc">❤️ 生命↓</button>
          <button type="button" class="sst-pill ${ui.stripSort === "sp_desc" ? "active" : ""}" data-strip-opt="stripSort" data-strip-val="sp_desc">📐 SP分↓</button>
        </div>
      </div>
    `;

    if (enriched.length === 0) {
      return toolbarHtml + `<div class="empty-hint-box">当前筛选下暂无单位条目，可切换上方类型芯片查看。</div>`;
    }

    const headerHtml = `
      <div class="stat-strips-head" aria-hidden="true">
        <div>单位 / 科技定位</div>
        <div class="ta-c">💎费用</div>
        <div class="ta-c">⚔️攻击</div>
        <div class="ta-c">❤️生命</div>
        <div class="ta-c">🛡️护甲</div>
        <div class="ta-c">👟移动</div>
        <div class="ta-c">🎯射程</div>
        <div class="ta-c">⚡电力</div>
        <div class="ta-c">📐SP (实测/锚点)</div>
        <div class="ta-c">携带张数</div>
        <div class="ta-r">操作</div>
      </div>
    `;

    const rowsHtml = enriched.map(({ card: c, fSpec, spEv }) => {
      const curName = effectiveVal(c, "name");
      const curCost = effectiveVal(c, "cost");
      const curOd = Number(effectiveVal(c, "overdriveCost") || 0);
      const curCount = Number(effectiveVal(c, "count") ?? 0);
      const curTier = effectiveVal(c, "techTier");
      const curPower = effectiveVal(c, "power");
      const costMod = isFieldModified(c, "cost");
      const touched = isItemNeedingAction(c);
      const tierCls = curTier === "T2" ? "T2" : curTier === "奇谋" ? "spell" : "";

      const costHtml = `
        <div class="ss-cell cost ${costMod ? "is-mod" : ""}">
          <span class="ss-k">费</span>
          <span class="ss-v">${costMod ? `<del class="ss-old">${esc(c.cost)}</del>` : ""}${esc(curCost)}${curOd > 0 ? `<small class="ss-sub">/${curOd}</small>` : ""}</span>
        </div>
      `;

      // 手机端第5格：若是无移动力的建筑且带电力，直接展示电力，避免浪费格子
      const isBldWithPwr = c.kind === "building" && (curPower !== null && curPower !== undefined && curPower !== "");
      const movCellHtml = renderStripNumCell(c, "mov", "移", `mov ${isBldWithPwr ? "hide-mob" : ""}`);
      const pwrCellHtml = renderStripNumCell(c, "power", "电", `pwr ${isBldWithPwr ? "show-mob" : "hide-mob"}`);

      const spHtml = spEv
        ? `<div class="ss-cell sp ${spEv.verdict.cls}">
             <span class="ss-k">SP</span>
             <span class="ss-v">${spEv.actualSP}<small class="ss-sub">/${spEv.budgetSP}</small></span>
           </div>`
        : `<div class="ss-cell sp is-empty"><span class="ss-k">SP</span><span class="ss-v dim">—</span></div>`;

      // 提取对建筑/载具/重甲/步兵的精简特攻数值标签（供纯数值横条一眼识别克制与拆家能力）
      const activeTraits = getEffectiveTraits(c);
      const bonusBadges = [];
      if (activeTraits.includes("thermalCut")) {
        const sb = c.id === "GDI_08_kamiyaHina" ? 5 : 4;
        bonusBadges.push(`载+2/建+${sb}真`);
      }
      if (activeTraits.includes("railPierce")) {
        const rb = c.id === "ST_10_anvilRailgun" ? 3 : 2;
        bonusBadges.push(`重甲+2/建+${rb}`);
      }
      if (activeTraits.includes("siege5")) bonusBadges.push("建+5");
      else if (activeTraits.includes("siege3")) {
        bonusBadges.push(`建+${c.id === "BH_10_scorchedBreaker" ? 4 : 3}`);
      }
      if (activeTraits.includes("antiVeh2")) bonusBadges.push("载+2");
      if (activeTraits.includes("antiInf1")) bonusBadges.push("步+1");
      if (activeTraits.includes("camo") && (Number(effectiveVal(c, "atk")) || 0) > 0) bonusBadges.push("破隐+2/建+4");
      if (activeTraits.includes("highSpeedRaid")) bonusBadges.push("破袭+2/建+3");
      const bonusHtml = bonusBadges.map(b => `<span class="ss-bonus-chip">${esc(b)}</span>`).join("");

      return `
        <div class="stat-strip-row rarity-edge-${c.rarity} ${touched ? "row-edited" : ""}" style="--row-accent:${esc(fSpec.accent)};">
          <div class="ss-identity" data-open-item="${c.id}" data-item-group="card" data-faction-key="${fSpec.key}" title="点击调整【${esc(curName)}】数值">
            ${ui.stripScope === "all5" ? `<span class="ss-fac-badge" style="border-color:${esc(fSpec.accent)};color:${esc(fSpec.accent)};">${esc(fSpec.name)}</span>` : ""}
            <span class="tier-tag ${tierCls} ss-tier-mini">${esc(curTier)}</span>
            <span class="ss-unit-name">${esc(curName)}</span>
            ${bonusHtml}
            <span class="ss-role-sub">${esc(c.slot)}</span>
            ${touched ? `<span class="ss-mod-dot" title="已修改">已改</span>` : ""}
          </div>

          <div class="ss-metrics-grid">
            ${costHtml}
            ${renderStripNumCell(c, "atk", "攻", "atk")}
            ${renderStripNumCell(c, "hp", "血", "hp")}
            ${renderStripNumCell(c, "arm", "甲", "arm")}
            ${movCellHtml}
            ${renderStripNumCell(c, "rng", "射", "rng")}
            ${pwrCellHtml}
            ${spHtml}
          </div>

          <div class="ss-deck-ctrl">
            <button type="button" class="qds-btn mini" data-step-count="${c.id}" data-faction-key="${fSpec.key}" data-delta="-1">−</button>
            <span class="ss-cnt-val ${curCount > 0 ? "in-deck" : ""}">${curCount}张</span>
            <button type="button" class="qds-btn mini" data-step-count="${c.id}" data-faction-key="${fSpec.key}" data-delta="1">+</button>
          </div>

          <div class="ss-actions">
            <button type="button" class="ss-edit-btn" data-open-item="${c.id}" data-item-group="card" data-faction-key="${fSpec.key}">🎛️ 改值</button>
          </div>
        </div>
      `;
    }).join("");

    return `
      ${toolbarHtml}
      <div class="stat-strips-wrap">
        ${headerHtml}
        <div class="stat-strips-list">${rowsHtml}</div>
      </div>
    `;
  }

  function bindCardsWorkshopEvents(faction) {
    document.getElementById("btnGoAuditFromCards")?.addEventListener("click", () => setMainMode("audit"));

    document.getElementById("btnQuickStripToggle")?.addEventListener("click", () => {
      ui.viewMode = ui.viewMode === "strips" ? "grid" : "strips";
      renderWorkbench();
    });

    document.querySelectorAll("[data-set-view]").forEach(btn => {
      btn.addEventListener("click", () => {
        ui.viewMode = btn.getAttribute("data-set-view");
        renderWorkbench();
      });
    });

    document.querySelectorAll("[data-apply-preset]").forEach(btn => {
      btn.addEventListener("click", () => {
        const pid = btn.getAttribute("data-apply-preset");
        const preset = (faction.deckPresets || []).find(p => p.id === pid);
        if (!preset) return;
        for (const c of faction.cards) {
          const targetCnt = preset.counts[c.id] || 0;
          const ed = ensureEdit(c.id);
          if (targetCnt === c.count) delete ed.overrides.count;
          else ed.overrides.count = targetCnt;
        }
        // 自定义新增卡归零以免超出30张
        (reviewState.customCards[faction.key] || []).forEach(cc => { cc.count = 0; });
        schedulePersist();
        renderWorkbench();
        showToast(`🎯 已切换至流派【${preset.name}】(30张)！可直接点击实战测试`);
      });
    });

    const btnWizard = document.getElementById("btnOpenNewUnitWizard");
    if (btnWizard) btnWizard.addEventListener("click", () => openNewUnitWizard(faction.key));

    const btnTest = document.getElementById("btnTestFactionNow");
    if (btnTest) {
      btnTest.addEventListener("click", () => {
        setMainMode("sim");
        if (window.ST_SIM_UI) window.ST_SIM_UI.quickStartWithFaction(faction.key);
      });
    }

    document.querySelectorAll("[data-filter-field]").forEach(btn => {
      btn.addEventListener("click", () => {
        ui[btn.getAttribute("data-filter-field")] = btn.getAttribute("data-filter-val");
        renderWorkbench();
      });
    });

    const searchEl = document.getElementById("cardSearchInput");
    if (searchEl) {
      searchEl.addEventListener("input", () => {
        ui.searchQuery = searchEl.value;
        const wrap = document.getElementById("cardsListContainer");
        const filtered = filterCards(getAllCardsForFaction(faction));
        wrap.innerHTML = renderActiveCardListView(faction, filtered);
        bindCardGridActions(faction);
      });
    }

    bindCardGridActions(faction);
  }

  function bindCardGridActions(faction) {
    document.querySelectorAll("[data-strip-opt]").forEach(btn => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-strip-opt");
        const val = btn.getAttribute("data-strip-val");
        ui[key] = val;
        const wrap = document.getElementById("cardsListContainer");
        if (wrap) {
          const filtered = filterCards(getAllCardsForFaction(faction));
          wrap.innerHTML = renderActiveCardListView(faction, filtered);
          bindCardGridActions(faction);
        } else {
          renderWorkbench();
        }
      });
    });

    document.querySelectorAll("[data-open-item]").forEach(btn => {
      btn.addEventListener("click", () => {
        const fKey = btn.getAttribute("data-faction-key") || faction.key;
        openDrawer(fKey, btn.getAttribute("data-item-group"), btn.getAttribute("data-open-item"));
      });
    });

    document.querySelectorAll("[data-step-count]").forEach(btn => {
      btn.addEventListener("click", () => {
        const cardId = btn.getAttribute("data-step-count");
        const fKey = btn.getAttribute("data-faction-key") || faction.key;
        const targetFac = getFaction(fKey);
        const delta = Number(btn.getAttribute("data-delta"));
        const card = getAllCardsForFaction(targetFac).find(x => x.id === cardId);
        if (!card) return;
        const ed = ensureEdit(cardId);
        const cur = Number(effectiveVal(card, "count") ?? 0);
        const next = Math.max(0, Math.min(6, cur + delta));
        if (next === card.count) delete ed.overrides.count;
        else ed.overrides.count = next;
        schedulePersist();
        renderWorkbench();
      });
    });

    document.querySelectorAll("[data-del-custom]").forEach(btn => {
      btn.addEventListener("click", () => {
        const cid = btn.getAttribute("data-del-custom");
        if (!confirm("确定要删除这个自定义新增单位/卡牌吗？")) return;
        reviewState.customCards[faction.key] = (reviewState.customCards[faction.key] || []).filter(x => x.id !== cid);
        delete reviewState.itemEdits[cid];
        schedulePersist();
        renderWorkbench();
        showToast("🗑️ 已删除自定义卡牌");
      });
    });
  }

  // ==================== Tab 3: 技能、词条与基地直建科技视图 ====================
  function renderSkillsAndTechView(faction) {
    const fNote = reviewState.factionNotes[faction.key] || "";
    return `
      <section class="section-block" style="margin-top:12px;">
        <div class="faction-note-box" style="border-top:none;padding-top:0;background:var(--bg-panel);padding:14px;border-radius:12px;border:1px solid var(--border-subtle);">
          <label for="factionNoteInput">📝 【${esc(faction.name)}】阵营整体定位与改动备忘：</label>
          <textarea id="factionNoteInput" placeholder="记录你对【${esc(faction.name)}】整体节奏或机制的想法...">${esc(fNote)}</textarea>
        </div>
      </section>

      <section class="section-block">
        <h3 class="section-title" style="margin-bottom:10px;">一、 指挥官被动 & 大本营常驻技能</h3>
        <div class="skills-grid">
          ${faction.skills.map(sk => {
            const touched = isItemNeedingAction(sk);
            const costVal = effectiveVal(sk, "cost");
            return `
              <div class="skill-card ${touched ? "has-edit" : ""}">
                <div>
                  <div class="skill-card-head">
                    <div>
                      <div class="skill-name">${esc(effectiveVal(sk, "name"))}</div>
                      <div class="skill-prereq">[${esc(effectiveVal(sk, "techTier"))}] ${costVal > 0 ? costVal + " 费 · " : "常驻被动 · "}${esc(effectiveVal(sk, "prereq"))}</div>
                    </div>
                  </div>
                  <div class="skill-effect" style="margin-top:8px;">${esc(effectiveVal(sk, "effect"))}</div>
                </div>
                <div style="display:flex;justify-content:flex-end;border-top:1px solid var(--border-subtle);padding-top:8px;">
                  <button class="btn-open-drawer" data-open-item="${sk.id}" data-item-group="skill">🎛️ 修改技能费用/描述</button>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      </section>

      <section class="section-block">
        <h3 class="section-title" style="margin-bottom:10px;">二、 大本营直建科技树（修改后在模拟实战中实时生效！）</h3>
        <div class="tech-tree-grid">
          ${faction.hqBuildings.map(b => {
            const touched = isItemNeedingAction(b);
            return `
              <div class="tech-node ${touched ? "has-edit" : ""}">
                <img class="tech-thumb" src="${esc(b.art)}" alt="${esc(b.name)}" />
                <div class="tech-body">
                  <div class="tech-title-row">
                    <span class="tier-tag ${b.techTier === "T2" ? "T2" : ""}">${esc(effectiveVal(b, "techTier"))} · ${esc(b.slot)}</span>
                    <button class="btn-open-drawer" data-open-item="${b.id}" data-item-group="hq_build">🎛️ 改数值</button>
                  </div>
                  <div class="tech-name" style="margin-top:3px;">${esc(effectiveVal(b, "name"))}</div>
                  <div class="tech-stats">
                    <span class="mini-pill">💰 ${esc(effectiveVal(b, "cost"))}费</span>
                    <span class="mini-pill">⚡ ${esc(effectiveVal(b, "power"))}电</span>
                    <span class="mini-pill">❤️ HP ${esc(effectiveVal(b, "hp"))}</span>
                    <span class="mini-pill">🛡️ ARM ${esc(effectiveVal(b, "arm"))}</span>
                  </div>
                  <div style="font-size:12px;color:#cbd5e1;">${esc(effectiveVal(b, "effect"))}</div>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      </section>

      <section class="section-block">
        <h3 class="section-title" style="margin-bottom:10px;">三、 四大阵营专属机制词条</h3>
        <div class="traits-grid">
          ${faction.traits.map(tr => `
            <div class="trait-card ${isItemNeedingAction(tr) ? "has-edit" : ""}">
              <div class="trait-name">
                <span>◆ ${esc(effectiveVal(tr, "name"))}</span>
                <button class="btn-open-drawer" data-open-item="${tr.id}" data-item-group="trait">✏️ 编辑</button>
              </div>
              <div class="trait-desc">${esc(effectiveVal(tr, "desc"))}</div>
            </div>
          `).join("")}
        </div>
      </section>
    `;
  }

  function bindSkillsEvents(faction) {
    const fInput = document.getElementById("factionNoteInput");
    if (fInput) {
      fInput.addEventListener("input", () => {
        reviewState.factionNotes[faction.key] = fInput.value;
        schedulePersist();
      });
    }
    document.querySelectorAll("[data-open-item]").forEach(btn => {
      btn.addEventListener("click", () => {
        openDrawer(faction.key, btn.getAttribute("data-item-group"), btn.getAttribute("data-open-item"));
      });
    });
  }

  // ==================== Tab 4: 手机保存、多槽位快照与导入导出 ====================
  function renderSyncView() {
    const stats = countGlobalStats();
    const md = buildMarkdownReport();

    return `
      <section class="sync-card-panel">
        <div class="sync-status-banner">
          <div style="font-size:24px;">🟢</div>
          <div>
            <div style="font-weight:800;font-size:15px;">手机浏览器实时自动保存已开启</div>
            <div style="font-size:12.5px;color:var(--text-muted);">
              你每一次点按加减数值、勾选词条或新增单位，都会立即存入本机缓存（共已改 <strong>${stats.actionCount}</strong> 处，新增 <strong>${stats.customUnitCount}</strong> 个单位），并在【⚔️ 模拟实战】中即时生效！
            </div>
          </div>
        </div>

        <h3 class="section-title" style="margin:18px 0 10px;">📦 手机本地多方案存档槽（方便对比不同平衡方案）</h3>
        <div class="slots-grid">
          ${[0, 1, 2].map(idx => {
            const sl = saveSlots[idx];
            return `
              <div class="slot-box">
                <div class="slot-title">方案槽位 #${idx + 1}</div>
                <div class="slot-meta">${sl ? `保存于 ${esc(sl.savedAt)} · ${sl.modCount}处改动` : "（空槽位）"}</div>
                <div class="slot-btns">
                  <button class="btn-action primary" data-slot-save="${idx}">💾 存入此槽</button>
                  ${sl ? `<button class="btn-action" data-slot-load="${idx}">📂 读取</button>` : ""}
                </div>
              </div>
            `;
          }).join("")}
        </div>

        <h3 class="section-title" style="margin:20px 0 10px;">📲 跨设备同步（手机 ↔ 电脑一键互传）</h3>
        <div class="sync-actions-grid">
          <button class="btn-big-cta play-faction" id="btnCopyShareJson">
            📋 一键复制存档代码 (发微信/备忘录)
          </button>
          <button class="btn-big-cta add-unit" id="btnCopyMdReport">
            📝 复制 Markdown 修改清单 (发给 AI)
          </button>
          <button class="btn-action" id="btnDownloadJson">💾 下载 JSON 文件</button>
          <label class="btn-action" style="cursor:pointer;justify-content:center;">
            📂 选择 JSON 文件导入
            <input type="file" id="inputImportJsonFile" accept=".json" style="display:none;" />
          </label>
          <button class="btn-action" id="btnDownloadMd">📥 下载 .md 报告</button>
          <button class="btn-action" id="btnResetAllData" style="color:#fda4af;border-color:rgba(244,63,94,0.4);">🗑️ 恢复出厂默认</button>
        </div>

        <div class="paste-import-box">
          <label>📥 粘贴存档代码直接导入（在手机上粘贴刚才复制的 JSON 代码）：</label>
          <textarea id="pasteJsonArea" rows="3" placeholder="在此粘贴完整的 JSON 存档代码..."></textarea>
          <button class="btn-action primary" id="btnApplyPastedJson" style="margin-top:8px;">✅ 立即解析并导入存档</button>
        </div>
      </section>

      <section class="summary-panel" style="margin-top:18px;">
        <h3 class="section-title" style="margin-bottom:10px;">📊 实时生成的五国修改与新增单位清单预览</h3>
        <pre class="md-preview">${esc(md)}</pre>
      </section>
    `;
  }

  function bindSyncEvents() {
    document.querySelectorAll("[data-slot-save]").forEach(btn => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-slot-save"));
        const stats = countGlobalStats();
        saveSlots[idx] = {
          savedAt: new Date().toLocaleString("zh-CN", { hour12: false }),
          modCount: stats.actionCount,
          state: JSON.parse(JSON.stringify(reviewState))
        };
        localStorage.setItem(SLOTS_KEY, JSON.stringify(saveSlots));
        renderWorkbench();
        showToast(`💾 已保存当前配置到 方案槽位 #${idx + 1}`);
      });
    });

    document.querySelectorAll("[data-slot-load]").forEach(btn => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-slot-load"));
        const sl = saveSlots[idx];
        if (!sl || !sl.state) return;
        reviewState = JSON.parse(JSON.stringify(sl.state));
        schedulePersist();
        renderWorkbench();
        showToast(`📂 已加载 方案槽位 #${idx + 1}`);
      });
    });

    document.getElementById("btnCopyShareJson")?.addEventListener("click", async () => {
      const raw = JSON.stringify(reviewState);
      try {
        await navigator.clipboard.writeText(raw);
        showToast("✅ 已复制完整存档代码！可直接粘贴到手机/电脑同步");
      } catch (_) {
        const area = document.getElementById("pasteJsonArea");
        if (area) { area.value = raw; area.select(); }
        showToast("已填入下方文本框，请长按全选复制");
      }
    });

    document.getElementById("btnCopyMdReport")?.addEventListener("click", async () => {
      const md = buildMarkdownReport();
      try {
        await navigator.clipboard.writeText(md);
        showToast("✅ 已复制 Markdown 修改清单！可直接发给 AI 同步进 Unity");
      } catch (_) {
        showToast("请长按下方预览框复制");
      }
    });

    document.getElementById("btnDownloadJson")?.addEventListener("click", () => {
      downloadBlob(JSON.stringify(reviewState, null, 2), "severed_tide_cards_save.json", "application/json;charset=utf-8");
    });

    document.getElementById("btnDownloadMd")?.addEventListener("click", () => {
      downloadBlob(buildMarkdownReport(), "五国卡牌修改与新增清单.md", "text/markdown;charset=utf-8");
    });

    document.getElementById("inputImportJsonFile")?.addEventListener("change", ev => {
      const file = ev.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => importJsonString(String(reader.result));
      reader.readAsText(file, "utf-8");
      ev.target.value = "";
    });

    document.getElementById("btnApplyPastedJson")?.addEventListener("click", () => {
      const raw = document.getElementById("pasteJsonArea")?.value?.trim();
      if (!raw) { showToast("请先粘贴 JSON 存档内容"); return; }
      importJsonString(raw);
    });

    document.getElementById("btnResetAllData")?.addEventListener("click", () => {
      if (!confirm("确定清空所有改卡数值与自定义新增单位，恢复五国初始数据吗？")) return;
      reviewState = {
        version: "3.7-v22-ingame",
        factionNotes: {},
        itemEdits: {},
        customCards: {},
        proposalFeedback: {},
        proposalPreviewActive: true,
        appliedProposalVersion: "",
        settings: { useEditedInSim: true, allowFlexDeck: true }
      };
      syncProposalOverridesSilent(true);
      schedulePersist();
      renderWorkbench();
      showToast("↺ 已恢复全部出厂默认设置");
    });
  }

  function importJsonString(raw) {
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") throw new Error("内容不是有效对象");
      reviewState = Object.assign({
        version: "3.0-mobile-sim",
        factionNotes: {},
        itemEdits: {},
        customCards: {},
        settings: { useEditedInSim: true, allowFlexDeck: true }
      }, parsed);
      schedulePersist();
      renderWorkbench();
      showToast("✅ 存档导入成功！所有修改与新单位已就绪");
    } catch (err) {
      alert("存档代码格式有误：" + err.message);
    }
  }

  // ==================== Tab 5: 平衡性调整方案提案 (待审阅反馈) & 五国强度统计报告 ====================
  function ensureProposalFb(propId) {
    if (!reviewState.proposalFeedback) reviewState.proposalFeedback = {};
    if (!reviewState.proposalFeedback[propId]) {
      reviewState.proposalFeedback[propId] = { decision: "pending", comment: "" };
    }
    return reviewState.proposalFeedback[propId];
  }

  function syncProposalOverridesSilent(enable) {
    const PROP = window.ST_BALANCE_PROPOSAL;
    if (!PROP) return;
    const statFields = ["atk", "hp", "arm", "mov", "rng", "cost", "overdriveCost", "subtitle", "effect", "keywords", "spellSpOverride", "spellPartsOverride", "_proposalApplied"];
    // 清理所有卡牌上由上一版提案写入的字段（保留 count 与用户自定义项）
    for (const fac of DATA.factions) {
      for (const rc of fac.cards) {
        const ed = reviewState.itemEdits?.[rc.id];
        if (!ed || !ed.overrides) continue;
        if (ed.overrides._proposalApplied || reviewState.proposalPreviewActive) {
          statFields.forEach(k => delete ed.overrides[k]);
        }
      }
    }
    if (enable) {
      for (const cp of PROP.cardProposals) {
        const fb = reviewState.proposalFeedback?.[cp.id];
        if (fb?.decision === "reject") continue;
        const ed = ensureEdit(cp.cardId);
        Object.entries(cp.overrides).forEach(([k, v]) => { ed.overrides[k] = v; });
        ed.overrides._proposalApplied = true;
      }
      reviewState.appliedProposalVersion = PROP.version;
    } else {
      reviewState.appliedProposalVersion = "manual-reverted-v22";
    }
    reviewState.proposalPreviewActive = !!enable;
  }

  function applyAllProposalsPreview(enable) {
    syncProposalOverridesSilent(enable);
    schedulePersist();
    renderWorkbench();
    showToast(enable ? "🧪 已启用 v2.2 游戏实装版数值！可去【实战模拟】或【纯数值横条】查看改前→改后高亮" : "↺ 已临时切回调整前原版数值以供对比");
  }

  function buildProposalFeedbackMarkdown() {
    const PROP = window.ST_BALANCE_PROPOSAL;
    if (!PROP) return "";
    const lines = [];
    lines.push("# 《深渊：断潮》SP 平衡性调整提案 · 玩家审阅反馈单");
    lines.push("");
    const allProps = [
      ...PROP.systemProposals.map(s => ({ id: s.id, name: s.title, after: s.after })),
      ...PROP.cardProposals.map(c => ({ id: c.id, name: `[${getFaction(c.factionKey).name}] ${c.cardName}`, after: c.afterText }))
    ];

    let reviewedCount = 0;
    for (const p of allProps) {
      const fb = reviewState.proposalFeedback?.[p.id];
      const hasComment = fb?.comment && fb.comment.trim().length > 0;
      if ((!fb || fb.decision === "pending") && !hasComment) continue;
      reviewedCount++;
      const badge = fb.decision === "approve" ? "✅ 赞同执行" : fb.decision === "reject" ? "✋ 保留原版(不改)" : "💬 修改意见";
      lines.push(`- **${p.name}** → **${badge}**`);
      lines.push(`  - 原提案内容：\`${p.after}\``);
      if (hasComment) lines.push(`  - **我的修改反馈**：${fb.comment.trim()}`);
    }
    if (reviewedCount === 0) {
      lines.push("> 尚未逐条勾选特殊异议（若整体赞同本套方案，可直接告知 AI 按提案全量执行，或在需要微调的条目下点选「暂不改 / 写意见」）。");
    }
    return lines.join("\n");
  }

  function renderDiffPill(diffStr) {
    const isUp = /(\d+)\s*→\s*(\d+)/.test(diffStr)
      ? Number(RegExp.$2) > Number(RegExp.$1)
      : (diffStr.includes("+") || diffStr.includes("保留") || diffStr.includes("新增") || diffStr.includes("加装")) && !diffStr.includes("取消");
    return `<span class="v2-diff-pill ${isUp ? "up" : "down"}">${isUp ? "▲ " : "▼ "}${esc(diffStr)}</span>`;
  }

  function renderProposalSubView() {
    const PROP = window.ST_BALANCE_PROPOSAL;
    if (!PROP) return `<div class="empty-hint-box">正在加载平衡调整提案...</div>`;

    const cmp = window.ST_SP_THEORY?.computeBeforeAfterDeckComparison
      ? window.ST_SP_THEORY.computeBeforeAfterDeckComparison(reviewState.proposalFeedback)
      : null;

    const totalItems = PROP.systemProposals.length + PROP.cardProposals.length;
    let approvedCnt = 0, rejectedCnt = 0, commentedCnt = 0;
    Object.values(reviewState.proposalFeedback || {}).forEach(fb => {
      if (fb.decision === "approve") approvedCnt++;
      if (fb.decision === "reject") rejectedCnt++;
      if (fb.comment && fb.comment.trim()) commentedCnt++;
    });

    // Lookup card art quickly
    const rawCardMap = {};
    DATA.factions.forEach(f => f.cards.forEach(c => { rawCardMap[c.id] = c; }));

    // 1) 五大阵营三套卡组均值「改前 vs 改后」总表
    const factionCmpHtml = cmp ? `
      <section class="section-block">
        <h3 class="section-title" style="margin-bottom:10px;">一、 五大阵营整体「改前 vs 改后」平均 SP 强度对比（含各阵营保留王牌）</h3>
        <div class="v2-fac-cmp-grid">
          ${cmp.factionsSummary.map(fs => {
            const bPct = Math.min(100, Math.round((fs.beforeAvgCardSP / 30) * 100));
            const aPct = Math.min(100, Math.round((fs.afterAvgCardSP / 30) * 100));
            const dSign = fs.deltaAvgCardSP > 0 ? "+" : "";
            return `
              <div class="v2-fac-card" style="--fac-c:${esc(fs.accent)};">
                <div class="v2-fac-top">
                  <div class="v2-fac-title">
                    <img src="${esc(fs.emblem)}" alt="${esc(fs.name)}" />
                    <div>
                      <strong>${esc(fs.fullName)}</strong>
                      <div class="v2-fac-sub">三套30张预设卡组平均核算</div>
                    </div>
                  </div>
                  <div class="v2-sp-hero-box">
                    <span class="v2-sp-lbl">单卡平均 SP (改前 → 改后)</span>
                    <div class="v2-sp-nums">
                      <span class="old">${fs.beforeAvgCardSP.toFixed(2)}</span>
                      <span class="arr">→</span>
                      <strong class="new">${fs.afterAvgCardSP.toFixed(2)} SP</strong>
                      <em class="delta">${dSign}${fs.deltaAvgCardSP.toFixed(2)}</em>
                    </div>
                  </div>
                </div>

                <div class="v2-bars-pair">
                  <div class="v2-bar-line">
                    <span class="bl-tag">改前整套均值</span>
                    <div class="bl-track"><div class="bl-fill before" style="width:${bPct}%;"></div></div>
                    <span class="bl-val">${fs.beforeAvgDeckSP.toFixed(1)} SP</span>
                  </div>
                  <div class="v2-bar-line">
                    <span class="bl-tag new">改后整套均值</span>
                    <div class="bl-track"><div class="bl-fill after" style="width:${aPct}%;"></div></div>
                    <strong class="bl-val new">${fs.afterAvgDeckSP.toFixed(1)} SP</strong>
                  </div>
                </div>

                <div class="v2-fac-metrics-row">
                  <span>💎 单费转化：<strong>${fs.beforeSpPerCost} → ${fs.afterSpPerCost} SP/费</strong></span>
                  <span>📐 标准锚点倍率：<strong>${fs.beforeMult}x → ${fs.afterMult}x</strong></span>
                </div>

                ${fs.marqueeNote ? `<div class="v2-marquee-note">${esc(fs.marqueeNote)}</div>` : ""}
              </div>
            `;
          }).join("")}
        </div>
      </section>
    ` : "";

    // 2) 全部 15 套可选卡组逐套「改前 vs 改后」对比表
    const decksCmpHtml = cmp ? `
      <section class="section-block">
        <h3 class="section-title" style="margin-bottom:10px;">二、 全部 15 套可选预设卡组（五国 × 各 3 套）逐套「改前 vs 改后」对比明细</h3>
        <div class="compact-table-wrap">
          <table class="compact-table v2-decks-table">
            <thead>
              <tr>
                <th>阵营与套牌名称 (30张)</th>
                <th style="text-align:center;">均费</th>
                <th style="text-align:center;">整套总 SP (改前 → 改后)</th>
                <th style="text-align:center;">单卡平均 SP (改前 → 改后)</th>
                <th style="text-align:center;">单费转化 SP/费</th>
                <th style="text-align:center;">锚点倍率</th>
                <th style="text-align:right;">总 SP 变化</th>
              </tr>
            </thead>
            <tbody>
              ${cmp.allDecksComparison.map(dk => {
                const up = dk.deltaTotalSP >= 0;
                const sign = dk.deltaTotalSP > 0 ? "+" : "";
                return `
                  <tr style="border-left:4px solid ${esc(dk.accent)};">
                    <td>
                      <span class="ss-fac-badge" style="border-color:${esc(dk.accent)};color:${esc(dk.accent)};margin-right:6px;">${esc(dk.factionName)}</span>
                      <strong>${esc(dk.deckName)}</strong>
                    </td>
                    <td style="text-align:center;">${esc(dk.avgCost)}</td>
                    <td style="text-align:center;white-space:nowrap;">
                      <span class="v2-old-inline">${dk.beforeTotalSP.toFixed(1)}</span> → <strong class="v2-new-inline">${dk.afterTotalSP.toFixed(1)}</strong>
                    </td>
                    <td style="text-align:center;white-space:nowrap;">
                      <span class="v2-old-inline">${dk.beforeAvgCardSP.toFixed(2)}</span> → <strong class="v2-new-inline">${dk.afterAvgCardSP.toFixed(2)}</strong>
                    </td>
                    <td style="text-align:center;white-space:nowrap;">
                      <span class="v2-old-inline">${dk.beforeSpPerCost.toFixed(2)}</span> → <strong>${dk.afterSpPerCost.toFixed(2)}</strong>
                    </td>
                    <td style="text-align:center;white-space:nowrap;">
                      <span class="v2-old-inline">${dk.beforeMult.toFixed(2)}x</span> → <strong>${dk.afterMult.toFixed(2)}x</strong>
                    </td>
                    <td style="text-align:right;white-space:nowrap;">
                      <span class="v2-delta-badge ${up ? "up" : "down"}">${sign}${dk.deltaTotalSP.toFixed(1)} SP</span>
                    </td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      </section>
    ` : "";

    const sysHtml = PROP.systemProposals.map(sp => {
      const fb = ensureProposalFb(sp.id);
      return `
        <div class="proposal-card ${fb.decision === "approve" ? "dec-approve" : fb.decision === "reject" ? "dec-reject" : ""}">
          <div class="prop-top-row">
            <div class="prop-title">⚙️ ${esc(sp.title)}</div>
            <div class="prop-decision-btns">
              <button type="button" class="prop-btn ${fb.decision === "approve" ? "active-app" : ""}" data-prop-dec="${sp.id}" data-val="approve">✅ 赞同</button>
              <button type="button" class="prop-btn ${fb.decision === "reject" ? "active-rej" : ""}" data-prop-dec="${sp.id}" data-val="reject">✋ 暂不改</button>
            </div>
          </div>
          <div class="prop-diff-grid">
            <div class="prop-before"><span>改前现状：</span>${esc(sp.before)}</div>
            <div class="prop-after"><span>改后方案：</span><strong>${esc(sp.after)}</strong></div>
          </div>
          <div class="prop-reason">💡 <strong>设计逻辑：</strong>${esc(sp.reason)}</div>
          <input type="text" class="prop-comment-input" data-prop-note="${sp.id}"
                 placeholder="💬 对此条规则有不同想法？在此输入反馈（自动保存）..."
                 value="${esc(fb.comment || "")}" />
        </div>
      `;
    }).join("");

    // 单卡按痛点分类筛选计数
    const catCounts = {
      all: PROP.cardProposals.length,
      range_nerf: PROP.cardProposals.filter(x => x.category === "range_nerf").length,
      de_armor: PROP.cardProposals.filter(x => x.category === "de_armor").length,
      low_buff: PROP.cardProposals.filter(x => x.category === "low_buff").length,
      deck_buff: PROP.cardProposals.filter(x => x.category === "deck_buff").length
    };

    const factionGroupsHtml = DATA.factions.map(fac => {
      const list = PROP.cardProposals.filter(c =>
        c.factionKey === fac.key && (ui.propCatFilter === "all" || c.category === ui.propCatFilter)
      );
      if (!list.length) return "";
      return `
        <div class="prop-faction-block">
          <div class="prop-faction-header" style="border-left:4px solid ${fac.accent};">
            <img src="${esc(fac.emblem)}" style="width:26px;height:26px;object-fit:contain;" />
            <strong>${esc(fac.fullName)}（当前显示 ${list.length} 张调整单位）</strong>
          </div>
          <div class="prop-cards-list">
            ${list.map(cp => {
              const fb = ensureProposalFb(cp.id);
              const rawC = rawCardMap[cp.cardId];
              const evPair = cmp?.cardBeforeAfterMap?.[cp.cardId];
              const bSp = evPair ? evPair.beforeEv.actualSP : null;
              const aSp = evPair ? evPair.afterEv.actualSP : null;
              const dSp = (bSp !== null && aSp !== null) ? Number((aSp - bSp).toFixed(1)) : 0;
              const pillsHtml = (cp.diffs || []).map(renderDiffPill).join("");

              return `
                <div class="proposal-card ${fb.decision === "approve" ? "dec-approve" : fb.decision === "reject" ? "dec-reject" : ""}">
                  <div class="prop-top-row">
                    <div class="v2-card-head-left">
                      ${rawC ? `<img class="v2-mini-thumb" src="${esc(rawC.art)}" alt="" />` : ""}
                      <div>
                        <div>
                          <span class="prop-dir-tag">${esc(cp.direction)}</span>
                          <strong class="prop-card-name">${esc(cp.cardName)}</strong>
                          ${bSp !== null ? `<span class="v2-card-sp-tag ${dSp >= 0 ? "up" : "down"}">📐 ${bSp} → ${aSp} SP (${dSp >= 0 ? "+" : ""}${dSp})</span>` : ""}
                        </div>
                        ${pillsHtml ? `<div class="v2-diff-pills-row">${pillsHtml}</div>` : ""}
                      </div>
                    </div>
                    <div class="prop-decision-btns">
                      <button type="button" class="prop-btn ${fb.decision === "approve" ? "active-app" : ""}" data-prop-dec="${cp.id}" data-val="approve">✅ 赞同</button>
                      <button type="button" class="prop-btn ${fb.decision === "reject" ? "active-rej" : ""}" data-prop-dec="${cp.id}" data-val="reject">✋ 保留原版</button>
                      <button type="button" class="prop-btn" data-audit-edit-card="${cp.cardId}" data-audit-fk="${cp.factionKey}">🎛️ 微调</button>
                    </div>
                  </div>
                  <div class="prop-diff-grid">
                    <div class="prop-before"><span>改前面板：</span>${esc(cp.beforeText)}</div>
                    <div class="prop-after"><span>改后面板：</span><strong>${esc(cp.afterText)}</strong></div>
                  </div>
                  <div class="prop-reason">📐 <strong>调整理由：</strong>${esc(cp.reason)}</div>
                  <input type="text" class="prop-comment-input" data-prop-note="${cp.id}"
                         placeholder="💬 想改成别的数值？在此直接填写修改意见..."
                         value="${esc(fb.comment || "")}" />
                </div>
              `;
            }).join("")}
          </div>
        </div>
      `;
    }).join("");

    return `
      <section class="audit-hero-banner">
        <div class="audit-hero-head">
          <div>
            <div class="audit-eyebrow">📋 v2.2 游戏实装正式版平衡方案 · 已标记：✅赞同 ${approvedCnt} / ✋不改 ${rejectedCnt} / 💬批注 ${commentedCnt}（共 ${totalItems} 项）</div>
            <h2>${esc(PROP.title)}</h2>
          </div>
        </div>
        <p class="audit-lead-text">${esc(PROP.leadSummary)}</p>

        <!-- 四大关键改前 vs 改后量化指标卡 -->
        <div class="v2-kpi-strip">
          <div class="v2-kpi-box">
            <span class="k-lbl">🏗️ 基地直建与电厂</span>
            <strong class="k-val">2 / 4 / 7费 + 冷却1轮</strong>
            <span class="k-sub">全阵营电厂统一 +5 HP (12~15血)</span>
          </div>
          <div class="v2-kpi-box">
            <span class="k-lbl">🎯 非传说超远射程</span>
            <strong class="k-val">射5/全图 → 0 种</strong>
            <span class="k-sub">★传说卡100%恢复特殊射程</span>
          </div>
          <div class="v2-kpi-box">
            <span class="k-lbl">🛡️ 莱茵卸甲 & 1~2费梯度</span>
            <strong class="k-val">1费 2攻/5~6血</strong>
            <span class="k-sub">莱茵卸重甲 · 9张2费恢复原值</span>
          </div>
          <div class="v2-kpi-box highlight">
            <span class="k-lbl">🚀 15套卡组 830+ SP 托底</span>
            <strong class="k-val">${cmp ? `${cmp.under800BeforeCount}套<800 → ${cmp.under800AfterCount}套` : "5套<800 → 0套"}</strong>
            <span class="k-sub">全员 ${cmp ? `${cmp.minAfterDeckSP}~${cmp.maxAfterDeckSP}` : "830~915"} SP · 均卡极差 ${cmp ? cmp.afterSpread : "0.26"} SP</span>
          </div>
        </div>

        <div class="prop-toolbar-actions">
          ${reviewState.proposalPreviewActive ? `
            <button type="button" class="btn-big-cta" style="background:#dc2626;border-color:#fca5a5;color:#fff;" id="btnRevertProposalPreview">
              ↺ 临时切回调整前原版对比
            </button>
          ` : `
            <button type="button" class="btn-big-cta add-unit" id="btnApplyProposalPreview">
              ✅ 恢复 v2.2 游戏实装版数值
            </button>
          `}
          <button type="button" class="btn-big-cta play-faction" id="btnApplyAndViewStrips">
            📊 去【纯数值横条】看全员前→后对比
          </button>
          <button type="button" class="btn-action gold" id="btnCopyProposalFeedback">
            📋 复制我的审阅反馈
          </button>
          <button type="button" class="btn-action" id="btnApproveAllProps">
            ✅ 全部标记赞同
          </button>
        </div>
      </section>

      ${factionCmpHtml}
      ${decksCmpHtml}

      <section class="section-block">
        <h3 class="section-title" style="margin-bottom:12px;">三、 全局核心整改原则（5 项 · 已同步进游戏）</h3>
        <div class="prop-cards-list">${sysHtml}</div>
      </section>

      <section class="section-block">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
          <h3 class="section-title" style="margin:0;">四、 逐张卡牌「改前 → 改后」红绿高亮对比清单（共 ${catCounts.all} 张）</h3>
          <div class="sst-group">
            <button type="button" class="sst-pill ${ui.propCatFilter === "all" ? "active" : ""}" data-prop-cat="all">全部改动 (${catCounts.all})</button>
            <button type="button" class="sst-pill ${ui.propCatFilter === "range_nerf" ? "active" : ""}" data-prop-cat="range_nerf">🎯 砍非传说超远射程 (${catCounts.range_nerf})</button>
            <button type="button" class="sst-pill ${ui.propCatFilter === "de_armor" ? "active" : ""}" data-prop-cat="de_armor">🛡️ 莱茵卸重甲 (${catCounts.de_armor})</button>
            <button type="button" class="sst-pill ${ui.propCatFilter === "low_buff" ? "active" : ""}" data-prop-cat="low_buff">⚡ 1费2攻5~6血 (${catCounts.low_buff})</button>
            <button type="button" class="sst-pill ${ui.propCatFilter === "deck_buff" ? "active" : ""}" data-prop-cat="deck_buff">🚀 弱势卡组补强上800+ (${catCounts.deck_buff})</button>
          </div>
        </div>
        ${factionGroupsHtml}
      </section>
    `;
  }

  function renderBalanceAuditView() {
    if (!window.ST_SP_THEORY) return `<div class="empty-hint-box">正在加载 SP 评价理论引擎...</div>`;

    const subTabsBar = `
      <div class="audit-subtabs">
        <button type="button" class="audit-subtab-btn ${ui.auditSubTab === "proposal" ? "active" : ""}" data-audit-sub="proposal">
          📋 平衡调整方案提案（待您审阅反馈）
        </button>
        <button type="button" class="audit-subtab-btn ${ui.auditSubTab === "stats" ? "active" : ""}" data-audit-sub="stats">
          📊 五国实时 SP 强度排行 & 理论锚点表 ${reviewState.proposalPreviewActive ? "（🧪当前为套用提案后数据）" : ""}
        </button>
      </div>
    `;

    if (ui.auditSubTab === "proposal") {
      return subTabsBar + renderProposalSubView();
    }

    const report = window.ST_SP_THEORY.computeFullBalanceReport();
    const { factionsReport, totalRedFlags } = report;

    const anchorRows = [
      ["1 费", "5 SP", "1 / 1 / 3 / 0", "—", "占点工兵或一次性兑子刀口，被 2~4 费顺手清理"],
      ["2 费", "8 SP", "2 / 2 / 4 / 0", "—", "全表基准锚点：同类互砍标准 2 刀死 (HTK=2)，绝不堵格"],
      ["3 费", "11 SP", "3 / 3 / 5 / 0", "3 / 2 / 4 / 1", "1甲铁卫(3SP)令2费伤害腰斩(4刀才死)"],
      ["4 费", "14 SP", "4 / 4 / 6 / 0", "4 / 3 / 5 / 1", "第1道质变锁：4攻一刀秒2费满血；与3/5/1对砍双双2刀平换"],
      ["5 费", "17 SP", "5 / 5 / 7 / 0", "5 / 4 / 6 / 1", "第2道质变锁：5攻一刀秒3费无甲(5血)与3费铁卫(4血1甲)"],
      ["6 费", "20 SP", "6 / 6 / 8 / 0", "6 / 4 / 5 / 2", "2甲(7SP)正式常驻战线，≤3费近战全员强制1伤刮痧"],
      ["7 费", "24 SP (+1)", "7 / 7 / 10 / 0", "7 / 6 / 8 / 1", "第3道质变锁：6攻精准一刀斩杀4费抗线重步(5血1甲)"],
      ["8 费", "28 SP (+2)", "—", "8 / 7 / 7 / 2", "终局清场锁：7攻一刀秒5费主力(6血1甲)，2回合终结残局"]
    ];

    return subTabsBar + `
      <!-- 顶部核心结论总括 -->
      <section class="audit-hero-banner">
        <div class="audit-hero-head">
          <div>
            <div class="audit-eyebrow">📐 基于「1 SP = 1 HP = 0.5 ATK · HTK=2 · 双曲线微缩护甲」理论模型实时演算</div>
            <h2>《深渊：断潮》全局平衡性体检 & 五大阵营强度统计报告</h2>
          </div>
          <button type="button" class="btn-big-cta play-faction" id="btnTryMicro4InSim">
            ⚔️ 去沙盘体验「四则反击规则」
          </button>
        </div>

        <p class="audit-lead-text">
          本页全部数据均由你当前卡池面板<strong>实时动态演算</strong>（你在【改卡/新增】中修改任意单位数值后，返回本页将立即看到最新 SP 分值与阵营排名变化）。
        </p>

        <!-- 四大核心平衡性诊断卡片 -->
        <div class="diag-cards-grid">
          <div class="diag-card warn">
            <div class="diag-title">① 空间预算白送与「风筝税」泛滥</div>
            <div class="diag-stat">五国携带卡组中共有 <strong>${totalRedFlags.kiteDeckCopies} 张</strong> 机动单位同时具备「射程≥2 + 移动≥3」</div>
            <p>按理论，射程2(4SP)+移动3(4SP)+风筝税(2SP)本应从攻血面板扣除 <strong>10 SP</strong>；但现行卡表在赋予远程与高移速的同时保留了 8~12 点高血量，导致纯近战起手兵（如白鹫喷火兵）天然亏模 4~6 SP。</p>
          </div>

          <div class="diag-card danger">
            <div class="diag-title">② 护甲与射程红线越级统计</div>
            <div class="diag-stat">≤4费常速2甲：<strong>${totalRedFlags.armor2Under4.length} 种</strong> ｜ &lt;5费射程≥3：<strong>${totalRedFlags.range3Under5.length} 种</strong> ｜ 3甲超上限：<strong>${totalRedFlags.armor3OverCap.length} 种</strong></div>
            <p>
              <strong>≤4费2甲点名：</strong>${esc(totalRedFlags.armor2Under4.join("、") || "无（已全部修正！）")}<br/>
              <strong>&lt;5费射程3点名：</strong>${esc(totalRedFlags.range3Under5.join("、") || "无（已全部修正！）")}
            </p>
          </div>

          <div class="diag-card info">
            <div class="diag-title">③ 交火刀数 (HTK) 拖慢与棋盘拥堵</div>
            <div class="diag-stat">理论理想节奏：<strong>同级 2 刀死 / 隔两费 1 刀秒</strong> ｜ 现行实测均值：<strong>3.3 ~ 4.0 刀</strong></div>
            <p>现行 2 费步兵(3攻 vs 8血1甲)互射需 <strong>4 刀</strong> 才死，4 费主战打 2 费需 2 刀，7 费重炮打 4 费 2 甲也需 2 炮。旧杂兵清不掉引发中盘堵格，变相把腾龙「整轴贯穿」和白鹫「范围灼烧」收益放大了近一倍。</p>
          </div>

          <div class="diag-card emerald">
            <div class="diag-title">④ 反击悖论与「微缩四则反击」实装</div>
            <div class="diag-stat">已同步支持：<strong>先攻致死免反 + 1次警戒槽(◆) + 贴脸牵制夹击免反(+1伤)</strong></div>
            <p>在小整数曲线中，无限全额反击会导致近战「谁先出刀谁必死」。模拟沙盘现已默认实装【微缩四则反击体系】：近战先派肉盾骗掉敌方 ◆ 警戒槽，或友军贴脸牵制自动触发【夹击】无伤切入！</p>
          </div>
        </div>
      </section>

      <!-- 模块一：五国综合强度梯度排行榜 & 量化对比矩阵 -->
      <section class="section-block">
        <div class="section-header">
          <div>
            <h3 class="section-title">一、 五大阵营综合强度梯度榜（Tier List）与 30 张卡组 SP 统计表</h3>
            <div class="section-sub">综合评估各阵营 30 张牌组总模型分、单费转化率 (SP/费)、空间压制分、抗线容错与现行环境克制链</div>
          </div>
        </div>

        <div class="compact-table-wrap" style="margin-bottom:16px;">
          <table class="compact-table">
            <thead>
              <tr>
                <th>强度排名与梯度</th>
                <th>阵营</th>
                <th>卡组实际总 SP / 理论预算</th>
                <th>理论溢模倍率</th>
                <th>单位均面板分 (攻血甲)</th>
                <th>单位均空间分 (射移税)</th>
                <th>单位均机制分</th>
                <th>同阶平均交火刀数</th>
                <th>红线越级项</th>
              </tr>
            </thead>
            <tbody>
              ${factionsReport.map((fr, idx) => `
                <tr>
                  <td>
                    <span class="tier-rank-pill" style="border-color:${fr.tier.color};color:${fr.tier.color};">
                      #${idx + 1} · ${esc(fr.tier.label)}
                    </span>
                  </td>
                  <td>
                    <div style="display:flex;align-items:center;gap:7px;">
                      <img src="${esc(fr.emblem)}" style="width:24px;height:24px;object-fit:contain;" />
                      <strong>${esc(fr.name)}</strong>
                    </div>
                  </td>
                  <td><strong style="color:#fde68a;font-size:14px;">${fr.deckTotalSP} SP</strong> <span style="font-size:11px;color:var(--text-muted);">/ 基准 ${fr.deckBudgetSP} SP</span></td>
                  <td><strong style="color:#38bdf8;font-size:14px;">${fr.budgetMult}×</strong> <span style="font-size:11px;color:var(--text-muted);">(${fr.spPerCost} SP/费)</span></td>
                  <td>${fr.avgUnitPanel} SP</td>
                  <td>+${fr.avgUnitSpatial} SP</td>
                  <td>+${fr.avgUnitMech} SP</td>
                  <td>${fr.avgHtk} 刀</td>
                  <td style="font-size:11.5px;color:${fr.violations.length ? "#fda4af" : "#86efac"};">
                    ${fr.violations.length ? esc(fr.violations.join("；")) : "✅ 0 违规"}
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>

        <!-- 五国深度强度剖析卡片 -->
        <div class="faction-audit-cards">
          ${factionsReport.map((fr, idx) => `
            <article class="f-audit-card" style="border-top:3px solid ${fr.accent};">
              <div class="fac-head">
                <div style="display:flex;align-items:center;gap:10px;">
                  <img src="${esc(fr.emblem)}" style="width:36px;height:36px;object-fit:contain;" />
                  <div>
                    <div style="font-size:16px;font-weight:800;">#${idx + 1} ${esc(fr.fullName)}</div>
                    <div style="font-size:12px;color:${fr.tier.color};font-weight:700;">${esc(fr.tier.label)} ｜ 综合统治力指数 ${fr.powerScore} ｜ 单费产出 ${fr.spPerCost} SP</div>
                  </div>
                </div>
                <button type="button" class="btn-action" data-audit-go-faction="${fr.key}">🛠️ 前往改卡 →</button>
              </div>

              <div class="fac-summary">${esc(fr.qualitative.summary)}</div>

              <div class="fac-mvp-strip">
                <span>🔥 池内最高溢模核心：</span>
                ${fr.topMvp.map(m => `
                  <button type="button" class="mvp-jump-chip" data-audit-edit-card="${m.card.id}" data-audit-fk="${fr.key}">
                    ${esc(m.card.name)} (${m.ev.actualSP} SP · ${m.ev.poolDiffPct >= 0 ? "+" : ""}${m.ev.poolDiffPct}%) ✏️
                  </button>
                `).join("")}
                ${fr.weakest ? `
                  <span style="margin-left:6px;">📉 池内最低分短板：</span>
                  <button type="button" class="mvp-jump-chip weak" data-audit-edit-card="${fr.weakest.card.id}" data-audit-fk="${fr.key}">
                    ${esc(fr.weakest.card.name)} (${fr.weakest.ev.actualSP} SP · ${fr.weakest.ev.poolDiffPct}%) ✏️
                  </button>
                ` : ""}
              </div>

              <div class="fac-detail-list">
                <div><strong style="color:#86efac;">▲ 强势支撑点：</strong>${esc(fr.qualitative.strengths)}</div>
                <div><strong style="color:#fda4af;">▼ 结构性短板：</strong>${esc(fr.qualitative.weaknesses)}</div>
                <div class="fac-rx-box"><strong>💊 SP 理论调优处方：</strong>${esc(fr.qualitative.prescription)}</div>
              </div>
            </article>
          `).join("")}
        </div>
      </section>

      <!-- 模块二：理论基准标尺速查表（供随时对照改卡） -->
      <section class="section-block">
        <div class="section-header">
          <div>
            <h3 class="section-title">二、 六边形战棋 SP 评价理论标准参照表（1 SP = 1 血 = 0.5 攻）</h3>
            <div class="section-sub">近战白板锚点（射1/移2/0甲/无词条） · 预算公式 SP(C) = 3C + 2（7费+1补贴，8费+2补贴） · 双曲线护甲(1甲=3~4SP, 2甲=7SP)</div>
          </div>
        </div>

        <div class="compact-table-wrap">
          <table class="compact-table">
            <thead>
              <tr>
                <th>费用</th>
                <th>模型预算 (SP)</th>
                <th>无甲破阵型 (费/攻/血/甲)</th>
                <th>重装抗线型 (费/攻/血/甲)</th>
                <th>跨级斩杀阶梯 (HTK=1~2) 与生态位校验</th>
              </tr>
            </thead>
            <tbody>
              ${anchorRows.map(r => `
                <tr>
                  <td><strong>${r[0]}</strong></td>
                  <td><strong style="color:var(--cyan);">${r[1]}</strong></td>
                  <td><code>${r[2]}</code></td>
                  <td><code>${r[3]}</code></td>
                  <td>${r[4]}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  function bindBalanceAuditEvents() {
    document.querySelectorAll("[data-audit-sub]").forEach(btn => {
      btn.addEventListener("click", () => {
        ui.auditSubTab = btn.getAttribute("data-audit-sub");
        renderWorkbench();
      });
    });

    document.getElementById("btnApplyProposalPreview")?.addEventListener("click", () => applyAllProposalsPreview(true));
    document.getElementById("btnRevertProposalPreview")?.addEventListener("click", () => applyAllProposalsPreview(false));

    document.getElementById("btnApplyAndViewStrips")?.addEventListener("click", () => {
      applyAllProposalsPreview(true);
      ui.viewMode = "strips";
      ui.stripScope = "all5";
      ui.stripKind = "units";
      ui.stripSort = "cost_asc";
      setMainMode("cards");
      showToast("📊 已套用 v2.0 方案并展开五国纯数值横条！黄色高亮格即为「原值→改后值」");
    });

    document.querySelectorAll("[data-prop-cat]").forEach(btn => {
      btn.addEventListener("click", () => {
        ui.propCatFilter = btn.getAttribute("data-prop-cat");
        renderWorkbench();
      });
    });

    document.getElementById("btnApproveAllProps")?.addEventListener("click", () => {
      const PROP = window.ST_BALANCE_PROPOSAL;
      if (!PROP) return;
      [...PROP.systemProposals, ...PROP.cardProposals].forEach(p => {
        ensureProposalFb(p.id).decision = "approve";
      });
      schedulePersist();
      renderWorkbench();
      showToast("✅ 已将全部 26 项调整提案标记为赞同！可随时单独修改某几条");
    });

    document.getElementById("btnCopyProposalFeedback")?.addEventListener("click", async () => {
      const txt = buildProposalFeedbackMarkdown();
      try {
        await navigator.clipboard.writeText(txt);
        showToast("✅ 已复制您的提案审阅反馈！直接粘贴发给 AI 即可执行定稿");
      } catch (_) {
        showToast("请在【保存同步】页查看并复制反馈单");
      }
    });

    document.querySelectorAll("[data-prop-dec]").forEach(btn => {
      btn.addEventListener("click", () => {
        const pid = btn.getAttribute("data-prop-dec");
        const val = btn.getAttribute("data-val");
        const fb = ensureProposalFb(pid);
        fb.decision = fb.decision === val ? "pending" : val;
        schedulePersist();
        renderWorkbench();
      });
    });

    document.querySelectorAll("[data-prop-note]").forEach(inp => {
      inp.addEventListener("input", () => {
        const pid = inp.getAttribute("data-prop-note");
        ensureProposalFb(pid).comment = inp.value;
        schedulePersist();
      });
    });

    document.getElementById("btnTryMicro4InSim")?.addEventListener("click", () => {
      setMainMode("sim");
    });

    document.querySelectorAll("[data-audit-go-faction]").forEach(btn => {
      btn.addEventListener("click", () => {
        setMainMode("cards", btn.getAttribute("data-audit-go-faction"));
      });
    });

    document.querySelectorAll("[data-audit-edit-card]").forEach(btn => {
      btn.addEventListener("click", () => {
        const fk = btn.getAttribute("data-audit-fk");
        const cid = btn.getAttribute("data-audit-edit-card");
        openDrawer(fk, "card", cid);
      });
    });
  }
  function findItemInFaction(faction, group, itemId) {
    if (group === "skill") return faction.skills.find(x => x.id === itemId);
    if (group === "trait") return faction.traits.find(x => x.id === itemId);
    if (group === "hq_build") return faction.hqBuildings.find(x => x.id === itemId);
    return getAllCardsForFaction(faction).find(x => x.id === itemId);
  }

  function renderNumberStepperField(label, field, curVal, baseVal, min = 0, max = 40) {
    const displayVal = curVal === null || curVal === undefined ? "" : curVal;
    return `
      <div class="stepper-card">
        <div class="stepper-lbl">${esc(label)} <span class="base-hint">(原:${esc(baseVal ?? "—")})</span></div>
        <div class="stepper-ctrl">
          <button type="button" class="step-btn" data-step-target="${field}" data-step-delta="-1" data-min="${min}" data-max="${max}">−</button>
          <input type="number" class="step-num-input" data-ov-field="${field}" min="${min}" max="${max}" value="${esc(displayVal)}" placeholder="—" />
          <button type="button" class="step-btn" data-step-target="${field}" data-step-delta="1" data-min="${min}" data-max="${max}">+</button>
        </div>
      </div>
    `;
  }

  function openDrawer(factionKey, group, itemId) {
    const faction = getFaction(factionKey);
    const item = findItemInFaction(faction, group, itemId);
    if (!item) return;

    ui.drawerItemKey = { factionKey, group, itemId };
    const ed = ensureEdit(itemId);
    const isCard = group === "card";
    const isUnitOrHero = isCard && (item.kind === "unit" || item.kind === "hero");
    const isBuildingCard = isCard && item.kind === "building";
    const isSpellCard = isCard && (item.kind === "spell" || item.kind === "awakening");
    const isTrait = group === "trait";
    const isHqBuild = group === "hq_build";

    document.getElementById("drawerCategoryLabel").textContent =
      `${faction.name} · ${isCard ? (item.slot + " " + item.subRole) : group === "skill" ? "指挥官/总部技能" : isTrait ? "阵营专属词条" : "大本营直建科技"}`;
    document.getElementById("drawerItemTitle").textContent = effectiveVal(item, "name");

    const curTraits = isCard ? getEffectiveTraits(item) : [];
    const curSpell = ed.simSpell || item.simSpell || { template: "dmg_single", power: 4, range: 4 };
    const initSpEv = isCard ? evaluateRawItemSP(item, factionKey) : null;

    const body = document.getElementById("drawerBody");
    body.innerHTML = `
      <!-- 0. 实时动态 SP 模型分验算仪 -->
      ${isCard ? `
        <div id="drawerLiveSpContainer">
          ${renderSpBreakdownBox(initSpEv, false)}
        </div>
      ` : ""}

      <!-- 1. 名称与基础属性 -->
      <div class="form-field">
        <label>名称（修改后在卡表与模拟战场同步显示）</label>
        <input type="text" data-ov-field="name" value="${esc(effectiveVal(item, "name"))}" />
      </div>

      <!-- 2. 大号触控步进器面板（手机免键盘秒调数值！） -->
      ${!isTrait ? `
        <div class="drawer-section-box">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
            <div class="drawer-sec-title" style="margin-bottom:0;">🎛️ 核心数值微调（点按 − / + 实时重算 SP）</div>
            ${isUnitOrHero ? `<button type="button" class="btn-action" id="btnApplyTheoryAnchor" style="padding:3px 9px;font-size:11.5px;color:#fde68a;border-color:rgba(251,191,36,0.45);">⚖️ 套用该费理论锚点白值</button>` : ""}
          </div>
          <div class="stepper-grid">
            ${renderNumberStepperField("💰 费用 Cost", "cost", effectiveVal(item, "cost"), item.cost, 0, 20)}
            ${isCard ? renderNumberStepperField("🃏 编入牌组张数", "count", effectiveVal(item, "count"), item.count, 0, 6) : ""}
            ${isCard ? renderNumberStepperField("🔥 超限费(0=无)", "overdriveCost", effectiveVal(item, "overdriveCost") || 0, item.overdriveCost || 0, 0, 20) : ""}
            ${(isUnitOrHero || isBuildingCard || isHqBuild) ? renderNumberStepperField("❤️ 生命 HP", "hp", effectiveVal(item, "hp"), item.hp, 1, 60) : ""}
            ${(isUnitOrHero || isBuildingCard) ? renderNumberStepperField("⚔️ 攻击 ATK", "atk", effectiveVal(item, "atk"), item.atk, 0, 30) : ""}
            ${(isUnitOrHero || isBuildingCard || isHqBuild) ? renderNumberStepperField("🛡️ 护甲 ARM", "arm", effectiveVal(item, "arm"), item.arm, 0, 10) : ""}
            ${isUnitOrHero ? renderNumberStepperField("👟 移动力 MOV", "mov", effectiveVal(item, "mov"), item.mov, 0, 10) : ""}
            ${(isCard && !isBuildingCard) || (isBuildingCard && (item.atk || effectiveVal(item, "atk"))) ? renderNumberStepperField("🎯 射程 RNG", "rng", effectiveVal(item, "rng"), item.rng, 0, 99) : ""}
          </div>

          ${isCard ? `
            <div class="form-grid" style="margin-top:10px;">
              <div class="form-field">
                <label>科技等级</label>
                <select data-ov-field="techTier">
                  ${["T0", "T1", "T2", "奇谋"].map(t => `<option value="${t}" ${effectiveVal(item, "techTier") === t ? "selected" : ""}>${t}</option>`).join("")}
                </select>
              </div>
              ${(isBuildingCard || isHqBuild) ? `
                <div class="form-field">
                  <label>电力 (+4 / -1 / -2)</label>
                  <input type="text" data-ov-field="power" value="${esc(effectiveVal(item, "power") ?? "")}" placeholder="+4 或 -1" />
                </div>
              ` : ""}
              <div class="form-field span-2">
                <label>生产建筑 / 释放前置</label>
                <input type="text" data-ov-field="prereq" value="${esc(effectiveVal(item, "prereq"))}" />
              </div>
            </div>
          ` : ""}
        </div>
      ` : ""}

      <!-- 3. 实战生效词条点选器（让改卡与新增单位真正拥有游戏机制！） -->
      ${isUnitOrHero ? `
        <div class="drawer-section-box">
          <div class="drawer-sec-title">⚡ 战场生效机制词条（点选后在【模拟实战】中真实触发！）</div>
          <div class="sim-traits-picker">
            ${MAPS_TRAITS.executableTraits.map(tr => {
              const on = curTraits.includes(tr.id);
              return `
                <button type="button" class="trait-toggle-chip ${on ? "active" : ""}" data-toggle-sim-trait="${tr.id}" title="${esc(tr.desc)}">
                  ${esc(tr.label)}
                </button>
              `;
            }).join("")}
          </div>
        </div>
      ` : ""}

      <!-- 自定义奇谋结算配置 -->
      ${(isSpellCard && item.isUserAdded) ? `
        <div class="drawer-section-box">
          <div class="drawer-sec-title">✨ 自定义奇谋实战结算逻辑</div>
          <div class="form-grid">
            <div class="form-field span-2">
              <label>结算模板</label>
              <select id="customSpellTplSelect">
                ${MAPS_TRAITS.executableSpellTemplates.map(tp => `<option value="${tp.id}" ${curSpell.template === tp.id ? "selected" : ""}>${esc(tp.label)}</option>`).join("")}
              </select>
            </div>
            <div class="form-field">
              <label>技能威力数值 (伤害/治疗/加攻)</label>
              <input type="number" id="customSpellPowerInput" min="1" max="20" value="${esc(curSpell.power || 4)}" />
            </div>
          </div>
        </div>
      ` : ""}

      <!-- 4. 效果描述与改进批注 -->
      <div class="form-field">
        <label>${isTrait ? "词条规则描述" : "卡牌技能与效果说明文案"}</label>
        <textarea rows="3" data-ov-field="${isTrait ? "desc" : "effect"}">${esc(effectiveVal(item, isTrait ? "desc" : "effect"))}</textarea>
      </div>

      ${item.activeSkill ? `
        <div class="form-field">
          <label style="color:var(--gold);">★ 英雄主动技【${esc(item.activeSkill.name)}】描述</label>
          <textarea rows="2" id="drawerActiveDescInput">${esc(ed.overrides?.activeDesc || item.activeSkill.desc)}</textarea>
        </div>
      ` : ""}

      <div class="form-field">
        <label style="color:var(--gold);">📝 设计改进批注 / 备忘（会自动汇总进修改清单）</label>
        <textarea id="drawerNoteInput" rows="2" placeholder="写下调整理由或测试感受...">${esc(ed.note || "")}</textarea>
      </div>
    `;

    // 绑定步进器按钮
    body.querySelectorAll("[data-step-target]").forEach(btn => {
      btn.addEventListener("click", () => {
        const field = btn.getAttribute("data-step-target");
        const delta = Number(btn.getAttribute("data-step-delta"));
        const min = Number(btn.getAttribute("data-min"));
        const max = Number(btn.getAttribute("data-max"));
        const inp = body.querySelector(`[data-ov-field="${field}"]`);
        if (!inp) return;
        const baseNum = inp.value === "" ? 0 : Number(inp.value);
        const next = Math.max(min, Math.min(max, baseNum + delta));
        inp.value = String(next);
        inp.dispatchEvent(new Event("input"));
      });
    });

    const refreshDrawerLiveSp = () => {
      if (!isCard) return;
      const box = document.getElementById("drawerLiveSpContainer");
      if (box) box.innerHTML = renderSpBreakdownBox(evaluateRawItemSP(item, factionKey), false);
    };

    document.getElementById("btnApplyTheoryAnchor")?.addEventListener("click", () => {
      if (!window.ST_SP_THEORY) return;
      const cCost = Math.min(8, Math.max(1, Number(effectiveVal(item, "cost") || 2)));
      const anc = window.ST_SP_THEORY.STANDARD_MELEE_ANCHORS[cCost]?.break || { atk: 2, hp: 4, arm: 0 };
      const applyF = (k, v) => {
        if (item.isUserAdded) item[k] = v;
        else ed.overrides[k] = v;
      };
      applyF("atk", anc.atk);
      applyF("hp", anc.hp);
      applyF("arm", anc.arm);
      applyF("rng", 1);
      applyF("mov", 2);
      if (ed.status === "pending") ed.status = "adjust";
      schedulePersist();
      openDrawer(factionKey, group, itemId);
      if (ui.mainMode !== "sim") renderWorkbench();
      showToast(`⚖️ 已套用 ${cCost} 费标准近战锚点 (${anc.atk}攻/${anc.hp}血/${anc.arm}甲/射1/移2)`);
    });

    // 绑定字段输入
    body.querySelectorAll("[data-ov-field]").forEach(inp => {
      inp.addEventListener("input", () => {
        const fName = inp.getAttribute("data-ov-field");
        let val = inp.value;
        if (inp.type === "number" && val !== "") val = Number(val);
        if (item.isUserAdded) {
          item[fName] = val;
        } else if (String(val) === String(item[fName] ?? "")) {
          delete ed.overrides[fName];
        } else {
          ed.overrides[fName] = val;
          if (ed.status === "pending") ed.status = "adjust";
        }
        document.getElementById("drawerItemTitle").textContent = effectiveVal(item, "name");
        refreshDrawerLiveSp();
        schedulePersist();
        if (ui.mainMode !== "sim") renderWorkbench();
      });
    });

    // 绑定实战机制词条切换
    body.querySelectorAll("[data-toggle-sim-trait]").forEach(btn => {
      btn.addEventListener("click", () => {
        const tid = btn.getAttribute("data-toggle-sim-trait");
        const list = getEffectiveTraits(item);
        const idx = list.indexOf(tid);
        if (idx >= 0) list.splice(idx, 1);
        else list.push(tid);
        if (item.isUserAdded) {
          item.simTraits = list;
        } else {
          ed.simTraits = list;
          if (ed.status === "pending") ed.status = "adjust";
        }
        btn.classList.toggle("active", list.includes(tid));
        refreshDrawerLiveSp();
        schedulePersist();
        if (ui.mainMode !== "sim") renderWorkbench();
      });
    });

    // 绑定自定义奇谋配置
    const tplSel = document.getElementById("customSpellTplSelect");
    const powInp = document.getElementById("customSpellPowerInput");
    if (tplSel && powInp) {
      const syncSpell = () => {
        const cfg = { template: tplSel.value, power: Number(powInp.value || 4), range: Number(effectiveVal(item, "rng") || 4) };
        item.simSpell = cfg;
        ed.simSpell = cfg;
        schedulePersist();
      };
      tplSel.addEventListener("change", syncSpell);
      powInp.addEventListener("input", syncSpell);
    }

    const noteInp = document.getElementById("drawerNoteInput");
    if (noteInp) {
      noteInp.addEventListener("input", () => {
        ed.note = noteInp.value;
        if (noteInp.value.trim() && ed.status === "pending") ed.status = "adjust";
        schedulePersist();
      });
    }

    const actInp = document.getElementById("drawerActiveDescInput");
    if (actInp && item.activeSkill) {
      actInp.addEventListener("input", () => {
        ed.overrides.activeDesc = actInp.value;
        schedulePersist();
      });
    }

    document.getElementById("drawerBackdrop").classList.add("open");
    const drw = document.getElementById("inspectorDrawer");
    drw.classList.add("open");
    drw.setAttribute("aria-hidden", "false");
  }

  function closeDrawer() {
    document.getElementById("drawerBackdrop")?.classList.remove("open");
    const drw = document.getElementById("inspectorDrawer");
    drw?.classList.remove("open");
    drw?.setAttribute("aria-hidden", "true");
    ui.drawerItemKey = null;
  }

  // ==================== ➕ 手机极简「新增自定义单位 / 卡牌」向导弹窗 ====================
  function openNewUnitWizard(defaultFactionKey) {
    const modal = document.getElementById("newUnitModal");
    const body = document.getElementById("newUnitModalBody");
    if (!modal || !body) return;

    let draft = {
      factionKey: defaultFactionKey || ui.activeFaction || "GDI",
      roleType: "infantry", // infantry | vehicle | hero | building | spell
      name: "",
      rarity: "rare",
      techTier: "T1",
      cost: 3,
      count: 2,
      hp: 9,
      atk: 4,
      arm: 1,
      mov: 3,
      rng: 2,
      power: "",
      art: MAPS_TRAITS.artPresets[0].path,
      simTraits: ["rapid1"],
      spellTemplate: "dmg_single",
      spellPower: 4,
      effect: ""
    };

    const rolePresets = {
      infantry: { label: "🪖 步兵班组", kind: "unit", subRole: "自定义步兵", cost: 2, hp: 8, atk: 4, arm: 1, mov: 3, rng: 2, count: 2, rarity: "common", tier: "T1", artIdx: 0 },
      vehicle:  { label: "🚜 载具/机甲", kind: "unit", subRole: "自定义载具", cost: 4, hp: 12, atk: 5, arm: 2, mov: 3, rng: 2, count: 2, rarity: "rare", tier: "T1", artIdx: 6 },
      hero:     { label: "★ 传说英雄", kind: "hero", subRole: "自定义英雄", cost: 5, hp: 12, atk: 6, arm: 2, mov: 4, rng: 2, count: 1, rarity: "legendary", tier: "T1", artIdx: 1 },
      building: { label: "🏰 防御塔/工事", kind: "building", subRole: "自定义工事", cost: 3, hp: 10, atk: 5, arm: 1, mov: 0, rng: 3, power: "-1", count: 2, rarity: "rare", tier: "T1", artIdx: 17 },
      spell:    { label: "⚡ 战术奇谋", kind: "spell", subRole: "自定义奇谋", cost: 2, hp: null, atk: 0, arm: 0, mov: 0, rng: 4, count: 2, rarity: "rare", tier: "奇谋", artIdx: 19 }
    };

    function renderWizard() {
      const f = getFaction(draft.factionKey);
      const isSpell = draft.roleType === "spell";
      const isBld = draft.roleType === "building";

      body.innerHTML = `
        <!-- 步骤1：所属国家与兵种大类 -->
        <div class="wiz-group">
          <label class="wiz-label">1. 选择所属阵营与单位类型</label>
          <div class="wiz-pills">
            ${DATA.factions.map(fac => `
              <button type="button" class="wiz-pill ${draft.factionKey === fac.key ? "active" : ""}" data-wiz-fac="${fac.key}">
                ${esc(fac.name)}
              </button>
            `).join("")}
          </div>
          <div class="wiz-pills" style="margin-top:8px;">
            ${Object.entries(rolePresets).map(([rk, rp]) => `
              <button type="button" class="wiz-pill ${draft.roleType === rk ? "active" : ""}" data-wiz-role="${rk}">
                ${esc(rp.label)}
              </button>
            `).join("")}
          </div>
        </div>

        <!-- 步骤2：名称与外观图标 -->
        <div class="wiz-group">
          <label class="wiz-label">2. 输入新单位名称 & 点选图标</label>
          <input type="text" id="wizNameInput" class="wiz-text-input" placeholder="例如：${esc(f.name)}重装突击排 / 电磁狙击车..." value="${esc(draft.name)}" />
          <div class="art-picker-strip">
            ${MAPS_TRAITS.artPresets.map(ap => `
              <button type="button" class="art-pick-btn ${draft.art === ap.path ? "selected" : ""}" data-wiz-art="${esc(ap.path)}" title="${esc(ap.label)}">
                <img src="${esc(ap.path)}" alt="${esc(ap.label)}" />
              </button>
            `).join("")}
          </div>
        </div>

        <!-- 步骤3：触控步进调数值 -->
        <div class="wiz-group">
          <label class="wiz-label">3. 设定费用、牌组携带张数与面板数值</label>
          <div class="stepper-grid">
            ${wizStepper("💰 费用", "cost", draft.cost, 0, 15)}
            ${wizStepper("🃏 编入张数", "count", draft.count, 0, 4)}
            ${!isSpell ? wizStepper("❤️ 生命 HP", "hp", draft.hp, 1, 45) : ""}
            ${!isSpell ? wizStepper("⚔️ 攻击 ATK", "atk", draft.atk, 0, 25) : ""}
            ${!isSpell ? wizStepper("🛡️ 护甲 ARM", "arm", draft.arm, 0, 8) : ""}
            ${(!isSpell && !isBld) ? wizStepper("👟 移动 MOV", "mov", draft.mov, 1, 8) : ""}
            ${wizStepper("🎯 射程 RNG", "rng", draft.rng, 0, 12)}
          </div>
          <div class="wiz-pills" style="margin-top:8px;">
            ${["T0", "T1", "T2", "奇谋"].map(t => `
              <button type="button" class="wiz-pill ${draft.techTier === t ? "active" : ""}" data-wiz-tier="${t}">科技: ${t}</button>
            `).join("")}
          </div>
        </div>

        <!-- 步骤4：点选实战机制词条 -->
        ${(!isSpell && !isBld) ? `
          <div class="wiz-group">
            <label class="wiz-label">4. 点选实战技能词条（可多选，进入模拟战直接生效！）</label>
            <div class="sim-traits-picker">
              ${MAPS_TRAITS.executableTraits.map(tr => `
                <button type="button" class="trait-toggle-chip ${draft.simTraits.includes(tr.id) ? "active" : ""}" data-wiz-trait="${tr.id}">
                  ${esc(tr.label)}
                </button>
              `).join("")}
            </div>
          </div>
        ` : ""}

        ${isSpell ? `
          <div class="wiz-group">
            <label class="wiz-label">4. 选择奇谋实战效果模板</label>
            <div class="wiz-pills">
              ${MAPS_TRAITS.executableSpellTemplates.map(tp => `
                <button type="button" class="wiz-pill ${draft.spellTemplate === tp.id ? "active" : ""}" data-wiz-sp-tpl="${tp.id}">
                  ${esc(tp.label)}
                </button>
              `).join("")}
            </div>
            <div style="margin-top:8px;">
              ${wizStepper("✨ 奇谋威力数值 (伤害/治疗/加攻)", "spellPower", draft.spellPower, 1, 15)}
            </div>
          </div>
        ` : ""}

        <div class="wiz-group">
          <label class="wiz-label">5. 补充技能说明文案（选填，留空将根据词条自动生成）</label>
          <textarea id="wizEffectInput" rows="2" class="wiz-text-input" placeholder="可自由填写效果说明，或留空自动生成...">${esc(draft.effect)}</textarea>
        </div>
      `;

      // 绑定向导交互
      body.querySelector("#wizNameInput")?.addEventListener("input", e => { draft.name = e.target.value; });
      body.querySelector("#wizEffectInput")?.addEventListener("input", e => { draft.effect = e.target.value; });

      body.querySelectorAll("[data-wiz-fac]").forEach(b => b.addEventListener("click", () => {
        draft.factionKey = b.getAttribute("data-wiz-fac");
        renderWizard();
      }));

      body.querySelectorAll("[data-wiz-role]").forEach(b => b.addEventListener("click", () => {
        const rk = b.getAttribute("data-wiz-role");
        const p = rolePresets[rk];
        draft.roleType = rk;
        draft.cost = p.cost; draft.hp = p.hp; draft.atk = p.atk; draft.arm = p.arm;
        draft.mov = p.mov; draft.rng = p.rng; draft.count = p.count;
        draft.rarity = p.rarity; draft.techTier = p.tier;
        draft.power = p.power || "";
        draft.art = MAPS_TRAITS.artPresets[p.artIdx].path;
        renderWizard();
      }));

      body.querySelectorAll("[data-wiz-art]").forEach(b => b.addEventListener("click", () => {
        draft.art = b.getAttribute("data-wiz-art");
        renderWizard();
      }));

      body.querySelectorAll("[data-wiz-tier]").forEach(b => b.addEventListener("click", () => {
        draft.techTier = b.getAttribute("data-wiz-tier");
        renderWizard();
      }));

      body.querySelectorAll("[data-wiz-step]").forEach(b => b.addEventListener("click", () => {
        const field = b.getAttribute("data-wiz-step");
        const delta = Number(b.getAttribute("data-delta"));
        const min = Number(b.getAttribute("data-min"));
        const max = Number(b.getAttribute("data-max"));
        draft[field] = Math.max(min, Math.min(max, Number(draft[field] || 0) + delta));
        renderWizard();
      }));

      body.querySelectorAll("[data-wiz-trait]").forEach(b => b.addEventListener("click", () => {
        const tid = b.getAttribute("data-wiz-trait");
        const idx = draft.simTraits.indexOf(tid);
        if (idx >= 0) draft.simTraits.splice(idx, 1);
        else draft.simTraits.push(tid);
        renderWizard();
      }));

      body.querySelectorAll("[data-wiz-sp-tpl]").forEach(b => b.addEventListener("click", () => {
        draft.spellTemplate = b.getAttribute("data-wiz-sp-tpl");
        renderWizard();
      }));
    }

    function wizStepper(label, field, val, min, max) {
      return `
        <div class="stepper-card">
          <div class="stepper-lbl">${esc(label)}</div>
          <div class="stepper-ctrl">
            <button type="button" class="step-btn" data-wiz-step="${field}" data-delta="-1" data-min="${min}" data-max="${max}">−</button>
            <span class="wiz-step-val">${val}</span>
            <button type="button" class="step-btn" data-wiz-step="${field}" data-delta="1" data-min="${min}" data-max="${max}">+</button>
          </div>
        </div>
      `;
    }

    renderWizard();
    modal.classList.add("open");

    const confirmBtn = document.getElementById("btnConfirmCreateUnit");
    confirmBtn.onclick = () => {
      const f = getFaction(draft.factionKey);
      if (!reviewState.customCards[f.key]) reviewState.customCards[f.key] = [];
      const idx = reviewState.customCards[f.key].length + 1;
      const p = rolePresets[draft.roleType];
      const finalName = draft.name.trim() || `${f.name}${p.subRole}#${idx}`;

      const traitLabels = draft.simTraits.map(tid => {
        const found = MAPS_TRAITS.executableTraits.find(x => x.id === tid);
        return found ? found.label.replace(/^[^\s]+\s/, "") : tid;
      });

      let autoEffect = draft.effect.trim();
      if (!autoEffect) {
        if (draft.roleType === "spell") {
          const tp = MAPS_TRAITS.executableSpellTemplates.find(x => x.id === draft.spellTemplate);
          autoEffect = `${tp ? tp.desc : "战术指令"}（威力数值：${draft.spellPower}）。`;
        } else if (traitLabels.length > 0) {
          autoEffect = `实战词条：【${traitLabels.join("】【")}】。玩家自定义新增${p.subRole}。`;
        } else {
          autoEffect = `玩家自定义新增${p.subRole}，可直接编入卡组在模拟沙盘中出战。`;
        }
      }

      const prereq = draft.roleType === "infantry" ? `需兵营${draft.techTier === "T2" ? "+T2科技" : ""}`
                   : draft.roleType === "vehicle" ? `需重工${draft.techTier === "T2" ? "+T2科技" : ""}`
                   : draft.roleType === "hero" ? `需兵营或重工 · 传说唯一`
                   : draft.roleType === "building" ? "己方建筑相邻空地"
                   : "无建筑与电力前置";

      const newId = `${f.key}_CUSTOM_${Date.now()}`;
      const newCard = {
        id: newId,
        slot: `#新${idx}`,
        inDefaultDeck: false,
        isUserAdded: true,
        kind: p.kind,
        subRole: p.subRole,
        rarity: draft.rarity,
        count: draft.count,
        maxCount: draft.roleType === "hero" ? 1 : 3,
        name: finalName,
        subtitle: "玩家自定义新增",
        cost: draft.cost,
        overdriveCost: 0,
        techTier: draft.techTier,
        prereq,
        power: draft.roleType === "building" ? "-1" : "",
        hp: draft.roleType === "spell" ? null : draft.hp,
        atk: draft.roleType === "spell" ? null : draft.atk,
        arm: draft.roleType === "spell" ? null : draft.arm,
        mov: (draft.roleType === "spell" || draft.roleType === "building") ? null : draft.mov,
        rng: draft.rng,
        keywords: traitLabels.length ? traitLabels : ["自定义新增"],
        simTraits: [...draft.simTraits],
        simSpell: draft.roleType === "spell" ? { template: draft.spellTemplate, power: draft.spellPower, range: draft.rng } : null,
        effect: autoEffect,
        activeSkill: draft.roleType === "hero" ? {
          name: "战术爆发指令",
          cost: 2,
          cd: 2,
          range: Math.max(2, draft.rng),
          desc: "对射程内敌方目标造成 4 点无视护甲伤害，并为自身恢复 2 HP。"
        } : null,
        changeBadge: "玩家新增",
        art: draft.art
      };

      reviewState.customCards[f.key].push(newCard);
      ui.activeFaction = f.key;
      ui.categoryFilter = "all";
      schedulePersist();
      modal.classList.remove("open");
      if (ui.mainMode !== "cards") setMainMode("cards", f.key);
      else renderWorkbench();
      showToast(`🎉 已创建【${finalName}】并编入 ${draft.count} 张！可立即开战测试`);
    };
  }

  // ==================== 生成结构化 Markdown 报告 ====================
  function buildMarkdownReport() {
    const lines = [];
    const nowStr = new Date().toLocaleString("zh-CN", { hour12: false });
    const stats = countGlobalStats();

    lines.push("# 《深渊：断潮》五国 30 张战术牌组 · 验收修改与新增单位清单");
    lines.push("");
    lines.push(`> 生成时间：${nowStr} ｜ 待同步改动：**${stats.actionCount}** 处 ｜ 玩家新增单位：**${stats.customUnitCount}** 个`);
    lines.push("");

    let any = false;
    for (const f of DATA.factions) {
      const fNote = (reviewState.factionNotes[f.key] || "").trim();
      const allItems = [
        ...f.skills.map(x => ({ ...x, _cat: "技能" })),
        ...f.traits.map(x => ({ ...x, _cat: "词条" })),
        ...f.hqBuildings.map(x => ({ ...x, _cat: "基地科技" })),
        ...getAllCardsForFaction(f).map(x => ({ ...x, _cat: x.subRole || "卡牌" }))
      ];
      const changed = allItems.filter(it => isItemNeedingAction(it) || it.isUserAdded);
      if (!fNote && changed.length === 0) continue;
      any = true;

      const tele = computeDeckTelemetry(f);
      lines.push(`## ${f.name}（${f.fullName} · 当前牌组 ${tele.totalCards} 张 / 均费 ${tele.avgCost}）`);
      if (fNote) lines.push(`- **阵营总体备注**：${fNote}`);
      lines.push("");

      for (const it of changed) {
        const ed = getEdit(it.id);
        const curName = effectiveVal(it, "name");
        lines.push(`### [${it.isUserAdded ? "➕玩家新增" : (it.slot || it._cat)}] **${curName}**`);
        const checkFields = [
          ["cost", "费用"], ["overdriveCost", "超限费"], ["count", "张数"],
          ["techTier", "科技"], ["power", "电力"], ["hp", "HP"],
          ["atk", "ATK"], ["arm", "ARM"], ["mov", "MOV"], ["rng", "RNG"]
        ];
        const diffs = [];
        for (const [fk, lbl] of checkFields) {
          if (it.isUserAdded && effectiveVal(it, fk) !== null && effectiveVal(it, fk) !== "" && effectiveVal(it, fk) !== undefined) {
            diffs.push(`${lbl}: \`${effectiveVal(it, fk)}\``);
          } else if (isFieldModified(it, fk)) {
            diffs.push(`${lbl}: \`${it[fk] ?? "无"}\` → **\`${effectiveVal(it, fk)}\`**`);
          }
        }
        if (diffs.length) lines.push(`- **数值规格**：${diffs.join(" ｜ ")}`);
        if (it.isUserAdded || Array.isArray(ed.simTraits)) {
          const trs = getEffectiveTraits(it);
          if (trs.length) lines.push(`- **实战词条**：\`${trs.join(", ")}\``);
        }
        if (it.isUserAdded || isFieldModified(it, "effect")) {
          lines.push(`- **效果说明**：${effectiveVal(it, "effect")}`);
        }
        if (ed.note && ed.note.trim()) {
          lines.push(`- **备注建议**：${ed.note.trim()}`);
        }
        lines.push("");
      }
    }

    if (!any) {
      lines.push("> 当前尚未修改任何卡牌或新增单位。你可以在【改卡与新增】标签页直接调整数值、点选词条或新增自定义单位！");
    }
    if (window.ST_BALANCE_PROPOSAL && reviewState.proposalFeedback && Object.keys(reviewState.proposalFeedback).length > 0) {
      lines.push("");
      lines.push("---");
      lines.push("");
      lines.push(buildProposalFeedbackMarkdown());
    }
    return lines.join("\n");
  }

  function downloadBlob(content, filename, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 500);
  }

  // ==================== 全局事件初始化 ====================
  function initGlobalEvents() {
    document.querySelectorAll("[data-nav-mode]").forEach(btn => {
      btn.addEventListener("click", () => {
        setMainMode(btn.getAttribute("data-nav-mode"));
      });
    });

    document.getElementById("btnCloseDrawer")?.addEventListener("click", closeDrawer);
    document.getElementById("drawerBackdrop")?.addEventListener("click", closeDrawer);
    document.getElementById("btnResetItem")?.addEventListener("click", () => {
      if (!ui.drawerItemKey) return;
      const { factionKey, group, itemId } = ui.drawerItemKey;
      delete reviewState.itemEdits[itemId];
      schedulePersist();
      openDrawer(factionKey, group, itemId);
      if (ui.mainMode !== "sim") renderWorkbench();
      showToast("↺ 已恢复此项默认数值");
    });

    document.getElementById("btnCloseNewUnitModal")?.addEventListener("click", () => {
      document.getElementById("newUnitModal")?.classList.remove("open");
    });

    document.addEventListener("keydown", ev => {
      if (ev.key === "Escape") {
        closeDrawer();
        document.getElementById("newUnitModal")?.classList.remove("open");
      }
    });
  }

  window.ST_WORKBENCH = {
    getFaction,
    getEffectiveFactionSpec,
    getReviewState: () => reviewState,
    setMainMode,
    openDrawer,
    openNewUnitWizard,
    showToast,
    init: () => {
      initGlobalEvents();
      loadInitialState();
    }
  };
})();
