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
    context: "两边都是普通打工家庭，攒几年刚凑够首付，一到谈婚论嫁就卡在十几万彩礼上：女方家里觉得这是给女儿的保障和面子，男方觉得掏空家里存款压力太大。这笔钱到底该不该给、怎么谈才不伤感情也不让自己吃亏？",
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
const betrothalContext = "两边都是普通打工家庭，攒几年刚凑够首付，一到谈婚论嫁就卡在十几万彩礼上：女方家里觉得这是给女儿的保障和面子，男方觉得掏空家里存款压力太大。这笔钱到底该不该给、怎么谈才不伤感情也不让自己吃亏？";

const tongSeat = { id: "seat-tong", preset_id: "tong-jincheng", name: "童锦程", lens: "恋爱实话", group: "reality" } as const;
const fengBetrothalSeat = { id: "seat-feng", preset_id: "feng-ge", name: "峰哥", lens: "现实观察", group: "reality" } as const;
const trumpSeat = { id: "seat-trump", preset_id: "donald-trump", name: "特朗普", lens: "谈条件", group: "tech" } as const;
const fpSeat = { id: "seat-fp", preset_id: "first-principles", name: "第一性原理", lens: "拆开算账", group: "philosophy" } as const;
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
    thesis: "给钱可以，别拿要高价试探我爱不爱你，真喜欢你的人舍不得逼你借钱。",
    paragraphs: [
      "@峰哥，我知道你待会儿肯定拿房贷出来泼冷水，但兄弟说句实话，真到谈婚论嫁那步，好多女方家里要这十几万，真不是指望拿你这钱去买房养老。人家养闺女二十多年，就怕女儿嫁过去受委屈，想在亲戚面前挣个面子，觉得你家重视她。",
      "这事儿真正烦人在哪儿？是嘴上说着“我啥也不图，就看你态度”，回头开个让你借网贷、掏空爹妈养老钱的数来试探你。兄弟，真想跟你过日子的姑娘，舍不得看你为了凑钱到处求爷爷告奶奶，收了钱多半也会想办法带回小家；光盯着你掏空家底还不松口的，今天彩礼过了，明天买房买车照样拿这套试你。",
    ],
    reasoning: "样片推演：先把“女方父母想要个面子和重视”的正常想法，跟“拿高价逼你借钱试探感情”拆开聊。",
  },
  {
    seat: fengBetrothalSeat,
    replyTo: tongSeat,
    thesis: "兜里就剩几千块还房贷呢，拿父母三年血汗钱撑两天面子，月底能当饭吃？",
    paragraphs: [
      "@童锦程，你这属于不差钱的人站着说话不腰疼，你低估了普通人卡里见底有多慌。咱别扯什么“娘家图个重视”，你去问问楼下开烟酒店的老张，或者每月还五千房贷的小两口：男方爸妈在老家省吃俭用攒了十来万，掏出去卡里就剩几百块，下个月房贷、物业费、生病吃药拿啥顶？",
      "讲真这事儿挺讽刺的。网上天天说彩礼是给女生的保障，可你去打听打听那些真过不下去离婚的，当初给的那十几万，最后真留在姑娘手里的有几个？好多不都拿去给娘家盖房、给弟弟买车了嘛。普通人家经不起拿几年积蓄撑两小时酒席面子，钱没算明白，婚后为几百块水电费照样吵翻天。",
    ],
    reasoning: "样片推演：拉回普通打工家庭的房贷和存款现实，戳破“彩礼等于女儿保障”的滤镜。",
  },
  {
    seat: trumpSeat,
    replyTo: fengBetrothalSeat,
    thesis: "哭穷没用，翻脸更蠢。对方开高价只是先喊个价，你得学会谈条件！",
    paragraphs: [
      "@峰哥，我反对一听价格就掀桌子走人，坐在那儿哭穷更是一点用都没有！听我说，谈买卖的时候对方张口要十八万，很多时候压根没想把你逼破产，就是先往高了喊，看看你到底有多想娶、手里有多少底牌。",
      "最蠢的只有两种人：要么咬碎牙借钱硬给，要么当场翻脸不谈了。聪明人会重新定规矩：比如给五万现金走个过场，长辈面子有了；剩下十万直接当你们俩买房或者装修的钱！两边起身的时候都觉得自己没吃亏，这才叫会谈条件。",
    ],
    reasoning: "样片推演：别非黑即白地硬吞或者直接翻脸，把整笔钱拆开谈，兼顾长辈面子和新人实用。",
  },
  {
    seat: fpSeat,
    replyTo: trumpSeat,
    thesis: "别管老规矩怎么说，剥开看就两件事：这钱归谁花，真散伙谁吃亏。",
    paragraphs: [
      "@特朗普，我不同意光靠嘴上谈得热闹就能兜底。按第一性原理，把面子、老规矩这些外包装全剥掉，彩礼其实就剩两笔最简单的账。第一笔：这十几万最后到底留在你们小两口手里过日子，还是进了别人兜里拿不回来了？只要钱流出小家，叫得再好听，你们俩过日子照样少了一大块家底。",
      "第二笔：万一婚后一方失业、生病，或者真过不下去离婚了，这笔钱归谁管、还能不能动、退不退得回来？只要出钱的人和花钱的人不是同一对夫妻，光靠嘴上说“一家人”，以后早晚出事。",
    ],
    reasoning: "样片推演：剥掉风俗和面子包装，直接盯着“钱归谁花”和“万一散伙怎么算”两笔明白账。",
  },
  {
    seat: tongSeat,
    replyTo: fpSeat,
    thesis: "结婚不是谈生意签借条，还没进门就拿张协议防着散伙，这婚还结不结了？",
    paragraphs: [
      "@第一性原理，兄弟，你算得是挺明白，但我不同意把谈婚论嫁搞得像签借条一样死板，你忽略了提亲饭桌上最怕当场闹难看。你想啊，人家老丈人还没见过你几回呢，你揣着一张协议上门，上来就问“以后离婚这钱退不退、怎么分”，姑娘听了心里肯定堵得慌：还没过门呢你就天天防着散伙，这日子谁乐意过？",
      "说白了还是得靠小两口私底下聊通：男的别抠抠搜搜，该给的面子给到位；女的也懂事，别真把男方家掏空，过完礼把钱带回小家买房装修或者存一块儿。大家都不难看，这日子才好往下过。",
    ],
    reasoning: "样片推演：反驳提亲时直接冷冰冰摊协议的做法，认为小两口私下商量好再走过场更自然。",
  },
  {
    seat: fengBetrothalSeat,
    replyTo: tongSeat,
    thesis: "怕伤和气装糊涂给钱，最后把感情吵没的，往往就是这笔糊涂账。",
    paragraphs: [
      "@童锦程，你忽略了一件事：老好人怕尴尬吃闷亏，才是现实里翻车最多的。好多人谈婚论嫁的时候都爱装大度，不好意思当面问“这钱最后归谁、带不带回来”，结果领完证半年就因为钱吵到离婚！",
      "你以为不问叫给面子，等到真要交装修款、孩子生病缺钱的时候，一打听才发现那笔钱早被拿去填别家窟窿了，那时候你连问一句都要被骂“小气”。婚前把丑话说在前头，顶多红十分钟脸；婚前装大度，婚后够你窝囊好几年。",
    ],
    reasoning: "样片推演：反驳“装糊涂保和气”，提醒婚前不敢问清钱的去向，婚后急用钱时更容易彻底撕破脸。",
  },
  {
    seat: trumpSeat,
    replyTo: tongSeat,
    thesis: "我赞同两边都留面子，彩礼给出去、嫁妆带回来，钱照样稳稳留在小家！",
    paragraphs: [
      "@童锦程 和 @第一性原理，其实你们俩说的完全能谈成一笔好买卖！根本不用揣着律师合同吓唬老丈人，聪明的办法特别简单：男方按规矩把彩礼风风光光送过去，女方家里同步陪等价的嫁妆，或者直接把钱打进你们俩买房的共同账户！",
      "老丈人在亲戚面前赚足了面子，姑娘心里也有底，关键是钱一分没跑出你们小两口手里。要是话说到这份上，对方还支支吾吾只想光收钱不往回带，那说明人家压根不想跟你好好过日子，直接换人，一点都不亏！",
    ],
    reasoning: "样片推演：把“顾全长辈面子”和“钱留小家”合到一块，用嫁妆带回和共同账户替代冷冰冰的协议。",
  },
  {
    seat: fpSeat,
    replyTo: fengBetrothalSeat,
    thesis: "我完全赞同先把钱算清，钱别白白流出小两口手里，这是普通人的底线。",
    paragraphs: [
      "@峰哥，你说到点子上了，咱俩的底线完全一致：普通上班族本来就攒不下几个钱，不管走什么形式，这十几万要么拿去买房装修，要么存成小两口应急的钱，不能白白流走。",
      "做起来也没那么拧巴：婚前先让小两口私底下把这笔钱的去向说定——该走过场的照样风风光光走，回头钱落回小家手里。先把实账算明白了，再去做面子，既不伤感情，也不会把以后的日子过垮。",
    ],
    reasoning: "样片推演：收束两边分歧，给出“小两口私下先说定去向 + 长辈面前照常走礼节”的做法。",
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
    text: "两边都是普通打工家庭，刚凑够首付又卡在十几万彩礼上：一边觉得这是给女儿的保障和面子，一边觉得掏空家里存款压力太大。这笔钱到底该不该给、怎么谈才不伤感情也不当冤大头？各位随便切入，也可以直接质疑题目的前提。",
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
    verdict: "普通人谈彩礼谈崩，多半是因为一边怕吃亏、一边怕没保障，又都不好意思直说。钱只要最后还留在小两口手里过日子，面子做足一点不亏；要是只进不出把一家掏空，场面再好看以后也得吵。",
    divergences: [
      {
        title: "谈彩礼是先给面子，还是先把钱说清楚？",
        sides: [
          { speakers: [tongSeat.name], stance: "提亲就拿协议防离婚太伤感情，男方先大方给足面子，私下靠小两口默契把钱带回小家。" },
          { speakers: [fengBetrothalSeat.name, fpSeat.name], stance: "怕尴尬装糊涂最容易翻车，婚前不把钱归谁管、留不留小家说清楚，婚后缺钱了更伤感情。" },
        ],
        crux: "你是赌对方婚后自觉把钱带回来，还是丑话说在前头，先问清钱归谁花？",
      },
      {
        title: "对方要价太高，直接散伙还是谈条件折中？",
        sides: [
          { speakers: [trumpSeat.name], stance: "别急着翻脸，高价往往只是试探，用“少给现金 + 嫁妆带回 + 进共同买房账户”把事谈成。" },
          { speakers: [fpSeat.name], stance: "怎么谈都行，但底线就一条：钱不能白白流出小两口手里，掏空以后没法过日子。" },
        ],
        crux: "对方家里要是只想光收钱、一点不往小家带，是咬牙认了，还是干脆散伙？",
      },
    ],
    consensuses: [
      "彩礼不该变成试探爱不爱的工具，逼着对方借钱凑彩礼，往往是最危险的信号。",
      "普通打工家庭攒钱不容易，钱不管怎么走过场，最后留在小两口手里过日子才算稳妥。",
      "小两口私底下先把钱怎么花聊透，再回各自家里沟通父母，比两家在酒桌上硬碰硬强得多。",
    ],
    questions: [
      "要是对方嘴上说“就是走个过场”，可一提把钱存进你们俩共同账户就不乐意了，这婚你还敢结吗？",
      "要是这十几万掏完，接下来两年你连病都不敢生、班都不敢辞，这顿面子到底值不值？",
      "你们俩私底下能不能先站在一边统一口径，各自去说服自家父母，别把对象推出去当恶人？",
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
