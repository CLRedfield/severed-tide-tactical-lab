// 《深渊：断潮》五国 30 张战术牌组 · 全量验收数据库
window.SEVERED_TIDE_REVIEW_DATA = {
  version: "2.0-asymmetric-review",
  globalRules: [
    { label: "费用与矿站阶梯", detail: "T1 双方 3 费起步，每回合 +1；无矿上限 6 费。每座供电【矿站（4费/15HP/-1电）】提供 +3 资金上限与每回合 +1 产出（单矿 9 费 / 双矿 12 费 / 三矿 15 费，硬上限 20 费）。" },
    { label: "大本营直建科技树", detail: "兵营/工坊（2费/-1电）、重工/车厂（3费/-2电）、T2 科技（4费/-2电）点击大本营随时直建，不占 30 张牌库；建成 T2 且供电正常解锁 T2 部队与总部二技能。" },
    { label: "电力卡点与建筑回收", detail: "1 座电站（1费/+4电）刚好支撑 1矿(-1)+1兵营(-1)+1重工(-2)=4电；低电力(<0)锁死矿站、防御塔、T2 与二技能。场上任意非总部己方建筑可随时主动拆除回收 +1 临时费。" },
    { label: "构筑上限与断潮临界", detail: "30 张卡组执行阶梯上限（白≤3 / 蓝≤2 / 紫≤2 / 橙≤1）。橙卡遵循【传说唯一下场】（不回弃牌堆）；牌库单次消耗不洗回，抽空触发【断潮临界】（总部禁疗并每回合递增 -1/-2/-3 真伤）。" }
  ],
  quickTags: [
    "数值偏强", "数值偏弱", "费用卡手", "对15HP矿站乏力",
    "缺乏阵营特色", "与其他国雷同", "机制过于复杂", "与本国词条联动弱",
    "建议换新兵种", "射程/移速不合理"
  ],
  factions: [
    // =========================================================================
    // 1. 绯樱北陆守备队 (GDI)
    // =========================================================================
    {
      key: "GDI",
      name: "绯樱",
      fullName: "绯樱北陆守备队",
      region: "北岸 · 赤星共同体防务体系",
      accent: "#e04875",
      accentSoft: "rgba(224, 72, 117, 0.16)",
      emblem: "./assets/NationEmblems/ScarletSakura.png",
      commanderPortrait: "./assets/StoryPortraits/kazamaRin.png",
      commanderName: "★ 风间 凛 (Kazama Rin)",
      commanderTitle: "北陆守备队驻站总指挥",
      residueLabel: "0% 认知残余（免疫认知阻断与混乱）",
      rosterProfile: "战壕铁道合成旅 · 8 步炮班组 : 7 轨道装甲载具",
      corePhilosophy: "全基建天然构成「北陆窄轨网」跨图调兵；前排步坦抱团架起【战线协同】与【观测标记】，引导后排寒雾迫击炮与铁道重炮超距校射；矿工热能刃无视甲盾重拆工事。",
      counterSummary: "克制莱茵重甲铁桶（热能无视甲盾）与白鹫空降空骑（吹雪防空炮座 4 格拦截网）；惧怕青岚全图超距点杀关键供电节点。",
      skills: [
        {
          id: "GDI_SKILL_PASSIVE",
          slot: "被动",
          kind: "skill",
          techTier: "T0",
          name: "【指挥官被动】北岸破袭回馈",
          cost: 0,
          prereq: "常驻生效 · 每回合限 1 次",
          effect: "己方主动回合内，每当摧毁敌方 1 座非总部建筑，或集火消灭 1 名带有【观测标记】的敌方载具/英雄时，立即恢复 +1 点当前资金。",
          changeBadge: "触发拓宽",
          liveComparison: "原版仅限拆毁敌方建筑触发；新增“击杀带标记的敌方载具/英雄”也可回 1 费，让正面阵地战同样有稳定回费。"
        },
        {
          id: "GDI_SKILL_HQ1",
          slot: "总部①",
          kind: "skill",
          techTier: "T0",
          name: "【总部一技能】北陆铁道急送",
          cost: 2,
          prereq: "开局解锁 · 每回合 1 次",
          effect: "抽 1 张牌；令 1 个己方地面单位本回合 MOV +1 且临时获得【窄轨急行】（若目标已在己方建筑旁，脚下额外生成 1 格持续 2 轮的【寒雾掩护】）。\n★ 风间凛觉醒升级【极速绯铁急送(2费)】：抽 1 牌，友军 MOV +2、获【窄轨急行】且无条件在落点生成【寒雾掩护】。",
          changeBadge: "联动窄轨",
          liveComparison: "新增临时赋予【窄轨急行】，让普通坦克也能借总部调度在矿站与基地间瞬移救场。"
        },
        {
          id: "GDI_SKILL_HQ2",
          slot: "总部②",
          kind: "skill",
          techTier: "T2",
          name: "【总部二技能】赤星战线动员",
          cost: 3,
          prereq: "需【铁路炮械所(T2)】供电 · 每回合 1 次",
          effect: "检视牌库顶 2 张牌，选 1 张加入手牌、另 1 张置于牌库底；令场上至多 2 支处于【战线协同】的友军各恢复 2 HP 并净化破甲/燃烧。\n★ 风间凛觉醒升级【赤樱总动员(3费)】：检视 3 选 1 入手，全场所有协同友军恢复 3 HP 并本回合 ATK +1（无视 T2 炮械所存亡常驻可用）。",
          changeBadge: "保留优化",
          liveComparison: "补充了净化破甲与燃烧效果，提升对抗白鹫灼烧与青岚破甲的阵地韧性。"
        },
        {
          id: "GDI_SKILL_REPAIR",
          slot: "通用",
          kind: "skill",
          techTier: "T0",
          name: "【通用指令】修复建筑 / 守备协同(14张)",
          cost: 1,
          prereq: "开局解锁 · 每回合 1 次",
          effect: "【修复建筑(1费)】：为 1 座受损己方建筑恢复 3 HP（断潮临界时总部禁疗）。\n（附：14张标准模式专属战术【守备协同(1费)】：相邻有友军的未攻击部队本回合 ATK +1。）",
          changeBadge: "基础通用",
          liveComparison: "全阵营统一基础抢修指令。"
        }
      ],
      traits: [
        { id: "GDI_TRAIT_1", name: "窄轨急行（全基建互通）", desc: "所有正常供电的绯樱建筑（总部/矿站/守备营/检修厂/炮械所/防空炮座）均视为窄轨站点。位于任意站点相邻格时，仅耗 1 点移动力即可瞬移至另一座己方供电站点的相邻空格。" },
        { id: "GDI_TRAIT_2", name: "战线协同 & 观测标记", desc: "与友军或矿站/防空炮相邻激活【战线协同】。命中挂【观测标记】1 轮：其他友军下次主动攻击该目标伤害 +1（施加者处于协同时升至 +2）且无视掩体；T2 火炮对标记目标可超距校射。" },
        { id: "GDI_TRAIT_3", name: "热能切裂（重型破拆）", desc: "主动攻击无视目标物理护甲(ARM)、临时护盾(Guard)与废墟掩体，且对载具额外 +2 真伤、对建筑额外 +4~5 真伤（专为切穿重甲与强拆 15HP 矿站设计）。" },
        { id: "GDI_TRAIT_4", name: "寒雾掩护", desc: "目标格化为持续 2 轮的寒雾：格内单位所受远程（距离≥2）伤害 -2（最低 1），近战步兵从寒雾格出击时当回合 MOV +1。" }
      ],
      hqBuildings: [
        { id: "GDI_HQ", slot: "基地", kind: "hq_build", techTier: "T0", name: "北岸指挥所", cost: 0, power: "0", hp: 24, arm: 2, prereq: "开局自带部署", effect: "主基地（摧毁即战败），天然作为后方窄轨总站。风间凛觉醒后 +6 耐久并解锁自卫铁道炮（ATK 4 / RNG 3）。", art: "./assets/Outpost/hq_portrait.png" },
        { id: "GDI_BAR", slot: "直建①", kind: "hq_build", techTier: "T1", name: "北陆守备营", cost: 2, power: "-1", hp: 8, arm: 0, prereq: "点击大本营直建（建后整体多冷却1回合）", effect: "解锁 T1 步兵部署（守备步枪班、绯刃破拆班、★神谷绯奈），并作为前线窄轨瞬移站点。", art: "./assets/Outpost/infantry_portrait.png" },
        { id: "GDI_FAC", slot: "直建②", kind: "hq_build", techTier: "T1", name: "车辆检修厂", cost: 4, power: "-2", hp: 10, arm: 0, prereq: "点击大本营直建（建后整体多冷却1回合）", effect: "解锁 T1 载具部署（雪线烟雾轨道车、八九式守备坦克），同时连通窄轨网。", art: "./assets/Outpost/vehicle_portrait.png" },
        { id: "GDI_TECH", slot: "直建③", kind: "hq_build", techTier: "T2", name: "铁路炮械所", cost: 7, power: "-2", hp: 8, arm: 0, prereq: "需已建守备营或检修厂（建后整体多冷却1回合）", effect: "解锁 T2 决战单位（北陆寒雾迫击炮排、吹雪铁道重炮、★冰室茜）并点亮总部二技能【赤星战线动员】。", art: "./assets/Outpost/tech_portrait.png" }
      ],
      cards: [
        {
          id: "GDI_01_powerPlant", slot: "#01", inDefaultDeck: true, kind: "building", subRole: "供电基建", rarity: "common", count: 3, maxCount: 3,
          name: "牵引变电站", subtitle: "遭遇战固定起手①", cost: 1, overdriveCost: 0, techTier: "T0", prereq: "无前置 · 建筑旁空地",
          power: "+4", hp: 7, atk: null, arm: 0, mov: null, rng: null,
          keywords: ["窄轨站点"],
          effect: "提供 +4 电力供给，同时作为后方窄轨网络节点。后期富余时可主动拆除回收换取 +1 临时资金。",
          changeBadge: "保留校准", liveComparison: "保持 1费/+4电/7HP，新增作为窄轨网络站点能力。",
          art: "./assets/Outpost/powerPlant_portrait.png"
        },
        {
          id: "GDI_02_mine", slot: "#02", inDefaultDeck: true, kind: "building", subRole: "经济矿站", rarity: "common", count: 3, maxCount: 3,
          name: "北陆地热矿站", subtitle: "遭遇战固定起手②", cost: 4, overdriveCost: 0, techTier: "T0", prereq: "必须建在矿石(Ore)格",
          power: "-1", hp: 15, atk: null, arm: 0, mov: null, rng: null,
          keywords: ["窄轨站点", "+3上限/+1产出"],
          effect: "供电正常时：提供 +3 资金总上限，且每回合额外产出 +1 资金。建成即并入北陆窄轨网，后方部队可 1 移瞬移至矿站旁护矿！",
          changeBadge: "矿场不变", liveComparison: "严格维持现行 4费 / 15 HP / -1电 矿站规则；绯樱特色是矿站本身可作为窄轨列车护矿出口。",
          art: "./assets/Outpost/mine_portrait.png"
        },
        {
          id: "GDI_03_fubukiAntiAir", slot: "#03", inDefaultDeck: true, kind: "building", subRole: "防空工事", rarity: "rare", count: 2, maxCount: 2,
          name: "“吹雪”高平防空炮座", subtitle: "防空拦截网 & 前线窄轨站", cost: 4, overdriveCost: 0, techTier: "T1", prereq: "需【北陆守备营】或【车辆检修厂】",
          power: "-2", hp: 10, atk: 5, arm: 2, mov: null, rng: 4,
          keywords: ["窄轨站点", "对空拦截 4"],
          effect: "射程 4 高平两用重炮（修复代码缺失的 2 点护甲）。敌军在 4 格内空降部署、倾转旋翼机飞越停步、或施放空袭指令时，自动对其造成 4 点拦截伤害或削减一半指令威力（低电力停火）。",
          changeBadge: "修复强化", liveComparison: "补齐缺失的 ARM 2 减伤，并修正不再误拦截绯樱自家诡雷/烟雾。",
          art: "./assets/StructureModels/ScarletSakura/fubukiAntiAir_portrait.png"
        },
        {
          id: "GDI_04_rifleman", slot: "#04", inDefaultDeck: true, kind: "unit", subRole: "T1 步兵", rarity: "common", count: 3, maxCount: 3,
          name: "北陆守备步枪班", subtitle: "遭遇战固定起手③ · 观测架线核心", cost: 2, overdriveCost: 0, techTier: "T1", prereq: "需【北陆守备营】",
          power: "", hp: 8, atk: 3, arm: 1, mov: 3, rng: 2,
          keywords: ["战线协同", "观测标记"],
          effect: "【战线协同】：与友军或矿站相邻时 ARM +1（达 2 甲）；主动命中为目标附加【观测标记】（其他友军下次主动攻击 +1 伤且无视掩体；若开火时自身处于【战线协同】，该次标记增伤强化为 +2！）。",
          changeBadge: "机制强化", liveComparison: "HP 7→8，协同状态下打出的【观测标记】从 +1 升至 +2 伤且破掩体，强化前排侦察引导价值。",
          art: "./assets/Units/ScarletSakura/HokurikuGuardSquad_thumb.png"
        },
        {
          id: "GDI_05_scarletBlade", slot: "#05", inDefaultDeck: true, kind: "unit", subRole: "T1 步兵", rarity: "rare", count: 2, maxCount: 2,
          name: "“绯刃”热能破拆班", subtitle: "窄轨穿插重拆尖兵", cost: 3, overdriveCost: 0, techTier: "T1", prereq: "需【北陆守备营】",
          power: "", hp: 7, atk: 4, arm: 1, mov: 4, rng: 1,
          keywords: ["窄轨急行", "热能切裂"],
          effect: "【窄轨急行】：1 移在任意供电建筑间瞬移。【热能切裂】：攻击无视护甲、护盾与掩体，对载具 +2 伤（6真伤）、对建筑 +4 伤（单刀 8 真伤；配合协同标记一刀 10 真伤，两刀必爆 15HP 矿站！）。",
          changeBadge: "破拆校准", liveComparison: "对建筑加成从 +2 提升至 +4（单刀 8 真伤），解决矿站升为 15 HP 后完全拆不动的问题；坑道升级为全建筑窄轨互通。",
          art: "./assets/Units/ScarletSakura/ScarletBladeSquad_thumb.png"
        },
        {
          id: "GDI_06_snowlineRailCar", slot: "#06", inDefaultDeck: true, kind: "unit", subRole: "T1 载具", rarity: "common", count: 3, maxCount: 3,
          name: "雪线烟雾轨道车", subtitle: "移动排烟掩护 & 反潜巡逻车", cost: 3, overdriveCost: 0, techTier: "T1", prereq: "需【车辆检修厂】",
          power: "", hp: 9, atk: 3, arm: 1, mov: 4, rng: 2,
          keywords: ["窄轨急行", "观测标记", "排烟掩护"],
          effect: "【窄轨急行】；主动攻击步兵 +1 伤、附加【观测标记】并揭露周围 2 格光学迷彩；己方回合结束时若相邻有己方步兵，自动在该步兵格生成 1 回合【寒雾掩护】！",
          changeBadge: "重做升级", liveComparison: "原版雪线侦察车仅 8HP/反步兵+1 白板感重；现升级为可挂标记、破隐并自动为步兵铺寒雾的窄轨核心辅助车。",
          art: "./assets/Units/ScarletSakura/SnowlineScoutCar_thumb.png"
        },
        {
          id: "GDI_07_guardTank", slot: "#07", inDefaultDeck: true, kind: "unit", subRole: "T1 载具", rarity: "rare", count: 2, maxCount: 2,
          name: "八九式北陆守备坦克", subtitle: "步坦协同正面铁盾", cost: 4, overdriveCost: 0, techTier: "T1", prereq: "需【车辆检修厂】",
          power: "", hp: 12, atk: 5, arm: 2, mov: 3, rng: 2,
          keywords: ["战线协同", "援护步兵"],
          effect: "【战线协同】：与己方步兵相邻时 ATK +1（达 6 攻）、反击伤害 +1，且替相邻步兵拦截分担最多 2 点所受远程伤害。",
          changeBadge: "机制强化", liveComparison: "HP 11→12，协同状态下新增主动 ATK +1 且分担伤害提至 2 点，让步坦抱团真正推得动防线。",
          art: "./assets/Units/ScarletSakura/HokurikuGuardTank_thumb.png"
        },
        {
          id: "GDI_08_kamiyaHina", slot: "#08", inDefaultDeck: true, kind: "hero", subRole: "T1 英雄步兵", rarity: "legendary", count: 1, maxCount: 1,
          name: "★ 神谷 绯奈", subtitle: "“绯刃”热能突击队长", cost: 4, overdriveCost: 0, techTier: "T1", prereq: "需【北陆守备营】 · 传说唯一",
          power: "", hp: 9, atk: 5, arm: 1, mov: 4, rng: 1,
          keywords: ["窄轨急行", "热能切裂", "斩杀刷新"],
          effect: "【热能切裂】：无视甲盾掩体，对载具 7 真伤 / 对建筑 10 真伤！被动：摧毁敌方建筑/载具，或击杀带【观测标记】的敌军时，立即刷新主动技冷却并恢复 2 HP。",
          activeSkill: { name: "炽樱折返斩", cost: 2, cd: 1, range: 1, desc: "对相邻目标造成 5 点热能真伤（对建筑 8 真伤——普攻+主动技单回合 18 真伤单刷满血 15HP 矿站！），原格留下 2 轮【寒雾掩护】并免费折返跃迁最多 2 格。" },
          changeBadge: "破拆校准", liveComparison: "对建筑伤害适配 15HP 矿站（普攻10+技能8=18秒矿刷新冷却），且击杀带标记步兵也能刷新技能。",
          art: "./assets/Units/ScarletSakura/KamiyaHina_thumb.png"
        },
        {
          id: "GDI_09_cryoMortar", slot: "#09", inDefaultDeck: true, kind: "unit", subRole: "T2 步兵", rarity: "epic", count: 2, maxCount: 2,
          name: "北陆寒雾迫击炮排", subtitle: "极寒曲射 & 标记超距校射", cost: 5, overdriveCost: 0, techTier: "T2", prereq: "需【北陆守备营】+【铁路炮械所(T2)】",
          power: "", hp: 11, atk: 5, arm: 1, mov: 3, rng: 3,
          keywords: ["曲射破掩体", "前观校射", "寒雾落弹"],
          effect: "曲射支援步兵：轰碎目标格废墟掩体，并在目标相邻 1 名己方前排脚下生成【寒雾掩护】；【前观校射】：攻击带有【观测标记】的目标时射程提升至 4 格、伤害 +2（达 7 伤）且不消耗该标记！",
          changeBadge: "新增重做", liveComparison: "彻底替换原版违和借兵“腾龙顾问电磁合成排(6费)”，补齐纯正北陆寒雾与标记校射闭环。",
          art: "./assets/CustomArt/ScarletSakura/gdi_09_cryo_mortar.png"
        },
        {
          id: "GDI_10_juggernaut", slot: "#10", inDefaultDeck: true, kind: "unit", subRole: "T2 载具", rarity: "epic", count: 1, maxCount: 2,
          name: "“吹雪”重型铁道榴弹炮", subtitle: "跨站机动 5 格超远重炮", cost: 7, overdriveCost: 0, techTier: "T2", prereq: "需【车辆检修厂】+【铁路炮械所(T2)】",
          power: "", hp: 13, atk: 8, arm: 2, mov: 2, rng: 5,
          keywords: ["窄轨急行", "曲射破掩体", "标记溅射"],
          effect: "【窄轨急行】：可耗 1 移在己方供电建筑间跨图转移炮位！射程 5 格超远曲射，轰碎目标掩体；命中带【观测标记】目标时对相邻敌军溅射 3 点弹片伤害。",
          changeBadge: "机制强化", liveComparison: "新增【窄轨急行】与对标记目标溅射 3 伤，体现“铁道机动重炮”灵魂。",
          art: "./assets/Units/ScarletSakura/FubukiSelfPropelledGun_thumb.png"
        },
        {
          id: "GDI_11_himuroAkane", slot: "#11", inDefaultDeck: true, kind: "hero", subRole: "T2 英雄载具", rarity: "legendary", count: 1, maxCount: 1,
          name: "★ 冰室 茜", subtitle: "“红莲吹雪”除雪装甲列车", cost: 8, overdriveCost: 11, techTier: "T2", prereq: "需【车辆检修厂】+【铁路炮械所(T2)】 · 传说唯一",
          power: "", hp: 19, atk: 7, arm: 3, mov: 3, rng: 2,
          keywords: ["窄轨急行", "破冰冲锋 2格", "协同寒雾光环"],
          effect: "【破冰冲锋】：部署时真正沿选定六角直线向前冲撞最多 2 格，对路径及终点相邻敌军造成 5 点无视护甲伤害并向两侧震退，沿途铺设【寒雾掩护】；在场光环：全场处于【战线协同】或【寒雾】的友军 ATK +1、ARM +1。",
          overdriveDesc: "【超限 11 费】：冲锋结束后在车尾相邻空格免费部署 1 支本回合即可行动的【北陆守备步枪班】。",
          activeSkill: { name: "蒸汽破冰齐射", cost: 3, cd: 2, range: 3, desc: "对射程 2–3 扇形 3 格造成 5 点无视护甲真伤，轰碎掩体并转化为【寒雾掩护】。" },
          changeBadge: "修复强化", liveComparison: "修复代码里不会向前冲锋 2 格的缩水问题，光环新增寒雾与协同双覆盖 +1 ATK/+1 ARM。",
          art: "./assets/Units/ScarletSakura/HimuroAkane_thumb.png"
        },
        {
          id: "GDI_12_smokeVolley", slot: "#12", inDefaultDeck: true, kind: "spell", subRole: "战术奇谋", rarity: "rare", count: 2, maxCount: 2,
          name: "发烟筒齐投", subtitle: "0 费三格寒雾推进", cost: 0, overdriveCost: 0, techTier: "奇谋", prereq: "无建筑与电力前置",
          power: "", hp: null, atk: null, arm: null, mov: null, rng: 99,
          keywords: ["寒雾掩护"],
          effect: "依次选择相连的 3 个六角格转化为持续 2 轮的【寒雾掩护】（格内受远程伤害 -2，近战步兵出雾 MOV +1）。",
          changeBadge: "保留校准", liveComparison: "维持 0 费三连格寒雾，修正内战不被防空塔误拦截。",
          art: "./assets/Spells/ScarletSakura/smokeVolley_portrait.png"
        },
        {
          id: "GDI_13_frostMinefield", slot: "#13", inDefaultDeck: true, kind: "spell", subRole: "战术奇谋", rarity: "rare", count: 2, maxCount: 2,
          name: "冻土反装甲诡雷阵", subtitle: "隐形停步真伤 + 自动挂标记", cost: 1, overdriveCost: 0, techTier: "奇谋", prereq: "无前置 · 友军/建筑 4 格内",
          power: "", hp: null, atk: null, arm: null, mov: null, rng: 4,
          keywords: ["隐形诡雷", "观测标记"],
          effect: "在己方单位或建筑 4 格内的 2 个相邻空格暗置诡雷；敌军踏入时强制停步、承受 5 点无视护甲真伤并自动挂上【观测标记】！",
          changeBadge: "平衡校准", liveComparison: "限制在己方 4 格视野内布置（禁止 T1 隔空全图往敌方基地门口盲塞雷），补偿踩雷自动挂【观测标记】。",
          art: "./assets/Spells/ScarletSakura/frostMinefield_portrait.png"
        },
        {
          id: "GDI_14_whiteTowerOverload", slot: "#14", inDefaultDeck: true, kind: "spell", subRole: "战术奇谋", rarity: "rare", count: 2, maxCount: 2,
          name: "白塔频段逆向过载", subtitle: "破甲亮灯过牌 & 防御塔克星", cost: 2, overdriveCost: 0, techTier: "奇谋", prereq: "无前置 · 友军/建筑 4 格内",
          power: "", hp: null, atk: null, arm: null, mov: null, rng: 4,
          keywords: ["破甲 2", "观测标记", "抽 1 牌"],
          effect: "对 4 格内敌方目标造成 2 点伤害、破甲 2（持续 1 回合）并挂上【观测标记】，同时抽 1 张牌！若目标为自动防御塔则瘫痪 2 回合且伤害翻倍(4伤)；若带神经残余则额外停滞 1 回合。",
          changeBadge: "泛用重做", liveComparison: "原版打无残余阵营（莱茵/腾龙）极亏；现重做为自带破甲2+挂标记+抽1牌的泛用神卡，保留克制炮塔/残余彩蛋。",
          art: "./assets/Spells/ScarletSakura/whiteTowerOverload_portrait.png"
        },
        {
          id: "GDI_15_crimsonOffensive", slot: "#15", inDefaultDeck: true, kind: "spell", subRole: "终极奇谋", rarity: "epic", count: 1, maxCount: 2,
          name: "【终极】北陆赤樱总攻令", subtitle: "全军突击连斩 · 超限全员真伤", cost: 8, overdriveCost: 11, techTier: "奇谋", prereq: "无建筑与电力前置",
          power: "", hp: null, atk: null, arm: null, mov: null, rng: 0,
          keywords: ["全场强化", "击杀再动"],
          effect: "本回合全场己方单位 MOV +2、ATK +3，移动无视地形额外消耗，且首次击败敌军后恢复 1 次攻击与 1 点移动力。",
          overdriveDesc: "【超限 11 费】：全场友军本回合额外获得【热能切裂】（全员无视护甲与护盾刀刀真伤）！",
          changeBadge: "曲线优化", liveComparison: "费用从 9(超限12) 微调至 8(超限11)，更丝滑契合单矿 9 费与双矿 12 费节奏。",
          art: "./assets/Spells/ScarletSakura/crimsonSakuraOffensive_portrait.png"
        },
        // 进阶构筑拓展池
        {
          id: "GDI_EX1_kazamaAwakened", slot: "#EX1", inDefaultDeck: false, kind: "awakening", subRole: "指挥官觉醒(拓展)", rarity: "legendary", count: 0, maxCount: 1,
          name: "★ 风间 凛 · 赤樱破晓", subtitle: "进阶自定义构筑解锁", cost: 6, overdriveCost: 9, techTier: "奇谋", prereq: "无前置 · 作用于指挥所 · 传说唯一",
          power: "", hp: null, atk: 4, arm: null, mov: null, rng: 3,
          keywords: ["总部武装化", "双技能升级"],
          effect: "【北岸指挥所】+6 耐久上限，永久解锁自卫铁道炮（ATK 4 / RNG 3，命中挂观测标记），永久升级两大总部技能且二技能免除 T2 前置。",
          overdriveDesc: "【超限 9 费】（单矿满载即开）：全场己方单位立即 +2 ATK / +1 MOV，所有己方建筑恢复 4 HP。",
          changeBadge: "进阶拓展", liveComparison: "保留自定义构筑核心觉醒橙。",
          art: "./assets/Spells/ScarletSakura/kazamaRinAwakened_portrait.png"
        },
        {
          id: "GDI_EX2_railSwitch", slot: "#EX2", inDefaultDeck: false, kind: "building", subRole: "前线工事(拓展)", rarity: "rare", count: 0, maxCount: 2,
          name: "窄轨信号转辙站", subtitle: "免耗电前线瞬移跳板", cost: 2, overdriveCost: 0, techTier: "T1", prereq: "可建在任意己方单位相邻空格",
          power: "0", hp: 8, atk: null, arm: 1, mov: null, rng: null,
          keywords: ["窄轨站点", "战线协同锚点"],
          effect: "不耗电的前线微型转辙站！可直接由前线步兵拍下作为【窄轨急行】瞬移出口，并为相邻友军激活【战线协同】。",
          changeBadge: "进阶拓展", liveComparison: "新增拓展构筑卡，打破 33 选 30 卡池限制，支持极致窄轨穿插流。",
          art: "./assets/CustomArt/ScarletSakura/gdi_ex2_rail_switch.png"
        },
        {
          id: "GDI_EX3_avalancheBarrage", slot: "#EX3", inDefaultDeck: false, kind: "spell", subRole: "战术奇谋(拓展)", rarity: "epic", count: 0, maxCount: 2,
          name: "极寒雪崩重炮齐射", subtitle: "全图标记点名轰炸", cost: 5, overdriveCost: 0, techTier: "奇谋", prereq: "无建筑与电力前置",
          power: "", hp: null, atk: null, arm: null, mov: null, rng: 99,
          keywords: ["观测标记联动", "寒雾落弹"],
          effect: "对全图所有带有【观测标记】的敌方单位与建筑各降下 1 发 5 点曲射重炮，并在每个落点生成 1 格【寒雾掩护】。",
          changeBadge: "进阶拓展", liveComparison: "新增拓展构筑卡，强化多侦察标记炮击流派。",
          art: "./assets/CustomArt/ScarletSakura/gdi_ex3_avalanche_barrage.png"
        },
        {
          id: "GDI_EX4_sledJaeger", slot: "#EX4", inDefaultDeck: false, kind: "unit", subRole: "T1 巡道斥候(拓展)", rarity: "common", count: 0, maxCount: 3,
          name: "北陆铁道巡道猎兵", subtitle: "1 费窄轨抢点与校射前哨", cost: 1, overdriveCost: 0, techTier: "T1", prereq: "需【北陆守备营】",
          power: "", hp: 4, atk: 2, arm: 0, mov: 3, rng: 1,
          keywords: ["窄轨急行", "观测标记"],
          effect: "披挂铁路深绯轻甲与雪地防寒斗篷的双人巡道侦察组：可借【窄轨急行】1 移跨站抢占外围通信站，近战交火时用激光测距仪为敌军挂上【观测标记】引导后排集火。",
          changeBadge: "新卡扩充", liveComparison: "补齐绯樱 1 费低曲线灵活占点与标记触发器。",
          art: "./assets/CustomArt/ScarletSakura/gdi_ex4_rail_jaeger.png"
        },
        {
          id: "GDI_EX5_whiteFoxCar", slot: "#EX5", inDefaultDeck: false, kind: "unit", subRole: "T1 前观车(拓展)", rarity: "rare", count: 0, maxCount: 2,
          name: "“白狐”前观校射装甲车", subtitle: "免开火自动亮灯 · 重炮最佳搭档", cost: 3, overdriveCost: 0, techTier: "T1", prereq: "需【车辆检修厂】",
          power: "", hp: 7, atk: 3, arm: 1, mov: 3, rng: 2,
          keywords: ["窄轨急行", "观测标记", "双目标亮灯"],
          effect: "配备升降式极寒光电桅杆的六轮侦察车：主动命中挂【观测标记】；且己方回合结束时自动为周围 3 格内最近 1 名未标记敌军额外挂上【观测标记】（无需开火也能导引迫击炮与雪崩齐射！）。",
          changeBadge: "新卡扩充", liveComparison: "专精远程炮兵流派的核心前观引导载具。",
          art: "./assets/CustomArt/ScarletSakura/gdi_ex5_white_fox_car.png"
        },
        {
          id: "GDI_EX6_magmaDriller", slot: "#EX6", inDefaultDeck: false, kind: "unit", subRole: "T1 破障车(拓展)", rarity: "epic", count: 0, maxCount: 2,
          name: "九二式热能破障工程车", subtitle: "5 费双臂热能圆锯破城履带车", cost: 5, overdriveCost: 0, techTier: "T1", prereq: "需【车辆检修厂】",
          power: "", hp: 10, atk: 5, arm: 1, mov: 3, rng: 1,
          keywords: ["窄轨急行", "热能切裂", "亡语寒雾"],
          effect: "北陆矿山工兵改装的重型除雪破障履带车，双液压臂挂载白热等离子切岩圆锯：拥有【热能切裂】（无视护甲与护盾，对载具 7 真伤、对建筑 9 真伤），退场时冷却蒸汽爆裂在原格留下 2 轮【寒雾掩护】。",
          changeBadge: "新卡扩充", liveComparison: "强化窄轨热能拆家流的中坚装甲。",
          art: "./assets/CustomArt/ScarletSakura/gdi_ex6_thermal_breacher.png"
        },
        {
          id: "GDI_EX7_yataFortress", slot: "#EX7", inDefaultDeck: false, kind: "unit", subRole: "T2 铁道炮车(拓展)", rarity: "epic", count: 0, maxCount: 2,
          name: "“八咫”重装铁道炮艇车", subtitle: "本身即算窄轨站点的 6 费 2 甲炮车", cost: 6, overdriveCost: 0, techTier: "T2", prereq: "需【车辆检修厂】+【铁路炮械所(T2)】",
          power: "", hp: 14, atk: 5, arm: 2, mov: 2, rng: 2,
          keywords: ["窄轨急行", "战线协同", "移动窄轨出口"],
          effect: "搭载双联机关炮塔与受电弓信号架的 6 费 2 甲重装甲铁道战列炮车：在场期间自身即视为一座供电【窄轨站点】，后方绯刃与守备步兵可直接窄轨瞬移至八咫车旁展开围攻！",
          changeBadge: "新卡扩充", liveComparison: "把窄轨终点站直接推到敌方基地脸上的战略支点。",
          art: "./assets/CustomArt/ScarletSakura/gdi_ex7_yata_rail_fort.png"
        },
        {
          id: "GDI_EX8_militaryTrain", slot: "#EX8", inDefaultDeck: false, kind: "spell", subRole: "后勤奇谋(拓展)", rarity: "common", count: 0, maxCount: 3,
          name: "北陆战时军列调拨", subtitle: "过牌修工事 + 赋予窄轨急行", cost: 2, overdriveCost: 0, techTier: "奇谋", prereq: "无建筑与电力前置",
          power: "", hp: null, atk: null, arm: null, mov: null, rng: 99,
          keywords: ["抽 1 牌", "窄轨调度", "修建筑"],
          effect: "抽 1 张牌；为 1 个己方单位或建筑恢复 3 HP，若目标为地面单位则本回合额外获得【窄轨急行】与 +1 ATK。",
          changeBadge: "新卡扩充", liveComparison: "丝滑润滑窄轨流与防快攻续航。",
          art: "./assets/CustomArt/ScarletSakura/gdi_ex8_military_train.png"
        }
      ],
      deckPresets: [
        {
          id: "gdi_std", name: "① 标准步坦铁道旅 (默认30张)", desc: "步坦协同架线 + 迫击炮/重炮远距校射的全能均衡构筑",
          counts: { GDI_01_powerPlant:3, GDI_02_mine:3, GDI_03_fubukiAntiAir:2, GDI_04_rifleman:3, GDI_05_scarletBlade:2, GDI_06_snowlineRailCar:3, GDI_07_guardTank:2, GDI_08_kamiyaHina:1, GDI_09_cryoMortar:2, GDI_10_juggernaut:1, GDI_11_himuroAkane:1, GDI_12_smokeVolley:2, GDI_13_frostMinefield:2, GDI_14_whiteTowerOverload:2, GDI_15_crimsonOffensive:1 }
        },
        {
          id: "gdi_rail_rush", name: "② 窄轨热能快攻拆矿流", desc: "巡道猎兵+转辙站前推跳板，热能破拆班与九二式破障车跨图瞬移秒拆敌矿",
          counts: { GDI_01_powerPlant:3, GDI_02_mine:3, GDI_EX4_sledJaeger:3, GDI_04_rifleman:3, GDI_05_scarletBlade:2, GDI_EX2_railSwitch:2, GDI_06_snowlineRailCar:2, GDI_08_kamiyaHina:1, GDI_EX6_magmaDriller:2, GDI_EX7_yataFortress:2, GDI_12_smokeVolley:2, GDI_13_frostMinefield:2, GDI_EX8_militaryTrain:2, GDI_15_crimsonOffensive:1 }
        },
        {
          id: "gdi_artillery", name: "③ 白狐前观重炮洗地流", desc: "白狐前观车自动亮灯，配合双迫击炮、双铁道重炮与雪崩齐射全图点名",
          counts: { GDI_01_powerPlant:3, GDI_02_mine:3, GDI_03_fubukiAntiAir:2, GDI_04_rifleman:3, GDI_EX5_whiteFoxCar:2, GDI_07_guardTank:2, GDI_09_cryoMortar:2, GDI_10_juggernaut:2, GDI_11_himuroAkane:1, GDI_EX1_kazamaAwakened:1, GDI_14_whiteTowerOverload:2, GDI_EX8_militaryTrain:2, GDI_EX3_avalancheBarrage:2, GDI_12_smokeVolley:2, GDI_15_crimsonOffensive:1 }
        }
      ]
    },

    // =========================================================================
    // 2. 莱茵黑森防务军团 (ST)
    // =========================================================================
    {
      key: "ST",
      name: "莱茵",
      fullName: "钢铁盟约 · 黑森防务军团",
      region: "欧陆远征军 · 零号海沟打捞团",
      accent: "#e2a43b",
      accentSoft: "rgba(226, 164, 59, 0.16)",
      emblem: "./assets/NationEmblems/Rhine.png",
      commanderPortrait: "./assets/StoryPortraits/adele.png",
      commanderName: "★ 阿黛尔 · 冯 · 施泰因",
      commanderTitle: "黑森远东防务远征军总监",
      residueLabel: "0% 认知残余（封闭铅钢座舱与法拉第笼）",
      rosterProfile: "无杂兵·全精英机甲团 · 4 焊修技师 : 11 步行机甲",
      corePhilosophy: "彻底裁撤廉价步枪班！2 费起手即是外骨骼焊修机械师，推着重机甲 +1 移并循环焊接蓝色【反应护盾(Guard)】；重工自带护盾直开，以破拆钻机、ZOC 警戒机与 5 格超速磁轨炮稳步碾压。",
      counterSummary: "ZOC 拦截网 + 9HP装甲电厂 + 法拉第盾机天克青岚飙车绕后与断电；惧怕绯樱热能真伤与白鹫二阶白磷火持续融穿。",
      skills: [
        {
          id: "ST_SKILL_PASSIVE",
          slot: "被动",
          kind: "skill",
          techTier: "T0",
          name: "【指挥官被动】铅封装甲冗余",
          cost: 0,
          prereq: "常驻生效 · 每回合限 1 次",
          effect: "每个回合（含敌方回合）首次有己方机甲或非总部建筑受击后生命值降至 ≤50% 且存活时，立即自动弹出 +2 反应护盾(Guard)；若发生在己方主动回合，额外恢复 +1 点当前资金。",
          changeBadge: "保留核心",
          liveComparison: "维持防秒杀护盾回馈机制。"
        },
        {
          id: "ST_SKILL_HQ1",
          slot: "总部①",
          kind: "skill",
          techTier: "T0",
          name: "【总部一技能】液压锁定支架",
          cost: 1,
          prereq: "开局解锁 · 每回合 1 次",
          effect: "令 1 个己方单位获得 +2 反应护盾(Guard)，且本回合移动最多 1 格后依然保持【稳固落锚】；若该单位本回合尚未移动，额外抽 1 张牌！\n★ 阿黛尔觉醒升级【全液压锚定(1费)】：抽 1 牌，赋予 +3 护盾且全步数移动后仍保持【稳固落锚】。",
          changeBadge: "手感质变",
          liveComparison: "新增“移动 1 格仍保落锚”，彻底解决莱茵机甲动一步就变白板只能罚站的问题！"
        },
        {
          id: "ST_SKILL_HQ2",
          slot: "总部②",
          kind: "skill",
          techTier: "T2",
          name: "【总部二技能】黑森重装整备",
          cost: 3,
          prereq: "需【装甲试制厂(T2)】供电 · 每回合 1 次",
          effect: "检视牌库顶 2 张牌选 1 张入手、另 1 张置底；为场上 1 台己方机甲恢复 4 HP 且本回合 ATK +1。\n★ 阿黛尔觉醒升级【原初母本屏障(3费)】：检视 3 选 1，全场所有己方机甲与建筑恢复 3 HP 并获得 1 轮【电磁绝缘】（免 T2 前置）。",
          changeBadge: "保留校准",
          liveComparison: "专精单核高价值机甲大额奶量与滤牌。"
        },
        {
          id: "ST_SKILL_REPAIR",
          slot: "通用",
          kind: "skill",
          techTier: "T0",
          name: "【通用指令】修复建筑 / 锁定支架(14张)",
          cost: 1,
          prereq: "开局解锁 · 每回合 1 次",
          effect: "【修复建筑(1费)】：为 1 座受损己方建筑恢复 3 HP。\n（附：14张模式战术【锁定支架(1费)】：己方载具放弃移动获 2 点减伤。）",
          changeBadge: "基础通用",
          liveComparison: "全阵营统一基础抢修指令。"
        }
      ],
      traits: [
        { id: "ST_TRAIT_1", name: "稳固落锚 & 行军蓄能", desc: "未移动（或受支架/过载辅助）时激活【稳固落锚】：受普通攻击 -1 伤，主动攻击所受反击 -2 伤（保底受 1 伤，修复 0 伤漏洞）。【行军蓄能】：拥有落锚的机甲若本回合移动后未开火，回合结束自动获得 +2 护盾！" },
        { id: "ST_TRAIT_2", name: "外骨骼焊修 & 液压牵引", desc: "回合结束自动为相邻血量百分比最低的机甲/建筑恢复 2 HP 并补 +1 护盾；回合开始时令相邻 1 台基础 MOV≤2 的重机甲本回合 MOV +1！" },
        { id: "ST_TRAIT_3", name: "重甲援护（ZOC 铁幕）", desc: "敌方地面非飞越单位进入该机甲相邻格时强制停步，且该机甲替相邻生命值更低的友军分担 1 点远程伤害。" },
        { id: "ST_TRAIT_4", name: "电磁超速穿甲", desc: "磁轨弹无视目标废墟掩体与临时护盾(Guard)，对重甲目标(ARM≥2)及所有建筑额外造成 +2~3 穿甲重伤。" }
      ],
      hqBuildings: [
        { id: "ST_HQ", slot: "基地", kind: "hq_build", techTier: "T0", name: "黑森远征部", cost: 0, power: "0", hp: 26, arm: 2, prereq: "开局自带部署", effect: "全游戏最高耐久要塞总部（26 HP / 2 ARM）。阿黛尔觉醒后 +8 耐久并解锁远征磁轨主炮（ATK 5 / RNG 4，超速穿甲）。", art: "./assets/StructureModels/Rhine/hq_portrait.png" },
        { id: "ST_WORK", slot: "直建①", kind: "hq_build", techTier: "T1", name: "外骨骼工坊", cost: 2, power: "-1", hp: 8, arm: 0, prereq: "点击大本营直建（建后整体多冷却1回合）", effect: "仅生产战地工程辅助人员（黑森外骨骼焊修组、★克拉拉·魏斯）。", art: "./assets/StructureModels/Rhine/infantry_portrait.png" },
        { id: "ST_FAC", slot: "直建②", kind: "hq_build", techTier: "T1", name: "液压装配厂", cost: 4, power: "-2", hp: 10, arm: 0, prereq: "点击大本营直建（重工优先·建后多冷却1回合）", effect: "建成即自带 +2 护盾(Guard)！无需工坊前置即可直开全部 T1 步行机甲（猎犬、狂獾钻机、灰豹）与轨道炮哨位。", art: "./assets/StructureModels/Rhine/vehicle_portrait.png" },
        { id: "ST_TECH", slot: "直建③", kind: "hq_build", techTier: "T2", name: "装甲试制厂", cost: 7, power: "-2", hp: 8, arm: 0, prereq: "需已建装配厂或工坊（建后整体多冷却1回合）", effect: "解锁全部 T2 四足泰坦机甲（壁垒法拉第重盾机甲、铁砧轨道炮车、★希尔德）及总部二技能。", art: "./assets/StructureModels/Rhine/tech_portrait.png" }
      ],
      cards: [
        {
          id: "ST_01_powerPlant", slot: "#01", inDefaultDeck: true, kind: "building", subRole: "供电基建", rarity: "common", count: 3, maxCount: 3,
          name: "重载发电站", subtitle: "遭遇战固定起手① · 装甲电厂", cost: 1, overdriveCost: 0, techTier: "T0", prereq: "无前置 · 建筑旁空地",
          power: "+4", hp: 9, atk: null, arm: 1, mov: null, rng: null,
          keywords: ["进场+1护盾"],
          effect: "加厚铅钢外壳发电站（9 HP / 1 ARM，进场自带 +1 护盾），敌方刺客无法单回合秒拆。",
          changeBadge: "保留强化", liveComparison: "新增进场 +1 护盾，凸显黑森重工防偷袭特色。",
          art: "./assets/StructureModels/Rhine/powerPlant_portrait.png"
        },
        {
          id: "ST_02_mine", slot: "#02", inDefaultDeck: true, kind: "building", subRole: "经济矿站", rarity: "common", count: 3, maxCount: 3,
          name: "深潜打捞矿站", subtitle: "遭遇战固定起手②", cost: 4, overdriveCost: 0, techTier: "T0", prereq: "必须建在矿石(Ore)格",
          power: "-1", hp: 15, atk: null, arm: 0, mov: null, rng: null,
          keywords: ["+3上限/+1产出"],
          effect: "供电正常时：提供 +3 资金总上限，且每回合额外产出 +1 资金。",
          changeBadge: "矿场不变", liveComparison: "严格维持现行 4费 / 15 HP / -1电 矿站规则。",
          art: "./assets/StructureModels/Rhine/mine_portrait.png"
        },
        {
          id: "ST_03_railSentry", slot: "#03", inDefaultDeck: true, kind: "building", subRole: "防御工事", rarity: "rare", count: 2, maxCount: 2,
          name: "轨道炮哨位", subtitle: "穿盾反重甲磁轨炮塔", cost: 4, overdriveCost: 0, techTier: "T1", prereq: "需【液压装配厂】或【外骨骼工坊】",
          power: "-2", hp: 11, atk: 6, arm: 2, mov: null, rng: 3,
          keywords: ["电磁超速穿甲"],
          effect: "重型固定磁轨炮位：无视掩体与护盾，对重甲单位(ARM≥2)与建筑造成 8 点穿盾重击（低电力停火，修复科技站被拆误停火 Bug）。",
          changeBadge: "修复校准", liveComparison: "移除“科技站被拆连带炮塔停火”的不合理惩罚，仅受电力控制。",
          art: "./assets/StructureModels/Rhine/defense_portrait.png"
        },
        {
          id: "ST_04_welderRig", slot: "#04", inDefaultDeck: true, kind: "unit", subRole: "T1 工程官", rarity: "common", count: 3, maxCount: 3,
          name: "黑森外骨骼焊修组", subtitle: "遭遇战固定起手③ · 修甲补盾推车手", cost: 2, overdriveCost: 0, techTier: "T1", prereq: "需【外骨骼工坊】",
          power: "", hp: 8, atk: 2, arm: 1, mov: 3, rng: 1,
          keywords: ["外骨骼焊修", "液压牵引(+1移)"],
          effect: "【外骨骼焊修】：进场及每回合结束为相邻受损最重的机甲/建筑恢复 2 HP 并补 +1 护盾；【液压牵引】：己方回合开始令相邻 1 台基础 MOV≤2 的重机甲本回合 MOV +1！",
          changeBadge: "重做核心", liveComparison: "彻底删除原版刮痧杂兵“风暴外骨骼步枪班”，将焊修工兵降为 2 费起手白卡并赋予推重机甲 +1 移能力！",
          art: "./assets/Units/Rhine/salvageWelder_thumb.png"
        },
        {
          id: "ST_05_houndWalker", slot: "#05", inDefaultDeck: true, kind: "unit", subRole: "T1 机甲", rarity: "common", count: 3, maxCount: 3,
          name: "“猎犬”转管警戒机", subtitle: "ZOC 拦截网与反步兵护卫机", cost: 3, overdriveCost: 0, techTier: "T1", prereq: "需【液压装配厂】",
          power: "", hp: 9, atk: 4, arm: 1, mov: 3, rng: 2,
          keywords: ["重甲援护(ZOC)", "反步兵+1"],
          effect: "双足转管机炮步行机：敌方地面单位进入相邻格强制停步，替相邻低血量友军分担 1 点远程伤；攻击步兵 +1 伤（ARM 2→1 消除低费死肉刮痧）。",
          changeBadge: "数值校准", liveComparison: "常驻护甲从 2 调为 1，避免 T1 全员打不动。",
          art: "./assets/Units/Rhine/HoundPatrolWalker_thumb.png"
        },
        {
          id: "ST_06_badgerDriller", slot: "#06", inDefaultDeck: true, kind: "unit", subRole: "T1 机甲", rarity: "rare", count: 2, maxCount: 2,
          name: "“狂獾”深海破拆钻机", subtitle: "带盾硬冲 10 伤拆矿工程机甲", cost: 4, overdriveCost: 0, techTier: "T1", prereq: "需【液压装配厂】",
          power: "", hp: 11, atk: 5, arm: 2, mov: 3, rng: 1,
          keywords: ["进场+3护盾", "深海岩芯巨钻"],
          effect: "原用于零号海沟钻探的液压钻臂步行机：进场自带 +3 护盾(Guard)；主动近战钻击无视护盾与掩体，对建筑额外造成 +5 伤害（单钻 10 伤强拆敌方 15HP 矿站！）并震塌废墟掩体。",
          changeBadge: "新增重做", liveComparison: "全新补入的重工业近战攻城机甲，填补原 3 费焊修兵上移后的蓝卡槽，赋予莱茵主动破阵拆矿手段。",
          art: "./assets/CustomArt/Rhine/st_06_badger_driller.png"
        },
        {
          id: "ST_07_greyPanther", slot: "#07", inDefaultDeck: true, kind: "unit", subRole: "T1 机甲", rarity: "rare", count: 2, maxCount: 2,
          name: "“灰豹”重装突击机甲", subtitle: "中场架盾换血主战机甲", cost: 4, overdriveCost: 0, techTier: "T1", prereq: "需【液压装配厂】",
          power: "", hp: 12, atk: 6, arm: 2, mov: 3, rng: 2,
          keywords: ["稳固落锚", "行军蓄能(+2盾)"],
          effect: "黑森主力双足机甲：【稳固落锚】受击 -1、主动攻击所受反击 -2（最低 1）；若本回合移动后未发起攻击，回合末触发【行军蓄能】自动获得 +2 护盾！",
          changeBadge: "机制升级", liveComparison: "新增【行军蓄能】推进自动架盾，同时修复反击 0 伤 Bug。",
          art: "./assets/Units/Rhine/GreyPantherAssaultWalker_thumb.png"
        },
        {
          id: "ST_08_klaraWeiss", slot: "#08", inDefaultDeck: true, kind: "hero", subRole: "T1 英雄工程官", rarity: "legendary", count: 1, maxCount: 1,
          name: "★ 克拉拉 · 魏斯", subtitle: "第十二外骨骼战地总技师", cost: 4, overdriveCost: 0, techTier: "T1", prereq: "需【外骨骼工坊】 · 传说唯一",
          power: "", hp: 10, atk: 4, arm: 2, mov: 3, rng: 2,
          keywords: ["外骨骼焊修", "液压牵引", "机甲扩容光环"],
          effect: "【外骨骼焊修】【液压牵引(+1移)】；光环：相邻己方机甲最大生命值 +2，且每回合首次获得的护盾额外 +1。",
          activeSkill: { name: "高压液压过载", cost: 1, cd: 1, range: 1, desc: "为相邻 1 台己方机甲恢复 3 HP + 2 护盾、净化停滞/瘫痪/破甲，并令其本回合 MOV +1、ATK +2 且移动后依然保持【稳固落锚】！" },
          changeBadge: "机制强化", liveComparison: "主动技与被动同步增加护盾与 +1 移动牵引，成为全机甲军团的绝对发动机。",
          art: "./assets/Units/Rhine/klaraWeiss_thumb.png"
        },
        {
          id: "ST_09_bulwarkWalker", slot: "#09", inDefaultDeck: true, kind: "unit", subRole: "T2 机甲", rarity: "epic", count: 2, maxCount: 2,
          name: "“壁垒”法拉第重盾机甲", subtitle: "四足群体绝缘护盾要塞", cost: 6, overdriveCost: 0, techTier: "T2", prereq: "需【液压装配厂】+【装甲试制厂(T2)】",
          power: "", hp: 15, atk: 5, arm: 2, mov: 2, rng: 2,
          keywords: ["重甲援护(ZOC)", "稳固落锚", "进场群体绝缘"],
          effect: "由步兵排正式升级为四足力场重盾机甲！进场自身获得 +4 护盾(Guard)，并为相邻所有友军与建筑展开 1 轮【电磁绝缘】（免疫断电瘫痪、标记与单体奇谋）！",
          changeBadge: "兵种重塑", liveComparison: "从步兵营生产的步兵排改为装配厂生产的四足护盾机甲（ARM 3→2，护盾 3→4 并送群体绝缘），实现 100% 纯机甲主力线。",
          art: "./assets/Units/Rhine/bulwarkPlatoon_thumb.png"
        },
        {
          id: "ST_10_anvilRailgun", slot: "#10", inDefaultDeck: true, kind: "unit", subRole: "T2 机甲", rarity: "epic", count: 1, maxCount: 2,
          name: "“铁砧”四足轨道炮车", subtitle: "落锚 5 格超远穿盾重炮", cost: 7, overdriveCost: 0, techTier: "T2", prereq: "需【液压装配厂】+【装甲试制厂(T2)】",
          power: "", hp: 13, atk: 9, arm: 2, mov: 2, rng: 4,
          keywords: ["稳固落锚(射程5)", "电磁超速穿甲", "行军蓄能"],
          effect: "四足超重磁轨炮：处于【稳固落锚】状态时最大射程提升至 5 格，无视护盾与掩体，对重甲目标 +2 伤、对建筑 +3 伤（单炮 12 伤远距拆矿站/基地！）。",
          changeBadge: "保留强化", liveComparison: "对建筑穿甲伤害提至 +3（单炮 12 伤），配合焊修组牵引可走 3 格上高地。",
          art: "./assets/Units/Rhine/AnvilRailgunCarrier_thumb.png"
        },
        {
          id: "ST_11_hildeKrupp", slot: "#11", inDefaultDeck: true, kind: "hero", subRole: "T2 英雄机甲", rarity: "legendary", count: 1, maxCount: 1,
          name: "★ 希尔德 · 冯 · 克虏伯", subtitle: "“诸神铁砧”攻城机甲统领", cost: 8, overdriveCost: 11, techTier: "T2", prereq: "需【液压装配厂】+【装甲试制厂(T2)】 · 传说唯一",
          power: "", hp: 20, atk: 8, arm: 3, mov: 2, rng: 3,
          keywords: ["稳固落锚(射程4)", "重甲援护(ZOC)", "电磁超速穿甲"],
          effect: "终局四足泰坦统领：兼具 ZOC 拦截、落锚 4 格射程与超速磁轨穿盾重击。",
          overdriveDesc: "【超限 11 费】：进场即刻自动展开【稳固落锚】获得 +5 护盾，并对 4 格内耐久最高的敌方建筑或载具免费轰出 1 发 6 伤超速磁轨炮。",
          activeSkill: { name: "零号重力锚定炮", cost: 3, cd: 2, range: 4, desc: "对射程 2–4 目标轰出 8 点穿盾重击，落点 1 环打入液压重力锚，令敌军下回合 MOV -2 且禁止漂移、跃迁与窄轨急行！" },
          changeBadge: "保留校准", liveComparison: "超限护盾微调至 +5，重力锚同步封锁窄轨急行。",
          art: "./assets/Units/Rhine/hildeKrupp_thumb.png"
        },
        {
          id: "ST_12_armorPlate", slot: "#12", inDefaultDeck: true, kind: "spell", subRole: "战术奇谋", rarity: "rare", count: 2, maxCount: 2,
          name: "应急反应装甲板", subtitle: "0 费焊接 +3 护盾 & 灭火净甲", cost: 0, overdriveCost: 0, techTier: "奇谋", prereq: "无建筑与电力前置",
          power: "", hp: null, atk: null, arm: null, mov: null, rng: 99,
          keywords: ["+3 护盾", "净化破甲/燃烧"],
          effect: "立即为 1 个己方单位或建筑焊接 +3 反应护盾(Guard)，并清除破甲与持续燃烧状态。",
          changeBadge: "保留核心", liveComparison: "维持 0 费保机甲/保电厂神卡。",
          art: "./assets/Spells/Rhine/armorPlate_portrait.png?v=3.8"
        },
        {
          id: "ST_13_faradayScreen", slot: "#13", inDefaultDeck: true, kind: "spell", subRole: "战术奇谋", rarity: "rare", count: 2, maxCount: 2,
          name: "法拉第电磁屏蔽幕", subtitle: "群体回血加盾绝缘 + 机甲过牌", cost: 2, overdriveCost: 0, techTier: "奇谋", prereq: "无建筑与电力前置",
          power: "", hp: null, atk: null, arm: null, mov: null, rng: 99,
          keywords: ["电磁绝缘", "群体回血加盾", "条件抽牌"],
          effect: "为目标格及相邻 1 环己方单位与建筑恢复 2 HP + 1 护盾，赋予 1 轮【电磁绝缘】（免疫断电、标记与单体奇谋）；若范围内包含己方机甲，额外抽 1 张牌！",
          changeBadge: "泛用重做", liveComparison: "新增 +1 护盾与“罩住机甲抽 1 牌”，避免打非断电阵营时亏牌卡手。",
          art: "./assets/Spells/Rhine/faradayScreen_portrait.png?v=3.8"
        },
        {
          id: "ST_14_railVolley", slot: "#14", inDefaultDeck: true, kind: "spell", subRole: "战术奇谋", rarity: "rare", count: 2, maxCount: 2,
          name: "磁轨校准齐射", subtitle: "令落锚/带盾机甲免费再开一炮", cost: 3, overdriveCost: 0, techTier: "奇谋", prereq: "无建筑与电力前置",
          power: "", hp: null, atk: null, arm: null, mov: null, rng: 99,
          keywords: ["免费额外射击"],
          effect: "选择 1 台处于【稳固落锚】或带有【反应护盾】的己方机甲，立即对射程内敌军发动 1 次免费额外射击（场上无机甲时可改由远征部降下 4 伤穿盾炮击）。",
          changeBadge: "条件放宽", liveComparison: "除落锚外，带有护盾的推进中机甲也可直接触发齐射！",
          art: "./assets/Spells/Rhine/railVolley_portrait.png?v=3.8"
        },
        {
          id: "ST_15_ironFront", slot: "#15", inDefaultDeck: true, kind: "spell", subRole: "终极奇谋", rarity: "epic", count: 1, maxCount: 2,
          name: "【终极】钢铁盟约·不动战线", subtitle: "全军巨盾移动落锚 · 超限机甲双射", cost: 8, overdriveCost: 11, techTier: "奇谋", prereq: "无建筑与电力前置",
          power: "", hp: null, atk: null, arm: null, mov: null, rng: 0,
          keywords: ["全场+4护盾", "移动落锚", "超限双动"],
          effect: "全场所有己方单位与建筑获得 +4 护盾(Guard)；本回合所有己方机甲 ATK +2、MOV +1 且移动后仍保持【稳固落锚】。",
          overdriveDesc: "【超限 11 费】：本回合全场所有己方机甲与【轨道炮哨位】额外获得 1 次主动攻击机会！",
          changeBadge: "机制强化", liveComparison: "基础效果新增机甲 MOV +1，解决开大招够不着人的痛点。",
          art: "./assets/Spells/Rhine/ironFront_portrait.png?v=3.8"
        },
        // 进阶拓展
        {
          id: "ST_EX1_adeleAwakened", slot: "#EX1", inDefaultDeck: false, kind: "awakening", subRole: "指挥官觉醒(拓展)", rarity: "legendary", count: 0, maxCount: 1,
          name: "★ 阿黛尔 · 钢铁盟约号令", subtitle: "进阶自定义构筑解锁", cost: 6, overdriveCost: 9, techTier: "奇谋", prereq: "无前置 · 作用于远征部 · 传说唯一",
          power: "", hp: null, atk: 5, arm: null, mov: null, rng: 4,
          keywords: ["要塞化+8血", "双技能升级"],
          effect: "【黑森远征部】+8 耐久上限，解锁远征磁轨主炮（ATK 5 / RNG 4，超速穿甲），永久升级两大总部指令且免 T2 前置。",
          overdriveDesc: "【超限 9 费】：立即在远征部旁免费组装 1 台当回合即可行动的【猎犬转管警戒机】（附带 +2 护盾）！",
          changeBadge: "进阶拓展", liveComparison: "保留自定义构筑觉醒橙。",
          art: "./assets/Spells/Rhine/adeleAwakened_portrait.png"
        },
        {
          id: "ST_EX2_shieldPylon", slot: "#EX2", inDefaultDeck: false, kind: "building", subRole: "工程信标(拓展)", rarity: "rare", count: 0, maxCount: 2,
          name: "法拉第护盾发生桩", subtitle: "每回合自动为周围机甲充能焊盾", cost: 2, overdriveCost: 0, techTier: "T1", prereq: "需工坊或装配厂",
          power: "-1", hp: 9, atk: null, arm: 1, mov: null, rng: null,
          keywords: ["自动充盾光环"],
          effect: "无武器重型法拉第护盾桩：己方回合开始时自动为周围 1 环内所有己方机甲与矿站补充 +1 反应护盾(Guard)。",
          changeBadge: "进阶拓展", liveComparison: "新增拓展构筑卡，强化阵地护盾流。",
          art: "./assets/CustomArt/Rhine/st_ex2_shield_pylon.png"
        },
        {
          id: "ST_EX3_hydraulicRam", slot: "#EX3", inDefaultDeck: false, kind: "spell", subRole: "重装奇谋(拓展)", rarity: "epic", count: 0, maxCount: 2,
          name: "液压超载冲撞", subtitle: "叠盾直线冲锋 · 护盾值转化为伤害", cost: 4, overdriveCost: 0, techTier: "奇谋", prereq: "无建筑与电力前置",
          power: "", hp: null, atk: null, arm: null, mov: null, rng: 99,
          keywords: ["盾量碾压"],
          effect: "令 1 台己方机甲获得 +4 护盾，沿直线向前冲锋最多 2 格，对终点相邻所有敌军造成等同于其当前【护盾值】的物理伤害！",
          changeBadge: "进阶拓展", liveComparison: "新增拓展构筑卡，支持突进叠盾碾压流。",
          art: "./assets/CustomArt/Rhine/st_ex3_hydraulic_ram.png"
        },
        {
          id: "ST_EX4_welderSwarm", slot: "#EX4", inDefaultDeck: false, kind: "unit", subRole: "T1 先遣技师(拓展)", rarity: "common", count: 0, maxCount: 3,
          name: "深潜电弧抢修尖兵", subtitle: "1 费落地即动 · 贴身焊盾与夹击牵制", cost: 1, overdriveCost: 0, techTier: "T1", prereq: "需【外骨骼工坊】或【液压装配厂】",
          power: "", hp: 3, atk: 1, arm: 0, mov: 3, rng: 1,
          keywords: ["迅捷出击(1格)", "进场焊盾+2"],
          effect: "披挂轻型琥珀液压外骨骼的双人先遣抢修组：部署当回合即可移动 1 格，进场立即为相邻 1 台己方机甲或建筑焊接 +2 反应护盾(Guard)，并可抢占通信站或为重机甲提供贴脸【夹击】牵制！",
          changeBadge: "新卡扩充", liveComparison: "补齐莱茵 1 费润滑曲线与叠盾冲撞组件，严守黑森人类外骨骼工业设定。",
          art: "./assets/CustomArt/Rhine/st_ex4_exo_pioneers.png"
        },
        {
          id: "ST_EX5_otterScout", slot: "#EX5", inDefaultDeck: false, kind: "unit", subRole: "T1 轻机甲(拓展)", rarity: "rare", count: 0, maxCount: 2,
          name: "“水獭”两栖勘探步行机", subtitle: "进场自带+2盾 · 两栖翻越高地巡航", cost: 3, overdriveCost: 0, techTier: "T1", prereq: "需【液压装配厂】",
          power: "", hp: 7, atk: 4, arm: 0, mov: 3, rng: 2,
          keywords: ["两栖机动", "进场+2护盾", "行军蓄能"],
          effect: "轻量化反关节打捞勘探步行机：0 甲但进场自带 +2 反应护盾且具备【行军蓄能】（移动未开火回合末再 +2 盾），配备高压水密关节翻越高地不耗额外步数。",
          changeBadge: "新卡扩充", liveComparison: "为偏笨重的莱茵提供灵活侧翼抢点与叠盾胚子。",
          art: "./assets/CustomArt/Rhine/st_ex5_otter_walker.png"
        },
        {
          id: "ST_EX6_boarRammer", slot: "#EX6", inDefaultDeck: false, kind: "unit", subRole: "T1 破阵机甲(拓展)", rarity: "epic", count: 0, maxCount: 2,
          name: "“野猪”重装破障步行机", subtitle: "带盾近战液压顺劈 · 专破抱团防线", cost: 5, overdriveCost: 0, techTier: "T1", prereq: "需【液压装配厂】",
          power: "", hp: 10, atk: 5, arm: 1, mov: 3, rng: 1,
          keywords: ["进场+2护盾", "重甲援护(ZOC)", "液压顺劈"],
          effect: "配备重型斜面破障撞角与液压打桩臂的 5 费近战步行机：进场获 +2 护盾；主动近战攻击时，液压撞角同时对目标左右相邻敌军造成 2 点顺劈物理伤害（受护甲减免，不享1伤保底）。",
          changeBadge: "新卡扩充", liveComparison: "严格遵循 5 费 1 甲近战破阵模型，强化叠盾突进流。",
          art: "./assets/CustomArt/Rhine/st_ex6_boar_rammer.png"
        },
        {
          id: "ST_EX7_atlasTripod", slot: "#EX7", inDefaultDeck: false, kind: "unit", subRole: "T2 四足机甲(拓展)", rarity: "epic", count: 0, maxCount: 2,
          name: "“猛犸”四足重装堡垒机甲", subtitle: "7 费 2 甲重型双联机炮压制机甲", cost: 7, overdriveCost: 0, techTier: "T2", prereq: "需【液压装配厂】+【装甲试制厂(T2)】",
          power: "", hp: 15, atk: 7, arm: 2, mov: 2, rng: 2,
          keywords: ["重甲援护(ZOC)", "稳固落锚", "进场+3护盾"],
          effect: "与铁砧、希尔德同源的黑森超重型四足液压堡垒机甲：进场自带 +3 反应护盾，7 攻双联重型电磁机炮两轮即可撕碎任何敌方中坚载具，是铁桶阵地流的最强前排铁壁。",
          changeBadge: "新卡扩充", liveComparison: "与远距狙击的铁砧形成「一盾一炮」纯正欧陆四足重工双 T2 分支。",
          art: "./assets/CustomArt/Rhine/st_ex7_mammoth_quad.png"
        },
        {
          id: "ST_EX8_reactorVent", slot: "#EX8", inDefaultDeck: false, kind: "spell", subRole: "工程奇谋(拓展)", rarity: "common", count: 0, maxCount: 3,
          name: "应急铅封反应炉过载", subtitle: "1 费泄压换 +2 临时费与 +2 护盾", cost: 1, overdriveCost: 0, techTier: "奇谋", prereq: "无建筑与电力前置",
          power: "", hp: null, atk: null, arm: null, mov: null, rng: 99,
          keywords: ["跳费爆发", "+2 护盾"],
          effect: "令 1 座己方建筑承受 2 点自损（最低留 1 HP），本回合立即获得 +2 临时资金（净赚 +1 费提前跳出高费机甲！）并为 1 台友方机甲充能 +2 护盾。",
          changeBadge: "新卡扩充", liveComparison: "利用莱茵高血建筑优势实现提前跳费拍大哥。",
          art: "./assets/CustomArt/Rhine/st_ex8_reactor_vent.png"
        }
      ],
      deckPresets: [
        {
          id: "st_std", name: "① 标准黑森焊修重甲团 (默认30张)", desc: "焊修牵引 + 灰豹/壁垒稳步架盾推进 + 铁砧5格超速穿甲",
          counts: { ST_01_powerPlant:3, ST_02_mine:3, ST_03_railSentry:2, ST_04_welderRig:3, ST_05_houndWalker:3, ST_06_badgerDriller:2, ST_07_greyPanther:2, ST_08_klaraWeiss:1, ST_09_bulwarkWalker:2, ST_10_anvilRailgun:1, ST_11_hildeKrupp:1, ST_12_armorPlate:2, ST_13_faradayScreen:2, ST_14_railVolley:2, ST_15_ironFront:1 }
        },
        {
          id: "st_shield_ram", name: "② 先遣焊盾液压冲撞流", desc: "电弧抢修尖兵+水獭+野猪高速叠厚蓝色护盾，配合【液压超载冲撞】打出巨额盾量爆发",
          counts: { ST_01_powerPlant:3, ST_02_mine:3, ST_EX4_welderSwarm:3, ST_04_welderRig:3, ST_05_houndWalker:2, ST_EX5_otterScout:2, ST_06_badgerDriller:2, ST_08_klaraWeiss:1, ST_EX6_boarRammer:2, ST_11_hildeKrupp:1, ST_12_armorPlate:2, ST_EX8_reactorVent:2, ST_EX3_hydraulicRam:2, ST_15_ironFront:2 }
        },
        {
          id: "st_titan_fort", name: "③ 猛犸四足铁桶阵地流", desc: "护盾发生桩+轨道哨位固守双矿，反应炉跳费早拍【猛犸四足重装机甲】与【阿黛尔觉醒】平推",
          counts: { ST_01_powerPlant:3, ST_02_mine:3, ST_03_railSentry:2, ST_EX2_shieldPylon:2, ST_04_welderRig:3, ST_07_greyPanther:2, ST_08_klaraWeiss:1, ST_09_bulwarkWalker:2, ST_10_anvilRailgun:2, ST_EX7_atlasTripod:2, ST_EX1_adeleAwakened:1, ST_12_armorPlate:2, ST_13_faradayScreen:2, ST_14_railVolley:2, ST_15_ironFront:1 }
        }
      ]
    },

    // =========================================================================
    // 3. 腾龙援防部队 (ZOCOM)
    // =========================================================================
    {
      key: "ZOCOM",
      name: "腾龙",
      fullName: "赤星共同体 · 腾龙援防部队",
      region: "大陆北境援军 · 净空声学合成兵团",
      accent: "#e25b38",
      accentSoft: "rgba(226, 91, 56, 0.16)",
      emblem: "./assets/NationEmblems/Tenglong.png",
      commanderPortrait: "./assets/StoryPortraits/shenJinglan.png",
      commanderName: "★ 沈 惊澜 (Shen Jinglan)",
      commanderTitle: "北境第三合成旅参谋长",
      residueLabel: "0% 认知残余（白瓷密封防化甲与声波解耦器）",
      rosterProfile: "白瓷声学矩阵军团 · 8 防化步兵 : 7 声波谐振战车（零火药坦克）",
      corePhilosophy: "把六角棋盘变成「声学台球桌」：全员白瓷偏转硬吃重炮；玄武力场车边走边铺青色净空区并将侧面敌军拨入正轴；声波束无视空格整轴穿透，借林听雪音叉还能超距折射！",
      counterSummary: "净空力场当场扑灭白鹫白磷火与绯樱寒雾；整轴隔空贯穿专打绯樱/莱茵抱团阵线；惧怕青岚全图散开信标游击。",
      skills: [
        {
          id: "ZOCOM_SKILL_PASSIVE",
          slot: "被动",
          kind: "skill",
          techTier: "T0",
          name: "【指挥官被动】梯队声波校准",
          cost: 0,
          prereq: "常驻生效 · 每回合限 1 次",
          effect: "己方主动回合内，每当通过【整轴声波贯穿】或【震荡击退碰撞双响】在单次行动中同时伤及 ≥2 个敌方目标时，立即恢复 +1 点当前资金。",
          changeBadge: "双响联动",
          liveComparison: "配合新机制“推人撞敌双目标同受共振伤”，不再难触发！"
        },
        {
          id: "ZOCOM_SKILL_HQ1",
          slot: "总部①",
          kind: "skill",
          techTier: "T0",
          name: "【总部一技能】声波测距标定",
          cost: 2,
          prereq: "开局解锁 · 每回合 1 次",
          effect: "抽 1 张牌；令 1 个己方远程单位本回合 RNG +1，或令近战/受损友军净化负面状态、恢复 2 HP 并重置【陶瓷偏转】！\n★ 沈惊澜觉醒升级【全域声波锁死(2费)】：抽 1 牌，指定友军 RNG +1、ATK +2 且无视高低地与掩体。",
          changeBadge: "机制强化",
          liveComparison: "治疗分支新增重置【陶瓷偏转】护盾层数。"
        },
        {
          id: "ZOCOM_SKILL_HQ2",
          slot: "总部②",
          kind: "skill",
          techTier: "T2",
          name: "【总部二技能】大陆梯队调拨",
          cost: 3,
          prereq: "需【净空技术所(T2)】供电 · 每回合 1 次",
          effect: "检视牌库顶 2 张牌选 1 张入手、另 1 张置底；并在任意己方建筑或单位相邻格展开 2 格持续 2 轮的【净空力场】。\n★ 沈惊澜觉醒升级【赤星战略空运(3费)】：检视 3 选 1（选中步兵本回合 -1 费），铺设 3 格【净空力场】（免 T2 前置）。",
          changeBadge: "灵活铺场",
          liveComparison: "力场落点从仅限建筑旁拓宽至己方单位旁也可铺设，方便前线增幅声波。"
        },
        {
          id: "ZOCOM_SKILL_REPAIR",
          slot: "通用",
          kind: "skill",
          techTier: "T0",
          name: "【通用指令】修复建筑 / 净空脉冲(14张)",
          cost: 1,
          prereq: "开局解锁 · 每回合 1 次",
          effect: "【修复建筑(1费)】：为 1 座受损己方建筑恢复 3 HP。\n（附：14张模式战术【净空脉冲(2费)】：对目标及相邻敌军造成 1 点无反击伤。）",
          changeBadge: "基础通用",
          liveComparison: "全阵营统一基础抢修指令。"
        }
      ],
      traits: [
        { id: "ZOCOM_TRAIT_1", name: "整轴声波贯穿 X（无视空格间隔）", desc: "沿六角格六条正轴主动射击时，声波束贯穿整条射程线并延伸至主目标后方 2 格内，对线上除主目标外的所有敌军/建筑（即使中间隔着空格或友军！）造成 X 点无反击真伤；穿过【净空力场】时贯穿 +1！" },
        { id: "ZOCOM_TRAIT_2", name: "净空力场（谐振增幅区）", desc: "持续 2 轮（当场清除燃烧与寒雾、揭露邻格潜行）：格内友军免疫灼烧/停滞/破甲、回合末回 1 HP，且赋予腾龙部队射程/贯穿加成；神经残余敌军踏入 +1 移动消耗。" },
        { id: "ZOCOM_TRAIT_3", name: "陶瓷偏转", desc: "每个回合（含敌方回合）首次承受单次伤害 ≥4 的攻击或技能时，强制抵消减免 2 点伤害。" },
        { id: "ZOCOM_TRAIT_4", name: "震荡击退（碰撞双响）", desc: "命中敌方单位沿轴线向后推 1 格；撞岩脊/友军时目标受 +2 真伤；若撞上另一座敌方建筑或敌方单位，两者同时承受 +2 共振真伤（直接触发沈惊澜回费）！" }
      ],
      hqBuildings: [
        { id: "ZOCOM_HQ", slot: "基地", kind: "hq_build", techTier: "T0", name: "援防指挥所", cost: 0, power: "0", hp: 24, arm: 2, prereq: "开局自带部署", effect: "主基地。沈惊澜觉醒后 +6 耐久并解锁定向声波主炮（ATK 4 / RNG 3，整轴贯穿 2）。", art: "./assets/StructureModels/Tenglong/hq_portrait.png" },
        { id: "ZOCOM_BAR", slot: "直建①", kind: "hq_build", techTier: "T1", name: "合成营营房", cost: 2, power: "-1", hp: 8, arm: 0, prereq: "点击大本营直建（建后整体多冷却1回合）", effect: "解锁 T1 防化与声学步兵（白瓷防化卫戍班、重锤声波破障班、★林听雪）。", art: "./assets/StructureModels/Tenglong/infantry_portrait.png" },
        { id: "ZOCOM_FAC", slot: "直建②", kind: "hq_build", techTier: "T1", name: "重装车辆厂", cost: 4, power: "-2", hp: 9, arm: 0, prereq: "点击大本营直建（建后整体多冷却1回合）", effect: "解锁 T1 声波与力场战车（破浪净空声波车、玄武谐振力场车）。", art: "./assets/StructureModels/Tenglong/vehicle_portrait.png" },
        { id: "ZOCOM_TECH", slot: "直建③", kind: "hq_build", techTier: "T2", name: "净空技术所", cost: 7, power: "-2", hp: 7, arm: 0, prereq: "需已建营房或车辆厂（建后整体多冷却1回合）", effect: "解锁 T2 战略部队（赤星重装防化排、惊蛰四足共振重炮、★霍镇岳）及总部二技能。", art: "./assets/StructureModels/Tenglong/tech_portrait.png" }
      ],
      cards: [
        {
          id: "ZOCOM_01_powerPlant", slot: "#01", inDefaultDeck: true, kind: "building", subRole: "供电基建", rarity: "common", count: 3, maxCount: 3,
          name: "野战密封变电站", subtitle: "遭遇战固定起手① · 退场留净空", cost: 1, overdriveCost: 0, techTier: "T0", prereq: "无前置 · 建筑旁空地",
          power: "+4", hp: 8, atk: null, arm: 0, mov: null, rng: null,
          keywords: ["退场净空力场"],
          effect: "密封模块化电站（8 HP）；被摧毁或主动回收拆除时自动在原格释放持续 2 轮的【净空力场】。",
          changeBadge: "特色微调", liveComparison: "新增被拆/回收自动留净空力场，防白鹫火海冲家。",
          art: "./assets/StructureModels/Tenglong/powerPlant_portrait.png"
        },
        {
          id: "ZOCOM_02_mine", slot: "#02", inDefaultDeck: true, kind: "building", subRole: "经济矿站", rarity: "common", count: 3, maxCount: 3,
          name: "大陆工程矿站", subtitle: "遭遇战固定起手②", cost: 4, overdriveCost: 0, techTier: "T0", prereq: "必须建在矿石(Ore)格",
          power: "-1", hp: 15, atk: null, arm: 0, mov: null, rng: null,
          keywords: ["+3上限/+1产出"],
          effect: "供电正常时：提供 +3 资金总上限，且每回合额外产出 +1 资金。",
          changeBadge: "矿场不变", liveComparison: "严格维持现行 4费 / 15 HP / -1电 矿站规则。",
          art: "./assets/StructureModels/Tenglong/mine_portrait.png"
        },
        {
          id: "ZOCOM_03_sonicArray", slot: "#03", inDefaultDeck: true, kind: "building", subRole: "防御工事", rarity: "rare", count: 2, maxCount: 2,
          name: "定向声波阵列", subtitle: "整轴贯穿排雷反隐塔", cost: 4, overdriveCost: 0, techTier: "T1", prereq: "需【合成营营房】或【重装车辆厂】",
          power: "-2", hp: 9, atk: 5, arm: 2, mov: null, rng: 3,
          keywords: ["整轴声波贯穿 2", "排雷反隐"],
          effect: "每次开火沿正轴隔空贯穿 2 伤，自动震碎整条弹道上的隐形诡雷与敌方信标，并揭露周围 2 格敌军光学迷彩（低电力停火）。",
          changeBadge: "贯穿升级", liveComparison: "享整轴隔空贯穿升级，且同时震碎青岚海雾信标。",
          art: "./assets/StructureModels/Tenglong/defense_portrait.png"
        },
        {
          id: "ZOCOM_04_ceramicGuard", slot: "#04", inDefaultDeck: true, kind: "unit", subRole: "T1 步兵", rarity: "common", count: 3, maxCount: 3,
          name: "白瓷防化卫戍班", subtitle: "遭遇战固定起手③ · 自带陶瓷偏转", cost: 2, overdriveCost: 0, techTier: "T1", prereq: "需【合成营营房】",
          power: "", hp: 8, atk: 3, arm: 1, mov: 3, rng: 2,
          keywords: ["陶瓷偏转", "力场射程+1"],
          effect: "全员披挂白瓷防化甲：天生具备【陶瓷偏转】（每回合首次受 ≥4 伤减免 2 点！）；位于【净空力场】或高地格时 ATK +1 且射程提升至 3 格！",
          changeBadge: "特色强化", liveComparison: "原版制式电磁步兵班无陶瓷偏转，现下放标志性白瓷偏转与力场 +1 射程，一眼区分于其他国家 2 费兵。",
          art: "./assets/Units/Tenglong/ElectromagneticRifleSquad_thumb.png"
        },
        {
          id: "ZOCOM_05_hammerBreach", slot: "#05", inDefaultDeck: true, kind: "unit", subRole: "T1 步兵", rarity: "rare", count: 2, maxCount: 2,
          name: "重锤声波破障班", subtitle: "推人撞墙双响 & 震塌掩体拆矿", cost: 3, overdriveCost: 0, techTier: "T1", prereq: "需【合成营营房】",
          power: "", hp: 8, atk: 4, arm: 1, mov: 3, rng: 2,
          keywords: ["震荡击退(双响)", "攻城+3伤"],
          effect: "【震荡击退】：把占点敌军推离通信站，若撞上后方敌方建筑/单位则双目标同受 +2 共振真伤！对建筑额外 +3 伤（单发 7 伤）并震碎废墟掩体。",
          changeBadge: "破拆强化", liveComparison: "对建筑加成 +2→+3，配合碰撞双响成为拆矿与回费发动机。",
          art: "./assets/Units/Tenglong/hammerBreach_thumb.png"
        },
        {
          id: "ZOCOM_06_sonicCar", slot: "#06", inDefaultDeck: true, kind: "unit", subRole: "T1 载具", rarity: "common", count: 3, maxCount: 3,
          name: "“破浪”净空声波车", subtitle: "隔空整轴贯穿碟形战车", cost: 3, overdriveCost: 0, techTier: "T1", prereq: "需【重装车辆厂】",
          power: "", hp: 8, atk: 4, arm: 1, mov: 3, rng: 3,
          keywords: ["整轴声波贯穿 2"],
          effect: "腾龙标志性碟形六轮战车：射程 3 格沿六角正轴无视空格间隔贯穿后方敌军与矿站（穿过净空力场时贯穿升至 3 伤）！",
          changeBadge: "几何解放", liveComparison: "彻底告别“必须紧贴主目标背后 1 格才能穿到”的严苛限制！",
          art: "./assets/Units/Tenglong/SonicClearanceVehicle_thumb.png"
        },
        {
          id: "ZOCOM_07_xuanwuCarrier", slot: "#07", inDefaultDeck: true, kind: "unit", subRole: "T1 载具", rarity: "rare", count: 2, maxCount: 2,
          name: "“玄武”谐振力场车", subtitle: "走路自动铺净空 + 横向拨敌入轴", cost: 4, overdriveCost: 0, techTier: "T1", prereq: "需【重装车辆厂】",
          power: "", hp: 12, atk: 4, arm: 2, mov: 3, rng: 2,
          keywords: ["陶瓷偏转", "移动净空源", "正轴牵引"],
          effect: "部署进场及每次移动停步后自动在自身脚下展开【净空力场】！主动攻击命中敌方单位时，可将其向侧面相邻的六角正轴格拨动牵引 1 格，为后排声波车精准串糖葫芦！",
          changeBadge: "新增重做", liveComparison: "彻底替换原版毫无特色的传统火药“龙炎主战坦克”，打通移动铺力场与横向摆盘连招！",
          art: "./assets/CustomArt/Tenglong/zocom_07_xuanwu_carrier.png"
        },
        {
          id: "ZOCOM_08_linTingxue", slot: "#08", inDefaultDeck: true, kind: "hero", subRole: "T1 英雄步兵", rarity: "legendary", count: 1, maxCount: 1,
          name: "★ 林 听雪", subtitle: "净空特勤声学引导官", cost: 4, overdriveCost: 0, techTier: "T1", prereq: "需【合成营营房】 · 传说唯一",
          power: "", hp: 9, atk: 4, arm: 1, mov: 3, rng: 3,
          keywords: ["整轴声波贯穿 3", "陶瓷偏转", "音叉折射延距"],
          effect: "被动【音叉折射】：周围 2 格友军【声波贯穿】伤害 +1；友军沿正轴穿过林听雪所在格射击时，声波经其音叉无损折射并额外延长 2 格贯穿射程！",
          activeSkill: { name: "天音聚焦谐振", cost: 2, cd: 1, range: 3, desc: "沿六角正轴轰击前方 3 格全体敌军（3 点声波伤 + 集体触发【震荡击退】碰撞双响），并将主目标格化为【净空力场】。" },
          changeBadge: "机制升华", liveComparison: "新增独树一帜的“友军借林听雪音叉折射延长 2 格贯穿射程”台球玩法！",
          art: "./assets/Units/Tenglong/linTingxue_thumb.png"
        },
        {
          id: "ZOCOM_09_redstarHazmat", slot: "#09", inDefaultDeck: true, kind: "unit", subRole: "T2 步兵", rarity: "epic", count: 2, maxCount: 2,
          name: "赤星重装防化合成排", subtitle: "进场三格净空 & 反击弹飞刺客", cost: 6, overdriveCost: 0, techTier: "T2", prereq: "需【合成营营房】+【净空技术所(T2)】",
          power: "", hp: 14, atk: 6, arm: 2, mov: 3, rng: 2,
          keywords: ["陶瓷偏转", "震荡击退", "反击击退"],
          effect: "进场在自身及相邻格铺开 3 格【净空力场】；位于净空力场内遭受攻击时，反击同样触发【震荡击退】把近战刺客一拳弹开！",
          changeBadge: "机制强化", liveComparison: "铺场 2格→3格，新增力场内反击附带击退。",
          art: "./assets/Units/Tenglong/redstarHazmat_thumb.png"
        },
        {
          id: "ZOCOM_10_jingzheGun", slot: "#10", inDefaultDeck: true, kind: "unit", subRole: "T2 载具", rarity: "epic", count: 1, maxCount: 2,
          name: "“惊蛰”四足共振重炮", subtitle: "4 格整轴贯穿 + 地脉拆家铺力场", cost: 7, overdriveCost: 0, techTier: "T2", prereq: "需【重装车辆厂】+【净空技术所(T2)】",
          power: "", hp: 13, atk: 8, arm: 2, mov: 2, rng: 4,
          keywords: ["整轴声波贯穿 4", "攻城+3伤", "弹道净空"],
          effect: "四足陶瓷共振火炮：对建筑额外 +3 伤（单炮 11 伤重创 15HP 矿站/基地），沿正轴隔空贯穿 4 伤，且整条弹道地面自动残留 1 轮【净空力场】。",
          changeBadge: "机制强化", liveComparison: "新增攻城 +3 伤与弹道残留净空力场。",
          art: "./assets/Units/Tenglong/JingzheArtilleryPlatform_thumb.png"
        },
        {
          id: "ZOCOM_11_huoZhenyue", slot: "#11", inDefaultDeck: true, kind: "hero", subRole: "T2 英雄载具", rarity: "legendary", count: 1, maxCount: 1,
          name: "★ 霍 镇岳", subtitle: "“昆仑”多管声波要塞车长", cost: 8, overdriveCost: 11, techTier: "T2", prereq: "需【重装车辆厂】+【净空技术所(T2)】 · 传说唯一",
          power: "", hp: 19, atk: 8, arm: 3, mov: 2, rng: 3,
          keywords: ["整轴声波贯穿 5", "陶瓷偏转", "净空+2攻光环"],
          effect: "在场光环：全场位于【净空力场】内的己方单位 ATK +2！",
          overdriveDesc: "【超限 11 费】：进场瞬间释放全向净空震波，对周围 2 格所有敌军造成 3 点无反击伤并向外震退 1 格，同时将周围 1 环铺满【净空力场】。",
          activeSkill: { name: "九霄惊蛰齐射", cost: 3, cd: 2, range: 4, desc: "沿选定六角正轴贯穿轰击 4 格全体敌军与建筑 6 点无视护甲真伤，彻底震碎沿途掩体与诡雷！" },
          changeBadge: "数值强化", liveComparison: "净空光环 +1→+2 ATK，主动技真伤 5→6。",
          art: "./assets/Units/Tenglong/huoZhenyue_thumb.png"
        },
        {
          id: "ZOCOM_12_cleanBeacon", slot: "#12", inDefaultDeck: true, kind: "spell", subRole: "战术奇谋", rarity: "rare", count: 2, maxCount: 2,
          name: "净空信标投射", subtitle: "0 费两格灭火清雾增幅区", cost: 0, overdriveCost: 0, techTier: "奇谋", prereq: "无建筑与电力前置",
          power: "", hp: null, atk: null, arm: null, mov: null, rng: 99,
          keywords: ["净空力场"],
          effect: "选择 2 个相邻格展开持续 2 轮的【净空力场】（扑灭烈焰与寒雾、揭露邻格潜行、友军回血并增幅声波射线）。",
          changeBadge: "保留核心", liveComparison: "维持 0 费核心力场铺设卡。",
          art: "./assets/Spells/Tenglong/cleanBeacon_portrait.png?v=3.8"
        },
        {
          id: "ZOCOM_13_sweepWave", slot: "#13", inDefaultDeck: true, kind: "spell", subRole: "战术奇谋", rarity: "rare", count: 2, maxCount: 2,
          name: "定向震荡排雷波", subtitle: "1 费直线清雷信标 + 碰撞双响回费", cost: 1, overdriveCost: 0, techTier: "奇谋", prereq: "无建筑与电力前置",
          power: "", hp: null, atk: null, arm: null, mov: null, rng: 99,
          keywords: ["排雷清信标", "震荡击退"],
          effect: "从己方单位向选定正轴扫射 2 格：清除诡雷与敌方信标，格内敌军各受 2 伤并触发【震荡击退】（撞墙/撞敌再打双响真伤并回 1 费！）。",
          changeBadge: "保留核心", liveComparison: "配合碰撞双响，1 费即可打出极高上限。",
          art: "./assets/Spells/Tenglong/sweepWave_portrait.png?v=3.8"
        },
        {
          id: "ZOCOM_14_chainPulse", slot: "#14", inDefaultDeck: true, kind: "spell", subRole: "战术奇谋", rarity: "rare", count: 2, maxCount: 2,
          name: "高频断链脉冲", subtitle: "降费泛用化 · 封技破落锚破隐", cost: 2, overdriveCost: 0, techTier: "奇谋", prereq: "无前置 · 友军/建筑 4 格内",
          power: "", hp: null, atk: null, arm: null, mov: null, rng: 4,
          keywords: ["声学解耦", "封技破落锚"],
          effect: "对 4 格内敌军造成 3 点无反击伤害，并附加 1 回合【声学解耦】（封锁主动技、破除光学迷彩与稳固落锚！）；若带神经残余额外对邻格敌军扩散 2 点真伤。",
          changeBadge: "泛用重做", liveComparison: "从 3 费降至 2 费，新增破除莱茵【稳固落锚】与青岚【光学迷彩】，打无残余国家也极具战术价值！",
          art: "./assets/Spells/Tenglong/chainPulse_portrait.png?v=3.8"
        },
        {
          id: "ZOCOM_15_redEncirclement", slot: "#15", inDefaultDeck: true, kind: "spell", subRole: "终极奇谋", rarity: "epic", count: 1, maxCount: 2,
          name: "【终极】赤星铁流合围令", subtitle: "全军偏转贯穿 · 超限免费走位四倍撞击", cost: 9, overdriveCost: 12, techTier: "奇谋", prereq: "无建筑与电力前置",
          power: "", hp: null, atk: null, arm: null, mov: null, rng: 0,
          keywords: ["全军贯穿 3", "陶瓷偏转", "超限校准步"],
          effect: "本回合全场己方单位 ATK +3、MOV +1，重置并附加【陶瓷偏转】，所有普攻获得【整轴声波贯穿 3】。",
          overdriveDesc: "【超限 12 费】：全军获得 1 次免费 1 格校准移动并脚下铺满【净空力场】，本回合【震荡击退】碰撞伤害翻倍至 +4 真伤！",
          changeBadge: "保留核心", liveComparison: "全军享整轴隔空贯穿加成。",
          art: "./assets/Spells/Tenglong/redEncirclement_portrait.png?v=3.8"
        },
        // 进阶拓展
        {
          id: "ZOCOM_EX1_shenAwakened", slot: "#EX1", inDefaultDeck: false, kind: "awakening", subRole: "指挥官觉醒(拓展)", rarity: "legendary", count: 0, maxCount: 1,
          name: "★ 沈 惊澜 · 惊雷破障", subtitle: "进阶自定义构筑解锁", cost: 6, overdriveCost: 9, techTier: "奇谋", prereq: "无前置 · 作用于指挥所 · 传说唯一",
          power: "", hp: null, atk: 4, arm: null, mov: null, rng: 3,
          keywords: ["声波主炮", "双技能升级"],
          effect: "【援防指挥所】+6 耐久上限，解锁声波主炮（ATK 4 / RNG 3，贯穿 2），永久升级双总部指令且免 T2 前置。",
          overdriveDesc: "【超限 9 费】（单矿满载即开！）：全图己方单位恢复 3 HP、重置【陶瓷偏转】并令场上净空力场延长 1 轮！",
          changeBadge: "曲线优化", liveComparison: "超限费用从 10 调为 9，单矿满载即可触发。",
          art: "./assets/Spells/Tenglong/shenAwakened_portrait.png"
        },
        {
          id: "ZOCOM_EX2_tuningPylon", slot: "#EX2", inDefaultDeck: false, kind: "building", subRole: "声学棱镜(拓展)", rarity: "rare", count: 0, maxCount: 2,
          name: "谐振音叉中继桩", subtitle: "射击此桩向周围 1 环环形炸裂声波", cost: 1, overdriveCost: 0, techTier: "T1", prereq: "可建在任意己方单位旁空格",
          power: "0", hp: 6, atk: null, arm: 1, mov: null, rng: null,
          keywords: ["环形折射 3伤"],
          effect: "常驻维持自身格为【净空力场】；任何友军声波射击经过该中继桩时，自动向桩周围 1 环所有敌军折射扩散 3 点声波真伤！",
          changeBadge: "进阶拓展", liveComparison: "新增拓展构筑卡，将几何折射玩法推向极致。",
          art: "./assets/CustomArt/Tenglong/zocom_ex2_tuning_pylon.png"
        },
        {
          id: "ZOCOM_EX3_faultDetonation", slot: "#EX3", inDefaultDeck: false, kind: "spell", subRole: "战术奇谋(拓展)", rarity: "epic", count: 0, maxCount: 2,
          name: "地脉共振断层炮", subtitle: "引爆整片连通净空力场", cost: 5, overdriveCost: 0, techTier: "奇谋", prereq: "无建筑与电力前置",
          power: "", hp: null, atk: null, arm: null, mov: null, rng: 99,
          keywords: ["力场引爆"],
          effect: "引爆目标及所有相连的【净空力场】格，对站立其上及相邻的敌军与建筑造成 4 点无视护甲伤害并向外震退 1 格。",
          changeBadge: "进阶拓展", liveComparison: "新增拓展构筑卡，赋予大面积铺力场后的终结手段。",
          art: "./assets/CustomArt/Tenglong/zocom_ex3_fault_detonation.png"
        },
        {
          id: "ZOCOM_EX4_sonarRaider", slot: "#EX4", inDefaultDeck: false, kind: "unit", subRole: "T1 尖兵步兵(拓展)", rarity: "common", count: 0, maxCount: 3,
          name: "净空声纳机动尖兵", subtitle: "2 费喷气越障排雷破隐斥候", cost: 2, overdriveCost: 0, techTier: "T1", prereq: "需【合成营营房】",
          power: "", hp: 6, atk: 3, arm: 0, mov: 3, rng: 1,
          keywords: ["喷气越障", "震荡击退", "反隐排雷"],
          effect: "配备背负式脉冲跃迁器的轻装白瓷声纳突击兵：翻越高地免额外消耗，进场自动清除相邻隐形诡雷与潜行迷彩，近战声波重锤直接将占点敌军【震荡击退】撞墙双响！",
          changeBadge: "新卡扩充", liveComparison: "赋予腾龙主动抢点推人与贴脸夹击的快攻步兵选择。",
          art: "./assets/CustomArt/Tenglong/zocom_ex4_sonar_raider.png"
        },
        {
          id: "ZOCOM_EX5_shattererWave", slot: "#EX5", inDefaultDeck: false, kind: "unit", subRole: "T1 震波车(拓展)", rarity: "rare", count: 0, maxCount: 2,
          name: "“裂石”定向震波破障车", subtitle: "4 费近程大威能击退与铺场战车", cost: 4, overdriveCost: 0, techTier: "T1", prereq: "需【重装车辆厂】",
          power: "", hp: 10, atk: 5, arm: 1, mov: 3, rng: 2,
          keywords: ["震荡击退", "整轴声波贯穿 2", "攻城+3伤"],
          effect: "重型碟形震波工程车：兼具【整轴声波贯穿 2】与【震荡击退】碰撞双响，对建筑 +3 伤，单次出击极易同时触发多目标回费被动！",
          changeBadge: "新卡扩充", liveComparison: "严格遵循 4 费 1 甲标准，强化碰撞双响回费体系。",
          art: "./assets/CustomArt/Tenglong/zocom_ex5_shatterer_wave.png"
        },
        {
          id: "ZOCOM_EX6_pixieTank", slot: "#EX6", inDefaultDeck: false, kind: "unit", subRole: "T1 共振坦(拓展)", rarity: "epic", count: 0, maxCount: 2,
          name: "“辟邪”重型白瓷共振坦", subtitle: "5 费抗线铺场主战声波履带车", cost: 5, overdriveCost: 0, techTier: "T1", prereq: "需【重装车辆厂】",
          power: "", hp: 12, atk: 5, arm: 1, mov: 2, rng: 2,
          keywords: ["陶瓷偏转", "移动净空源", "整轴声波贯穿 2"],
          effect: "披挂全覆式白瓷装甲的重型声波战车：具备【陶瓷偏转】与【移动净空源】，稳健推进铺设大片净空增幅区。",
          changeBadge: "新卡扩充", liveComparison: "5 费扎实中坚主力，支撑地脉共振断层炮大招流。",
          art: "./assets/CustomArt/Tenglong/zocom_ex6_pixie_tank.png"
        },
        {
          id: "ZOCOM_EX7_fengleiArtillery", slot: "#EX7", inDefaultDeck: false, kind: "unit", subRole: "T2 自行声波炮(拓展)", rarity: "epic", count: 0, maxCount: 2,
          name: "“风雷”双联声波自行炮", subtitle: "6 费 3 格射程高贯穿狙击炮", cost: 6, overdriveCost: 0, techTier: "T2", prereq: "需【重装车辆厂】+【净空技术所(T2)】",
          power: "", hp: 10, atk: 6, arm: 1, mov: 2, rng: 3,
          keywords: ["整轴声波贯穿 3", "曲射破掩体"],
          effect: "6 费解锁标准射程 3 的双联声波炮：沿六角正轴无视空格贯穿 3 点真伤（借音叉中继桩或林听雪折射可横扫半张棋盘）！",
          changeBadge: "新卡扩充", liveComparison: "比 7 费惊蛰更轻便的 T2 远程声波射手。",
          art: "./assets/CustomArt/Tenglong/zocom_ex7_fenglei_artillery.png"
        },
        {
          id: "ZOCOM_EX8_porcelainMatrix", slot: "#EX8", inDefaultDeck: false, kind: "spell", subRole: "声学奇谋(拓展)", rarity: "common", count: 0, maxCount: 3,
          name: "白瓷谐振护甲阵列", subtitle: "群体刷白瓷偏转 + 声波增幅过牌", cost: 2, overdriveCost: 0, techTier: "奇谋", prereq: "无建筑与电力前置",
          power: "", hp: null, atk: null, arm: null, mov: null, rng: 99,
          keywords: ["重置陶瓷偏转", "抽 1 牌"],
          effect: "令目标及相邻友军立即恢复/获得【陶瓷偏转】且本回合 ATK +1，并抽 1 张牌！",
          changeBadge: "新卡扩充", liveComparison: "高性价比保排过牌润滑卡。",
          art: "./assets/CustomArt/Tenglong/zocom_ex8_porcelain_matrix.png"
        }
      ],
      deckPresets: [
        {
          id: "zocom_std", name: "① 标准白瓷声学矩阵旅 (默认30张)", desc: "白瓷偏转抗线 + 玄武拨敌入轴 + 整轴隔空声波贯穿",
          counts: { ZOCOM_01_powerPlant:3, ZOCOM_02_mine:3, ZOCOM_03_sonicArray:2, ZOCOM_04_ceramicGuard:3, ZOCOM_05_hammerBreach:2, ZOCOM_06_sonicCar:3, ZOCOM_07_xuanwuCarrier:2, ZOCOM_08_linTingxue:1, ZOCOM_09_redstarHazmat:2, ZOCOM_10_jingzheGun:1, ZOCOM_11_huoZhenyue:1, ZOCOM_12_cleanBeacon:2, ZOCOM_13_sweepWave:2, ZOCOM_14_chainPulse:2, ZOCOM_15_redEncirclement:1 }
        },
        {
          id: "zocom_prism", name: "② 音叉棱镜超距折射流", desc: "前线插音叉中继桩+林听雪，后排破浪车与风雷双联炮隔山打牛环形炸裂",
          counts: { ZOCOM_01_powerPlant:3, ZOCOM_02_mine:3, ZOCOM_EX2_tuningPylon:2, ZOCOM_04_ceramicGuard:3, ZOCOM_EX4_sonarRaider:2, ZOCOM_06_sonicCar:3, ZOCOM_08_linTingxue:1, ZOCOM_EX7_fengleiArtillery:2, ZOCOM_10_jingzheGun:2, ZOCOM_11_huoZhenyue:1, ZOCOM_12_cleanBeacon:2, ZOCOM_14_chainPulse:2, ZOCOM_EX8_porcelainMatrix:2, ZOCOM_EX1_shenAwakened:1, ZOCOM_15_redEncirclement:1 }
        },
        {
          id: "zocom_field_boom", name: "③ 净空力场碰撞引爆流", desc: "裂石震波车高频双响回费，辟邪坦与防化排铺满力场后一发【地脉共振断层炮】清屏",
          counts: { ZOCOM_01_powerPlant:3, ZOCOM_02_mine:3, ZOCOM_03_sonicArray:2, ZOCOM_04_ceramicGuard:3, ZOCOM_05_hammerBreach:2, ZOCOM_07_xuanwuCarrier:2, ZOCOM_EX5_shattererWave:2, ZOCOM_EX6_pixieTank:2, ZOCOM_09_redstarHazmat:2, ZOCOM_11_huoZhenyue:1, ZOCOM_12_cleanBeacon:2, ZOCOM_13_sweepWave:2, ZOCOM_EX3_faultDetonation:2, ZOCOM_EX8_porcelainMatrix:2 }
        }
      ]
    },

    // =========================================================================
    // 4. 青岚港区警备队 (NOD)
    // =========================================================================
    {
      key: "NOD",
      name: "青岚",
      fullName: "青岚港区警备队",
      region: "南岸自由港 · 白塔冷链商业警备署",
      accent: "#3b82f6",
      accentSoft: "rgba(59, 130, 246, 0.16)",
      emblem: "./assets/NationEmblems/AzureMist.png",
      commanderPortrait: "./assets/StoryPortraits/shiomiNagi.png",
      commanderName: "★ 潮见 凪 (Shiomi Nagi)",
      commanderTitle: "青岚港务警备总署督察长",
      residueLabel: "轻度神经残余（高速冷链反射接口）",
      rosterProfile: "无重坦·赛博港邦游击队 · 6 水鬼黑客 : 9 摩托气垫与折射激光车",
      corePhilosophy: "全军零笨重坦克！起手哨兵落地即走 2 格抢点；蛙人跨回合真潜行绕后破隐背刺；飙车与气垫车战后漂移撒下【海雾信标】；断电附带漏电易伤并偷取资金；久世澪骇入敌方重炮自相残杀，家里激光车借信标全图无限射程点名！",
      counterSummary: "断电漏电+偷费+策反专拆慢速重工大本营；全图棱镜激光克制腾龙阵地；惧怕莱茵 ZOC 封路与范围反隐清场。",
      skills: [
        {
          id: "NOD_SKILL_PASSIVE",
          slot: "被动",
          kind: "skill",
          techTier: "T0",
          name: "【指挥官被动】海堤冷链截流",
          cost: 0,
          prereq: "常驻生效 · 每回合限 1 次",
          effect: "己方主动回合首次使敌方建筑陷入【断电瘫痪】或摧毁非总部建筑时：牌库 >5 张抽 1 牌，手牌满或牌库 ≤5 张自动改为恢复 +1 临时资金（防断潮临界疲劳自爆！）。",
          changeBadge: "防疲劳智能切换",
          liveComparison: "解决原版青岚过牌太快在 30 张不洗回规则下率先抽干牌库自杀的致命伤！"
        },
        {
          id: "NOD_SKILL_HQ1",
          slot: "总部①",
          kind: "skill",
          techTier: "T0",
          name: "【总部一技能】港务密令调度",
          cost: 2,
          prereq: "开局解锁 · 每回合 1 次",
          effect: "抽 2 张牌，然后将 1 张手牌洗回牌库（深度滤齐斩杀组件的同时维持牌库厚度）。\n★ 潮见凪觉醒升级【黑匣子全频破译(2费)】：抽 2 牌（可选洗回 0–1 张），并令 1 名友军进入【跨回合光学迷彩】。",
          changeBadge: "优化保牌库",
          liveComparison: "觉醒后支持可选洗回防疲劳，并赋予跨回合真迷彩。"
        },
        {
          id: "NOD_SKILL_HQ2",
          slot: "总部②",
          kind: "skill",
          techTier: "T2",
          name: "【总部二技能】岸防精确齐射",
          cost: 3,
          prereq: "需【冷链调度中心(T2)】供电 · 每回合 1 次",
          effect: "对任意己方单位或【海雾信标】3 格内的 1 个敌军或建筑造成 3 点无反击真伤（若目标处于【断电瘫痪】，伤害飙升至 6 点！）。\n★ 潮见凪觉醒升级【断潮饱和岸炮(3费)】：4 格内造成 4 真伤（对断电或孤立目标 6 真伤并波及邻格 2 伤，免 T2 前置）。",
          changeBadge: "爆发强化",
          liveComparison: "基础对断电目标伤害 5→6，强化断电连招斩杀。"
        },
        {
          id: "NOD_SKILL_REPAIR",
          slot: "通用",
          kind: "skill",
          techTier: "T0",
          name: "【通用指令】修复建筑 / 港区断电(14张)",
          cost: 1,
          prereq: "开局解锁 · 每回合 1 次",
          effect: "【修复建筑(1费)】：为 1 座受损己方建筑恢复 3 HP。\n（附：14张模式战术【港区断电(2费)】与【岸炮支援(4费)】。）",
          changeBadge: "基础通用",
          liveComparison: "全阵营统一基础抢修指令。"
        }
      ],
      traits: [
        { id: "NOD_TRAIT_1", name: "跨回合真·光学迷彩 & 破隐背刺", desc: "迷彩不再于下回合开始时自动消失，持续潜行至主动开火或进入敌方单位相邻格！从迷彩现身发起的首次攻击额外造成 +2 伏击伤害（对建筑改为 +4 巨额背刺伤！）。" },
        { id: "NOD_TRAIT_2", name: "高速破袭", desc: "本回合实际移动路径累计 ≥2 格后发起主动攻击时，伤害 +2（对敌方建筑改为 +3）。" },
        { id: "NOD_TRAIT_3", name: "战后漂移", desc: "主动攻击结算后若存活，可免费向相邻空格再移动 1 格（无视地形高差，一击脱离）。" },
        { id: "NOD_TRAIT_4", name: "断电瘫痪 & 漏电窃费", desc: "目标非总部建筑停电/停产/停火至敌方下回合结束（保留耗电）；断电建筑承受【电网漏电（受击+3伤）】，且青岚单位每回合首次攻击断电建筑直接窃取恢复 +1 临时资金！" }
      ],
      hqBuildings: [
        { id: "NOD_HQ", slot: "基地", kind: "hq_build", techTier: "T0", name: "港务指挥所", cost: 0, power: "0", hp: 22, arm: 1, prereq: "开局自带部署", effect: "主基地（22 HP / 1 ARM，偏脆鼓励主动进攻）。潮见凪觉醒后 +6 耐久并解锁岸防导引激光炮（ATK 4 / RNG 4）。", art: "./assets/StructureModels/AzureMist/hq_portrait.png" },
        { id: "NOD_BAR", slot: "直建①", kind: "hq_build", techTier: "T1", name: "码头警备营", cost: 2, power: "-1", hp: 6, arm: 0, prereq: "点击大本营直建（建后整体多冷却1回合）", effect: "解锁 T1 港务快反与水鬼渗透步兵（栈桥快反警备组、深水渗透蛙人班）。", art: "./assets/StructureModels/AzureMist/infantry_portrait.png" },
        { id: "NOD_FAC", slot: "直建②", kind: "hq_build", techTier: "T1", name: "船坞快艇车厂", cost: 4, power: "-2", hp: 8, arm: 0, prereq: "点击大本营直建（建后整体多冷却1回合）", effect: "解锁 T1 飙车与气垫游击载具（黑潮侦巡火箭摩托、海蜃全息诱饵气垫车、★鸣海萤）。", art: "./assets/StructureModels/AzureMist/vehicle_portrait.png" },
        { id: "NOD_TECH", slot: "直建③", kind: "hq_build", techTier: "T2", name: "冷链调度中心", cost: 7, power: "-2", hp: 6, arm: 0, prereq: "需已建警备营或车厂（建后整体多冷却1回合）", effect: "解锁 T2 黑客与折射武器（冷链电子干扰车、断潮棱镜岸防激光车、★久世澪）及总部二技能。", art: "./assets/StructureModels/AzureMist/tech_portrait.png" }
      ],
      cards: [
        {
          id: "NOD_01_powerPlant", slot: "#01", inDefaultDeck: true, kind: "building", subRole: "供电基建", rarity: "common", count: 3, maxCount: 3,
          name: "港区冷链电站", subtitle: "遭遇战固定起手① · 回收送迷彩", cost: 1, overdriveCost: 0, techTier: "T0", prereq: "无前置 · 建筑旁空地",
          power: "+4", hp: 7, atk: null, arm: 0, mov: null, rng: null,
          keywords: ["回收赋予迷彩"],
          effect: "提供 +4 电力；主动执行【建筑回收】拆除该电站时，除获 +1 费外，额外令周围 2 格内 1 名友军进入【跨回合光学迷彩】！",
          changeBadge: "特色微调", liveComparison: "新增回收送潜行细节，契合冷链黑客港邦气质。",
          art: "./assets/StructureModels/AzureMist/powerPlant_portrait.png"
        },
        {
          id: "NOD_02_mine", slot: "#02", inDefaultDeck: true, kind: "building", subRole: "经济矿站", rarity: "common", count: 3, maxCount: 3,
          name: "港务深水矿站", subtitle: "遭遇战固定起手②", cost: 4, overdriveCost: 0, techTier: "T0", prereq: "必须建在矿石(Ore)格",
          power: "-1", hp: 15, atk: null, arm: 0, mov: null, rng: null,
          keywords: ["+3上限/+1产出"],
          effect: "供电正常时：提供 +3 资金总上限，且每回合额外产出 +1 资金。",
          changeBadge: "矿场不变", liveComparison: "严格维持现行 4费 / 15 HP / -1电 矿站规则。",
          art: "./assets/StructureModels/AzureMist/mine_portrait.png"
        },
        {
          id: "NOD_03_laserTower", slot: "#03", inDefaultDeck: true, kind: "building", subRole: "防御工事", rarity: "rare", count: 2, maxCount: 2,
          name: "岸防激光拦截塔", subtitle: "4 格高伤减速反装甲塔", cost: 4, overdriveCost: 0, techTier: "T1", prereq: "需【码头警备营】或【船坞快艇车厂】",
          power: "-2", hp: 8, atk: 7, arm: 1, mov: null, rng: 4,
          keywords: ["命中载具减速"],
          effect: "射程 4 格高能反装甲激光塔；主动命中敌方载具令其下回合 MOV -1（低电力停火）。",
          changeBadge: "保留核心", liveComparison: "全游戏单发基础伤害最高的 4 格防守激光塔。",
          art: "./assets/StructureModels/AzureMist/defense_portrait.png"
        },
        {
          id: "NOD_04_harborGuard", slot: "#04", inDefaultDeck: true, kind: "unit", subRole: "T1 步兵", rarity: "common", count: 3, maxCount: 3,
          name: "栈桥快反警备组", subtitle: "遭遇战固定起手③ · 落地即跑 2 格", cost: 2, overdriveCost: 0, techTier: "T1", prereq: "需【码头警备营】",
          power: "", hp: 6, atk: 3, arm: 0, mov: 3, rng: 2,
          keywords: ["迅捷出击(2格)"],
          effect: "【迅捷出击】：部署进场当回合立即可移动 2 格！落地直接冲出基地抢占外围通信站或投送前线信标视野。",
          changeBadge: "机动强化", liveComparison: "部署当回合移动力 1→2 格（ARM 1→0），全游戏最快开局铺场占点轻步兵！",
          art: "./assets/Units/AzureMist/HarborGuardSquad_thumb.png"
        },
        {
          id: "NOD_05_jettyDivers", slot: "#05", inDefaultDeck: true, kind: "unit", subRole: "T1 步兵", rarity: "rare", count: 2, maxCount: 2,
          name: "深水渗透蛙人班", subtitle: "跨回合真迷彩 + 破隐背刺 11 伤拆家", cost: 3, overdriveCost: 0, techTier: "T1", prereq: "需【码头警备营】",
          power: "", hp: 7, atk: 4, arm: 0, mov: 4, rng: 1,
          keywords: ["跨回合光学迷彩", "高速破袭", "破隐背刺"],
          effect: "无视上坡额外消耗；部署即进入【跨回合真迷彩】悄然潜入敌后！现身伏击建筑一刀打出 4基础 + 3破袭 + 4破隐 = 11 点伤害（若目标已断电漏电直接 14 伤秒残 15HP 矿站并偷 1 费！）。",
          changeBadge: "核心修复强化", liveComparison: "修复原版代码里第二回合初迷彩自动消失无法潜行的致命 Bug，新增【破隐背刺】解决拆不动 15HP 矿站问题！",
          art: "./assets/Units/AzureMist/jettyDivers_thumb.png"
        },
        {
          id: "NOD_06_attackBike", slot: "#06", inDefaultDeck: true, kind: "unit", subRole: "T1 载具", rarity: "common", count: 3, maxCount: 3,
          name: "“黑潮”侦巡火箭摩托", subtitle: "5 移全图飙车 · 偷费漂移撤退", cost: 3, overdriveCost: 0, techTier: "T1", prereq: "需【船坞快艇车厂】",
          power: "", hp: 7, atk: 4, arm: 1, mov: 5, rng: 2,
          keywords: ["高速破袭", "战后漂移"],
          effect: "5 格全图飙车，冲刺 2 格后对单位 6 伤、对断电建筑高达 10 伤并窃取 +1 临时费，开火后免费漂移 1 格退回安全区！",
          changeBadge: "联动强化", liveComparison: "配合断电漏电(+3伤)与偷费，重现经典 Nod 摩托骚扰精髓。",
          art: "./assets/Units/AzureMist/TidePatrolBike_thumb.png"
        },
        {
          id: "NOD_07_mirageHover", slot: "#07", inDefaultDeck: true, kind: "unit", subRole: "T1 载具", rarity: "rare", count: 2, maxCount: 2,
          name: "“海蜃”全息诱饵气垫车", subtitle: "悬浮无视地形 + 漂移自动撒信标", cost: 4, overdriveCost: 0, techTier: "T1", prereq: "需【船坞快艇车厂】",
          power: "", hp: 9, atk: 5, arm: 1, mov: 4, rng: 2,
          keywords: ["气垫悬浮", "战后漂移", "孤立猎杀+2", "漂移留信标"],
          effect: "无视高地地形阻力；攻击孤立敌军或断电建筑伤害 +2；每次触发【战后漂移】离开原格时，自动在原格投下持续 2 轮的【海雾信标】！",
          changeBadge: "新增重做", liveComparison: "彻底替换原版笨重同质化的“海堤巡防履带坦克”，实现零重坦全游击编制，边拉扯边撒满全图岸炮信标！",
          art: "./assets/CustomArt/AzureMist/nod_07_mirage_hover.png"
        },
        {
          id: "NOD_08_narumiHotaru", slot: "#08", inDefaultDeck: true, kind: "hero", subRole: "T1 英雄载具", rarity: "legendary", count: 1, maxCount: 1,
          name: "★ 鸣海 萤", subtitle: "海堤特勤“黑潮”领骑", cost: 4, overdriveCost: 0, techTier: "T1", prereq: "需【船坞快艇车厂】 · 传说唯一",
          power: "", hp: 9, atk: 4, arm: 1, mov: 5, rng: 2,
          keywords: ["高速破袭", "极速漂移(2格回血)"],
          effect: "【极速漂移】：主动攻击后可免费移动最多 2 格并恢复 1 HP！",
          activeSkill: { name: "EMP 甩尾断路弹", cost: 2, cd: 1, range: 2, desc: "不消耗本回合普攻！对 2 格内非总部建筑或载具造成 3 伤并施加【断电瘫痪】——随后可立刻补上一发满额破袭+漏电普攻（单人单回合轰建筑 13 伤 + 偷 1 费 + 抽 1 牌），再漂移 2 格潇洒离场！" },
          changeBadge: "连招升级", liveComparison: "主动技明确不耗普攻且战后漂移升至 2 格，打出单骑“甩EMP→破袭偷费→2格撤离”丝滑操作。",
          art: "./assets/Units/AzureMist/narumiHotaru_thumb.png"
        },
        {
          id: "NOD_09_coldchainJammer", slot: "#09", inDefaultDeck: true, kind: "unit", subRole: "T2 载具", rarity: "epic", count: 2, maxCount: 2,
          name: "冷链电子干扰车", subtitle: "敌建筑耗电+1受击+1 & 破甲封技", cost: 5, overdriveCost: 0, techTier: "T2", prereq: "需【船坞快艇车厂】+【冷链调度中心(T2)】",
          power: "", hp: 11, atk: 5, arm: 1, mov: 4, rng: 3,
          keywords: ["战后漂移", "压电易伤光环", "破甲封技"],
          effect: "光环：3 格内每座敌方建筑耗电额外 +1 且所受伤害 +1；主动攻击命中附加破甲 1 并封锁目标主动技 1 回合。",
          changeBadge: "机制强化", liveComparison: "光环新增敌建筑受击 +1，命中新增封锁敌英雄主动技。",
          art: "./assets/Units/AzureMist/coldchainJammer_thumb.png"
        },
        {
          id: "NOD_10_prismCoastalGun", slot: "#10", inDefaultDeck: true, kind: "unit", subRole: "T2 载具", rarity: "epic", count: 1, maxCount: 2,
          name: "“断潮”棱镜岸防激光车", subtitle: "对信标/迷彩旁目标全图无限射程折射！", cost: 7, overdriveCost: 0, techTier: "T2", prereq: "需【船坞快艇车厂】+【冷链调度中心(T2)】",
          power: "", hp: 10, atk: 7, arm: 1, mov: 3, rng: 4,
          keywords: ["全图信标折射", "无反击破掩体"],
          effect: "常规射程 4 格；【天顶棱镜折射】：对于位于己方任意【海雾信标】或【光学迷彩】单位 2 格内的敌方目标，无视全图距离（无限射程！）降下无反击、无视掩体的天顶光束（对断电目标造成 10 点巨额伤害）！",
          changeBadge: "质变重做", liveComparison: "原版仅 +1 射程(4→5)毫无存在感；现重做为全游戏唯一的“前线丢信标、家里无限射程天顶折射狙杀”招牌武器！",
          art: "./assets/Units/AzureMist/StraitCoastalGun_thumb.png"
        },
        {
          id: "NOD_11_kuzeMio", slot: "#11", inDefaultDeck: true, kind: "hero", subRole: "T2 英雄步兵", rarity: "legendary", count: 1, maxCount: 1,
          name: "★ 久世 澪", subtitle: "港务黑匣子首席电子战特工", cost: 7, overdriveCost: 10, techTier: "T2", prereq: "需【码头警备营】+【冷链调度中心(T2)】 · 传说唯一",
          power: "", hp: 12, atk: 6, arm: 1, mov: 3, rng: 3,
          keywords: ["跨回合光学迷彩", "登场瘫痪电网", "骇客火控策反"],
          effect: "【跨回合光学迷彩】；登场自动令 3 格内所有敌方防御塔与发电厂【断电瘫痪】1 回合。",
          overdriveDesc: "【超限 10 费】：黑入敌方总网，窃取对手 2 点电力供给（持续 2 轮）与 1 点当回合资金，并对视野内任意敌军免费降下 4 伤岸炮轰击。",
          activeSkill: { name: "白塔专线劫持", cost: 2, cd: 2, range: 4, desc: "指定 4 格内敌方目标——若为建筑，引爆变压器对其及邻格敌军造成 3 真伤并【断电瘫痪】；若为敌方非英雄载具，骇入其火控强制令其立即对射程内另一名敌军开火 1 次，随后瘫痪 1 回合！" },
          changeBadge: "神技升级", liveComparison: "新增黑客灵魂技能“策反敌方重炮/坦克对着自己人开一炮”，节目效果与战术上限拉满！",
          art: "./assets/Units/AzureMist/kuzeMio_thumb.png"
        },
        {
          id: "NOD_12_mistBeacon", slot: "#12", inDefaultDeck: true, kind: "spell", subRole: "战术奇谋", rarity: "rare", count: 2, maxCount: 2,
          name: "海雾欺骗信标", subtitle: "0 费赋予真迷彩+1移 & 全图投放信标", cost: 0, overdriveCost: 0, techTier: "奇谋", prereq: "无建筑与电力前置",
          power: "", hp: null, atk: null, arm: null, mov: null, rng: 99,
          keywords: ["跨回合迷彩", "海雾信标"],
          effect: "令 1 个己方单位获得【跨回合光学迷彩】与 +1 MOV，并在指定空格投下持续 2 轮的【海雾信标】（全图激光车、总部岸炮与断电指令的制导跳板）。",
          changeBadge: "联动升级", liveComparison: "迷彩享跨回合保持，信标直接导引全图棱镜激光。",
          art: "./assets/Spells/AzureMist/mistBeacon_portrait.png?v=3.8"
        },
        {
          id: "NOD_13_surgeDrive", slot: "#13", inDefaultDeck: true, kind: "spell", subRole: "战术奇谋", rarity: "rare", count: 2, maxCount: 2,
          name: "冷链超导加速", subtitle: "1 费 +2移获漂移 + 可选控顶防疲劳", cost: 1, overdriveCost: 0, techTier: "奇谋", prereq: "无建筑与电力前置",
          power: "", hp: null, atk: null, arm: null, mov: null, rng: 99,
          keywords: ["+2 MOV", "战后漂移", "可控抽牌"],
          effect: "令 1 个己方单位本回合 MOV +2 且临时获得【战后漂移】；检视牌库顶 1 张牌（可选择抽入手，或在后期置底防疲劳）。",
          changeBadge: "防疲劳优化", liveComparison: "强制抽牌改为检视可选抽牌，大后期不断潮自杀。",
          art: "./assets/Spells/AzureMist/surgeDrive_portrait.png?v=3.8"
        },
        {
          id: "NOD_14_gridBlackout", slot: "#14", inDefaultDeck: true, kind: "spell", subRole: "战术奇谋", rarity: "rare", count: 2, maxCount: 2,
          name: "港区定向断电", subtitle: "远程瘫痪锁科技 + 挂漏电+3易伤", cost: 2, overdriveCost: 0, techTier: "奇谋", prereq: "无前置 · 友军/信标 4 格内",
          power: "", hp: null, atk: null, arm: null, mov: null, rng: 4,
          keywords: ["断电瘫痪", "电网漏电(+3易伤)"],
          effect: "对友军或信标 4 格内 1 座敌方非总部建筑造成 2 伤并施加【断电瘫痪 & 电网漏电(受击+3伤)】（触发潮见凪被动抽牌/回费）。",
          changeBadge: "联动强化", liveComparison: "断电同步附加漏电易伤，配合蛙人/摩托快速拔除 15HP 矿站。",
          art: "./assets/Spells/AzureMist/gridBlackout_portrait.png?v=3.8"
        },
        {
          id: "NOD_15_shoreBarrage", slot: "#15", inDefaultDeck: true, kind: "spell", subRole: "终极奇谋", rarity: "epic", count: 1, maxCount: 2,
          name: "【终极】南岸全频段岸炮洗地", subtitle: "全场瘫电轰重甲 · 超限 6 伤连总部一起炸", cost: 8, overdriveCost: 11, techTier: "奇谋", prereq: "无建筑与电力前置",
          power: "", hp: null, atk: null, arm: null, mov: null, rng: 0,
          keywords: ["全屏轰击", "全场电厂断电"],
          effect: "对全场所有敌方非总部建筑及重甲载具(ARM≥2)各造成 4 点无反击伤害，并令敌方所有发电站【断电瘫痪】1 回合。",
          overdriveDesc: "【超限 11 费】：伤害提升至 6 点，且敌方大本营同样承受 6 点饱和岸炮轰击！",
          changeBadge: "保留核心", liveComparison: "青岚终局远程斩首王牌。",
          art: "./assets/Spells/AzureMist/shoreBarrage_portrait.png?v=3.8"
        },
        // 进阶拓展
        {
          id: "NOD_EX1_shiomiAwakened", slot: "#EX1", inDefaultDeck: false, kind: "awakening", subRole: "指挥官觉醒(拓展)", rarity: "legendary", count: 0, maxCount: 1,
          name: "★ 潮见 凪 · 断潮追缉令", subtitle: "进阶自定义构筑解锁", cost: 6, overdriveCost: 9, techTier: "奇谋", prereq: "无前置 · 作用于指挥所 · 传说唯一",
          power: "", hp: null, atk: 4, arm: null, mov: null, rng: 4,
          keywords: ["4格导引炮", "双技能升级"],
          effect: "【港务指挥所】+6 耐久上限，解锁岸防激光炮（ATK 4 / RNG 4），永久升级双总部指令且免 T2 前置。",
          overdriveDesc: "【超限 9 费】：全场己方单位立即 MOV +2，且本回合【高速破袭】与【破隐背刺】伤害加成翻倍！",
          changeBadge: "进阶拓展", liveComparison: "超限同步翻倍蛙人破隐背刺伤害。",
          art: "./assets/Spells/AzureMist/shiomiAwakened_portrait.png"
        },
        {
          id: "NOD_EX2_wiretapDrone", slot: "#EX2", inDefaultDeck: false, kind: "unit", subRole: "T1 潜航器(拓展)", rarity: "rare", count: 0, maxCount: 2,
          name: "冷链窃听潜标", subtitle: "永久隐身移动信标 · 贴敌矿每轮偷 1 费", cost: 1, overdriveCost: 0, techTier: "T1", prereq: "需【码头警备营】",
          power: "", hp: 4, atk: 0, arm: 0, mov: 4, rng: 0,
          keywords: ["永久迷彩", "移动海雾信标", "贴矿偷费"],
          effect: "无武装侦察潜航器：永久保持【光学迷彩】且自身即视为移动【海雾信标】；停留在敌方矿站相邻格时，己方回合开始额外获得 +1 窃听资金！",
          changeBadge: "进阶拓展", liveComparison: "新增拓展构筑卡，极致情报偷费流组件。",
          art: "./assets/CustomArt/AzureMist/nod_ex2_wiretap_drone.png"
        },
        {
          id: "NOD_EX3_holoDecoy", slot: "#EX3", inDefaultDeck: false, kind: "spell", subRole: "黑客奇谋(拓展)", rarity: "epic", count: 0, maxCount: 2,
          name: "全息舰队假目标", subtitle: "生成双幻影诱饵卡位反瘫痪", cost: 3, overdriveCost: 0, techTier: "奇谋", prereq: "无建筑与电力前置",
          power: "", hp: null, atk: null, arm: null, mov: null, rng: 99,
          keywords: ["全息幻影", "亡语瘫痪留信标"],
          effect: "在视野内空格生成 2 台拥有阻挡能力的【全息摩托幻影】(HP 1 / MOV 4)，被敌军击破时自动令攻击者瘫痪 1 回合并在原格留下【海雾信标】。",
          changeBadge: "进阶拓展", liveComparison: "新增拓展构筑卡，赋予脆皮青岚欺骗卡位手段。",
          art: "./assets/CustomArt/AzureMist/nod_ex3_holo_decoy.png"
        },
        {
          id: "NOD_EX4_cyberHacker", slot: "#EX4", inDefaultDeck: false, kind: "unit", subRole: "T1 电子战兵(拓展)", rarity: "common", count: 0, maxCount: 3,
          name: "白塔义体电子战小组", subtitle: "2 费电磁破甲反重装特工", cost: 2, overdriveCost: 0, techTier: "T1", prereq: "需【码头警备营】",
          power: "", hp: 6, atk: 3, arm: 0, mov: 2, rng: 2,
          keywords: ["破甲 1", "反装甲+2"],
          effect: "专治重甲铁桶的冷链特勤电子战兵：主动攻击载具/机甲额外 +2 伤，且命中削减目标 1 点护甲（破甲 1），彻底解决青岚前期啃不动 2 甲的痛点！",
          changeBadge: "新卡扩充", liveComparison: "精准补齐青岚正面反重甲破甲组件。",
          art: "./assets/CustomArt/AzureMist/nod_ex4_cyber_hacker.png"
        },
        {
          id: "NOD_EX5_styxSniper", slot: "#EX5", inDefaultDeck: false, kind: "unit", subRole: "T1 迷彩猎车(拓展)", rarity: "rare", count: 0, maxCount: 2,
          name: "“冥河”光学迷彩猎杀车", subtitle: "跨回合潜行伏击轻型装甲车", cost: 4, overdriveCost: 0, techTier: "T1", prereq: "需【船坞快艇车厂】",
          power: "", hp: 8, atk: 5, arm: 0, mov: 3, rng: 2,
          keywords: ["跨回合光学迷彩", "战后漂移", "反装甲+2"],
          effect: "进场自带【跨回合光学迷彩】的六轮隐身电磁脉冲猎车：从迷彩现身轰击重甲载具可打出 5基础 + 2破隐 + 2反甲 = 9 点爆发重伤，随后免费漂移 1 格撤离！",
          changeBadge: "新卡扩充", liveComparison: "中盘潜行猎杀敌方主力战车的刺客载具。",
          art: "./assets/CustomArt/AzureMist/nod_ex5_styx_sniper.png"
        },
        {
          id: "NOD_EX6_reefEmpBoat", slot: "#EX6", inDefaultDeck: false, kind: "unit", subRole: "T1 脉冲艇(拓展)", rarity: "epic", count: 0, maxCount: 2,
          name: "“暗礁”EMP脉冲气垫艇", subtitle: "攻击直接瘫痪建筑触发漏电窃费", cost: 5, overdriveCost: 0, techTier: "T1", prereq: "需【船坞快艇车厂】",
          power: "", hp: 9, atk: 5, arm: 1, mov: 4, rng: 2,
          keywords: ["气垫悬浮", "命中瘫痪断电", "战后漂移"],
          effect: "无视地形高差的电子战气垫艇：普通攻击命中敌方非总部建筑直接施加【断电瘫痪 & 漏电易伤(+3)】，无需消耗断电奇谋即可无限滚雪球偷费！",
          changeBadge: "新卡扩充", liveComparison: "瘫电偷费流的核心发动机载具。",
          art: "./assets/CustomArt/AzureMist/nod_ex6_reef_emp_boat.png"
        },
        {
          id: "NOD_EX7_mirageRelay", slot: "#EX7", inDefaultDeck: false, kind: "unit", subRole: "T2 折射中继车(拓展)", rarity: "epic", count: 0, maxCount: 2,
          name: "“海市”高能棱镜中继车", subtitle: "进场铺双信标 · 全场信标旁敌军受击+2", cost: 6, overdriveCost: 0, techTier: "T2", prereq: "需【船坞快艇车厂】+【冷链调度中心(T2)】",
          power: "", hp: 10, atk: 5, arm: 1, mov: 3, rng: 3,
          keywords: ["全图信标增幅", "跨回合光学迷彩"],
          effect: "进场在自身与相邻格投下【海雾信标】；在场光环：所有位于己方【海雾信标】2 格内的敌方目标所受激光与岸炮伤害额外 +2！",
          changeBadge: "新卡扩充", liveComparison: "与 7 费断潮棱镜车组成全图天顶秒杀双核。",
          art: "./assets/CustomArt/AzureMist/nod_ex7_mirage_relay.png"
        },
        {
          id: "NOD_EX8_blackMarketSiphon", slot: "#EX8", inDefaultDeck: false, kind: "spell", subRole: "情报奇谋(拓展)", rarity: "common", count: 0, maxCount: 3,
          name: "黑市冷链资金截留", subtitle: "按场上信标/断电数瞬间爆费", cost: 1, overdriveCost: 0, techTier: "奇谋", prereq: "无建筑与电力前置",
          power: "", hp: null, atk: null, arm: null, mov: null, rng: 0,
          keywords: ["爆费回蓝", "抽 1 牌"],
          effect: "场上每存在 1 个己方【海雾信标】或处于【断电瘫痪】的敌方建筑，本回合立即获得 +1 临时资金（保底 +1 费，最高 +3 费），并抽 1 张牌！",
          changeBadge: "新卡扩充", liveComparison: "高上限连招润滑爆费神卡。",
          art: "./assets/CustomArt/AzureMist/nod_ex8_black_market_siphon.png"
        }
      ],
      deckPresets: [
        {
          id: "nod_std", name: "① 标准潜行飙车游击队 (默认30张)", desc: "蛙人跨回合迷彩背刺 + 火箭摩/气垫车高速破袭漂移 + 全图棱镜与骇客策反",
          counts: { NOD_01_powerPlant:3, NOD_02_mine:3, NOD_03_laserTower:2, NOD_04_harborGuard:3, NOD_05_jettyDivers:2, NOD_06_attackBike:3, NOD_07_mirageHover:2, NOD_08_narumiHotaru:1, NOD_09_coldchainJammer:2, NOD_10_prismCoastalGun:1, NOD_11_kuzeMio:1, NOD_12_mistBeacon:2, NOD_13_surgeDrive:2, NOD_14_gridBlackout:2, NOD_15_shoreBarrage:1 }
        },
        {
          id: "nod_prism_snipe", name: "② 全信标天顶棱镜狙杀流", desc: "窃听潜标+全息幻影铺满海雾信标，海市中继车增幅下双【断潮棱镜车】在家里全图点名",
          counts: { NOD_01_powerPlant:3, NOD_02_mine:3, NOD_03_laserTower:2, NOD_EX2_wiretapDrone:2, NOD_04_harborGuard:3, NOD_EX5_styxSniper:2, NOD_07_mirageHover:2, NOD_EX7_mirageRelay:2, NOD_10_prismCoastalGun:2, NOD_EX1_shiomiAwakened:1, NOD_12_mistBeacon:2, NOD_EX3_holoDecoy:2, NOD_14_gridBlackout:2, NOD_15_shoreBarrage:2 }
        },
        {
          id: "nod_emp_heist", name: "③ 义体黑客瘫电爆费流", desc: "义体骇客破甲打重坦，暗礁EMP艇+鸣海萤无限瘫痪敌矿，配合黑市资金截留单轮爆费斩首",
          counts: { NOD_01_powerPlant:3, NOD_02_mine:3, NOD_04_harborGuard:3, NOD_EX4_cyberHacker:3, NOD_05_jettyDivers:2, NOD_06_attackBike:3, NOD_08_narumiHotaru:1, NOD_EX6_reefEmpBoat:2, NOD_09_coldchainJammer:2, NOD_11_kuzeMio:1, NOD_13_surgeDrive:2, NOD_EX8_blackMarketSiphon:2, NOD_14_gridBlackout:2, NOD_15_shoreBarrage:1 }
        }
      ]
    },

    // =========================================================================
    // 5. 白鹫驻岛部队 (BH)
    // =========================================================================
    {
      key: "BH",
      name: "白鹫",
      fullName: "西洋联盟 · 白鹫驻岛部队",
      region: "海峡治外法权托管区 · 海空强袭特遣队",
      accent: "#f59e0b",
      accentSoft: "rgba(245, 158, 11, 0.16)",
      emblem: "./assets/NationEmblems/WhiteEagle.png",
      commanderPortrait: "./assets/StoryPortraits/evelyn.png",
      commanderName: "★ 伊芙琳 · 克劳馥 (Evelyn Croft)",
      commanderTitle: "驻岛陆战指挥官兼剂量监察官",
      residueLabel: "高神经残余（战时兴奋贴片与腕部三阶剂量环）",
      rosterProfile: "海空伞降狂战士特遣队 · 6 喷火伞兵 : 2 越脊空骑 : 7 爆燃空投甲",
      corePhilosophy: "无视地形的海空立体狂暴军团：渡鸦倾转旋翼机直接飞越岩脊山脉；地狱犬油料车死后殉爆铺开火标，引导伞兵与超限破城机从天而降；拧动三阶【剂量环】获狂暴双动，但当回合不见血就会遭过载反噬烧血！",
      counterSummary: "持续引燃→白磷双层真伤融化绯樱寒雾与莱茵护盾；越脊空骑与火标空降直扑后排；惧怕绯樱吹雪防空炮网与腾龙净空灭火+断链脉冲。",
      skills: [
        {
          id: "BH_SKILL_PASSIVE",
          slot: "被动",
          kind: "skill",
          techTier: "T0",
          name: "【指挥官被动】焦土嗜血回馈",
          cost: 0,
          prereq: "常驻生效 · 回费每回合限 1 次",
          effect: "每当处于燃烧状态的敌方单位或建筑被摧毁时，立即为场上生命值最低（优先带有【剂量超频】）的 1 名友军恢复 2 HP 并免除其本回合剂量反噬；己方主动回合首次触发额外恢复 +1 资金。",
          changeBadge: "嗜血续命闭环",
          liveComparison: "与全新【剂量超频反噬】深度咬合：只有烧死敌人见血才能奶回剂量狂战士！"
        },
        {
          id: "BH_SKILL_HQ1",
          slot: "总部①",
          kind: "skill",
          techTier: "T0",
          name: "【总部一技能】剂量贴片配给",
          cost: 1,
          prereq: "开局解锁 · 每回合 1 次",
          effect: "令 1 个己方单位拧动剂量环：承受 1 点自损（最低留 1 HP），叠加 1 阶【剂量超频】（常驻 +1 ATK，本回合额外再 +1 ATK / +1 MOV），并抽 1 张牌！\n★ 伊芙琳觉醒升级【限幅解除贴片(1费)】：不再扣减生命且免除当回合反噬，叠 1 阶剂量并抽 1 牌。",
          changeBadge: "三阶剂量核心",
          liveComparison: "从一次性临时加攻升级为可叠层数的腕部【剂量环】常驻成长与反噬博弈。"
        },
        {
          id: "BH_SKILL_HQ2",
          slot: "总部②",
          kind: "skill",
          techTier: "T2",
          name: "【总部二技能】舰载空地轰炸",
          cost: 3,
          prereq: "需【野战军械引导库(T2)】供电 · 每回合 1 次",
          effect: "对友军 3 格内 1 个敌方目标造成 3 点无反击伤害并施加【持续引燃】（若目标已在燃烧，直接升阶为【白磷烈焰】并对相邻敌军溅射 2 伤！）。\n★ 伊芙琳觉醒升级【天际线白磷空袭(3费)】：4 格内目标及相邻敌军各受 4 伤并直挂【白磷烈焰】（免 T2 前置）。",
          changeBadge: "双层火联动",
          liveComparison: "二段轰炸直接触发白磷升阶爆燃。"
        },
        {
          id: "BH_SKILL_REPAIR",
          slot: "通用",
          kind: "skill",
          techTier: "T0",
          name: "【通用指令】修复建筑 / 燃烧弹掩护(14张)",
          cost: 1,
          prereq: "开局解锁 · 每回合 1 次",
          effect: "【修复建筑(1费)】：为 1 座受损己方建筑恢复 3 HP。\n（附：14张模式战术【燃烧弹掩护(2费)】与【空地支援(4费)】。）",
          changeBadge: "基础通用",
          liveComparison: "全阵营统一基础抢修指令。"
        }
      ],
      traits: [
        { id: "BH_TRAIT_1", name: "双层焦土：持续引燃 → 白磷烈焰", desc: "1阶【持续引燃】：T1 基础火器施加（1真伤×2回合），蒸发寒雾并烧毁废墟掩体。2阶【白磷烈焰】：已燃烧目标再次受火焰命中或受重型白磷打击时触发——当场迸发 2 点升温直伤（二段叠火时），后续灼烧升为 2 真伤×2回合（奥莉维亚在场为 3 真伤/回合）！" },
        { id: "BH_TRAIT_2", name: "腕部剂量超频（1~3 阶反噬）", desc: "叠加剂量刻度（上限 3 阶）：每阶常驻 +1 ATK，≥2 阶常驻 +1 MOV。狂暴代价：若该单位本回合未参与击杀敌军或拆毁建筑，回合结束承受等同于剂量阶数的过载反噬真伤（满 3 阶可直接过载致死）！" },
        { id: "BH_TRAIT_3", name: "余烬引爆", desc: "主动攻击燃烧目标伤害 +2；若本次攻击将其消灭，引爆残余燃料对相邻所有敌军造成 2 点无反击溅射伤并传染 1 阶【持续引燃】。" },
        { id: "BH_TRAIT_4", name: "海空奇袭（火标空降 & 低空越脊）", desc: "【空降奇袭】：可直接空投在己方侦察/空降部队周围 2 格，或全场任意燃烧中敌方目标周围 2 格空格！【低空飞越】：渡鸦旋翼机无视高地且全游戏唯一可直接飞越“岩脊(Ridge)”！" }
      ],
      hqBuildings: [
        { id: "BH_HQ", slot: "基地", kind: "hq_build", techTier: "T0", name: "驻岛指挥部", cost: 0, power: "0", hp: 22, arm: 1, prereq: "开局自带部署", effect: "主基地。伊芙琳觉醒后 +6 耐久并解锁海空引导白磷炮（ATK 4 / RNG 3，直挂白磷烈焰）。", art: "./assets/StructureModels/WhiteEagle/hq_portrait.png" },
        { id: "BH_BAR", slot: "直建①", kind: "hq_build", techTier: "T1", name: "强袭伞降营", cost: 2, power: "-1", hp: 6, arm: 0, prereq: "点击大本营直建（建后整体多冷却1回合）", effect: "解锁 T1 喷火与空降步兵（天际喷火强袭班、信标伞降突击班、★维罗妮卡）及 T2 渡鸦旋翼机。", art: "./assets/StructureModels/WhiteEagle/infantry_portrait.png" },
        { id: "BH_FAC", slot: "直建②", kind: "hq_build", techTier: "T1", name: "海空地勤坪", cost: 4, power: "-2", hp: 8, arm: 0, prereq: "点击大本营直建（建后整体多冷却1回合）", effect: "解锁 T1 爆燃快车与白磷坦克（地狱犬油料突击车、炽线白磷支援坦）。", art: "./assets/StructureModels/WhiteEagle/vehicle_portrait.png" },
        { id: "BH_TECH", slot: "直建③", kind: "hq_build", techTier: "T2", name: "野战军械引导库", cost: 7, power: "-2", hp: 6, arm: 0, prereq: "需已建伞降营或地勤坪（建后整体多冷却1回合）", effect: "解锁 T2 海空王牌（渡鸦倾转旋翼猎杀机群、焦土白磷破城机甲、★奥莉维亚）及总部二技能。", art: "./assets/StructureModels/WhiteEagle/tech_portrait.png" }
      ],
      cards: [
        {
          id: "BH_01_powerPlant", slot: "#01", inDefaultDeck: true, kind: "building", subRole: "供电基建", rarity: "common", count: 3, maxCount: 3,
          name: "野战燃气电源站", subtitle: "遭遇战固定起手① · 被拆爆燃引火", cost: 1, overdriveCost: 0, techTier: "T0", prereq: "无前置 · 建筑旁空地",
          power: "+4", hp: 7, atk: null, arm: 0, mov: null, rng: null,
          keywords: ["亡语泄漏引燃"],
          effect: "提供 +4 电力；被敌军近战摧毁时燃气爆燃，自动对相邻敌军施加 1 阶【持续引燃】（反制近战刺客偷电厂）！",
          changeBadge: "特色微调", liveComparison: "新增被拆引燃刺客效果。",
          art: "./assets/StructureModels/WhiteEagle/powerPlant_portrait.png"
        },
        {
          id: "BH_02_mine", slot: "#02", inDefaultDeck: true, kind: "building", subRole: "经济矿站", rarity: "common", count: 3, maxCount: 3,
          name: "驻地海运矿站", subtitle: "遭遇战固定起手②", cost: 4, overdriveCost: 0, techTier: "T0", prereq: "必须建在矿石(Ore)格",
          power: "-1", hp: 15, atk: null, arm: 0, mov: null, rng: null,
          keywords: ["+3上限/+1产出"],
          effect: "供电正常时：提供 +3 资金总上限，且每回合额外产出 +1 资金。",
          changeBadge: "矿场不变", liveComparison: "严格维持现行 4费 / 15 HP / -1电 矿站规则。",
          art: "./assets/StructureModels/WhiteEagle/mine_portrait.png"
        },
        {
          id: "BH_03_mimicTower", slot: "#03", inDefaultDeck: true, kind: "building", subRole: "防御工事", rarity: "rare", count: 2, maxCount: 2,
          name: "白塔拟态警戒塔", subtitle: "踏入射程自动 3 伤迎击挂火", cost: 4, overdriveCost: 0, techTier: "T1", prereq: "需【强袭伞降营】或【海空地勤坪】",
          power: "-2", hp: 9, atk: 4, arm: 1, mov: null, rng: 3,
          keywords: ["持续引燃", "踏入迎击 3伤"],
          effect: "每回合首次有敌方地面单位跨入其 3 格射程时，自动触发 1 次 3 点火焰迎击并将其引燃（低电力停火）。",
          changeBadge: "范围拓宽", liveComparison: "迎击从仅限敌方步兵拓宽至任意地面单位（含偷矿摩托），基础燃烧校准为 1 阶引燃。",
          art: "./assets/StructureModels/WhiteEagle/defense_portrait.png"
        },
        {
          id: "BH_04_skylineFlame", slot: "#04", inDefaultDeck: true, kind: "unit", subRole: "T1 步兵", rarity: "common", count: 3, maxCount: 3,
          name: "天际喷火强袭班", subtitle: "遭遇战固定起手③ · 闻火突进烧掩体", cost: 2, overdriveCost: 0, techTier: "T1", prereq: "需【强袭伞降营】",
          power: "", hp: 7, atk: 4, arm: 1, mov: 3, rng: 1,
          keywords: ["持续引燃(1伤×2)", "嗜火突进"],
          effect: "近战喷火兵：命中施加 1 阶【持续引燃】（1真伤×2回合，蒸发寒雾并烧毁掩体；若打在已燃目标身上则爆燃升为白磷烈焰！）；若部署时场上已有燃烧敌军，落地立即获 1 格移动力！",
          changeBadge: "平衡重塑", liveComparison: "削弱原版 2 费白卡单摸一下无脑烫 4 真伤的超模数值，改为 1 阶引燃 + 二段叠火升阶 + 闻火落地走 1 格！",
          art: "./assets/Units/WhiteEagle/SkylineAssaultSquad_thumb.png"
        },
        {
          id: "BH_05_beaconParas", slot: "#05", inDefaultDeck: true, kind: "unit", subRole: "T1 步兵", rarity: "rare", count: 2, maxCount: 2,
          name: "“信标”伞降突击班", subtitle: "顺火标空降落地即动 · 余烬炸团", cost: 3, overdriveCost: 0, techTier: "T1", prereq: "需【强袭伞降营】",
          power: "", hp: 7, atk: 4, arm: 0, mov: 3, rng: 2,
          keywords: ["空降奇袭", "余烬引爆", "落地+1移"],
          effect: "可直接空投在己方侦察/空降单位或任意燃烧目标 2 格内空格，落地当回合可移动 1 格！对燃烧敌军 +2 伤（6伤），击杀炸相邻敌军 2 伤并传火。",
          changeBadge: "落点规范", liveComparison: "空降与“燃烧火标/侦察引导”绑定，战术预兆与爽感更鲜明。",
          art: "./assets/Units/WhiteEagle/beaconParas_thumb.png"
        },
        {
          id: "BH_06_hellhoundBuggy", slot: "#06", inDefaultDeck: true, kind: "unit", subRole: "T1 载具", rarity: "common", count: 3, maxCount: 3,
          name: "“地狱犬”油料突击车", subtitle: "5 移余烬收割 + 阵亡油罐殉爆铺火海！", cost: 3, overdriveCost: 0, techTier: "T1", prereq: "需【海空地勤坪】",
          power: "", hp: 7, atk: 4, arm: 1, mov: 5, rng: 2,
          keywords: ["余烬引爆", "亡语油罐殉爆"],
          effect: "5 移侧翼收割快车；【油罐殉爆】：被摧毁退场时高压凝固汽油罐当场爆炸，对周围 1 环所有敌军与建筑造成 2 点爆燃真伤并全部挂上【持续引燃】（死后直接变成全军空降火标）！",
          changeBadge: "重做升级", liveComparison: "原版机场警戒车与青岚摩托太像；现赋予“冲阵送死炸出一圈火海导引伞兵”的狂暴独门特色！",
          art: "./assets/Units/WhiteEagle/AirfieldPatrolBuggy_thumb.png"
        },
        {
          id: "BH_07_firelineTank", slot: "#07", inDefaultDeck: true, kind: "unit", subRole: "T1 载具", rarity: "rare", count: 2, maxCount: 2,
          name: "炽线白磷支援坦", subtitle: "直挂二阶白磷火 + 融毁矿站+3伤", cost: 4, overdriveCost: 0, techTier: "T1", prereq: "需【海空地勤坪】",
          power: "", hp: 11, atk: 4, arm: 2, mov: 4, rng: 2,
          keywords: ["白磷升阶(2伤×2)", "双目标漫延", "攻城+3伤"],
          effect: "重甲火焰坦克：主动命中直接施加 2 阶【白磷烈焰】（2真伤×2回合），同步引燃目标相邻 1 名敌军，且对建筑额外造成 +3 融毁伤害（单发 7 直伤 + 4 灼烧重创 15HP 矿站！）。",
          changeBadge: "破拆强化", liveComparison: "新增对建筑 +3 融毁伤，承担 T1 升阶白磷核心职责。",
          art: "./assets/Units/WhiteEagle/FirelineSupportTank_thumb.png"
        },
        {
          id: "BH_08_veronicaByrne", slot: "#08", inDefaultDeck: true, kind: "hero", subRole: "T1 英雄步兵", rarity: "legendary", count: 1, maxCount: 1,
          name: "★ 维罗妮卡 · 伯恩", subtitle: "“灰烬”天际喷火强袭连长", cost: 4, overdriveCost: 0, techTier: "T1", prereq: "需【强袭伞降营】 · 传说唯一",
          power: "", hp: 9, atk: 4, arm: 1, mov: 3, rng: 2,
          keywords: ["空降奇袭", "白磷升阶", "余烬引爆"],
          effect: "天降喷火女王：兼具空降突袭、直挂二阶白磷烈焰与余烬炸团。",
          activeSkill: { name: "第三刻度贴片·连环炽焰", cost: 1, cd: 1, range: 0, desc: "承受 1 点自损拧动剂量环（叠加 1 阶【剂量超频】常驻 +1 ATK），立即重置本回合攻击次数（双动连喷！）+1 MOV，且下一次攻击化为扇形 3 格白磷火海！" },
          changeBadge: "剂量联动", liveComparison: "主动技正式接入腕部三阶剂量成长与嗜血泄压机制。",
          art: "./assets/Units/WhiteEagle/veronicaByrne_thumb.png"
        },
        {
          id: "BH_09_ravenTiltrotor", slot: "#09", inDefaultDeck: true, kind: "unit", subRole: "T2 空骑", rarity: "epic", count: 2, maxCount: 2,
          name: "“渡鸦”倾转旋翼猎杀机群", subtitle: "全游戏唯一可直接飞越“岩脊”的空中骑兵！", cost: 5, overdriveCost: 0, techTier: "T2", prereq: "需【强袭伞降营】+【野战军械引导库(T2)】",
          power: "", hp: 10, atk: 6, arm: 1, mov: 4, rng: 2,
          keywords: ["空降奇袭", "低空飞越岩脊", "余烬击杀回3血"],
          effect: "舰载倾转旋翼攻击机编队：移动无视高地惩罚，且全游戏唯一可直接跨越不可通行的黑色“岩脊(Ridge)”山脉绕后偷袭！触发【余烬引爆】击杀恢复 3 HP。",
          changeBadge: "质变重做", liveComparison: "原版拟态机群仅免上坡费；现重塑为真正能飞越山脊地形的海空特遣队标志性空骑（吃防空炮克制，生态闭环）！",
          art: "./assets/Units/WhiteEagle/mimicHunters_thumb.png"
        },
        {
          id: "BH_10_scorchedBreaker", slot: "#10", inDefaultDeck: true, kind: "unit", subRole: "T2 机甲", rarity: "epic", count: 1, maxCount: 2,
          name: "“焦土”白磷破城机甲", subtitle: "单拳 11 伤碎矿站 · 单矿 9 费即可超限空投！", cost: 7, overdriveCost: 9, techTier: "T2", prereq: "需【海空地勤坪】+【野战军械引导库(T2)】",
          power: "", hp: 15, atk: 7, arm: 2, mov: 3, rng: 2,
          keywords: ["白磷升阶", "热熔巨拳(+4对建筑)", "超限空投"],
          effect: "移速提升至 3 格（告别 2 移便秘），液压热熔拳对建筑额外 +4 伤（单拳 11 直伤 + 4 白磷灼烧 = 15 伤单刷矿站！）。",
          overdriveDesc: "【超限 9 费】（单矿满载即开！）：由重型吊运艇直接【空降奇袭】砸落在任意燃烧敌军或建筑周围 2 格内！",
          changeBadge: "重做升级", liveComparison: "MOV 2→3，新增 9 费超限火标空投，彻底摆脱与莱茵地面机甲撞脸的笨重感！",
          art: "./assets/Units/WhiteEagle/HeavySupportWalker_thumb.png"
        },
        {
          id: "BH_11_oliviaSterling", slot: "#11", inDefaultDeck: true, kind: "hero", subRole: "T2 英雄机甲", rarity: "legendary", count: 1, maxCount: 1,
          name: "★ 奥莉维亚 · 斯特林", subtitle: "“炼狱熔炉”重装机甲统领", cost: 8, overdriveCost: 11, techTier: "T2", prereq: "需【海空地勤坪】+【野战军械引导库(T2)】 · 传说唯一",
          power: "", hp: 18, atk: 7, arm: 3, mov: 3, rng: 2,
          keywords: ["白磷升阶", "余烬引爆", "全场灼烧+1光环"],
          effect: "在场光环：全场敌军承受的一切燃烧跳字伤害 +1（白磷烈焰高达每回合 3 点真伤）！",
          overdriveDesc: "【超限 11 费】：直接【空降奇袭】砸入前线，着陆冲击波对周围 1 环所有敌军与建筑造成 4 伤并全部挂上 2 阶【白磷烈焰】！",
          activeSkill: { name: "白磷风暴倾泻", cost: 3, cd: 2, range: 3, desc: "引爆自身 3 格内所有处于燃烧状态的敌方单位与建筑，立即结算 5 点无视护甲真伤，每引爆 1 个目标为自身恢复 2 HP！" },
          changeBadge: "保留王牌", liveComparison: "配合双层白磷体系成为终局全屏引爆毁灭者。",
          art: "./assets/Units/WhiteEagle/oliviaSterling_thumb.png"
        },
        {
          id: "BH_12_supplyPod", slot: "#12", inDefaultDeck: true, kind: "spell", subRole: "战术奇谋", rarity: "rare", count: 2, maxCount: 2,
          name: "紧急空投补给舱", subtitle: "0 费临时+1费 或 回3血镇静剂量反噬", cost: 0, overdriveCost: 0, techTier: "奇谋", prereq: "无建筑与电力前置",
          power: "", hp: null, atk: null, arm: null, mov: null, rng: 99,
          keywords: ["+1临时费", "回3血免反噬"],
          effect: "二选一：选己方总部获得 +1 临时资金；或选 1 个己方单位恢复 3 HP、免除其本回合剂量过载反噬并获得本回合 +1 ATK。",
          changeBadge: "剂量联动", liveComparison: "治疗分支新增免除当回合剂量反噬，关键时刻救下没杀到人的高阶狂战士。",
          art: "./assets/Spells/WhiteEagle/supplyPod_portrait.png?v=3.8"
        },
        {
          id: "BH_13_fireCorridor", slot: "#13", inDefaultDeck: true, kind: "spell", subRole: "战术奇谋", rarity: "rare", count: 2, maxCount: 2,
          name: "凝固汽油弹幕", subtitle: "1 费三连格清雾烧掩体 + 二段升白磷", cost: 1, overdriveCost: 0, techTier: "奇谋", prereq: "无前置 · 友军 4 格内",
          power: "", hp: null, atk: null, arm: null, mov: null, rng: 4,
          keywords: ["三连格铺火", "二段升白磷"],
          effect: "依次选择友军 4 格内 3 个相连六角格：清除寒雾、烧毁废墟掩体，对格内敌军造成 1 伤并施加【持续引燃】（若目标已在燃烧则直接升阶为【白磷烈焰】）！",
          changeBadge: "升阶核心", liveComparison: "1 费即可将大片 1 阶引燃瞬间催化为 2 阶白磷烈焰，同时打开空降落点。",
          art: "./assets/Spells/WhiteEagle/fireCorridor_portrait.png?v=3.8"
        },
        {
          id: "BH_14_doseFour", slot: "#14", inDefaultDeck: true, kind: "spell", subRole: "战术奇谋", rarity: "rare", count: 2, maxCount: 2,
          name: "白塔四号神经贴片", subtitle: "自损2血直升2阶剂量 · 狂暴双动碎基地", cost: 2, overdriveCost: 0, techTier: "奇谋", prereq: "无建筑与电力前置",
          power: "", hp: null, atk: null, arm: null, mov: null, rng: 99,
          keywords: ["+2阶剂量超频", "额外攻击1次"],
          effect: "令 1 个己方单位承受 2 点真实自损（最低留 1 HP），直接叠加 2 阶【剂量超频】（常驻 +2 ATK / +1 MOV，本回合额外再 +1 ATK），并立即额外获得 1 次主动攻击机会！",
          changeBadge: "狂暴升级", liveComparison: "接入三阶剂量系统——搏命双拳拆家最强爆发卡，但若没能杀敌回合末将吃高额反噬！",
          art: "./assets/Spells/WhiteEagle/doseFour_portrait.png?v=3.8"
        },
        {
          id: "BH_15_fleetCarpet", slot: "#15", inDefaultDeck: true, kind: "spell", subRole: "终极奇谋", rarity: "epic", count: 1, maxCount: 2,
          name: "【终极】舰队地毯式凝固轰炸", subtitle: "9 格走廊白磷洗地 · 超限全屏引爆", cost: 9, overdriveCost: 12, techTier: "奇谋", prereq: "无建筑与电力前置",
          power: "", hp: null, atk: null, arm: null, mov: null, rng: 99,
          keywords: ["3×3走廊5真伤", "全场白磷轰炸"],
          effect: "对 3×3 战术走廊（9格）内所有敌军与建筑造成 5 点无视护甲伤害并全部挂上 2 阶【白磷烈焰】。",
          overdriveDesc: "【超限 12 费】：轰炸覆盖全场所有敌方单位与建筑，原本已处于燃烧的目标立即额外承受 3 点余烬爆燃伤！",
          changeBadge: "保留王牌", liveComparison: "直接挂满二阶白磷烈焰。",
          art: "./assets/Spells/WhiteEagle/fleetCarpet_portrait.png?v=3.8"
        },
        // 进阶拓展
        {
          id: "BH_EX1_evelynAwakened", slot: "#EX1", inDefaultDeck: false, kind: "awakening", subRole: "指挥官觉醒(拓展)", rarity: "legendary", count: 0, maxCount: 1,
          name: "★ 伊芙琳 · 焦土天罚指令", subtitle: "进阶自定义构筑解锁", cost: 6, overdriveCost: 9, techTier: "奇谋", prereq: "无前置 · 作用于指挥部 · 传说唯一",
          power: "", hp: null, atk: 4, arm: null, mov: null, rng: 3,
          keywords: ["白磷自卫炮", "免自损贴片"],
          effect: "【驻岛指挥部】+6 耐久上限，解锁白磷引导炮（ATK 4 / RNG 3，直挂白磷烈焰），永久升级双总部指令（一技能免自损免反噬）且免 T2 前置。",
          overdriveDesc: "【超限 9 费】：立即在任意友军或燃烧目标旁免费空投 2 支【天际喷火强袭班】！",
          changeBadge: "进阶拓展", liveComparison: "觉醒后解除剂量贴片自损副作用。",
          art: "./assets/Spells/WhiteEagle/evelynAwakened_portrait.png"
        },
        {
          id: "BH_EX2_cinderBreacher", slot: "#EX2", inDefaultDeck: false, kind: "unit", subRole: "T1 敢死兵(拓展)", rarity: "rare", count: 0, maxCount: 2,
          name: "“死灰”过载爆破手", subtitle: "天生 2 阶剂量冲锋 · 可主动自爆 6 真伤", cost: 2, overdriveCost: 0, techTier: "T1", prereq: "需【强袭伞降营】",
          power: "", hp: 5, atk: 5, arm: 0, mov: 4, rng: 1,
          keywords: ["天生2阶剂量", "主动白磷自爆"],
          effect: "进场即带 2 阶【剂量超频】的高攻脆皮狂徒：主动攻击燃烧目标后可选择引爆背负白磷罐同归于尽，对周围 1 环造成 6 点真伤！",
          changeBadge: "进阶拓展", liveComparison: "新增拓展构筑卡，极致快攻莽夫流组件。",
          art: "./assets/CustomArt/WhiteEagle/bh_ex2_cinder_breacher.png"
        },
        {
          id: "BH_EX3_flareDrop", slot: "#EX3", inDefaultDeck: false, kind: "spell", subRole: "舰队奇谋(拓展)", rarity: "epic", count: 0, maxCount: 2,
          name: "白磷照明信标弹", subtitle: "全图盲投火标 · 下一秒全军空降骑脸", cost: 3, overdriveCost: 0, techTier: "奇谋", prereq: "无视距离全图释放",
          power: "", hp: null, atk: null, arm: null, mov: null, rng: 99,
          keywords: ["全图反隐挂火", "空降导引"],
          effect: "无视视野指定全图任意 1 格及相邻敌军降下照明火雨（1 伤 + 持续引燃 + 破除迷彩），瞬间为己方【空降奇袭】部队打开敌后空投坐标！",
          changeBadge: "进阶拓展", liveComparison: "新增拓展构筑卡，支持全图空投偷家流。",
          art: "./assets/CustomArt/WhiteEagle/bh_ex3_flare_drop.png"
        },
        {
          id: "BH_EX4_mustangRecon", slot: "#EX4", inDefaultDeck: false, kind: "unit", subRole: "T1 空投引导车(拓展)", rarity: "common", count: 0, maxCount: 3,
          name: "“野马”空投引导侦察车", subtitle: "2 费落地即动空降导引快车", cost: 2, overdriveCost: 0, techTier: "T1", prereq: "需【海空地勤坪】或【强袭伞降营】",
          power: "", hp: 6, atk: 3, arm: 0, mov: 4, rng: 2,
          keywords: ["迅捷出击(1格)", "持续引燃"],
          effect: "披挂粗陶白防弹甲与降落伞吊耳的轻型空投引导车：部署当回合即可移动 1 格，命中施加 1 阶【持续引燃】，快速深入侧翼为伞兵打开空降信标圈。",
          changeBadge: "新卡扩充", liveComparison: "提供 2 费远程挂火与空降跳板选择，缓解起手纯近战压力。",
          art: "./assets/CustomArt/WhiteEagle/bh_ex4_mustang_recon.png"
        },
        {
          id: "BH_EX5_salamanderFlame", slot: "#EX5", inDefaultDeck: false, kind: "unit", subRole: "T1 喷火装甲(拓展)", rarity: "rare", count: 0, maxCount: 2,
          name: "“火蜥蜴”双联喷火突击车", subtitle: "近战烈焰顺劈 · 一次烧穿三格阵线", cost: 4, overdriveCost: 0, techTier: "T1", prereq: "需【海空地勤坪】",
          power: "", hp: 10, atk: 5, arm: 1, mov: 3, rng: 1,
          keywords: ["白磷升阶", "烈焰顺劈"],
          effect: "4 费 1 甲粗陶白重型突击喷火履带车：主动近战喷射直接施加 2 阶【白磷烈焰】，并向目标左右相邻敌军顺劈漫延 2 点火焰伤与持续引燃！",
          changeBadge: "新卡扩充", liveComparison: "专破密集步坦抱团阵线的近战重火器。",
          art: "./assets/CustomArt/WhiteEagle/bh_ex5_salamander_flame.png"
        },
        {
          id: "BH_EX6_purifierMech", slot: "#EX6", inDefaultDeck: false, kind: "unit", subRole: "T2 炼狱机兵(拓展)", rarity: "epic", count: 0, maxCount: 2,
          name: "“净罪者”白磷重装机兵", subtitle: "6 费 2 甲贴身自动烤火步行机", cost: 6, overdriveCost: 0, techTier: "T2", prereq: "需【海空地勤坪】+【野战军械引导库(T2)】",
          power: "", hp: 13, atk: 6, arm: 2, mov: 2, rng: 1,
          keywords: ["白磷升阶", "余烬引爆", "高温辐射光环"],
          effect: "严格在 6 费解锁 2 甲的熔炉式重型白磷机兵：回合结束自动对周围 1 环所有敌军造成 1 点热辐射真伤并施加【持续引燃】！",
          changeBadge: "新卡扩充", liveComparison: "白鹫中后期站场肉搏与范围持续叠火核心。",
          art: "./assets/CustomArt/WhiteEagle/bh_ex6_purifier_mech.png"
        },
        {
          id: "BH_EX7_samBuggy", slot: "#EX7", inDefaultDeck: false, kind: "unit", subRole: "T1 防空导弹车(拓展)", rarity: "rare", count: 0, maxCount: 2,
          name: "“海东青”机动防空导弹车", subtitle: "3 费机动防空与对载具猎手", cost: 3, overdriveCost: 0, techTier: "T1", prereq: "需【海空地勤坪】",
          power: "", hp: 7, atk: 4, arm: 0, mov: 3, rng: 2,
          keywords: ["反装甲+2", "余烬引爆"],
          effect: "搭载四联装热寻的导弹箱与海空引导雷达的轮式猎车：攻击载具/空骑额外 +2 伤害，且对燃烧目标触发【余烬引爆】（再 +2 伤，一发 8 伤专打敌方重坦与空骑！）。",
          changeBadge: "新卡扩充", liveComparison: "补齐白鹫针对重甲载具与空骑内战的高攻射手。",
          art: "./assets/CustomArt/WhiteEagle/bh_ex7_osprey_sam.png"
        },
        {
          id: "BH_EX8_combatSedative", slot: "#EX8", inDefaultDeck: false, kind: "spell", subRole: "医疗奇谋(拓展)", rarity: "common", count: 0, maxCount: 3,
          name: "肾上腺素极限镇静剂", subtitle: "1 费全军免除剂量反噬 + 狂战士回血过牌", cost: 1, overdriveCost: 0, techTier: "奇谋", prereq: "无建筑与电力前置",
          power: "", hp: null, atk: null, arm: null, mov: null, rng: 0,
          keywords: ["群体免反噬", "回血抽牌"],
          effect: "本回合全场所有己方单位免除【剂量超频】过载反噬伤害，为所有带剂量刻度的友军恢复 2 HP，并抽 1 张牌！",
          changeBadge: "新卡扩充", liveComparison: "彻底激活三阶剂量狂战士流派的安全阀神卡。",
          art: "./assets/CustomArt/WhiteEagle/bh_ex8_combat_sedative.png"
        }
      ],
      deckPresets: [
        {
          id: "bh_std", name: "① 标准海空爆燃特遣队 (默认30张)", desc: "喷火兵+白磷坦双层叠火，地狱犬殉爆开视野引导伞兵与渡鸦空骑突袭",
          counts: { BH_01_powerPlant:3, BH_02_mine:3, BH_03_mimicTower:2, BH_04_skylineFlame:3, BH_05_beaconParas:2, BH_06_hellhoundBuggy:3, BH_07_firelineTank:2, BH_08_veronicaByrne:1, BH_09_ravenTiltrotor:2, BH_10_scorchedBreaker:1, BH_11_oliviaSterling:1, BH_12_supplyPod:2, BH_13_fireCorridor:2, BH_14_doseFour:2, BH_15_fleetCarpet:1 }
        },
        {
          id: "bh_berzerk_dose", name: "② 三阶剂量狂战士搏命流", desc: "死灰爆破手+四号贴片+维罗妮卡极限叠满三阶剂量双动砍爆防线，镇静剂兜底免反噬",
          counts: { BH_01_powerPlant:3, BH_02_mine:3, BH_04_skylineFlame:3, BH_EX2_cinderBreacher:2, BH_05_beaconParas:2, BH_06_hellhoundBuggy:3, BH_08_veronicaByrne:1, BH_10_scorchedBreaker:2, BH_EX1_evelynAwakened:1, BH_12_supplyPod:2, BH_13_fireCorridor:2, BH_14_doseFour:2, BH_EX8_combatSedative:2, BH_EX7_samBuggy:2 }
        },
        {
          id: "bh_airdrop_inferno", name: "③ 全空降白磷焦土炼狱流", desc: "野马引导车+照明信标弹全图挂火，渡鸦越脊配合净罪者与奥莉维亚将敌阵化为白磷火海",
          counts: { BH_01_powerPlant:3, BH_02_mine:3, BH_EX4_mustangRecon:3, BH_05_beaconParas:2, BH_EX5_salamanderFlame:2, BH_07_firelineTank:2, BH_09_ravenTiltrotor:2, BH_EX6_purifierMech:2, BH_10_scorchedBreaker:1, BH_11_oliviaSterling:1, BH_13_fireCorridor:2, BH_EX3_flareDrop:2, BH_12_supplyPod:2, BH_EX8_combatSedative:2, BH_15_fleetCarpet:1 }
        }
      ]
    }
  ]
};
