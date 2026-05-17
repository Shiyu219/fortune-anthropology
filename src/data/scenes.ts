export type SceneEffectType =
  | 'coin-drop'
  | 'gold-glow'
  | 'paw-glow'
  | 'incense-smoke'
  | 'lion-glow'
  | 'lamp-flame';

export interface SceneHotspot {
  x: number;
  y: number;
}

export interface Scene {
  id: string;
  title: string;
  image: string;
  hotspot: SceneHotspot;
  explanation: string;

  // 本地兜底文案；API 失败时使用
  promptText: string;
  actionLabel: string;
  wishPlaceholder: string;
  successText: string;

  // 给 AI 生成互动文案的提示词种子
  aiPromptSeed: string;

  effectType: SceneEffectType;
}

export const scenes: Scene[] = [
  {
    id: 'wall-street-bull',
    title: '牛转金市开',
    image: '/images/scene-gold.png',
    hotspot: { x: 52, y: 38 },
    promptText: '摸摸铜牛，借一点牛市的冲劲。',
    actionLabel: '点击摸摸铜牛',
    wishPlaceholder: '写下你想抓住的财富机会',
    successText: '铜牛泛起金光，愿你顺势而上。',
    aiPromptSeed:
      '这是华尔街铜牛场景。请围绕“摸牛角、摸牛鼻、摸牛屁股、牛市好运、金融市场、财富图腾”生成一句短引导语、一个互动按钮文案、一个心愿输入提示和一句提交后的反馈。语气要吉利、轻松、有互动感，不要承诺一定发财。',
    effectType: 'gold-glow',
    explanation: `游客总会排队与这头巨大的“华尔街铜牛”合影，很多人还会特地摸一摸牛角、牛鼻，甚至牛屁股，希望为自己沾一点财运与“牛市”好运。这座雕塑最初是为了鼓舞经历股灾后的纽约金融市场。公牛在西方金融文化中，本就是“上涨市场”的象征，因此铜牛逐渐成为华尔街最具代表性的财富图腾之一。`,
  },
  {
    id: 'caishen-temple',
    title: '灯市迎财神',
    image: '/images/scene-koi.png',
    hotspot: { x: 68, y: 55 },
    promptText: '停下三秒，把心愿告诉财神。',
    actionLabel: '点击点燃求财香',
    wishPlaceholder: '写下你的求财心愿',
    successText: '香火升起，愿望已经送达。',
    aiPromptSeed:
      '这是财神上香场景。请围绕“财神殿、香火、五路财神、四方来财、迎财神、求财心愿”生成一句短引导语、一个互动按钮文案、一个心愿输入提示和一句提交后的反馈。语气要有民俗仪式感、吉利、温和，不要玄乎恐吓。',
    effectType: 'incense-smoke',
    explanation: `香火不断的财神殿，寄托着人们对于丰盛、稳定与好日子的期待。
中国民间关于“财神”的信仰十分丰富，其中最广为流传的是“五路财神”传统。“五路”原本对应东、西、南、北、中五个方位，寓意四方来财、五路进宝。
明清以来，迎财神逐渐成为春节期间的重要习俗。大年初五“迎财神日”，许多人会开财门、点灯、燃香、放鞭炮，希望把财富与好运迎进家门。`,
  },
  {
    id: 'lakshmi-lamp',
    title: '灯火迎福至',
    image: '/images/scene-lantern.png',
    hotspot: { x: 45, y: 28 },
    promptText: '点亮一盏灯，迎接丰盛降临。',
    actionLabel: '点击点亮财富之灯',
    wishPlaceholder: '写下你想迎来的丰盛',
    successText: '灯火亮起，丰盛正在靠近。',
    aiPromptSeed:
      '这是印度财富女神 Lakshmi 点灯场景。请围绕“点灯、排灯节、光明、丰饶、幸运、家庭兴旺、财富女神”生成一句短引导语、一个互动按钮文案、一个心愿输入提示和一句提交后的反馈。语气要温暖、神圣、明亮，不要夸张。',
    effectType: 'lamp-flame',
    explanation: `在印度，许多人会在财富女神Lakshmi像前点燃油灯祈福。尤其在排灯节期间，家家户户都会摆放一盏盏小灯，灯火不仅象征光明与希望，也意味着将贫困、厄运与混乱阻挡在家门之外。人们期待明亮的灯火指引拉克希米降临，为家庭带来财富、幸运与丰饶。
拉克希米是印度教中最重要的女神之一，掌管财富、美丽、丰收与幸福。她常被描绘为站立或端坐于莲花之上，手中洒落金币，象征财富如流水般不断涌现。在印度传统观念中，财富不仅意味着金钱，也代表家庭兴旺、粮食丰收与生活圆满。`,
  },
  {
    id: 'hsbc-lion',
    title: '香港汇丰铜狮',
    image: '/images/scene-bamboo.png',
    hotspot: { x: 35, y: 42 },
    promptText: '摸摸狮爪，把稳稳的财气带走。',
    actionLabel: '点击摸摸狮爪',
    wishPlaceholder: '写下你想守住的财富',
    successText: '狮爪泛起金光，稳稳守财。',
    aiPromptSeed:
      '这是香港汇丰铜狮场景。请围绕“摸狮爪、金融稳健、守财、生意顺利、Stephen 与 Stitt、城市财富符号”生成一句短引导语、一个互动按钮文案、一个心愿输入提示和一句提交后的反馈。语气要稳重、吉利、带一点香港城市感。',
    effectType: 'lion-glow',
    explanation: `香港中环汇丰总行大厦前，矗立着两座著名的青铜狮子。很多人路过时，都会下意识摸一摸铜狮的爪子。有人求财运，有人求生意顺利，时间久了，狮爪被摸得锃光瓦亮。
两头狮子分别名为“Stephen”与“Stitt”，名字来源于20世纪初汇丰银行上海与香港分行的两位经理。自1935年安放以来，它们不仅守护着银行总部，也逐渐成为香港最具代表性的城市符号之一，象征着金融稳健与历史传承。`,
  },
  {
    id: 'trevi-fountain',
    title: '特雷维喷泉',
    image: '/images/scene-tea.png',
    hotspot: { x: 58, y: 62 },
    promptText: '背过身，把愿望交给水声。',
    actionLabel: '点击投下一枚许愿币',
    wishPlaceholder: '把你的财富心愿写进泉水里',
    successText: '硬币落入泉心，愿望已经被水波带走。',
    aiPromptSeed:
      '这是罗马特雷维喷泉投币场景。请围绕“背对喷泉、从肩后投币、泉水、硬币、神灵回应、愿望进入水中”生成一句短引导语、一个互动按钮文案、一个心愿输入提示和一句提交后的反馈。语气要浪漫、轻盈、有许愿感。',
    effectType: 'coin-drop',
    explanation: `在Trevi Fountain前，几乎每位游客都会停下脚步，背对喷泉，将一枚硬币从肩后抛入水中。特雷维喷泉建成于18世纪，是罗马最大的巴洛克喷泉。喷泉中央的海神雕像驾驭海浪与神兽，象征人类对于海洋与命运的掌控。而向水中投币的传统，则可以追溯到更古老的欧洲民俗。古罗马人相信，泉水与河流中居住着神灵，向水中投入金属或硬币，能够获得庇护与回应。`,
  },
  {
    id: 'maneki-neko',
    title: '猫爪举，千客来',
    image: '/images/scene-plum.png',
    hotspot: { x: 72, y: 35 },
    promptText: '摸摸招财猫的手，让好运朝你招来。',
    actionLabel: '点击猫爪招财',
    wishPlaceholder: '写下你希望招来的好运',
    successText: '猫爪亮了起来，财气正在靠近。',
    aiPromptSeed:
      '这是日本招财猫场景。请围绕“摸猫爪、招客、招财、Maneki-neko、商铺、神社、人缘、生意兴隆”生成一句短引导语、一个互动按钮文案、一个心愿输入提示和一句提交后的反馈。语气要可爱、轻快、招福，不要幼稚。',
    effectType: 'paw-glow',
    explanation: `在日本的商铺、餐馆与神社门口，经常能看到举着一只手的招财猫。很多人路过时，会轻轻摸一摸招财猫抬起的手，希望为自己沾一点好运与财气。
招财猫（Maneki-neko）大约兴起于江户时代，被认为是日本最具代表性的招福符号之一。“Maneki”在日语中有“招揽、邀请”之意，因此招财猫不仅象征财富，也象征客人、人缘与生意兴隆。传统上，左手举起代表“招客”，右手举起则寓意“招财”，有些大型招财猫甚至会双手高举，希望福气与财运一同到来。`,
  },
];
