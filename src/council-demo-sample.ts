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
