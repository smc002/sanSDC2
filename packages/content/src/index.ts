import type { BookConfig, CityConfig, GeneralConfig, ItemConfig, PriceCurveConfig } from "@sdc/shared";

export const PRICE_CURVE: PriceCurveConfig = {
  loadoutBookCosts: [100, 250, 600],
  blackMarketBasePrice: 80,
  blackMarketGrowth: 1.7,
};

export const BOOKS: BookConfig[] = [
  { id: "book_tiger", name: "虎贲兵书", description: "上阵猛将攻击力小幅提升，适合主动开战阵容。", entryCostBracket: 1, powerBonus: 28 },
  { id: "book_plume", name: "羽扇兵书", description: "提升谋士战法强度，偏向持续收益与残局处理。", entryCostBracket: 1, powerBonus: 24 },
  { id: "book_granary", name: "屯田兵书", description: "提高搜索与补给转化效率，适合发育与撤离。", entryCostBracket: 2, powerBonus: 32 },
  { id: "book_banner", name: "疑兵兵书", description: "强化虚张声势的外显战力，利于牵制与诈术。", entryCostBracket: 2, powerBonus: 36 },
  { id: "book_vanguard", name: "先登兵书", description: "提升先手和追击质量，适合蹲守节奏。", entryCostBracket: 3, powerBonus: 48 },
  { id: "book_ritual", name: "祭酒兵书", description: "增强全队稳定性，适合多轮遭遇与持久战。", entryCostBracket: 3, powerBonus: 52 }
];

export const GENERALS: GeneralConfig[] = [
  { id: "cao_cao", name: "曹操", faction: "wei", role: "strategist", attack: 78, speed: 72, tactic: 90, skill: "统御魏将时为全队提供稳定增幅，残局能力突出。" },
  { id: "xiahou_dun", name: "夏侯惇", faction: "wei", role: "mighty", attack: 92, speed: 66, tactic: 58, skill: "受到集火时反打前排，越战越稳。" },
  { id: "zhen_ji", name: "甄姬", faction: "wei", role: "support", attack: 45, speed: 84, tactic: 86, skill: "持续提供恢复与净化，适合消耗战。" },
  { id: "liu_bei", name: "刘备", faction: "shu", role: "support", attack: 52, speed: 70, tactic: 82, skill: "为蜀阵营友军提供续航与韧性加成。" },
  { id: "guan_yu", name: "关羽", faction: "shu", role: "mighty", attack: 96, speed: 69, tactic: 65, skill: "蓄势后爆发斩击，对前排造成高额压制。" },
  { id: "zhuge_liang", name: "诸葛亮", faction: "shu", role: "strategist", attack: 60, speed: 82, tactic: 94, skill: "提供强力控场与战法输出，擅长逆转局势。" },
  { id: "sun_quan", name: "孙权", faction: "wu", role: "support", attack: 57, speed: 76, tactic: 79, skill: "协调吴国阵容，强化后排与机动性。" },
  { id: "zhou_yu", name: "周瑜", faction: "wu", role: "strategist", attack: 63, speed: 87, tactic: 93, skill: "高频战法压制敌方后排，适合快节奏交战。" },
  { id: "gan_ning", name: "甘宁", faction: "wu", role: "mighty", attack: 88, speed: 88, tactic: 49, skill: "拥有极高突袭速度，擅长抢先制造减员。" },
  { id: "lu_bu", name: "吕布", faction: "qun", role: "mighty", attack: 99, speed: 73, tactic: 43, skill: "单体爆发极高，但队伍协同性较差。" },
  { id: "diao_chan", name: "貂蝉", faction: "qun", role: "support", attack: 40, speed: 91, tactic: 88, skill: "擅长扰乱敌军节奏，提升己方容错。" },
  { id: "jia_xu", name: "贾诩", faction: "qun", role: "strategist", attack: 55, speed: 77, tactic: 91, skill: "偏向持久削弱和残局收割，适合博弈。" }
];

export const ITEMS: ItemConfig[] = [
  { id: "grain", name: "军粮", category: "normal_good", value: 45 },
  { id: "cloth", name: "布匹", category: "normal_good", value: 20 },
  { id: "jade", name: "和田玉", category: "normal_good", value: 90 },
  { id: "healing_potion", name: "血瓶", category: "consumable", value: 30, effectText: "非战斗状态恢复全局生命值。" },
  { id: "decoy_banner", name: "虚张声势", category: "consumable", value: 40, effectText: "短时间内提高外显战力。" },
  { id: "scout", name: "侦察兵", category: "consumable", value: 50, effectText: "识破敌方虚张声势并显示真实阵容。" },
  { id: "haste_potion", name: "加速药水", category: "consumable", value: 55, effectText: "临时缩短移动和搜索读条。" }
];

export const CITIES: CityConfig[] = [
  { id: "luoyang", name: "洛阳", x: 280, y: 120, danger: 2, neighbors: ["chang_an", "xu_chang", "chenliu"], resourcePool: 8 },
  { id: "chang_an", name: "长安", x: 120, y: 100, danger: 3, neighbors: ["luoyang", "hanzhong"], resourcePool: 9 },
  { id: "xu_chang", name: "许昌", x: 380, y: 180, danger: 2, neighbors: ["luoyang", "ye", "shouchun"], resourcePool: 8, isBlackMarket: true },
  { id: "chenliu", name: "陈留", x: 330, y: 250, danger: 1, neighbors: ["luoyang", "shouchun", "xinye"], resourcePool: 7 },
  { id: "ye", name: "邺城", x: 470, y: 110, danger: 2, neighbors: ["xu_chang", "beihai"], resourcePool: 7 },
  { id: "beihai", name: "北海", x: 580, y: 95, danger: 3, neighbors: ["ye", "jianye"], resourcePool: 9, isExtractionPoint: true },
  { id: "shouchun", name: "寿春", x: 470, y: 260, danger: 2, neighbors: ["xu_chang", "chenliu", "jianye"], resourcePool: 8 },
  { id: "xinye", name: "新野", x: 280, y: 355, danger: 1, neighbors: ["chenliu", "xiangyang", "jiangling"], resourcePool: 6 },
  { id: "hanzhong", name: "汉中", x: 150, y: 260, danger: 3, neighbors: ["chang_an", "chengdu", "xiangyang"], resourcePool: 10 },
  { id: "xiangyang", name: "襄阳", x: 320, y: 440, danger: 2, neighbors: ["xinye", "hanzhong", "jiangling"], resourcePool: 8 },
  { id: "jianye", name: "建业", x: 620, y: 310, danger: 2, neighbors: ["shouchun", "beihai", "jiangling"], resourcePool: 8 },
  { id: "jiangling", name: "江陵", x: 420, y: 520, danger: 1, neighbors: ["xinye", "xiangyang", "chengdu", "jianye"], resourcePool: 7, isExtractionPoint: true },
  { id: "chengdu", name: "成都", x: 170, y: 520, danger: 3, neighbors: ["hanzhong", "jiangling"], resourcePool: 10 }
];

export const DEMO_START_CITY_ID = "luoyang";
