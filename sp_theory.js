// 《深渊：断潮》六边形战棋 SP 模型分评价理论引擎 & 五国平衡性/阵营强度统计模块
// 严格遵循锚点：近战步兵(射1/移2/0甲/无词条)，DMG = max(1, ATK - ARM)，1 SP = 1 HP = 0.5 ATK，SP(C) = 3C + 2 (7费+1, 8费+2)
(function () {

  // 1. 标准费用 -> 模型分预算曲线 SP(C)
  function getStandardBudgetSP(cost) {
    const c = Math.max(0, Number(cost || 0));
    if (c === 0) return 2;          // 0费基准 3(0)+2 = 2 SP
    if (c <= 6) return 3 * c + 2;   // 1费5, 2费8, 3费11, 4费14, 5费17, 6费20
    if (c === 7) return 24;         // 3(7)+2 + 1 单格行动浓缩补贴 = 24 SP
    if (c === 8) return 28;         // 3(8)+2 + 2 单格行动浓缩补贴 = 28 SP
    return 3 * c + 5;               // 9费+ 超限阶梯 (9费32, 10费35, 11费38, 12费41)
  }

  // 标准近战参考白值表 (用于计算跨级/同级 HTK 刀数与一键套用基准)
  const STANDARD_MELEE_ANCHORS = {
    1: { break: { atk: 1, hp: 3, arm: 0 }, tank: null, note: "占点工兵 / 一次性兑子刀口" },
    2: { break: { atk: 2, hp: 4, arm: 0 }, tank: null, note: "全表基准锚点（同类互砍标准 2 刀死）" },
    3: { break: { atk: 3, hp: 5, arm: 0 }, tank: { atk: 2, hp: 4, arm: 1 }, note: "1甲铁卫令2费伤害腰斩(4刀死)" },
    4: { break: { atk: 4, hp: 6, arm: 0 }, tank: { atk: 3, hp: 5, arm: 1 }, note: "第1道质变锁：4攻一刀秒2费满血(4血)" },
    5: { break: { atk: 5, hp: 7, arm: 0 }, tank: { atk: 4, hp: 6, arm: 1 }, note: "第2道质变锁：5攻一刀秒3费无甲(5血)与铁卫(4血1甲)" },
    6: { break: { atk: 6, hp: 8, arm: 0 }, tank: { atk: 4, hp: 5, arm: 2 }, note: "2甲正式常驻，3费及以下近战全员1伤刮痧" },
    7: { break: { atk: 7, hp: 10, arm: 0 }, tank: { atk: 6, hp: 8, arm: 1 }, note: "第3道质变锁：6攻精准一刀秒4费重步(5血1甲)" },
    8: { break: { atk: 7, hp: 7, arm: 2 }, tank: { atk: 6, hp: 9, arm: 2 }, note: "终局清场锁：7攻一刀秒5费主力(6血1甲)" }
  };

  // 双曲线护甲定价
  function calcArmorSP(arm, hp) {
    const a = Math.max(0, Number(arm || 0));
    const h = Math.max(0, Number(hp || 0));
    if (a <= 0) return 0;
    if (a === 1) return h >= 7 ? 4 : 3; // 7血及以上高血胚子受击次数多，按 4 SP 计
    if (a === 2) return 7;              // 双曲线分母放大，定价 7 SP
    return 12 + (a - 3) * 6;            // 3甲及以上突破微缩护甲上限，按 12 SP+ 计
  }

  // 射程面积平方膨胀定价
  function calcRangeSP(rng, hasSetupPenalty = false) {
    const r = Math.max(0, Number(rng || 0));
    let sp = 0;
    if (r <= 1) sp = 0;
    else if (r === 2) sp = 4;   // 覆盖18格且免近战反击
    else if (r === 3) sp = 9;   // 覆盖36格，5费以下禁出
    else if (r === 4) sp = 15;  // 覆盖60格超远压制
    else sp = 22;               // 射程5+ / 全图折射级
    if (hasSetupPenalty && r >= 3) sp -= 2; // 架设/落锚满射程负词条返还 -2 SP
    return sp;
  }

  // 移动力与耦合风筝税定价
  function calcMobilitySP(mov, atk, rng, isBuilding = false) {
    if (isBuilding) return { movSP: -6, kiteSP: 0 }; // 固定建筑完全不可移动，返还 6 SP 预算
    const m = Math.max(0, Number(mov ?? 2));
    const a = Math.max(0, Number(atk ?? 0));
    const r = Math.max(1, Number(rng ?? 1));

    let movSP = 0;
    if (m === 0) movSP = -6;
    else if (m === 1) movSP = -3;                // 重型迟缓返还 3 SP
    else if (m === 2) movSP = 0;                 // 步兵标准移速基准
    else if (m === 3) movSP = a <= 2 ? 2 : 4;    // 低攻斥候2SP，中高攻4SP
    else if (m === 4) movSP = a <= 2 ? 4 : 6;    // 高速穿插 4~6 SP
    else movSP = 8;                              // 5移极速飙车 8 SP

    // 耦合惩罚：凡同时具备「射程 ≥ 2」与「移动 ≥ 3」加收 +2 SP 风筝税！
    const kiteSP = (r >= 2 && m >= 3) ? 2 : 0;
    return { movSP, kiteSP };
  }

  // 词条与机制估值字典（严格对标用户扣模表：真伤2、破甲3、贯通2.5~5、六格溅射3/5、1盾=1SP）
  const TRAIT_SP_WEIGHTS = {
    thermalCut:   { sp: 4.5, label: "热能真伤+破拆(+4.5)" },   // 无视全甲2SP + 对车/建筑巨额加伤2.5SP
    railPierce:   { sp: 3.5, label: "超速穿盾穿甲(+3.5)" },    // 穿盾破掩体 + 重甲/建筑增伤
    spotMark:     { sp: 2.5, label: "观测标记增伤(+2.5)" },    // 团队增伤破掩体乘区(近似破甲)
    frontSynergy: { sp: 2.0, label: "战线协同增益(+2)" },
    railMove:     { sp: 2.5, label: "全基建窄轨瞬移(+2.5)" },
    mistGen:      { sp: 2.0, label: "寒雾排烟减伤(+2)" },
    anchored:     { sp: 2.0, label: "稳固落锚减伤(-1受击/-2反击)(+2)" },
    marchShield:  { sp: 2.5, label: "行军蓄能(+2盾)(+2.5)" },
    enterShield2: { sp: 2.0, label: "进场+2盾(+2)" },
    welder:       { sp: 5.0, label: "焊修回血补盾+牵引1移(+5)" },
    zoc:          { sp: 3.5, label: "ZOC强制停步+分担(+3.5)" },
    sonic2:       { sp: 3.5, label: "整轴隔空贯穿2(+3.5)" },   // 优于紧贴1格贯通(2.5SP)
    sonic3:       { sp: 5.0, label: "整轴隔空贯穿3~5(+5)" },
    ceramic:      { sp: 3.5, label: "陶瓷偏转减2伤(+3.5)" },
    cleanAura:    { sp: 3.0, label: "移动铺净空力场(+3)" },
    knockback:    { sp: 3.0, label: "震荡击退碰撞双响(+3)" },
    camo:         { sp: 4.0, label: "跨回合迷彩+破隐背刺(+4)" },
    highSpeedRaid:{ sp: 2.5, label: "高速破袭+2/+3伤(+2.5)" },
    drift1:       { sp: 2.5, label: "战后漂移脱离(+2.5)" },
    empHit:       { sp: 3.0, label: "命中瘫痪漏电(+3)" },
    burn1:        { sp: 2.5, label: "持续引燃真伤(+2.5)" },
    burn2:        { sp: 4.5, label: "白磷二阶烈焰(+4.5)" },
    emberPop:     { sp: 3.5, label: "余烬增伤+六格炸团(+3.5)" },
    oilDeath:     { sp: 4.0, label: "亡语六格2伤殉爆引燃(+4)" }, // 对标六格2伤爆破
    startDose1:   { sp: 1.0, label: "天生剂量(含反噬对冲)(+1)" },
    rapid1:       { sp: 1.5, label: "落地即动1格(+1.5)" },
    rapid2:       { sp: 2.5, label: "迅捷出击2格(+2.5)" },
    blitz:        { sp: 4.5, label: "落地冲锋即攻(+4.5)" },
    hover:        { sp: 1.5, label: "悬浮免高差(+1.5)" },
    flyRidge:     { sp: 3.5, label: "飞越岩脊山脉(+3.5)" },
    airdrop:      { sp: 2.5, label: "全图火标/前线空降(+2.5)" },
    antiInf1:     { sp: 1.0, label: "反步兵+1(+1)" },
    antiVeh2:     { sp: 1.5, label: "反载具+2(+1.5)" },
    siege3:       { sp: 1.5, label: "攻城破拆+3(+1.5)" },
    siege5:       { sp: 2.5, label: "重型破拆+5(+2.5)" },
    ignoreCover:  { sp: 1.5, label: "曲射碎掩体(+1.5)" }
  };

  // 内置特殊卡牌（经济基建、战术奇谋、英雄额外光环）精准等效 SP 补充估值
  const SPECIAL_CARD_BONUS = {
    // 经济与功能建筑等效战略价值
    GDI_01_powerPlant: { sp: 5.5, label: "+4供电&窄轨节点(+5.5)" },
    ST_01_powerPlant:  { sp: 6.0, label: "+4供电&进场1盾(+6)" },
    ZOCOM_01_powerPlant:{ sp: 6.0, label: "+4供电&退场净空(+6)" },
    NOD_01_powerPlant: { sp: 6.0, label: "+4供电&回收送迷彩(+6)" },
    BH_01_powerPlant:  { sp: 5.5, label: "+4供电&被拆引燃(+5.5)" },

    GDI_02_mine:       { sp: 8.5, label: "+3上限/+1产出&窄轨护矿(+8.5)" },
    ST_02_mine:        { sp: 7.0, label: "+3上限/+1每轮产出(+7)" },
    ZOCOM_02_mine:     { sp: 7.0, label: "+3上限/+1每轮产出(+7)" },
    NOD_02_mine:       { sp: 7.0, label: "+3上限/+1每轮产出(+7)" },
    BH_02_mine:        { sp: 7.0, label: "+3上限/+1每轮产出(+7)" },

    GDI_EX2_railSwitch:{ sp: 4.5, label: "免电前线瞬移跳板&协同锚(+4.5)" },
    ST_EX2_shieldPylon:{ sp: 5.5, label: "每轮周围机甲自动+1盾(+5.5)" },
    ZOCOM_EX2_tuningPylon:{ sp: 5.5, label: "常驻净空&环形3伤声波折射(+5.5)" },

    // 特定单位未包含在通用词条里的独立特效分
    GDI_03_fubukiAntiAir: { sp: 4.0, label: "4格防空自动拦截4伤(-2电)(+4)" },
    GDI_07_guardTank:     { sp: 2.5, label: "替相邻步兵分担2远程伤(+2.5)" },
    GDI_09_cryoMortar:    { sp: 3.0, label: "对标记4射程+2伤不耗标(+3)" },
    GDI_10_juggernaut:    { sp: 3.0, label: "对标记六格3伤溅射(+3)" },
    GDI_11_himuroAkane:   { sp: 6.0, label: "进场2格5真伤冲锋+全场光环(+6)" },
    ST_06_badgerDriller:  { sp: 3.0, label: "进场自带+3护盾(+3)" },
    ST_08_klaraWeiss:     { sp: 3.5, label: "相邻机甲+2血上限&多焊1盾(+3.5)" },
    ST_09_bulwarkWalker:  { sp: 5.5, label: "进场+4盾&1环群体绝缘(+5.5)" },
    ZOCOM_04_ceramicGuard:{ sp: 2.5, label: "力场/高地+1攻+1射程(+2.5)" },
    ZOCOM_07_xuanwuCarrier:{ sp: 2.0, label: "命中横向拨敌入正轴(+2)" },
    ZOCOM_08_linTingxue:  { sp: 4.0, label: "音叉友军贯穿+1&延距2格(+4)" },
    ZOCOM_09_redstarHazmat:{ sp: 3.0, label: "进场3格净空&反击击退(+3)" },
    ZOCOM_11_huoZhenyue:  { sp: 5.0, label: "全场净空友军+2攻光环(+5)" },
    NOD_03_laserTower:    { sp: 1.5, label: "命中载具减速(-2电)(+1.5)" },
    NOD_07_mirageHover:   { sp: 2.5, label: "孤立+2伤&漂移撒信标(+2.5)" },
    NOD_09_coldchainJammer:{ sp: 3.5, label: "3格压电易伤光环&破甲封技(+3.5)" },
    NOD_10_prismCoastalGun:{ sp: 6.0, label: "信标/迷彩旁全图无限射程无反击(+6)" },
    NOD_11_kuzeMio:       { sp: 5.0, label: "登场瘫痪3格电塔&策反火控(+5)" },
    NOD_EX2_wiretapDrone: { sp: 3.5, label: "移动信标&贴敌矿每轮偷1费(+3.5)" },
    BH_03_mimicTower:     { sp: 3.0, label: "踏入射程自动3伤引燃迎击(+3)" },
    BH_07_firelineTank:   { sp: 2.0, label: "双目标漫延引燃(+2)" },
    BH_11_oliviaSterling: { sp: 4.5, label: "全场敌军灼烧+1真伤光环(+4.5)" },
    BH_EX2_cinderBreacher:{ sp: 3.5, label: "主动六格6真伤白磷自爆(+3.5)" },

    // v3.6 新增 20 张单位专属特效补充估值
    GDI_EX5_whiteFoxCar:  { sp: 3.0, label: "回合末自动远程挂观测标记(+3)" },
    GDI_EX6_magmaDriller: { sp: 2.0, label: "亡语蒸汽寒雾掩护(+2)" },
    GDI_EX7_yataFortress: { sp: 3.5, label: "自身即算移动窄轨站点(+3.5)" },
    ST_EX4_welderSwarm:   { sp: 2.0, label: "进场为邻格焊+2护盾(+2)" },
    ST_EX6_boarRammer:    { sp: 2.5, label: "近战液压顺劈2伤(+2.5)" },
    ST_EX7_atlasTripod:   { sp: 3.0, label: "进场自带+3护盾(+3)" },
    ZOCOM_EX4_sonarRaider:{ sp: 1.5, label: "进场邻格排雷反隐(+1.5)" },
    NOD_EX4_cyberHacker:  { sp: 3.0, label: "命中削减1点护甲[破甲1](+3)" },
    NOD_EX7_mirageRelay:  { sp: 4.5, label: "进场双信标&信标旁敌受击+2(+4.5)" },
    BH_EX5_salamanderFlame:{ sp: 3.0, label: "近战烈焰顺劈双格引燃(+3)" },
    BH_EX6_purifierMech:  { sp: 4.0, label: "回合末1环1真伤自动烤火(+4)" }
  };

  // 战术奇谋与指挥官觉醒等效模型分拆解表
  const SPELL_SP_TABLE = {
    GDI_12_smokeVolley:     { sp: 4.5, parts: ["3连格寒雾远程-2伤(+3.5)", "近战出雾+1移(+1)"] },
    GDI_13_frostMinefield:  { sp: 8.5, parts: ["双隐形诡雷各5真伤(+6)", "强制停步+自动挂标记(+2.5)"] },
    GDI_14_whiteTowerOverload:{ sp: 9.5, parts: ["2伤/拆塔4伤瘫痪(+3.5)", "破甲2(+3)", "挂标记+抽1牌(+3)"] },
    GDI_15_crimsonOffensive:{ sp: 29.0, parts: ["全军+3攻/+2移免地形(+20)", "首次击杀再动刷新(+9)"] },
    GDI_EX1_kazamaAwakened: { sp: 22.0, parts: ["基地+6血&4攻3射标记炮(+14)", "双总部技能永久升阶(+8)"] },
    GDI_EX3_avalancheBarrage:{ sp: 18.0, parts: ["全图标记目标各5伤曲射(+14)", "落点铺满寒雾(+4)"] },

    ST_12_armorPlate:       { sp: 4.5, parts: ["瞬时+3反应护盾(+3)", "净化破甲与燃烧(+1.5)"] },
    ST_13_faradayScreen:    { sp: 10.5, parts: ["1环群体回2血+1盾(+5)", "群体电磁绝缘(+2.5)", "罩机甲抽1牌(+3)"] },
    ST_14_railVolley:       { sp: 12.0, parts: ["高攻落锚/带盾机甲白嫖满额一炮(均6~9伤)(+12)"] },
    ST_15_ironFront:        { sp: 31.0, parts: ["全军+4巨盾(含建筑)(+16)", "机甲+2攻+1移且移动保落锚(+15)"] },
    ST_EX1_adeleAwakened:   { sp: 25.0, parts: ["基地+8血&5攻4射穿甲炮(+17)", "双总部技能升阶(+8)"] },
    ST_EX3_hydraulicRam:    { sp: 14.5, parts: ["+4护盾(+4)", "2格冲锋+护盾值范围爆发(+10.5)"] },

    ZOCOM_12_cleanBeacon:   { sp: 4.5, parts: ["2格灭火清雾反隐(+2.5)", "力场回血&增幅声波(+2)"] },
    ZOCOM_13_sweepWave:     { sp: 7.5, parts: ["直线2格2伤+清雷清信标(+3.5)", "碰撞双响真伤+回1费(+4)"] },
    ZOCOM_14_chainPulse:    { sp: 9.5, parts: ["3点无反击伤(+4.5)", "封主动技+破落锚+破迷彩(+5)"] },
    ZOCOM_15_redEncirclement:{ sp: 32.0, parts: ["全军+3攻+1移(+15)", "全员重置白瓷偏转+贯穿3(+17)"] },
    ZOCOM_EX1_shenAwakened: { sp: 22.5, parts: ["基地+6血&4攻3射贯穿炮(+14.5)", "双总部技能升阶(+8)"] },
    ZOCOM_EX3_faultDetonation:{ sp: 19.0, parts: ["连通净空力场全体4真伤+震退(+19)"] },

    NOD_12_mistBeacon:      { sp: 5.0, parts: ["跨回合真迷彩+1移(+3)", "全图导引海雾信标(+2)"] },
    NOD_13_surgeDrive:      { sp: 6.5, parts: ["+2移+临时战后漂移(+4)", "可控滤抽1牌防疲劳(+2.5)"] },
    NOD_14_gridBlackout:    { sp: 9.0, parts: ["2伤+断电瘫痪锁科技(+4.5)", "漏电+3易伤+触发被动抽牌/回费(+4.5)"] },
    NOD_15_shoreBarrage:    { sp: 27.0, parts: ["全场敌建筑与重甲4伤无反击(+18)", "全数敌发电站瘫痪断电(+9)"] },
    NOD_EX1_shiomiAwakened: { sp: 22.0, parts: ["基地+6血&4攻4射激光炮(+14)", "双总部技能升阶(+8)"] },
    NOD_EX3_holoDecoy:      { sp: 11.0, parts: ["双卡位幻影阻挡(+4)", "亡语反瘫痪攻击者+留双信标(+7)"] },

    BH_12_supplyPod:        { sp: 4.5, parts: ["+1临时费 或 回3血+1攻免剂量反噬(+4.5)"] },
    BH_13_fireCorridor:     { sp: 7.5, parts: ["3连格清雾碎掩体+1伤(+3)", "群体挂火/二段直升白磷(+4.5)"] },
    BH_14_doseFour:         { sp: 11.0, parts: ["直升2阶剂量(+3攻+1移)(+6)", "额外攻击1次(-2血与反噬对冲后+5)"] },
    BH_15_fleetCarpet:      { sp: 31.0, parts: ["9格走廊5点真伤(+18)", "群体直挂二阶白磷烈焰(+13)"] },
    BH_EX1_evelynAwakened:  { sp: 23.0, parts: ["基地+6血&4攻3射白磷炮(+14.5)", "双技能升阶免剂量自损(+8.5)"] },
    BH_EX3_flareDrop:       { sp: 11.5, parts: ["全图盲投反隐挂火(+5.5)", "全军空降敌后跳板(+6)"] },

    // v3.6 新增 5 张进阶流派奇谋估值
    GDI_EX8_militaryTrain:  { sp: 7.5, parts: ["抽1牌(+3)", "回3血+赋予窄轨急行与+1攻(+4.5)"] },
    ST_EX8_reactorVent:     { sp: 6.5, parts: ["净赚+1临时费跳科技(+3.5)", "机甲+2护盾(-建筑2血对冲后+3)"] },
    ZOCOM_EX8_porcelainMatrix:{ sp: 8.5, parts: ["目标及邻格重置白瓷偏转+1攻(+5.5)", "抽1牌(+3)"] },
    NOD_EX8_blackMarketSiphon:{ sp: 7.5, parts: ["按信标/断电数瞬间爆+1~3费(+4.5)", "抽1牌(+3)"] },
    BH_EX8_combatSedative:  { sp: 7.5, parts: ["全军免除当轮剂量反噬+狂战士回2血(+4.5)", "抽1牌(+3)"] }
  };

  // ==================== 单卡 SP 精确核算主函数 ====================
  function evaluateCardSP(compiledCard, factionKey) {
    const cost = Math.max(0, Number(compiledCard.cost ?? 0));
    const budgetSP = getStandardBudgetSP(cost);
    const parts = [];
    const redFlags = [];

    // 1. 奇谋与觉醒卡分支
    if (compiledCard.kind === "spell" || compiledCard.kind === "awakening") {
      let actualSP = 0;
      if (compiledCard.isUserAdded && compiledCard.simSpell) {
        const pwr = Number(compiledCard.simSpell.power || 4);
        const tpl = compiledCard.simSpell.template;
        if (tpl === "dmg_single") { actualSP = pwr * 2; parts.push(`🎯单体打击${pwr}伤 (+${actualSP})`); }
        else if (tpl === "aoe_ring") { actualSP = pwr * 3.2; parts.push(`💥七格范围轰炸${pwr}伤 (+${actualSP.toFixed(1)})`); }
        else if (tpl === "buff_ally") { actualSP = pwr * 1.5 + 3; parts.push(`⚡友军回血加盾强化 (+${actualSP.toFixed(1)})`); }
        else if (tpl === "buff_all") { actualSP = pwr * 5 + 6; parts.push(`🚩全场部队集体增益 (+${actualSP.toFixed(1)})`); }
        else { actualSP = 6; parts.push(`🗺️铺设战场地形 (+6)`); }
      } else if (compiledCard.spellSpOverride !== undefined && compiledCard.spellSpOverride !== null) {
        actualSP = Number(compiledCard.spellSpOverride);
        const ovParts = Array.isArray(compiledCard.spellPartsOverride) ? compiledCard.spellPartsOverride : (SPELL_SP_TABLE[compiledCard.id]?.parts || []);
        ovParts.forEach(p => parts.push(p));
      } else if (SPELL_SP_TABLE[compiledCard.id]) {
        const preset = SPELL_SP_TABLE[compiledCard.id];
        actualSP = preset.sp;
        preset.parts.forEach(p => parts.push(p));
      } else {
        actualSP = budgetSP * 1.25;
        parts.push(`✨战术指令综合收益 (+${actualSP.toFixed(1)})`);
      }

      const ratioPct = Math.round((actualSP / budgetSP) * 100);
      return buildFinalEvalObject(compiledCard, factionKey, cost, actualSP, budgetSP, ratioPct, parts, redFlags, null);
    }

    // 2. 单位、英雄与建筑分支
    const atk = Math.max(0, Number(compiledCard.atk || 0));
    const hp = Math.max(0, Number(compiledCard.hp || 0));
    const arm = Math.max(0, Number(compiledCard.arm || 0));
    const rng = Math.max(0, Number(compiledCard.rng || 0));
    const mov = Math.max(0, Number(compiledCard.mov || 0));
    const isBld = compiledCard.kind === "building" || compiledCard.role !== undefined;

    // (a) 攻防血白值
    const atkSP = atk * 2;
    const hpSP = hp * 1;
    const armSP = calcArmorSP(arm, hp);

    if (atkSP > 0) parts.push(`⚔️攻${atk} (+${atkSP})`);
    if (hpSP > 0) parts.push(`❤️血${hp} (+${hpSP})`);
    if (armSP > 0) parts.push(`🛡️甲${arm}${arm === 1 && hp >= 7 ? "·高血胚" : arm >= 2 ? "·双曲线" : ""} (+${armSP})`);

    // (b) 空间扣模：射程 + 移速 + 风筝税
    const hasSetupPenalty = compiledCard.id === "ST_10_anvilRailgun" || compiledCard.id === "ST_11_hildeKrupp";
    const rngSP = (atk > 0) ? calcRangeSP(rng, hasSetupPenalty) : 0;
    if (rngSP !== 0) {
      parts.push(`🎯射程${rng}${hasSetupPenalty ? "(落锚架设-2)" : ""} (${rngSP > 0 ? "+" : ""}${rngSP})`);
    }

    let movSP = 0, kiteSP = 0;
    if (!isBld) {
      const mRes = calcMobilitySP(mov, atk, rng, false);
      movSP = mRes.movSP;
      kiteSP = mRes.kiteSP;
      if (movSP !== 0) parts.push(`👟移速${mov} (${movSP > 0 ? "+" : ""}${movSP})`);
      if (kiteSP > 0) parts.push(`⚠️风筝税[射≥2且移≥3] (+${kiteSP})`);
    } else if (atk > 0) {
      // 固定防御塔：不可移动返还 -6 SP，耗电 -2 SP
      movSP = -6;
      parts.push(`🏰固定炮台不可移动 (-6)`);
    }

    // (c) 词条、特殊光环与英雄主动技
    let traitSP = 0;
    const traits = compiledCard.simTraits || [];
    for (const tid of traits) {
      const meta = TRAIT_SP_WEIGHTS[tid];
      if (meta) {
        traitSP += meta.sp;
        parts.push(`✨${meta.label}`);
      }
    }

    const specBonus = SPECIAL_CARD_BONUS[compiledCard.id];
    if (specBonus) {
      let spVal = specBonus.sp;
      let spLbl = specBonus.label;
      const effStr = String(compiledCard.effect || "");
      // 动态感知 v2.0 平衡方案对特殊机制射程/护盾的调整，确保改前/改后实时核算 100% 精确一致
      if (compiledCard.id === "GDI_07_guardTank" && arm <= 1) {
        spVal += 1.5;
        spLbl = "协同分担2伤&进场+2盾(+4)";
      } else if (compiledCard.id === "GDI_09_cryoMortar" && !effStr.includes("提升至 4 格")) {
        spVal = 1.5;
        spLbl = "对标记+2伤不耗标(+1.5)";
      } else if (compiledCard.id === "ZOCOM_04_ceramicGuard" && !effStr.includes("射程提升至 3 格")) {
        spVal = 1.5;
        spLbl = "力场内+1攻(+1.5)";
      } else if (compiledCard.id === "ZOCOM_08_linTingxue" && effStr.includes("延长 1 格")) {
        spVal = 2.5;
        spLbl = "音叉友军贯穿+1&延距1格(+2.5)";
      } else if (compiledCard.id === "NOD_10_prismCoastalGun" && !effStr.includes("无限射程")) {
        spVal = 3.0;
        spLbl = "信标折射(最大射4)&无反击(+3)";
      }
      traitSP += spVal;
      parts.push(`🎖️${spLbl}`);
    }

    if (compiledCard.activeSkill) {
      const actNet = Math.max(2.5, 5.5 - Number(compiledCard.activeSkill.cost || 2) * 0.8);
      const roundedAct = Math.round(actNet * 2) / 2;
      traitSP += roundedAct;
      parts.push(`★主动技【${compiledCard.activeSkill.name}】(+${roundedAct})`);
    }

    const actualSP = Math.max(1, Math.round((atkSP + hpSP + armSP + rngSP + movSP + kiteSP + traitSP) * 10) / 10);

    // (d) 理论红线与生态位检测
    if (!isBld && cost <= 4 && arm >= 2 && mov >= 2) {
      redFlags.push("🚫 触犯红线：≤4费常速单位下放 2 甲（令前期 3 攻及以下近战锁入 1 伤刮痧）");
    }
    if (!isBld && cost < 5 && rng >= 3) {
      redFlags.push("🚫 触犯红线：5 费以下机动单位拥有射程 ≥3（覆盖 36 格，空间压制越级）");
    }
    if (arm >= 3) {
      redFlags.push("⚠️ 突破微缩护甲上限：护甲达 3 点（超出 0~2 微缩护甲天花板）");
    }
    if (kiteSP > 0) {
      redFlags.push("⚡ 触发风筝税：同时具备射程≥2 与 移动≥3（无损拉扯短腿近战）");
    }
    if (!isBld && rng === 1 && atk > 0 && (hp - atk) <= 2 && !traits.includes("camo") && !traits.includes("enterShield2") && compiledCard.id !== "ST_06_badgerDriller") {
      redFlags.push("⚠️ 近战反击死锁风险：射程1且血攻差偏薄，在无限全额反击规则下先手易吃亏");
    }

    // (e) 交火刀数 (HTK) 校验：对比池内同级标准单位 (及理论锚点)
    let htkInfo = null;
    if (!isBld && atk > 0) {
      const peerHp = cost <= 2 ? 8 : cost <= 4 ? 10 : 14;
      const peerArm = cost <= 2 ? 1 : 2;
      const isTrue = traits.includes("thermalCut");
      const effDmg = isTrue ? atk : Math.max(1, atk - peerArm);
      const hitsToKillPeer = Math.ceil(peerHp / effDmg);

      const anchorKey = Math.min(8, Math.max(1, cost));
      const anc = STANDARD_MELEE_ANCHORS[anchorKey]?.break || { atk: 2, hp: 4, arm: 0 };
      const dmgToAnchor = isTrue ? atk : Math.max(1, atk - anc.arm);
      const htkAnchor = Math.ceil(anc.hp / dmgToAnchor);

      htkInfo = {
        hitsToKillPeer,
        htkAnchor,
        rawPanelSP: atkSP + hpSP + armSP,
        spatialSP: rngSP + movSP + kiteSP,
        mechSP: traitSP
      };
    }

    const ratioPct = Math.round((actualSP / budgetSP) * 100);
    return buildFinalEvalObject(compiledCard, factionKey, cost, actualSP, budgetSP, ratioPct, parts, redFlags, htkInfo);
  }

  function buildFinalEvalObject(card, factionKey, cost, actualSP, budgetSP, ratioPct, parts, redFlags, htkInfo) {
    // 池内全游戏基准水位约为理论 3C+2 锚点的 ~2.45 倍（因为现行全游戏基础底盘是 2费3攻8血1甲射2移3 ≈ 29~31 SP）
    // 我们同时提供【理论绝对倍率】与【池内同费生态位评级】！
    const expectedPoolSP = cost === 0 ? 4.5
                         : cost === 1 ? 11.5
                         : cost === 2 ? 27.5
                         : cost === 3 ? 31.5
                         : cost === 4 ? 36.0
                         : cost === 5 ? 40.5
                         : cost === 6 ? 44.0
                         : cost === 7 ? 50.0
                         : 56.0;

    const poolDiffPct = Math.round(((actualSP - expectedPoolSP) / expectedPoolSP) * 100);

    let verdict = { text: "⚖️ 池内合模", cls: "sp-balanced" };
    if (poolDiffPct >= 16) verdict = { text: `🔥 池内超模 (+${poolDiffPct}%)`, cls: "sp-over" };
    else if (poolDiffPct >= 7) verdict = { text: `📈 偏强优模 (+${poolDiffPct}%)`, cls: "sp-strong" };
    else if (poolDiffPct <= -15) verdict = { text: `⚠️ 池内亏模 (${poolDiffPct}%)`, cls: "sp-under" };
    else if (poolDiffPct <= -7) verdict = { text: `📉 略微偏弱 (${poolDiffPct}%)`, cls: "sp-weak" };

    const theoryComment = generateCardTheoryProse(card, cost, actualSP, budgetSP, ratioPct, poolDiffPct, redFlags, htkInfo);

    return {
      cost,
      actualSP,
      budgetSP,
      diffSP: Math.round((actualSP - budgetSP) * 10) / 10,
      ratioPct,
      expectedPoolSP,
      poolDiffPct,
      verdict,
      parts,
      redFlags,
      htkInfo,
      theoryComment
    };
  }

  // 生成针对每张单卡的「SP 理论分值与生态位诊断描述」
  function generateCardTheoryProse(card, cost, actualSP, budgetSP, ratioPct, poolDiffPct, redFlags, htkInfo) {
    const baseHeader = `【理论核算 ${actualSP} SP ｜ ${cost}费标准锚点 ${budgetSP} SP（约为小整数基准表的 ${(actualSP / budgetSP).toFixed(1)} 倍，池内同费对比 ${poolDiffPct >= 0 ? "+" : ""}${poolDiffPct}%）】`;

    if (card.kind === "spell" || card.kind === "awakening") {
      if (cost === 0) {
        return `${baseHeader} 0 费奇谋不占当轮主费即可凭空赚取 ${actualSP} SP 节奏差，边际转化率极高。`;
      }
      if (cost >= 8) {
        return `${baseHeader} 终局清场奇谋：依靠全场多目标乘区将单卡价值放大至 ${actualSP} SP，承担打破后期棋盘拥堵的胜负手职责。`;
      }
      return `${baseHeader} 按 1伤≈1.5~2SP、破甲=3SP、抽牌=3SP 折算，该指令无需生产建筑前置即可即时投射 ${actualSP} SP 战术价值。`;
    }

    if (card.kind === "building") {
      if (card.mustBuildOn === "tiberium" || card.id.includes("_mine")) {
        return `${baseHeader} 15HP 纯血牛底盘价值 15 SP，虽无护甲，但在现行攻击曲线下敌方 T1 需围殴 3~4 刀才能拆毁（契合热能/巨钻攻城兵生态位）。`;
      }
      if ((card.powerSupply || 0) > 0) {
        return `${baseHeader} 1 费支撑全套 T1 科技供电（+4电），其中耐久与护甲/护盾直接决定防快攻偷电的容错率。`;
      }
      return `${baseHeader} 固定防御工事通过「移动力 0 (-6 SP)」与耗电换取高额射程与防守面，阵地性价比${poolDiffPct >= 0 ? "优异" : "中规中矩"}。`;
    }

    // 作战单位与英雄精细评价
    const notes = [];
    if (htkInfo) {
      notes.push(`白值面板 ${htkInfo.rawPanelSP} SP + 空间机动 ${htkInfo.spatialSP >= 0 ? "+" : ""}${htkInfo.spatialSP} SP + 机制词条 +${htkInfo.mechSP} SP`);
      if (htkInfo.hitsToKillPeer >= 4) {
        notes.push(`同阶互打需 ${htkInfo.hitsToKillPeer} 刀才死（显著慢于理论最优 HTK=2 两刀互杀节奏，易造成前排堵格）`);
      } else if (htkInfo.hitsToKillPeer <= 2) {
        notes.push(`同阶交火 ${htkInfo.hitsToKillPeer} 刀决胜，高度契合 HTK=2 爽快破阵标准`);
      } else {
        notes.push(`同阶交火约 ${htkInfo.hitsToKillPeer} 刀击杀`);
      }
    }

    if (redFlags.some(f => f.includes("≤4费常速单位下放 2 甲"))) {
      notes.push(`⚠️ 持有 4 费常速 2 甲（7 SP 双曲线高权重），令敌方 2~3 费普通部队陷入 1~2 伤刮痧，是拉高本阵营前期硬度的关键超模点`);
    }
    if (redFlags.some(f => f.includes("射程 ≥3"))) {
      notes.push(`⚠️ 在 ${cost} 费即解锁射程 3（9 SP 面积膨胀权重），白嫖极大无反击安全开火区`);
    }
    if (card.rng === 1) {
      notes.push(`作为射程 1 近战单位少占 4~6 SP 射程与风筝预算，在全员射2移3环境里极依赖破甲/真伤/迷彩或「夹击免反击」规则补偿`);
    } else if (card.rng >= 2 && card.mov >= 3) {
      notes.push(`兼具射程 ${card.rng} 与移速 ${card.mov}（含 +2 SP 风筝税），走A拉扯能力极强`);
    }

    return `${baseHeader} ${notes.join("；")}。`;
  }

  // ==================== 全局平衡性与五国阵营强度统计引擎 ====================
  function computeFullBalanceReport() {
    const factionsReport = [];
    let allDeckUnits = [];
    let totalRedFlags = { armor2Under4: [], range3Under5: [], armor3OverCap: [], kiteTaxCount: 0, kiteDeckCopies: 0 };

    const factionKeys = ["GDI", "ST", "ZOCOM", "NOD", "BH"];
    for (const fk of factionKeys) {
      const spec = window.ST_WORKBENCH.getEffectiveFactionSpec(fk, true);
      let deckTotalCards = 0;
      let deckTotalCost = 0;
      let deckTotalSP = 0;
      let deckBudgetSP = 0;
      let unitCopies = 0;
      let sumPanelSP = 0, sumSpatialSP = 0, sumMechSP = 0;
      let sumHtkPeer = 0, htkCount = 0;
      let armor2Copies = 0;
      let fViolations = [];

      const evaluatedCards = spec.cards.map(c => {
        const ev = evaluateCardSP(c, fk);
        if (c.count > 0) {
          deckTotalCards += c.count;
          deckTotalCost += c.cost * c.count;
          deckTotalSP += ev.actualSP * c.count;
          deckBudgetSP += ev.budgetSP * c.count;
          if (!c.id.includes("_mine") && c.arm >= 2) armor2Copies += c.count;

          if ((c.kind === "unit" || c.kind === "hero") && ev.htkInfo) {
            unitCopies += c.count;
            sumPanelSP += ev.htkInfo.rawPanelSP * c.count;
            sumSpatialSP += ev.htkInfo.spatialSP * c.count;
            sumMechSP += ev.htkInfo.mechSP * c.count;
            sumHtkPeer += ev.htkInfo.hitsToKillPeer * c.count;
            htkCount += c.count;
            allDeckUnits.push({ faction: spec.name, card: c, ev });
          }

          const isCombatUnit = c.kind === "unit" || c.kind === "hero";
          if (isCombatUnit && c.cost <= 4 && c.arm >= 2 && c.mov >= 2) {
            totalRedFlags.armor2Under4.push(`${spec.name}·${c.name}(${c.cost}费${c.arm}甲)`);
            fViolations.push(`${c.name}: ≤4费常速2甲`);
          }
          if (isCombatUnit && c.cost < 5 && c.rng >= 3) {
            totalRedFlags.range3Under5.push(`${spec.name}·${c.name}(${c.cost}费射${c.rng})`);
            fViolations.push(`${c.name}: <5费射程${c.rng}`);
          }
          if (isCombatUnit && c.arm >= 3) {
            totalRedFlags.armor3OverCap.push(`${spec.name}·${c.name}(${c.arm}甲)`);
            fViolations.push(`${c.name}: ${c.arm}甲超上限`);
          }
          if (isCombatUnit && c.rng >= 2 && c.mov >= 3) {
            totalRedFlags.kiteTaxCount++;
            totalRedFlags.kiteDeckCopies += c.count;
          }
        }
        return { card: c, ev };
      });

      // 大本营直建科技树与技能加成评分
      const hqBonus = fk === "ZOCOM" ? 11.5
                    : fk === "ST" ? 11.0
                    : fk === "GDI" ? 10.5
                    : fk === "BH" ? 8.5
                    : 8.0;

      // 消除 3C+2 常数项截距偏差的真实【锚点溢模倍率】 = 卡组总实际SP / 卡组总标准预算SP
      const budgetMult = deckBudgetSP > 0 ? (deckTotalSP / deckBudgetSP) : 1.0;
      const spPerCost = deckTotalCost > 0 ? (deckTotalSP / deckTotalCost) : 0;
      const avgUnitPanel = unitCopies > 0 ? (sumPanelSP / unitCopies) : 0;
      const avgUnitSpatial = unitCopies > 0 ? (sumSpatialSP / unitCopies) : 0;
      const avgUnitMech = unitCopies > 0 ? (sumMechSP / unitCopies) : 0;
      const avgHtk = htkCount > 0 ? (sumHtkPeer / htkCount) : 3.0;

      // 综合实战统治力指数：以【锚点溢模倍率 × 25】为核心底座，结合高甲密度红利与大本营直建科技/被动强度
      const armorDensityBonus = Math.min(4.5, armor2Copies * 0.45);
      const powerScore = Math.round((budgetMult * 26 + armorDensityBonus + hqBonus) * 10) / 10;

      // 找出该国最超模 MVP 单卡与相对短板卡
      const deckUnitEvals = evaluatedCards.filter(x => x.card.count > 0);
      deckUnitEvals.sort((a, b) => b.ev.poolDiffPct - a.ev.poolDiffPct);
      const topMvp = deckUnitEvals.slice(0, 2);
      const weakest = deckUnitEvals[deckUnitEvals.length - 1];

      factionsReport.push({
        key: fk,
        name: spec.name,
        fullName: spec.fullName,
        accent: spec.accent,
        emblem: spec.emblem,
        commanderName: spec.commanderName,
        deckTotalCards,
        deckTotalCost,
        deckTotalSP: Math.round(deckTotalSP * 10) / 10,
        deckBudgetSP: Math.round(deckBudgetSP * 10) / 10,
        budgetMult: budgetMult.toFixed(2),
        spPerCost: spPerCost.toFixed(2),
        avgCardSP: deckTotalCards > 0 ? (deckTotalSP / deckTotalCards).toFixed(1) : "0",
        avgUnitPanel: avgUnitPanel.toFixed(1),
        avgUnitSpatial: avgUnitSpatial.toFixed(1),
        avgUnitMech: avgUnitMech.toFixed(1),
        avgHtk: avgHtk.toFixed(2),
        powerScore,
        violations: fViolations,
        topMvp,
        weakest,
        evaluatedCards,
        qualitative: FACTION_QUALITATIVE_PROFILES[fk]
      });
    }

    // 按综合强度指数排序定级 Tier
    factionsReport.sort((a, b) => b.powerScore - a.powerScore);
    factionsReport.forEach((fr, idx) => {
      if (idx === 0) fr.tier = { label: "T0.5 · 版本霸主", color: "#fbbf24" };
      else if (idx === 1 || idx === 2) fr.tier = { label: "T1 · 强力主力", color: "#38bdf8" };
      else if (idx === 3) fr.tier = { label: "T1.5 · 偏科特化", color: "#c084fc" };
      else fr.tier = { label: "T2 · 高难吃操作", color: "#94a3b8" };
    });

    return {
      factionsReport,
      totalRedFlags,
      anchors: STANDARD_MELEE_ANCHORS
    };
  }

  // 五国定性+定量深度强度评语（结合用户的 SP 理论给出精确诊断与调优处方）
  const FACTION_QUALITATIVE_PROFILES = {
    ZOCOM: {
      summary: "空间预算与双曲线减伤双重超模的「版本答案」。2费卫戍班与3费声波车双双打破费用-射程边界。",
      strengths: "① 3费【破浪声波车】越级拥有 5 费才允许的「射程 3 (9 SP)」+ 移 3 风筝税 + 整轴隔空贯穿；② 2费【白瓷卫戍班】自带陶瓷偏转且站力场/高地直升射程 3，单卡达 36.5 SP；③ 在当前高血量慢节奏(HTK≈3~4刀)易堵格环境里，整轴无视空格贯穿几乎把把串糖葫芦并触发回费。",
      weaknesses: "单点对 15HP 矿站的瞬时爆发略逊于绯樱热能与莱茵巨钻，极度害怕分散站位与超远点杀。",
      prescription: "【按理论调优建议】将 3 费声波车射程收回 2 格（靠净空力场或林听雪音叉才升至 3 格），或将其移速降至 2 格以扣除 6 SP 风筝红利；4 费玄武力场车护甲从 2 甲回调至 1 甲。"
    },
    ST: {
      summary: "双曲线护甲红利最大既得利益者。多张 4 费 2 甲+护盾直接锁死敌方前期低攻部队。",
      strengths: "① 狂獾钻机(4费2甲+3盾)、灰豹(4费2甲+落锚减伤+行军2盾)、克拉拉(4费2甲)密集踩中「≤4费常速2甲」超模区，面对 3 攻单位直接压进 1 伤保底，等效生命(EHP)翻倍；② 1费重载电厂(9血1甲1盾)与 0费反应装甲板(+3盾)单费模型分冠绝全场。",
      weaknesses: "主力部队无窄轨/飞越手段，遇到绯樱【热能切裂】全额无视甲盾真伤或白鹫二阶【白磷烈焰】真伤时，昂贵的 7~12 SP 护甲投资会瞬间归零。",
      prescription: "【按理论调优建议】严格遵守「4 费常速禁 2 甲」原则：将 4 费灰豹/克拉拉调为 1 甲并补 1~2 血，把常驻 2 甲荣誉留给 6 费【壁垒重盾机甲】与 7~8 费重装泰坦，或令灰豹移速降至 2（取消风筝税）。"
    },
    GDI: {
      summary: "五国机制咬合最健康、反重甲最彻底的标杆阵营，靠真伤与全基建窄轨稳居 T1。",
      strengths: "① 【绯刃破拆班】与【神谷绯奈】完美践行理论中「2 SP 无视全部护甲真伤反超白板」的设计尊严，切莱茵 2~3 甲如切菜；② 步枪班【观测标记(+2伤破掩体)】提供极高团队乘区；③ 全供电建筑互通窄轨让短腿重炮拥有顶级转线能力。",
      weaknesses: "八九式守备坦克同样存在 4 费 2 甲偏硬问题；前排步坦必须贴邻抱团才能触发【战线协同】，极易沦为腾龙声波贯穿与白鹫白磷轰炸的活靶子。",
      prescription: "【按理论调优建议】八九式坦克可改为基础 1 甲、触发【战线协同】时才升至 2 甲——既守住 4 费禁无条件 2 甲底线，又让阵营协同特色更鲜明！"
    },
    BH: {
      summary: "高上限高自毁风险的立体狂攻阵营。空骑越脊极强，但起手近战喷火兵深受反击与风筝机制剥削。",
      strengths: "① 5费【渡鸦旋翼机】独占飞越岩脊山脉特权，无视地形偷后排能力无解；② 二阶白磷烈焰每轮 2~3 真伤无视护甲；③ 地狱犬亡语六格 2 伤爆破引燃性价比极高。",
      weaknesses: "① 2费【天际喷火强袭班】是五国 2 费起手兵里唯一的射程 1 近战，比其他国射2移3步兵平白少拿 6 SP 空间与风筝预算，上去喷一口必吃满额反击；② 现行慢速 HTK(3~4刀)导致注射【剂量超频】后很难一刀秒人泄压，频繁死于回合末过载反噬。",
      prescription: "【按理论调优建议】开启沙盘中的「微缩四则反击（1次警戒槽 + 贴脸夹击免反击）」，或给 2 费喷火兵补足近战应有的血攻模型(+1攻或+2血)，让近战敢于主动出刀！"
    },
    NOD: {
      summary: "全场唯一严守「0~1甲微缩纪律」的脆皮游击队，正面硬拼模型分垫底，全靠机制逃课。",
      strengths: "① 跨回合真迷彩破隐背刺、断电漏电(+3易伤)偷费、久世澪骇入敌车自相残杀与 7 费棱镜车全图无限射程白嫖，单论操作上限与恶心程度拉满；② 2费警备组落地走 2 格抢通信站最快。",
      weaknesses: "正面面板（HP+ARM）总模型分五国最低！全队无 2 甲，把大量预算花在了移速 4~5（6~8 SP）上；一旦撞上莱茵 ZOC 2 甲墙或被反隐扫出迷彩，3~4 攻摩托打 2 甲仅刮 1~2 血，正面战损比严重崩盘。",
      prescription: "【按理论调优建议】若其他四国按理论回收 4 费 2 甲与免费射2移3膨胀血量（回归 HTK=2 脆皮快节奏），青岚的高机动先手与背刺斩杀价值将自然回归 T1，无需盲目给青岚加甲变同质化。"
    }
  };

  // 计算「改前原版 vs 套用 v2.0 平衡提案后」五国整体与全部 15 套预设卡组的精确对比数据
  function computeBeforeAfterDeckComparison(customRejectMap = null) {
    const DATA = window.SEVERED_TIDE_REVIEW_DATA;
    const PROP = window.ST_BALANCE_PROPOSAL;
    if (!DATA || !PROP) return null;

    const overridesByCard = {};
    for (const cp of (PROP.cardProposals || [])) {
      if (customRejectMap && customRejectMap[cp.id]?.decision === "reject") continue;
      overridesByCard[cp.cardId] = cp.overrides;
    }

    const inferQuickTraits = (card) => {
      const kws = (card.keywords || []).join(" ") + " " + (card.effect || "");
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
      if (kws.includes("命中瘫痪断电")) list.push("empHit");
      if (kws.includes("持续引燃") || kws.includes("亡语泄漏引燃")) list.push("burn1");
      if (kws.includes("白磷升阶")) list.push("burn2");
      if (kws.includes("余烬引爆")) list.push("emberPop");
      if (kws.includes("油罐殉爆")) list.push("oilDeath");
      if (kws.includes("天生1阶剂量")) list.push("startDose1");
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
    };

    const compileCardRaw = (raw, ov) => {
      const c = JSON.parse(JSON.stringify(raw));
      if (ov) Object.assign(c, ov);
      const pStr = String(c.power || "0").trim();
      const pVal = parseInt(pStr, 10) || 0;
      c.powerSupply = pVal > 0 ? pVal : 0;
      c.powerDraw = pVal < 0 ? Math.abs(pVal) : 0;
      c.mustBuildOn = String(c.prereq || "").includes("矿石") ? "tiberium" : "";
      c.simTraits = inferQuickTraits(c);
      return c;
    };

    const factionsSummary = [];
    const allDecksComparison = [];
    const cardBeforeAfterMap = {};

    for (const fac of DATA.factions) {
      const beforeMap = {};
      const afterMap = {};
      for (const rc of fac.cards) {
        const bc = compileCardRaw(rc, null);
        const ac = compileCardRaw(rc, overridesByCard[rc.id] || null);
        const bev = evaluateCardSP(bc, fac.key);
        const aev = evaluateCardSP(ac, fac.key);
        beforeMap[rc.id] = { card: bc, ev: bev };
        afterMap[rc.id] = { card: ac, ev: aev };
        cardBeforeAfterMap[rc.id] = { beforeCard: bc, afterCard: ac, beforeEv: bev, afterEv: aev };
      }

      let bSumDeckSP = 0, aSumDeckSP = 0;
      let bSumCardSP = 0, aSumCardSP = 0;
      let bSumSpCost = 0, aSumSpCost = 0;
      let bSumMult = 0, aSumMult = 0;
      const facDecks = [];

      for (const pr of (fac.deckPresets || [])) {
        let bTotSP = 0, aTotSP = 0, bBud = 0, aBud = 0, bCost = 0, aCost = 0, cntAll = 0;
        for (const [cid, cnt] of Object.entries(pr.counts)) {
          if (!cnt || !beforeMap[cid]) continue;
          const bItem = beforeMap[cid];
          const aItem = afterMap[cid];
          bTotSP += bItem.ev.actualSP * cnt;
          aTotSP += aItem.ev.actualSP * cnt;
          bBud += bItem.ev.budgetSP * cnt;
          aBud += aItem.ev.budgetSP * cnt;
          bCost += bItem.card.cost * cnt;
          aCost += aItem.card.cost * cnt;
          cntAll += cnt;
        }
        const n = Math.max(1, cntAll);
        const row = {
          factionKey: fac.key,
          factionName: fac.name,
          accent: fac.accent,
          emblem: fac.emblem,
          deckId: pr.id,
          deckName: pr.name,
          deckDesc: pr.desc,
          totalCards: cntAll,
          avgCost: (aCost / n).toFixed(2),
          beforeTotalSP: Number(bTotSP.toFixed(1)),
          afterTotalSP: Number(aTotSP.toFixed(1)),
          deltaTotalSP: Number((aTotSP - bTotSP).toFixed(1)),
          beforeAvgCardSP: Number((bTotSP / n).toFixed(2)),
          afterAvgCardSP: Number((aTotSP / n).toFixed(2)),
          deltaAvgCardSP: Number(((aTotSP - bTotSP) / n).toFixed(2)),
          beforeSpPerCost: Number((bTotSP / Math.max(1, bCost)).toFixed(2)),
          afterSpPerCost: Number((aTotSP / Math.max(1, aCost)).toFixed(2)),
          beforeMult: Number((bTotSP / Math.max(1, bBud)).toFixed(2)),
          afterMult: Number((aTotSP / Math.max(1, aBud)).toFixed(2))
        };
        facDecks.push(row);
        allDecksComparison.push(row);

        bSumDeckSP += row.beforeTotalSP;
        aSumDeckSP += row.afterTotalSP;
        bSumCardSP += row.beforeAvgCardSP;
        aSumCardSP += row.afterAvgCardSP;
        bSumSpCost += row.beforeSpPerCost;
        aSumSpCost += row.afterSpPerCost;
        bSumMult += row.beforeMult;
        aSumMult += row.afterMult;
      }

      const dCnt = Math.max(1, facDecks.length);
      factionsSummary.push({
        key: fac.key,
        name: fac.name,
        fullName: fac.fullName,
        accent: fac.accent,
        emblem: fac.emblem,
        marqueeNote: PROP.factionMarqueeNotes?.[fac.key] || "",
        beforeAvgDeckSP: Number((bSumDeckSP / dCnt).toFixed(1)),
        afterAvgDeckSP: Number((aSumDeckSP / dCnt).toFixed(1)),
        deltaAvgDeckSP: Number(((aSumDeckSP - bSumDeckSP) / dCnt).toFixed(1)),
        beforeAvgCardSP: Number((bSumCardSP / dCnt).toFixed(2)),
        afterAvgCardSP: Number((aSumCardSP / dCnt).toFixed(2)),
        deltaAvgCardSP: Number(((aSumCardSP - bSumCardSP) / dCnt).toFixed(2)),
        beforeSpPerCost: Number((bSumSpCost / dCnt).toFixed(2)),
        afterSpPerCost: Number((aSumSpCost / dCnt).toFixed(2)),
        beforeMult: Number((bSumMult / dCnt).toFixed(2)),
        afterMult: Number((aSumMult / dCnt).toFixed(2)),
        decks: facDecks
      });
    }

    const bVals = factionsSummary.map(f => f.beforeAvgCardSP);
    const aVals = factionsSummary.map(f => f.afterAvgCardSP);
    const beforeSpread = Number((Math.max(...bVals) - Math.min(...bVals)).toFixed(2));
    const afterSpread = Number((Math.max(...aVals) - Math.min(...aVals)).toFixed(2));
    const bDeckVals = allDecksComparison.map(d => d.beforeTotalSP);
    const aDeckVals = allDecksComparison.map(d => d.afterTotalSP);
    const under800BeforeCount = bDeckVals.filter(v => v < 795).length;
    const under800AfterCount = aDeckVals.filter(v => v < 795).length;
    const minBeforeDeckSP = Number(Math.min(...bDeckVals).toFixed(1));
    const minAfterDeckSP = Number(Math.min(...aDeckVals).toFixed(1));
    const maxAfterDeckSP = Number(Math.max(...aDeckVals).toFixed(1));

    return {
      factionsSummary,
      allDecksComparison,
      cardBeforeAfterMap,
      beforeSpread,
      afterSpread,
      under800BeforeCount,
      under800AfterCount,
      minBeforeDeckSP,
      minAfterDeckSP,
      maxAfterDeckSP
    };
  }

  window.ST_SP_THEORY = {
    getStandardBudgetSP,
    STANDARD_MELEE_ANCHORS,
    calcArmorSP,
    calcRangeSP,
    calcMobilitySP,
    evaluateCardSP,
    computeFullBalanceReport,
    computeBeforeAfterDeckComparison
  };
})();
