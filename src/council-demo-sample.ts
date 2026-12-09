import type {
  CouncilDiscussionMode,
  CouncilMessage,
  CouncilParticipant,
  CouncilRoute,
  CouncilSessionDetail,
} from "./ai-council-model";

export const COUNCIL_GUIDE_STEPS = [
  { step: 1, shortLabel: "摆好圆桌席位", title: "选席位与参与方式", detail: "点选两席可换序，切换「圆桌共聊」可在轮次之间加入讨论。" },
  { step: 2, shortLabel: "写题并附素材", title: "写下议题", detail: "可加入公开网页或文本。配置相应服务后，还能识图和联网检索。" },
  { step: 3, shortLabel: "速览与分享", title: "看清分歧，再决定信谁", detail: "点击圆桌上的分歧或共识焦点，展开速览、读正文或直接 @ 席位追问。" },
];

export const COUNCIL_MODE_GUIDE: ReadonlyArray<{ id: CouncilDiscussionMode; label: string; summary: string }> = [
  { id: "debate", label: "辩论", summary: "拉几个立场完全不同的人当面互拆，把真正分歧摊开。" },
  { id: "decision", label: "决策", summary: "帮你算清楚选项、代价和退路，直接给拍板条件。" },
  { id: "redteam", label: "红队找茬", summary: "专门往你的想法或方案上泼冷水，提前把坑找出来。" },
  { id: "brainstorm", label: "创意碰撞", summary: "不同脑回路接力出主意，撞出一个人想不到的新解法。" },
];

export type CouncilQuickStarter = {
  id: string;
  mode: CouncilDiscussionMode;
  modeLabel: string;
  shortTitle: string;
  topic: string;
  context: string;
  presetIds: string[];
  rounds: number;
};

const anxietyTopic = "中国人为什么不上班就会焦虑？";
const anxietyContext = "平时累得天天想辞职躺平，真到了不用打卡的早晨，心里反而空落落发慌，总觉得自己在浪费时间、马上要被社会甩下。这种焦虑到底哪来的？";

export const COUNCIL_QUICK_STARTERS: ReadonlyArray<CouncilQuickStarter> = [
  {
    id: "starter-debate",
    mode: "debate",
    modeLabel: "辩论",
    shortTitle: anxietyTopic,
    topic: anxietyTopic,
    context: anxietyContext,
    presetIds: ["socrates", "zhuangzi", "elon-musk", "feng-ge"],
    rounds: 2,
  },
  {
    id: "starter-betrothal",
    mode: "debate",
    modeLabel: "辩论",
    shortTitle: "普通人结婚该不该要彩礼？这笔账怎么算？",
    topic: "普通人结婚到底该不该要彩礼？这笔账怎么算才不亏？",
    context: "两边都是普通打工家庭，攒几年刚凑够首付，一到谈婚论嫁就卡在十来万彩礼上：女方家里觉得这是给女儿的底气和保障，男方觉得掏空六个钱包再拿一笔出来压力太大。这笔钱到底算心意还是算门道，怎么谈才不至于伤了感情又让自己吃亏？",
    presetIds: ["tong-jincheng", "feng-ge", "donald-trump", "first-principles"],
    rounds: 2,
  },
  {
    id: "starter-relationship",
    mode: "redteam",
    modeLabel: "红队找茬",
    shortTitle: "暧昧期光画饼不给名分，怎么一眼识人？",
    topic: "暧昧期对方嘴上很甜、情绪价值拉满，就是绝口不提确定关系，怎么一眼看穿是真心慢热还是在养鱼画饼？",
    context: "平时聊天秒回、见面也很热情，一聊到未来和公开关系就打太极。帮我拆一拆该怎么试探底牌、什么时候该及时止损。",
    presetIds: ["tong-jincheng", "feng-ge", "jensen-huang", "zhuangzi"],
    rounds: 2,
  },
  {
    id: "starter-agi",
    mode: "debate",
    modeLabel: "辩论",
    shortTitle: "AGI 到底会不会来，还是硅谷最大的造神故事？",
    topic: "AGI 时刻到底会不会来，还是科技圈包装出来的最大造神故事？",
    context: "别背新闻稿，各位先说清楚你眼里怎样才算 AGI，再拿真实落地情况互拆，谁最可能在吹牛？",
    presetIds: ["elon-musk", "donald-trump", "andrej-karpathy", "ilya-sutskever"],
    rounds: 2,
  },
  {
    id: "starter-decision",
    mode: "decision",
    modeLabel: "决策",
    shortTitle: "存了点钱，该留大厂苟着还是拉小团队单干？",
    topic: "工作几年存了点积蓄，继续留在大厂拿稳定工资，还是出来拉个小团队搏一把？",
    context: "在大厂稳定但一眼望到头，手头存款够撑一年半生活费。请各位直接帮我算账、定试水门槛和止损线。",
    presetIds: ["jensen-huang", "elon-musk", "donald-trump", "feng-ge"],
    rounds: 2,
  },
];

