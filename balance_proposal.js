// 《深渊：断潮》v2.0 精准平衡调整提案（聚焦三大核心痛点 + 五国特色王牌保留 + 15套卡组SP严格收敛）
window.ST_BALANCE_PROPOSAL = {
  version: "v2.0-precision-parity",
  title: "《深渊：断潮》v2.0 核心痛点整改 & 五国15套卡组平衡对比方案",
  leadSummary: "直击三大实战痛点：① 全面砍除超远射程（消灭射程5与全图无限白嫖，常规射程封顶3格）；② 大幅卸除莱茵泛滥重甲（≤5费2甲清零、3甲清零、落锚减伤不与2甲叠加，彻底告别打不动）；③ 实打实增强全阵营 1~2 费低费兵（消灭 0~2 攻刮痧弱兵，1费全员3攻、2费全员4~6攻）。同时为每国保留 1~2 张标志性微强王牌，将五国三套卡组平均单卡 SP 极差从 2.27 SP/张 精准收敛至 0.16 SP/张（25.82 ~ 25.98 SP）！",

  // 各阵营刻意保留的「特色微强王牌单卡」说明
  factionMarqueeNotes: {
    GDI: "👑 保留王牌：【绯刃热能破拆班】&【★神谷绯奈】（全游独门无视甲盾真伤切重甲）+【八九式守备坦克】（步坦协同6攻+2盾分担伤害）",
    ST: "👑 保留王牌：【壁垒法拉第重盾机甲(6费)】&【猛犸四足堡垒机甲(7费)】（前期全面卸甲可被击穿，但T2拍下双四足2甲+厚蓝盾依然是不动铁壁）",
    ZOCOM: "👑 保留王牌：【破浪净空声波车】&【赤星防化排】（踩净空力场整轴隔空声波贯穿串糖葫芦 + 白瓷偏转硬吃重炮）",
    NOD: "👑 保留王牌：【黑潮侦巡火箭摩托(5攻5移)】&【深水渗透蛙人班】（全游最高5移飙车漂移偷费 + 跨回合真迷彩背刺拆矿）",
    BH: "👑 保留王牌：【渡鸦倾转旋翼机群(7攻越脊)】&【天际喷火强袭班(2费5攻)】（唯一无视岩脊地形的7攻空骑 + 双层白磷烈焰）"
  },

  systemProposals: [
    {
      id: "SYS_V2_01_RANGE_CAP",
      title: "核心整改 ①：全面削弱超远射程（彻底消灭射程 5 与全图白嫖 · 常规射程 3 封顶）",
      before: "吹雪重炮常驻射程 5、铁砧落锚射程 5、断潮棱镜车全图无限射程(99格)、惊蛰与防空/激光塔射程 4、3费声波车裸出射程 3",
      after: "全游戏常规射程封顶 3 格！吹雪/铁砧/断潮棱镜仅在触发【观测标记/稳固落锚/海雾信标】联动时条件延伸至 4 格封顶；≤4费单位与所有防御塔严禁超过 3 格",
      reason: "在 9×8 六角地图上，射程 5 可蹲在自家门口跨半张图白嫖，彻底摧毁战棋走位交互；收束至 3 格（条件 4 格）后，炮兵必须前压架线并可被侧翼包抄反制。"
    },
    {
      id: "SYS_V2_02_RHINE_DEARMOR",
      title: "核心整改 ②：莱茵全面卸除重甲 + 确立「落锚与护甲不叠超 2 点减伤」铁律",
      before: "莱茵多达 7 张单位/建筑常驻 2~3 甲，叠加【稳固落锚(-1伤)】后等效高达 3~4 甲，敌方 3~5 攻主力全员沦为 1 伤刮痧，根本打不动",
      after: "① 莱茵电厂/焊修组/克拉拉全部卸至 0 甲，轨道哨位/狂獾/灰豹/铁砧全部降为 1 甲，希尔德降为 2 甲；② 稳固落锚的 -1 普攻减伤仅对 ≤1 甲单位生效（总减伤封顶 2 点）",
      reason: "将莱茵的防御特色从「无解减法死甲」重构为「可被一刀刀削掉的蓝色反应护盾(Guard)」，仅留 T2 壁垒与猛犸维持 2 甲重装尊严，交互感质变！"
    },
    {
      id: "SYS_V2_03_LOW_COST_BUFF",
      title: "核心整改 ③：1 费与 2 费兵全面提攻增强（彻底清零 0~2 攻刮痧兵！）",
      before: "1费电弧尖兵仅 1 攻、窃听潜标 0 攻、巡道猎兵 2 攻；2费黑森焊修组仅 2 攻，其余各国 2 费兵多为 3 攻，面对 1 甲目标仅刮 2 血毫无威胁",
      after: "1 费兵全员升至 3 攻（血量同步提升至 5 血）；2 费兵彻底消灭 2~3 攻，全员跃升至 4~5 攻主力线（焊修组 2→4 攻、喷火兵 4→5 攻、死灰爆破手 5→6 攻）！",
      reason: "让 1~2 费前期的每一次抢点与短兵相接都刀刀见血（HTK 回归 2 刀节奏），前期节奏更紧凑刺激，低费快攻卡组强度同步追平慢速大卡组。"
    },
    {
      id: "SYS_V2_04_FACTION_PARITY",
      title: "平衡总纲 ④：保留各国 1~2 张微强特色王牌，但三套卡组平均 SP 严格对齐",
      before: "五国三套卡组平均单卡 SP 极差达 2.27 SP/张（腾龙 28.95 vs 青岚 26.68，整套 30 张相差高达 68.2 SP）",
      after: "允许单阵营保有绯刃真伤、渡鸦越脊、猛犸重盾、火箭摩飙车等略强招牌卡，但通过全卡池平抑，五国均卡 SP 全部收束在 25.82 ~ 25.98 SP/张（极差仅 0.16）",
      reason: "既避免「全员削成同质化白板」的无聊感，又确保任意两个国家、任意两套预设流派交手时总模型预算绝对公平。"
    }
  ],

  cardProposals: [
    // ==================== 1. 绯樱 (GDI — 9张) ====================
    {
      id: "V2_GDI_EX4", factionKey: "GDI", cardId: "GDI_EX4_sledJaeger", cardName: "北陆铁道巡道猎兵 (1费)",
      category: "low_buff", direction: "⚡ 1费增强",
      diffs: ["⚔️攻 2→3", "❤️血 4→6"],
      beforeText: "ATK 2 / HP 4 / ARM 0 / MOV 3 / RNG 1",
      afterText: "ATK 3 / HP 6 / ARM 0 / MOV 3 / RNG 1",
      overrides: { atk: 3, hp: 6 },
      reason: "彻底消灭 1 费 2 攻刮痧！升至 3 攻 6 血后，跨窄轨抢点与贴身挂标记具备真实换血威胁。"
    },
    {
      id: "V2_GDI_04", factionKey: "GDI", cardId: "GDI_04_rifleman", cardName: "北陆守备步枪班 (2费)",
      category: "low_buff", direction: "⚡ 2费提攻",
      diffs: ["⚔️攻 3→4", "👟移 3→2"],
      beforeText: "ATK 3 / HP 8 / ARM 1 / MOV 3 / RNG 2",
      afterText: "ATK 4 / HP 8 / ARM 1 / MOV 2 / RNG 2",
      overrides: { atk: 4, hp: 8, arm: 1, mov: 2 },
      reason: "2 费主力步兵攻击力 3→4 摆脱刮痧，移速回归步兵标准 2 格（依靠绯樱窄轨急行或寒雾推进转线）。"
    },
    {
      id: "V2_GDI_06", factionKey: "GDI", cardId: "GDI_06_snowlineRailCar", cardName: "雪线烟雾轨道车 (3费)",
      category: "parity", direction: "⚔️ 提攻去肿",
      diffs: ["⚔️攻 3→4", "❤️血 9→8", "👟移 4→3"],
      beforeText: "ATK 3 / HP 9 / ARM 1 / MOV 4 / RNG 2",
      afterText: "ATK 4 / HP 8 / ARM 1 / MOV 3 / RNG 2",
      overrides: { atk: 4, hp: 8, mov: 3 },
      reason: "3 费巡逻车告别 3 攻刮痧升至 4 攻（打步兵高达 5 伤），回收多余的 1 血 1 移。"
    },
    {
      id: "V2_GDI_EX5", factionKey: "GDI", cardId: "GDI_EX5_whiteFoxCar", cardName: "“白狐”前观校射装甲车 (3费)",
      category: "parity", direction: "⚡ 提攻补强",
      diffs: ["⚔️攻 3→4", "❤️血 7→8"],
      beforeText: "ATK 3 / HP 7 / ARM 1 / MOV 3 / RNG 2",
      afterText: "ATK 4 / HP 8 / ARM 1 / MOV 3 / RNG 2",
      overrides: { atk: 4, hp: 8 },
      reason: "补足前观车正面火力至 4 攻 8 血，支撑重炮流前中期稳住战线。"
    },
    {
      id: "V2_GDI_03", factionKey: "GDI", cardId: "GDI_03_fubukiAntiAir", cardName: "“吹雪”高平防空炮座 (4费建筑)",
      category: "range_nerf", direction: "🎯 削射程卸甲",
      diffs: ["🎯射 4→3", "🛡️甲 2→1", "❤️血 10→11"],
      beforeText: "ATK 5 / HP 10 / ARM 2 / RNG 4",
      afterText: "ATK 5 / HP 11 / ARM 1 / RNG 3",
      overrides: { rng: 3, arm: 1, hp: 11 },
      reason: "全阵营 T1 防御塔统一收束至射程 3 与 1 甲，避免一座防空塔锁死大半张地图。"
    },
    {
      id: "V2_GDI_07", factionKey: "GDI", cardId: "GDI_07_guardTank", cardName: "八九式北陆守备坦克 (4费王牌)",
      category: "de_armor", direction: "👑 去2甲保王牌",
      diffs: ["🛡️甲 2→1", "👟移 3→2", "✨协同+2盾"],
      beforeText: "ATK 5 / HP 12 / ARM 2 / MOV 3 / RNG 2",
      afterText: "ATK 5 / HP 12 / ARM 1 / MOV 2 / RNG 2（协同进场+2盾）",
      overrides: {
        atk: 5, hp: 12, arm: 1, mov: 2,
        effect: "【战线协同】：与己方步兵相邻时 ATK +1（达 6 攻，绯樱步坦王牌！）、反击 +1，进场获 +2 护盾且替相邻步兵分担最多 2 点远程伤害。"
      },
      reason: "移除违规的 4 费常驻 2 甲，但保留步坦协同 6 攻 + 2 盾分担伤害的微强王牌地位。"
    },
    {
      id: "V2_GDI_09", factionKey: "GDI", cardId: "GDI_09_cryoMortar", cardName: "北陆寒雾迫击炮排 (5费)",
      category: "range_nerf", direction: "🎯 砍超距射4",
      diffs: ["🎯取消升射4", "❤️血 11→10", "👟移 3→2"],
      beforeText: "ATK 5 / HP 11 / ARM 1 / MOV 3 / RNG 3 (打标记升射4)",
      afterText: "ATK 5 / HP 10 / ARM 1 / MOV 2 / RNG 3 (打标记+2伤固定射3)",
      overrides: {
        atk: 5, hp: 10, mov: 2, rng: 3,
        effect: "曲射支援步兵（固定射程 3 格）：轰碎目标格废墟掩体，并在目标相邻 1 名己方前排脚下生成【寒雾掩护】；攻击带【观测标记】目标时伤害 +2（达 7 伤）且不消耗标记！"
      },
      reason: "5 费步兵迫击炮锁死 3 格射程，不再跨 4 格白嫖，保留对标记 7 伤高爆发。"
    },
    {
      id: "V2_GDI_10", factionKey: "GDI", cardId: "GDI_10_juggernaut", cardName: "“吹雪”重型铁道榴弹炮 (7费)",
      category: "range_nerf", direction: "🔥 砍除射程5!",
      diffs: ["🎯射 5→3(标4)", "⚔️攻 8→7", "❤️血 13→11", "🛡️甲 2→1"],
      beforeText: "ATK 8 / HP 13 / ARM 2 / MOV 2 / RNG 5 (67.5 SP 严重离谱)",
      afterText: "ATK 7 / HP 11 / ARM 1 / MOV 2 / RNG 3 (对标记延伸至4格)",
      overrides: {
        atk: 7, hp: 11, arm: 1, mov: 2, rng: 3,
        effect: "【窄轨急行】：可耗 1 移在己方供电建筑间跨图转移炮位！常规射程 3 格曲射破掩体；攻击带【观测标记】目标时射程可延伸至 4 格并对相邻敌军溅射 2 点弹片伤。"
      },
      reason: "头号超远毒瘤整改！彻底砍掉离谱的 5 格射程与后排 2 甲，改为常规 3 格（配合侦察兵打标才够得到第 4 格）。"
    },
    {
      id: "V2_GDI_11", factionKey: "GDI", cardId: "GDI_11_himuroAkane", cardName: "★ 冰室 茜 (8费统领)",
      category: "de_armor", direction: "🛡️ 3甲降2甲",
      diffs: ["🛡️甲 3→2", "⚔️攻 7→8", "❤️血 19→18"],
      beforeText: "ATK 7 / HP 19 / ARM 3 / MOV 3 / RNG 2",
      afterText: "ATK 8 / HP 18 / ARM 2 / MOV 3 / RNG 2",
      overrides: { atk: 8, hp: 18, arm: 2, mov: 3 },
      reason: "卸除突破上限的 3 甲，补偿至 8 攻终局破阵火力。"
    },

    // ==================== 2. 莱茵 (ST — 12张深度卸甲与低费增强) ====================
    {
      id: "V2_ST_01", factionKey: "ST", cardId: "ST_01_powerPlant", cardName: "重载发电站 (1费基建)",
      category: "de_armor", direction: "🛡️ 莱茵卸甲",
      diffs: ["🛡️甲 1→0", "❤️血 9→8"],
      beforeText: "HP 9 / ARM 1 (+1盾)",
      afterText: "HP 8 / ARM 0 (+1盾)",
      overrides: { hp: 8, arm: 0 },
      reason: "1 费电厂取消常驻 1 甲（保留进场 1 盾与 8 血），让敌方快攻绕后偷电能够正常造成伤害。"
    },
    {
      id: "V2_ST_EX4", factionKey: "ST", cardId: "ST_EX4_welderSwarm", cardName: "深潜电弧抢修尖兵 (1费)",
      category: "low_buff", direction: "⚡ 1费大增强",
      diffs: ["⚔️攻 1→3", "❤️血 3→5"],
      beforeText: "ATK 1 / HP 3 / ARM 0 / MOV 3 / RNG 1",
      afterText: "ATK 3 / HP 5 / ARM 0 / MOV 3 / RNG 1",
      overrides: { atk: 3, hp: 5 },
      reason: "从 1 攻 3 血挂件大幅增强为 3 攻 5 血先遣尖兵，落地走 1 格焊 2 盾还能实打实咬掉敌军 3 血！"
    },
    {
      id: "V2_ST_04", factionKey: "ST", cardId: "ST_04_welderRig", cardName: "黑森外骨骼焊修组 (2费)",
      category: "low_buff", direction: "⚡ 2攻升4攻&卸甲",
      diffs: ["⚔️攻 2→4", "🛡️甲 1→0"],
      beforeText: "ATK 2 / HP 8 / ARM 1 / MOV 3 / RNG 1（2攻刮痧且带甲难杀）",
      afterText: "ATK 4 / HP 8 / ARM 0 / MOV 3 / RNG 1",
      overrides: { atk: 4, hp: 8, arm: 0, mov: 3 },
      reason: "精准一石二鸟：把最弱的 2 费 2 攻翻倍至 4 攻电弧切焊，同时卸除 1 甲让暴露的后勤兵能被对手切死！"
    },
    {
      id: "V2_ST_03", factionKey: "ST", cardId: "ST_03_railSentry", cardName: "轨道炮哨位 (4费建筑)",
      category: "de_armor", direction: "🛡️ 莱茵卸甲",
      diffs: ["🛡️甲 2→1"],
      beforeText: "ATK 6 / HP 11 / ARM 2 / RNG 3",
      afterText: "ATK 6 / HP 11 / ARM 1 / RNG 3",
      overrides: { atk: 6, hp: 11, arm: 1, rng: 3 },
      reason: "炮塔从 2 甲降为 1 甲，避免普通步兵和轻车完全拆不动哨位。"
    },
    {
      id: "V2_ST_06", factionKey: "ST", cardId: "ST_06_badgerDriller", cardName: "“狂獾”深海破拆钻机 (4费)",
      category: "de_armor", direction: "🛡️ 卸2甲提攻",
      diffs: ["🛡️甲 2→1", "⚔️攻 5→6", "❤️血 11→10"],
      beforeText: "ATK 5 / HP 11 / ARM 2 / MOV 3 / RNG 1 (+3盾)",
      afterText: "ATK 6 / HP 10 / ARM 1 / MOV 3 / RNG 1 (+3盾)",
      overrides: { atk: 6, hp: 10, arm: 1, mov: 3 },
      reason: "卸掉令人绝望的 4 费 2 甲！破掉 3 点蓝盾后 1 甲可被迅速集火击杀，补偿 6 攻强化攻城钻头爆发。"
    },
    {
      id: "V2_ST_07", factionKey: "ST", cardId: "ST_07_greyPanther", cardName: "“灰豹”重装突击机甲 (4费)",
      category: "de_armor", direction: "🛡️ 核心卸重甲",
      diffs: ["🛡️甲 2→1", "❤️血 12→11", "👟移 3→2"],
      beforeText: "ATK 6 / HP 12 / ARM 2 / MOV 3 / RNG 2（落锚等效3甲打不动！）",
      afterText: "ATK 6 / HP 11 / ARM 1 / MOV 2 / RNG 2（移动1甲，落锚封顶2减伤）",
      overrides: { atk: 6, hp: 11, arm: 1, mov: 2 },
      reason: "头号铁龟整改！原版 2 甲+落锚等效 3 甲导致 4 攻都只能刮 1 滴血；降为 1 甲 2 移后终于能正常打穿了。"
    },
    {
      id: "V2_ST_08", factionKey: "ST", cardId: "ST_08_klaraWeiss", cardName: "★ 克拉拉 · 魏斯 (4费英雄)",
      category: "de_armor", direction: "🛡️ 2甲彻底清零",
      diffs: ["🛡️甲 2→0", "⚔️攻 4→5", "❤️血 10→9", "👟移 3→2", "✨进场+2盾"],
      beforeText: "ATK 4 / HP 10 / ARM 2 / MOV 3 / RNG 2",
      afterText: "ATK 5 / HP 9 / ARM 0 / MOV 2 / RNG 2（进场获+2护盾）",
      overrides: {
        atk: 5, hp: 9, arm: 0, mov: 2,
        keywords: ["进场+2护盾", "外骨骼焊修", "液压牵引", "机甲扩容光环"]
      },
      reason: "后排总技师从 2 甲彻底卸为 0 甲！改用进场 +2 蓝色护盾防冷枪，破盾即脆，极大提升刺客切后排爽感。"
    },
    {
      id: "V2_ST_EX6", factionKey: "ST", cardId: "ST_EX6_boarRammer", cardName: "“野猪”重装破障步行机 (5费)",
      category: "parity", direction: "⚔️ 近战提攻",
      diffs: ["⚔️攻 5→6", "❤️血 10→11"],
      beforeText: "ATK 5 / HP 10 / ARM 1 / MOV 3 / RNG 1",
      afterText: "ATK 6 / HP 11 / ARM 1 / MOV 3 / RNG 1",
      overrides: { atk: 6, hp: 11, arm: 1, mov: 3 },
      reason: "维持健康的 1 甲不加甲，补强近战攻击至 6 攻支撑莱茵冲撞流中盘战力。"
    },
    {
      id: "V2_ST_09", factionKey: "ST", cardId: "ST_09_bulwarkWalker", cardName: "“壁垒”法拉第重盾机甲 (6费王牌)",
      category: "de_armor", direction: "👑 保留T2重盾(禁叠3甲)",
      diffs: ["❤️血 15→14", "🛡️落锚禁叠第3减伤"],
      beforeText: "ATK 5 / HP 15 / ARM 2 / MOV 2 / RNG 2（原落锚等效3甲）",
      afterText: "ATK 5 / HP 14 / ARM 2 / MOV 2 / RNG 2（保留2甲+4盾王牌，普攻减伤封顶2）",
      overrides: { atk: 5, hp: 14, arm: 2, mov: 2 },
      reason: "作为莱茵 T2 招牌保留 2 甲，但取消落锚额外第 3 点普攻减免，让 4~6 攻部队能实打实打出伤害。"
    },
    {
      id: "V2_ST_10", factionKey: "ST", cardId: "ST_10_anvilRailgun", cardName: "“铁砧”四足轨道炮车 (7费)",
      category: "range_nerf", direction: "🔥 砍落锚射5&卸甲",
      diffs: ["🎯射 4(5)→3(4)", "🛡️甲 2→1", "⚔️攻 9→8", "❤️血 13→11"],
      beforeText: "ATK 9 / HP 13 / ARM 2 / MOV 2 / RNG 4 (落锚射程5)",
      afterText: "ATK 8 / HP 11 / ARM 1 / MOV 2 / RNG 3 (落锚射程封顶4)",
      overrides: {
        atk: 8, hp: 11, arm: 1, mov: 2, rng: 3,
        keywords: ["稳固落锚(射程4)", "电磁超速穿甲", "行军蓄能"],
        effect: "四足超重磁轨炮：常规射程 3 格，【稳固落锚】时射程升至 4 格封顶（取消原5格超远白嫖），无视护盾掩体，对重甲 +2 伤、对建筑 +3 伤。"
      },
      reason: "同时砍掉离谱的落锚 5 格射程与后排炮车 2 甲！被切后排时 1 甲 11 血可被迅速解决。"
    },
    {
      id: "V2_ST_EX7", factionKey: "ST", cardId: "ST_EX7_atlasTripod", cardName: "“猛犸”四足重装堡垒机甲 (7费王牌)",
      category: "parity", direction: "👑 T2重装王牌",
      diffs: ["⚔️攻 7→8", "❤️血 15→14", "🛡️禁叠第3减伤"],
      beforeText: "ATK 7 / HP 15 / ARM 2 / MOV 2 / RNG 2",
      afterText: "ATK 8 / HP 14 / ARM 2 / MOV 2 / RNG 2（普攻减伤封顶2）",
      overrides: { atk: 8, hp: 14, arm: 2, mov: 2 },
      reason: "莱茵阵地流 T2 门面大哥：保留 2 甲+3 盾并升至 8 攻压制力，但不再叠出 3 甲死肉。"
    },
    {
      id: "V2_ST_11", factionKey: "ST", cardId: "ST_11_hildeKrupp", cardName: "★ 希尔德 · 冯 · 克虏伯 (8费统领)",
      category: "de_armor", direction: "🛡️ 砍3甲&砍射4",
      diffs: ["🛡️甲 3→2", "🎯射 3(4)→2(3)", "⚔️攻 8→9", "❤️血 20→18"],
      beforeText: "ATK 8 / HP 20 / ARM 3 / MOV 2 / RNG 3 (落锚射4·等效4甲)",
      afterText: "ATK 9 / HP 18 / ARM 2 / MOV 2 / RNG 2 (落锚射3·封顶2甲)",
      overrides: {
        atk: 9, hp: 18, arm: 2, mov: 2, rng: 2,
        keywords: ["稳固落锚(射程3)", "重甲援护(ZOC)", "电磁超速穿甲"],
        effect: "终局四足泰坦统领：常规射程 2 格，【稳固落锚】时射程升至 3 格，兼具 ZOC 拦截与超速磁轨穿盾重击。"
      },
      reason: "彻底终结原版「20血+3甲+落锚=等效4甲+4格射程」的无解魔王面板，改为 9 攻中近程决战统领。"
    },

    // ==================== 3. 腾龙 (ZOCOM — 8张) ====================
    {
      id: "V2_ZOCOM_04", factionKey: "ZOCOM", cardId: "ZOCOM_04_ceramicGuard", cardName: "白瓷防化卫戍班 (2费)",
      category: "low_buff", direction: "⚡ 提4攻&砍2费射3",
      diffs: ["⚔️攻 3→4", "❤️血 8→7", "🛡️甲 1→0", "👟移 3→2", "🎯取消升射3"],
      beforeText: "ATK 3 / HP 8 / ARM 1 / MOV 3 / RNG 2 (力场升射3·36.5SP霸主)",
      afterText: "ATK 4 / HP 7 / ARM 0 / MOV 2 / RNG 2 (白瓷偏转抗重炮·力场+1攻)",
      overrides: {
        atk: 4, hp: 7, arm: 0, mov: 2, rng: 2,
        keywords: ["陶瓷偏转", "力场增幅+1攻"],
        effect: "披挂白瓷防化甲：天生具备【陶瓷偏转】（每轮首次受 ≥4 伤减免 2 点，但无常驻护甲怕高频轻火器）；位于【净空力场】内时 ATK +1（达 5 攻）。"
      },
      reason: "提升普攻至 4 攻（力场内 5 攻），同时砍掉 2 费白嫖 3 格射程与 1 甲+白瓷双减伤的超模毒瘤。"
    },
    {
      id: "V2_ZOCOM_EX4", factionKey: "ZOCOM", cardId: "ZOCOM_EX4_sonarRaider", cardName: "净空声纳机动尖兵 (2费)",
      category: "low_buff", direction: "⚡ 2费增强",
      diffs: ["⚔️攻 3→4", "❤️血 6→8"],
      beforeText: "ATK 3 / HP 6 / ARM 0 / MOV 3 / RNG 1",
      afterText: "ATK 4 / HP 8 / ARM 0 / MOV 3 / RNG 1",
      overrides: { atk: 4, hp: 8, arm: 0, mov: 3, rng: 1 },
      reason: "2 费近战声纳尖兵大幅增强至 4 攻 8 血，冲点推人碰撞双响更有底气！"
    },
    {
      id: "V2_ZOCOM_03", factionKey: "ZOCOM", cardId: "ZOCOM_03_sonicArray", cardName: "定向声波阵列 (4费建筑)",
      category: "de_armor", direction: "🛡️ 防塔统一1甲",
      diffs: ["🛡️甲 2→1", "❤️血 9→10"],
      beforeText: "ATK 5 / HP 9 / ARM 2 / RNG 3",
      afterText: "ATK 5 / HP 10 / ARM 1 / RNG 3",
      overrides: { atk: 5, hp: 10, arm: 1, rng: 3 },
      reason: "五国 T1 防御工事统一为 1 甲标准。"
    },
    {
      id: "V2_ZOCOM_06", factionKey: "ZOCOM", cardId: "ZOCOM_06_sonicCar", cardName: "“破浪”净空声波车 (3费王牌)",
      category: "range_nerf", direction: "🎯 砍3费裸射3",
      diffs: ["🎯射 3→2(力场3)"],
      beforeText: "ATK 4 / HP 8 / ARM 1 / MOV 3 / RNG 3（3费无条件射程3）",
      afterText: "ATK 4 / HP 8 / ARM 1 / MOV 3 / RNG 2（踩净空力场才升至射程3）",
      overrides: {
        atk: 4, hp: 8, arm: 1, mov: 3, rng: 2,
        effect: "碟形六轮声波战车：常规射程 2 格，沿六角正轴无视空格贯穿 2 伤；当位于【净空力场】内时射程提升至 3 格且贯穿升至 3 伤！"
      },
      reason: "收回 3 费裸拍射程 3 的越界红利，但只要配合玄武车或信标铺开净空力场，依然是腾龙标志性的贯穿王牌！"
    },
    {
      id: "V2_ZOCOM_07", factionKey: "ZOCOM", cardId: "ZOCOM_07_xuanwuCarrier", cardName: "“玄武”谐振力场车 (4费)",
      category: "de_armor", direction: "🛡️ 去2甲提攻",
      diffs: ["🛡️甲 2→1", "⚔️攻 4→5", "❤️血 12→11", "👟移 3→2"],
      beforeText: "ATK 4 / HP 12 / ARM 2 / MOV 3 / RNG 2",
      afterText: "ATK 5 / HP 11 / ARM 1 / MOV 2 / RNG 2",
      overrides: { atk: 5, hp: 11, arm: 1, mov: 2, rng: 2 },
      reason: "移除 4 费 2 甲，主炮提至 5 攻，依靠白瓷偏转与净空力场回血稳扎稳打。"
    },
    {
      id: "V2_ZOCOM_08", factionKey: "ZOCOM", cardId: "ZOCOM_08_linTingxue", cardName: "★ 林 听雪 (4费英雄)",
      category: "range_nerf", direction: "🎯 砍射程&折射距离",
      diffs: ["🎯射 3→2", "🎯折射+2→+1格", "⚔️攻 4→5", "👟移 3→2"],
      beforeText: "ATK 4 / HP 9 / ARM 1 / MOV 3 / RNG 3 (友军折射+2射程)",
      afterText: "ATK 5 / HP 9 / ARM 1 / MOV 2 / RNG 2 (友军折射+1射程)",
      overrides: {
        atk: 5, hp: 9, arm: 1, mov: 2, rng: 2,
        effect: "被动【音叉折射】：周围 2 格友军【声波贯穿】伤害 +1；友军沿正轴穿过林听雪所在格射击时，声波经其音叉折射额外延长 1 格射程！"
      },
      reason: "杜绝后排借林听雪折射打出 5~6 格跨屏神仙炮，折射延距收敛为 +1 格并补至 5 攻。"
    },
    {
      id: "V2_ZOCOM_09", factionKey: "ZOCOM", cardId: "ZOCOM_09_redstarHazmat", cardName: "赤星重装防化合成排 (6费王牌)",
      category: "parity", direction: "⚖️ 收束移速",
      diffs: ["❤️血 14→13", "👟移 3→2"],
      beforeText: "ATK 6 / HP 14 / ARM 2 / MOV 3 / RNG 2",
      afterText: "ATK 6 / HP 13 / ARM 2 / MOV 2 / RNG 2",
      overrides: { atk: 6, hp: 13, arm: 2, mov: 2, rng: 2 },
      reason: "保留 6 费 T2 重装 2 甲+白瓷偏转王牌硬度，重型防化排移速回归标准 2 格。"
    },
    {
      id: "V2_ZOCOM_10", factionKey: "ZOCOM", cardId: "ZOCOM_10_jingzheGun", cardName: "“惊蛰”四足共振重炮 (7费)",
      category: "range_nerf", direction: "🔥 砍射程4&卸甲",
      diffs: ["🎯射 4→3", "🛡️甲 2→1", "❤️血 13→11"],
      beforeText: "ATK 8 / HP 13 / ARM 2 / MOV 2 / RNG 4（贯穿延伸实际打6格！）",
      afterText: "ATK 8 / HP 11 / ARM 1 / MOV 2 / RNG 3",
      overrides: { atk: 8, hp: 11, arm: 1, mov: 2, rng: 3 },
      reason: "惊蛰自带向目标身后延伸贯穿，原射程 4 实际能穿到 6 格远！收束至射程 3 与 1 甲。"
    },
    {
      id: "V2_ZOCOM_11", factionKey: "ZOCOM", cardId: "ZOCOM_11_huoZhenyue", cardName: "★ 霍 镇岳 (8费统领)",
      category: "range_nerf", direction: "🛡️ 砍3甲&射3→2",
      diffs: ["🛡️甲 3→2", "🎯射 3→2", "❤️血 19→18"],
      beforeText: "ATK 8 / HP 19 / ARM 3 / MOV 2 / RNG 3",
      afterText: "ATK 8 / HP 18 / ARM 2 / MOV 2 / RNG 2",
      overrides: { atk: 8, hp: 18, arm: 2, mov: 2, rng: 2 },
      reason: "统一 2 甲上限，主炮射程收至 2 格（依靠整轴声波贯穿仍可震击后排）。"
    },

    // ==================== 4. 青岚 (NOD — 11张：1~2费增强 & 砍全图无限射程) ====================
    {
      id: "V2_NOD_EX2", factionKey: "NOD", cardId: "NOD_EX2_wiretapDrone", cardName: "冷链窃听潜标 (1费)",
      category: "low_buff", direction: "⚡ 0攻升3攻!",
      diffs: ["⚔️攻 0→3", "❤️血 4→5", "🎯射 0→1"],
      beforeText: "ATK 0 / HP 4 / ARM 0 / MOV 4 / RNG 0（0攻纯挂件）",
      afterText: "ATK 3 / HP 5 / ARM 0 / MOV 4 / RNG 1（可隐身偷矿，亦可破隐5伤补刀！）",
      overrides: {
        atk: 3, hp: 5, arm: 0, mov: 4, rng: 1,
        keywords: ["跨回合光学迷彩", "移动海雾信标", "贴矿偷费"],
        effect: "电击侦察潜标：具备【跨回合光学迷彩】且自身即视为移动【海雾信标】；贴敌矿每轮初偷 +1 费，必要时可现身发动 3 攻近战电击（破隐 5 伤 / 对建 7 伤）！"
      },
      reason: "告别抽到两张 0 攻潜标只能发呆的尴尬，赋予 3 攻电击脉冲，进可偷电厂补刀、退可蹲矿偷费！"
    },
    {
      id: "V2_NOD_04", factionKey: "NOD", cardId: "NOD_04_harborGuard", cardName: "栈桥快反警备组 (2费)",
      category: "low_buff", direction: "⚡ 2费增强",
      diffs: ["⚔️攻 3→4", "❤️血 6→7"],
      beforeText: "ATK 3 / HP 6 / ARM 0 / MOV 3 / RNG 2",
      afterText: "ATK 4 / HP 7 / ARM 0 / MOV 3 / RNG 2",
      overrides: { atk: 4, hp: 7, arm: 0, mov: 3, rng: 2 },
      reason: "落地即走 2 格的 2 费先遣兵增强至 4 攻 7 血，开局抢通信站压制力拉满！"
    },
    {
      id: "V2_NOD_EX4", factionKey: "NOD", cardId: "NOD_EX4_cyberHacker", cardName: "白塔义体电子战小组 (2费)",
      category: "low_buff", direction: "⚡ 2费大幅增强",
      diffs: ["⚔️攻 3→4", "❤️血 6→7", "👟移 2→3"],
      beforeText: "ATK 3 / HP 6 / ARM 0 / MOV 2 / RNG 2",
      afterText: "ATK 4 / HP 7 / ARM 0 / MOV 3 / RNG 2（打装甲6伤+破甲1）",
      overrides: { atk: 4, hp: 7, arm: 0, mov: 3, rng: 2 },
      reason: "全面补强 2 费反甲特工：对机甲/载具一枪 6 伤并削减 1 甲，专克重装阵营！"
    },
    {
      id: "V2_NOD_03", factionKey: "NOD", cardId: "NOD_03_laserTower", cardName: "岸防激光拦截塔 (4费建筑)",
      category: "range_nerf", direction: "🎯 砍塔射4→3",
      diffs: ["🎯射 4→3", "❤️血 8→10"],
      beforeText: "ATK 7 / HP 8 / ARM 1 / RNG 4",
      afterText: "ATK 7 / HP 10 / ARM 1 / RNG 3",
      overrides: { atk: 7, hp: 10, arm: 1, rng: 3 },
      reason: "与其他四国防御塔统一为 3 格射程，补偿 2 点耐久保持高单发威慑。"
    },
    {
      id: "V2_NOD_06", factionKey: "NOD", cardId: "NOD_06_attackBike", cardName: "“黑潮”侦巡火箭摩托 (3费王牌)",
      category: "parity", direction: "👑 5移飙车王牌",
      diffs: ["⚔️攻 4→5", "🛡️甲 1→0"],
      beforeText: "ATK 4 / HP 7 / ARM 1 / MOV 5 / RNG 2",
      afterText: "ATK 5 / HP 7 / ARM 0 / MOV 5 / RNG 2",
      overrides: { atk: 5, hp: 7, arm: 0, mov: 5, rng: 2 },
      reason: "去掉摩托不合理的 1 甲，换取锋利的 5 攻（破袭高达 7 攻！），强化青岚高速奇袭招牌。"
    },
    {
      id: "V2_NOD_07", factionKey: "NOD", cardId: "NOD_07_mirageHover", cardName: "“海蜃”全息诱饵气垫车 (4费)",
      category: "parity", direction: "⚔️ 去甲提攻",
      diffs: ["⚔️攻 5→6", "🛡️甲 1→0"],
      beforeText: "ATK 5 / HP 9 / ARM 1 / MOV 4 / RNG 2",
      afterText: "ATK 6 / HP 9 / ARM 0 / MOV 4 / RNG 2",
      overrides: { atk: 6, hp: 9, arm: 0, mov: 4, rng: 2 },
      reason: "0 甲高攻气垫刺客，抓孤立敌军一炮 8 伤漂移撒信标。"
    },
    {
      id: "V2_NOD_08", factionKey: "NOD", cardId: "NOD_08_narumiHotaru", cardName: "★ 鸣海 萤 (4费英雄)",
      category: "parity", direction: "⚔️ 去甲提攻",
      diffs: ["⚔️攻 4→5", "🛡️甲 1→0"],
      beforeText: "ATK 4 / HP 9 / ARM 1 / MOV 5 / RNG 2",
      afterText: "ATK 5 / HP 9 / ARM 0 / MOV 5 / RNG 2",
      overrides: { atk: 5, hp: 9, arm: 0, mov: 5, rng: 2 },
      reason: "摩托领骑同步改为 5 攻 0 甲，单骑甩 EMP + 破袭连招斩杀线更干脆。"
    },
    {
      id: "V2_NOD_09", factionKey: "NOD", cardId: "NOD_09_coldchainJammer", cardName: "冷链电子干扰车 (5费)",
      category: "range_nerf", direction: "🎯 砍射程3→2",
      diffs: ["🎯射 3→2", "❤️血 11→9", "👟移 4→3"],
      beforeText: "ATK 5 / HP 11 / ARM 1 / MOV 4 / RNG 3",
      afterText: "ATK 5 / HP 9 / ARM 1 / MOV 3 / RNG 2",
      overrides: { atk: 5, hp: 9, arm: 1, mov: 3, rng: 2 },
      reason: "电子战辅助车不应兼具 4 移与 3 格远射，收束至射程 2 / 移速 3。"
    },
    {
      id: "V2_NOD_EX7", factionKey: "NOD", cardId: "NOD_EX7_mirageRelay", cardName: "“海市”高能棱镜中继车 (6费)",
      category: "range_nerf", direction: "🎯 射3→2补攻",
      diffs: ["🎯射 3→2", "⚔️攻 5→6"],
      beforeText: "ATK 5 / HP 10 / ARM 1 / MOV 3 / RNG 3",
      afterText: "ATK 6 / HP 10 / ARM 1 / MOV 3 / RNG 2",
      overrides: { atk: 6, hp: 10, arm: 1, mov: 3, rng: 2 },
      reason: "中继增幅车射程收至 2 格，补 1 点攻击力。"
    },
    {
      id: "V2_NOD_10", factionKey: "NOD", cardId: "NOD_10_prismCoastalGun", cardName: "“断潮”棱镜岸防激光车 (7费)",
      category: "range_nerf", direction: "🔥 砍全图无限射程!",
      diffs: ["🎯全图99→信标射4", "🎯常规射 4→3", "👟移 3→2"],
      beforeText: "ATK 7 / HP 10 / ARM 1 / MOV 3 / RNG 4（借信标全图99格无限白嫖！）",
      afterText: "ATK 7 / HP 10 / ARM 1 / MOV 2 / RNG 3（借信标最大延伸至射程4）",
      overrides: {
        atk: 7, hp: 10, arm: 1, mov: 2, rng: 3,
        keywords: ["信标折射(射程4)", "无反击破掩体"],
        effect: "常规射程 3 格；【天顶棱镜折射】：攻击位于己方【海雾信标】或【光学迷彩】单位 2 格内的敌军时，最大射程延伸至 4 格（取消原全图无限射程）且无视掩体与反击！"
      },
      reason: "彻底终结缩在自家泉水全图点名的无交互体验！改为常规 3 格、借信标折射至 4 格无反击。"
    },
    {
      id: "V2_NOD_11", factionKey: "NOD", cardId: "NOD_11_kuzeMio", cardName: "★ 久世 澪 (7费统领)",
      category: "range_nerf", direction: "🎯 射3→2去甲",
      diffs: ["🎯射 3→2", "🛡️甲 1→0", "❤️血 12→11"],
      beforeText: "ATK 6 / HP 12 / ARM 1 / MOV 3 / RNG 3",
      afterText: "ATK 6 / HP 11 / ARM 0 / MOV 3 / RNG 2",
      overrides: { atk: 6, hp: 11, arm: 0, mov: 3, rng: 2 },
      reason: "潜行黑客特工回归 2 格射程与 0 甲，依靠迷彩与火控策反制胜。"
    },

    // ==================== 5. 白鹫 (BH — 8张：2费强袭增强 & 高费平抑) ====================
    {
      id: "V2_BH_04", factionKey: "BH", cardId: "BH_04_skylineFlame", cardName: "天际喷火强袭班 (2费王牌)",
      category: "low_buff", direction: "⚡ 2费升5攻!",
      diffs: ["⚔️攻 4→5", "❤️血 7→8"],
      beforeText: "ATK 4 / HP 7 / ARM 1 / MOV 3 / RNG 1",
      afterText: "ATK 5 / HP 8 / ARM 1 / MOV 3 / RNG 1",
      overrides: { atk: 5, hp: 8, arm: 1, mov: 3, rng: 1 },
      reason: "全游戏唯一的 2 费纯近战起手兵！直补至 5 攻 8 血，贴脸一口 5 直伤+引燃极具压迫感！"
    },
    {
      id: "V2_BH_EX2", factionKey: "BH", cardId: "BH_EX2_cinderBreacher", cardName: "“死灰”过载爆破手 (2费)",
      category: "low_buff", direction: "⚡ 2费升6攻!",
      diffs: ["⚔️攻 5→6", "❤️血 5→6"],
      beforeText: "ATK 5 / HP 5 / ARM 0 / MOV 4 / RNG 1",
      afterText: "ATK 6 / HP 6 / ARM 0 / MOV 4 / RNG 1",
      overrides: { atk: 6, hp: 6, arm: 0, mov: 4, rng: 1 },
      reason: "搏命敢死兵提至 6 攻 6 血，更能冲过火线贴脸砍出高伤并引爆白磷罐！"
    },
    {
      id: "V2_BH_EX4", factionKey: "BH", cardId: "BH_EX4_mustangRecon", cardName: "“野马”空投引导侦察车 (2费)",
      category: "low_buff", direction: "⚡ 2费提4攻",
      diffs: ["⚔️攻 3→4", "❤️血 6→7", "👟移 4→3"],
      beforeText: "ATK 3 / HP 6 / ARM 0 / MOV 4 / RNG 2",
      afterText: "ATK 4 / HP 7 / ARM 0 / MOV 3 / RNG 2",
      overrides: { atk: 4, hp: 7, arm: 0, mov: 3, rng: 2 },
      reason: "2 费引导车告别 3 攻刮痧升至 4 攻 7 血（自带落地即走 1 格），前期点人挂火更稳。"
    },
    {
      id: "V2_BH_06", factionKey: "BH", cardId: "BH_06_hellhoundBuggy", cardName: "“地狱犬”油料突击车 (3费)",
      category: "parity", direction: "⚔️ 提5攻促殉爆",
      diffs: ["⚔️攻 4→5", "❤️血 7→6", "🛡️甲 1→0"],
      beforeText: "ATK 4 / HP 7 / ARM 1 / MOV 5 / RNG 2",
      afterText: "ATK 5 / HP 6 / ARM 0 / MOV 5 / RNG 2",
      overrides: { atk: 5, hp: 6, arm: 0, mov: 5, rng: 2 },
      reason: "提至 5 攻并改为 6 血 0 甲，既能打出高额收割，又更容易冲阵阵亡触发【油罐殉爆】铺满空降火海！"
    },
    {
      id: "V2_BH_07", factionKey: "BH", cardId: "BH_07_firelineTank", cardName: "炽线白磷支援坦 (4费)",
      category: "de_armor", direction: "🛡️ 去4费2甲提攻",
      diffs: ["🛡️甲 2→1", "⚔️攻 4→5", "❤️血 11→10", "👟移 4→2"],
      beforeText: "ATK 4 / HP 11 / ARM 2 / MOV 4 / RNG 2",
      afterText: "ATK 5 / HP 10 / ARM 1 / MOV 2 / RNG 2",
      overrides: { atk: 5, hp: 10, arm: 1, mov: 2, rng: 2 },
      reason: "移除违规的 4 费 2 甲与夸张的 4 移重坦速度，主炮升至 5 攻直挂二阶白磷火。"
    },
    {
      id: "V2_BH_09", factionKey: "BH", cardId: "BH_09_ravenTiltrotor", cardName: "“渡鸦”倾转旋翼猎杀机群 (5费王牌)",
      category: "parity", direction: "👑 7攻越脊空骑王牌",
      diffs: ["⚔️攻 6→7", "❤️血 10→9", "🛡️甲 1→0"],
      beforeText: "ATK 6 / HP 10 / ARM 1 / MOV 4 / RNG 2",
      afterText: "ATK 7 / HP 9 / ARM 0 / MOV 4 / RNG 2",
      overrides: { atk: 7, hp: 9, arm: 0, mov: 4, rng: 2 },
      reason: "白鹫最具代表性的越脊空骑王牌：去掉 1 甲换取恐怖的 7 攻（打燃烧目标 9 伤一击必杀）！"
    },
    {
      id: "V2_BH_10", factionKey: "BH", cardId: "BH_10_scorchedBreaker", cardName: "“焦土”白磷破城机甲 (7费)",
      category: "parity", direction: "⚖️ 收束移速",
      diffs: ["❤️血 15→14", "👟移 3→2"],
      beforeText: "ATK 7 / HP 15 / ARM 2 / MOV 3 / RNG 2",
      afterText: "ATK 7 / HP 14 / ARM 2 / MOV 2 / RNG 2（保留9费超限空投）",
      overrides: { atk: 7, hp: 14, arm: 2, mov: 2, rng: 2 },
      reason: "7 费重型破城机甲回归 2 移，鼓励利用白鹫 9 费超限空投直接砸脸敌方矿站。"
    },
    {
      id: "V2_BH_11", factionKey: "BH", cardId: "BH_11_oliviaSterling", cardName: "★ 奥莉维亚 · 斯特林 (8费统领)",
      category: "de_armor", direction: "🛡️ 3甲降2甲提攻",
      diffs: ["🛡️甲 3→2", "⚔️攻 7→8", "❤️血 18→17", "👟移 3→2"],
      beforeText: "ATK 7 / HP 18 / ARM 3 / MOV 3 / RNG 2",
      afterText: "ATK 8 / HP 17 / ARM 2 / MOV 2 / RNG 2",
      overrides: { atk: 8, hp: 17, arm: 2, mov: 2, rng: 2 },
      reason: "全游戏 8 费统领统一收束至 2 甲天花板，主炮提至 8 攻。"
    }
  ]
};
