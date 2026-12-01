// 《深渊：断潮》基于 SP 评价理论的【系统与五国单卡平衡性调整提案 v1.0】
// 供用户在网页端逐条审阅（赞同 / 保留原版 / 填写修改意见）、一键套用进沙盘试玩，并一键导出反馈给 AI 执行
window.ST_BALANCE_PROPOSAL = {
  version: "v1.0-sp-calibration",
  title: "《深渊：断潮》SP 理论校准 · 五国平衡性调整方案提案",
  leadSummary: "针对上一轮体检发现的「全员白嫖移3射2风筝税」「7张≤4费常速2甲越级」「3费裸出射程3」「同级互打4刀导致中盘堵格」以及「青岚/白鹫起手亏模」五大核心痛点，拟定以下 4 条系统规则校准与 22 张重点单卡数值调整。您可以逐条点选【赞同 / 暂不改 / 写意见】，也可以点击顶部【🧪 一键套用提案去沙盘试玩】亲手体验改后手感！",

  systemProposals: [
    {
      id: "SYS_01_HTK_PACE",
      title: "系统提案 ①：压缩水肿血量与泛滥移速，推动交火节奏向 HTK ≈ 2~2.5 刀靠拢",
      before: "2费远程步兵普遍 8血1甲+移速3（互射需 4 刀死），几乎全员触发射≥2移≥3风筝税",
      after: "常规阵地步兵与主战重坦回归标准「移动力 2」，基础步兵血量收束至 5~6 血；将 MOV 3~5 特权交还给侦察车、摩托、刺客与空骑",
      reason: "消除白送的 +6 SP（移3+风筝税）空间泡沫，让 4 费主力两刀内果断清杂、避免中后期六角狭道大堵车。"
    },
    {
      id: "SYS_02_ARMOR_CAP",
      title: "系统提案 ②：严守双曲线微缩护甲纪律（≤4费常速禁驻2甲 · 全场 2 甲封顶）",
      before: "多达 7 张 ≤4费常速卡常驻 2 甲，4 名 8 费统领高达 3 甲，令 3 攻及以下全员锁死 1 伤保底",
      after: "≤4费机动单位全部回调至 0~1 甲（改为触发协同/落锚/护盾获额外硬度）；8 费统领统一收束至 2 甲上限并补偿血攻或护盾",
      reason: "在 DMG = max(1, ATK-ARM) 公式下，2 甲在前期价值高达 7 SP 且扼杀交互；常驻 2 甲应从 6 费重装节点正式开始。"
    },
    {
      id: "SYS_03_RANGE_GATE",
      title: "系统提案 ③：严守射程面积膨胀边界（5 费以下机动单位禁裸出射程 3）",
      before: "腾龙 3 费【破浪声波车】与 4 费【林听雪】无条件常驻射程 3（36格覆盖面 + 9 SP 高权重）",
      after: "5 费以下机动单位基础射程最高为 2；破浪声波车改为「站立于【净空力场】内或借音叉折射时射程升至 3 格」",
      reason: "既砍掉 3 费无脑远距白嫖的超模毒瘤，又逼迫腾龙玩家主动铺设净空力场打阵营联动。"
    },
    {
      id: "SYS_04_MICRO4_COUNTER",
      title: "系统提案 ④：确立「微缩四则反击 + 无保底溅射」为正式底层战斗规则",
      before: "守方存活即按 100% 攻击力无限次反击，近战陷入「先迈步出刀必死」悖论；溅射保底刮重甲",
      after: "① 先攻致死免反；② 每轮限 1 次 ◆ 警戒槽（可派肉盾骗反击）；③ 友军贴脸牵制自动触发【夹击】免反击且+1伤；④ 溅射 max(0, X-ARM)",
      reason: "零额外朝向点击即可在六边形棋盘上自然涌现「肉盾顶前骗警戒、刺客侧翼包抄夹击」的高上限博弈。"
    }
  ],

  cardProposals: [
    // ==================== 1. 绯樱 (GDI) ====================
    {
      id: "PROP_GDI_04", factionKey: "GDI", cardId: "GDI_04_rifleman", cardName: "北陆守备步枪班 (2费)",
      direction: "微削去肿",
      beforeText: "HP 8 / ATK 3 / ARM 1 / MOV 3 / RNG 2 (30.5 SP)",
      afterText: "HP 6 / ATK 3 / ARM 1 / MOV 2 / RNG 2 (23.5 SP)",
      overrides: { hp: 6, mov: 2 },
      reason: "回归步兵基准移速 2（移除白嫖的移3+风筝税 6 SP），血量 8→6 告别互射 4 刀不死堵路；保留协同 +1 甲与 +2 观测标记核心特色。"
    },
    {
      id: "PROP_GDI_07", factionKey: "GDI", cardId: "GDI_07_guardTank", cardName: "八九式北陆守备坦克 (4费)",
      direction: "红线合规重塑",
      beforeText: "HP 12 / ATK 5 / ARM 2 / MOV 3 / RNG 2（触犯 4 费常驻 2 甲红线）",
      afterText: "HP 11 / ATK 5 / ARM 1 / MOV 2 / RNG 2（协同额外获进场/回合护盾）",
      overrides: { hp: 11, arm: 1, mov: 2, effect: "【战线协同】：与己方步兵相邻时 ATK +1（达 6 攻）、反击 +1，进场获 +2 护盾且替相邻步兵分担最多 2 点远程伤害。" },
      reason: "移除违规的 4 费常速 2 甲与移 3 风筝税，改用步坦协同护盾承伤，守住 4 费不锁死敌方低费兵底线。"
    },
    {
      id: "PROP_GDI_10", factionKey: "GDI", cardId: "GDI_10_juggernaut", cardName: "“吹雪”重型铁道榴弹炮 (7费)",
      direction: "扣模对冲校准",
      beforeText: "HP 13 / ATK 8 / ARM 2 / MOV 2 / RNG 5 (67.5 SP 严重溢模)",
      afterText: "HP 11 / ATK 8 / ARM 1 / MOV 1 / RNG 4 (48.0 SP)",
      overrides: { hp: 11, arm: 1, mov: 1, rng: 4 },
      reason: "超远重炮按理论绑定「移动力 1 (-3 SP)」对冲射程成本，迫使其真正依赖【窄轨急行】在供电建筑间跨站转移炮位，风味与平衡双赢！"
    },
    {
      id: "PROP_GDI_11", factionKey: "GDI", cardId: "GDI_11_himuroAkane", cardName: "★ 冰室 茜 (8费统领)",
      direction: "护甲上限收束",
      beforeText: "HP 19 / ATK 7 / ARM 3 / MOV 3 / RNG 2（突破 2 甲上限）",
      afterText: "HP 20 / ATK 7 / ARM 2 / MOV 3 / RNG 2",
      overrides: { hp: 20, arm: 2 },
      reason: "将 3 甲收束至 2 甲微缩天花板，补 1 点生命值，使敌方 3 攻部队配合标记/高地仍有反制空间。"
    },

    // ==================== 2. 莱茵 (ST) ====================
    {
      id: "PROP_ST_04", factionKey: "ST", cardId: "ST_04_welderRig", cardName: "黑森外骨骼焊修组 (2费)",
      direction: "微削去肿",
      beforeText: "HP 8 / ATK 2 / ARM 1 / MOV 3 / RNG 1",
      afterText: "HP 6 / ATK 2 / ARM 1 / MOV 2 / RNG 1",
      overrides: { hp: 6, mov: 2 },
      reason: "后勤工兵回归标准 6 血 2 移，避免 2 费奶妈比敌方战斗步兵还肉还快。"
    },
    {
      id: "PROP_ST_06", factionKey: "ST", cardId: "ST_06_badgerDriller", cardName: "“狂獾”深海破拆钻机 (4费)",
      direction: "红线合规调整",
      beforeText: "HP 11 / ATK 5 / ARM 2 / MOV 3 / RNG 1 (+3盾)",
      afterText: "HP 10 / ATK 5 / ARM 1 / MOV 2 / RNG 1 (+3盾)",
      overrides: { hp: 10, arm: 1, mov: 2 },
      reason: "4 费已有 +3 蓝色护盾与 10 伤拆矿爆发，移除违规的 2 甲让对手破盾后能够有效集火击杀。"
    },
    {
      id: "PROP_ST_07", factionKey: "ST", cardId: "ST_07_greyPanther", cardName: "“灰豹”重装突击机甲 (4费)",
      direction: "红线合规调整",
      beforeText: "HP 12 / ATK 6 / ARM 2 / MOV 3 / RNG 2（4费2甲+移3射2全占）",
      afterText: "HP 11 / ATK 6 / ARM 1 / MOV 2 / RNG 2（落锚等效2甲+行军2盾）",
      overrides: { hp: 11, arm: 1, mov: 2 },
      reason: "原版灰豹同时白嫖了 4费2甲(7SP) 与 移3射2风筝税(10SP)！回调为 1 甲 2 移后，静止【稳固落锚】依然受击 -1（等效 2 甲），移动则触发【行军蓄能+2盾】，操作博弈感大幅提升。"
    },
    {
      id: "PROP_ST_08", factionKey: "ST", cardId: "ST_08_klaraWeiss", cardName: "★ 克拉拉 · 魏斯 (4费英雄)",
      direction: "红线合规调整",
      beforeText: "HP 10 / ATK 4 / ARM 2 / MOV 3 / RNG 2",
      afterText: "HP 9 / ATK 4 / ARM 1 / MOV 2 / RNG 2",
      overrides: { hp: 9, arm: 1, mov: 2 },
      reason: "战地总技师不应在 4 费裸挂 2 甲重坦硬度，回调为 1 甲 9 血，突出走位保护价值。"
    },
    {
      id: "PROP_ST_11", factionKey: "ST", cardId: "ST_11_hildeKrupp", cardName: "★ 希尔德 · 冯 · 克虏伯 (8费统领)",
      direction: "护甲收束增攻",
      beforeText: "HP 20 / ATK 8 / ARM 3 / MOV 2 / RNG 3",
      afterText: "HP 18 / ATK 9 / ARM 2 / MOV 2 / RNG 3",
      overrides: { hp: 18, atk: 9, arm: 2 },
      reason: "护甲收束至 2 甲天花板（配合落锚仍减伤），攻击力提至 9 攻，强化 8 费终局清场斩杀锁！"
    },

    // ==================== 3. 腾龙 (ZOCOM) ====================
    {
      id: "PROP_ZOCOM_04", factionKey: "ZOCOM", cardId: "ZOCOM_04_ceramicGuard", cardName: "白瓷防化卫戍班 (2费)",
      direction: "削减T0.5超模",
      beforeText: "HP 8 / ATK 3 / ARM 1 / MOV 3 / RNG 2（36.5 SP 2费全池最高）",
      afterText: "HP 6 / ATK 3 / ARM 1 / MOV 2 / RNG 2（保留白瓷偏转与力场射程3）",
      overrides: { hp: 6, mov: 2 },
      reason: "原版在 2 费同时拥有 8血1甲+白瓷偏转+移3射2+力场射3，肉度与射程双超模；收回至 6 血 2 移后特色完全保留且不再无解。"
    },
    {
      id: "PROP_ZOCOM_06", factionKey: "ZOCOM", cardId: "ZOCOM_06_sonicCar", cardName: "“破浪”净空声波车 (3费)",
      direction: "核心红线修复",
      beforeText: "HP 8 / ATK 4 / ARM 1 / MOV 3 / RNG 3（触犯 3 费裸出射程 3 铁律）",
      afterText: "HP 7 / ATK 4 / ARM 1 / MOV 3 / RNG 2（位于净空力场时射程+1升至3格！）",
      overrides: { hp: 7, rng: 2, effect: "碟形六轮战车：常规射程 2 格，沿正轴隔空贯穿 2 伤；当自身位于【净空力场】内时，射程提升至 3 格且贯穿升至 3 伤！" },
      reason: "头号越级卡整改！取消裸拍即享的免费 3 格射程，改为必须踩在【净空力场】上才解锁 3 格射程，与腾龙铺场体系完美自洽！"
    },
    {
      id: "PROP_ZOCOM_07", factionKey: "ZOCOM", cardId: "ZOCOM_07_xuanwuCarrier", cardName: "“玄武”谐振力场车 (4费)",
      direction: "红线合规调整",
      beforeText: "HP 12 / ATK 4 / ARM 2 / MOV 3 / RNG 2",
      afterText: "HP 10 / ATK 4 / ARM 1 / MOV 2 / RNG 2",
      overrides: { hp: 10, arm: 1, mov: 2 },
      reason: "移除 4 费 2 甲与移 3 风筝税，依靠天生【陶瓷偏转】与脚下【净空力场】每轮回血维持抗线。"
    },
    {
      id: "PROP_ZOCOM_08", factionKey: "ZOCOM", cardId: "ZOCOM_08_linTingxue", cardName: "★ 林 听雪 (4费英雄)",
      direction: "红线合规调整",
      beforeText: "HP 9 / ATK 4 / ARM 1 / MOV 3 / RNG 3",
      afterText: "HP 8 / ATK 5 / ARM 1 / MOV 2 / RNG 2",
      overrides: { hp: 8, atk: 5, mov: 2, rng: 2 },
      reason: "回收 4 费裸射程 3，补强至 5 攻，鼓励林听雪站位中前场充当后排声波车的「音叉折射延长器」。"
    },
    {
      id: "PROP_ZOCOM_11", factionKey: "ZOCOM", cardId: "ZOCOM_11_huoZhenyue", cardName: "★ 霍 镇岳 (8费统领)",
      direction: "护甲上限收束",
      beforeText: "HP 19 / ATK 8 / ARM 3 / MOV 2 / RNG 3",
      afterText: "HP 18 / ATK 8 / ARM 2 / MOV 2 / RNG 3",
      overrides: { hp: 18, arm: 2 },
      reason: "收束至 2 甲微缩上限，本身自带【陶瓷偏转】已具备顶级抗重炮能力。"
    },

    // ==================== 4. 青岚 (NOD) ====================
    {
      id: "PROP_NOD_04", factionKey: "NOD", cardId: "NOD_04_harborGuard", cardName: "栈桥快反警备组 (2费)",
      direction: "增强斩杀刀口",
      beforeText: "HP 6 / ATK 3 / ARM 0 / MOV 3 / RNG 2",
      afterText: "HP 5 / ATK 4 / ARM 0 / MOV 3 / RNG 2",
      overrides: { hp: 5, atk: 4 },
      reason: "青岚全军 0~1 甲正面偏弱；赋予 2 费警备组 4 攻玻璃大炮身材，打调整后的 6血1甲步兵恰好两枪击杀（HTK=2）！"
    },
    {
      id: "PROP_NOD_06", factionKey: "NOD", cardId: "NOD_06_attackBike", cardName: "“黑潮”侦巡火箭摩托 (3费)",
      direction: "去甲提攻强化",
      beforeText: "HP 7 / ATK 4 / ARM 1 / MOV 5 / RNG 2",
      afterText: "HP 6 / ATK 5 / ARM 0 / MOV 5 / RNG 2",
      overrides: { hp: 6, atk: 5, arm: 0 },
      reason: "轻型摩托去掉不合逻辑的 1 甲，换取锋利的 5 点基础攻击（触发高速破袭高达 7 攻！），完美扮演高风险高回报游击刺客。"
    },
    {
      id: "PROP_NOD_07", factionKey: "NOD", cardId: "NOD_07_mirageHover", cardName: "“海蜃”全息诱饵气垫车 (4费)",
      direction: "去甲提攻强化",
      beforeText: "HP 9 / ATK 5 / ARM 1 / MOV 4 / RNG 2",
      afterText: "HP 8 / ATK 6 / ARM 0 / MOV 4 / RNG 2",
      overrides: { hp: 8, atk: 6, arm: 0 },
      reason: "强化青岚中盘单点斩杀力：抓落单目标一炮 6+2=8 伤，彻底摆脱正面刮痧困境。"
    },
    {
      id: "PROP_NOD_09", factionKey: "NOD", cardId: "NOD_09_coldchainJammer", cardName: "冷链电子干扰车 (5费)",
      direction: "数值结构优化",
      beforeText: "HP 11 / ATK 5 / ARM 1 / MOV 4 / RNG 3",
      afterText: "HP 9 / ATK 6 / ARM 1 / MOV 3 / RNG 3",
      overrides: { hp: 9, atk: 6, mov: 3 },
      reason: "5 费解锁合规 3 格射程并提至 6 攻破甲封技，成为青岚T2压制重装阵地的核心支点。"
    },

    // ==================== 5. 白鹫 (BH) ====================
    {
      id: "PROP_BH_04", factionKey: "BH", cardId: "BH_04_skylineFlame", cardName: "天际喷火强袭班 (2费)",
      direction: "补偿近战亏模",
      beforeText: "HP 7 / ATK 4 / ARM 1 / MOV 3 / RNG 1（五国唯一纯近战起手兵，偏脆吃亏）",
      afterText: "HP 7 / ATK 5 / ARM 1 / MOV 3 / RNG 1",
      overrides: { atk: 5 },
      reason: "按 SP 理论，射程 1 近战比射 2 远程少占 6 SP 预算！补至 5 攻后，一喷 5 直伤 + 2 轮引燃即可单杀 6血1甲同级步兵，配合四则反击【夹击】极具压迫感！"
    },
    {
      id: "PROP_BH_07", factionKey: "BH", cardId: "BH_07_firelineTank", cardName: "炽线白磷支援坦 (4费)",
      direction: "红线合规增攻",
      beforeText: "HP 11 / ATK 4 / ARM 2 / MOV 4 / RNG 2（触犯 4 费 2 甲且 4 移超速）",
      afterText: "HP 10 / ATK 5 / ARM 1 / MOV 2 / RNG 2",
      overrides: { hp: 10, atk: 5, arm: 1, mov: 2 },
      reason: "回收违规的 4 费 2 甲与夸张的 4 格坦克移速，将预算转化为 5 点主炮直伤 + 二阶白磷烈焰，定位更清晰。"
    },
    {
      id: "PROP_BH_09", factionKey: "BH", cardId: "BH_09_ravenTiltrotor", cardName: "“渡鸦”倾转旋翼猎杀机群 (5费)",
      direction: "空骑锋利化",
      beforeText: "HP 10 / ATK 6 / ARM 1 / MOV 4 / RNG 2",
      afterText: "HP 9 / ATK 7 / ARM 0 / MOV 4 / RNG 2",
      overrides: { hp: 9, atk: 7, arm: 0 },
      reason: "倾转旋翼机取消重甲(1→0)，攻击力提升至 7 攻（打燃烧目标 9 伤一击秒杀中坚单位刷新剂量免反噬！），强化空骑高攻脆皮特征。"
    },
    {
      id: "PROP_BH_11", factionKey: "BH", cardId: "BH_11_oliviaSterling", cardName: "★ 奥莉维亚 · 斯特林 (8费统领)",
      direction: "护甲收束增攻",
      beforeText: "HP 18 / ATK 7 / ARM 3 / MOV 3 / RNG 2",
      afterText: "HP 18 / ATK 8 / ARM 2 / MOV 2 / RNG 2",
      overrides: { atk: 8, arm: 2, mov: 2 },
      reason: "收束至 2 甲微缩上限并移除 3 移风筝税，主炮升至 8 攻，契合 8 费终局清场锁。"
    }
  ]
};