const moderator: CouncilRoute = {
  id: "demo",
  label: "演示主持",
  provider_id: "demo",
  provider_label: "内置样片",
  model: "演示主持",
  source_kind: "demo",
};

const socrates = { id: "seat-socrates", preset_id: "socrates", name: "苏格拉底", lens: "追问前提", group: "philosophy" } as const;
const zhuangzi = { id: "seat-zhuangzi", preset_id: "zhuangzi", name: "庄子", lens: "看透内耗", group: "philosophy" } as const;
const musk = { id: "seat-musk", preset_id: "elon-musk", name: "马斯克", lens: "目标与反馈", group: "tech" } as const;
const fengge = { id: "seat-feng-ge", preset_id: "feng-ge", name: "峰哥", lens: "现实账本", group: "reality" } as const;
const seats = [socrates, zhuangzi, musk, fengge];

const participants: CouncilParticipant[] = seats.map(({ id, preset_id, name, lens, group }) => ({
  id, preset_id, name, lens, group,
  prompt: "",
  route_id: "demo",
  provider_id: "demo",
  provider_label: "内置样片",
  model: "演示发言",
}));

const messages: CouncilMessage[] = [
  {
    seat: socrates,
    replyTo: fengge,
    thesis: "上班替你安排好了每天该干嘛，突然没人打分了，才发现自己不会给自己出题。",
    paragraphs: [
      "@峰哥，我知道你肯定要先提房租和存款，我先问一句：假如今天房租全交清了，手里也有点闲钱，你在家闲到第三周，晚上刷着手机会不会照样觉得这一天白活了？",
      "如果照样心虚，那就别全怪缺钱。公司每天给你派活、打卡、发绩效，替你省掉了“今天值不值”这道最难的题。一旦没人管你，你突然得自己回答“我这辈子图啥”，这才是很多人不敢停下来的原因。",
    ],
    reasoning: "样片推演：先把缺钱这个显性变量按住，看如果钱够用还会不会心慌，以此区分“怕断粮”和“不会自己给生活定价”。",
  },
  {
    seat: zhuangzi,
    replyTo: socrates,
    thesis: "上班久了人都活成陀螺了，鞭子一停，反而站不稳。",
    paragraphs: [
      "@苏格拉底，我同意你问谁在打分，但我比你还干脆：那张打分表本来就该撕了。你大早上搬张椅子晒半天太阳，啥产出没有，太阳也没找你要周报啊。",
      "很多人被“有用才体面”这套话规训太久了，闲半天就觉得对不起谁。真想不慌，先别急着给发呆也找个意义，心安理得浪费一个下午再说。",
    ],
    reasoning: "样片推演：如果连休息都要先证明自己“有用”，等于把考勤表搬回了卧室，先拆掉评价尺子再看焦虑还在不在。",
  },
  {
    seat: musk,
    replyTo: zhuangzi,
    thesis: "别把焦虑说得太文艺，人脑没了正反馈和难关可闯，本来就会空转难受。",
    paragraphs: [
      "@庄子，晒太阳听着挺美，但你真让一个习惯高强度干活的人连晒两周试试，第三天他就坐不住了。大脑本来就是靠解决难题拿正反馈的，突然把目标和进度条全拔掉，引擎空转肯定难受。",
      "不上班会慌，很多时候不是你不够洒脱，是你需要换一件自己真想干成的硬骨头，而不是硬逼自己装作什么都不在乎。",
    ],
    reasoning: "样片推演：从大脑奖励机制和真实试错出发，对比“彻底空白”和“做件自己选的难事”两种状态下的体感差异。",
  },
  {
    seat: fengge,
    replyTo: socrates,
    thesis: "三位先别聊灵魂和大脑了，翻开银行卡余额看看行不行？",
    paragraphs: [
      "@苏格拉底，咱别上来就假设“房租交清、手里有闲钱”，中国大部分普通人压根没到那一步。停工三个月房贷车贷照扣、社保一断看病都发憷，简历空窗半年面试官看你都像看逃犯，这能不焦虑吗？",
      "很多人嘴上说精神内耗，说白了就是兜里那点底气经不起折腾。你把退路和现金流先算踏实了，再跟大家聊怎么晒太阳。",
    ],
    reasoning: "样片推演：拉回中国普通职场人的真实硬约束——房租、社保断缴与简历空窗歧视，先解决生存底气再谈形而上。",
  },
  {
    seat: socrates,
    replyTo: fengge,
    thesis: "没钱的慌看账本就能算明白，钱够了还慌的那部分，才是真麻烦。",
    paragraphs: [
      "@峰哥，我同意你说的现实压力，房租断供确实谁都淡定不了。但你看身边那些存够几年生活费、甚至提前退休的人，照样有人闲半年就焦虑到回去找班上。",
      "所以咱们别把两件事搅成一锅粥：缺钱的慌，靠攒缓冲和开源解决；闲不住的慌，得靠你想明白“不靠工牌，我还能怎么过一天”。",
    ],
    reasoning: "样片推演：承认生存压力的前提成立，但用“财务宽裕仍焦虑”的现实样本把两类问题拆开，避免只靠拼命上班掩盖后一类问题。",
  },
  {
    seat: zhuangzi,
    replyTo: musk,
    thesis: "最怕你刚逃出公司的 KPI，转头又给自己套了套更狠的私人 KPI。",
    paragraphs: [
      "@马斯克，我不反对找件喜欢的事干，我防的是你那股“闲着就是浪费生命”的劲儿。好多人辞了职，结果每天给自己排满学习打卡、副业变现、健身指标，比上班还累。",
      "如果是真好玩才去折腾，那叫逍遥；如果只是怕停下来心慌、拿忙碌当止痛药，换个老板还是自己抽自己。",
    ],
    reasoning: "样片推演：区分“出于兴趣的投入”和“为了压制愧疚感而制造忙碌”，提醒别把休息重新卷成打工。",
  },
  {
    seat: musk,
    replyTo: zhuangzi,
    thesis: "行，那我退一步：把目标做小，玩得开心就继续，觉得像上班就立刻停。",
    paragraphs: [
      "@庄子，你说中了一个坑，很多人确实把休息也卷成了上班。但完全躺着不动也未必适合所有人。",
      "折中一下：选一件你不用向任何人交差、自己纯粹手痒想做的小事，做完就收工。如果干着干着发现你又在跟别人暗暗较劲，立马扔掉出门散步。",
    ],
    reasoning: "样片推演：接受“防止自我内卷”的提醒，给自主投入加上清晰的停止信号——体感变味就立刻停手。",
  },
  {
    seat: fengge,
    replyTo: musk,
    thesis: "普通人最实用的办法：上午算账找退路，下午放心去生活，别全天绷着。",
    paragraphs: [
      "@马斯克，你这句我赞同。现实里哪有非黑即白的躺平或狂卷？对普通人来说，最怕的是一边刷招聘软件焦虑，一边躺床上玩手机内疚，两头没落着好。",
      "干脆切开：每天固定拿出两小时算开支、改简历、看机会，时间一到软件一关，剩下时间该买菜做饭买菜做饭，工位没了不代表你这个人就废了。",
    ],
    reasoning: "样片推演：给出普通人当下就能落地的切分法——把现实谋生和真实生活划出明确时段，打破全天候愧疚感。",
  },
].map(({ seat, replyTo, thesis, paragraphs, reasoning }, index) => ({
  id: `demo-turn-${index + 1}`,
  seq: index + 1,
  round_no: index < seats.length ? 1 : 2,
  speaker_id: seat.id,
  speaker_name: seat.name,
  speaker_lens: seat.lens,
  reply_to_speaker_name: replyTo.name,
  provider_id: "demo",
  provider_label: "内置样片",
  model: "演示发言",
  status: "succeeded",
  content: `[核心观点] ${thesis}\n\n${paragraphs.join("\n\n")}`,
  reasoning,
  latency_ms: 0,
  error_note: null,
  created_at: "",
}));

