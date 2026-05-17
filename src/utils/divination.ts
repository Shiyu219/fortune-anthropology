/** 六爻：true 为阳爻，false 为阴爻，自下而上 */
export type YaoLine = boolean;

export interface DivinationResult {
  guaName: string;
  lines: YaoLine[];
  qianWen: string;
  caishenAdvice: string;
  actionAdvice: string;
}

const GUA_NAMES = [
  '乾为天',
  '坤为地',
  '水雷屯',
  '山水蒙',
  '水天需',
  '天水讼',
  '地水师',
  '水地比',
  '风天小畜',
  '天泽履',
  '地天泰',
  '天地否',
  '天火同人',
  '火天大有',
  '地山谦',
  '雷地豫',
  '泽雷随',
  '山风蛊',
  '地泽临',
  '风地观',
  '火雷噬嗑',
  '山火贲',
  '山地剥',
  '地雷复',
  '天雷无妄',
  '山天大畜',
  '山雷颐',
  '泽风大过',
  '坎为水',
  '离为火',
  '泽山咸',
  '雷风恒',
  '天山遁',
  '雷天大壮',
  '火地晋',
  '地火明夷',
  '风火家人',
  '火泽睽',
  '水山蹇',
  '雷水解',
  '山泽损',
  '风雷益',
  '泽天夬',
  '天风姤',
  '泽地萃',
  '地风升',
  '泽水困',
  '水风井',
  '泽火革',
  '火风鼎',
  '震为雷',
  '艮为山',
  '风山渐',
  '雷泽归妹',
  '雷火丰',
  '火山旅',
  '巽为风',
  '兑为泽',
  '风水涣',
  '水泽节',
  '风泽中孚',
  '雷山小过',
  '水火既济',
  '火水未济',
] as const;

const QIAN_WEN = [
  '云开见日，财源渐显；守正而行，自有回响。',
  '如春苗破土，宜勤不宜躁，小步积累终见丰盈。',
  '贵人暗助，开口有应；以诚待人，财路自宽。',
  '旧局可新，换个角度便能看见被忽略的机会。',
  '稳中求进，今日适合把计划落成一件具体行动。',
  '心宽则路宽，放下杂念，专注一事最易得财。',
  '厚积薄发之时，不必与他人比较，按自己的节奏走。',
  '和气生财，一句温和的沟通，胜过十次急躁的催促。',
  '柳暗花明在转角，保持好奇与开放，机缘常在不期而遇处。',
  '日进有功，今日宜记账、整理、复盘，让钱流清晰可见。',
] as const;

const CAISHEN_ADVICE = [
  '财神笑言：先把身边一件小事做好，财气最爱跟着踏实的人走。',
  '财神笑言：今日少攀比、多感恩，知足之心能招来更多善缘。',
  '财神笑言：舍得为知识与健康花一点钱，这是最值得的长期投资。',
  '财神笑言：说话留余地、做事留后路，宽以待人，财路自宽。',
  '财神笑言：清晨或午后晒晒太阳，补一补阳气，人也精神，财也灵动。',
  '财神笑言：把愿望写下来，贴在看得见的地方，心念笃定，行动跟上。',
  '财神笑言：遇到好价格不必急于全进，分批布局，心里更安稳。',
  '财神笑言：帮他人解决一个小问题，福报常在不经意间回流。',
] as const;

const ACTION_ADVICE = [
  '今日行动：整理钱包或电子账单，记下一笔收入或节省。',
  '今日行动：给一位欣赏的人发一句真诚的感谢或问候。',
  '今日行动：完成一件拖延已久的小事，清空心理负债。',
  '今日行动：为自己泡一杯茶或走十分钟，理清最优先的一件事。',
  '今日行动：把一个大目标拆成三步，今天只完成第一步。',
  '今日行动：捐出或分享一件闲置物品，让流动带来新气象。',
  '今日行动：学习十分钟理财或行业知识，为明天多备一个选项。',
  '今日行动：在常用空间添一点绿植或暖光，改善聚财气场。',
] as const;

function seedFromDate(date: Date): number {
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const h = date.getHours();
  const min = date.getMinutes();
  const s = date.getSeconds();
  const ms = date.getMilliseconds();
  return (
    y * 10000000000 +
    m * 100000000 +
    d * 1000000 +
    h * 10000 +
    min * 100 +
    s +
    ms
  );
}

function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(rng: () => number, list: readonly T[]): T {
  return list[Math.floor(rng() * list.length)]!;
}

/** 根据当前时间从场景列表中抽取一个场景 */
export function pickSceneByTime<T extends { id: string }>(
  date: Date,
  sceneList: readonly T[],
): T {
  if (sceneList.length === 0) {
    throw new Error('场景列表不能为空');
  }
  const rng = mulberry32(seedFromDate(date));
  const index = Math.floor(rng() * sceneList.length);
  return sceneList[index]!;
}

/** 生成签文与六爻，文案正向温和 */
export function generateDivination(date: Date): DivinationResult {
  const rng = mulberry32(seedFromDate(date) ^ 0x9e3779b9);

  const lines: YaoLine[] = Array.from({ length: 6 }, () => rng() > 0.5);

  const lineSum = lines.reduce((acc, yang, i) => acc + (yang ? 1 << i : 0), 0);
  const guaIndex = lineSum % GUA_NAMES.length;

  return {
    guaName: GUA_NAMES[guaIndex]!,
    lines,
    qianWen: pick(rng, QIAN_WEN),
    caishenAdvice: pick(rng, CAISHEN_ADVICE),
    actionAdvice: pick(rng, ACTION_ADVICE),
  };
}
