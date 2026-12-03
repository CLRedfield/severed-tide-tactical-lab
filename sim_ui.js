// 《深渊：断潮》精美六角战术沙盘 UI、战斗动画与手机端触控交互控制器
(function () {
  const DATA = window.SEVERED_TIDE_REVIEW_DATA;
  const MAPS_DATA = window.SEVERED_TIDE_MAPS_AND_TRAITS;
  const ENG = window.ST_SIM_ENGINE;

  const HEX_SIZE = 38;
  const SQRT3 = Math.sqrt(3);

  let match = null;

  // 对局配置状态
  let setupCfg = {
    p0FactionKey: "GDI",
    p1FactionKey: "ST",
    mapId: "red-zone-core",
    victoryMode: "elim", // "elim" | "control"
    targetScore: 12,
    aiMode: "normal",    // "easy" | "normal" | "hard" | "hotseat"
    playerFirst: true,
    useEdited: true,
    micro4Counter: true,
    aiSpeedMs: 420
  };

  // 战场交互状态
  let ix = {
    dockTab: "hand",           // "hand" | "build" | "hqskill"
    mulliganSelected: [],      // instId[]
    selectedEntityUid: null,
    selectedCardInstId: null,
    useOverdrive: false,
    pendingBuildRole: null,    // "infantry" | "vehicle" | "tech"
    pendingHqSkillSlot: null,  // "HQ1" | "HQ2" | "REPAIR"
    pendingHeroSkillUid: null,
    previewTargetUid: null,    // 手机端单击敌军先弹伤害拆解，再点一次或点按钮确认开火！
    showSetupModal: false,
    showLogDrawer: false,
    aiRunning: false,
    zoom: 1.0,
    panX: 0,
    panY: 0
  };

  function esc(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // ==================== 六角像素几何转换 ====================
  function hexToPixel(q, r) {
    return {
      x: HEX_SIZE * SQRT3 * (q + r * 0.5),
      y: HEX_SIZE * 1.5 * r
    };
  }

  function hexPolygonPoints(cx, cy, radius) {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI / 180) * (60 * i - 30);
      pts.push(`${(cx + radius * Math.cos(angle)).toFixed(1)},${(cy + radius * Math.sin(angle)).toFixed(1)}`);
    }
    return pts.join(" ");
  }

  function computeBoardBounds(map) {
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (let r = 0; r < map.rows; r++) {
      for (let q = 0; q < map.cols; q++) {
        const p = hexToPixel(q, r);
        minX = Math.min(minX, p.x - HEX_SIZE);
        maxX = Math.max(maxX, p.x + HEX_SIZE);
        minY = Math.min(minY, p.y - HEX_SIZE);
        maxY = Math.max(maxY, p.y + HEX_SIZE);
      }
    }
    const pad = 12;
    return {
      x: minX - pad,
      y: minY - pad,
      w: (maxX - minX) + pad * 2,
      h: (maxY - minY) + pad * 2
    };
  }

  // ==================== 启动与重置战役 ====================
  function startNewMatch() {
    clearAiLoop();
    let aiKey = setupCfg.p1FactionKey;
    if (aiKey === "RANDOM") {
      const candidates = DATA.factions.map(f => f.key).filter(k => k !== setupCfg.p0FactionKey);
      aiKey = candidates[Math.floor(Math.random() * candidates.length)];
    }

    match = ENG.createMatch({
      ...setupCfg,
      p1FactionKey: aiKey
    });

    ix.dockTab = "hand";
    ix.mulliganSelected = [];
    clearActionSelection();
    ix.showSetupModal = false;
    ix.zoom = 1.0;
    ix.panX = 0;
    ix.panY = 0;

    renderSimAll();
  }

  function quickStartWithFaction(factionKey) {
    setupCfg.p0FactionKey = factionKey;
    if (setupCfg.p1FactionKey === factionKey) {
      setupCfg.p1FactionKey = factionKey === "GDI" ? "ST" : "GDI";
    }
    setupCfg.useEdited = true;
    startNewMatch();
  }

  function clearActionSelection() {
    ix.selectedEntityUid = null;
    ix.selectedCardInstId = null;
    ix.useOverdrive = false;
    ix.pendingBuildRole = null;
    ix.pendingHqSkillSlot = null;
    ix.pendingHeroSkillUid = null;
    ix.previewTargetUid = null;
  }

  function isHumanTurn() {
    if (!match || match.phase !== "play" || ix.aiRunning) return false;
    return !match.teams[match.activeTeam].isAi;
  }

  // ==================== 计算当前棋盘高亮层 ====================
  function computeBoardHighlights() {
    const moveMap = new Map();   // key -> { viaRail }
    const deploySet = new Set(); // key
    const airdropSet = new Set();
    const targetSet = new Set(); // 敌方或友方技能目标红/金圈

    if (!match || match.phase !== "play" || !isHumanTurn()) {
      return { moveMap, deploySet, airdropSet, targetSet };
    }

    const teamIdx = match.activeTeam;
    const t = match.teams[teamIdx];

    // 1. 待建基地直建科技
    if (ix.pendingBuildRole) {
      const chk = ENG.canDirectBuildRole(match, teamIdx, ix.pendingBuildRole);
      if (chk.ok) chk.hexes.forEach(h => deploySet.add(ENG.hexKey(h.q, h.r)));
      return { moveMap, deploySet, airdropSet, targetSet };
    }

    // 2. 待放总部技能
    if (ix.pendingHqSkillSlot) {
      const chk = ENG.canUseHqSkill(match, teamIdx, ix.pendingHqSkillSlot);
      if (chk.ok && chk.validHexes) {
        chk.validHexes.forEach(h => {
          if (chk.targetMode === "enemy") targetSet.add(ENG.hexKey(h.q, h.r));
          else deploySet.add(ENG.hexKey(h.q, h.r));
        });
      }
      return { moveMap, deploySet, airdropSet, targetSet };
    }

    // 3. 待放英雄主动技
    if (ix.pendingHeroSkillUid) {
      const hero = ENG.getEntityById(match, ix.pendingHeroSkillUid);
      const chk = ENG.canUseHeroActive(match, hero);
      if (chk.ok && chk.validHexes) {
        chk.validHexes.forEach(h => {
          if (chk.targetMode === "enemy") targetSet.add(ENG.hexKey(h.q, h.r));
          else deploySet.add(ENG.hexKey(h.q, h.r));
        });
      }
      return { moveMap, deploySet, airdropSet, targetSet };
    }

    // 4. 待打出手牌
    if (ix.selectedCardInstId) {
      const cardInst = t.hand.find(c => c.instId === ix.selectedCardInstId);
      if (cardInst) {
        const chk = ENG.canPlayHandCard(match, teamIdx, cardInst, ix.useOverdrive);
        if (chk.ok && chk.validHexes) {
          chk.validHexes.forEach(h => {
            const k = ENG.hexKey(h.q, h.r);
            if (chk.targetMode === "enemy") targetSet.add(k);
            else if (h.mode === "airdrop") airdropSet.add(k);
            else deploySet.add(k);
          });
        }
      }
      return { moveMap, deploySet, airdropSet, targetSet };
    }

    // 5. 选中己方场上单位/防御塔
    if (ix.selectedEntityUid) {
      const ent = ENG.getEntityById(match, ix.selectedEntityUid);
      if (ent && ent.team === teamIdx) {
        if (ent.freeDriftLeft > 0) {
          ENG.getNeighbors(match.map, ent.q, ent.r).forEach(nb => {
            const tl = ENG.getTile(match, nb.q, nb.r);
            if (tl && tl.terrain !== "ridge" && !ENG.getEntityAt(match, nb.q, nb.r)) {
              moveMap.set(ENG.hexKey(nb.q, nb.r), { viaRail: true });
            }
          });
        } else {
          const reach = ENG.getReachableHexes(match, ent);
          reach.forEach((v, k) => moveMap.set(k, v));
        }
        const atks = ENG.getAttackableTargets(match, ent);
        atks.forEach(en => targetSet.add(ENG.hexKey(en.q, en.r)));
      }
    }

    return { moveMap, deploySet, airdropSet, targetSet };
  }

  // ==================== 渲染整个模拟器视图 ====================
  function renderSimAll() {
    const root = document.getElementById("simRootView");
    if (!root) return;
    if (!match) {
      startNewMatch();
      return;
    }

    const t0 = match.teams[0];
    const t1 = match.teams[1];
    const hq0 = match.entities.find(e => e.hp > 0 && e.team === 0 && e.bRole === "hq");
    const hq1 = match.entities.find(e => e.hp > 0 && e.team === 1 && e.bRole === "hq");

    const humanSide = match.teams[match.activeTeam].isAi ? 0 : match.activeTeam;
    const activeT = match.teams[humanSide];

    root.innerHTML = `
      <div class="sim-shell">
        <!-- 顶部双指挥官战术态势栏 -->
        <div class="sim-hud-bar">
          <!-- 我方状态 -->
          <div class="hud-team-box ${match.activeTeam === 0 ? "active-turn" : ""}" style="--team-color:#38bdf8;">
            <img class="hud-emblem" src="${esc(t0.spec.emblem)}" alt="${esc(t0.spec.name)}" />
            <div class="hud-team-stats">
              <div class="hud-name-line">
                <strong>我方·${esc(t0.spec.name)}</strong>
                <span class="hud-hp-pill">🏰 ${hq0 ? hq0.hp : 0}/${hq0 ? hq0.maxHp : 0}</span>
                ${match.config.victoryMode === "control" ? `<span class="hud-score-pill">📡 ${t0.score}/${match.config.targetScore}</span>` : ""}
              </div>
              <div class="hud-res-line">
                <span class="res-mana">💰 ${t0.mana}/${t0.manaMax}</span>
                <span class="res-pwr ${t0.lowPower ? "low-pwr" : ""}">⚡ ${t0.powerSupply - t0.powerDraw >= 0 ? "+" : ""}${t0.powerSupply - t0.powerDraw}${t0.lowPower ? " 断电!" : ` (${t0.powerSupply}/${t0.powerDraw})`}</span>
                <span class="res-deck">🃏牌库 ${t0.deck.length}${t0.exhaustionStacks > 0 ? ` ⚠️衰竭${t0.exhaustionStacks}` : ""}</span>
              </div>
            </div>
          </div>

          <!-- 中央回合与控制按钮 -->
          <div class="hud-center-ctrl">
            <div class="round-badge">第 ${match.round} 轮 · ${match.activeTeam === 0 ? "🟢 我方行动" : (t1.isAi ? "🤖 AI 行动中" : "🔴 P2 行动")}</div>
            <div class="hud-mini-btns">
              <button type="button" class="hud-tool-btn" id="btnSimNewSetup">⚙️ 换阵营/新局</button>
              <button type="button" class="hud-tool-btn" id="btnSimToggleLog">📜 战报</button>
              <button type="button" class="hud-tool-btn" id="btnSimZoomOut" title="缩小棋盘">➖</button>
              <button type="button" class="hud-tool-btn" id="btnSimZoomReset" title="适配居中">⛶</button>
              <button type="button" class="hud-tool-btn" id="btnSimZoomIn" title="放大棋盘">➕</button>
            </div>
          </div>

          <!-- 敌方状态 -->
          <div class="hud-team-box enemy ${match.activeTeam === 1 ? "active-turn" : ""}" style="--team-color:#f43f5e;">
            <div class="hud-team-stats" style="text-align:right;">
              <div class="hud-name-line" style="justify-content:flex-end;">
                ${match.config.victoryMode === "control" ? `<span class="hud-score-pill">📡 ${t1.score}/${match.config.targetScore}</span>` : ""}
                <span class="hud-hp-pill enemy">🏰 ${hq1 ? hq1.hp : 0}/${hq1 ? hq1.maxHp : 0}</span>
                <strong>${t1.isAi ? "AI·" : "P2·"}${esc(t1.spec.name)}</strong>
              </div>
              <div class="hud-res-line" style="justify-content:flex-end;">
                <span class="res-mana">💰 ${t1.mana}/${t1.manaMax}</span>
                <span class="res-pwr ${t1.lowPower ? "low-pwr" : ""}">⚡ ${t1.powerSupply - t1.powerDraw >= 0 ? "+" : ""}${t1.powerSupply - t1.powerDraw}</span>
                <span class="res-deck">✋手牌 ${t1.hand.length} · 牌库 ${t1.deck.length}</span>
              </div>
            </div>
            <img class="hud-emblem" src="${esc(t1.spec.emblem)}" alt="${esc(t1.spec.name)}" />
          </div>
        </div>

        <!-- 中央六角战术沙盘视口 -->
        <div class="sim-board-viewport" id="simBoardViewport">
          ${renderHexBoardSvg()}

          <!-- 地形图例角标 -->
          <div class="board-legend-pill">
            <span>💎矿石(建矿)</span>
            <span>🧱废墟(-1伤)</span>
            <span>▲高地(+1攻)</span>
            <span>⛰️岩脊(禁行)</span>
          </div>

          <!-- 开局起手换牌叠层 -->
          ${match.phase === "mulligan" ? renderMulliganOverlay() : ""}

          <!-- 检视选牌弹窗 (Scry 2/3 选 1) -->
          ${match.pendingScry ? renderScryOverlay() : ""}

          <!-- 胜负结算弹层 -->
          ${match.phase === "gameover" ? renderGameOverOverlay() : ""}

          <!-- 战报抽屉 -->
          ${ix.showLogDrawer ? renderLogDrawer() : ""}
        </div>

        <!-- 选中单位详情 / 攻击预览 / 操作提示条 -->
        ${renderContextPromptBar(activeT)}

        <!-- 底部触控操作坞（手牌 / 基地直建 / 总部技能 / 结束回合） -->
        ${renderBottomCommandDock(activeT)}

        <!-- 新对局配置弹窗 -->
        ${ix.showSetupModal ? renderSetupModal() : ""}
      </div>
    `;

    bindSimEvents();
    flushAndPlayVfx();

    // 若当前轮到 AI 且处于可操作阶段，驱动 AI 分步执行
    if (match.phase === "play" && match.teams[match.activeTeam].isAi && !ix.aiRunning) {
      startAiTurnLoop();
    }
  }

  // ==================== 精美 SVG 六角战棋棋盘渲染 ====================
  function renderHexBoardSvg() {
    const bounds = computeBoardBounds(match.map);
    const hl = computeBoardHighlights();

    // 动态定义圆形单位头像裁剪蒙版
    const defsHtml = `
      <defs>
        <clipPath id="unitCircleClip" clipPathUnits="objectBoundingBox">
          <circle cx="0.5" cy="0.5" r="0.48" />
        </clipPath>
        <radialGradient id="oreGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#10b981" stop-opacity="0.38" />
          <stop offset="100%" stop-color="#064e3b" stop-opacity="0.08" />
        </radialGradient>
        <linearGradient id="ridgeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#1e293b" />
          <stop offset="100%" stop-color="#090d16" />
        </linearGradient>
      </defs>
    `;

    // 1. 地形格层
    const tilesSvg = [];
    for (let r = 0; r < match.map.rows; r++) {
      for (let q = 0; q < match.map.cols; q++) {
        const k = ENG.hexKey(q, r);
        const tl = match.tiles[k];
        const p = hexToPixel(q, r);

        let fill = "#131c2e";
        let stroke = "rgba(148, 163, 184, 0.22)";
        if (tl.terrain === "ridge") {
          fill = "url(#ridgeGrad)";
          stroke = "rgba(71, 85, 105, 0.55)";
        } else if (tl.terrain === "tiberium") {
          fill = tl.elevation >= 1 ? "#12322b" : "#0e2923";
          stroke = "rgba(16, 185, 129, 0.48)";
        } else if (tl.terrain === "ruins") {
          fill = tl.elevation >= 1 ? "#282634" : "#1f1f2c";
          stroke = "rgba(217, 119, 6, 0.36)";
        } else if (tl.elevation >= 1) {
          fill = "#1e2c44";
          stroke = "rgba(125, 211, 252, 0.34)";
        }

        const isMove = hl.moveMap.get(k);
        const isDeploy = hl.deploySet.has(k);
        const isAirdrop = hl.airdropSet.has(k);
        const isTarget = hl.targetSet.has(k);

        let hlOverlay = "";
        if (isDeploy) {
          hlOverlay = `<polygon points="${hexPolygonPoints(p.x, p.y, HEX_SIZE - 3)}" fill="rgba(34, 197, 94, 0.26)" stroke="#4ade80" stroke-width="2.4" stroke-dasharray="5,3" />`;
        } else if (isAirdrop) {
          hlOverlay = `<polygon points="${hexPolygonPoints(p.x, p.y, HEX_SIZE - 3)}" fill="rgba(245, 158, 11, 0.24)" stroke="#fbbf24" stroke-width="2.4" stroke-dasharray="4,3" />`;
        } else if (isMove) {
          const mc = isMove.viaRail ? "rgba(56, 189, 248, 0.32)" : "rgba(59, 130, 246, 0.25)";
          const sc = isMove.viaRail ? "#22d3ee" : "#60a5fa";
          hlOverlay = `<polygon points="${hexPolygonPoints(p.x, p.y, HEX_SIZE - 3)}" fill="${mc}" stroke="${sc}" stroke-width="2" />`;
        }
        if (isTarget) {
          hlOverlay += `<polygon points="${hexPolygonPoints(p.x, p.y, HEX_SIZE - 2)}" fill="rgba(244, 63, 94, 0.28)" stroke="#fb7185" stroke-width="2.8" />`;
        }

        // 地形视觉装饰：矿晶、废墟掩体、山脊峰峦、高地角标、寒雾、净空力场、信标、通信站
        let deco = "";
        if (tl.terrain === "tiberium") {
          deco += `
            <circle cx="${p.x}" cy="${p.y}" r="18" fill="url(#oreGlow)" />
            <polygon points="${p.x},${p.y - 11} ${p.x + 6},${p.y - 2} ${p.x},${p.y + 8} ${p.x - 6},${p.y - 2}" fill="#10b981" opacity="0.55" />
            <polygon points="${p.x + 9},${p.y - 5} ${p.x + 13},${p.y + 3} ${p.x + 8},${p.y + 9} ${p.x + 5},${p.y + 2}" fill="#34d399" opacity="0.5" />
          `;
        } else if (tl.terrain === "ruins") {
          deco += `
            <rect x="${p.x - 11}" y="${p.y - 7}" width="9" height="11" rx="1.5" fill="rgba(148,163,184,0.22)" stroke="rgba(251,191,36,0.35)" stroke-width="1" />
            <rect x="${p.x + 2}" y="${p.y - 3}" width="10" height="8" rx="1.5" fill="rgba(148,163,184,0.18)" />
          `;
        } else if (tl.terrain === "ridge") {
          deco += `
            <polygon points="${p.x - 14},${p.y + 10} ${p.x - 3},${p.y - 12} ${p.x + 8},${p.y + 10}" fill="#334155" opacity="0.7" />
            <polygon points="${p.x - 2},${p.y + 11} ${p.x + 7},${p.y - 8} ${p.x + 16},${p.y + 11}" fill="#475569" opacity="0.65" />
            <text x="${p.x}" y="${p.y + 22}" text-anchor="middle" font-size="9" fill="#64748b">⛰️岩脊</text>
          `;
        }

        if (tl.elevation === 1 && tl.terrain !== "ridge") {
          deco += `<text x="${p.x}" y="${p.y - 21}" text-anchor="middle" font-size="8.5" font-weight="700" fill="#93c5fd">▲高地</text>`;
        }
        if (tl.controlId) {
          deco += `
            <circle cx="${p.x}" cy="${p.y}" r="22" fill="none" stroke="#fbbf24" stroke-width="1.8" stroke-dasharray="4,3" />
            <text x="${p.x}" y="${p.y + 27}" text-anchor="middle" font-size="10" font-weight="800" fill="#fde68a">📡${tl.controlId}</text>
          `;
        }
        if (tl.coldMistTurns > 0) {
          deco += `<polygon points="${hexPolygonPoints(p.x, p.y, HEX_SIZE - 5)}" fill="rgba(125, 211, 252, 0.22)" stroke="#7dd3fc" stroke-width="1.2" stroke-dasharray="3,2" />
                   <text x="${p.x - 16}" y="${p.y - 14}" font-size="10">❄️</text>`;
        }
        if (tl.fieldTurns > 0) {
          deco += `<polygon points="${hexPolygonPoints(p.x, p.y, HEX_SIZE - 5)}" fill="rgba(45, 212, 191, 0.2)" stroke="#2dd4bf" stroke-width="1.5" />
                   <text x="${p.x - 16}" y="${p.y - 14}" font-size="10">💠</text>`;
        }
        if (tl.beaconTurns > 0) {
          const bc = tl.beaconOwner === 0 ? "#38bdf8" : "#f43f5e";
          deco += `<circle cx="${p.x + 15}" cy="${p.y - 15}" r="6" fill="${bc}" opacity="0.85" />
                   <text x="${p.x + 15}" y="${p.y - 11.5}" text-anchor="middle" font-size="9">📍</text>`;
        }
        // 仅向己方显示暗置的隐形冻土诡雷
        if (tl.mineOwner === 0 || (tl.mineOwner === 1 && match.config.aiMode === "hotseat" && match.activeTeam === 1)) {
          deco += `<text x="${p.x}" y="${p.y + 5}" text-anchor="middle" font-size="13">💣</text>`;
        }

        tilesSvg.push(`
          <g class="hex-cell" data-hex-q="${q}" data-hex-r="${r}" style="cursor:pointer;">
            <polygon points="${hexPolygonPoints(p.x, p.y, HEX_SIZE - 1)}" fill="${fill}" stroke="${stroke}" stroke-width="1.4" />
            ${deco}
            ${hlOverlay}
          </g>
        `);
      }
    }

    // 2. 单位与建筑棋子层
    const entitiesSvg = match.entities.filter(e => e.hp > 0).map(e => {
      const p = hexToPixel(e.q, e.r);
      const isMyTeam = e.team === 0;
      const ringColor = isMyTeam ? "#38bdf8" : "#f43f5e";
      const isSelected = ix.selectedEntityUid === e.uid;
      const isPreviewTarget = ix.previewTargetUid === e.uid;
      const canAct = e.team === match.activeTeam && isHumanTurn() && (e.movLeft > 0 || e.attacksLeft > 0 || e.freeDriftLeft > 0);
      const effAtk = ENG.getUnitEffectiveAtk(match, e);
      const hpPct = Math.max(0, Math.min(1, e.hp / e.maxHp));
      const hpColor = hpPct > 0.55 ? (isMyTeam ? "#22c55e" : "#fb7185") : hpPct > 0.25 ? "#f59e0b" : "#ef4444";

      // 状态小图标组
      const statusIcons = [];
      if (e.camo) statusIcons.push("👻");
      if (ENG.isAnchoredActive(e, match)) statusIcons.push("⚓");
      if (e.marked) statusIcons.push("🎯");
      if (e.burnTurns > 0) statusIcons.push(e.burnTier >= 2 ? "☄️" : "🔥");
      if (e.disabledTurns > 0) statusIcons.push("🔌");
      if ((e.doseStage || 0) > 0) statusIcons.push(`💉${e.doseStage}`);

      const tokenOpacity = e.camo ? 0.72 : 1.0;
      const bldShape = e.isBuilding
        ? `<rect x="${p.x - 23}" y="${p.y - 23}" width="46" height="46" rx="${e.bRole === "hq" ? 11 : 7}" fill="#0b1120" stroke="${isSelected ? "#fbbf24" : ringColor}" stroke-width="${isSelected ? 3.4 : (e.bRole === "hq" ? 3 : 2.2)}" />`
        : `<circle cx="${p.x}" cy="${p.y - 2}" r="22" fill="#0b1120" stroke="${isSelected ? "#fbbf24" : ringColor}" stroke-width="${isSelected ? 3.5 : 2.4}" />`;

      return `
        <g class="board-entity" data-ent-uid="${e.uid}" data-hex-q="${e.q}" data-hex-r="${e.r}" opacity="${tokenOpacity}" style="cursor:pointer;">
          ${isSelected ? `<circle cx="${p.x}" cy="${p.y - 2}" r="27" fill="none" stroke="#fbbf24" stroke-width="2" stroke-dasharray="4,3" />` : ""}
          ${isPreviewTarget ? `<circle cx="${p.x}" cy="${p.y - 2}" r="28" fill="none" stroke="#f43f5e" stroke-width="3" />` : ""}
          ${bldShape}

          <image href="${esc(e.art || "./assets/logo_mark.png")}"
                 x="${p.x - 19}" y="${p.y - 21}" width="38" height="38"
                 preserveAspectRatio="xMidYMid slice"
                 clip-path="url(#unitCircleClip)" />

          <!-- 可行动绿点提示 -->
          ${canAct ? `<circle cx="${p.x - 17}" cy="${p.y - 18}" r="5" fill="#4ade80" stroke="#090d16" stroke-width="1.5" />` : ""}

          <!-- 微缩四则反击：每回合 1 次警戒槽小菱形 ◆ -->
          ${(match.config.micro4Counter !== false && e.retaliationReady && (e.atk || 0) > 0 && e.disabledTurns <= 0) ? `
            <polygon points="${p.x},${p.y + 8} ${p.x + 4.5},${p.y + 12.5} ${p.x},${p.y + 17} ${p.x - 4.5},${p.y + 12.5}" fill="#fbbf24" stroke="#090d16" stroke-width="1" />
          ` : ""}

          <!-- 英雄皇冠角标 -->
          ${e.isHero ? `<text x="${p.x - 17}" y="${p.y - 14}" text-anchor="middle" font-size="11">★</text>` : ""}

          <!-- 反应护盾蓝色胶囊 -->
          ${(e.guard || 0) > 0 ? `
            <rect x="${p.x + 7}" y="${p.y - 26}" width="22" height="13" rx="6" fill="#0284c7" stroke="#bae6fd" stroke-width="1" />
            <text x="${p.x + 18}" y="${p.y - 16.5}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#fff">+${e.guard}</text>
          ` : ""}

          <!-- 状态角标条 -->
          ${statusIcons.length ? `<text x="${p.x}" y="${p.y - 24}" text-anchor="middle" font-size="10.5">${statusIcons.join("")}</text>` : ""}

          <!-- 血条与攻防数值牌 -->
          <rect x="${p.x - 22}" y="${p.y + 15}" width="44" height="6" rx="3" fill="rgba(0,0,0,0.82)" stroke="rgba(255,255,255,0.18)" stroke-width="0.7" />
          <rect x="${p.x - 21}" y="${p.y + 16}" width="${Math.round(42 * hpPct)}" height="4" rx="2" fill="${hpColor}" />

          <!-- 左下 ATK / 右下 HP 徽章 -->
          ${effAtk > 0 ? `
            <circle cx="${p.x - 18}" cy="${p.y + 16}" r="8.5" fill="#7c2d12" stroke="#fdba74" stroke-width="1" />
            <text x="${p.x - 18}" y="${p.y + 19.5}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#ffedd5">${effAtk}</text>
          ` : ""}
          <circle cx="${p.x + 18}" cy="${p.y + 16}" r="8.5" fill="#14532d" stroke="#86efac" stroke-width="1" />
          <text x="${p.x + 18}" y="${p.y + 19.5}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#dcfce7">${e.hp}</text>
        </g>
      `;
    }).join("");

    const scaledW = (bounds.w / ix.zoom).toFixed(1);
    const scaledH = (bounds.h / ix.zoom).toFixed(1);
    const vx = (bounds.x + (bounds.w - bounds.w / ix.zoom) / 2 - ix.panX).toFixed(1);
    const vy = (bounds.y + (bounds.h - bounds.h / ix.zoom) / 2 - ix.panY).toFixed(1);

    return `
      <svg id="hexBoardSvg" class="hex-board-svg" viewBox="${vx} ${vy} ${scaledW} ${scaledH}" preserveAspectRatio="xMidYMid meet">
        ${defsHtml}
        <g id="hexTilesLayer">${tilesSvg.join("")}</g>
        <g id="hexEntitiesLayer">${entitiesSvg}</g>
        <g id="hexVfxLayer"></g>
      </svg>
    `;
  }

  // ==================== 播放射击光束与伤害飘字动画 ====================
  function flushAndPlayVfx() {
    if (!match || !match.vfxQueue.length) return;
    const vfxLayer = document.getElementById("hexVfxLayer");
    const events = match.vfxQueue.splice(0, match.vfxQueue.length);
    if (!vfxLayer) return;

    const ns = "http://www.w3.org/2000/svg";
    events.forEach((ev, idx) => {
      if (ev.type === "beam") {
        const p1 = hexToPixel(ev.fromQ, ev.fromR);
        const p2 = hexToPixel(ev.toQ, ev.toR);
        const line = document.createElementNS(ns, "line");
        line.setAttribute("x1", p1.x);
        line.setAttribute("y1", p1.y);
        line.setAttribute("x2", p2.x);
        line.setAttribute("y2", p2.y);
        line.setAttribute("stroke", ev.color || "#38bdf8");
        line.setAttribute("stroke-width", "4.5");
        line.setAttribute("stroke-linecap", "round");
        line.setAttribute("class", "vfx-beam");
        vfxLayer.appendChild(line);
        setTimeout(() => line.remove(), 420);
      } else if (ev.type === "ring") {
        const p = hexToPixel(ev.q, ev.r);
        const c = document.createElementNS(ns, "circle");
        c.setAttribute("cx", p.x);
        c.setAttribute("cy", p.y);
        c.setAttribute("r", "12");
        c.setAttribute("fill", "none");
        c.setAttribute("stroke", ev.color || "#fbbf24");
        c.setAttribute("stroke-width", "3.5");
        c.setAttribute("class", "vfx-ring");
        vfxLayer.appendChild(c);
        setTimeout(() => c.remove(), 520);
      } else if (ev.type === "floatText") {
        const p = hexToPixel(ev.q, ev.r);
        const txt = document.createElementNS(ns, "text");
        txt.setAttribute("x", p.x);
        txt.setAttribute("y", p.y - 12 - (idx % 3) * 11);
        txt.setAttribute("text-anchor", "middle");
        txt.setAttribute("font-size", "13.5");
        txt.setAttribute("font-weight", "900");
        txt.setAttribute("fill", ev.color || "#fff");
        txt.setAttribute("stroke", "#090d16");
        txt.setAttribute("stroke-width", "3");
        txt.setAttribute("paint-order", "stroke");
        txt.setAttribute("class", "vfx-float-text");
        txt.textContent = ev.text;
        vfxLayer.appendChild(txt);
        setTimeout(() => txt.remove(), 950);
      }
    });
  }

  // ==================== 上下文操作与攻击伤害预览条 ====================
  function renderContextPromptBar(activeT) {
    if (match.phase !== "play") return "";

    if (ix.aiRunning) {
      return `
        <div class="sim-context-bar ai-thinking">
          <span>🤖 敌方【${esc(match.teams[1].spec.name)}】AI 正在调兵遣将执行战术回合...</span>
        </div>
      `;
    }

    // 1. 攻击伤害预览与一键确认开火条（手机防误触核心设计！）
    if (ix.selectedEntityUid && ix.previewTargetUid) {
      const att = ENG.getEntityById(match, ix.selectedEntityUid);
      const def = ENG.getEntityById(match, ix.previewTargetUid);
      if (att && def) {
        const prev = ENG.previewCombat(match, att, def);
        return `
          <div class="sim-context-bar combat-preview">
            <div class="cp-text">
              <strong>🎯 ${esc(att.name)} → ${esc(def.name)}</strong>
              <span>预计伤害 <b style="color:#fbbf24;">${prev.damage}</b>${prev.notes.length ? ` (${esc(prev.notes.join("·"))})` : ""} ｜ 受反击 <b style="color:#f87171;">${prev.counterDamage}</b> ${prev.willKill ? "｜ <b style='color:#4ade80;'>💀一击必杀!</b>" : ""}</span>
            </div>
            <div class="cp-btns">
              <button type="button" class="btn-confirm-fire" id="btnConfirmAttack">💥 确认开火</button>
              <button type="button" class="btn-cancel-ctx" id="btnCancelCtx">取消</button>
            </div>
          </div>
        `;
      }
    }

    // 2. 待出牌提示（支持超限切换开关！）
    if (ix.selectedCardInstId) {
      const cardInst = activeT.hand.find(c => c.instId === ix.selectedCardInstId);
      if (cardInst) {
        const def = cardInst.def;
        const canOd = def.overdriveCost > 0 && activeT.mana >= def.overdriveCost;
        const chk = ENG.canPlayHandCard(match, match.activeTeam, cardInst, ix.useOverdrive);
        return `
          <div class="sim-context-bar card-selected">
            <div class="cp-text">
              <strong>🃏 准备打出【${esc(def.name)}】(${ix.useOverdrive ? def.overdriveCost : def.cost}费)</strong>
              <span>${chk.ok ? (chk.targetMode === "none" ? "无需指定格子，点击右侧「立即释放」生效！" : "请点击棋盘上高亮发光的目标格进行部署/释放") : `⚠️ ${esc(chk.reason)}`}</span>
            </div>
            <div class="cp-btns">
              ${def.overdriveCost > 0 ? `
                <button type="button" class="btn-od-toggle ${ix.useOverdrive ? "active" : ""}" id="btnToggleOverdrive" ${!canOd ? "disabled" : ""}>
                  🔥超限(${def.overdriveCost}费)
                </button>
              ` : ""}
              ${(chk.ok && chk.targetMode === "none") ? `<button type="button" class="btn-confirm-fire" id="btnCastNoTargetCard">✨ 立即释放</button>` : ""}
              <button type="button" class="btn-cancel-ctx" id="btnCancelCtx">✕ 取消</button>
            </div>
          </div>
        `;
      }
    }

    // 3. 待建造基地科技或总部技能提示
    if (ix.pendingBuildRole) {
      const bDef = activeT.spec.hqBuildings[ix.pendingBuildRole];
      return `
        <div class="sim-context-bar card-selected">
          <div class="cp-text">
            <strong>🏗️ 准备建造【${esc(bDef.name)}】(${bDef.cost}费 / -${bDef.powerDraw}电)</strong>
            <span>请点击己方建筑周围的绿色高亮空地落成建筑</span>
          </div>
          <button type="button" class="btn-cancel-ctx" id="btnCancelCtx">✕ 取消</button>
        </div>
      `;
    }

    if (ix.pendingHqSkillSlot) {
      const chk = ENG.canUseHqSkill(match, match.activeTeam, ix.pendingHqSkillSlot);
      return `
        <div class="sim-context-bar card-selected">
          <div class="cp-text">
            <strong>⚡ 准备释放【${esc(chk.skill?.name || "总部指令")}】</strong>
            <span>请点击棋盘上的高亮目标执行指令</span>
          </div>
          <button type="button" class="btn-cancel-ctx" id="btnCancelCtx">✕ 取消</button>
        </div>
      `;
    }

    if (ix.pendingHeroSkillUid) {
      const hero = ENG.getEntityById(match, ix.pendingHeroSkillUid);
      return `
        <div class="sim-context-bar card-selected">
          <div class="cp-text">
            <strong>★ ${esc(hero?.name)} 主动技【${esc(hero?.activeSkill?.name)}】</strong>
            <span>请点击射程内高亮目标释放技能</span>
          </div>
          <button type="button" class="btn-cancel-ctx" id="btnCancelCtx">✕ 取消</button>
        </div>
      `;
    }

    // 4. 选中场上任意单位/建筑时的检视信息与主动技/回收按钮
    if (ix.selectedEntityUid) {
      const ent = ENG.getEntityById(match, ix.selectedEntityUid);
      if (ent) {
        const isMine = ent.team === match.activeTeam && isHumanTurn();
        const heroChk = (isMine && ent.activeSkill) ? ENG.canUseHeroActive(match, ent) : { ok: false };
        const canRecycle = isMine && ent.isBuilding && ent.bRole !== "hq";

        return `
          <div class="sim-context-bar unit-inspect">
            <div class="cp-text">
              <strong>${ent.team === 0 ? "🟦" : "🟥"} ${esc(ent.name)} · HP ${ent.hp}/${ent.maxHp}${(ent.guard || 0) > 0 ? ` (+${ent.guard}盾)` : ""}</strong>
              <span>
                ATK ${ENG.getUnitEffectiveAtk(match, ent)} · ARM ${ENG.getUnitEffectiveArm(match, ent)} · RNG ${ENG.getUnitEffectiveRange(match, ent)}
                ${!ent.isBuilding ? ` · 剩余移动 ${ent.freeDriftLeft > 0 ? `漂移${ent.freeDriftLeft}` : ent.movLeft}` : ""}
              </span>
            </div>
            <div class="cp-btns">
              ${ent.activeSkill && isMine ? `
                <button type="button" class="btn-hero-skill ${heroChk.ok ? "" : "disabled"}" id="btnUseHeroSkill" title="${esc(heroChk.reason || ent.activeSkill.desc)}">
                  ★ ${esc(ent.activeSkill.name)}(${ent.activeSkill.cost}费${ent.activeCdLeft > 0 ? `·CD${ent.activeCdLeft}` : ""})
                </button>
              ` : ""}
              ${canRecycle ? `<button type="button" class="btn-recycle-bld" id="btnRecycleBld">♻️ 拆除+1费</button>` : ""}
              <button type="button" class="btn-cancel-ctx" id="btnCancelCtx">✕</button>
            </div>
          </div>
        `;
      }
    }

    return `
      <div class="sim-context-bar idle-hint">
        <span>💡 点选下方【手牌】或【基地直建】部署部队；点选棋盘己方单位即可移动与攻击敌军。</span>
      </div>
    `;
  }

  // ==================== 底部触控指挥坞 ====================
  function renderBottomCommandDock(activeT) {
    const teamIdx = match.activeTeam;
    const humanCanAct = isHumanTurn();

    let bodyHtml = "";
    if (ix.dockTab === "hand") {
      if (activeT.hand.length === 0) {
        bodyHtml = `<div class="dock-empty">手牌已打空（可使用总部抽牌技能补充）</div>`;
      } else {
        bodyHtml = `<div class="sim-hand-scroll">` + activeT.hand.map(c => {
          const def = c.def;
          const chk = ENG.canPlayHandCard(match, teamIdx, c, false);
          const sel = ix.selectedCardInstId === c.instId;
          const stats = def.kind === "spell" || def.kind === "awakening"
            ? `<span class="hc-type">⚡${esc(def.techTier)}</span>`
            : def.kind === "building"
              ? `<span class="hc-stat">❤️${def.hp} ⚡${def.powerSupply > 0 ? "+" + def.powerSupply : "-" + def.powerDraw}</span>`
              : `<span class="hc-stat">⚔️${def.atk} ❤️${def.hp} 👟${def.mov} 🎯${def.rng}</span>`;

          return `
            <div class="sim-hand-card rarity-${def.rarity} ${chk.ok && humanCanAct ? "playable" : "unplayable"} ${sel ? "selected" : ""}"
                 data-hand-inst="${c.instId}" title="${esc(def.effect)}">
              <div class="hc-top">
                <span class="hc-cost">${def.cost}</span>
                <img src="${esc(def.art || "./assets/logo_mark.png")}" alt="${esc(def.name)}" onerror="this.src='./assets/logo_mark.png'" />
                ${def.overdriveCost > 0 ? `<span class="hc-od">🔥${def.overdriveCost}</span>` : ""}
              </div>
              <div class="hc-name">${esc(def.name)}</div>
              <div class="hc-meta">${stats}</div>
              ${!chk.ok ? `<div class="hc-lock-reason">${esc(chk.reason.split("（")[0])}</div>` : ""}
            </div>
          `;
        }).join("") + `</div>`;
      }
    } else if (ix.dockTab === "build") {
      const roles = ["infantry", "vehicle", "tech"];
      bodyHtml = `<div class="dock-action-cards">` + roles.map(role => {
        const b = activeT.spec.hqBuildings[role];
        const chk = ENG.canDirectBuildRole(match, teamIdx, role);
        const sel = ix.pendingBuildRole === role;
        const builtCount = match.entities.filter(e => e.hp > 0 && e.team === teamIdx && e.bRole === role).length;
        return `
          <button type="button" class="dock-build-btn ${chk.ok && humanCanAct ? "playable" : "unplayable"} ${sel ? "selected" : ""}"
                  data-hq-build-role="${role}">
            <img src="${esc(b.art)}" alt="${esc(b.name)}" />
            <div class="dbb-info">
              <div class="dbb-title">${esc(b.name)} ${builtCount > 0 ? `<em class="built-tag">已建×${builtCount}</em>` : ""}</div>
              <div class="dbb-cost">💰${b.cost}费 · ⚡-${b.powerDraw}电 · ❤️HP ${b.hp}</div>
              <div class="dbb-sub">${chk.ok ? esc(b.effect.slice(0, 34)) + "..." : `⚠️ ${esc(chk.reason)}`}</div>
            </div>
          </button>
        `;
      }).join("") + `</div>`;
    } else {
      // 总部技能栏
      const slots = [
        { key: "HQ1", idx: 1 },
        { key: "HQ2", idx: 2 },
        { key: "REPAIR", idx: 3 }
      ];
      bodyHtml = `<div class="dock-action-cards">` + slots.map(sl => {
        const sk = activeT.spec.skills[sl.idx];
        const chk = ENG.canUseHqSkill(match, teamIdx, sl.key);
        const sel = ix.pendingHqSkillSlot === sl.key;
        return `
          <button type="button" class="dock-build-btn ${chk.ok && humanCanAct ? "playable" : "unplayable"} ${sel ? "selected" : ""}"
                  data-hq-skill-slot="${sl.key}">
            <div class="dbb-info">
              <div class="dbb-title">${esc(sk.name)}</div>
              <div class="dbb-cost">💰${sk.cost}费 · 每回合1次</div>
              <div class="dbb-sub">${chk.ok ? esc(sk.effect.split("\n")[0].slice(0, 46)) + "..." : `⚠️ ${esc(chk.reason)}`}</div>
            </div>
          </button>
        `;
      }).join("") + `</div>`;
    }

    return `
      <div class="sim-bottom-dock">
        <div class="dock-tab-row">
          <div class="dock-tabs">
            <button type="button" class="dock-tab-btn ${ix.dockTab === "hand" ? "active" : ""}" data-dock-tab="hand">
              🃏 手牌 (${activeT.hand.length})
            </button>
            <button type="button" class="dock-tab-btn ${ix.dockTab === "build" ? "active" : ""}" data-dock-tab="build">
              🏗️ 基地直建${(activeT.hqBuildCooldownTurns || 0) > 0 ? " (⏳冷却)" : ""}
            </button>
            <button type="button" class="dock-tab-btn ${ix.dockTab === "hqskill" ? "active" : ""}" data-dock-tab="hqskill">
              ⚡ 总部技能
            </button>
          </div>

          <button type="button" class="btn-end-turn" id="btnEndTurn" ${!humanCanAct ? "disabled" : ""}>
            ${humanCanAct ? "⏭️ 结束回合" : "🤖 AI 回合中"}
          </button>
        </div>

        <div class="dock-content-area">${bodyHtml}</div>
      </div>
    `;
  }

  // ==================== 起手换牌、检视选牌、结算与新战役配置弹窗 ====================
  function renderMulliganOverlay() {
    const t0 = match.teams[0];
    return `
      <div class="sim-overlay-card">
        <div class="soc-box">
          <h3>🔄 开局起手调度（${esc(t0.spec.fullName)}）</h3>
          <p class="soc-sub">遭遇战已为你保底配发「电站 + 矿站 + 基础兵」。点击不满意的牌可标记替换（后勤物资保留）：</p>
          <div class="mulligan-cards-row">
            ${t0.hand.map(c => {
              const locked = c.cardId === "DERIVED_SUPPLY_COIN";
              const marked = ix.mulliganSelected.includes(c.instId);
              return `
                <div class="mull-card ${marked ? "swap-marked" : ""}" data-mull-inst="${locked ? "" : c.instId}">
                  <img src="${esc(c.def.art)}" alt="${esc(c.def.name)}" />
                  <div class="mull-name">${c.def.cost}费 · ${esc(c.def.name)}</div>
                  <div class="mull-tag">${locked ? "🔒 后手赠送" : (marked ? "🔄 将替换" : "✅ 保留")}</div>
                </div>
              `;
            }).join("")}
          </div>
          <button type="button" class="btn-big-cta play-faction" id="btnConfirmMulligan" style="width:100%;margin-top:14px;justify-content:center;">
            ⚔️ 确认起手 · 正式开战！
          </button>
        </div>
      </div>
    `;
  }

  function renderScryOverlay() {
    const sc = match.pendingScry;
    return `
      <div class="sim-overlay-card">
        <div class="soc-box">
          <h3>🔍 总部情报检视（点击选择 1 张加入手牌，其余置入牌库底）</h3>
          <div class="mulligan-cards-row" style="margin-top:12px;">
            ${sc.cards.map(c => `
              <div class="mull-card" data-scry-pick="${c.instId}">
                <img src="${esc(c.def.art)}" alt="${esc(c.def.name)}" />
                <div class="mull-name">${c.def.cost}费 · ${esc(c.def.name)}</div>
                <div class="mull-tag" style="color:#4ade80;">👆 选入我方手牌</div>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    `;
  }

  function renderGameOverOverlay() {
    const win = match.winner === 0;
    return `
      <div class="sim-overlay-card">
        <div class="soc-box">
          <div style="font-size:40px;text-align:center;">${win ? "🏆" : "💥"}</div>
          <h3 style="text-align:center;font-size:20px;margin-top:4px;">${win ? "战术胜利 VICTORY！" : "防线失守 DEFEAT"}</h3>
          <p class="soc-sub" style="text-align:center;margin:8px 0 16px;">${esc(match.winReason)}（共激战 ${match.round} 轮）</p>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <button type="button" class="btn-big-cta play-faction" id="btnRematchNow">🔄 再战一局</button>
            <button type="button" class="btn-big-cta add-unit" id="btnJumpEditAfterMatch">🛠️ 去改卡微调数值</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderLogDrawer() {
    return `
      <div class="sim-log-drawer">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <strong>📜 实时战斗结算日志</strong>
          <button type="button" class="hud-tool-btn" id="btnCloseLogDrawer">✕ 关闭</button>
        </div>
        <div class="sim-log-list">
          ${match.logs.map(l => `<div class="log-line">${esc(l)}</div>`).join("")}
        </div>
      </div>
    `;
  }

  function renderSetupModal() {
    return `
      <div class="modal-backdrop open" id="setupModalBackdrop">
        <div class="modal-sheet">
          <div class="modal-head">
            <h3>⚙️ 配置模拟对战与敌方 AI</h3>
            <button type="button" class="btn-action" id="btnCloseSetupModal">✕</button>
          </div>
          <div class="modal-body">
            <div class="wiz-group">
              <label class="wiz-label">1. 选择我方出战阵营（将直接加载你在工坊修改的数值与新单位！）</label>
              <div class="wiz-pills">
                ${DATA.factions.map(f => `
                  <button type="button" class="wiz-pill ${setupCfg.p0FactionKey === f.key ? "active" : ""}" data-cfg-p0="${f.key}">
                    ${esc(f.name)}
                  </button>
                `).join("")}
              </div>
            </div>

            <div class="wiz-group">
              <label class="wiz-label">2. 选择敌方 AI 阵营与难度</label>
              <div class="wiz-pills">
                ${DATA.factions.map(f => `
                  <button type="button" class="wiz-pill ${setupCfg.p1FactionKey === f.key ? "active" : ""}" data-cfg-p1="${f.key}">
                    敌:${esc(f.name)}
                  </button>
                `).join("")}
                <button type="button" class="wiz-pill ${setupCfg.p1FactionKey === "RANDOM" ? "active" : ""}" data-cfg-p1="RANDOM">🎲 随机</button>
              </div>
              <div class="wiz-pills" style="margin-top:8px;">
                ${[
                  ["easy", "🟢 简单 AI"],
                  ["normal", "🟡 标准战术 AI"],
                  ["hard", "🔴 困难 AI (中后期+1费)"],
                  ["hotseat", "👥 双人同屏对战"]
                ].map(([k, lbl]) => `
                  <button type="button" class="wiz-pill ${setupCfg.aiMode === k ? "active" : ""}" data-cfg-ai="${k}">${lbl}</button>
                `).join("")}
              </div>
            </div>

            <div class="wiz-group">
              <label class="wiz-label">3. 选择六角战术地图</label>
              <div class="map-pick-grid">
                ${MAPS_DATA.maps.map(m => `
                  <button type="button" class="map-pick-card ${setupCfg.mapId === m.id ? "active" : ""}" data-cfg-map="${m.id}">
                    <strong>${esc(m.nameZh)}</strong>
                    <span>${esc(m.badge)}</span>
                  </button>
                `).join("")}
              </div>
            </div>

            <div class="wiz-group">
              <label class="wiz-label">4. 胜利规则、先后手与改卡开关</label>
              <div class="wiz-pills">
                <button type="button" class="wiz-pill ${setupCfg.victoryMode === "elim" ? "active" : ""}" data-cfg-vic="elim">🏰 总部歼灭</button>
                <button type="button" class="wiz-pill ${setupCfg.victoryMode === "control" ? "active" : ""}" data-cfg-vic="control">📡 通信控制(12分)</button>
                <button type="button" class="wiz-pill ${setupCfg.playerFirst ? "active" : ""}" data-cfg-first="1">⚡ 我方先手</button>
                <button type="button" class="wiz-pill ${!setupCfg.playerFirst ? "active" : ""}" data-cfg-first="0">🪙 我方后手(+补给币)</button>
              </div>
              <label class="cfg-check-row">
                <input type="checkbox" id="cfgUseEditedChk" ${setupCfg.useEdited ? "checked" : ""} />
                <span>✅ 启用我在【改卡工坊】修改的所有数值、词条与新增单位</span>
              </label>
              <label class="cfg-check-row" style="color:#fde68a;">
                <input type="checkbox" id="cfgMicro4Chk" ${setupCfg.micro4Counter !== false ? "checked" : ""} />
                <span>🛡️ 启用「微缩四则反击体系」（每轮1次 ◆ 警戒槽 + 友军贴脸牵制自动【夹击】免反击+1伤）</span>
              </label>
            </div>
          </div>
          <div class="modal-foot">
            <button type="button" class="btn-big-cta play-faction" id="btnStartConfiguredMatch" style="width:100%;justify-content:center;">
              🚀 立即生成沙盘开始战斗！
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // ==================== 绑定棋盘与按钮交互事件 ====================
  function bindSimEvents() {
    // 顶栏按钮
    document.getElementById("btnSimNewSetup")?.addEventListener("click", () => {
      ix.showSetupModal = true;
      renderSimAll();
    });
    document.getElementById("btnSimToggleLog")?.addEventListener("click", () => {
      ix.showLogDrawer = !ix.showLogDrawer;
      renderSimAll();
    });
    document.getElementById("btnCloseLogDrawer")?.addEventListener("click", () => {
      ix.showLogDrawer = false;
      renderSimAll();
    });
    document.getElementById("btnSimZoomIn")?.addEventListener("click", () => {
      ix.zoom = Math.min(2.0, ix.zoom + 0.2);
      renderSimAll();
    });
    document.getElementById("btnSimZoomOut")?.addEventListener("click", () => {
      ix.zoom = Math.max(0.75, ix.zoom - 0.2);
      renderSimAll();
    });
    document.getElementById("btnSimZoomReset")?.addEventListener("click", () => {
      ix.zoom = 1.0; ix.panX = 0; ix.panY = 0;
      renderSimAll();
    });

    // 支持手指单指拖拽平移放大后的棋盘
    const svgEl = document.getElementById("hexBoardSvg");
    if (svgEl) {
      let dragging = false, startX = 0, startY = 0, moved = false;
      svgEl.addEventListener("pointerdown", e => {
        if (ix.zoom <= 1.02) return;
        dragging = true; moved = false;
        startX = e.clientX; startY = e.clientY;
      });
      svgEl.addEventListener("pointermove", e => {
        if (!dragging) return;
        const dx = e.clientX - startX, dy = e.clientY - startY;
        if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
          moved = true;
          ix.panX += dx * 0.7;
          ix.panY += dy * 0.7;
          startX = e.clientX; startY = e.clientY;
          renderSimAll();
        }
      });
      window.addEventListener("pointerup", () => { dragging = false; }, { once: true });
    }

    // 起手换牌事件
    document.querySelectorAll("[data-mull-inst]").forEach(el => {
      el.addEventListener("click", () => {
        const id = el.getAttribute("data-mull-inst");
        if (!id) return;
        const idx = ix.mulliganSelected.indexOf(id);
        if (idx >= 0) ix.mulliganSelected.splice(idx, 1);
        else ix.mulliganSelected.push(id);
        renderSimAll();
      });
    });
    document.getElementById("btnConfirmMulligan")?.addEventListener("click", () => {
      ENG.finishMulligan(match, ix.mulliganSelected);
      ix.mulliganSelected = [];
      renderSimAll();
    });

    // Scry 检视选牌事件
    document.querySelectorAll("[data-scry-pick]").forEach(el => {
      el.addEventListener("click", () => {
        ENG.resolvePendingScry(match, el.getAttribute("data-scry-pick"));
        renderSimAll();
      });
    });

    // 胜负重开/跳转改卡
    document.getElementById("btnRematchNow")?.addEventListener("click", () => startNewMatch());
    document.getElementById("btnJumpEditAfterMatch")?.addEventListener("click", () => {
      window.ST_WORKBENCH.setMainMode("cards", setupCfg.p0FactionKey);
    });

    // 新对局配置弹窗事件
    if (ix.showSetupModal) {
      document.getElementById("btnCloseSetupModal")?.addEventListener("click", () => {
        ix.showSetupModal = false; renderSimAll();
      });
      document.querySelectorAll("[data-cfg-p0]").forEach(b => b.addEventListener("click", () => {
        setupCfg.p0FactionKey = b.getAttribute("data-cfg-p0"); renderSimAll();
      }));
      document.querySelectorAll("[data-cfg-p1]").forEach(b => b.addEventListener("click", () => {
        setupCfg.p1FactionKey = b.getAttribute("data-cfg-p1"); renderSimAll();
      }));
      document.querySelectorAll("[data-cfg-ai]").forEach(b => b.addEventListener("click", () => {
        setupCfg.aiMode = b.getAttribute("data-cfg-ai"); renderSimAll();
      }));
      document.querySelectorAll("[data-cfg-map]").forEach(b => b.addEventListener("click", () => {
        setupCfg.mapId = b.getAttribute("data-cfg-map"); renderSimAll();
      }));
      document.querySelectorAll("[data-cfg-vic]").forEach(b => b.addEventListener("click", () => {
        setupCfg.victoryMode = b.getAttribute("data-cfg-vic"); renderSimAll();
      }));
      document.querySelectorAll("[data-cfg-first]").forEach(b => b.addEventListener("click", () => {
        setupCfg.playerFirst = b.getAttribute("data-cfg-first") === "1"; renderSimAll();
      }));
      document.getElementById("cfgUseEditedChk")?.addEventListener("change", e => {
        setupCfg.useEdited = e.target.checked;
      });
      document.getElementById("cfgMicro4Chk")?.addEventListener("change", e => {
        setupCfg.micro4Counter = e.target.checked;
      });
      document.getElementById("btnStartConfiguredMatch")?.addEventListener("click", () => startNewMatch());
    }

    // 底部指挥坞标签切换
    document.querySelectorAll("[data-dock-tab]").forEach(b => {
      b.addEventListener("click", () => {
        ix.dockTab = b.getAttribute("data-dock-tab");
        renderSimAll();
      });
    });

    document.getElementById("btnEndTurn")?.addEventListener("click", () => {
      if (!isHumanTurn()) return;
      clearActionSelection();
      ENG.endTurn(match);
      renderSimAll();
    });

    // 手牌点击选择
    document.querySelectorAll("[data-hand-inst]").forEach(el => {
      el.addEventListener("click", () => {
        if (!isHumanTurn()) return;
        const instId = el.getAttribute("data-hand-inst");
        if (ix.selectedCardInstId === instId) {
          clearActionSelection();
        } else {
          clearActionSelection();
          ix.selectedCardInstId = instId;
          const card = match.teams[match.activeTeam].hand.find(c => c.instId === instId);
          // 无目标即发牌（如后勤物资），若无超限分支可直接二次点击或点提示栏释放
          if (card && card.cardId === "DERIVED_SUPPLY_COIN") {
            ENG.playHandCard(match, instId);
            clearActionSelection();
          }
        }
        renderSimAll();
      });
    });

    // 基地直建点击
    document.querySelectorAll("[data-hq-build-role]").forEach(el => {
      el.addEventListener("click", () => {
        if (!isHumanTurn()) return;
        const role = el.getAttribute("data-hq-build-role");
        const chk = ENG.canDirectBuildRole(match, match.activeTeam, role);
        if (!chk.ok) { window.ST_WORKBENCH.showToast(chk.reason); return; }
        const same = ix.pendingBuildRole === role;
        clearActionSelection();
        if (!same) ix.pendingBuildRole = role;
        renderSimAll();
      });
    });

    // 总部技能点击
    document.querySelectorAll("[data-hq-skill-slot]").forEach(el => {
      el.addEventListener("click", () => {
        if (!isHumanTurn()) return;
        const slot = el.getAttribute("data-hq-skill-slot");
        const chk = ENG.canUseHqSkill(match, match.activeTeam, slot);
        if (!chk.ok) { window.ST_WORKBENCH.showToast(chk.reason); return; }
        clearActionSelection();
        if (chk.targetMode === "none") {
          ENG.useHqSkill(match, slot);
        } else {
          ix.pendingHqSkillSlot = slot;
        }
        renderSimAll();
      });
    });

    // 上下文提示栏按钮
    document.getElementById("btnCancelCtx")?.addEventListener("click", () => {
      clearActionSelection();
      renderSimAll();
    });
    document.getElementById("btnToggleOverdrive")?.addEventListener("click", () => {
      ix.useOverdrive = !ix.useOverdrive;
      renderSimAll();
    });
    document.getElementById("btnCastNoTargetCard")?.addEventListener("click", () => {
      if (ix.selectedCardInstId) {
        ENG.playHandCard(match, ix.selectedCardInstId, null, null, ix.useOverdrive);
        clearActionSelection();
        renderSimAll();
      }
    });
    document.getElementById("btnConfirmAttack")?.addEventListener("click", () => {
      if (ix.selectedEntityUid && ix.previewTargetUid) {
        ENG.executeAttack(match, ix.selectedEntityUid, ix.previewTargetUid);
        const att = ENG.getEntityById(match, ix.selectedEntityUid);
        ix.previewTargetUid = null;
        if (!att || (att.attacksLeft <= 0 && att.freeDriftLeft <= 0)) {
          ix.selectedEntityUid = null;
        }
        renderSimAll();
      }
    });
    document.getElementById("btnUseHeroSkill")?.addEventListener("click", () => {
      if (!ix.selectedEntityUid) return;
      const hero = ENG.getEntityById(match, ix.selectedEntityUid);
      const chk = ENG.canUseHeroActive(match, hero);
      if (!chk.ok) { window.ST_WORKBENCH.showToast(chk.reason); return; }
      if (chk.targetMode === "none") {
        ENG.useHeroActive(match, hero.uid);
      } else {
        ix.pendingHeroSkillUid = hero.uid;
      }
      renderSimAll();
    });
    document.getElementById("btnRecycleBld")?.addEventListener("click", () => {
      if (!ix.selectedEntityUid) return;
      ENG.recycleBuilding(match, ix.selectedEntityUid);
      clearActionSelection();
      renderSimAll();
    });

    // 棋盘六角格与实体统一点击路由
    document.querySelectorAll("[data-hex-q]").forEach(node => {
      node.addEventListener("click", ev => {
        ev.stopPropagation();
        const q = Number(node.getAttribute("data-hex-q"));
        const r = Number(node.getAttribute("data-hex-r"));
        handleHexClick(q, r);
      });
    });
  }

  function handleHexClick(q, r) {
    if (!match || match.phase !== "play" || !isHumanTurn()) return;
    const teamIdx = match.activeTeam;

    // 1. 正在落放基地直建科技建筑
    if (ix.pendingBuildRole) {
      if (ENG.buildHqTech(match, teamIdx, ix.pendingBuildRole, q, r)) {
        clearActionSelection();
        renderSimAll();
      }
      return;
    }

    // 2. 正在指定总部技能目标
    if (ix.pendingHqSkillSlot) {
      if (ENG.useHqSkill(match, ix.pendingHqSkillSlot, q, r)) {
        clearActionSelection();
        renderSimAll();
      }
      return;
    }

    // 3. 正在指定英雄主动技目标
    if (ix.pendingHeroSkillUid) {
      if (ENG.useHeroActive(match, ix.pendingHeroSkillUid, q, r)) {
        ix.pendingHeroSkillUid = null;
        renderSimAll();
      }
      return;
    }

    // 4. 正在指定手牌落点/奇谋目标
    if (ix.selectedCardInstId) {
      if (ENG.playHandCard(match, ix.selectedCardInstId, q, r, ix.useOverdrive)) {
        clearActionSelection();
        renderSimAll();
        return;
      }
    }

    const clickedEnt = ENG.getEntityAt(match, q, r);

    // 5. 若已选中己方作战单位，检查是否点击了可移动格或可攻击敌军！
    if (ix.selectedEntityUid) {
      const selEnt = ENG.getEntityById(match, ix.selectedEntityUid);
      if (selEnt && selEnt.team === teamIdx) {
        // 点击敌军：首次点击展示精准伤害拆解预览；再次点击同一敌军直接开火！
        if (clickedEnt && clickedEnt.team !== teamIdx) {
          const validAtks = ENG.getAttackableTargets(match, selEnt);
          if (validAtks.some(x => x.uid === clickedEnt.uid)) {
            if (ix.previewTargetUid === clickedEnt.uid) {
              ENG.executeAttack(match, selEnt.uid, clickedEnt.uid);
              ix.previewTargetUid = null;
              if (selEnt.hp <= 0 || (selEnt.attacksLeft <= 0 && selEnt.freeDriftLeft <= 0)) {
                ix.selectedEntityUid = null;
              }
            } else {
              ix.previewTargetUid = clickedEnt.uid;
            }
            renderSimAll();
            return;
          }
        }

        // 点击空地：执行移动或战后漂移
        if (!clickedEnt) {
          if (ENG.moveUnit(match, selEnt.uid, q, r)) {
            ix.previewTargetUid = null;
            if (selEnt.hp <= 0) ix.selectedEntityUid = null;
            renderSimAll();
            return;
          }
        }
      }
    }

    // 6. 默认：点选查看任意棋盘实体（若点击我方基地 HQ，贴心自动切到底部【基地直建】页！）
    clearActionSelection();
    if (clickedEnt) {
      ix.selectedEntityUid = clickedEnt.uid;
      if (clickedEnt.team === teamIdx && clickedEnt.bRole === "hq") {
        ix.dockTab = "build";
      }
    }
    renderSimAll();
  }

  // ==================== AI 分步动画执行循环 ====================
  let aiTimer = null;

  function clearAiLoop() {
    ix.aiRunning = false;
    if (aiTimer) {
      clearTimeout(aiTimer);
      aiTimer = null;
    }
  }

  function startAiTurnLoop() {
    clearAiLoop();
    ix.aiRunning = true;
    renderSimAll();

    let safetySteps = 0;
    const step = () => {
      if (!match || match.phase !== "play" || !match.teams[match.activeTeam].isAi) {
        clearAiLoop();
        renderSimAll();
        return;
      }
      safetySteps++;
      const acted = safetySteps <= 24 ? ENG.runAiSingleStep(match) : false;
      renderSimAll();

      if (match.phase === "gameover") {
        clearAiLoop();
        renderSimAll();
        return;
      }

      if (acted) {
        aiTimer = setTimeout(step, setupCfg.aiSpeedMs);
      } else {
        aiTimer = setTimeout(() => {
          clearAiLoop();
          if (match && match.phase === "play" && match.teams[match.activeTeam].isAi) {
            ENG.endTurn(match);
          }
          renderSimAll();
        }, 360);
      }
    };

    aiTimer = setTimeout(step, 460);
  }

  window.ST_SIM_UI = {
    onEnterSimTab: () => {
      if (!match) startNewMatch();
      else renderSimAll();
    },
    quickStartWithFaction,
    startNewMatch
  };
})();