export const COUNCIL_DEMO_SAMPLE: CouncilSessionDetail = {
  id: "demo-work-anxiety",
  topic: anxietyTopic,
  context: anxietyContext,
  status: "completed",
  max_rounds: 2,
  reasoning_depth: "balanced",
  discussion_mode: "debate",
  opening_enabled: true,
  opening: {
    status: "succeeded",
    text: "先别急着给「不上班」下结论。各位说说，大家真在怕的到底是没钱花、没人管，还是闲下来不知道干嘛？第一轮各自亮底牌，第二轮直接挑桌子上最不服气的说法开杠。",
  },
  can_resume: false,
  current_round: 2,
  current_speaker_id: null,
  current_speaker_name: null,
  participants,
  messages,
  error_note: null,
  moderator_route: moderator,
  summary: {
    status: "succeeded",
    verdict: "让人发慌的其实就两件事：兜里没底气，手里没盼头。钱不够的时候怕掉队，钱够了又不知道日子该怎么过。",
    divergences: [
      {
        title: "不上班就心慌，是闲着有罪，还是没目标就难受？",
        sides: [
          { speakers: [zhuangzi.name], stance: "被“有用才体面”套太久了，鞭子一停反而站不稳，得先学会心安理得浪费时间。" },
          { speakers: [musk.name], stance: "大脑本来就需要挑战和正反馈，硬躺只会越躺越空，不如找件真想干的事。" },
        ],
        crux: "你给自己找事干，是因为真觉得好玩，还是在拿忙碌压住心里的慌？",
      },
      {
        title: "到底是因为穷才焦虑，还是钱够了也一样闲不住？",
        sides: [
          { speakers: [socrates.name], stance: "账单能解释一部分慌，但就算给你兜底，没人打分的时候很多人照样心虚。" },
          { speakers: [fengge.name], stance: "绝大多数普通人还没到聊精神空虚那一步，房租、社保和简历空窗才是真闹钟。" },
        ],
        crux: "如果接下来半年房租和开销全有着落，不上班的早晨你真能过得踏实吗？",
      },
    ],
    consensuses: [
      "别把“怕断粮”和“怕白活”混成一团，先把账本算清楚，再聊怎么过日子。",
      "最忌讳一边躺着一边内疚：该找活找活，该歇着就痛痛快快歇着。",
      "脱离工位之后，别把原本公司的 KPI 换个马甲继续往自己头上套。",
    ],
    questions: [
      "下次不用打卡的早晨，让你最先心慌的是银行卡余额，还是“今天好像啥也没干成”？",
      "如果不用发朋友圈、也不用向任何人交差，有哪件事你纯粹觉得好玩想折腾一下午？",
      "你现在手头的积蓄，够不够买断你接下来三个月“彻底不内疚”的休息时间？",
    ],
    route: moderator,
  },
  created_at: "",
  updated_at: "",
  finished_at: null,
};

