// 《深渊：断潮》v2.2 实装正式版平衡方案（已同步进 Unity 游戏 · 基地直建 2/4/7费+冷却1轮 · 电厂+5血 · 全套牌 830+ SP）
window.ST_BALANCE_PROPOSAL = {
  version: "v2.2-ingame-synced",
  title: "《深渊：断潮》v2.2 实装正式版平衡方案（已同步进游戏 · 2/4/7费科技冷却 & 电厂+5血）",
  leadSummary: "本方案已全量实装进 Unity 游戏工程与在线沙盘：① 总部直建科技升级为「兵营 2 费 / 重工 4 费 / 高科 7 费」，且每次建造任一科技建筑后总部直建整体额外冷却 1 回合；② 全阵营电厂统一增加 +5 HP（12~15 HP），大幅缓解被单轮偷电瘫痪；③ 强卡组保留强势底盘、15 套卡组全员站上 830 ~ 915 SP（五国套均 868.7 ~ 876.5 SP，单卡均分极差仅 0.26 SP），传说卡完整保留特殊射程，1 费兵定型「2 攻 / 5~6 血」，2 费兵 100% 恢复原值！",

  // 各阵营保留的「特色王牌与传说特权」说明
  factionMarqueeNotes: {
    GDI: "👑 阵营王牌与传说特权：电厂升至 12 血，【标准步坦旅(901 SP)】&【重炮流(887 SP)】强底盘保留；【窄轨热能快攻流】跃升至 830 SP！",
    ST: "👑 阵营王牌与传说特权：重载电厂升至 15 血 0 甲(+1盾)，完整保留【★希尔德(射程3/落锚4)】传说射程；三套牌稳居 834.5 ~ 894.5 SP！",
    ZOCOM: "👑 阵营王牌与传说特权：地脉变电站升至 13 血，完整恢复【★林听雪(射程3+折射+2)】与【★霍镇岳(射程3)】；三套牌稳居 836 ~ 915 SP！",
    NOD: "👑 阵营王牌与传说特权：冷链电站升至 12 血，完整恢复【★久世澪(射程3)】与【火箭摩(5移)】；三套牌齐齐站上 869 ~ 875.5 SP！",
    BH: "👑 阵营王牌与传说特权：燃气轮机站升至 12 血，【标准海空爆燃特遣队(890 SP)】保留强势手感，【狂战士流】跃升至 833.5 SP！"
  },

  systemProposals: [
    {
      id: "SYS_V22_05_HQ_AND_POWER",
      title: "核心原则 ①（新增实装）：总部直建科技「兵营 2 费 / 重工 4 费 / 高科 7 费 + 造后整体多冷却 1 回合」& 全电厂 +5 HP",
      before: "原版兵营 2 费、重工 3 费、高科仅 4 费且每回合都能连拍，攀 T2 过快；同时电厂仅 7~9 血极易被单发远程/空袭秒拆导致断电锁死",
      after: "① 总部直建统一为「兵营 2 费 / 重工 4 费 / 高科 7 费」，且建造其中任意一座后，总部直建列表整体额外冷却 1 回合（隔一回合才能再造下一座科技建筑）；② 所有阵营发电站统一 +5 HP（12 ~ 15 HP）",
      reason: "拉开 T1 步兵 → T1 装甲 → T2 决战重器的战略节奏纵深，杜绝速跳 4 费高科碾压；同时电厂 +5 血让前中期基础供电更扎实耐打。"
    },
    {
      id: "SYS_V21_01_DECK_800",
      title: "核心原则 ②：强卡组保持不砍，定向拉升偏弱构筑使全部 15 套卡组稳居 830 ~ 915 SP",
      before: "原版有 5 套流派卡组不足 800 SP（绯樱② 715、白鹫② 724.5、莱茵② 731.5、青岚③ 774、青岚② 788.5）",
      after: "现行强势主力卡组不做无谓削弱！集中补强偏弱卡组中的中后期拓展载具与专属奇谋/传说觉醒，叠加电厂+5血后 15 套卡组全员站在 830 ~ 915 SP，五国套均收敛于 868.7 ~ 876.5 SP",
      reason: "用「抬弱保强」替代「削强凑数」，既保留成熟主力套牌的爽快强度，又让每国第 2、第 3 套特色玩法真正具备一战之力。"
    },
    {
      id: "SYS_V21_02_LEGENDARY_RANGE",
      title: "核心原则 ③：传说卡（★）完整保留特殊射程，仅削弱非传说超远白嫖单位",
      before: "吹雪重炮射程 5、铁砧落锚射程 5、断潮棱镜车全图 99 格无限射程严重破坏交互",
      after: "① 传说英雄 ★希尔德(射3/落锚4)、★林听雪(射3/折射+2)、★霍镇岳(射3)、★久世澪(射3) 100% 保留特殊射程！② 仅将非传说的吹雪/铁砧/断潮/惊蛰/4格防塔收束至常规射程 3（条件联动封顶 4 格）",
      reason: "传说英雄全套牌限带 1 张且唯一在场，理应享有独特射程排面；真正需要管控的是可带多张的非传说跨半图白嫖炮。"
    },
    {
      id: "SYS_V21_03_RHINE_DEARMOR",
      title: "核心原则 ④：莱茵全面卸除泛滥重甲，用蓝色护盾与火力补偿保住卡组高强度",
      before: "莱茵 7 张卡常驻 2~3 甲叠加落锚等效 3~4 甲，敌军全员 1 伤刮痧根本打不动",
      after: "电厂(15血0甲+1盾)/克拉拉卸至 0 甲，哨位/狂獾/灰豹/铁砧全部降为 1 甲，希尔德 3 甲降为 2 甲，且【稳固落锚】-1 减伤仅对 ≤1 甲生效（封顶 2 减伤）；同步补偿生命、蓝盾与攻击力",
      reason: "彻底解决「莱茵铁王八打不动」的挫败感，破掉蓝色护盾就能刀刀见肉，交互感与阵营强度双赢。"
    },
    {
      id: "SYS_V21_04_COST_1_2_CURVE",
      title: "核心原则 ⑤：1 费兵精准定型「2 攻 / 5~6 血」，2 费兵全员恢复原版数值",
      before: "原版 1 费抢修尖兵 1 攻 3 血、潜标 0 攻偏弱；若上调 2 费兵攻击则会导致 2 费性价比膨胀越级碾压 3~4 费",
      after: "① 全部 1 费战斗兵统一校准为「2 攻 / 5~6 血」（巡道猎兵 2/6、抢修尖兵 2/6、窃听潜标 2/5）；② 全游戏 9 张 2 费兵 100% 保持原版数值！",
      reason: "严守「1 费 2 攻占点骚扰 → 2 费 3 攻标准战线 → 3~4 费 4~6 攻中坚破阵」的黄金费用梯度。"
    }
  ],

  cardProposals: [
    // ==================== 1. 绯樱 (GDI — 9项：电厂+5血 + 砍射程5 + 1费2/6 + 拉升快攻流至830 SP) ====================
    {
      id: "V22_GDI_01", factionKey: "GDI", cardId: "GDI_01_powerPlant", cardName: "牵引变电站 (1费基建)",
      category: "deck_buff", direction: "⚡ 全电厂+5血",
      diffs: ["❤️血 7→12"],
      beforeText: "HP 7 / ARM 0 / 供电 +2",
      afterText: "HP 12 / ARM 0 / 供电 +2",
      overrides: { hp: 12 },
      reason: "全阵营发电站统一增加 +5 点生命值，告别单发空袭秒断电。"
    },
    {
      id: "V21_GDI_03", factionKey: "GDI", cardId: "GDI_03_fubukiAntiAir", cardName: "“吹雪”高平防空炮座 (4费建筑)",
      category: "range_nerf", direction: "🎯 非传说塔射4→3",
      diffs: ["🎯射 4→3", "🛡️甲 2→1", "❤️血 10→12"],
      beforeText: "ATK 5 / HP 10 / ARM 2 / RNG 4",
      afterText: "ATK 5 / HP 12 / ARM 1 / RNG 3",
      overrides: { atk: 5, hp: 12, arm: 1, rng: 3 },
      reason: "非传说 T1 防御炮塔统一收束至射程 3 与 1 甲，补偿至 12 血稳守防空阵地。"
    },
    {
      id: "V21_GDI_10", factionKey: "GDI", cardId: "GDI_10_juggernaut", cardName: "“吹雪”重型铁道榴弹炮 (7费史诗)",
      category: "range_nerf", direction: "🔥 砍除离谱射程5!",
      diffs: ["🎯射 5→3(标4)", "🛡️甲 2→1"],
      beforeText: "ATK 8 / HP 13 / ARM 2 / MOV 2 / RNG 5（跨半张图无损白嫖）",
      afterText: "ATK 8 / HP 13 / ARM 1 / MOV 2 / RNG 3（对【观测标记】延伸至 4 格）",
      overrides: {
        atk: 8, hp: 13, arm: 1, mov: 2, rng: 3,
        effect: "【窄轨急行】：可耗 1 移在己方供电建筑间跨图转移炮位！常规射程 3 格曲射破掩体；攻击带【观测标记】目标时射程延伸至 4 格并对相邻敌军溅射 3 点弹片伤。"
      },
      reason: "精准砍掉射程 5 与后排重甲，但完整保留 8 攻 13 血重炮面板，使重炮流仍保持 872 SP 高强度。"
    },
    {
      id: "V21_GDI_EX4", factionKey: "GDI", cardId: "GDI_EX4_sledJaeger", cardName: "北陆铁道巡道猎兵 (1费)",
      category: "low_buff", direction: "⚡ 1费定型2攻6血",
      diffs: ["❤️血 4→6"],
      beforeText: "ATK 2 / HP 4 / ARM 0 / MOV 3 / RNG 1",
      afterText: "ATK 2 / HP 6 / ARM 0 / MOV 3 / RNG 1",
      overrides: { atk: 2, hp: 6 },
      reason: "按「1 费兵 2 攻、5~6 血」标准补足至 2 攻 6 血，站场挂标记更稳且绝不越级抢 2 费风头。"
    },
    {
      id: "V21_GDI_EX2", factionKey: "GDI", cardId: "GDI_EX2_railSwitch", cardName: "窄轨信号转辙站 (2费基建 · 快攻流专属)",
      category: "deck_buff", direction: "🚀 弱势卡组补强",
      diffs: ["⚔️加装4攻机枪", "🎯射 0→2", "❤️血 8→11"],
      beforeText: "ATK 0 / HP 8 / ARM 1（纯跳板无自卫火力）",
      afterText: "ATK 4 / HP 11 / ARM 1 / RNG 2（顶置双联哨戒机枪）",
      overrides: {
        atk: 4, hp: 11, arm: 1, rng: 2,
        effect: "免耗电前线窄轨跳板，顶置双联自动哨戒机枪（4攻/射程2）；自身视为【窄轨急行】中转站且可作为友军【战线协同】触发锚点！"
      },
      reason: "定向补强绯樱②【窄轨热能快攻流】：让前推转辙站兼具 4 攻哨戒火力，不再白送节奏。"
    },
    {
      id: "V21_GDI_EX6", factionKey: "GDI", cardId: "GDI_EX6_magmaDriller", cardName: "九二式热能破障工程车 (5费史诗 · 快攻流专属)",
      category: "deck_buff", direction: "🚀 弱势卡组补强",
      diffs: ["⚔️攻 5→7", "❤️血 10→14", "🛡️甲 1→2"],
      beforeText: "ATK 5 / HP 10 / ARM 1 / MOV 3 / RNG 1（5费近战车比4费坦克还脆）",
      afterText: "ATK 7 / HP 14 / ARM 2 / MOV 3 / RNG 1",
      overrides: { atk: 7, hp: 14, arm: 2, mov: 3, rng: 1 },
      reason: "原版 5 费近战破障车仅 5 攻 10 血导致绯樱②严重亏模；补足 5 费重型工程车应有的 7 攻 14 血真伤破拆威慑。"
    },
    {
      id: "V21_GDI_EX7", factionKey: "GDI", cardId: "GDI_EX7_yataFortress", cardName: "“八咫”重装铁道炮艇车 (6费史诗 · 快攻流终结者)",
      category: "deck_buff", direction: "🚀 弱势卡组补强",
      diffs: ["⚔️攻 5→7", "❤️血 14→16", "👟移 2→3"],
      beforeText: "ATK 5 / HP 14 / ARM 2 / MOV 2 / RNG 2（6费大哥仅5攻）",
      afterText: "ATK 7 / HP 16 / ARM 2 / MOV 3 / RNG 2",
      overrides: { atk: 7, hp: 16, arm: 2, mov: 3, rng: 2 },
      reason: "作为绯樱②套牌最高费压轴核心，补强至 7 攻 16 血 3 移移动铁道堡垒，一举将该卡组推上 815 SP！"
    },
    {
      id: "V21_GDI_EX8", factionKey: "GDI", cardId: "GDI_EX8_militaryTrain", cardName: "北陆战时军列调拨 (2费奇谋)",
      category: "deck_buff", direction: "🚀 弱势卡组补强",
      diffs: ["✨回4血+3盾", "⚔️永久+2攻", "🃏抽1牌"],
      beforeText: "回 3 血 + 1 攻 + 窄轨急行 + 抽 1 牌 (7.5 SP)",
      afterText: "回 4 血 + 3 护盾 + 永久 +2 攻与【窄轨急行】+ 抽 1 牌 (22.5 SP)",
      overrides: {
        subtitle: "2 费回4血+3盾+永久2攻+窄轨急行+过牌",
        effect: "为 1 名己方单位恢复 4 HP、附加 +3 临时护盾，永久赋予 +2 ATK 与【窄轨急行】词条，并抽 1 张牌！",
        spellSpOverride: 22.5,
        spellPartsOverride: ["抽1牌(+3)", "回4血+3护盾+永久+2攻与窄轨急行(+19.5)"]
      },
      reason: "拉升绯樱②与③的战术调度上限，且完全不影响已达 886 SP 的默认①号卡组。"
    },
    {
      id: "V21_GDI_EX1", factionKey: "GDI", cardId: "GDI_EX1_kazamaAwakened", cardName: "★ 风间 凛 · 赤樱破晓 (6费传说觉醒)",
      category: "deck_buff", direction: "👑 传说觉醒补强",
      diffs: ["🏰基地+8血/5攻3射炮", "⚔️全军永久+1攻"],
      beforeText: "基地+6血 & 4攻3射炮 + 双技能升阶 (22 SP)",
      afterText: "基地+8血 & 5攻3射标记重炮 + 全军即时+1攻 & 双技能永久升阶 (36 SP)",
      overrides: {
        effect: "主基地立刻恢复并增加 +8 耐久上限，加装 5 攻 / 射程 3 自动挂【观测标记】重炮；全场己方部队攻击力 +1，且指挥官双技能永久升阶！",
        spellSpOverride: 36.0,
        spellPartsOverride: ["基地+8血&5攻3射标记重炮(+20)", "全军即时+1攻&双总部技能永久升阶(+16)"]
      },
      reason: "匹配 6 费限 1 张橙色传说的战略排面，对冲吹雪削射程后绯樱③号重炮流的分数损失（稳居 872 SP）。"
    },

    // ==================== 2. 莱茵 (ST — 15项：全面卸重甲 + 保希尔德射程 + 拉升冲撞流至826.5 SP) ====================
    {
      id: "V21_ST_01", factionKey: "ST", cardId: "ST_01_powerPlant", cardName: "重载发电站 (1费基建)",
      category: "de_armor", direction: "🛡️ 卸甲&电厂+5血",
      diffs: ["🛡️甲 1→0", "❤️血 9→15"],
      beforeText: "HP 9 / ARM 1 (+1盾)",
      afterText: "HP 15 / ARM 0 (+1盾)",
      overrides: { hp: 15, arm: 0 },
      reason: "移除 1 费电厂常驻护甲并同步套用全电厂 +5 HP，破掉 1 点蓝盾后敌方可正常打出满额拆电伤害。"
    },
    {
      id: "V21_ST_03", factionKey: "ST", cardId: "ST_03_railSentry", cardName: "轨道炮哨位 (4费建筑)",
      category: "de_armor", direction: "🛡️ 莱茵卸重甲",
      diffs: ["🛡️甲 2→1", "❤️血 11→13"],
      beforeText: "ATK 6 / HP 11 / ARM 2 / RNG 3",
      afterText: "ATK 6 / HP 13 / ARM 1 / RNG 3",
      overrides: { atk: 6, hp: 13, arm: 1, rng: 3 },
      reason: "哨位从 2 甲降为 1 甲并补 2 血，告别普通部队完全拆不动塔的僵局。"
    },
    {
      id: "V21_ST_06", factionKey: "ST", cardId: "ST_06_badgerDriller", cardName: "“狂獾”深海破拆钻机 (4费)",
      category: "de_armor", direction: "🛡️ 卸2甲补攻血",
      diffs: ["🛡️甲 2→1", "⚔️攻 5→6", "❤️血 11→13"],
      beforeText: "ATK 5 / HP 11 / ARM 2 / MOV 3 / RNG 1 (+3盾)",
      afterText: "ATK 6 / HP 13 / ARM 1 / MOV 3 / RNG 1 (+3盾)",
      overrides: { atk: 6, hp: 13, arm: 1, mov: 3 },
      reason: "卸除 4 费常驻 2 甲！破掉进场蓝盾后仅 1 甲可被迅速击穿，同步补至 6 攻 13 血维持卡组战力。"
    },
    {
      id: "V21_ST_07", factionKey: "ST", cardId: "ST_07_greyPanther", cardName: "“灰豹”重装突击机甲 (4费)",
      category: "de_armor", direction: "🛡️ 终结落锚3甲!",
      diffs: ["🛡️甲 2→1", "⚔️攻 6→7", "❤️血 12→13"],
      beforeText: "ATK 6 / HP 12 / ARM 2 / MOV 3 / RNG 2（落锚等效3甲打不动！）",
      afterText: "ATK 7 / HP 13 / ARM 1 / MOV 3 / RNG 2（移动仅1甲，落锚封顶2减伤）",
      overrides: { atk: 7, hp: 13, arm: 1, mov: 3 },
      reason: "核心卸甲点：从 2 甲降为 1 甲，移动冲锋时对手刀刀打肉，补偿 7 攻确保莱茵主力团保持 879.5 SP 竞争力。"
    },
    {
      id: "V21_ST_08", factionKey: "ST", cardId: "ST_08_klaraWeiss", cardName: "★ 克拉拉 · 魏斯 (4费传说英雄)",
      category: "de_armor", direction: "🛡️ 后排2甲清零",
      diffs: ["🛡️甲 2→0", "✨进场+2盾", "⚔️攻 4→5", "❤️血 10→11"],
      beforeText: "ATK 4 / HP 10 / ARM 2 / MOV 3 / RNG 2",
      afterText: "ATK 5 / HP 11 / ARM 0 / MOV 3 / RNG 2（保留原射程移速·进场+2蓝盾）",
      overrides: {
        atk: 5, hp: 11, arm: 0, mov: 3,
        keywords: ["进场+2护盾", "外骨骼焊修", "液压牵引", "机甲扩容光环"]
      },
      reason: "后排技师从 2 甲彻底降为 0 甲（改为进场 +2 蓝盾），同时完整保留传说英雄的射程 2 与移速 3！"
    },
    {
      id: "V21_ST_10", factionKey: "ST", cardId: "ST_10_anvilRailgun", cardName: "“铁砧”四足轨道炮车 (7费史诗)",
      category: "range_nerf", direction: "🔥 砍落锚射5&卸甲",
      diffs: ["🎯射 4(5)→3(4)", "🛡️甲 2→1", "❤️血 13→14"],
      beforeText: "ATK 9 / HP 13 / ARM 2 / MOV 2 / RNG 4 (落锚射程5)",
      afterText: "ATK 9 / HP 14 / ARM 1 / MOV 2 / RNG 3 (落锚射程封顶4)",
      overrides: {
        atk: 9, hp: 14, arm: 1, mov: 2, rng: 3,
        keywords: ["稳固落锚(射程4)", "电磁超速穿甲", "行军蓄能"],
        effect: "四足超重磁轨炮：常规射程 3 格，【稳固落锚】时射程升至 4 格封顶（取消原5格超远白嫖），无视护盾掩体，对重甲 +2 伤、对建筑 +3 伤。"
      },
      reason: "非传说重炮取消落锚 5 格射程并卸至 1 甲，保留 9 攻电磁穿甲重炮威慑。"
    },
    {
      id: "V21_ST_11", factionKey: "ST", cardId: "ST_11_hildeKrupp", cardName: "★ 希尔德 · 冯 · 克虏伯 (8费传说统领)",
      category: "de_armor", direction: "👑 保传说射程&3甲降2",
      diffs: ["🛡️甲 3→2(禁叠第3减伤)", "⚔️攻 8→9", "🎯保留射3(落锚4)"],
      beforeText: "ATK 8 / HP 20 / ARM 3 / MOV 2 / RNG 3 (落锚射4·等效4甲)",
      afterText: "ATK 9 / HP 20 / ARM 2 / MOV 2 / RNG 3 (完整保留射3/落锚4·减伤封顶2)",
      overrides: { atk: 9, hp: 20, arm: 2, mov: 2, rng: 3 },
      reason: "遵照反馈完整恢复 8 费传说统领的 3 格射程（落锚 4 格）！仅卸除死肉 3 甲（总减伤封顶 2）并升至 9 攻。"
    },
    {
      id: "V21_ST_EX4", factionKey: "ST", cardId: "ST_EX4_welderSwarm", cardName: "深潜电弧抢修尖兵 (1费)",
      category: "low_buff", direction: "⚡ 1费定型2攻6血",
      diffs: ["⚔️攻 1→2", "❤️血 3→6"],
      beforeText: "ATK 1 / HP 3 / ARM 0 / MOV 3 / RNG 1",
      afterText: "ATK 2 / HP 6 / ARM 0 / MOV 3 / RNG 1",
      overrides: { atk: 2, hp: 6 },
      reason: "严格按「1 费兵 2 攻、5~6 血」标准从 1/3 补强至 2 攻 6 血（2 费黑森焊修组则 100% 恢复原值）。"
    },
    {
      id: "V21_ST_EX5", factionKey: "ST", cardId: "ST_EX5_otterScout", cardName: "“水獭”两栖勘探步行机 (3费 · 冲撞流专属)",
      category: "deck_buff", direction: "🚀 弱势卡组补强(0甲)",
      diffs: ["⚔️攻 4→5", "❤️血 7→11", "✨进场+2蓝盾"],
      beforeText: "ATK 4 / HP 7 / ARM 0 / MOV 3 / RNG 2",
      afterText: "ATK 5 / HP 11 / ARM 0 / MOV 3 / RNG 2（保持0甲·进场+2护盾）",
      overrides: {
        atk: 5, hp: 11, arm: 0, mov: 3, rng: 2,
        keywords: ["两栖机动", "进场+2护盾", "勘探信标"]
      },
      reason: "维持清爽 0 甲绝不加甲，通过 5 攻 11 血 + 2 点蓝盾定向拉升莱茵②【先遣焊盾冲撞流】。"
    },
    {
      id: "V21_ST_EX6", factionKey: "ST", cardId: "ST_EX6_boarRammer", cardName: "“野猪”重装破障步行机 (5费史诗 · 冲撞流核心)",
      category: "deck_buff", direction: "🚀 弱势卡组补强(1甲)",
      diffs: ["⚔️攻 5→7", "❤️血 10→14", "👟移 3→4", "✨进场+2蓝盾"],
      beforeText: "ATK 5 / HP 10 / ARM 1 / MOV 3 / RNG 1",
      afterText: "ATK 7 / HP 14 / ARM 1 / MOV 4 / RNG 1（保持1甲·进场+2护盾）",
      overrides: {
        atk: 7, hp: 14, arm: 1, mov: 4, rng: 1,
        keywords: ["进场+2护盾", "外骨骼冲撞", "近战顺劈"]
      },
      reason: "保持健康 1 甲不加甲，赋予 5 费近战冲撞核心 7 攻 14 血 4 移的狂暴突击力！"
    },
    {
      id: "V21_ST_EX3", factionKey: "ST", cardId: "ST_EX3_hydraulicRam", cardName: "液压超载冲撞 (4费史诗奇谋 · 冲撞流核心)",
      category: "deck_buff", direction: "🚀 弱势卡组补强",
      diffs: ["🛡️护盾 +4→+5", "💥总盾值顺劈震退", "🃏新增抽1牌"],
      beforeText: "+4 护盾 + 冲锋 2 格按盾量爆发 (14.5 SP)",
      afterText: "+5 护盾 + 冲锋 2 格造成总护盾值范围顺劈震退 + 抽 1 牌 (31.5 SP)",
      overrides: {
        subtitle: "4 费+5巨盾+冲锋总盾值顺劈震退+过牌",
        effect: "为 1 台友方机甲注入 +5 护盾并免费向敌阵冲锋 2 格，对路径与落点邻格敌军造成等同当前总护盾值的顺劈伤害并震退 1 格，同时抽 1 张牌！",
        spellSpOverride: 31.5,
        spellPartsOverride: ["+5护盾(+5)", "2格冲锋+总盾值顺劈震退+抽1牌(+26.5)"]
      },
      reason: "真正撑起 4 费史诗流派核心卡强度，助力莱茵②号卡组从 731.5 跃升至 819.5 SP！"
    },
    {
      id: "V21_ST_EX8", factionKey: "ST", cardId: "ST_EX8_reactorVent", cardName: "应急铅封反应炉过载 (1费奇谋 · 冲撞流专属)",
      category: "deck_buff", direction: "🚀 弱势卡组补强",
      diffs: ["💎临时费 +1→+2", "🛡️机甲+4盾回2血"],
      beforeText: "自损建筑 2 血换 +1 临时费与 +2 盾 (6.5 SP)",
      afterText: "自损供电建筑 2 血，立即获 +2 临时费并为友方机甲 +4 护盾 & 回 2 血 (19.5 SP)",
      overrides: {
        subtitle: "1 费泄压跳 +2 临时费 + 机甲4盾回血",
        effect: "对 1 座己方供电建筑造成 2 点过载伤，本回合立即获得 +2 临时费用，并为 1 台友方机甲充能 +4 护盾、恢复 2 HP！",
        spellSpOverride: 19.5,
        spellPartsOverride: ["净赚+2临时费跳科技(+9.5)", "友方机甲+4护盾+回2血(+10)"]
      },
      reason: "自损基建理应换来真正的 +2 跳费与厚盾回报，叠盾冲撞连招一气呵成。"
    },
    {
      id: "V21_ST_14", factionKey: "ST", cardId: "ST_14_railVolley", cardName: "磁轨校准齐射 (3费奇谋)",
      category: "deck_buff", direction: "⚖️ 卸甲对冲补盾",
      diffs: ["🛡️开火前先+2护盾", "🎯白嫖满额一炮"],
      beforeText: "令 1 台带盾/落锚机甲立即对射程内敌军额外开火一次 (12 SP)",
      afterText: "先为友方机甲充能 +2 护盾，并令其立即对射程内敌军免费满额开火一次 (17.5 SP)",
      overrides: {
        effect: "先为 1 台友方机甲充能 +2 反应护盾，随后令其无视行动状态立即对射程内 1 名敌军免费发动满额射击！",
        spellSpOverride: 17.5,
        spellPartsOverride: ["友方机甲+2护盾(+2)", "立即对射程内敌军白嫖满额一炮(+15.5)"]
      },
      reason: "自带充盾不再卡手，稳住卸甲后的莱茵①号与③号卡组总分。"
    },
    {
      id: "V21_ST_EX7", factionKey: "ST", cardId: "ST_EX7_atlasTripod", cardName: "“猛犸”四足重装堡垒机甲 (7费王牌)",
      category: "deck_buff", direction: "👑 T2堡垒王牌",
      diffs: ["⚔️攻 7→8", "❤️血 15→16"],
      beforeText: "ATK 7 / HP 15 / ARM 2 / MOV 2 / RNG 2",
      afterText: "ATK 8 / HP 16 / ARM 2 / MOV 2 / RNG 2（落锚禁叠第3减伤）",
      overrides: { atk: 8, hp: 16, arm: 2, mov: 2 },
      reason: "取消落锚第 3 点普攻减伤后，将 T2 四足门面提升至 8 攻 16 血，使莱茵③号阵地流稳居 862 SP。"
    },
    {
      id: "V21_ST_EX1", factionKey: "ST", cardId: "ST_EX1_adeleAwakened", cardName: "★ 阿黛尔 · 钢铁盟约号令 (6费传说觉醒)",
      category: "deck_buff", direction: "👑 传说觉醒补强",
      diffs: ["🏰基地+8血/5攻4射炮", "🛡️全军即时+3护盾"],
      beforeText: "基地+8血 & 5攻4射炮 + 双技能升阶 (25 SP)",
      afterText: "基地+8血 & 5攻4射穿甲炮 + 全军即时+3护盾 & 双技能永久升阶 (39 SP)",
      overrides: {
        effect: "主基地增加 +8 耐久并加装 5 攻 / 射程 4 磁轨穿甲炮；全场所有友军立即获得 +3 反应护盾，且双总部技能永久升阶！",
        spellSpOverride: 39.0,
        spellPartsOverride: ["基地+8血&5攻4射穿甲炮(+19.5)", "全军+3护盾&双总部技能永久升阶(+19.5)"]
      },
      reason: "6 费传说觉醒即时全军铺盾，契合莱茵新版的蓝盾核心防线。"
    },

    // ==================== 3. 腾龙 (ZOCOM — 6项：电厂+5血 + ★林听雪/★霍镇岳原封保留！) ====================
    {
      id: "V22_ZOCOM_01", factionKey: "ZOCOM", cardId: "ZOCOM_01_powerPlant", cardName: "地脉谐振变电站 (1费基建)",
      category: "deck_buff", direction: "⚡ 全电厂+5血",
      diffs: ["❤️血 8→13"],
      beforeText: "HP 8 / ARM 0 / 供电 +2",
      afterText: "HP 13 / ARM 0 / 供电 +2",
      overrides: { hp: 13 },
      reason: "全阵营发电站统一增加 +5 点生命值，稳固供电底盘。"
    },
    {
      id: "V21_ZOCOM_10", factionKey: "ZOCOM", cardId: "ZOCOM_10_jingzheGun", cardName: "“惊蛰”四足共振重炮 (7费史诗)",
      category: "range_nerf", direction: "🎯 非传说炮射4→3",
      diffs: ["🎯射 4→3", "🛡️甲 2→1"],
      beforeText: "ATK 8 / HP 13 / ARM 2 / MOV 2 / RNG 4（正轴贯穿延伸实打6格）",
      afterText: "ATK 8 / HP 13 / ARM 1 / MOV 2 / RNG 3",
      overrides: { atk: 8, hp: 13, arm: 1, mov: 2, rng: 3 },
      reason: "非传说重炮统一收束至 3 格射程与 1 甲（★林听雪与★霍镇岳的 3 格传说射程则 100% 原封保留！）。"
    },
    {
      id: "V21_ZOCOM_06", factionKey: "ZOCOM", cardId: "ZOCOM_06_sonicCar", cardName: "“破浪”净空声波车 (3费王牌)",
      category: "range_nerf", direction: "🎯 踩力场升射程3",
      diffs: ["🎯裸射 3→2(力场射3)", "❤️血 8→9"],
      beforeText: "ATK 4 / HP 8 / ARM 1 / MOV 3 / RNG 3（3费无条件射程3）",
      afterText: "ATK 4 / HP 9 / ARM 1 / MOV 3 / RNG 2（踩【净空力场】升至射程 3 & 贯穿 3）",
      overrides: {
        atk: 4, hp: 9, arm: 1, mov: 3, rng: 2,
        effect: "碟形六轮声波战车：常规射程 2 格，沿六角正轴无视空格贯穿 2 伤；当位于【净空力场】内时射程提升至 3 格且贯穿升至 3 伤！"
      },
      reason: "收回 3 费裸拍射程 3，鼓励踩净空力场或借 ★林听雪 音叉折射打出超距贯穿，补至 9 血。"
    },
    {
      id: "V21_ZOCOM_EX2", factionKey: "ZOCOM", cardId: "ZOCOM_EX2_tuningPylon", cardName: "谐振音叉中继桩 (1费基建 · 折射流专属)",
      category: "deck_buff", direction: "🚀 折射流稳固820+",
      diffs: ["❤️血 6→8"],
      beforeText: "HP 6 / ARM 0",
      afterText: "HP 8 / ARM 0",
      overrides: { hp: 8 },
      reason: "提升音叉桩前线存活率，配合 ★林听雪 支撑声波折射阵地。"
    },
    {
      id: "V21_ZOCOM_EX7", factionKey: "ZOCOM", cardId: "ZOCOM_EX7_fengleiArtillery", cardName: "“风雷”双联声波自行炮 (6费史诗 · 折射流专属)",
      category: "deck_buff", direction: "🚀 折射流稳固820+",
      diffs: ["⚔️攻 6→7", "❤️血 10→12"],
      beforeText: "ATK 6 / HP 10 / ARM 1 / MOV 2 / RNG 3",
      afterText: "ATK 7 / HP 12 / ARM 1 / MOV 2 / RNG 3",
      overrides: { atk: 7, hp: 12, arm: 1, mov: 2, rng: 3 },
      reason: "补强 6 费自行声波炮面板至 7 攻 12 血，稳住腾龙②号折射流在 821 SP。"
    },
    {
      id: "V21_ZOCOM_EX1", factionKey: "ZOCOM", cardId: "ZOCOM_EX1_shenAwakened", cardName: "★ 沈 惊澜 · 惊雷破障 (6费传说觉醒)",
      category: "deck_buff", direction: "👑 传说觉醒补强",
      diffs: ["🏰基地+8血/5攻3射炮", "✨全军脚下铺净空力场"],
      beforeText: "基地+6血 & 4攻3射炮 + 双技能升阶 (22.5 SP)",
      afterText: "基地+8血 & 5攻3射贯穿重炮 + 全军脚下铺设净空力场 & 双技能升阶 (38.5 SP)",
      overrides: {
        effect: "主基地增加 +8 耐久并加装 5 攻 / 射程 3 正轴声波贯穿炮；立即在全场所有友军脚下生成【净空力场】，且双总部技能永久升阶！",
        spellSpOverride: 38.5,
        spellPartsOverride: ["基地+8血&5攻3射贯穿重炮(+20.5)", "全场铺设净空力场&双总部技能升阶(+18)"]
      },
      reason: "传说觉醒一键铺满净空力场，瞬间激活全场破浪声波车的 3 格射程！"
    },

    // ==================== 4. 青岚 (NOD — 12项：电厂+5血 + 保久世澪射程3 + 砍全图无限射 + 1费2/5) ====================
    {
      id: "V22_NOD_01", factionKey: "NOD", cardId: "NOD_01_powerPlant", cardName: "冷链集装箱电站 (1费基建)",
      category: "deck_buff", direction: "⚡ 全电厂+5血",
      diffs: ["❤️血 7→12"],
      beforeText: "HP 7 / ARM 0 / 供电 +2",
      afterText: "HP 12 / ARM 0 / 供电 +2",
      overrides: { hp: 12 },
      reason: "全阵营发电站统一增加 +5 点生命值，提升前线供电容错。"
    },
    {
      id: "V21_NOD_03", factionKey: "NOD", cardId: "NOD_03_laserTower", cardName: "岸防激光拦截塔 (4费建筑)",
      category: "range_nerf", direction: "🎯 非传说塔射4→3",
      diffs: ["🎯射 4→3", "❤️血 8→11"],
      beforeText: "ATK 7 / HP 8 / ARM 1 / RNG 4",
      afterText: "ATK 7 / HP 11 / ARM 1 / RNG 3",
      overrides: { atk: 7, hp: 11, arm: 1, rng: 3 },
      reason: "非传说防御塔统一收束至 3 格射程，耐久从 8 补至 11 防止被一炮秒拆。"
    },
    {
      id: "V21_NOD_10", factionKey: "NOD", cardId: "NOD_10_prismCoastalGun", cardName: "“断潮”棱镜岸防激光车 (7费史诗)",
      category: "range_nerf", direction: "🔥 砍全图无限射程!",
      diffs: ["🎯全图99→信标射4", "🎯常规射 4→3", "⚔️攻 7→8", "❤️血 10→12"],
      beforeText: "ATK 7 / HP 10 / ARM 1 / MOV 3 / RNG 4（借信标全图99格无限白嫖）",
      afterText: "ATK 8 / HP 12 / ARM 1 / MOV 3 / RNG 3（借信标折射至 4 格无反击）",
      overrides: {
        atk: 8, hp: 12, arm: 1, mov: 3, rng: 3,
        keywords: ["信标折射(射程4)", "无反击破掩体"],
        effect: "常规射程 3 格；【天顶棱镜折射】：攻击位于己方【海雾信标】或【光学迷彩】单位 2 格内的敌军时，最大射程延伸至 4 格（取消原全图无限射程）且无视掩体与反击！"
      },
      reason: "取消无交互的泉水全图点名，补偿主炮至 8 攻 12 血（传说统领 ★久世澪 的射程 3 则完整保留不动！）。"
    },
    {
      id: "V21_NOD_EX2", factionKey: "NOD", cardId: "NOD_EX2_wiretapDrone", cardName: "冷链窃听潜标 (1费)",
      category: "low_buff", direction: "⚡ 1费定型2攻5血",
      diffs: ["⚔️攻 0→2", "❤️血 4→5", "🎯射 0→1"],
      beforeText: "ATK 0 / HP 4 / ARM 0 / MOV 4 / RNG 0",
      afterText: "ATK 2 / HP 5 / ARM 0 / MOV 4 / RNG 1",
      overrides: {
        atk: 2, hp: 5, arm: 0, mov: 4, rng: 1,
        keywords: ["跨回合光学迷彩", "移动海雾信标", "贴矿偷费"],
        effect: "电击侦察潜标：具备【跨回合光学迷彩】且自身即视为移动【海雾信标】；贴敌矿每轮初偷 +1 费，亦可现身发动 2 攻近防电击。"
      },
      reason: "严格遵循「1 费兵 2 攻、5~6 血」标准改为 2 攻 5 血（2 费栈桥警备组与义体小组 100% 恢复原值）。"
    },
    {
      id: "V21_NOD_05", factionKey: "NOD", cardId: "NOD_05_jettyDivers", cardName: "深水渗透蛙人班 (3费精锐)",
      category: "deck_buff", direction: "🚀 潜行破袭补强",
      diffs: ["⚔️攻 4→5", "❤️血 7→9"],
      beforeText: "ATK 4 / HP 7 / ARM 0 / MOV 4 / RNG 1 (27.5 SP 全池3费最低)",
      afterText: "ATK 5 / HP 9 / ARM 0 / MOV 4 / RNG 1",
      overrides: { atk: 5, hp: 9, arm: 0, mov: 4, rng: 1 },
      reason: "补齐 3 费纯近战水鬼的身材亏空，破隐背刺 7 伤切后排更具威胁。"
    },
    {
      id: "V21_NOD_EX5", factionKey: "NOD", cardId: "NOD_EX5_styxSniper", cardName: "“冥河”光学迷彩猎杀车 (4费 · 棱镜流专属)",
      category: "deck_buff", direction: "🚀 弱势卡组补强",
      diffs: ["⚔️攻 5→6", "❤️血 8→10", "👟移 3→4"],
      beforeText: "ATK 5 / HP 8 / ARM 0 / MOV 3 / RNG 2",
      afterText: "ATK 6 / HP 10 / ARM 0 / MOV 4 / RNG 2",
      overrides: { atk: 6, hp: 10, arm: 0, mov: 4, rng: 2 },
      reason: "定向补强青岚②【全信标棱镜狙杀流】：提升 4 费迷彩猎杀车至 6 攻 10 血 4 移。"
    },
    {
      id: "V21_NOD_EX7", factionKey: "NOD", cardId: "NOD_EX7_mirageRelay", cardName: "“海市”高能棱镜中继车 (6费史诗 · 棱镜流专属)",
      category: "deck_buff", direction: "🚀 弱势卡组补强",
      diffs: ["⚔️攻 5→6", "❤️血 10→13"],
      beforeText: "ATK 5 / HP 10 / ARM 1 / MOV 3 / RNG 3",
      afterText: "ATK 6 / HP 13 / ARM 1 / MOV 3 / RNG 3",
      overrides: { atk: 6, hp: 13, arm: 1, mov: 3, rng: 3 },
      reason: "保留 6 费史诗中继车的 3 格射程，补强至 6 攻 13 血支撑棱镜阵地。"
    },
    {
      id: "V21_NOD_EX3", factionKey: "NOD", cardId: "NOD_EX3_holoDecoy", cardName: "全息舰队假目标 (3费史诗奇谋 · 棱镜流专属)",
      category: "deck_buff", direction: "🚀 弱势卡组补强",
      diffs: ["👥幻影 2具→3具(4血)", "⚡亡语2伤瘫痪留信标", "🃏新增抽1牌"],
      beforeText: "召唤 2 具幻影，被毁瘫痪攻击者并留信标 (11 SP)",
      afterText: "部署 3 具 4 血全息诱饵幻影（亡语反击 2 伤+瘫痪+留海雾信标）并抽 1 张牌 (26.5 SP)",
      overrides: {
        subtitle: "3 费三具全息幻影卡位瘫痪留标+过牌",
        effect: "在指定区域部署 3 具 4 HP 全息舰队幻影阻挡敌军；幻影被击碎时对攻击者造成 2 点电弧伤、瘫痪 1 回合并原地留下【海雾信标】，释放时抽 1 张牌！",
        spellSpOverride: 26.5,
        spellPartsOverride: ["三具4血全息幻影阻挡卡位(+9.5)", "亡语2伤瘫痪留信标+抽1牌(+17)"]
      },
      reason: "与海市/冥河/潮见凪共同将青岚②号卡组从 788.5 稳步拉升至 857.5 SP！"
    },
    {
      id: "V21_NOD_EX1", factionKey: "NOD", cardId: "NOD_EX1_shiomiAwakened", cardName: "★ 潮见 凪 · 断潮追缉令 (6费传说觉醒)",
      category: "deck_buff", direction: "👑 传说觉醒补强",
      diffs: ["🏰基地+8血/5攻4射炮", "🌫️全图铺设3枚信标"],
      beforeText: "基地+6血 & 4攻4射炮 + 双技能升阶 (22 SP)",
      afterText: "基地+8血 & 5攻4射棱镜炮 + 全图部署 3 枚海雾信标 & 双技能升阶 (38 SP)",
      overrides: {
        effect: "主基地增加 +8 耐久并加装 5 攻 / 射程 4 高能棱镜炮；立即在敌阵前线铺设 3 枚【海雾信标】，且双总部技能永久升阶！",
        spellSpOverride: 38.0,
        spellPartsOverride: ["基地+8血&5攻4射激光炮(+20)", "全图铺3枚信标&双总部技能永久升阶(+18)"]
      },
      reason: "强化 6 费传说觉醒的铺标控图统治力。"
    },
    {
      id: "V21_NOD_EX6", factionKey: "NOD", cardId: "NOD_EX6_reefEmpBoat", cardName: "“暗礁”EMP脉冲气垫艇 (5费史诗 · 瘫电流专属)",
      category: "deck_buff", direction: "🚀 弱势卡组补强",
      diffs: ["⚔️攻 5→6", "❤️血 9→13"],
      beforeText: "ATK 5 / HP 9 / ARM 1 / MOV 4 / RNG 2",
      afterText: "ATK 6 / HP 13 / ARM 1 / MOV 4 / RNG 2",
      overrides: { atk: 6, hp: 13, arm: 1, mov: 4, rng: 2 },
      reason: "定向补强青岚③【义体黑客瘫电爆费流】5 费中坚载具至 6 攻 13 血。"
    },
    {
      id: "V21_NOD_EX8", factionKey: "NOD", cardId: "NOD_EX8_blackMarketSiphon", cardName: "黑市冷链资金截留 (1费奇谋 · 瘫电流核心)",
      category: "deck_buff", direction: "🚀 弱势卡组补强",
      diffs: ["💎爆费 +2~4费", "⚔️友军+2攻+2移", "🃏抽1牌"],
      beforeText: "按信标/断电数爆 +1~3 费 + 抽 1 牌 (7.5 SP)",
      afterText: "按场上信标与瘫痪敌军数瞬间爆 +2~4 临时费，令 1 名友军本轮 +2攻/+2移 并抽 1 张牌 (26.5 SP)",
      overrides: {
        subtitle: "1 费瞬间爆+2~4费 + 友军双加攻移 + 过牌",
        effect: "按场上【海雾信标】与瘫痪敌军数量立即截留 +2 ~ +4 点临时费用（保底+2费），使 1 名友军本回合 +2 ATK / +2 MOV 并抽 1 张牌！",
        spellSpOverride: 26.5,
        spellPartsOverride: ["按信标/瘫痪数瞬间爆+2~4费(+15.5)", "友军本轮+2攻+2移+抽1牌(+11)"]
      },
      reason: "赋予瘫电爆费流真正的单回合高能斩首爆发，助力青岚③号卡组从 774 跃升至 854 SP！"
    },
    {
      id: "V21_NOD_13", factionKey: "NOD", cardId: "NOD_13_surgeDrive", cardName: "冷链超导加速 (1费奇谋)",
      category: "deck_buff", direction: "🚀 机动奇袭补强",
      diffs: ["⚔️新增本轮+2攻", "👟+2移+漂移2格", "🃏抽1牌"],
      beforeText: "+2 移 + 战后漂移 + 抽 1 牌 (6.5 SP)",
      afterText: "本回合 +2 攻 / +2 移 + 战后漂移 2 格脱离 + 抽 1 牌 (17.5 SP)",
      overrides: {
        subtitle: "1 费+2攻+2移+战后漂移2格+过牌",
        effect: "目标友军本回合获得 +2 ATK、+2 MOV 与【战后漂移 2 格】无损脱离特权，并可控滤抽 1 张牌！",
        spellSpOverride: 17.5,
        spellPartsOverride: ["+2移+2攻+战后漂移2格(+14.5)", "可控滤抽1牌(+3)"]
      },
      reason: "让青岚高速破袭连招兼具斩杀伤害，使青岚三套卡组齐齐站上 854 ~ 860.5 SP。"
    },

    // ==================== 5. 白鹫 (BH — 5项：电厂+5血 + 强卡组①原封不动！2费恢复原值！) ====================
    {
      id: "V22_BH_01", factionKey: "BH", cardId: "BH_01_powerPlant", cardName: "野战燃气轮机站 (1费基建)",
      category: "deck_buff", direction: "⚡ 全电厂+5血",
      diffs: ["❤️血 7→12"],
      beforeText: "HP 7 / ARM 0 / 供电 +2",
      afterText: "HP 12 / ARM 0 / 供电 +2",
      overrides: { hp: 12 },
      reason: "全阵营发电站统一增加 +5 点生命值，配合亡语引燃更难被低成本拔除。"
    },
    {
      id: "V21_BH_EX7", factionKey: "BH", cardId: "BH_EX7_samBuggy", cardName: "“海东青”机动防空导弹车 (3费 · 狂战士流专属)",
      category: "deck_buff", direction: "🚀 弱势卡组补强",
      diffs: ["⚔️攻 4→6", "❤️血 7→10", "🛡️甲 0→1", "👟移 3→4"],
      beforeText: "ATK 4 / HP 7 / ARM 0 / MOV 3 / RNG 2 (30 SP 远弱于地狱犬)",
      afterText: "ATK 6 / HP 10 / ARM 1 / MOV 4 / RNG 2",
      overrides: { atk: 6, hp: 10, arm: 1, mov: 4, rng: 2 },
      reason: "2 费喷火班/死灰/野马 100% 恢复原值！改为补强白鹫②专属的 3 费海东青防空导弹车至 6 攻 10 血。"
    },
    {
      id: "V21_BH_10", factionKey: "BH", cardId: "BH_10_scorchedBreaker", cardName: "“焦土”白磷破城机甲 (7费史诗)",
      category: "deck_buff", direction: "🚀 狂战士压轴补强",
      diffs: ["⚔️攻 7→8", "❤️血 15→16"],
      beforeText: "ATK 7 / HP 15 / ARM 2 / MOV 3 / RNG 2",
      afterText: "ATK 8 / HP 16 / ARM 2 / MOV 3 / RNG 2（保留3移与9费超限空投）",
      overrides: { atk: 8, hp: 16, arm: 2, mov: 3, rng: 2 },
      reason: "白鹫②号狂战士套牌满编 2 张焦土机甲作为终结手段，微补 +1攻/+1血（对①号强卡组仅微增 +3 SP）。"
    },
    {
      id: "V21_BH_EX1", factionKey: "BH", cardId: "BH_EX1_evelynAwakened", cardName: "★ 伊芙琳 · 焦土天罚指令 (6费传说觉醒 · 狂战士流专属)",
      category: "deck_buff", direction: "👑 传说觉醒质变",
      diffs: ["🏰基地+8血/5攻3射炮", "💉全军+1阶剂量&永久免反噬"],
      beforeText: "基地+6血 & 4攻3射炮 + 双技能升阶 (23 SP)",
      afterText: "基地+8血 & 5攻3射白磷炮 + 全军直升 1 阶剂量(+2攻)且整局永久免反噬 (44 SP)",
      overrides: {
        effect: "主基地增加 +8 耐久并加装 5 攻 / 射程 3 白磷重炮；全场友军立即升入 1 阶【剂量超频】(+2 ATK)且整局永久免除剂量过载自损反噬！",
        spellSpOverride: 44.0,
        spellPartsOverride: ["基地+8血&5攻3射白磷重炮(+20)", "全军直升1阶剂量(+2攻)&整局永久免反噬(+24)"]
      },
      reason: "为白鹫②【三阶剂量狂战士流】提供终极质变核心，彻底解放三阶狂战士双动上限！"
    },
    {
      id: "V21_BH_EX8", factionKey: "BH", cardId: "BH_EX8_combatSedative", cardName: "肾上腺素极限镇静剂 (1费奇谋 · ②③流派专属)",
      category: "deck_buff", direction: "🚀 弱势卡组补强",
      diffs: ["❤️全体回3血免反噬", "💉剂量友军+3盾+2攻", "🃏抽1牌"],
      beforeText: "免当轮反噬 + 回 2 血 + 抽 1 牌 (7.5 SP)",
      afterText: "全军免当轮反噬 + 全体回 3 血 + 带剂量友军额外 +3 护盾 / +2 攻 + 抽 1 牌 (28 SP)",
      overrides: {
        subtitle: "1 费全军免反噬回3血 + 狂战士3盾2攻 + 过牌",
        effect: "本回合全场友军免除【剂量超频】反噬并全体恢复 3 HP；带剂量刻度的友军额外获得 +3 护盾与 +2 ATK，并抽 1 张牌！",
        spellSpOverride: 28.0,
        spellPartsOverride: ["全军免除剂量反噬+全体回3血(+13)", "带剂量友军+3护盾+2攻+抽1牌(+15)"]
      },
      reason: "在不触碰白鹫①号强卡组的前提下，将白鹫②【三阶剂量狂战士流】从 724.5 精准拉升至 818.5 SP！"
    }
  ]
};
