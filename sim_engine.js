// 《深渊：断潮》30张战术模式 · 完整六角战棋规则引擎 & 智能敌方 AI
(function () {
  const MAPS_DATA = window.SEVERED_TIDE_MAPS_AND_TRAITS;

  // 六角网格六个正轴方向（尖顶六角格 Pointy-Top Axial q, r）
  const HEX_DIRS = [
    { q: 1, r: 0 },
    { q: -1, r: 0 },
    { q: 0, r: 1 },
    { q: 0, r: -1 },
    { q: 1, r: -1 },
    { q: -1, r: 1 }
  ];

  function hexKey(q, r) { return `${q},${r}`; }

  function hexDist(a, b) {
    const dq = Math.abs(a.q - b.q);
    const dr = Math.abs(a.r - b.r);
    const ds = Math.abs((-a.q - a.r) - (-b.q - b.r));
    return Math.max(dq, dr, ds);
  }

  // 判断 b 是否在 a 的六条正轴直线上，若是返回单位方向向量 {q,r}，否则 null
  function getAxialDir(a, b) {
    const dq = b.q - a.q;
    const dr = b.r - a.r;
    if (dq === 0 && dr === 0) return null;
    if (dr === 0) return { q: dq > 0 ? 1 : -1, r: 0 };
    if (dq === 0) return { q: 0, r: dr > 0 ? 1 : -1 };
    if (dq + dr === 0) return { q: dq > 0 ? 1 : -1, r: dr > 0 ? 1 : -1 };
    return null;
  }

  function inBounds(map, q, r) {
    return q >= 0 && q < map.cols && r >= 0 && r < map.rows;
  }

  function getNeighbors(map, q, r) {
    const out = [];
    for (const d of HEX_DIRS) {
      const nq = q + d.q, nr = r + d.r;
      if (inBounds(map, nq, nr)) out.push({ q: nq, r: nr });
    }
    return out;
  }

  // ==================== 创建一局新对战 ====================
  function createMatch(config) {
    // config: { p0FactionKey, p1FactionKey, mapId, victoryMode:"elim"|"control", targetScore:12, aiMode:"normal"|"easy"|"hard"|"hotseat", playerFirst:true, useEdited:true }
    const mapDef = MAPS_DATA.maps.find(m => m.id === config.mapId) || MAPS_DATA.maps[0];
    const useEdited = config.useEdited !== false;

    const spec0 = window.ST_WORKBENCH.getEffectiveFactionSpec(config.p0FactionKey || "GDI", useEdited);
    const spec1 = window.ST_WORKBENCH.getEffectiveFactionSpec(config.p1FactionKey || "ST", useEdited);

    const tiles = {};
    for (let r = 0; r < mapDef.rows; r++) {
      for (let q = 0; q < mapDef.cols; q++) {
        tiles[hexKey(q, r)] = {
          q, r,
          terrain: "clear",
          elevation: 0,
          controlId: null,
          coldMistTurns: 0,
          fieldTurns: 0,
          beaconOwner: -1,
          beaconTurns: 0,
          mineOwner: -1 // 隐形冻土诡雷所属方 (-1=无)
        };
      }
    }

    for (const t of mapDef.terrain) {
      const k = hexKey(t.q, t.r);
      if (tiles[k]) {
        tiles[k].terrain = t.type || "clear";
        tiles[k].elevation = t.elevation || (t.type === "ridge" ? 2 : 0);
      }
    }
    for (const cp of (mapDef.controlPoints || [])) {
      const k = hexKey(cp.q, cp.r);
      if (tiles[k]) tiles[k].controlId = cp.id;
    }

    const firstTeam = config.playerFirst !== false ? 0 : 1;

    const state = {
      config: { ...config, useEdited },
      map: mapDef,
      tiles,
      round: 1,
      activeTeam: firstTeam,
      firstTeam,
      phase: "mulligan", // "mulligan" | "play" | "gameover"
      winner: null,
      winReason: "",
      nextUid: 1,
      entities: [],
      logs: [],
      vfxQueue: [],
      pendingScry: null, // { team, cards:[], pickCount:1, sourceLabel:"" }
      teams: [
        buildTeamState(0, spec0, firstTeam === 0, config.aiMode),
        buildTeamState(1, spec1, firstTeam === 1, config.aiMode)
      ]
    };

    // 部署双方主基地 HQ
    const hq0Coord = mapDef.p1Hq;
    const hq1Coord = (mapDef.useAltSlotFor1v1 && mapDef.altP2Hq) ? mapDef.altP2Hq : mapDef.p2Hq;
    spawnHqBuilding(state, 0, "hq", hq0Coord.q, hq0Coord.r);
    spawnHqBuilding(state, 1, "hq", hq1Coord.q, hq1Coord.r);

    recalcPower(state, 0);
    recalcPower(state, 1);

    pushLog(state, `⚔️ 战役打响：【${spec0.name}】VS【${spec1.name}】 · 地图《${mapDef.nameZh}》 · ${config.victoryMode === "control" ? `通信控制(${config.targetScore || 12}分获胜)` : "总部歼灭模式"}`);
    return state;
  }

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function buildTeamState(teamIdx, spec, isGoingFirst, aiMode) {
    // 展开牌组实例
    let pool = [];
    let cidSeq = 1;
    for (const c of spec.cards) {
      if (c.count <= 0) continue;
      for (let i = 0; i < c.count; i++) {
        pool.push({
          instId: `T${teamIdx}_C${cidSeq++}`,
          cardId: c.id,
          def: c
        });
      }
    }

    // 兜底：若玩家把所有牌张数都调成0，自动用默认牌组保底防止空卡死
    if (pool.length === 0) {
      for (const c of spec.cards.filter(x => x.inDefaultDeck)) {
        const cnt = c.rarity === "legendary" ? 1 : 2;
        for (let i = 0; i < cnt; i++) {
          pool.push({ instId: `T${teamIdx}_C${cidSeq++}`, cardId: c.id, def: c });
        }
      }
    }

    pool = shuffle(pool);

    // 遭遇战固定保底起手：1×电站 + 1×矿站 + 1×2费基础T1单位
    const hand = [];
    const pullStarter = (pred) => {
      const idx = pool.findIndex(pred);
      if (idx >= 0) hand.push(pool.splice(idx, 1)[0]);
    };

    pullStarter(x => x.def.kind === "building" && x.def.powerSupply > 0);
    pullStarter(x => x.def.mustBuildOn === "tiberium" || x.cardId.includes("_mine"));
    pullStarter(x => x.def.kind === "unit" && x.def.cost <= 2);

    // 若缺少某张保底，从牌库补齐到3张
    while (hand.length < 3 && pool.length > 0) {
      hand.push(pool.shift());
    }

    // 后手补偿：多摸 1 张随机牌 + 衍生 0 费【后勤物资(+1临时费)】
    if (!isGoingFirst) {
      if (pool.length > 0) hand.push(pool.shift());
      hand.push({
        instId: `T${teamIdx}_COIN`,
        cardId: "DERIVED_SUPPLY_COIN",
        def: {
          id: "DERIVED_SUPPLY_COIN",
          slot: "衍生",
          kind: "spell",
          unitClass: "spell",
          subRole: "后手补给",
          rarity: "common",
          name: "后勤物资",
          subtitle: "后手专属 · 0费+1临时资金",
          cost: 0,
          overdriveCost: 0,
          techTier: "奇谋",
          prereq: "随时使用",
          rng: 0,
          keywords: ["+1临时费"],
          simTraits: [],
          effect: "本回合立即获得 +1 点临时资金（不占牌库上限，用后移除）。",
          art: "./assets/Spells/WhiteEagle/supplyPod_portrait.png?v=3.8"
        }
      });
    }

    return {
      team: teamIdx,
      spec,
      isAi: teamIdx === 1 && aiMode !== "hotseat",
      aiDifficulty: aiMode || "normal",
      goingFirst: isGoingFirst,
      turnsTaken: 0,
      mana: 3,
      manaMax: 3,
      manaTier: 2, // 第 1 回合开始时 +1 变为 3！
      powerSupply: 0,
      powerDraw: 0,
      stolenPowerTurns: 0,
      stolenPowerBonusTurns: 0,
      lowPower: false,
      score: 0,
      deck: pool,
      hand,
      graveyard: [],
      exile: [], // 传说唯一下场区
      exhaustionStacks: 0,
      hqUnhealable: false,
      awakened: false,
      permDoseImmunity: false,
      hqBuildCooldownTurns: 0,
      passiveUsedThisTurn: false,
      stealManaUsedThisTurn: false,
      hqSkillUsed: { HQ1: false, HQ2: false, REPAIR: false },
      turnGlobalBuff: { atk: 0, mov: 0, ignoreTerrain: false, killRefresh: false, thermalAll: false, mobileAnchor: false, sonicAll: 0, doubleKnock: false, doubleRaidCamo: false }
    };
  }

  function pushLog(state, text) {
    state.logs.unshift(`[R${state.round}] ${text}`);
    if (state.logs.length > 80) state.logs.pop();
  }

  function pushVfx(state, vfx) {
    state.vfxQueue.push(vfx);
  }

  function getTile(state, q, r) {
    return state.tiles[hexKey(q, r)] || null;
  }

  function getEntityAt(state, q, r) {
    return state.entities.find(e => e.hp > 0 && e.q === q && e.r === r) || null;
  }

  function getEntityById(state, uid) {
    return state.entities.find(e => e.hp > 0 && e.uid === uid) || null;
  }

  // ==================== 起手调度 (Mulligan) ====================
  function finishMulligan(state, p0SwapInstIds = []) {
    if (state.phase !== "mulligan") return;

    // 玩家换牌（保留后勤物资不可换）
    const t0 = state.teams[0];
    if (p0SwapInstIds.length > 0 && t0.deck.length > 0) {
      const swappedNames = [];
      for (const id of p0SwapInstIds) {
        const idx = t0.hand.findIndex(c => c.instId === id && c.cardId !== "DERIVED_SUPPLY_COIN");
        if (idx >= 0 && t0.deck.length > 0) {
          const oldCard = t0.hand[idx];
          const replacement = t0.deck.shift();
          t0.hand[idx] = replacement;
          t0.deck.push(oldCard);
          swappedNames.push(oldCard.def.name);
        }
      }
      t0.deck = shuffle(t0.deck);
      if (swappedNames.length) pushLog(state, `🔄 ${t0.spec.name} 起手调度替换了 ${swappedNames.length} 张手牌。`);
    }

    // AI 智能换掉高费卡 (>=6费)
    const t1 = state.teams[1];
    if (t1.isAi && t1.deck.length > 0) {
      for (let i = 0; i < t1.hand.length; i++) {
        const c = t1.hand[i];
        if (c.cardId !== "DERIVED_SUPPLY_COIN" && c.def.cost >= 6 && t1.deck.length > 0) {
          const rep = t1.deck.shift();
          t1.hand[i] = rep;
          t1.deck.push(c);
        }
      }
      t1.deck = shuffle(t1.deck);
    }

    state.phase = "play";
    startTurn(state, state.firstTeam, true);
  }

  // ==================== 电力、科技与光环计算 ====================
  function recalcPower(state, teamIdx) {
    const t = state.teams[teamIdx];
    let supply = 0;
    let draw = 0;
    const buildings = state.entities.filter(e => e.hp > 0 && e.team === teamIdx && e.isBuilding);
    const enemyJammers = state.entities.filter(e => e.hp > 0 && e.team !== teamIdx && e.cardId === "NOD_09_coldchainJammer");

    for (const b of buildings) {
      if (b.disabledTurns <= 0) {
        supply += (b.powerSupply || 0);
      }
      draw += (b.powerDraw || 0);
      // 青岚冷链电子干扰车：3 格内敌方建筑耗电 +1
      if (enemyJammers.some(j => hexDist(j, b) <= 3)) {
        draw += 1;
      }
    }

    if (t.stolenPowerTurns > 0) supply = Math.max(0, supply - 2);
    if (t.stolenPowerBonusTurns > 0) supply += 2;

    t.powerSupply = supply;
    t.powerDraw = draw;
    t.lowPower = supply < draw;
  }

  function countPoweredMines(state, teamIdx) {
    const t = state.teams[teamIdx];
    recalcPower(state, teamIdx);
    if (t.lowPower) return 0;
    return state.entities.filter(e =>
      e.hp > 0 && e.team === teamIdx && e.isBuilding && e.disabledTurns <= 0 &&
      (e.mustBuildOn === "tiberium" || e.cardId.includes("_mine"))
    ).length;
  }

  function hasActiveTechBuilding(state, teamIdx, role) {
    const t = state.teams[teamIdx];
    recalcPower(state, teamIdx);
    return state.entities.some(e =>
      e.hp > 0 && e.team === teamIdx && e.isBuilding && e.disabledTurns <= 0 &&
      e.bRole === role && (role !== "tech" || !t.lowPower)
    );
  }

  function hasTrait(entity, traitId) {
    return (entity.simTraits || []).includes(traitId);
  }

  function isInFrontSynergy(state, entity) {
    if (entity.isBuilding) return false;
    const nbs = getNeighbors(state.map, entity.q, entity.r);
    return nbs.some(nb => {
      const other = getEntityAt(state, nb.q, nb.r);
      if (!other || other.team !== entity.team) return false;
      if (!other.isBuilding) return true;
      return other.mustBuildOn === "tiberium" || other.cardId === "GDI_03_fubukiAntiAir" || other.cardId === "GDI_EX2_railSwitch";
    });
  }

  function isAnchoredActive(entity, state) {
    if (!hasTrait(entity, "anchored")) return false;
    if (entity.anchorBrokenTurns > 0) return false;
    const t = state.teams[entity.team];
    if (t.turnGlobalBuff.mobileAnchor || entity.keepAnchorMove === 99) return true;
    if (entity.keepAnchorMove === 1 && entity.movedHexes <= 1) return true;
    return entity.movedHexes === 0;
  }

  function getUnitEffectiveAtk(state, e) {
    if (e.atk === null || e.atk === undefined) return 0;
    let val = e.atk + (e.permAtkBonus || 0) + (e.tempAtkBonus || 0) + (e.doseStage || 0);
    const t = state.teams[e.team];
    if (!e.isBuilding) val += (t.turnGlobalBuff.atk || 0);

    const tile = getTile(state, e.q, e.r);
    // 绯樱八九式协同 +1 ATK
    if (e.cardId === "GDI_07_guardTank") {
      const adjInf = getNeighbors(state.map, e.q, e.r).some(nb => {
        const ally = getEntityAt(state, nb.q, nb.r);
        return ally && ally.team === e.team && !ally.isBuilding && ally.unitClass === "infantry";
      });
      if (adjInf) val += 1;
    }
    // 冰室茜在场光环：协同或寒雾友军 +1 ATK
    if (!e.isBuilding && state.entities.some(x => x.hp > 0 && x.team === e.team && x.cardId === "GDI_11_himuroAkane")) {
      if (isInFrontSynergy(state, e) || (tile && tile.coldMistTurns > 0)) val += 1;
    }
    // 腾龙白瓷卫戍班：净空力场或高地 +1 ATK
    if (e.cardId === "ZOCOM_04_ceramicGuard" && tile && (tile.fieldTurns > 0 || tile.elevation >= 1)) {
      val += 1;
    }
    // 霍镇岳光环：净空力场内友军 +2 ATK
    if (!e.isBuilding && tile && tile.fieldTurns > 0 && state.entities.some(x => x.hp > 0 && x.team === e.team && x.cardId === "ZOCOM_11_huoZhenyue")) {
      val += 2;
    }
    return Math.max(0, val);
  }

  function getUnitEffectiveArm(state, e) {
    let arm = (e.arm || 0) - (e.armorShred || 0);
    const tile = getTile(state, e.q, e.r);
    if (hasTrait(e, "frontSynergy") && e.cardId === "GDI_04_rifleman" && isInFrontSynergy(state, e)) {
      arm += 1;
    }
    if (!e.isBuilding && state.entities.some(x => x.hp > 0 && x.team === e.team && x.cardId === "GDI_11_himuroAkane")) {
      if (isInFrontSynergy(state, e) || (tile && tile.coldMistTurns > 0)) arm += 1;
    }
    return Math.max(0, arm);
  }

  function getUnitEffectiveRange(state, e, target = null) {
    let rng = (e.rng || 0) + (e.tempRngBonus || 0);
    const tile = getTile(state, e.q, e.r);
    const effTxt = String(e.effectText || "");
    if (e.cardId === "ST_10_anvilRailgun" && isAnchoredActive(e, state)) {
      rng = Math.max(rng, (e.rng || 0) + 1); // 常规4->5，套用v2.0(常规3)时落锚封顶4格！
    }
    if (e.cardId === "ST_11_hildeKrupp" && isAnchoredActive(e, state)) {
      rng = Math.max(rng, (e.rng || 0) + 1); // 常规3->4，套用v2.0(常规2)时落锚封顶3格！
    }
    if (e.cardId === "ZOCOM_04_ceramicGuard" && effTxt.includes("射程提升至 3 格") && tile && (tile.fieldTurns > 0 || tile.elevation >= 1)) {
      rng = Math.max(rng, 3);
    }
    if (e.cardId === "ZOCOM_06_sonicCar" && tile && tile.fieldTurns > 0) rng = Math.max(rng, 3);
    if (e.cardId === "GDI_09_cryoMortar" && effTxt.includes("提升至 4 格") && target && target.marked) {
      rng = Math.max(rng, 4);
    }
    if (e.cardId === "GDI_10_juggernaut" && (e.rng || 0) <= 3 && target && target.marked) {
      rng = Math.max(rng, 4); // v2.0 吹雪常规射3，对标记延伸至4格
    }

    // 青岚断潮棱镜岸防激光车：原版全图无限射程；v2.0 校准为借信标/迷彩最大折射至 4 格！
    if (e.cardId === "NOD_10_prismCoastalGun" && target) {
      const nearGuide = Object.values(state.tiles).some(tl => tl.beaconOwner === e.team && tl.beaconTurns > 0 && hexDist(tl, target) <= 2) ||
        state.entities.some(al => al.hp > 0 && al.team === e.team && al.camo && hexDist(al, target) <= 2);
      if (nearGuide) {
        if (effTxt.includes("无限射程")) return 99;
        rng = Math.max(rng, 4);
      }
    }

    // 腾龙林听雪音叉折射：原版+2格，v2.0 校准为+1格
    if (target && !e.isBuilding && e.team !== undefined) {
      const dir = getAxialDir(e, target);
      if (dir) {
        const lin = state.entities.find(al => al.hp > 0 && al.team === e.team && al.cardId === "ZOCOM_08_linTingxue" && al.uid !== e.uid);
        if (lin && getAxialDir(e, lin)?.q === dir.q && getAxialDir(e, lin)?.r === dir.r && hexDist(e, lin) <= rng) {
          const linTxt = String(lin.effectText || "");
          rng += linTxt.includes("延长 1 格") ? 1 : 2;
        }
      }
    }
    return rng;
  }

  // ==================== 回合开始与结束流转 ====================
  function drawCards(state, teamIdx, count) {
    const t = state.teams[teamIdx];
    for (let i = 0; i < count; i++) {
      if (t.deck.length === 0) {
        // 30 张牌库单次消耗不洗回 -> 触发【断潮临界】！
        t.exhaustionStacks += 1;
        t.hqUnhealable = true;
        const hq = state.entities.find(e => e.hp > 0 && e.team === teamIdx && e.bRole === "hq");
        if (hq) {
          const dmg = t.exhaustionStacks;
          hq.hp = Math.max(0, hq.hp - dmg);
          pushVfx(state, { type: "floatText", q: hq.q, r: hq.r, text: `-${dmg} 断潮!`, color: "#f43f5e" });
          pushLog(state, `⚠️ 【断潮临界】${t.spec.name} 牌库枯竭！总部永久禁疗并承受 ${dmg} 点真实衰竭伤害！`);
          checkVictory(state);
          if (state.phase === "gameover") return;
        }
      } else {
        const card = t.deck.shift();
        if (t.hand.length >= 10) {
          t.graveyard.push(card);
          pushLog(state, `🔥 ${t.spec.name} 手牌已满(10张)，爆牌弃置【${card.def.name}】！`);
        } else {
          t.hand.push(card);
        }
      }
    }
  }

  function startTurn(state, teamIdx, isMatchFirstTurn = false) {
    if (state.phase === "gameover") return;
    state.activeTeam = teamIdx;
    const t = state.teams[teamIdx];
    t.turnsTaken += 1;
    t.passiveUsedThisTurn = false;
    t.stealManaUsedThisTurn = false;
    t.hqSkillUsed = { HQ1: false, HQ2: false, REPAIR: false };
    t.turnGlobalBuff = { atk: 0, mov: 0, ignoreTerrain: false, killRefresh: false, thermalAll: false, mobileAnchor: false, sonicAll: 0, doubleKnock: false, doubleRaidCamo: false };

    if (t.turnsTaken > 1 && t.hqBuildCooldownTurns > 0) t.hqBuildCooldownTurns--;
    if (t.stolenPowerTurns > 0) t.stolenPowerTurns--;
    if (t.stolenPowerBonusTurns > 0) t.stolenPowerBonusTurns--;

    // 1. 地形与场地计时衰减（在先手方回合开始时按整轮衰减）
    if (teamIdx === state.firstTeam && !isMatchFirstTurn) {
      state.round += 1;
      for (const tl of Object.values(state.tiles)) {
        if (tl.coldMistTurns > 0) tl.coldMistTurns--;
        if (tl.fieldTurns > 0) tl.fieldTurns--;
        if (tl.beaconTurns > 0) {
          tl.beaconTurns--;
          if (tl.beaconTurns === 0) tl.beaconOwner = -1;
        }
      }
    }

    // 2. 该阵营实体燃烧结算与行动刷新
    const teamEntities = state.entities.filter(e => e.hp > 0 && e.team === teamIdx);
    const enemyOlivia = state.entities.some(e => e.hp > 0 && e.team !== teamIdx && e.cardId === "BH_11_oliviaSterling");

    for (const e of teamEntities) {
      // 燃烧持续真伤结算
      if (e.burnTurns > 0) {
        const tl = getTile(state, e.q, e.r);
        if (tl && tl.fieldTurns > 0) {
          e.burnTurns = 0; e.burnTier = 0;
        } else {
          let bDmg = (e.burnTier >= 2 ? 2 : 1) + (enemyOlivia ? 1 : 0);
          applyRawDamage(state, e, bDmg, null, true, "🔥灼烧");
          e.burnTurns--;
          if (e.burnTurns <= 0) e.burnTier = 0;
        }
      }
      if (e.hp <= 0) continue;

      if (e.disabledTurns > 0) e.disabledTurns--;
      if (e.armorShred > 0) e.armorShred = 0;
      if (e.anchorBrokenTurns > 0) e.anchorBrokenTurns--;
      if (e.skillLockTurns > 0) e.skillLockTurns--;
      if (e.activeCdLeft > 0) e.activeCdLeft--;

      e.ceramicReady = hasTrait(e, "ceramic");
      e.retaliationReady = (e.atk || 0) > 0;
      e.tempAtkBonus = 0;
      e.tempRngBonus = 0;
      e.tempRailMove = false;
      e.tempDrift = 0;
      e.keepAnchorMove = 0;
      e.coneAttackNext = false;
      e.sedatedThisTurn = false;
      e.gotKillThisTurn = false;
      e.movedHexes = 0;

      if (!e.isBuilding) {
        if (e.disabledTurns > 0) {
          e.movLeft = 0;
          e.attacksLeft = 0;
        } else {
          const doseMov = (e.doseStage || 0) >= 2 ? 1 : 0;
          e.movLeft = Math.max(0, (e.mov || 0) + doseMov - (e.slowNextTurn || 0));
          e.slowNextTurn = 0;
          e.attacksLeft = e.atk > 0 ? 1 : 0;
        }
      } else {
        // 防御塔与觉醒主基地刷新开火
        e.attacksLeft = (e.atk > 0 && e.disabledTurns <= 0) ? 1 : 0;
      }
    }

    // 莱茵【液压牵引】与【护盾塔】、青岚【窃听潜标】回合初触发
    for (const e of state.entities.filter(x => x.hp > 0 && x.team === teamIdx)) {
      if (hasTrait(e, "welder")) {
        const slowMech = getNeighbors(state.map, e.q, e.r)
          .map(nb => getEntityAt(state, nb.q, nb.r))
          .find(al => al && al.team === teamIdx && !al.isBuilding && al.unitClass === "vehicle" && (al.mov || 0) <= 2 && !al._towedTurn);
        if (slowMech) {
          slowMech.movLeft += 1;
          slowMech._towedTurn = true;
          pushVfx(state, { type: "floatText", q: slowMech.q, r: slowMech.r, text: "+1移 牵引", color: "#38bdf8" });
        }
      }
      if (e.cardId === "ST_EX2_shieldPylon" && e.disabledTurns <= 0) {
        for (const nb of getNeighbors(state.map, e.q, e.r)) {
          const al = getEntityAt(state, nb.q, nb.r);
          if (al && al.team === teamIdx && (al.unitClass === "vehicle" || al.mustBuildOn === "tiberium")) {
            grantGuard(state, al, 1);
          }
        }
      }
      if (e.cardId === "NOD_EX2_wiretapDrone") {
        const nearEnemyMine = getNeighbors(state.map, e.q, e.r).some(nb => {
          const en = getEntityAt(state, nb.q, nb.r);
          return en && en.team !== teamIdx && en.mustBuildOn === "tiberium";
        });
        if (nearEnemyMine) {
          t.mana += 1;
          pushLog(state, `🎧 冷链窃听潜标贴近敌矿，窃取 +1 资金！`);
        }
      }
    }
    state.entities.forEach(x => { delete x._towedTurn; });

    // 3. 计算电力与矿站资金阶梯（4费 / 15HP 矿站核心规则！）
    recalcPower(state, teamIdx);
    const poweredMines = countPoweredMines(state, teamIdx);
    const tierCap = 6 + 2 * poweredMines;
    t.manaTier = Math.min(tierCap, t.manaTier + 1);
    const effectiveTier = Math.min(t.manaTier, tierCap);
    const hardBonus = (t.isAi && t.aiDifficulty === "hard" && t.turnsTaken >= 3) ? 1 : 0;
    t.manaMax = Math.min(20, effectiveTier + poweredMines + hardBonus);
    t.mana = t.manaMax;

    // 4. 抽 1 张牌（先手第 1 回合也标准摸牌或按对局节奏：T1 起手已固定 3/5 张，从第 2 轮或每回合标准抽 1 张；原版第 1 回合不额外多抽以保 3v4+币，从各自第 2 个回合起每回合抽 1 张！）
    if (t.turnsTaken > 1) {
      drawCards(state, teamIdx, 1);
    }

    checkVictory(state);
    if (state.phase !== "gameover") {
      pushLog(state, `🚩 轮到【${t.spec.name}】行动（资金 ${t.mana}/${t.manaMax} · 电力 ${t.powerSupply - t.powerDraw >= 0 ? "+" : ""}${t.powerSupply - t.powerDraw}${t.lowPower ? " ⚠️低电!" : ""}）`);
    }
  }

  function endTurn(state) {
    if (state.phase !== "play") return;
    const teamIdx = state.activeTeam;
    const t = state.teams[teamIdx];

    // 1. 回合末结算：雪线排烟、莱茵行军蓄能、外骨骼焊修、腾龙净空回血、白鹫剂量超频反噬！
    for (const e of state.entities.filter(x => x.hp > 0 && x.team === teamIdx)) {
      const tl = getTile(state, e.q, e.r);

      // 雪线烟雾轨道车：相邻己方步兵生成寒雾
      if (hasTrait(e, "mistGen") && e.cardId === "GDI_06_snowlineRailCar") {
        const inf = getNeighbors(state.map, e.q, e.r)
          .map(nb => getEntityAt(state, nb.q, nb.r))
          .find(al => al && al.team === teamIdx && !al.isBuilding && al.unitClass === "infantry");
        if (inf) {
          const itl = getTile(state, inf.q, inf.r);
          if (itl && itl.fieldTurns === 0) itl.coldMistTurns = Math.max(itl.coldMistTurns, 1);
        }
      }

      // 莱茵行军蓄能：移动后未开火获得 +2 护盾
      if (hasTrait(e, "marchShield") && e.movedHexes > 0 && e.attacksLeft > 0) {
        grantGuard(state, e, 2);
      }

      // 莱茵外骨骼焊修：修相邻血量比例最低的机甲/建筑 2 HP + 1 盾
      if (hasTrait(e, "welder")) {
        const candidates = getNeighbors(state.map, e.q, e.r)
          .map(nb => getEntityAt(state, nb.q, nb.r))
          .filter(al => al && al.team === teamIdx && (al.unitClass === "vehicle" || al.isBuilding));
        if (candidates.length > 0) {
          candidates.sort((a, b) => (a.hp / a.maxHp) - (b.hp / b.maxHp));
          healEntity(state, candidates[0], 2);
          grantGuard(state, candidates[0], 1);
        }
      }

      // 腾龙净空力场：格内友军回合末回 1 HP
      if (!e.isBuilding && tl && tl.fieldTurns > 0) {
        healEntity(state, e, 1);
      }

      // 白狐激光前观装甲车：回合末自动为 3 格内最近未标记敌军挂上观测标记
      if (e.cardId === "GDI_EX5_whiteFoxCar") {
        const unmarked = state.entities.filter(en => en.hp > 0 && en.team !== teamIdx && !en.marked && !en.camo && hexDist(e, en) <= 3);
        if (unmarked.length > 0) {
          unmarked.sort((a, b) => hexDist(e, a) - hexDist(e, b));
          unmarked[0].marked = true;
          unmarked[0].markedBonus = 1;
          pushVfx(state, { type: "floatText", q: unmarked[0].q, r: unmarked[0].r, text: "🎯自动亮灯", color: "#e04875" });
        }
      }

      // 白鹫净罪者重装机兵：回合末周围 1 环敌军受 1 点热辐射真伤并引燃
      if (e.cardId === "BH_EX6_purifierMech") {
        for (const nb of getNeighbors(state.map, e.q, e.r)) {
          const en = getEntityAt(state, nb.q, nb.r);
          if (en && en.team !== teamIdx) {
            applyRawDamage(state, en, 1, e, true, "🔥热辐射");
            if (en.hp > 0) applyBurn(state, en, 1);
          }
        }
      }

      // 白鹫腕部剂量超频反噬：若带剂量且本回合未参与击杀/拆建筑且未镇静，扣减剂量阶数真伤！
      if ((e.doseStage || 0) > 0 && !t.permDoseImmunity && !e.gotKillThisTurn && !e.sedatedThisTurn) {
        const recoil = e.doseStage;
        pushLog(state, `💉 【剂量反噬】${e.name} 本回合未见血，承受 ${recoil} 点过载反噬真伤！`);
        applyRawDamage(state, e, recoil, null, true, "💉反噬");
      }
    }

    // 2. 若后手方结束回合（即一整轮结束），结算【通信控制】占点得分！
    const nextTeam = 1 - teamIdx;
    if (nextTeam === state.firstTeam && state.config.victoryMode === "control") {
      for (const cp of (state.map.controlPoints || [])) {
        const occ = getEntityAt(state, cp.q, cp.r);
        if (occ && !occ.isBuilding) {
          // 无敌方相邻争夺即可得分（或按站立占领得分）
          const contested = getNeighbors(state.map, cp.q, cp.r).some(nb => {
            const en = getEntityAt(state, nb.q, nb.r);
            return en && !en.isBuilding && en.team !== occ.team;
          });
          if (!contested) {
            state.teams[occ.team].score += 1;
            pushVfx(state, { type: "floatText", q: cp.q, r: cp.r, text: `+1分 [${cp.id}]`, color: "#fbbf24" });
            pushLog(state, `📡 ${state.teams[occ.team].spec.name} 控制通信站 ${cp.id}，获得 +1 战略积分（当前 ${state.teams[occ.team].score} 分）！`);
          }
        }
      }
      checkVictory(state);
      if (state.phase === "gameover") return;
    }

    startTurn(state, nextTeam, false);
  }

  // ==================== 建造、部署与移动合法格查询 ====================
  function isBuildableTile(tile) {
    return tile && tile.terrain !== "ridge" && !tile.controlId;
  }

  function getValidBuildHexes(state, teamIdx, mustBuildOn = "", allowNearUnits = false) {
    const out = [];
    const seen = new Set();
    const sources = state.entities.filter(e =>
      e.hp > 0 && e.team === teamIdx &&
      ((e.isBuilding && e.disabledTurns <= 0) || (allowNearUnits && !e.isBuilding))
    );

    for (const src of sources) {
      for (const nb of getNeighbors(state.map, src.q, src.r)) {
        const k = hexKey(nb.q, nb.r);
        if (seen.has(k)) continue;
        seen.add(k);
        const tl = getTile(state, nb.q, nb.r);
        if (!isBuildableTile(tl) || getEntityAt(state, nb.q, nb.r)) continue;
        if (mustBuildOn && tl.terrain !== mustBuildOn) continue;
        out.push({ q: nb.q, r: nb.r });
      }
    }
    return out;
  }

  function canDirectBuildRole(state, teamIdx, role) {
    const t = state.teams[teamIdx];
    const bDef = t.spec.hqBuildings[role];
    if (!bDef) return { ok: false, reason: "无此科技建筑" };
    if ((t.hqBuildCooldownTurns || 0) >= 2) return { ok: false, reason: "本回合已直建（下回合仍整体冷却1回合）" };
    if ((t.hqBuildCooldownTurns || 0) === 1) return { ok: false, reason: "总部直建整体冷却中（下回合恢复）" };
    if (t.mana < bDef.cost) return { ok: false, reason: `资金不足（需 ${bDef.cost} 费）` };
    if (role === "tech") {
      const hasT1 = hasActiveTechBuilding(state, teamIdx, "infantry") || hasActiveTechBuilding(state, teamIdx, "vehicle");
      if (!hasT1) return { ok: false, reason: "需先建造兵营/工坊或重工/车厂" };
    }
    const hexes = getValidBuildHexes(state, teamIdx, "", false);
    if (hexes.length === 0) return { ok: false, reason: "建筑周围无可用空地" };
    return { ok: true, hexes };
  }

  function getValidUnitDeployHexes(state, teamIdx, cardDef, isOverdrive = false) {
    const out = [];
    const seen = new Set();
    // 生产建筑旁空地
    const producers = state.entities.filter(e =>
      e.hp > 0 && e.team === teamIdx && e.isBuilding && e.disabledTurns <= 0 &&
      (cardDef.producer === "any" ? (e.bRole === "infantry" || e.bRole === "vehicle") : e.bRole === cardDef.producer)
    );

    for (const p of producers) {
      for (const nb of getNeighbors(state.map, p.q, p.r)) {
        const k = hexKey(nb.q, nb.r);
        if (seen.has(k)) continue;
        seen.add(k);
        const tl = getTile(state, nb.q, nb.r);
        if (!tl || tl.terrain === "ridge" || getEntityAt(state, nb.q, nb.r)) continue;
        out.push({ q: nb.q, r: nb.r, mode: "normal" });
      }
    }

    // 空降奇袭 / 焦土9费超限空投 / 奥莉维亚11费超限空投：可在己方单位或任意燃烧敌军 2 格内空降！
    const canDrop = (cardDef.simTraits || []).includes("airdrop") ||
      (isOverdrive && (cardDef.id === "BH_10_scorchedBreaker" || cardDef.id === "BH_11_oliviaSterling"));

    if (canDrop) {
      const anchors = state.entities.filter(e =>
        e.hp > 0 && (
          (e.team === teamIdx && !e.isBuilding) ||
          (e.team !== teamIdx && e.burnTurns > 0)
        )
      );
      for (const tl of Object.values(state.tiles)) {
        if (tl.terrain === "ridge" || getEntityAt(state, tl.q, tl.r)) continue;
        const k = hexKey(tl.q, tl.r);
        if (seen.has(k)) continue;
        if (anchors.some(a => hexDist(a, tl) <= 2)) {
          seen.add(k);
          out.push({ q: tl.q, r: tl.r, mode: "airdrop" });
        }
      }
    }
    return out;
  }

  function canPlayHandCard(state, teamIdx, cardInst, useOverdrive = false) {
    const t = state.teams[teamIdx];
    const def = cardInst.def;
    recalcPower(state, teamIdx);

    const cost = (useOverdrive && def.overdriveCost > 0) ? def.overdriveCost : def.cost;
    if (t.mana < cost) return { ok: false, reason: `资金不足（需 ${cost} 费）` };

    // 传说唯一下场检查
    if (def.rarity === "legendary") {
      if (t.exile.includes(def.id) || state.entities.some(e => e.hp > 0 && e.team === teamIdx && e.cardId === def.id)) {
        return { ok: false, reason: "传说唯一下场（本局已在场或已退场）" };
      }
    }

    if (def.kind === "awakening") {
      if (t.awakened) return { ok: false, reason: "指挥官已觉醒" };
      return { ok: true, targetMode: "none", cost };
    }

    if (def.kind === "building") {
      if (def.techTier === "T1" && def.powerDraw > 0 && !def.mustBuildOn) {
        // 防御塔需至少一座 T1 生产建筑
        const hasT1 = hasActiveTechBuilding(state, teamIdx, "infantry") || hasActiveTechBuilding(state, teamIdx, "vehicle");
        if (!hasT1) return { ok: false, reason: "需先建造兵营或重工" };
      }
      const allowUnitAdj = def.id === "GDI_EX2_railSwitch" || def.id === "ZOCOM_EX2_tuningPylon";
      const hexes = getValidBuildHexes(state, teamIdx, def.mustBuildOn, allowUnitAdj);
      if (hexes.length === 0) {
        return {
          ok: false,
          reason: def.mustBuildOn === "tiberium"
            ? "需建在己方建筑相邻的【矿石格】（请先用电站/兵营向矿脉延伸！）"
            : "周围没有可用建造格"
        };
      }
      return { ok: true, targetMode: "hex", validHexes: hexes, cost };
    }

    if (def.kind === "unit" || def.kind === "hero") {
      if (def.techTier === "T2") {
        if (t.lowPower) return { ok: false, reason: "当前处于低电力状态，T2 单位锁死" };
        if (!hasActiveTechBuilding(state, teamIdx, "tech")) return { ok: false, reason: "需建造 T2 科技建筑且保持供电" };
      }
      const hasProd = def.producer === "any"
        ? (hasActiveTechBuilding(state, teamIdx, "infantry") || hasActiveTechBuilding(state, teamIdx, "vehicle"))
        : hasActiveTechBuilding(state, teamIdx, def.producer);
      if (!hasProd) {
        return { ok: false, reason: def.producer === "vehicle" ? "需先点击大本营建造【重工/车厂】" : "需先点击大本营建造【兵营/工坊】" };
      }
      const hexes = getValidUnitDeployHexes(state, teamIdx, def, useOverdrive);
      if (hexes.length === 0) return { ok: false, reason: "生产建筑周围已被占满" };
      return { ok: true, targetMode: "hex", validHexes: hexes, cost };
    }

    // 战术奇谋目标选择类型判定
    const spSpec = getSpellTargetSpec(state, teamIdx, def);
    if (!spSpec.ok) return spSpec;
    return { ok: true, ...spSpec, cost };
  }

  // ==================== 建筑与单位实体生成 ====================
  function spawnHqBuilding(state, teamIdx, role, q, r) {
    const t = state.teams[teamIdx];
    const bDef = t.spec.hqBuildings[role];
    const ent = {
      uid: state.nextUid++,
      team: teamIdx,
      cardId: bDef.id,
      name: bDef.name,
      art: bDef.art,
      isBuilding: true,
      bRole: role, // hq | infantry | vehicle | tech
      unitClass: "building",
      mustBuildOn: "",
      q, r,
      hp: bDef.hp,
      maxHp: bDef.hp,
      atk: 0,
      arm: bDef.arm || 0,
      guard: role === "vehicle" && t.spec.key === "ST" ? 2 : 0, // 莱茵液压装配厂进场自带 +2 护盾！
      mov: 0,
      movLeft: 0,
      rng: 0,
      attacksLeft: 0,
      powerSupply: bDef.powerSupply || 0,
      powerDraw: bDef.powerDraw || 0,
      disabledTurns: 0,
      burnTurns: 0,
      burnTier: 0,
      marked: false,
      markedBonus: 0,
      insulated: false,
      simTraits: []
    };
    state.entities.push(ent);
    recalcPower(state, teamIdx);
    return ent;
  }

  function buildHqTech(state, teamIdx, role, q, r) {
    const check = canDirectBuildRole(state, teamIdx, role);
    if (!check.ok) return false;
    if (!check.hexes.some(h => h.q === q && h.r === r)) return false;

    const t = state.teams[teamIdx];
    const bDef = t.spec.hqBuildings[role];
    t.mana -= bDef.cost;
    t.hqBuildCooldownTurns = 2;
    const ent = spawnHqBuilding(state, teamIdx, role, q, r);
    pushVfx(state, { type: "ring", q, r, color: "#38bdf8" });
    pushLog(state, `🏗️ ${t.spec.name} 大本营直建【${ent.name}】（-${bDef.cost}费 · 下回合直建整体冷却1回合）`);
    return true;
  }

  function recycleBuilding(state, uid) {
    const ent = getEntityById(state, uid);
    if (!ent || !ent.isBuilding || ent.bRole === "hq" || ent.team !== state.activeTeam) return false;
    const t = state.teams[ent.team];
    ent.hp = 0;
    state.entities = state.entities.filter(x => x.hp > 0);
    t.mana += 1;

    // 腾龙变电站退场留净空力场
    if (ent.cardId === "ZOCOM_01_powerPlant") {
      setClearanceField(state, ent.q, ent.r, 2);
    }
    // 青岚冷链电站回收赋予周围友军跨回合光学迷彩
    if (ent.cardId === "NOD_01_powerPlant") {
      const ally = state.entities.find(a => a.hp > 0 && a.team === ent.team && !a.isBuilding && hexDist(a, ent) <= 2);
      if (ally) ally.camo = true;
    }

    recalcPower(state, ent.team);
    pushVfx(state, { type: "floatText", q: ent.q, r: ent.r, text: "+1费 回收", color: "#22c55e" });
    pushLog(state, `♻️ ${t.spec.name} 主动拆除回收【${ent.name}】，获得 +1 临时资金！`);
    return true;
  }

  // ==================== 寻路与移动系统（支持岩脊飞越、ZOC停步、绯樱全基建窄轨瞬移） ====================
  function getReachableHexes(state, entity) {
    const results = new Map(); // key -> { q, r, cost, viaRail, path }
    if (!entity || entity.isBuilding || entity.movLeft <= 0 || entity.disabledTurns > 0) return results;

    const t = state.teams[entity.team];
    const canFlyRidge = hasTrait(entity, "flyRidge");
    const ignoreElevCost = canFlyRidge || hasTrait(entity, "hover") || t.turnGlobalBuff.ignoreTerrain || entity.cardId === "NOD_05_jettyDivers";
    const hasRail = (hasTrait(entity, "railMove") || entity.tempRailMove) && !entity.gravityAnchored;

    const enemyZocs = state.entities.filter(e => e.hp > 0 && e.team !== entity.team && hasTrait(e, "zoc"));
    const isZocHex = (q, r) => !canFlyRidge && enemyZocs.some(z => hexDist(z, { q, r }) === 1);

    // 绯樱供电窄轨站点列表（含八咫移动装甲堡 GDI_EX7_yataFortress！）
    const railStations = hasRail
      ? state.entities.filter(b => b.hp > 0 && b.team === entity.team && b.disabledTurns <= 0 && !t.lowPower && (b.isBuilding || b.cardId === "GDI_EX7_yataFortress"))
      : [];
    const isNearRail = (q, r) => railStations.some(st => hexDist(st, { q, r }) === 1);

    // Dijkstra 搜索
    const queue = [{ q: entity.q, r: entity.r, cost: 0, viaRail: false }];
    const bestCost = new Map();
    bestCost.set(hexKey(entity.q, entity.r), 0);

    while (queue.length > 0) {
      queue.sort((a, b) => a.cost - b.cost);
      const cur = queue.shift();
      const curTile = getTile(state, cur.q, cur.r);

      // 普通相邻移动
      for (const nb of getNeighbors(state.map, cur.q, cur.r)) {
        const tl = getTile(state, nb.q, nb.r);
        if (!tl) continue;
        if (tl.terrain === "ridge" && !canFlyRidge) continue;

        const occ = getEntityAt(state, nb.q, nb.r);
        // 不能穿过敌军；可穿过友军但不能停在友军或岩脊上
        if (occ && occ.team !== entity.team) continue;

        let stepCost = 1;
        if (!ignoreElevCost && tl.elevation > (curTile?.elevation || 0)) {
          stepCost += (tl.elevation - (curTile?.elevation || 0));
        }
        // 神经残余敌军踏入净空力场 +1 消耗
        if (tl.fieldTurns > 0 && t.spec.residue !== "none" && t.spec.key !== "ZOCOM") {
          stepCost += 1;
        }
        // ZOC 强制停步消耗剩余全部移动力
        let nextCost = cur.cost + stepCost;
        if (nextCost > entity.movLeft) continue;
        if (isZocHex(nb.q, nb.r)) {
          nextCost = entity.movLeft;
        }

        const nk = hexKey(nb.q, nb.r);
        if (!bestCost.has(nk) || nextCost < bestCost.get(nk)) {
          bestCost.set(nk, nextCost);
          queue.push({ q: nb.q, r: nb.r, cost: nextCost, viaRail: cur.viaRail });
          if (!occ && tl.terrain !== "ridge") {
            results.set(nk, { q: nb.q, r: nb.r, cost: nextCost, viaRail: cur.viaRail });
          }
        }
      }

      // 绯樱【窄轨急行】：在任意供电建筑旁，耗 1 移直接瞬移至任意其他供电建筑旁空格！
      if (hasRail && cur.cost + 1 <= entity.movLeft && isNearRail(cur.q, cur.r)) {
        for (const st of railStations) {
          for (const exitHex of getNeighbors(state.map, st.q, st.r)) {
            const etl = getTile(state, exitHex.q, exitHex.r);
            if (!etl || etl.terrain === "ridge" || getEntityAt(state, exitHex.q, exitHex.r)) continue;
            const rCost = isZocHex(exitHex.q, exitHex.r) ? entity.movLeft : cur.cost + 1;
            const ek = hexKey(exitHex.q, exitHex.r);
            if (!bestCost.has(ek) || rCost < bestCost.get(ek)) {
              bestCost.set(ek, rCost);
              queue.push({ q: exitHex.q, r: exitHex.r, cost: rCost, viaRail: true });
              results.set(ek, { q: exitHex.q, r: exitHex.r, cost: rCost, viaRail: true });
            }
          }
        }
      }
    }

    return results;
  }

  function moveUnit(state, uid, destQ, destR) {
    const ent = getEntityById(state, uid);
    if (!ent || ent.team !== state.activeTeam) return false;

    // 战后漂移免费移动阶段支持
    if (ent.freeDriftLeft > 0) {
      if (hexDist(ent, { q: destQ, r: destR }) === 1) {
        const tl = getTile(state, destQ, destR);
        if (tl && tl.terrain !== "ridge" && !getEntityAt(state, destQ, destR)) {
          const oldQ = ent.q, oldR = ent.r;
          // 青岚海蜃气垫车漂移离开原格时自动投下海雾信标！
          if (ent.cardId === "NOD_07_mirageHover") {
            const oldTl = getTile(state, oldQ, oldR);
            if (oldTl) { oldTl.beaconOwner = ent.team; oldTl.beaconTurns = 2; }
          }
          ent.q = destQ; ent.r = destR;
          ent.freeDriftLeft -= 1;
          checkPostMoveTriggers(state, ent);
          pushLog(state, `💨 ${ent.name} 发动战后漂移机动至 (${destQ},${destR})`);
          return true;
        }
      }
      return false;
    }

    const reach = getReachableHexes(state, ent);
    const opt = reach.get(hexKey(destQ, destR));
    if (!opt) return false;

    const oldTile = getTile(state, ent.q, ent.r);
    const distMoved = hexDist(ent, { q: destQ, r: destR });

    // 从寒雾格出击的近战步兵当回合首次获 +1 MOV 补偿
    if (oldTile && oldTile.coldMistTurns > 0 && ent.unitClass === "infantry" && (ent.rng || 1) === 1 && !ent._mistBoosted) {
      ent._mistBoosted = true;
      ent.movLeft += 1;
    }

    ent.q = destQ;
    ent.r = destR;
    ent.movLeft = Math.max(0, ent.movLeft - opt.cost);
    ent.movedHexes += Math.max(1, distMoved);

    if (opt.viaRail) {
      pushVfx(state, { type: "beam", fromQ: ent.q, fromR: ent.r, toQ: destQ, toR: destR, color: "#38bdf8" });
      pushLog(state, `🚆 ${ent.name} 借北陆窄轨急行跨站机动至 (${destQ},${destR})`);
    }

    checkPostMoveTriggers(state, ent);
    return true;
  }

  function checkPostMoveTriggers(state, ent) {
    if (ent.hp <= 0) return;
    const tl = getTile(state, ent.q, ent.r);

    // 腾龙移动净空源（玄武谐振力场车）停步铺设净空力场
    if (hasTrait(ent, "cleanAura")) {
      setClearanceField(state, ent.q, ent.r, 2);
    }

    // 靠近敌军相邻格时，跨回合光学迷彩自动显形
    const adjEnemy = getNeighbors(state.map, ent.q, ent.r).some(nb => {
      const en = getEntityAt(state, nb.q, nb.r);
      return en && en.team !== ent.team && !en.isBuilding;
    });
    if (adjEnemy && ent.camo && ent.cardId !== "NOD_EX2_wiretapDrone") {
      ent.camo = false;
    }

    // 踩中敌方【冻土反装甲诡雷】！
    if (tl && tl.mineOwner !== -1 && tl.mineOwner !== ent.team && !hasTrait(ent, "flyRidge")) {
      tl.mineOwner = -1;
      ent.movLeft = 0;
      ent.marked = true;
      ent.markedBonus = 2;
      pushVfx(state, { type: "ring", q: ent.q, r: ent.r, color: "#f43f5e" });
      pushLog(state, `💥 ${ent.name} 踏入【冻土诡雷】！强制停步、承受 5 点真伤并被挂上观测标记！`);
      applyRawDamage(state, ent, 5, null, true, "💣诡雷");
      if (ent.hp <= 0) return;
    }

    // 绯樱【吹雪高平防空炮座】：对飞越岩脊停步在 4 格内的敌机自动拦截 4 伤！
    if (hasTrait(ent, "flyRidge")) {
      triggerEnemyAntiAir(state, ent);
      if (ent.hp <= 0) return;
    }

    // 白鹫【白塔拟态警戒塔】：踏入 3 格射程自动迎击 3 伤 + 引燃（每塔每回合 1 次）
    if (!hasTrait(ent, "flyRidge")) {
      const mimicTowers = state.entities.filter(b =>
        b.hp > 0 && b.team !== ent.team && b.cardId === "BH_03_mimicTower" &&
        b.disabledTurns <= 0 && !state.teams[b.team].lowPower && !b._overwatchUsed &&
        hexDist(b, ent) <= 3
      );
      for (const tw of mimicTowers) {
        tw._overwatchUsed = true;
        pushVfx(state, { type: "beam", fromQ: tw.q, fromR: tw.r, toQ: ent.q, toR: ent.r, color: "#f59e0b" });
        pushLog(state, `🔥 【白塔拟态警戒塔】自动迎击踏入射程的 ${ent.name}（3伤+引燃）！`);
        applyRawDamage(state, ent, 3, tw, false, "🔥迎击");
        if (ent.hp > 0) applyBurn(state, ent, 1);
        if (ent.hp <= 0) return;
      }
    }
  }

  function triggerEnemyAntiAir(state, targetUnit) {
    const aaGuns = state.entities.filter(b =>
      b.hp > 0 && b.team !== targetUnit.team && b.cardId === "GDI_03_fubukiAntiAir" &&
      b.disabledTurns <= 0 && !state.teams[b.team].lowPower && hexDist(b, targetUnit) <= 4
    );
    for (const aa of aaGuns) {
      pushVfx(state, { type: "beam", fromQ: aa.q, fromR: aa.r, toQ: targetUnit.q, toR: targetUnit.r, color: "#e04875" });
      pushLog(state, `🎆 【吹雪防空炮座】防空火力网拦截 ${targetUnit.name}，造成 4 点防空伤害！`);
      applyRawDamage(state, targetUnit, 4, aa, false, "🎆防空");
      if (targetUnit.hp <= 0) break;
    }
  }

  // ==================== 伤害计算、战斗预览与攻击结算 ====================
  function getAttackableTargets(state, attacker) {
    if (!attacker || attacker.attacksLeft <= 0 || attacker.disabledTurns > 0 || (attacker.atk || 0) <= 0) return [];
    if (attacker.isBuilding && state.teams[attacker.team].lowPower && attacker.bRole !== "hq") return [];

    const out = [];
    for (const en of state.entities) {
      if (en.hp <= 0 || en.team === attacker.team) continue;
      const dist = hexDist(attacker, en);
      // 跨回合真迷彩：距离 > 1 无法被选为普攻目标
      if (en.camo && dist > 1) continue;
      const maxRng = getUnitEffectiveRange(state, attacker, en);
      if (dist <= maxRng) out.push(en);
    }
    return out;
  }

  // 计算精确伤害与反击预览（供手机端点击敌军前清晰展示！）
  function previewCombat(state, attacker, defender) {
    const dist = hexDist(attacker, defender);
    const atkTeam = state.teams[attacker.team];
    const attTile = getTile(state, attacker.q, attacker.r);
    const defTile = getTile(state, defender.q, defender.r);

    let dmg = getUnitEffectiveAtk(state, attacker);
    const notes = [];

    const isThermal = hasTrait(attacker, "thermalCut") || atkTeam.turnGlobalBuff.thermalAll;
    const isRail = hasTrait(attacker, "railPierce");
    const ignoreCover = isThermal || isRail || hasTrait(attacker, "ignoreCover") || defender.marked || attacker.cardId === "NOD_10_prismCoastalGun";

    const useMicro4 = state.config.micro4Counter !== false;
    // 贴脸牵制即夹击（近战距离=1，且目标周围已有至少 1 名我方其他作战单位牵制 -> 免除反击并 +1 夹击伤！）
    const isFlanking = useMicro4 && dist === 1 && !defender.isBuilding && getNeighbors(state.map, defender.q, defender.r).some(nb => {
      const al = getEntityAt(state, nb.q, nb.r);
      return al && al.team === attacker.team && !al.isBuilding && al.uid !== attacker.uid;
    });
    if (isFlanking) {
      dmg += 1;
      notes.push("夹击包抄+1(免反击)");
    }

    // 高打低 +1
    if ((attTile?.elevation || 0) > (defTile?.elevation || 0) && dist <= 6) {
      dmg += 1; notes.push("高地+1");
    }

    // 观测标记增伤
    if (defender.marked) {
      const mb = defender.markedBonus || 1;
      dmg += mb; notes.push(`标记+${mb}`);
    }

    // 热能切裂真伤加成
    if (isThermal) {
      if (defender.isBuilding) {
        const sb = attacker.cardId === "GDI_08_kamiyaHina" ? 5 : 4;
        dmg += sb; notes.push(`热能破拆+${sb}`);
      } else if (defender.unitClass === "vehicle") {
        dmg += 2; notes.push("热能切甲+2");
      }
    }

    // 电磁超速穿甲加成
    if (isRail) {
      if (defender.isBuilding) {
        const rb = attacker.cardId === "ST_10_anvilRailgun" ? 3 : 2;
        dmg += rb; notes.push(`超速穿城+${rb}`);
      } else if (getUnitEffectiveArm(state, defender) >= 2) {
        dmg += 2; notes.push("穿重甲+2");
      }
    }

    // 克制与攻城词条
    if (hasTrait(attacker, "antiInf1") && !defender.isBuilding && defender.unitClass === "infantry") {
      dmg += 1; notes.push("反步+1");
    }
    if (hasTrait(attacker, "antiVeh2") && !defender.isBuilding && defender.unitClass === "vehicle") {
      dmg += 2; notes.push("反甲+2");
    }
    if (defender.isBuilding) {
      if (hasTrait(attacker, "siege5")) { dmg += 5; notes.push("巨钻+5"); }
      else if (hasTrait(attacker, "siege3")) {
        const bonus = attacker.cardId === "BH_10_scorchedBreaker" ? 4 : 3;
        dmg += bonus; notes.push(`攻城+${bonus}`);
      }
    }

    // 青岚【破隐背刺】&【高速破袭】&【断电漏电】&【孤立猎杀】
    const raidMult = atkTeam.turnGlobalBuff.doubleRaidCamo ? 2 : 1;
    if (attacker.camo) {
      const cb = (defender.isBuilding ? 4 : 2) * raidMult;
      dmg += cb; notes.push(`破隐+${cb}`);
    }
    if (hasTrait(attacker, "highSpeedRaid") && attacker.movedHexes >= 2) {
      const hb = (defender.isBuilding ? 3 : 2) * raidMult;
      dmg += hb; notes.push(`破袭+${hb}`);
    }
    if (attacker.cardId === "NOD_07_mirageHover") {
      const isolated = !getNeighbors(state.map, defender.q, defender.r).some(nb => {
        const al = getEntityAt(state, nb.q, nb.r);
        return al && al.team === defender.team;
      });
      if (isolated || (defender.isBuilding && defender.disabledTurns > 0)) {
        dmg += 2; notes.push("海蜃+2");
      }
    }
    if (defender.isBuilding && defender.disabledTurns > 0 && defender.leakingGrid) {
      dmg += 3; notes.push("漏电+3");
    }
    if (defender.isBuilding) {
      const nearJammer = state.entities.some(j => j.hp > 0 && j.team === attacker.team && j.cardId === "NOD_09_coldchainJammer" && hexDist(j, defender) <= 3);
      if (nearJammer) { dmg += 1; notes.push("干扰+1"); }
    }
    // 青岚海市高能棱镜中继车光环：信标 2 格内敌军受激光与攻击 +2 伤
    if (atkTeam.spec.key === "NOD" && state.entities.some(r => r.hp > 0 && r.team === attacker.team && r.cardId === "NOD_EX7_mirageRelay")) {
      const nearBeacon = Object.values(state.tiles).some(tl => tl.beaconOwner === attacker.team && tl.beaconTurns > 0 && hexDist(tl, defender) <= 2);
      if (nearBeacon) { dmg += 2; notes.push("海市增幅+2"); }
    }

    // 白鹫【余烬引爆】
    if (hasTrait(attacker, "emberPop") && defender.burnTurns > 0) {
      dmg += 2; notes.push("余烬+2");
    }

    // 减伤层结算（热能无视甲/盾/掩体；超速磁轨无视盾/掩体）
    if (!isThermal) {
      if (!ignoreCover && !defender.isBuilding && defTile?.terrain === "ruins") {
        dmg -= 1; notes.push("掩体-1");
      }
      if (dist >= 2 && defTile?.coldMistTurns > 0) {
        dmg -= 2; notes.push("寒雾-2");
      }
      const arm = getUnitEffectiveArm(state, defender);
      if (arm > 0) {
        dmg -= arm; notes.push(`护甲-${arm}`);
      }
      // v2.0 防死肉铁律：稳固落锚普攻减伤与常驻护甲合计不超过 2 点等效减免（2甲重坦落锚不再叠出等效3~4甲！）
      if (isAnchoredActive(defender, state) && arm <= 1) {
        dmg -= 1; notes.push("落锚-1");
      }
    }

    dmg = Math.max(1, dmg);

    // 腾龙【陶瓷偏转】：单次 >=4 伤减免 2 点
    if (!isThermal && defender.ceramicReady && dmg >= 4) {
      dmg = Math.max(1, dmg - 2);
      notes.push("白瓷偏转-2");
    }

    // 预估反击伤害（支持微缩四则反击：先攻致死免反 + 每回合1次警戒槽 + 贴脸夹击免反）
    let counterDmg = 0;
    const noRetaliation = (attacker.cardId === "NOD_10_prismCoastalGun" && dist > (attacker.rng || 3)) || isFlanking || (useMicro4 && defender.retaliationReady === false);
    const predictedHpAfter = defender.hp + (isThermal || isRail ? 0 : (defender.guard || 0)) - dmg;
    if (!noRetaliation && predictedHpAfter > 0 && defender.disabledTurns <= 0 && (defender.atk || 0) > 0) {
      const defRng = getUnitEffectiveRange(state, defender, attacker);
      const defOffPower = defender.isBuilding && defender.bRole !== "hq" && state.teams[defender.team].lowPower;
      if (!defOffPower && dist <= defRng) {
        let cd = getUnitEffectiveAtk(state, defender);
        if (defender.cardId === "GDI_07_guardTank" && isInFrontSynergy(state, defender)) cd += 1;
        const attArm = getUnitEffectiveArm(state, attacker);
        cd -= attArm;
        if (isAnchoredActive(attacker, state)) cd -= 2; // 稳固落锚受反击 -2，保底 1！
        counterDmg = Math.max(1, cd);
      }
    }

    return {
      damage: dmg,
      ignoreGuard: isThermal || isRail || attacker.cardId === "ST_06_badgerDriller",
      counterDamage: counterDmg,
      willKill: predictedHpAfter <= 0,
      notes
    };
  }

  function executeAttack(state, attackerUid, defenderUid) {
    const attacker = getEntityById(state, attackerUid);
    const defender = getEntityById(state, defenderUid);
    if (!attacker || !defender || attacker.team !== state.activeTeam) return false;

    const validTargets = getAttackableTargets(state, attacker);
    if (!validTargets.some(x => x.uid === defender.uid)) return false;

    const prev = previewCombat(state, attacker, defender);
    const dist = hexDist(attacker, defender);
    const atkTeam = state.teams[attacker.team];
    const wasSynergy = isInFrontSynergy(state, attacker);

    attacker.attacksLeft -= 1;
    // 常规攻击消耗剩余移动力，但解锁战后漂移
    attacker.movLeft = 0;
    if (attacker.camo && attacker.cardId !== "NOD_EX2_wiretapDrone") attacker.camo = false;

    // 射击光束特效
    const beamColor = atkTeam.spec.accent || "#38bdf8";
    pushVfx(state, { type: "beam", fromQ: attacker.q, fromR: attacker.r, toQ: defender.q, toR: defender.r, color: beamColor });

    // 消耗观测标记（北陆寒雾迫击炮排不消耗标记！）
    if (defender.marked && attacker.cardId !== "GDI_09_cryoMortar") {
      defender.marked = false;
      defender.markedBonus = 0;
    }

    // 陶瓷偏转触发消耗
    if (defender.ceramicReady && prev.damage >= 2 && prev.notes.includes("白瓷偏转-2")) {
      defender.ceramicReady = false;
    }

    // 绯樱八九式坦克 / 莱茵 ZOC 机甲替相邻友军分担远程伤害！
    let mainDmg = prev.damage;
    if (dist >= 2 && !defender.isBuilding && !prev.ignoreGuard) {
      const tankProtector = getNeighbors(state.map, defender.q, defender.r)
        .map(nb => getEntityAt(state, nb.q, nb.r))
        .find(al => al && al.team === defender.team && (
          (al.cardId === "GDI_07_guardTank" && defender.unitClass === "infantry") ||
          (hasTrait(al, "zoc") && al.hp > defender.hp)
        ));
      if (tankProtector) {
        const share = tankProtector.cardId === "GDI_07_guardTank" ? Math.min(2, mainDmg - 1) : Math.min(1, mainDmg - 1);
        if (share > 0) {
          mainDmg -= share;
          applyRawDamage(state, tankProtector, share, attacker, false, "🛡️援护");
        }
      }
    }

    // 青岚单位攻击断电建筑每回合首次窃取 +1 资金！
    if (atkTeam.spec.key === "NOD" && defender.isBuilding && defender.disabledTurns > 0 && !atkTeam.stealManaUsedThisTurn) {
      atkTeam.stealManaUsedThisTurn = true;
      atkTeam.mana += 1;
      pushVfx(state, { type: "floatText", q: attacker.q, r: attacker.r, text: "+1费 窃电!", color: "#3b82f6" });
      pushLog(state, `⚡ ${attacker.name} 轰击断电建筑窃取 +1 临时资金！`);
    }

    // 曲射/巨钻/重锤震碎废墟掩体
    const defTile = getTile(state, defender.q, defender.r);
    if (defTile && defTile.terrain === "ruins" && (hasTrait(attacker, "ignoreCover") || attacker.cardId === "ST_06_badgerDriller" || attacker.cardId === "ZOCOM_05_hammerBreach")) {
      defTile.terrain = "clear";
    }

    // 施加主目标伤害
    applyRawDamage(state, defender, mainDmg, attacker, prev.ignoreGuard, "");
    let multiHitEnemies = defender ? 1 : 0;

    // 维罗妮卡主动技扇形 3 格白磷喷射
    if (attacker.coneAttackNext) {
      attacker.coneAttackNext = false;
      for (const nb of getNeighbors(state.map, defender.q, defender.r)) {
        if (hexDist(attacker, nb) <= 2) {
          const splashEn = getEntityAt(state, nb.q, nb.r);
          if (splashEn && splashEn.team !== attacker.team) {
            applyRawDamage(state, splashEn, 4, attacker, false, "🔥扇形");
            if (splashEn.hp > 0) applyBurn(state, splashEn, 2);
          }
        }
      }
    }

    // 命中附加效果（目标存活或对落点生效）
    if (hasTrait(attacker, "spotMark") && defender.hp > 0) {
      defender.marked = true;
      defender.markedBonus = (attacker.cardId === "GDI_04_rifleman" && wasSynergy) ? 2 : 1;
    }
    if (attacker.cardId === "GDI_06_snowlineRailCar" || attacker.cardId === "ZOCOM_03_sonicArray") {
      // 反隐揭露周围 2 格光学迷彩
      state.entities.forEach(en => {
        if (en.hp > 0 && en.team !== attacker.team && en.camo && hexDist(defender, en) <= 2 && en.cardId !== "NOD_EX2_wiretapDrone") {
          en.camo = false;
        }
      });
    }
    if (attacker.cardId === "GDI_09_cryoMortar") {
      const frontAlly = getNeighbors(state.map, defender.q, defender.r)
        .map(nb => getEntityAt(state, nb.q, nb.r))
        .find(al => al && al.team === attacker.team && !al.isBuilding);
      if (frontAlly) {
        const ftl = getTile(state, frontAlly.q, frontAlly.r);
        if (ftl && ftl.fieldTurns === 0) ftl.coldMistTurns = Math.max(ftl.coldMistTurns, 1);
      }
    }
    if (attacker.cardId === "GDI_10_juggernaut" && prev.notes.some(n => n.startsWith("标记"))) {
      for (const nb of getNeighbors(state.map, defender.q, defender.r)) {
        const sp = getEntityAt(state, nb.q, nb.r);
        if (sp && sp.team !== attacker.team) {
          // 溅射不设 1 伤保底：Splash DMG = max(0, 3 - ARM)
          const spDmg = Math.max(0, 3 - getUnitEffectiveArm(state, sp));
          if (spDmg > 0) applyRawDamage(state, sp, spDmg, attacker, false, "💥溅射");
        }
      }
    }
    if (attacker.cardId === "NOD_03_laserTower" && defender.hp > 0 && defender.unitClass === "vehicle") {
      defender.slowNextTurn = 1;
    }
    if (attacker.cardId === "NOD_09_coldchainJammer" && defender.hp > 0) {
      defender.armorShred = (defender.armorShred || 0) + 1;
      defender.skillLockTurns = 1;
    }
    if (attacker.cardId === "NOD_EX4_cyberHacker" && defender.hp > 0) {
      defender.armorShred = (defender.armorShred || 0) + 1;
      pushVfx(state, { type: "floatText", q: defender.q, r: defender.r, text: "🛡️破甲-1", color: "#38bdf8" });
    }
    // 莱茵野猪撞角破阵机 / 白鹫火蜥蜴双联汽油车：近战顺劈（不享1伤保底 max(0, 2 - ARM)）
    if ((attacker.cardId === "ST_EX6_boarRammer" || attacker.cardId === "BH_EX5_salamanderFlame") && dist === 1) {
      for (const nb of getNeighbors(state.map, defender.q, defender.r)) {
        if (hexDist(attacker, nb) === 1) {
          const cleaveEn = getEntityAt(state, nb.q, nb.r);
          if (cleaveEn && cleaveEn.team !== attacker.team) {
            const cDmg = Math.max(0, 2 - getUnitEffectiveArm(state, cleaveEn));
            if (cDmg > 0) applyRawDamage(state, cleaveEn, cDmg, attacker, false, "⚔️顺劈");
            if (attacker.cardId === "BH_EX5_salamanderFlame" && cleaveEn.hp > 0) applyBurn(state, cleaveEn, 1);
          }
        }
      }
    }
    if (hasTrait(attacker, "empHit") && defender.hp > 0 && defender.isBuilding && defender.bRole !== "hq") {
      disableBuilding(state, defender, 2, attacker.team);
    }

    // 白鹫火焰施加
    if (hasTrait(attacker, "burn2")) {
      if (defender.hp > 0) applyBurn(state, defender, 2);
      if (attacker.cardId === "BH_07_firelineTank") {
        const adjEn = getNeighbors(state.map, defender.q, defender.r)
          .map(nb => getEntityAt(state, nb.q, nb.r))
          .find(x => x && x.team !== attacker.team);
        if (adjEn) applyBurn(state, adjEn, 1);
      }
    } else if (hasTrait(attacker, "burn1") && defender.hp > 0) {
      applyBurn(state, defender, 1);
    }

    // 腾龙【整轴声波贯穿】（无视空格间隔！）
    const sonicBase = attacker.cardId === "ZOCOM_11_huoZhenyue" ? 5
                    : attacker.cardId === "ZOCOM_10_jingzheGun" ? 4
                    : hasTrait(attacker, "sonic3") ? 3
                    : hasTrait(attacker, "sonic2") ? 2
                    : atkTeam.turnGlobalBuff.sonicAll || 0;
    if (sonicBase > 0) {
      const dir = getAxialDir(attacker, defender);
      if (dir) {
        let pierceDmg = sonicBase;
        const maxAxisSteps = getUnitEffectiveRange(state, attacker, defender) + 2;
        const nearLin = state.entities.some(al => al.hp > 0 && al.team === attacker.team && al.cardId === "ZOCOM_08_linTingxue" && hexDist(al, attacker) <= 2);
        if (nearLin) pierceDmg += 1;

        let passedField = (getTile(state, attacker.q, attacker.r)?.fieldTurns || 0) > 0;
        for (let step = 1; step <= maxAxisSteps; step++) {
          const cq = attacker.q + dir.q * step;
          const cr = attacker.r + dir.r * step;
          if (!inBounds(state.map, cq, cr)) break;
          const ctl = getTile(state, cq, cr);
          if (ctl?.fieldTurns > 0) passedField = true;
          if (attacker.cardId === "ZOCOM_10_jingzheGun" && ctl && ctl.terrain !== "ridge") {
            setClearanceField(state, cq, cr, 1);
          }
          if (attacker.cardId === "ZOCOM_03_sonicArray" && ctl) {
            ctl.mineOwner = -1;
            if (ctl.beaconOwner !== attacker.team) { ctl.beaconOwner = -1; ctl.beaconTurns = 0; }
          }
          const hitEnt = getEntityAt(state, cq, cr);
          // 谐振音叉中继桩环形折射！
          if (hitEnt && hitEnt.team === attacker.team && hitEnt.cardId === "ZOCOM_EX2_tuningPylon") {
            for (const pnb of getNeighbors(state.map, cq, cr)) {
              const pen = getEntityAt(state, pnb.q, pnb.r);
              if (pen && pen.team !== attacker.team) {
                applyRawDamage(state, pen, 3, attacker, true, "〰️折射");
                multiHitEnemies++;
              }
            }
          }
          if (hitEnt && hitEnt.team !== attacker.team && hitEnt.uid !== defender.uid) {
            applyRawDamage(state, hitEnt, pierceDmg + (passedField ? 1 : 0), attacker, true, "〰️贯穿");
            multiHitEnemies++;
          }
        }
      }
    }

    // 腾龙【玄武谐振力场车】横向拨敌入正轴
    if (attacker.cardId === "ZOCOM_07_xuanwuCarrier" && defender.hp > 0 && !defender.isBuilding) {
      const pullHex = getNeighbors(state.map, defender.q, defender.r).find(nb => {
        const tl = getTile(state, nb.q, nb.r);
        if (!tl || tl.terrain === "ridge" || getEntityAt(state, nb.q, nb.r)) return false;
        // 优先拨向能与其它腾龙声波单位共轴的格子
        return state.entities.some(al => al.hp > 0 && al.team === attacker.team && al.uid !== attacker.uid && getAxialDir(al, nb) !== null);
      });
      if (pullHex) {
        defender.q = pullHex.q; defender.r = pullHex.r;
        pushVfx(state, { type: "floatText", q: defender.q, r: defender.r, text: "🌀拨入正轴", color: "#38bdf8" });
      }
    }

    // 腾龙【震荡击退 & 碰撞双响】
    if (hasTrait(attacker, "knockback") && defender.hp > 0 && !defender.isBuilding) {
      const res = applyKnockback(state, attacker, defender);
      if (res.hitSecondEnemy) multiHitEnemies++;
    }

    // 沈惊澜被动：单次声波或碰撞伤及 >=2 个敌方目标，恢复 +1 资金！
    if (atkTeam.spec.key === "ZOCOM" && multiHitEnemies >= 2 && !atkTeam.passiveUsedThisTurn) {
      atkTeam.passiveUsedThisTurn = true;
      atkTeam.mana += 1;
      pushLog(state, `🎵 【梯队声波校准】单次行动声波共振命中 ${multiHitEnemies} 个目标，沈惊澜恢复 +1 资金！`);
    }

    // 反击结算（触发后消耗本轮 1 次警戒槽 ◆）
    if (defender.hp > 0 && prev.counterDamage > 0 && attacker.hp > 0) {
      if (state.config.micro4Counter !== false) {
        defender.retaliationReady = false;
      }
      pushVfx(state, { type: "beam", fromQ: defender.q, fromR: defender.r, toQ: attacker.q, toR: attacker.r, color: "#f87171" });
      applyRawDamage(state, attacker, prev.counterDamage, defender, false, "⚔️反击");
      // 赤星重装防化合成排：在净空力场内反击同样触发震荡击退！
      if (defender.cardId === "ZOCOM_09_redstarHazmat" && attacker.hp > 0 && (getTile(state, defender.q, defender.r)?.fieldTurns || 0) > 0) {
        applyKnockback(state, defender, attacker);
      }
    }

    // 战后漂移授予免费撤离步数
    if (attacker.hp > 0) {
      if (attacker.cardId === "NOD_08_narumiHotaru") {
        attacker.freeDriftLeft = 2;
        healEntity(state, attacker, 1);
      } else if (hasTrait(attacker, "drift1") || attacker.tempDrift > 0) {
        attacker.freeDriftLeft = 1;
      }
      // 白鹫死灰爆破手攻击燃烧目标后自爆
      if (attacker.cardId === "BH_EX2_cinderBreacher" && defender.burnTurns > 0) {
        for (const nb of getNeighbors(state.map, attacker.q, attacker.r)) {
          const en = getEntityAt(state, nb.q, nb.r);
          if (en && en.team !== attacker.team) applyRawDamage(state, en, 6, attacker, true, "💥白磷自爆");
        }
        attacker.hp = 0;
        cleanupDeadEntities(state);
      }
    }

    pushLog(state, `⚔️ ${attacker.name} 攻击 ${defender.name}（造成 ${mainDmg} 伤${prev.counterDamage > 0 && defender.hp > 0 ? `，受反击 ${prev.counterDamage} 伤` : ""}）`);
    checkVictory(state);
    return true;
  }

  // ==================== 底层受击、护盾、燃烧、击退与阵亡被动 ====================
  function grantGuard(state, ent, amount) {
    if (!ent || ent.hp <= 0 || amount <= 0) return;
    let bonus = amount;
    // 克拉拉光环：相邻机甲首次获盾额外 +1
    if (!ent.isBuilding && ent.unitClass === "vehicle" && !ent._klaraShielded) {
      const nearKlara = getNeighbors(state.map, ent.q, ent.r).some(nb => {
        const al = getEntityAt(state, nb.q, nb.r);
        return al && al.team === ent.team && al.cardId === "ST_08_klaraWeiss";
      });
      if (nearKlara) { bonus += 1; ent._klaraShielded = true; }
    }
    ent.guard = (ent.guard || 0) + bonus;
    pushVfx(state, { type: "floatText", q: ent.q, r: ent.r, text: `+${bonus}盾`, color: "#38bdf8" });
  }

  function healEntity(state, ent, amount) {
    if (!ent || ent.hp <= 0 || amount <= 0) return;
    if (ent.bRole === "hq" && state.teams[ent.team].hqUnhealable) return;
    const before = ent.hp;
    ent.hp = Math.min(ent.maxHp, ent.hp + amount);
    if (ent.hp > before) {
      pushVfx(state, { type: "floatText", q: ent.q, r: ent.r, text: `+${ent.hp - before}`, color: "#4ade80" });
    }
  }

  function applyBurn(state, ent, tier) {
    if (!ent || ent.hp <= 0 || ent.insulated) return;
    const tl = getTile(state, ent.q, ent.r);
    if (tl && tl.fieldTurns > 0) return; // 净空力场免疫燃烧
    if (tl) {
      tl.coldMistTurns = 0;
      if (tl.terrain === "ruins") tl.terrain = "clear";
    }
    if (ent.burnTurns > 0 && (tier >= 1 || ent.burnTier >= 1)) {
      // 二段叠火升阶为【白磷烈焰】并当场迸发 2 点升温直伤！
      const wasTier1 = ent.burnTier === 1;
      ent.burnTier = 2;
      ent.burnTurns = 2;
      if (wasTier1) {
        applyRawDamage(state, ent, 2, null, true, "☄️白磷升阶");
      }
    } else {
      ent.burnTier = tier;
      ent.burnTurns = 2;
    }
  }

  function setClearanceField(state, q, r, turns) {
    const tl = getTile(state, q, r);
    if (!tl || tl.terrain === "ridge") return;
    tl.fieldTurns = Math.max(tl.fieldTurns, turns);
    tl.coldMistTurns = 0; // 当场扑灭寒雾
    const occ = getEntityAt(state, q, r);
    if (occ) { occ.burnTurns = 0; occ.burnTier = 0; }
    // 揭露相邻潜行
    for (const nb of getNeighbors(state.map, q, r)) {
      const en = getEntityAt(state, nb.q, nb.r);
      if (en && en.camo && en.cardId !== "NOD_EX2_wiretapDrone") en.camo = false;
    }
  }

  function disableBuilding(state, bld, turns, sourceTeamIdx) {
    if (!bld || !bld.isBuilding || bld.bRole === "hq" || bld.insulated) return;
    const wasOnline = bld.disabledTurns <= 0;
    bld.disabledTurns = Math.max(bld.disabledTurns, turns);
    bld.leakingGrid = true;
    recalcPower(state, bld.team);
    recalcPower(state, 1 - bld.team);
    pushVfx(state, { type: "floatText", q: bld.q, r: bld.r, text: "🔌断电漏电!", color: "#60a5fa" });

    // 青岚潮见凪被动：首次使敌建筑断电，牌库 >5 抽 1 牌，否则回 1 费！
    if (sourceTeamIdx !== undefined) {
      const srcTeam = state.teams[sourceTeamIdx];
      if (srcTeam.spec.key === "NOD" && wasOnline && state.activeTeam === sourceTeamIdx && !srcTeam.passiveUsedThisTurn) {
        srcTeam.passiveUsedThisTurn = true;
        if (srcTeam.deck.length > 5 && srcTeam.hand.length < 10) {
          drawCards(state, sourceTeamIdx, 1);
          pushLog(state, `💻 【海堤冷链截流】瘫痪敌方建筑，潮见凪截获情报抽 1 张牌！`);
        } else {
          srcTeam.mana += 1;
          pushLog(state, `💻 【海堤冷链截流】牌库保护模式触发，改为恢复 +1 临时资金！`);
        }
      }
    }
  }

  function applyKnockback(state, source, target) {
    let dir = getAxialDir(source, target);
    if (!dir) {
      // 若不在正轴，取远离 source 的最佳邻格方向
      const nbs = getNeighbors(state.map, target.q, target.r);
      nbs.sort((a, b) => hexDist(source, b) - hexDist(source, a));
      if (nbs.length > 0) dir = { q: nbs[0].q - target.q, r: nbs[0].r - target.r };
    }
    if (!dir) return { hitSecondEnemy: false };

    const dq = target.q + dir.q, dr = target.r + dir.r;
    const crashBonus = state.teams[source.team]?.turnGlobalBuff.doubleKnock ? 4 : 2;

    if (!inBounds(state.map, dq, dr)) {
      applyRawDamage(state, target, crashBonus, source, true, "💥撞界");
      return { hitSecondEnemy: false };
    }
    const destTile = getTile(state, dq, dr);
    const blocker = getEntityAt(state, dq, dr);
    if (destTile.terrain === "ridge") {
      applyRawDamage(state, target, crashBonus, source, true, "💥撞山");
      return { hitSecondEnemy: false };
    }
    if (blocker) {
      applyRawDamage(state, target, crashBonus, source, true, "💥碰撞");
      if (blocker.team === target.team) {
        applyRawDamage(state, blocker, crashBonus, source, true, "💥双响!");
        return { hitSecondEnemy: true };
      }
      return { hitSecondEnemy: false };
    }

    target.q = dq;
    target.r = dr;
    pushVfx(state, { type: "floatText", q: dq, r: dr, text: "💨击退", color: "#fb923c" });
    return { hitSecondEnemy: false };
  }

  function applyRawDamage(state, target, dmg, attacker = null, ignoreGuard = false, tag = "") {
    if (!target || target.hp <= 0 || dmg <= 0) return;
    let rem = dmg;
    const wasAboveHalf = target.hp > target.maxHp * 0.5;
    const wasBurning = target.burnTurns > 0;

    if (!ignoreGuard && (target.guard || 0) > 0) {
      const absorbed = Math.min(target.guard, rem);
      target.guard -= absorbed;
      rem -= absorbed;
    }

    target.hp = Math.max(0, target.hp - rem);
    pushVfx(state, {
      type: "floatText",
      q: target.q,
      r: target.r,
      text: `-${dmg}${tag ? " " + tag : ""}`,
      color: ignoreGuard ? "#fbbf24" : "#f87171"
    });

    // 莱茵阿黛尔被动【铅封装甲冗余】：降至 <=50% 且存活，自动弹出 +2 护盾！
    const defTeam = state.teams[target.team];
    if (target.hp > 0 && wasAboveHalf && target.hp <= target.maxHp * 0.5 && defTeam.spec.key === "ST" && target.bRole !== "hq" && (target.unitClass === "vehicle" || target.isBuilding) && !defTeam.passiveUsedThisTurn) {
      defTeam.passiveUsedThisTurn = true;
      grantGuard(state, target, 2);
      if (state.activeTeam === target.team) defTeam.mana += 1;
      pushLog(state, `🛡️ 【铅封装甲冗余】${target.name} 半血触发应急铅封，自动弹出 +2 护盾！`);
    }

    if (target.hp <= 0) {
      handleEntityDeath(state, target, attacker, wasBurning);
    }
  }

  function handleEntityDeath(state, dead, killer, wasBurning) {
    pushVfx(state, { type: "ring", q: dead.q, r: dead.r, color: "#ef4444" });

    if (killer && !killer.isBuilding) {
      killer.gotKillThisTurn = true;
      const kTeam = state.teams[killer.team];

      // 神谷绯奈击杀刷新主动技冷却并回 2 HP
      if (killer.cardId === "GDI_08_kamiyaHina" && (dead.isBuilding || dead.unitClass === "vehicle" || dead.marked)) {
        killer.activeCdLeft = 0;
        healEntity(state, killer, 2);
        pushLog(state, `🌸 神谷绯奈斩杀目标，刷新【炽樱折返斩】并恢复 2 HP！`);
      }

      // 绯樱【北岸破袭回馈】：摧毁敌建筑或带标记载具/英雄回 +1 费
      if (kTeam.spec.key === "GDI" && state.activeTeam === killer.team && !kTeam.passiveUsedThisTurn) {
        if ((dead.isBuilding && dead.bRole !== "hq") || (dead.marked && (dead.unitClass === "vehicle" || dead.isHero))) {
          kTeam.passiveUsedThisTurn = true;
          kTeam.mana += 1;
          pushLog(state, `🌸 【北岸破袭回馈】风间凛奖励 +1 点当前资金！`);
        }
      }

      // 青岚摧毁非总部建筑触发被动
      if (kTeam.spec.key === "NOD" && dead.isBuilding && dead.bRole !== "hq" && state.activeTeam === killer.team && !kTeam.passiveUsedThisTurn) {
        kTeam.passiveUsedThisTurn = true;
        if (kTeam.deck.length > 5 && kTeam.hand.length < 10) drawCards(state, killer.team, 1);
        else kTeam.mana += 1;
      }

      // 赤樱总攻令首次击杀刷新攻击与 1 移
      if (kTeam.turnGlobalBuff.killRefresh && !killer._ultRefreshed) {
        killer._ultRefreshed = true;
        killer.attacksLeft += 1;
        killer.movLeft += 1;
        pushVfx(state, { type: "floatText", q: killer.q, r: killer.r, text: "🔥连斩再动!", color: "#e04875" });
      }

      // 白鹫【余烬引爆】：击杀燃烧目标炸相邻敌军 2 伤并传火（渡鸦额外回 3 血）
      if (hasTrait(killer, "emberPop") && wasBurning) {
        if (killer.cardId === "BH_09_ravenTiltrotor") healEntity(state, killer, 3);
        for (const nb of getNeighbors(state.map, dead.q, dead.r)) {
          const sp = getEntityAt(state, nb.q, nb.r);
          if (sp && sp.team === dead.team) {
            applyRawDamage(state, sp, 2, killer, true, "💥余烬");
            if (sp.hp > 0) applyBurn(state, sp, 1);
          }
        }
      }
    }

    // 白鹫伊芙琳被动【焦土嗜血回馈】：燃烧敌军死亡 -> 奶友军 2HP + 免剂量反噬 + 回 1 费！
    const enemyTeamIdx = 1 - dead.team;
    const enemyTeam = state.teams[enemyTeamIdx];
    if ((wasBurning || dead.burnTurns > 0) && enemyTeam.spec.key === "BH") {
      const allies = state.entities.filter(a => a.hp > 0 && a.team === enemyTeamIdx && !a.isBuilding);
      if (allies.length > 0) {
        allies.sort((a, b) => ((b.doseStage || 0) - (a.doseStage || 0)) || ((a.hp / a.maxHp) - (b.hp / b.maxHp)));
        healEntity(state, allies[0], 2);
        allies[0].sedatedThisTurn = true;
      }
      if (state.activeTeam === enemyTeamIdx && !enemyTeam.passiveUsedThisTurn) {
        enemyTeam.passiveUsedThisTurn = true;
        enemyTeam.mana += 1;
        pushLog(state, `🦅 【焦土嗜血回馈】燃烧目标覆灭，白鹫恢复 +1 资金并镇静狂战士！`);
      }
    }

    // 亡语结算：腾龙电站留净空、九二式钻车留寒雾、白鹫燃气电站引燃近战者、地狱犬油罐殉爆、青岚全息幻影反瘫痪
    if (dead.cardId === "ZOCOM_01_powerPlant") {
      setClearanceField(state, dead.q, dead.r, 2);
    }
    if (dead.cardId === "GDI_EX6_magmaDriller") {
      const tl = getTile(state, dead.q, dead.r);
      if (tl && tl.fieldTurns === 0) tl.coldMistTurns = 2;
    }
    if (dead.cardId === "BH_01_powerPlant" && killer && hexDist(killer, dead) <= 1) {
      applyBurn(state, killer, 1);
    }
    if (hasTrait(dead, "oilDeath")) {
      pushLog(state, `🛢️ 【地狱犬油料突击车】阵亡油罐殉爆，引燃周围一圈敌军！`);
      for (const nb of getNeighbors(state.map, dead.q, dead.r)) {
        const en = getEntityAt(state, nb.q, nb.r);
        if (en && en.team !== dead.team) {
          applyRawDamage(state, en, 2, dead, true, "🛢️殉爆");
          if (en.hp > 0) applyBurn(state, en, 1);
        }
      }
    }
    if (dead.cardId === "NOD_DECOY_TOKEN") {
      if (killer && !killer.isBuilding) {
        if ((dead.maxHp || 1) >= 4) applyRawDamage(state, killer, 2, dead, true, "⚡幻影电弧");
        if (killer.hp > 0) killer.disabledTurns = 1;
      }
      const tl = getTile(state, dead.q, dead.r);
      if (tl) { tl.beaconOwner = dead.team; tl.beaconTurns = 2; }
    }

    cleanupDeadEntities(state);
    recalcPower(state, 0);
    recalcPower(state, 1);
    checkVictory(state);
  }

  function cleanupDeadEntities(state) {
    state.entities = state.entities.filter(e => e.hp > 0);
  }

  // ==================== 出牌结算（建筑、单位、超限、奇谋与觉醒） ====================
  function getSpellTargetSpec(state, teamIdx, def) {
    const id = def.id;
    if (id === "DERIVED_SUPPLY_COIN" || id === "GDI_15_crimsonOffensive" || id === "ST_15_ironFront" || id === "ZOCOM_15_redEncirclement" || id === "NOD_15_shoreBarrage" || id === "NOD_EX8_blackMarketSiphon" || id === "BH_EX8_combatSedative") {
      return { ok: true, targetMode: "none" };
    }
    if (def.simSpell) {
      const tpl = def.simSpell.template;
      if (tpl === "buff_all") return { ok: true, targetMode: "none" };
      if (tpl === "buff_ally") return { ok: true, targetMode: "ally", validHexes: state.entities.filter(e => e.hp > 0 && e.team === teamIdx && !e.isBuilding).map(e => ({ q: e.q, r: e.r })) };
      if (tpl === "tile_field") return { ok: true, targetMode: "hex", validHexes: Object.values(state.tiles).filter(tl => tl.terrain !== "ridge").map(tl => ({ q: tl.q, r: tl.r })) };
      const enemies = state.entities.filter(e => e.hp > 0 && e.team !== teamIdx && !e.insulated).map(e => ({ q: e.q, r: e.r }));
      return enemies.length ? { ok: true, targetMode: "enemy", validHexes: enemies } : { ok: false, reason: "场上无有效敌方目标" };
    }

    // 内置奇谋目标集
    if (id === "GDI_12_smokeVolley" || id === "ZOCOM_12_cleanBeacon" || id === "BH_13_fireCorridor" || id === "BH_15_fleetCarpet" || id === "BH_EX3_flareDrop" || id === "GDI_EX3_avalancheBarrage" || id === "ZOCOM_EX3_faultDetonation" || id === "NOD_EX3_holoDecoy") {
      if (id === "GDI_EX3_avalancheBarrage") return { ok: true, targetMode: "none" };
      const hexes = Object.values(state.tiles).filter(tl => tl.terrain !== "ridge").map(tl => ({ q: tl.q, r: tl.r }));
      return { ok: true, targetMode: "hex", validHexes: hexes };
    }
    if (id === "GDI_13_frostMinefield") {
      const hexes = Object.values(state.tiles).filter(tl =>
        tl.terrain !== "ridge" && !getEntityAt(state, tl.q, tl.r) &&
        state.entities.some(al => al.hp > 0 && al.team === teamIdx && hexDist(al, tl) <= 4)
      ).map(tl => ({ q: tl.q, r: tl.r }));
      return hexes.length ? { ok: true, targetMode: "hex", validHexes: hexes } : { ok: false, reason: "4格内无可用布雷空地" };
    }
    if (id === "GDI_14_whiteTowerOverload" || id === "ZOCOM_14_chainPulse" || id === "NOD_14_gridBlackout") {
      const enemies = state.entities.filter(en =>
        en.hp > 0 && en.team !== teamIdx && !en.insulated &&
        (id !== "NOD_14_gridBlackout" || (en.isBuilding && en.bRole !== "hq")) &&
        (state.entities.some(al => al.hp > 0 && al.team === teamIdx && hexDist(al, en) <= 4) ||
         Object.values(state.tiles).some(tl => tl.beaconOwner === teamIdx && tl.beaconTurns > 0 && hexDist(tl, en) <= 4))
      ).map(en => ({ q: en.q, r: en.r }));
      return enemies.length ? { ok: true, targetMode: "enemy", validHexes: enemies } : { ok: false, reason: "视野 4 格内没有合法敌方目标" };
    }
    // 友军指向型奇谋
    const allyIds = ["GDI_EX8_militaryTrain", "ST_12_armorPlate", "ST_13_faradayScreen", "ST_14_railVolley", "ST_EX3_hydraulicRam", "ST_EX8_reactorVent", "ZOCOM_13_sweepWave", "ZOCOM_EX8_porcelainMatrix", "NOD_12_mistBeacon", "NOD_13_surgeDrive", "BH_12_supplyPod", "BH_14_doseFour"];
    if (allyIds.includes(id)) {
      const allies = state.entities.filter(al =>
        al.hp > 0 && al.team === teamIdx &&
        (id === "ST_EX8_reactorVent" ? al.isBuilding : (id === "GDI_EX8_militaryTrain" || id === "ST_12_armorPlate" || id === "ST_13_faradayScreen" || id === "BH_12_supplyPod" ? true : !al.isBuilding))
      ).map(al => ({ q: al.q, r: al.r }));
      return allies.length ? { ok: true, targetMode: "ally", validHexes: allies } : { ok: false, reason: "场上没有可选的己方目标" };
    }
    return { ok: true, targetMode: "none" };
  }

  function playHandCard(state, instId, targetQ = null, targetR = null, useOverdrive = false) {
    const teamIdx = state.activeTeam;
    const t = state.teams[teamIdx];
    const handIdx = t.hand.findIndex(c => c.instId === instId);
    if (handIdx < 0) return false;
    const cardInst = t.hand[handIdx];
    const def = cardInst.def;

    const check = canPlayHandCard(state, teamIdx, cardInst, useOverdrive);
    if (!check.ok) return false;
    if (check.targetMode !== "none") {
      if (targetQ === null || targetR === null) return false;
      if (check.validHexes && !check.validHexes.some(h => h.q === targetQ && h.r === targetR)) return false;
    }

    // 扣费并移出手牌
    t.mana -= check.cost;
    t.hand.splice(handIdx, 1);
    if (def.rarity === "legendary" || def.kind === "awakening") {
      t.exile.push(def.id);
    } else if (def.id !== "DERIVED_SUPPLY_COIN") {
      t.graveyard.push(cardInst);
    }

    const isOd = useOverdrive && def.overdriveCost > 0 && check.cost === def.overdriveCost;

    // 1. 指挥官觉醒卡
    if (def.kind === "awakening") {
      t.awakened = true;
      const isV2Awaken = String(def.effect || "").includes("+8");
      const hq = state.entities.find(e => e.hp > 0 && e.team === teamIdx && e.bRole === "hq");
      if (hq) {
        const hpBonus = (isV2Awaken || t.spec.key === "ST") ? 8 : 6;
        hq.maxHp += hpBonus;
        hq.hp += hpBonus;
        hq.atk = isV2Awaken ? 5 : (def.atk || 4);
        hq.rng = (t.spec.key === "ST" || t.spec.key === "NOD") ? 4 : (def.rng || 3);
        hq.attacksLeft = 1;
        if (t.spec.key === "GDI") hq.simTraits.push("spotMark");
        if (t.spec.key === "ST") hq.simTraits.push("railPierce");
        if (t.spec.key === "ZOCOM") hq.simTraits.push("sonic2");
        if (t.spec.key === "BH") hq.simTraits.push("burn2");
        pushVfx(state, { type: "ring", q: hq.q, r: hq.r, color: "#fbbf24" });
      }
      if (isV2Awaken) {
        if (t.spec.key === "GDI") {
          state.entities.filter(e => e.hp > 0 && e.team === teamIdx && !e.isBuilding).forEach(e => {
            e.permAtkBonus = (e.permAtkBonus || 0) + 1;
            grantGuard(state, e, 1);
          });
        } else if (t.spec.key === "ST") {
          state.entities.filter(e => e.hp > 0 && e.team === teamIdx).forEach(e => grantGuard(state, e, 3));
        } else if (t.spec.key === "ZOCOM") {
          state.entities.filter(e => e.hp > 0 && e.team === teamIdx && !e.isBuilding).forEach(e => setClearanceField(state, e.q, e.r, 2));
        } else if (t.spec.key === "NOD") {
          const enemyHq = state.entities.find(e => e.hp > 0 && e.team !== teamIdx && e.bRole === "hq");
          const candTiles = Object.values(state.tiles).filter(tl => tl.terrain !== "ridge" && tl.beaconOwner !== teamIdx);
          if (enemyHq) candTiles.sort((a, b) => Math.abs(hexDist(a, enemyHq) - 3) - Math.abs(hexDist(b, enemyHq) - 3));
          candTiles.slice(0, 3).forEach(tl => { tl.beaconOwner = teamIdx; tl.beaconTurns = 3; });
        } else if (t.spec.key === "BH") {
          t.permDoseImmunity = true;
          state.entities.filter(e => e.hp > 0 && e.team === teamIdx && !e.isBuilding).forEach(e => {
            e.doseStage = Math.min(3, Math.max(1, (e.doseStage || 0) + 1));
          });
        }
      }
      if (isOd) {
        if (t.spec.key === "GDI") {
          t.turnGlobalBuff.atk += 2; t.turnGlobalBuff.mov += 1;
          state.entities.filter(e => e.hp > 0 && e.team === teamIdx).forEach(e => {
            if (e.isBuilding) healEntity(state, e, 4);
            else e.movLeft += 1;
          });
        } else if (t.spec.key === "ST" && hq) {
          const nb = getNeighbors(state.map, hq.q, hq.r).find(n => !getEntityAt(state, n.q, n.r) && getTile(state, n.q, n.r)?.terrain !== "ridge");
          const houndDef = t.spec.cards.find(x => x.id === "ST_05_houndWalker");
          if (nb && houndDef) {
            const u = spawnCardEntity(state, teamIdx, houndDef, nb.q, nb.r, false);
            u.movLeft = u.mov; u.attacksLeft = 1; grantGuard(state, u, 2);
          }
        } else if (t.spec.key === "ZOCOM") {
          state.entities.filter(e => e.hp > 0 && e.team === teamIdx && !e.isBuilding).forEach(e => { healEntity(state, e, 3); e.ceramicReady = true; });
          Object.values(state.tiles).forEach(tl => { if (tl.fieldTurns > 0) tl.fieldTurns += 1; });
        } else if (t.spec.key === "NOD") {
          t.turnGlobalBuff.doubleRaidCamo = true;
          state.entities.filter(e => e.hp > 0 && e.team === teamIdx && !e.isBuilding).forEach(e => { e.movLeft += 2; });
        } else if (t.spec.key === "BH" && hq) {
          const flameDef = t.spec.cards.find(x => x.id === "BH_04_skylineFlame");
          if (flameDef) {
            let dropped = 0;
            for (const nb of getNeighbors(state.map, hq.q, hq.r)) {
              if (dropped >= 2) break;
              if (!getEntityAt(state, nb.q, nb.r) && getTile(state, nb.q, nb.r)?.terrain !== "ridge") {
                spawnCardEntity(state, teamIdx, flameDef, nb.q, nb.r, false);
                dropped++;
              }
            }
          }
        }
      }
      pushLog(state, `🌟 指挥官觉醒！【${def.name}】降临战场${isOd ? "（🔥超限触发！）" : ""}！`);
      return true;
    }

    // 2. 建筑与单位部署
    if (def.kind === "building" || def.kind === "unit" || def.kind === "hero") {
      const hexMeta = check.validHexes.find(h => h.q === targetQ && h.r === targetR);
      const ent = spawnCardEntity(state, teamIdx, def, targetQ, targetR, isOd, hexMeta?.mode === "airdrop");
      pushLog(state, `${def.kind === "building" ? "🏗️" : "🛡️"} ${t.spec.name} 部署【${def.name}】${isOd ? "（🔥超限！）" : ""} 于 (${targetQ},${targetR})`);
      return !!ent;
    }

    // 3. 奇谋结算
    resolveSpellCard(state, teamIdx, def, targetQ, targetR, isOd);
    return true;
  }

  function spawnCardEntity(state, teamIdx, def, q, r, isOverdrive = false, viaAirdrop = false) {
    const t = state.teams[teamIdx];
    const isBld = def.kind === "building";
    // 克拉拉在场相邻机甲扩容 +2 HP
    let bonusMaxHp = 0;
    if (!isBld && def.unitClass === "vehicle") {
      const adjKlara = getNeighbors(state.map, q, r).some(nb => {
        const al = getEntityAt(state, nb.q, nb.r);
        return al && al.team === teamIdx && al.cardId === "ST_08_klaraWeiss";
      });
      if (adjKlara) bonusMaxHp = 2;
    }

    const ent = {
      uid: state.nextUid++,
      team: teamIdx,
      cardId: def.id,
      name: def.name,
      art: def.art,
      isBuilding: isBld,
      isHero: def.kind === "hero",
      bRole: isBld ? "card_bld" : "",
      unitClass: def.unitClass,
      mustBuildOn: def.mustBuildOn || "",
      q, r,
      hp: (def.hp || 8) + bonusMaxHp,
      maxHp: (def.hp || 8) + bonusMaxHp,
      atk: def.atk || 0,
      arm: def.arm || 0,
      guard: 0,
      mov: def.mov || 0,
      movLeft: 0,
      rng: def.rng || 0,
      attacksLeft: 0,
      powerSupply: def.powerSupply || 0,
      powerDraw: def.powerDraw || 0,
      disabledTurns: 0,
      burnTurns: 0,
      burnTier: 0,
      marked: false,
      markedBonus: 0,
      camo: (def.simTraits || []).includes("camo"),
      ceramicReady: (def.simTraits || []).includes("ceramic"),
      retaliationReady: (def.atk || 0) > 0,
      doseStage: def.id === "BH_EX2_cinderBreacher" ? 2 : ((def.simTraits || []).includes("startDose1") ? 1 : 0),
      movedHexes: 0,
      freeDriftLeft: 0,
      activeSkill: def.activeSkill ? { ...def.activeSkill } : null,
      activeCdLeft: 0,
      effectText: def.effect || "",
      simTraits: [...(def.simTraits || [])]
    };

    // 迅捷出击 / 空降落地步数 / 闻火突进
    if (!isBld) {
      if (hasTrait(ent, "blitz")) { ent.movLeft = ent.mov; ent.attacksLeft = ent.atk > 0 ? 1 : 0; }
      else if (hasTrait(ent, "rapid2")) ent.movLeft = 2;
      else if (hasTrait(ent, "rapid1") || ent.cardId === "BH_05_beaconParas") ent.movLeft = 1;
      else if (ent.cardId === "BH_04_skylineFlame" && state.entities.some(en => en.hp > 0 && en.team !== teamIdx && en.burnTurns > 0)) {
        ent.movLeft = 1;
      }
    }

    state.entities.push(ent);
    pushVfx(state, { type: "ring", q, r, color: t.spec.accent });

    // 进场特效（护盾、焊修、力场、破冰冲锋、瘫痪电网、超限大招）
    if (ent.cardId === "ST_01_powerPlant") grantGuard(state, ent, 1);
    if (hasTrait(ent, "enterShield2")) grantGuard(state, ent, 2);
    if (ent.cardId === "ST_06_badgerDriller" || ent.cardId === "ST_EX7_atlasTripod") grantGuard(state, ent, 3);
    if (ent.cardId === "GDI_07_guardTank" && ent.arm <= 1 && isInFrontSynergy(state, ent)) grantGuard(state, ent, 2);
    if (ent.cardId === "ST_EX4_welderSwarm") {
      const adjAlly = getNeighbors(state.map, q, r).map(nb => getEntityAt(state, nb.q, nb.r)).find(al => al && al.team === teamIdx && al.uid !== ent.uid);
      if (adjAlly) grantGuard(state, adjAlly, 2);
    }
    if (ent.cardId === "ZOCOM_EX4_sonarRaider") {
      for (const nb of getNeighbors(state.map, q, r)) {
        const tl = getTile(state, nb.q, nb.r);
        if (tl && tl.mineOwner !== -1 && tl.mineOwner !== teamIdx) tl.mineOwner = -1;
        const en = getEntityAt(state, nb.q, nb.r);
        if (en && en.team !== teamIdx && en.camo && en.cardId !== "NOD_EX2_wiretapDrone") en.camo = false;
      }
    }
    if (ent.cardId === "NOD_EX7_mirageRelay") {
      const tl0 = getTile(state, q, r);
      if (tl0) { tl0.beaconOwner = teamIdx; tl0.beaconTurns = 3; }
      const nb = getNeighbors(state.map, q, r).find(n => getTile(state, n.q, n.r)?.terrain !== "ridge");
      if (nb) { const btl = getTile(state, nb.q, nb.r); btl.beaconOwner = teamIdx; btl.beaconTurns = 3; }
    }
    if (ent.cardId === "ST_09_bulwarkWalker") {
      grantGuard(state, ent, 4);
      ent.insulated = true;
      for (const nb of getNeighbors(state.map, q, r)) {
        const al = getEntityAt(state, nb.q, nb.r);
        if (al && al.team === teamIdx) al.insulated = true;
      }
    }
    if (hasTrait(ent, "welder")) {
      const wounded = getNeighbors(state.map, q, r).map(nb => getEntityAt(state, nb.q, nb.r)).filter(al => al && al.team === teamIdx && al.uid !== ent.uid);
      if (wounded.length) { healEntity(state, wounded[0], 2); grantGuard(state, wounded[0], 1); }
    }
    if (hasTrait(ent, "cleanAura") || ent.cardId === "ZOCOM_EX2_tuningPylon") {
      setClearanceField(state, q, r, 2);
    }
    if (ent.cardId === "ZOCOM_09_redstarHazmat") {
      setClearanceField(state, q, r, 2);
      getNeighbors(state.map, q, r).slice(0, 2).forEach(nb => setClearanceField(state, nb.q, nb.r, 2));
    }

    // ★ 冰室茜：进场向前直线破冰冲锋最多 2 格 + 铺寒雾 + 超限送步枪班！
    if (ent.cardId === "GDI_11_himuroAkane") {
      const enemyHq = state.entities.find(e => e.hp > 0 && e.team !== teamIdx && e.bRole === "hq");
      let bestDir = HEX_DIRS[0];
      if (enemyHq) {
        let minD = 999;
        for (const d of HEX_DIRS) {
          const nq = q + d.q, nr = r + d.r;
          if (inBounds(state.map, nq, nr)) {
            const dist = hexDist({ q: nq, r: nr }, enemyHq);
            if (dist < minD) { minD = dist; bestDir = d; }
          }
        }
      }
      const tailQ = ent.q, tailR = ent.r;
      for (let s = 1; s <= 2; s++) {
        const nq = ent.q + bestDir.q, nr = ent.r + bestDir.r;
        const ntl = getTile(state, nq, nr);
        if (!ntl || ntl.terrain === "ridge" || getEntityAt(state, nq, nr)) break;
        if (ntl.fieldTurns === 0) ntl.coldMistTurns = 2;
        ent.q = nq; ent.r = nr;
      }
      for (const nb of getNeighbors(state.map, ent.q, ent.r)) {
        const en = getEntityAt(state, nb.q, nb.r);
        if (en && en.team !== teamIdx) {
          applyRawDamage(state, en, 5, ent, true, "❄️破冰冲撞");
          if (en.hp > 0 && !en.isBuilding) applyKnockback(state, ent, en);
        }
      }
      if (isOverdrive && !getEntityAt(state, tailQ, tailR)) {
        const rifleDef = t.spec.cards.find(x => x.id === "GDI_04_rifleman");
        if (rifleDef) {
          const rf = spawnCardEntity(state, teamIdx, rifleDef, tailQ, tailR, false);
          rf.movLeft = rf.mov; rf.attacksLeft = 1;
        }
      }
    }

    // ★ 希尔德超限：+5盾 + 免费轰 6 伤磁轨炮
    if (ent.cardId === "ST_11_hildeKrupp" && isOverdrive) {
      grantGuard(state, ent, 5);
      const targets = state.entities.filter(en => en.hp > 0 && en.team !== teamIdx && hexDist(ent, en) <= 4);
      if (targets.length) {
        targets.sort((a, b) => b.hp - a.hp);
        pushVfx(state, { type: "beam", fromQ: ent.q, fromR: ent.r, toQ: targets[0].q, toR: targets[0].r, color: "#e2a43b" });
        applyRawDamage(state, targets[0], 6, ent, true, "⚡超限磁轨");
      }
    }

    // ★ 霍镇岳超限：2 格震波 3 伤击退 + 1 环铺满净空力场
    if (ent.cardId === "ZOCOM_11_huoZhenyue" && isOverdrive) {
      getNeighbors(state.map, q, r).forEach(nb => setClearanceField(state, nb.q, nb.r, 2));
      state.entities.filter(en => en.hp > 0 && en.team !== teamIdx && hexDist(ent, en) <= 2).forEach(en => {
        applyRawDamage(state, en, 3, ent, false, "🌊净空震波");
        if (en.hp > 0 && !en.isBuilding) applyKnockback(state, ent, en);
      });
    }

    // ★ 久世澪登场瘫痪 3 格电厂与防御塔 + 超限偷 2 电 1 费轰 4 伤
    if (ent.cardId === "NOD_11_kuzeMio") {
      state.entities.filter(en => en.hp > 0 && en.team !== teamIdx && en.isBuilding && en.bRole !== "hq" && (en.powerSupply > 0 || en.atk > 0) && hexDist(ent, en) <= 3)
        .forEach(b => disableBuilding(state, b, 2, teamIdx));
      if (isOverdrive) {
        state.teams[1 - teamIdx].stolenPowerTurns = 2;
        t.stolenPowerBonusTurns = 2;
        t.mana += 1;
        const anyEn = state.entities.find(en => en.hp > 0 && en.team !== teamIdx);
        if (anyEn) applyRawDamage(state, anyEn, 4, ent, true, "💻超限岸炮");
      }
    }

    // ★ 奥莉维亚超限空降：着陆 1 环 4 伤 + 白磷烈焰！
    if (ent.cardId === "BH_11_oliviaSterling" && isOverdrive) {
      for (const nb of getNeighbors(state.map, q, r)) {
        const en = getEntityAt(state, nb.q, nb.r);
        if (en && en.team !== teamIdx) {
          applyRawDamage(state, en, 4, ent, false, "☄️天降炼狱");
          if (en.hp > 0) applyBurn(state, en, 2);
        }
      }
    }

    recalcPower(state, 0);
    recalcPower(state, 1);

    // 绯樱吹雪防空炮座自动拦截 4 格内敌军空降部署！
    if (viaAirdrop || hasTrait(ent, "flyRidge")) {
      triggerEnemyAntiAir(state, ent);
    }

    return ent;
  }

  function resolveSpellCard(state, teamIdx, def, q, r, isOd) {
    const t = state.teams[teamIdx];
    const id = def.id;

    // 吹雪防空炮对敌方空袭轰炸奇谋的拦截削减判定
    const checkAaHalf = (tx, ty) => {
      const aa = state.entities.find(b => b.hp > 0 && b.team !== teamIdx && b.cardId === "GDI_03_fubukiAntiAir" && b.disabledTurns <= 0 && !state.teams[b.team].lowPower && hexDist(b, { q: tx, r: ty }) <= 4);
      if (aa) pushLog(state, `🎆 吹雪防空炮拦截削弱了敌方空袭威力！`);
      return !!aa;
    };

    // 玩家自定义奇谋结算
    if (def.simSpell) {
      const pwr = def.simSpell.power || 4;
      const tpl = def.simSpell.template;
      if (tpl === "dmg_single") {
        const en = getEntityAt(state, q, r);
        if (en && en.team !== teamIdx) {
          pushVfx(state, { type: "ring", q, r, color: "#f43f5e" });
          applyRawDamage(state, en, pwr, null, false, "⚡奇谋");
        }
      } else if (tpl === "aoe_ring") {
        pushVfx(state, { type: "ring", q, r, color: "#fb923c" });
        const pts = [{ q, r }, ...getNeighbors(state.map, q, r)];
        for (const pt of pts) {
          const en = getEntityAt(state, pt.q, pt.r);
          if (en && en.team !== teamIdx) applyRawDamage(state, en, pwr, null, false, "💥轰炸");
        }
      } else if (tpl === "buff_ally") {
        const al = getEntityAt(state, q, r);
        if (al && al.team === teamIdx) {
          healEntity(state, al, pwr);
          grantGuard(state, al, 2);
          al.tempAtkBonus = (al.tempAtkBonus || 0) + Math.max(1, Math.floor(pwr / 2));
          al.movLeft += 1;
        }
      } else if (tpl === "buff_all") {
        state.entities.filter(e => e.hp > 0 && e.team === teamIdx && !e.isBuilding).forEach(e => {
          e.tempAtkBonus = (e.tempAtkBonus || 0) + pwr;
          e.movLeft += 1;
          grantGuard(state, e, 2);
        });
      } else if (tpl === "tile_field") {
        const pts = [{ q, r }, ...getNeighbors(state.map, q, r).slice(0, 2)];
        pts.forEach(pt => {
          if (t.spec.key === "ZOCOM") setClearanceField(state, pt.q, pt.r, 2);
          else if (t.spec.key === "NOD") { const tl = getTile(state, pt.q, pt.r); if (tl) { tl.beaconOwner = teamIdx; tl.beaconTurns = 2; } }
          else { const tl = getTile(state, pt.q, pt.r); if (tl && tl.fieldTurns === 0) tl.coldMistTurns = 2; }
        });
      }
      pushLog(state, `✨ ${t.spec.name} 施放自定义奇谋【${def.name}】！`);
      checkVictory(state);
      return;
    }

    // 内置全量奇谋结算
    switch (id) {
      case "DERIVED_SUPPLY_COIN":
        t.mana += 1;
        pushLog(state, `📦 ${t.spec.name} 使用【后勤物资】，获得 +1 临时资金！`);
        return;

      case "GDI_12_smokeVolley": {
        const pts = [{ q, r }, ...getNeighbors(state.map, q, r).filter(nb => getTile(state, nb.q, nb.r)?.terrain !== "ridge").slice(0, 2)];
        pts.forEach(pt => {
          const tl = getTile(state, pt.q, pt.r);
          if (tl && tl.fieldTurns === 0) tl.coldMistTurns = 2;
        });
        pushLog(state, `❄️ ${t.spec.name} 投掷【发烟筒齐投】，铺设 3 格寒雾掩护！`);
        break;
      }
      case "GDI_13_frostMinefield": {
        const tl1 = getTile(state, q, r);
        if (tl1) tl1.mineOwner = teamIdx;
        const nb = getNeighbors(state.map, q, r).find(n => {
          const tl = getTile(state, n.q, n.r);
          return tl && tl.terrain !== "ridge" && !getEntityAt(state, n.q, n.r);
        });
        if (nb) getTile(state, nb.q, nb.r).mineOwner = teamIdx;
        pushLog(state, `💣 ${t.spec.name} 在前线暗置了 2 枚【冻土反装甲诡雷】！`);
        break;
      }
      case "GDI_14_whiteTowerOverload": {
        const en = getEntityAt(state, q, r);
        if (en) {
          const isTower = en.isBuilding && en.atk > 0 && en.bRole !== "hq";
          applyRawDamage(state, en, isTower ? 4 : 2, null, false, "📡过载");
          if (en.hp > 0) {
            en.armorShred = 2;
            en.marked = true; en.markedBonus = 1;
            if (isTower) en.disabledTurns = 2;
            if (state.teams[en.team].spec.residue !== "none") en.disabledTurns = Math.max(en.disabledTurns, 1);
          }
        }
        drawCards(state, teamIdx, 1);
        pushLog(state, `📡 ${t.spec.name} 施放【白塔频段逆向过载】，破甲挂标记并抽 1 牌！`);
        break;
      }
      case "GDI_15_crimsonOffensive": {
        t.turnGlobalBuff.atk += 3;
        t.turnGlobalBuff.mov += 2;
        t.turnGlobalBuff.ignoreTerrain = true;
        t.turnGlobalBuff.killRefresh = true;
        if (isOd) t.turnGlobalBuff.thermalAll = true;
        state.entities.filter(e => e.hp > 0 && e.team === teamIdx && !e.isBuilding).forEach(e => { e.movLeft += 2; });
        pushLog(state, `🌸 【终极·北陆赤樱总攻令】全军 ATK+3 / MOV+2 / 击杀再动${isOd ? " + 超限全员热能真伤！" : "！"}`);
        break;
      }
      case "GDI_EX3_avalancheBarrage": {
        state.entities.filter(e => e.hp > 0 && e.team !== teamIdx && e.marked).forEach(en => {
          const tl = getTile(state, en.q, en.r);
          applyRawDamage(state, en, 5, null, false, "❄️雪崩重炮");
          if (tl && tl.fieldTurns === 0) tl.coldMistTurns = 2;
        });
        pushLog(state, `💥 【极寒雪崩重炮齐射】轰击全场带观测标记的敌军！`);
        break;
      }
      case "ST_12_armorPlate": {
        const al = getEntityAt(state, q, r);
        if (al) {
          grantGuard(state, al, 3);
          al.armorShred = 0; al.burnTurns = 0; al.burnTier = 0;
        }
        pushLog(state, `🛡️ ${t.spec.name} 为 ${al?.name || "友军"} 焊接【应急反应装甲板(+3盾)】！`);
        break;
      }
      case "ST_13_faradayScreen": {
        let hasMech = false;
        for (const pt of [{ q, r }, ...getNeighbors(state.map, q, r)]) {
          const al = getEntityAt(state, pt.q, pt.r);
          if (al && al.team === teamIdx) {
            healEntity(state, al, 2);
            grantGuard(state, al, 1);
            al.insulated = true; al.disabledTurns = 0; al.marked = false;
            if (al.unitClass === "vehicle") hasMech = true;
          }
        }
        if (hasMech) drawCards(state, teamIdx, 1);
        pushLog(state, `⚡ ${t.spec.name} 展开【法拉第电磁屏蔽幕】群体回血加盾绝缘${hasMech ? "并抽 1 牌" : ""}！`);
        break;
      }
      case "ST_14_railVolley": {
        const al = getEntityAt(state, q, r);
        const v2 = String(def.effect || "").includes("+2");
        if (al && !al.isBuilding) {
          if (v2) grantGuard(state, al, 2);
          al.attacksLeft += 1;
          pushVfx(state, { type: "floatText", q, r, text: v2 ? "+2盾 & 齐射!" : "+1 齐射装填!", color: "#e2a43b" });
        }
        pushLog(state, `🎯 ${t.spec.name} 发动【磁轨校准齐射】，${al?.name || "机甲"} ${v2 ? "获得 +2 护盾并" : ""}额外获得 1 次射击！`);
        break;
      }
      case "ST_15_ironFront": {
        t.turnGlobalBuff.mobileAnchor = true;
        state.entities.filter(e => e.hp > 0 && e.team === teamIdx).forEach(e => {
          grantGuard(state, e, 4);
          if (!e.isBuilding && e.unitClass === "vehicle") {
            e.tempAtkBonus = (e.tempAtkBonus || 0) + 2;
            e.movLeft += 1;
            if (isOd) e.attacksLeft += 1;
          }
          if (isOd && e.cardId === "ST_03_railSentry" && e.disabledTurns <= 0) e.attacksLeft += 1;
        });
        pushLog(state, `🛡️ 【终极·钢铁盟约不动战线】全军 +4 巨盾、机甲推进落锚${isOd ? " + 超限全体双射！" : "！"}`);
        break;
      }
      case "ST_EX3_hydraulicRam": {
        const al = getEntityAt(state, q, r);
        const v2 = String(def.effect || "").includes("+5");
        if (al && !al.isBuilding) {
          grantGuard(state, al, v2 ? 5 : 4);
          for (const nb of getNeighbors(state.map, al.q, al.r)) {
            const en = getEntityAt(state, nb.q, nb.r);
            if (en && en.team !== teamIdx) {
              applyRawDamage(state, en, al.guard, al, false, "🛡️盾量冲撞");
              if (v2 && en.hp > 0 && !en.isBuilding) applyKnockback(state, al, en);
            }
          }
          if (v2) drawCards(state, teamIdx, 1);
        }
        break;
      }
      case "ZOCOM_12_cleanBeacon": {
        setClearanceField(state, q, r, 2);
        const nb = getNeighbors(state.map, q, r).find(n => getTile(state, n.q, n.r)?.terrain !== "ridge");
        if (nb) setClearanceField(state, nb.q, nb.r, 2);
        pushLog(state, `💠 ${t.spec.name} 投射 2 格【净空力场】！`);
        break;
      }
      case "ZOCOM_13_sweepWave": {
        const al = getEntityAt(state, q, r);
        if (al) {
          let hitCount = 0;
          for (const d of HEX_DIRS) {
            for (let s = 1; s <= 2; s++) {
              const tx = al.q + d.q * s, ty = al.r + d.r * s;
              const tl = getTile(state, tx, ty);
              if (tl) {
                tl.mineOwner = -1;
                if (tl.beaconOwner !== teamIdx) { tl.beaconOwner = -1; tl.beaconTurns = 0; }
              }
            }
          }
          for (const nb of getNeighbors(state.map, al.q, al.r)) {
            const en = getEntityAt(state, nb.q, nb.r);
            if (en && en.team !== teamIdx) {
              applyRawDamage(state, en, 2, al, false, "〰️排雷波");
              hitCount++;
              if (en.hp > 0 && !en.isBuilding) {
                const kr = applyKnockback(state, al, en);
                if (kr.hitSecondEnemy) hitCount++;
              }
            }
          }
          if (hitCount >= 2 && !t.passiveUsedThisTurn) {
            t.passiveUsedThisTurn = true; t.mana += 1;
          }
        }
        pushLog(state, `〰️ ${t.spec.name} 释放【定向震荡排雷波】扫清诡雷信标并震退敌军！`);
        break;
      }
      case "ZOCOM_14_chainPulse": {
        const en = getEntityAt(state, q, r);
        if (en) {
          applyRawDamage(state, en, 3, null, false, "⚡断链");
          if (en.hp > 0) {
            en.skillLockTurns = 1;
            en.anchorBrokenTurns = 1;
            if (en.cardId !== "NOD_EX2_wiretapDrone") en.camo = false;
            if (state.teams[en.team].spec.residue !== "none") {
              for (const nb of getNeighbors(state.map, q, r)) {
                const sp = getEntityAt(state, nb.q, nb.r);
                if (sp && sp.team !== teamIdx) applyRawDamage(state, sp, 2, null, true, "⚡残余扩散");
              }
            }
          }
        }
        pushLog(state, `⚡ ${t.spec.name} 施放【高频断链脉冲】，破除迷彩/落锚并封锁主动技！`);
        break;
      }
      case "ZOCOM_15_redEncirclement": {
        t.turnGlobalBuff.atk += 3;
        t.turnGlobalBuff.sonicAll = 3;
        if (isOd) t.turnGlobalBuff.doubleKnock = true;
        state.entities.filter(e => e.hp > 0 && e.team === teamIdx && !e.isBuilding).forEach(e => {
          e.movLeft += isOd ? 2 : 1;
          e.ceramicReady = true;
          if (!e.simTraits.includes("ceramic")) e.simTraits.push("ceramic");
          if (isOd) setClearanceField(state, e.q, e.r, 2);
        });
        pushLog(state, `🎵 【终极·赤星铁流合围令】全军贯穿3 + 重置白瓷偏转${isOd ? " + 超限碰撞翻倍4真伤！" : "！"}`);
        break;
      }
      case "ZOCOM_EX3_faultDetonation": {
        Object.values(state.tiles).filter(tl => tl.fieldTurns > 0).forEach(tl => {
          const en = getEntityAt(state, tl.q, tl.r);
          if (en && en.team !== teamIdx) applyRawDamage(state, en, 4, null, true, "💥地脉共振");
        });
        pushLog(state, `💥 【地脉共振断层炮】引爆全场净空力场！`);
        break;
      }
      case "NOD_12_mistBeacon": {
        const al = getEntityAt(state, q, r);
        if (al) {
          al.camo = true;
          al.movLeft += 1;
          const nb = getNeighbors(state.map, q, r).find(n => getTile(state, n.q, n.r)?.terrain !== "ridge");
          if (nb) {
            const btl = getTile(state, nb.q, nb.r);
            btl.beaconOwner = teamIdx; btl.beaconTurns = 2;
          }
        }
        pushLog(state, `👻 ${t.spec.name} 施放【海雾欺骗信标】，赋予跨回合真迷彩并投放导引信标！`);
        break;
      }
      case "NOD_13_surgeDrive": {
        const al = getEntityAt(state, q, r);
        const v2 = String(def.effect || "").includes("+2 ATK");
        if (al) {
          if (v2) al.tempAtkBonus = (al.tempAtkBonus || 0) + 2;
          al.movLeft += 2;
          al.tempDrift = v2 ? 2 : 1;
        }
        if (v2 || t.deck.length > 5) drawCards(state, teamIdx, 1);
        pushLog(state, `⚡ ${t.spec.name} 开启【冷链超导加速】(${v2 ? "+2攻/+2移 & 漂移2格" : "+2移 & 战后漂移"})！`);
        break;
      }
      case "NOD_14_gridBlackout": {
        const en = getEntityAt(state, q, r);
        if (en && en.isBuilding) {
          applyRawDamage(state, en, 2, null, false, "🔌断电");
          if (en.hp > 0) disableBuilding(state, en, 2, teamIdx);
        }
        pushLog(state, `🔌 ${t.spec.name} 发动【港区定向断电】，瘫痪敌方建筑并挂上漏电易伤(+3)！`);
        break;
      }
      case "NOD_15_shoreBarrage": {
        const dmg = isOd ? 6 : 4;
        state.entities.filter(en => en.hp > 0 && en.team !== teamIdx).forEach(en => {
          const hit = isOd
            ? (en.isBuilding || getUnitEffectiveArm(state, en) >= 2)
            : ((en.isBuilding && en.bRole !== "hq") || (!en.isBuilding && getUnitEffectiveArm(state, en) >= 2));
          if (hit) applyRawDamage(state, en, dmg, null, false, "🚀岸炮洗地");
          if (en.hp > 0 && en.isBuilding && en.powerSupply > 0) disableBuilding(state, en, 2, teamIdx);
        });
        pushLog(state, `🚀 【终极·南岸全频段岸炮洗地】饱和轰击全场重甲与建筑并瘫痪全数电厂！`);
        break;
      }
      case "NOD_EX3_holoDecoy": {
        const v2 = String(def.effect || "").includes("3 具");
        const maxSpawn = v2 ? 3 : 2;
        const decoyHp = v2 ? 4 : 1;
        let spawned = 0;
        for (const pt of [{ q, r }, ...getNeighbors(state.map, q, r)]) {
          if (spawned >= maxSpawn) break;
          if (!getEntityAt(state, pt.q, pt.r) && getTile(state, pt.q, pt.r)?.terrain !== "ridge") {
            state.entities.push({
              uid: state.nextUid++, team: teamIdx, cardId: "NOD_DECOY_TOKEN", name: "全息摩托幻影",
              art: "./assets/Units/AzureMist/TidePatrolBike_thumb.png",
              isBuilding: false, unitClass: "vehicle", q: pt.q, r: pt.r,
              hp: decoyHp, maxHp: decoyHp, atk: 0, arm: 0, guard: 0, mov: 4, movLeft: 2, rng: 1, attacksLeft: 0,
              disabledTurns: 0, burnTurns: 0, burnTier: 0, simTraits: []
            });
            spawned++;
          }
        }
        if (v2) drawCards(state, teamIdx, 1);
        pushLog(state, `👻 ${t.spec.name} 投影出 ${spawned} 台【全息摩托幻影】(${decoyHp}HP)诱饵${v2 ? "并抽 1 牌" : ""}！`);
        break;
      }
      case "BH_12_supplyPod": {
        const al = getEntityAt(state, q, r);
        if (al && al.bRole === "hq") {
          t.mana += 1;
          pushLog(state, `📦 【紧急空投补给舱】投向指挥部，立即获得 +1 临时资金！`);
        } else if (al) {
          healEntity(state, al, 3);
          al.sedatedThisTurn = true;
          al.tempAtkBonus = (al.tempAtkBonus || 0) + 1;
          pushLog(state, `💉 【紧急空投补给舱】为 ${al.name} 恢复 3 HP、+1 ATK 并免除本回合剂量反噬！`);
        }
        break;
      }
      case "BH_13_fireCorridor": {
        const halved = checkAaHalf(q, r);
        const pts = [{ q, r }, ...getNeighbors(state.map, q, r).filter(nb => getTile(state, nb.q, nb.r)?.terrain !== "ridge").slice(0, 2)];
        pts.forEach(pt => {
          const tl = getTile(state, pt.q, pt.r);
          if (tl) { tl.coldMistTurns = 0; if (tl.terrain === "ruins") tl.terrain = "clear"; }
          const en = getEntityAt(state, pt.q, pt.r);
          if (en && en.team !== teamIdx) {
            if (!halved) applyRawDamage(state, en, 1, null, false, "🔥汽油弹");
            if (en.hp > 0) applyBurn(state, en, 1);
          }
        });
        pushLog(state, `🔥 ${t.spec.name} 倾泻【凝固汽油弹幕】，三连格焚烧升阶白磷！`);
        break;
      }
      case "BH_14_doseFour": {
        const al = getEntityAt(state, q, r);
        if (al && !al.isBuilding) {
          al.hp = Math.max(1, al.hp - 2);
          al.doseStage = Math.min(3, (al.doseStage || 0) + 2);
          al.tempAtkBonus = (al.tempAtkBonus || 0) + 1;
          al.movLeft += 1;
          al.attacksLeft += 1;
          pushVfx(state, { type: "floatText", q, r, text: "💉+2阶剂量 双动!", color: "#f59e0b" });
          pushLog(state, `💉 ${al.name} 注射【白塔四号神经贴片】，直升 ${al.doseStage} 阶剂量并获得额外攻击！`);
        }
        break;
      }
      case "BH_15_fleetCarpet": {
        const halved = checkAaHalf(q, r);
        const baseD = halved ? 3 : 5;
        const targets = isOd
          ? state.entities.filter(en => en.hp > 0 && en.team !== teamIdx)
          : state.entities.filter(en => en.hp > 0 && en.team !== teamIdx && hexDist({ q, r }, en) <= 2);
        targets.forEach(en => {
          const extra = (isOd && en.burnTurns > 0) ? 3 : 0;
          applyRawDamage(state, en, baseD + extra, null, true, "☄️地毯轰炸");
          if (en.hp > 0) applyBurn(state, en, 2);
        });
        pushLog(state, `🦅 【终极·舰队地毯式凝固轰炸】白磷火海席卷战场！`);
        break;
      }
      case "BH_EX3_flareDrop": {
        for (const pt of [{ q, r }, ...getNeighbors(state.map, q, r)]) {
          const en = getEntityAt(state, pt.q, pt.r);
          if (en && en.team !== teamIdx) {
            en.camo = false;
            applyRawDamage(state, en, 1, null, false, "🔥照明火雨");
            if (en.hp > 0) applyBurn(state, en, 1);
          }
        }
        pushLog(state, `🔥 【白磷照明信标弹】全图盲投引燃敌后，打开空降坐标！`);
        break;
      }
      case "GDI_EX8_militaryTrain": {
        const v2 = String(def.effect || "").includes("4 HP");
        drawCards(state, teamIdx, 1);
        const al = getEntityAt(state, q, r);
        if (al && al.team === teamIdx) {
          healEntity(state, al, v2 ? 4 : 3);
          if (v2) grantGuard(state, al, 3);
          if (!al.isBuilding) {
            al.tempRailMove = true;
            if (v2) {
              al.permAtkBonus = (al.permAtkBonus || 0) + 2;
              if (!al.simTraits.includes("railMove")) al.simTraits.push("railMove");
            } else {
              al.tempAtkBonus = (al.tempAtkBonus || 0) + 1;
            }
          }
        }
        pushLog(state, `🚂 ${t.spec.name} 发动【北陆战时军列调拨】，过牌修整并授予窄轨急行！`);
        break;
      }
      case "ST_EX8_reactorVent": {
        const v2 = String(def.effect || "").includes("+4 护盾");
        const bld = getEntityAt(state, q, r);
        if (bld && bld.team === teamIdx && bld.isBuilding) {
          bld.hp = Math.max(1, bld.hp - 2);
          t.mana += 2;
          const mech = state.entities.find(m => m.hp > 0 && m.team === teamIdx && !m.isBuilding && m.unitClass === "vehicle") || bld;
          grantGuard(state, mech, v2 ? 4 : 2);
          if (v2) healEntity(state, mech, 2);
          pushLog(state, `⚡ 【应急铅封反应炉过载】泄压换取 +2 临时资金并为 ${mech.name} 焊接 +${v2 ? 4 : 2} 护盾！`);
        }
        break;
      }
      case "ZOCOM_EX8_porcelainMatrix": {
        for (const pt of [{ q, r }, ...getNeighbors(state.map, q, r)]) {
          const al = getEntityAt(state, pt.q, pt.r);
          if (al && al.team === teamIdx && !al.isBuilding) {
            al.ceramicReady = true;
            if (!al.simTraits.includes("ceramic")) al.simTraits.push("ceramic");
            al.tempAtkBonus = (al.tempAtkBonus || 0) + 1;
          }
        }
        drawCards(state, teamIdx, 1);
        pushLog(state, `🏺 【白瓷谐振护甲阵列】群体刷新白瓷偏转、+1 攻并抽 1 牌！`);
        break;
      }
      case "NOD_EX8_blackMarketSiphon": {
        const v2 = String(def.effect || "").includes("+2 ~ +4");
        const beacons = Object.values(state.tiles).filter(tl => tl.beaconOwner === teamIdx && tl.beaconTurns > 0).length;
        const disabledEnemies = state.entities.filter(e => e.hp > 0 && e.team !== teamIdx && e.disabledTurns > 0).length;
        const gain = v2 ? Math.min(4, Math.max(2, 1 + beacons + disabledEnemies)) : Math.min(3, Math.max(1, beacons + disabledEnemies));
        t.mana += gain;
        if (v2) {
          const bestAlly = state.entities.filter(e => e.hp > 0 && e.team === teamIdx && !e.isBuilding)
            .sort((a, b) => (b.attacksLeft - a.attacksLeft) || ((b.atk || 0) - (a.atk || 0)))[0];
          if (bestAlly) {
            bestAlly.tempAtkBonus = (bestAlly.tempAtkBonus || 0) + 2;
            bestAlly.movLeft += 2;
          }
        }
        drawCards(state, teamIdx, 1);
        pushLog(state, `💰 【黑市冷链资金截留】感应场上信标与瘫痪敌军，瞬间截留 +${gain} 临时资金并抽 1 牌！`);
        break;
      }
      case "BH_EX8_combatSedative": {
        const v2 = String(def.effect || "").includes("3 HP");
        state.entities.filter(e => e.hp > 0 && e.team === teamIdx && !e.isBuilding).forEach(e => {
          e.sedatedThisTurn = true;
          if (v2) {
            healEntity(state, e, 3);
            if ((e.doseStage || 0) > 0) {
              grantGuard(state, e, 3);
              e.tempAtkBonus = (e.tempAtkBonus || 0) + 2;
            }
          } else if ((e.doseStage || 0) > 0) {
            healEntity(state, e, 2);
          }
        });
        drawCards(state, teamIdx, 1);
        pushLog(state, `💉 【肾上腺素极限镇静剂】全军免除本回合剂量反噬${v2 ? "、全体回3血并为狂战士赋予+3盾+2攻" : "，狂战士回血"}并抽 1 牌！`);
        break;
      }
    }
    checkVictory(state);
  }

  // ==================== 大本营常驻技能与英雄战场主动技 ====================
  function canUseHqSkill(state, teamIdx, slotKey) {
    // slotKey: "HQ1" | "HQ2" | "REPAIR"
    const t = state.teams[teamIdx];
    if (t.hqSkillUsed[slotKey]) return { ok: false, reason: "本回合已使用过该指令" };
    const idx = slotKey === "HQ1" ? 1 : slotKey === "HQ2" ? 2 : 3;
    const sk = t.spec.skills[idx];
    if (!sk) return { ok: false, reason: "无此技能" };
    if (t.mana < sk.cost) return { ok: false, reason: `资金不足（需 ${sk.cost} 费）` };

    if (slotKey === "HQ2" && !t.awakened) {
      if (t.lowPower) return { ok: false, reason: "低电力状态锁死总部二技能" };
      if (!hasActiveTechBuilding(state, teamIdx, "tech")) return { ok: false, reason: "需建造 T2 科技建筑且供电正常" };
    }

    if (slotKey === "REPAIR") {
      const damaged = state.entities.filter(e => e.hp > 0 && e.team === teamIdx && e.isBuilding && e.hp < e.maxHp && !(e.bRole === "hq" && t.hqUnhealable));
      if (damaged.length === 0) return { ok: false, reason: "当前没有可修复的受损建筑" };
      return { ok: true, targetMode: "ally_bld", validHexes: damaged.map(b => ({ q: b.q, r: b.r })), cost: sk.cost, skill: sk };
    }

    if (slotKey === "HQ1") {
      if (t.spec.key === "NOD") return { ok: true, targetMode: "none", cost: sk.cost, skill: sk };
      const allies = state.entities.filter(e => e.hp > 0 && e.team === teamIdx && !e.isBuilding).map(e => ({ q: e.q, r: e.r }));
      if (allies.length === 0) return { ok: false, reason: "场上需有己方作战单位" };
      return { ok: true, targetMode: "ally", validHexes: allies, cost: sk.cost, skill: sk };
    }

    // HQ2
    if (t.spec.key === "NOD" || t.spec.key === "BH") {
      const rngLim = t.awakened ? 4 : 3;
      const enemies = state.entities.filter(en =>
        en.hp > 0 && en.team !== teamIdx &&
        (state.entities.some(al => al.hp > 0 && al.team === teamIdx && hexDist(al, en) <= rngLim) ||
         (t.spec.key === "NOD" && Object.values(state.tiles).some(tl => tl.beaconOwner === teamIdx && tl.beaconTurns > 0 && hexDist(tl, en) <= rngLim)))
      ).map(en => ({ q: en.q, r: en.r }));
      if (enemies.length === 0) return { ok: false, reason: `前线 ${rngLim} 格内无敌方目标` };
      return { ok: true, targetMode: "enemy", validHexes: enemies, cost: sk.cost, skill: sk };
    }
    return { ok: true, targetMode: "none", cost: sk.cost, skill: sk };
  }

  function useHqSkill(state, slotKey, targetQ = null, targetR = null) {
    const teamIdx = state.activeTeam;
    const t = state.teams[teamIdx];
    const check = canUseHqSkill(state, teamIdx, slotKey);
    if (!check.ok) return false;

    t.mana -= check.cost;
    t.hqSkillUsed[slotKey] = true;

    if (slotKey === "REPAIR") {
      const bld = getEntityAt(state, targetQ, targetR);
      if (bld && bld.team === teamIdx && bld.isBuilding) {
        healEntity(state, bld, 3);
        pushLog(state, `🔧 ${t.spec.name} 执行【修复建筑】，为 ${bld.name} 恢复 3 HP！`);
      }
      return true;
    }

    if (slotKey === "HQ1") {
      const al = targetQ !== null ? getEntityAt(state, targetQ, targetR) : null;
      if (t.spec.key === "GDI" && al) {
        drawCards(state, teamIdx, 1);
        al.movLeft += t.awakened ? 2 : 1;
        al.tempRailMove = true;
        const nearBld = getNeighbors(state.map, al.q, al.r).some(nb => getEntityAt(state, nb.q, nb.r)?.isBuilding);
        if (nearBld || t.awakened) {
          const tl = getTile(state, al.q, al.r);
          if (tl && tl.fieldTurns === 0) tl.coldMistTurns = 2;
        }
        pushLog(state, `🚆 【北陆铁道急送】抽 1 牌，赋予 ${al.name} 窄轨急行与加速！`);
      } else if (t.spec.key === "ST" && al) {
        if (al.movedHexes === 0) drawCards(state, teamIdx, 1);
        grantGuard(state, al, t.awakened ? 3 : 2);
        al.keepAnchorMove = t.awakened ? 99 : 1;
        pushLog(state, `🔩 【液压锁定支架】赋予 ${al.name} 护盾与移动保持落锚！`);
      } else if (t.spec.key === "ZOCOM" && al) {
        drawCards(state, teamIdx, 1);
        if ((al.rng || 1) >= 2) {
          al.tempRngBonus = (al.tempRngBonus || 0) + 1;
          if (t.awakened) al.tempAtkBonus = (al.tempAtkBonus || 0) + 2;
        } else {
          healEntity(state, al, 2);
          al.burnTurns = 0; al.armorShred = 0; al.ceramicReady = true;
        }
        pushLog(state, `📡 【声波测距标定】强化 ${al.name} 并抽 1 牌！`);
      } else if (t.spec.key === "NOD") {
        drawCards(state, teamIdx, 2);
        if (t.hand.length > 0 && !t.awakened) {
          // 自动将费用最高或末尾一张洗回牌库保厚度
          const putBack = t.hand.pop();
          t.deck.push(putBack);
          t.deck = shuffle(t.deck);
        }
        if (t.awakened) {
          const anyAlly = state.entities.find(e => e.hp > 0 && e.team === teamIdx && !e.isBuilding && !e.camo);
          if (anyAlly) anyAlly.camo = true;
        }
        pushLog(state, `💼 【港务密令调度】滤牌调度并保护牌库厚度！`);
      } else if (t.spec.key === "BH" && al) {
        if (!t.awakened) al.hp = Math.max(1, al.hp - 1);
        else al.sedatedThisTurn = true;
        al.doseStage = Math.min(3, (al.doseStage || 0) + 1);
        al.tempAtkBonus = (al.tempAtkBonus || 0) + 1;
        al.movLeft += 1;
        drawCards(state, teamIdx, 1);
        pushVfx(state, { type: "floatText", q: al.q, r: al.r, text: `💉${al.doseStage}阶剂量`, color: "#f59e0b" });
        pushLog(state, `💉 【剂量贴片配给】${al.name} 升至 ${al.doseStage} 阶剂量并抽 1 牌！`);
      }
      return true;
    }

    // HQ2
    const scryCount = t.awakened ? 3 : 2;
    if (t.spec.key === "GDI" || t.spec.key === "ST" || t.spec.key === "ZOCOM") {
      performScry(state, teamIdx, scryCount);
      if (t.spec.key === "GDI") {
        const synAllies = state.entities.filter(e => e.hp > 0 && e.team === teamIdx && !e.isBuilding && isInFrontSynergy(state, e));
        synAllies.slice(0, t.awakened ? 99 : 2).forEach(e => {
          healEntity(state, e, t.awakened ? 3 : 2);
          e.burnTurns = 0; e.armorShred = 0;
          if (t.awakened) e.tempAtkBonus = (e.tempAtkBonus || 0) + 1;
        });
        pushLog(state, `🚩 【赤星战线动员】检视选牌并为协同友军回血净化！`);
      } else if (t.spec.key === "ST") {
        const mechs = state.entities.filter(e => e.hp > 0 && e.team === teamIdx && e.unitClass === "vehicle");
        if (t.awakened) {
          state.entities.filter(e => e.hp > 0 && e.team === teamIdx).forEach(e => { healEntity(state, e, 3); e.insulated = true; });
        } else if (mechs.length) {
          mechs.sort((a, b) => (a.hp / a.maxHp) - (b.hp / b.maxHp));
          healEntity(state, mechs[0], 4);
          mechs[0].tempAtkBonus = (mechs[0].tempAtkBonus || 0) + 1;
        }
        pushLog(state, `🛠️ 【黑森重装整备】检视选牌并大额抢修机甲！`);
      } else if (t.spec.key === "ZOCOM") {
        const anchor = state.entities.find(e => e.hp > 0 && e.team === teamIdx && !e.isBuilding) || state.entities.find(e => e.hp > 0 && e.team === teamIdx);
        if (anchor) {
          setClearanceField(state, anchor.q, anchor.r, 2);
          const nb = getNeighbors(state.map, anchor.q, anchor.r).find(n => getTile(state, n.q, n.r)?.terrain !== "ridge");
          if (nb) setClearanceField(state, nb.q, nb.r, 2);
        }
        pushLog(state, `💠 【大陆梯队调拨】检视选牌并在前线铺开净空力场！`);
      }
    } else if (t.spec.key === "NOD") {
      const en = getEntityAt(state, targetQ, targetR);
      if (en) {
        const dmg = (en.disabledTurns > 0) ? 6 : (t.awakened ? 4 : 3);
        pushVfx(state, { type: "ring", q: targetQ, r: targetR, color: "#3b82f6" });
        applyRawDamage(state, en, dmg, null, true, "🚀岸防齐射");
      }
      pushLog(state, `🚀 【岸防精确齐射】精准打击敌方目标！`);
    } else if (t.spec.key === "BH") {
      const en = getEntityAt(state, targetQ, targetR);
      if (en) {
        const alreadyBurning = en.burnTurns > 0;
        pushVfx(state, { type: "ring", q: targetQ, r: targetR, color: "#f59e0b" });
        applyRawDamage(state, en, t.awakened ? 4 : 3, null, false, "✈️舰载轰炸");
        if (en.hp > 0) applyBurn(state, en, t.awakened || alreadyBurning ? 2 : 1);
        if (alreadyBurning || t.awakened) {
          for (const nb of getNeighbors(state.map, targetQ, targetR)) {
            const sp = getEntityAt(state, nb.q, nb.r);
            if (sp && sp.team !== teamIdx) applyRawDamage(state, sp, 2, null, false, "🔥爆燃溅射");
          }
        }
      }
      pushLog(state, `✈️ 【舰载空地轰炸】重创并引燃目标区域！`);
    }
    checkVictory(state);
    return true;
  }

  function performScry(state, teamIdx, n) {
    const t = state.teams[teamIdx];
    if (t.deck.length === 0) {
      drawCards(state, teamIdx, 1);
      return;
    }
    const pulled = t.deck.splice(0, Math.min(n, t.deck.length));
    if (t.isAi || pulled.length === 1) {
      // AI 自动挑费用适中或稀有度最高的牌入手，其余置底
      pulled.sort((a, b) => Math.abs(t.mana - a.def.cost) - Math.abs(t.mana - b.def.cost));
      const picked = pulled.shift();
      if (t.hand.length < 10) t.hand.push(picked);
      t.deck.push(...pulled);
    } else {
      state.pendingScry = { team: teamIdx, cards: pulled };
    }
  }

  function resolvePendingScry(state, chosenInstId) {
    if (!state.pendingScry) return false;
    const { team, cards } = state.pendingScry;
    const t = state.teams[team];
    const idx = cards.findIndex(c => c.instId === chosenInstId);
    const pickIdx = idx >= 0 ? idx : 0;
    const picked = cards.splice(pickIdx, 1)[0];
    if (t.hand.length < 10) t.hand.push(picked);
    t.deck.push(...cards);
    state.pendingScry = null;
    pushLog(state, `🔍 ${t.spec.name} 完成检视选牌，将 1 张关键牌加入手牌，其余置入牌库底。`);
    return true;
  }

  // ★ 英雄战场主动技释放
  function canUseHeroActive(state, hero) {
    if (!hero || !hero.activeSkill || hero.team !== state.activeTeam) return { ok: false, reason: "无主动技能" };
    if (hero.disabledTurns > 0 || hero.skillLockTurns > 0) return { ok: false, reason: "技能被封锁或瘫痪" };
    if (hero.activeCdLeft > 0) return { ok: false, reason: `冷却中（剩 ${hero.activeCdLeft} 回合）` };
    const t = state.teams[hero.team];
    if (t.mana < hero.activeSkill.cost) return { ok: false, reason: `资金不足（需 ${hero.activeSkill.cost} 费）` };

    if (hero.cardId === "BH_08_veronicaByrne" || hero.cardId === "BH_11_oliviaSterling") {
      return { ok: true, targetMode: "none", cost: hero.activeSkill.cost };
    }
    if (hero.cardId === "ST_08_klaraWeiss") {
      const mechs = getNeighbors(state.map, hero.q, hero.r)
        .map(nb => getEntityAt(state, nb.q, nb.r))
        .filter(al => al && al.team === hero.team && !al.isBuilding && al.unitClass === "vehicle")
        .map(al => ({ q: al.q, r: al.r }));
      return mechs.length ? { ok: true, targetMode: "ally", validHexes: mechs, cost: hero.activeSkill.cost } : { ok: false, reason: "相邻格没有己方机甲" };
    }

    const rng = hero.activeSkill.range || 2;
    const enemies = state.entities.filter(en => en.hp > 0 && en.team !== hero.team && hexDist(hero, en) <= rng).map(en => ({ q: en.q, r: en.r }));
    return enemies.length ? { ok: true, targetMode: "enemy", validHexes: enemies, cost: hero.activeSkill.cost } : { ok: false, reason: `射程 ${rng} 格内无敌方目标` };
  }

  function useHeroActive(state, heroUid, targetQ = null, targetR = null) {
    const hero = getEntityById(state, heroUid);
    const check = canUseHeroActive(state, hero);
    if (!check.ok) return false;
    const t = state.teams[hero.team];
    t.mana -= check.cost;
    hero.activeCdLeft = (hero.activeSkill.cd || 1) + 1; // 含本回合经过后冷却

    const id = hero.cardId;
    const target = targetQ !== null ? getEntityAt(state, targetQ, targetR) : null;

    if (id === "GDI_08_kamiyaHina" && target) {
      const dmg = target.isBuilding ? 8 : 5;
      const oldTl = getTile(state, hero.q, hero.r);
      if (oldTl && oldTl.fieldTurns === 0) oldTl.coldMistTurns = 2;
      applyRawDamage(state, target, dmg, hero, true, "🌸炽樱斩");
      hero.freeDriftLeft = 2; // 免费折返跃迁 2 格！
    } else if (id === "GDI_11_himuroAkane" && targetQ !== null) {
      for (const pt of [{ q: targetQ, r: targetR }, ...getNeighbors(state.map, targetQ, targetR).slice(0, 2)]) {
        const tl = getTile(state, pt.q, pt.r);
        if (tl) { if (tl.terrain === "ruins") tl.terrain = "clear"; if (tl.fieldTurns === 0) tl.coldMistTurns = 2; }
        const en = getEntityAt(state, pt.q, pt.r);
        if (en && en.team !== hero.team) applyRawDamage(state, en, 5, hero, true, "❄️破冰齐射");
      }
    } else if (id === "ST_08_klaraWeiss" && target) {
      healEntity(state, target, 3);
      grantGuard(state, target, 2);
      target.disabledTurns = 0; target.armorShred = 0;
      target.movLeft += 1;
      target.tempAtkBonus = (target.tempAtkBonus || 0) + 2;
      target.keepAnchorMove = 99;
    } else if (id === "ST_11_hildeKrupp" && target) {
      applyRawDamage(state, target, 8, hero, true, "⚓重力锚炮");
      for (const pt of [{ q: targetQ, r: targetR }, ...getNeighbors(state.map, targetQ, targetR)]) {
        const en = getEntityAt(state, pt.q, pt.r);
        if (en && en.team !== hero.team && !en.isBuilding) {
          en.slowNextTurn = 2;
          en.gravityAnchored = true;
        }
      }
    } else if (id === "ZOCOM_08_linTingxue" && target) {
      const dir = getAxialDir(hero, target);
      setClearanceField(state, target.q, target.r, 2);
      if (dir) {
        for (let s = 1; s <= 3; s++) {
          const en = getEntityAt(state, hero.q + dir.q * s, hero.r + dir.r * s);
          if (en && en.team !== hero.team) {
            applyRawDamage(state, en, 3, hero, false, "🎵天音谐振");
            if (en.hp > 0 && !en.isBuilding) applyKnockback(state, hero, en);
          }
        }
      } else {
        applyRawDamage(state, target, 3, hero, false, "🎵天音谐振");
      }
    } else if (id === "ZOCOM_11_huoZhenyue" && target) {
      const dir = getAxialDir(hero, target);
      if (dir) {
        for (let s = 1; s <= 4; s++) {
          const tx = hero.q + dir.q * s, ty = hero.r + dir.r * s;
          const tl = getTile(state, tx, ty);
          if (tl) { tl.mineOwner = -1; if (tl.terrain === "ruins") tl.terrain = "clear"; }
          const en = getEntityAt(state, tx, ty);
          if (en && en.team !== hero.team) applyRawDamage(state, en, 6, hero, true, "⚡九霄惊蛰");
        }
      } else {
        applyRawDamage(state, target, 6, hero, true, "⚡九霄惊蛰");
      }
    } else if (id === "NOD_08_narumiHotaru" && target) {
      // 不消耗普攻！3伤 + 断电瘫痪！
      applyRawDamage(state, target, 3, hero, false, "🔌EMP断路");
      if (target.hp > 0) {
        if (target.isBuilding && target.bRole !== "hq") disableBuilding(state, target, 2, hero.team);
        else if (!target.isBuilding) target.disabledTurns = 1;
      }
    } else if (id === "NOD_11_kuzeMio" && target) {
      // ★ 白塔专线劫持：建筑引爆 3 真伤断电；敌方载具骇入火控对着自己人开一炮！
      if (target.isBuilding) {
        for (const pt of [{ q: target.q, r: target.r }, ...getNeighbors(state.map, target.q, target.r)]) {
          const en = getEntityAt(state, pt.q, pt.r);
          if (en && en.team !== hero.team) applyRawDamage(state, en, 3, hero, true, "💻变压器爆裂");
        }
        if (target.hp > 0) disableBuilding(state, target, 2, hero.team);
      } else {
        const friendlyFireTargets = state.entities.filter(other => other.hp > 0 && other.team === target.team && other.uid !== target.uid && hexDist(target, other) <= Math.max(2, target.rng || 2));
        if (friendlyFireTargets.length > 0) {
          friendlyFireTargets.sort((a, b) => a.hp - b.hp);
          const victim = friendlyFireTargets[0];
          pushVfx(state, { type: "beam", fromQ: target.q, fromR: target.r, toQ: victim.q, toR: victim.r, color: "#a855f7" });
          applyRawDamage(state, victim, getUnitEffectiveAtk(state, target), hero, false, "💻骇入误射!");
          pushLog(state, `💻 【白塔专线劫持】久世澪骇入敌方 ${target.name} 火控，强制其掉转炮口轰击自家 ${victim.name}！`);
        } else {
          applyRawDamage(state, target, 4, hero, true, "💻黑入过载");
        }
        if (target.hp > 0) target.disabledTurns = 1;
      }
    } else if (id === "BH_08_veronicaByrne") {
      hero.hp = Math.max(1, hero.hp - 1);
      hero.doseStage = Math.min(3, (hero.doseStage || 0) + 1);
      hero.attacksLeft += 1;
      hero.movLeft += 1;
      hero.coneAttackNext = true;
      pushVfx(state, { type: "floatText", q: hero.q, r: hero.r, text: "🔥双动扇形喷火!", color: "#f59e0b" });
    } else if (id === "BH_11_oliviaSterling") {
      const burningEnemies = state.entities.filter(en => en.hp > 0 && en.team !== hero.team && en.burnTurns > 0 && hexDist(hero, en) <= 3);
      burningEnemies.forEach(en => {
        applyRawDamage(state, en, 5, hero, true, "☄️白磷引爆!");
        healEntity(state, hero, 2);
      });
    } else if (target) {
      // 自定义新增英雄通用主动技
      applyRawDamage(state, target, 4, hero, true, "★英雄技");
      healEntity(state, hero, 2);
    }

    pushLog(state, `★ ${hero.name} 发动主动技【${hero.activeSkill.name}】！`);
    checkVictory(state);
    return true;
  }

  // ==================== 胜负判定 ====================
  function checkVictory(state) {
    if (state.phase === "gameover") return;
    const hq0 = state.entities.find(e => e.hp > 0 && e.team === 0 && e.bRole === "hq");
    const hq1 = state.entities.find(e => e.hp > 0 && e.team === 1 && e.bRole === "hq");

    if (!hq0 && !hq1) {
      state.phase = "gameover"; state.winner = 0; state.winReason = "双方主基地同归于尽！";
      return;
    }
    if (!hq1) {
      state.phase = "gameover"; state.winner = 0;
      state.winReason = `成功摧毁敌方【${state.teams[1].spec.hqBuildings.hq.name}】！`;
      pushLog(state, `🏆 胜利！【${state.teams[0].spec.name}】${state.winReason}`);
      return;
    }
    if (!hq0) {
      state.phase = "gameover"; state.winner = 1;
      state.winReason = `己方【${state.teams[0].spec.hqBuildings.hq.name}】被摧毁！`;
      pushLog(state, `💀 战败！【${state.teams[1].spec.name}】赢得了本场战斗。`);
      return;
    }

    if (state.config.victoryMode === "control") {
      const target = state.config.targetScore || 12;
      const s0 = state.teams[0].score, s1 = state.teams[1].score;
      if ((s0 >= target || s1 >= target) && s0 !== s1) {
        state.phase = "gameover";
        state.winner = s0 > s1 ? 0 : 1;
        state.winReason = `通信控制积分率先达到 ${ Math.max(s0, s1) } / ${target} 分！`;
        pushLog(state, `🏆 通信占点决出胜负：【${state.teams[state.winner].spec.name}】获胜！`);
      }
    }
  }

  // ==================== 智能分步战术敌方 AI 控制器 (runAiSingleStep) ====================
  // 每次调用仅执行 1 个战术动作并返回 true；若本回合所有最优动作执行完毕则返回 false（前端随后自动调用 endTurn）
  function runAiSingleStep(state) {
    if (state.phase !== "play") return false;
    const teamIdx = state.activeTeam;
    const ai = state.teams[teamIdx];
    const enemyHq = state.entities.find(e => e.hp > 0 && e.team !== teamIdx && e.bRole === "hq");
    const myHq = state.entities.find(e => e.hp > 0 && e.team === teamIdx && e.bRole === "hq");
    if (!enemyHq || !myHq) return false;

    recalcPower(state, teamIdx);

    // 挑选朝向最近矿石格或敌方基地延伸的最佳建筑格
    const pickBestBuildHex = (hexes, towardOre = true) => {
      const ores = Object.values(state.tiles).filter(tl => tl.terrain === "tiberium" && !getEntityAt(state, tl.q, tl.r));
      hexes.sort((a, b) => {
        if (towardOre && ores.length > 0) {
          const da = Math.min(...ores.map(o => hexDist(a, o)));
          const db = Math.min(...ores.map(o => hexDist(b, o)));
          if (da !== db) return da - db;
        }
        return hexDist(a, enemyHq) - hexDist(b, enemyHq);
      });
      return hexes[0];
    };

    // 1. 优先使用后手 0 费【后勤物资】
    const coin = ai.hand.find(c => c.cardId === "DERIVED_SUPPLY_COIN");
    if (coin) {
      playHandCard(state, coin.instId);
      return true;
    }

    // 2. 电力维护：低电力或剩余电力 <= 1 时优先拍手牌里的发电站！
    const pwrCard = ai.hand.find(c => c.def.kind === "building" && c.def.powerSupply > 0);
    if (pwrCard && (ai.lowPower || ai.powerSupply - ai.powerDraw <= 1 || ai.turnsTaken === 1)) {
      const chk = canPlayHandCard(state, teamIdx, pwrCard, false);
      if (chk.ok && chk.validHexes?.length) {
        const h = pickBestBuildHex(chk.validHexes, true);
        playHandCard(state, pwrCard.instId, h.q, h.r, false);
        return true;
      }
    }

    // 3. 矿站经济扩张：手牌有矿站且资金 >=4 且可贴矿石格时立即拍矿站！
    const mineCard = ai.hand.find(c => c.def.mustBuildOn === "tiberium" || c.cardId.includes("_mine"));
    if (mineCard && ai.mana >= mineCard.def.cost) {
      const chk = canPlayHandCard(state, teamIdx, mineCard, false);
      if (chk.ok && chk.validHexes?.length) {
        playHandCard(state, mineCard.instId, chk.validHexes[0].q, chk.validHexes[0].r, false);
        return true;
      }
    }

    // 4. 大本营直建生产建筑：T1 优先补兵营/工坊（莱茵优先开重工液压装配厂！）-> T2 中期补重工与 T2 科技！
    const hasInf = hasActiveTechBuilding(state, teamIdx, "infantry");
    const hasVeh = hasActiveTechBuilding(state, teamIdx, "vehicle");
    const hasTech = hasActiveTechBuilding(state, teamIdx, "tech");

    const preferredFirstRole = ai.spec.key === "ST" ? "vehicle" : "infantry";
    if (!hasActiveTechBuilding(state, teamIdx, preferredFirstRole)) {
      const chk = canDirectBuildRole(state, teamIdx, preferredFirstRole);
      if (chk.ok) {
        const h = pickBestBuildHex(chk.hexes, true);
        buildHqTech(state, teamIdx, preferredFirstRole, h.q, h.r);
        return true;
      }
    }
    if (ai.turnsTaken >= 2 && !hasVeh) {
      const chk = canDirectBuildRole(state, teamIdx, "vehicle");
      if (chk.ok && ai.powerSupply - ai.powerDraw >= 2) {
        const h = pickBestBuildHex(chk.hexes, true);
        buildHqTech(state, teamIdx, "vehicle", h.q, h.r);
        return true;
      }
    }
    if (ai.turnsTaken >= 3 && !hasInf) {
      const chk = canDirectBuildRole(state, teamIdx, "infantry");
      if (chk.ok && ai.powerSupply - ai.powerDraw >= 1) {
        const h = pickBestBuildHex(chk.hexes, true);
        buildHqTech(state, teamIdx, "infantry", h.q, h.r);
        return true;
      }
    }
    if (ai.turnsTaken >= 4 && !hasTech && (hasInf || hasVeh) && ai.powerSupply - ai.powerDraw >= 2) {
      const chk = canDirectBuildRole(state, teamIdx, "tech");
      if (chk.ok) {
        const h = pickBestBuildHex(chk.hexes, false);
        buildHqTech(state, teamIdx, "tech", h.q, h.r);
        return true;
      }
    }

    // 5. 场上已有部队先执行走位、英雄技能与集火攻击（为后续部署腾出生产建筑周围空位！）
    const readyUnits = state.entities.filter(e => e.hp > 0 && e.team === teamIdx && (e.movLeft > 0 || e.attacksLeft > 0 || e.freeDriftLeft > 0));
    for (const u of readyUnits) {
      // 英雄主动技优先释放
      if (u.isHero && u.activeSkill && ai.aiDifficulty !== "easy") {
        const hChk = canUseHeroActive(state, u);
        if (hChk.ok) {
          if (hChk.targetMode === "none") {
            useHeroActive(state, u.uid);
            return true;
          } else if (hChk.validHexes?.length) {
            const th = hChk.validHexes[0];
            useHeroActive(state, u.uid, th.q, th.r);
            return true;
          }
        }
      }

      // 战后漂移自动后撤
      if (u.freeDriftLeft > 0) {
        const nbs = getNeighbors(state.map, u.q, u.r).filter(nb => {
          const tl = getTile(state, nb.q, nb.r);
          return tl && tl.terrain !== "ridge" && !getEntityAt(state, nb.q, nb.r);
        });
        if (nbs.length) {
          nbs.sort((a, b) => hexDist(a, myHq) - hexDist(b, myHq));
          moveUnit(state, u.uid, nbs[0].q, nbs[0].r);
          return true;
        } else {
          u.freeDriftLeft = 0;
        }
      }

      // 若当前位置已有高价值可杀/可打目标，直接开火
      const curTargets = getAttackableTargets(state, u);
      if (curTargets.length > 0 && (u.isBuilding || u.movLeft === 0 || hasTrait(u, "anchored"))) {
        curTargets.sort((a, b) => scoreTargetForAi(state, u, b) - scoreTargetForAi(state, u, a));
        executeAttack(state, u.uid, curTargets[0].uid);
        return true;
      }

      // 计算移动+攻击最佳落点
      if (!u.isBuilding && u.movLeft > 0) {
        const reach = getReachableHexes(state, u);
        const candidates = [{ q: u.q, r: u.r, cost: 0 }, ...Array.from(reach.values())];
        let bestHex = null;
        let bestVal = -9999;

        const origQ = u.q, origR = u.r, origMoved = u.movedHexes;
        for (const cand of candidates) {
          u.q = cand.q; u.r = cand.r;
          u.movedHexes = origMoved + hexDist({ q: origQ, r: origR }, cand);

          let score = -hexDist(cand, enemyHq) * 2.2;
          const tl = getTile(state, cand.q, cand.r);
          if (tl?.elevation >= 1) score += 2.5;
          if (tl?.terrain === "ruins") score += 1.8;
          if (tl?.controlId && state.config.victoryMode === "control") score += 7.5;

          const tgs = getAttackableTargets(state, u);
          if (tgs.length > 0) {
            const topTg = tgs.sort((a, b) => scoreTargetForAi(state, u, b) - scoreTargetForAi(state, u, a))[0];
            score += 18 + scoreTargetForAi(state, u, topTg);
          }

          if (score > bestVal) { bestVal = score; bestHex = cand; }
        }
        u.q = origQ; u.r = origR; u.movedHexes = origMoved;

        if (bestHex && (bestHex.q !== u.q || bestHex.r !== u.r)) {
          moveUnit(state, u.uid, bestHex.q, bestHex.r);
          return true;
        }
        // 原地即可攻击
        const afterTargets = getAttackableTargets(state, u);
        if (afterTargets.length > 0) {
          afterTargets.sort((a, b) => scoreTargetForAi(state, u, b) - scoreTargetForAi(state, u, a));
          executeAttack(state, u.uid, afterTargets[0].uid);
          return true;
        }
        // 本回合无法前进也无目标，清空移动防止死循环
        u.movLeft = 0;
      }
    }

    // 6. 出手牌中的强力单位 / 英雄 / 奇谋 / 防御塔（优先支持超限！）
    const playable = [];
    for (const c of ai.hand) {
      if (c.def.kind === "building" && c.def.powerSupply > 0 && ai.powerSupply - ai.powerDraw >= 3) continue;
      const tryOd = c.def.overdriveCost > 0 && ai.mana >= c.def.overdriveCost;
      const chk = canPlayHandCard(state, teamIdx, c, tryOd);
      if (chk.ok) playable.push({ card: c, chk, tryOd });
    }

    if (playable.length > 0) {
      playable.sort((a, b) => b.chk.cost - a.chk.cost);
      const pick = playable[0];
      if (pick.chk.targetMode === "none") {
        playHandCard(state, pick.card.instId, null, null, pick.tryOd);
        return true;
      }
      if (pick.chk.validHexes?.length) {
        const hexes = [...pick.chk.validHexes];
        if (pick.chk.targetMode === "enemy") {
          hexes.sort((a, b) => (getEntityAt(state, a.q, a.r)?.hp || 99) - (getEntityAt(state, b.q, b.r)?.hp || 99));
        } else {
          hexes.sort((a, b) => hexDist(a, enemyHq) - hexDist(b, enemyHq));
        }
        playHandCard(state, pick.card.instId, hexes[0].q, hexes[0].r, pick.tryOd);
        return true;
      }
    }

    // 7. 富余资金释放总部一技能 / 二技能 / 修复受损基地
    if (ai.aiDifficulty !== "easy") {
      for (const skSlot of ["HQ2", "HQ1", "REPAIR"]) {
        const sChk = canUseHqSkill(state, teamIdx, skSlot);
        if (sChk.ok) {
          if (sChk.targetMode === "none") {
            useHqSkill(state, skSlot);
            return true;
          } else if (sChk.validHexes?.length) {
            useHqSkill(state, skSlot, sChk.validHexes[0].q, sChk.validHexes[0].r);
            return true;
          }
        }
      }
    }

    return false;
  }

  function scoreTargetForAi(state, attacker, defender) {
    const prev = previewCombat(state, attacker, defender);
    let s = prev.damage * 2.5 - prev.counterDamage * 1.1;
    if (prev.willKill) s += 16;
    if (defender.bRole === "hq") s += 12;
    if (defender.mustBuildOn === "tiberium") s += 9;
    if (defender.isHero) s += 8;
    return s;
  }

  window.ST_SIM_ENGINE = {
    HEX_DIRS,
    hexKey,
    hexDist,
    getNeighbors,
    createMatch,
    finishMulligan,
    getEntityAt,
    getEntityById,
    getTile,
    getUnitEffectiveAtk,
    getUnitEffectiveArm,
    getUnitEffectiveRange,
    isAnchoredActive,
    isInFrontSynergy,
    canDirectBuildRole,
    buildHqTech,
    recycleBuilding,
    canPlayHandCard,
    playHandCard,
    getReachableHexes,
    moveUnit,
    getAttackableTargets,
    previewCombat,
    executeAttack,
    canUseHqSkill,
    useHqSkill,
    resolvePendingScry,
    canUseHeroActive,
    useHeroActive,
    endTurn,
    runAiSingleStep
  };
})();