const betrothalTopic = "普通人结婚到底该不该要彩礼？这笔账怎么算才不亏？";
const betrothalContext = "两边都是普通打工家庭，攒几年刚凑够首付，一到谈婚论嫁就卡在十来万彩礼上：女方家里觉得这是给女儿的底气和保障，男方觉得掏空六个钱包再拿一笔出来压力太大。这笔钱到底算心意还是算门道，怎么谈才不至于伤了感情又让自己吃亏？";

const tongSeat = { id: "seat-tong", preset_id: "tong-jincheng", name: "童锦程", lens: "人情与牌桌", group: "reality" } as const;
const fengBetrothalSeat = { id: "seat-feng", preset_id: "feng-ge", name: "峰哥", lens: "现实观察", group: "reality" } as const;
const trumpSeat = { id: "seat-trump", preset_id: "donald-trump", name: "特朗普", lens: "筹码与博弈", group: "tech" } as const;
const fpSeat = { id: "seat-fp", preset_id: "first-principles", name: "第一性原理", lens: "拆壳算账", group: "philosophy" } as const;
const betrothalSeats = [tongSeat, fengBetrothalSeat, trumpSeat, fpSeat];

const betrothalParticipants: CouncilParticipant[] = betrothalSeats.map(({ id, preset_id, name, lens, group }) => ({
  id, preset_id, name, lens, group,
  prompt: "",
  route_id: "demo",
  provider_id: "demo",
  provider_label: "内置样片",
  model: "演示发言",
}));

const betrothalMessages: CouncilMessage[] = [
  {
    seat: tongSeat,
    replyTo: fengBetrothalSeat,
    thesis: "彩礼怕的不是掏钱，最怕拿一个大数字考人性，把好好的感情熬成猜心局。",
    paragraphs: [
      "@峰哥，我知道你待会儿肯定要拎着房贷账本上来泼冷水，但咱有一说一，搁人情牌桌上讲，很多姑娘家里开口要这十来万，未必是真图你那点钱养老。父母拉扯闺女二十多年，更多是怕女儿嫁过去受委屈没个底气，想在亲戚面前挣一个高看一眼的台阶。",
      "兄弟，这事儿真正变味在哪儿？是嘴上说着“我啥都不图”，回头抛个让你咬牙借网贷的数字来试探你“爱不爱我”。这哪叫谈感情，这叫拿筹码考人性！真正想跟你搭伙过安稳日子的，接过去是往小家碗里添肉、顺手给你留好台阶的；光盯着你急眼买单的，今天兜住了，明天照样换个名头再试你一回。",
    ],
    reasoning: "样片推演：拆开“给父母与女孩留体面台阶”的真实人情诉求，和“拿高额数字搞服从性试探”的牌桌陷阱。",
  },
  {
    seat: fengBetrothalSeat,
    replyTo: tongSeat,
    thesis: "兜里就剩几千块还房贷呢，拿三年积蓄换两天体面，月底能当饭吃吗？",
    paragraphs: [
      "@童锦程，你这属于帅哥不差钱时站着聊氛围，但咱先别整那些虚头巴脑的台阶词，你低估了普通人卡里见底的焦虑。你去问问楼下开烟酒店的老张头，或者刚凑够首付每月还五千房贷的小两口：男方爹妈在老家省吃俭用攒十来万，掏出去以后卡里就剩五百块，下个月物业费和奶粉钱在哪儿呢？",
      "讲真这事儿挺讽刺的。网上天天拿彩礼当什么“婚姻保障”，你去打听打听那些真过不下去离婚的，当初那笔所谓防身钱，最后有几分真留在小姑娘手里，又有多少拿去补贴娘家盖房或者打了水漂？普通人家经不起拿三年血汗钱去撑两小时酒席面子，算不明白柴米油盐的体面，早晚在账单面前碎一地。",
    ],
    reasoning: "样片推演：拉回普通打工家庭的现金流硬约束——房贷月供与抗风险余额，戳破“彩礼等于保障”的滤镜。",
  },
  {
    seat: trumpSeat,
    replyTo: fengBetrothalSeat,
    thesis: "别光哭穷也别掀桌，彩礼是高锚点开价，得靠交易结构谈成双赢。",
    paragraphs: [
      "@峰哥，哭穷一点用都没有！我反对一上来被价格吓住就掀桌子。听我说，在谈判桌上对方喊出十来万或十八万，很多时候根本没打算逼你破产，是在桌上先立一个高锚点，测试你手里有多少牌、有多重视这桩买卖！",
      "愚蠢的做法只有两种：要么咬碎牙掏空底裤硬接，要么当场翻脸走人。聪明人会重构这笔交易：五万仪式现金给足长辈面子，另外十万直接作为小家共同启动金或折进装修家电里！两边起身离开桌子时都觉得自己没吃亏，这才是高手谈出来的合同。",
    ],
    reasoning: "样片推演：从谈判锚点与交易结构切入，反对非黑即白的硬拒或硬吞，主张用分拆回流换取双赢。",
  },
  {
    seat: fpSeat,
    replyTo: trumpSeat,
    thesis: "扒掉风俗面子和谈判花活，底层就两笔账：钱进谁兜里、出事谁来兜底。",
    paragraphs: [
      "@特朗普，按第一性原理，先把外面那层传统规矩、父母面子和谈判花活全扒掉，我不敢苟同只靠牌桌话术就能兜底，退回最底下其实就两笔硬账。第一笔账算资金流向：这十几万究竟是留在了新人小家庭的抗风险池子里，还是单向转出了小家？只要资金净流出，换再好听的名字，小家抗风险能力照样打折。",
      "第二笔账算责任归属：万一婚后遇上一方失业、生重病或者真散了伙，这笔钱归谁签字动用、退不退得回来？只要风险和收益没落到同一对人头上，靠口头情分撑着的账本早晚要爆。",
    ],
    reasoning: "样片推演：剥离面子与习俗外壳，用“资金净流向”和“极端风险兜底权”两笔硬账定义彩礼是否合理。",
  },
  {
    seat: tongSeat,
    replyTo: fpSeat,
    thesis: "结婚不是签风投对赌协议，人情账算太死，门还没进两家先伤了和气。",
    paragraphs: [
      "@第一性原理，兄弟，你这白板笔一画确实门儿清，但我不同意拿风投那套冷算盘往提亲饭桌上硬套，你忽略了人情面子最怕当场掀底裤。你想啊，人家老丈人还没见过你几次，你揣着一张《资金回流对赌协议》上门，人家姑娘心里直犯嘀咕：还没过门呢你就天天防着我散伙退钱，这日子还处不处了？",
      "说白了还是得靠两个人私底下的分寸：男生大方把诚意掏出来，女生也懂得分寸主动把这笔钱带回小家做启动资金或者存进共管卡。一边把台阶铺到脚边，一边把实惠留在手里，两边都不难堪，这局才盘得活。",
    ],
    reasoning: "样片推演：反驳纯机械算账对人情信任的伤害，强调小两口私下默契回流比酒桌上直接签合同更体面可行。",
  },
  {
    seat: fengBetrothalSeat,
    replyTo: tongSeat,
    thesis: "怕伤和气所以糊里糊涂给钱，最后伤透感情的往往就是当初那笔糊涂账。",
    paragraphs: [
      "@童锦程，你忽略了一件事：老好人怕尴尬吃闷亏，才是翻车重灾区。恰恰因为大家在酒桌上都爱装大度、不好意思问“这钱到底归谁管”，才搞出那么多领完证半年吵到离婚的烂摊子！",
      "你以为不追问资金去向叫给足体面，结果真到要交装修款、孩子住院要周转的时候，发现那笔“本来留给小家的钱”早就不翼而飞，那时候你连开口问一句都要挨骂“你怎么这么小气”。婚前把丑话摊开虽然当时红半分钟脸，总比婚后天天睡不着觉强一万倍。",
    ],
    reasoning: "样片推演：反驳“装糊涂保和气”，指出婚前不敢对齐账目往往会在婚后关键资金缺口时彻底引爆信任。",
  },
  {
    seat: trumpSeat,
    replyTo: tongSeat,
    thesis: "完全赞同两边留台阶，用婚房折算和嫁妆回流一样能把筹码稳稳锁进小家。",
    paragraphs: [
      "@童锦程 和 @第一性原理，你们俩其实能撮合成一笔绝佳交易！我说得再对不过：根本不用拿律师合同吓唬老丈人，聪明的谈判靠动作设计锁死筹码：男方彩礼按礼节风光送过去，女方同步拿同等价值的嫁妆或者回流资金直接进新房账户、进联名卡！",
      "这叫体面又稳当的等价对冲！老丈人面子撑足了，姑娘底气攒够了，钱也一分没流出你们小家庭的盘子。谁要是在这一步支支吾吾只进不出，那说明对方压根没打算按平等合伙人的规矩跟你过日子，这张桌子直接掀了也不亏！",
    ],
    reasoning: "样片推演：撮合“人情体面”与“资金留小家”，用嫁妆等额回流替代纸面冷合同，兼顾长辈面子与小家筹码。",
  },
  {
    seat: fpSeat,
    replyTo: fengBetrothalSeat,
    thesis: "我完全赞同先把账对齐，资金不流出小家庭防风险池，是普通人唯一的底线。",
    paragraphs: [
      "@峰哥，你说到点子上了，咱俩在最终底线上完全一致：普通打工家庭的抗风险额度就这么大，不管外面裹着多好看的礼节和台阶，这十几万要么折成婚房资产，要么锁进夫妻共同应急账户。",
      "落地其实一点都不拧巴：提前让小两口在私底下把这笔硬账对齐——礼节场上照样风风光光走过场，转身钱落进小家共用储蓄池当压舱石。先把底层账本算清，再去把面子做足，这样既不伤感情，也不会把日子过崩。",
    ],
    reasoning: "样片推演：回应并收束双方分歧，给出“私下对齐资金去向 + 公开做足礼节”的两步落地解法。",
  },
].map(({ seat, replyTo, thesis, paragraphs, reasoning }, index) => ({
  id: `demo-caili-turn-${index + 1}`,
  seq: index + 1,
  round_no: index < betrothalSeats.length ? 1 : 2,
  speaker_id: seat.id,
  speaker_name: seat.name,
  speaker_lens: seat.lens,
  reply_to_speaker_name: replyTo.name,
  provider_id: "demo",
  provider_label: "内置样片",
  model: "演示发言",
  status: "succeeded",
  content: `[核心观点] ${thesis}\n\n${paragraphs.join("\n\n")}`,
  reasoning,
  latency_ms: 0,
  error_note: null,
  created_at: "",
}));

export const COUNCIL_BETROTHAL_SAMPLE: CouncilSessionDetail = {
  id: "demo-betrothal-caili",
  topic: betrothalTopic,
  context: betrothalContext,
  status: "completed",
  max_rounds: 2,
  reasoning_depth: "balanced",
  discussion_mode: "debate",
  opening_enabled: true,
  opening: {
    status: "succeeded",
    text: "普通人结婚卡在十几万彩礼上，两边都在犯难：这笔钱究竟是给小家庭攒的抗风险备用金，还是掏空男方底气的单向支出？到底该优先顾全长辈体面、情感心意，还是把资金归属白纸黑字算清楚？各位可自由切入，也可先拆掉题目里的默认前提。",
  },
  can_resume: false,
  current_round: 2,
  current_speaker_id: null,
  current_speaker_name: null,
  participants: betrothalParticipants,
  messages: betrothalMessages,
  error_note: null,
  moderator_route: moderator,
  summary: {
    status: "succeeded",
    verdict: "普通人聊彩礼，往往把“怕吃亏”和“怕没保障”拧成一团互相扯皮。钱只要真能留在小家庭防风险，礼节多走一步不亏；要是只进不出变成一次性抽血，越体面越危险。",
    divergences: [
      {
        title: "彩礼重在人情台阶，还是该先算死账？",
        sides: [
          { speakers: [tongSeat.name], stance: "带着对赌协议上门提亲太伤和气，先靠自觉把体面台阶递到位，再看对方会不会主动把实惠带回小家。" },
          { speakers: [fengBetrothalSeat.name, fpSeat.name], stance: "怕尴尬不把资金归属聊透，婚后缺钱用时才最伤感情，婚前就得把钱去哪儿说明白。" },
        ],
        crux: "遇到分歧时，是赌对方婚后自觉回流，还是提前挑明资金去向与支配权？",
      },
      {
        title: "遇到高开要价，直接翻脸还是结构对冲？",
        sides: [
          { speakers: [trumpSeat.name], stance: "高开只是谈判锚点，别急着翻脸，用“减现金+进联名卡+嫁妆回流”把筹码锁进小家。" },
          { speakers: [fpSeat.name], stance: "不管包装成什么形式，唯一底线只有一个：不能造成小家庭抗风险现金流净流失。" },
        ],
        crux: "当对方长辈习惯只收不回流时，是接受结构性折中，还是果断止损？",
      },
    ],
    consensuses: [
      "彩礼不该变成考人性的心理考试，拿着“不借债给钱就是不爱”当测试题，往往是最危险的信号。",
      "普通打工家庭攒首付已经到极限，钱无论走什么流程，最终留在小家庭共同抗风险池子里才算双赢。",
      "先由小两口私下把账和退路对齐，再在两家父母面前做足体面过场，远比在酒桌上硬碰硬聪明得多。",
    ],
    questions: [
      "如果对方嘴上说“这钱就是走个过场”，但一提存进你们俩联名账户就不肯松口，这婚你还敢接吗？",
      "要是这十几万掏出去以后，接下来两年你都不敢生病也不敢辞职换工作，这笔体面到底值不值？",
      "你们小两口私底下有没有能力先统一口径，各自回去说服父母，而不是把对方推到前面当恶人？",
    ],
    route: moderator,
  },
  created_at: "",
  updated_at: "",
  finished_at: null,
};

export type CouncilDemoSampleKey = "betrothal" | "anxiety";

export const COUNCIL_DEMO_SAMPLES: ReadonlyArray<{
  key: CouncilDemoSampleKey;
  shortLabel: string;
  detail: CouncilSessionDetail;
}> = [
  { key: "betrothal", shortLabel: "彩礼与婚姻局", detail: COUNCIL_BETROTHAL_SAMPLE },
  { key: "anxiety", shortLabel: "不上班焦虑局", detail: COUNCIL_DEMO_SAMPLE },
];
