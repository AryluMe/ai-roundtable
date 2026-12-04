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
  { step: 3, shortLabel: "速览与分享", title: "比较分歧，查看共识", detail: "点击圆桌上的发言或焦点，再查看正文、主持人总结与导出选项。" },
];

export const COUNCIL_MODE_GUIDE: ReadonlyArray<{ id: CouncilDiscussionMode; label: string; summary: string }> = [
  { id: "debate", label: "辩论", summary: "比较不同立场的前提、证据和反例。" },
  { id: "decision", label: "决策", summary: "梳理选项、代价与可验证的拍板条件。" },
  { id: "redteam", label: "红队找茬", summary: "定位失败机制，提出补救和止损方案。" },
  { id: "brainstorm", label: "创意碰撞", summary: "从不同视角提出点子，筛出可试验的方案。" },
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

const anxietyTopic = "为什么我们一不上班就会焦虑？";
const anxietyContext = "明明平时累得只想躺平，真到了长假、待业或者不用打卡的早晨，心里反而空落落发慌，总觉得自己在浪费时间、要被社会甩下。这种焦虑到底从哪来？";

export const COUNCIL_QUICK_STARTERS: ReadonlyArray<CouncilQuickStarter> = [
  {
    id: "starter-debate",
    mode: "debate",
    modeLabel: "辩论",
    shortTitle: anxietyTopic,
    topic: anxietyTopic,
    context: anxietyContext,
    presetIds: ["socrates", "zhuangzi", "elon-musk", "frontline-worker"],
    rounds: 2,
  },
  {
    id: "starter-agi",
    mode: "debate",
    modeLabel: "辩论",
    shortTitle: "AGI 会来，还是一场造神？",
    topic: "AGI 时刻真的会来，还是科技圈最成功的一场造神叙事？",
    context: "请先各自说清怎样才算 AGI，再拿一个能公开复现的证据，说明什么结果会让你改口。",
    presetIds: ["elon-musk", "andrej-karpathy", "ilya-sutskever", "socrates"],
    rounds: 2,
  },
  {
    id: "starter-redteam",
    mode: "redteam",
    modeLabel: "红队找茬",
    shortTitle: "AI 时代，谁高估了自己的不可替代？",
    topic: "AI 接管大部分执行工作后，普通人最容易高估的「不可替代能力」是什么？",
    context: "拿出一个真实的工作流程。哪些动作可以交给模型，哪些判断或责任仍要有人拿主意？给一个反例。",
    presetIds: ["jensen-huang", "andrej-karpathy", "john-carmack", "senior-pm"],
    rounds: 2,
  },
  {
    id: "starter-brainstorm",
    mode: "brainstorm",
    modeLabel: "创意碰撞",
    shortTitle: "快倒闭的老书店，怎么变成周末据点？",
    topic: "如何把一间 70 平米快倒闭的社区老书店，改造成年轻人周末抢着去的城市据点？",
    context: "别急着装修。店主只有两个周末验证点子，选一件能让邻居愿意回来、也能补一点房租的事。",
    presetIds: ["zhuangzi", "nietzsche", "senior-pm", "pragmatic-investor"],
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

const socrates = { id: "seat-socrates", preset_id: "socrates", name: "苏格拉底", lens: "质问前提", group: "philosophy" } as const;
const zhuangzi = { id: "seat-zhuangzi", preset_id: "zhuangzi", name: "庄子", lens: "拆解有用", group: "philosophy" } as const;
const musk = { id: "seat-musk", preset_id: "elon-musk", name: "马斯克", lens: "目标与反馈", group: "tech" } as const;
const worker = { id: "seat-worker", preset_id: "frontline-worker", name: "一线打工人", lens: "房租与退路", group: "reality" } as const;
const seats = [socrates, zhuangzi, musk, worker];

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
    replyTo: worker,
    thesis: "打卡机替你评了太久的分，休息日一来，你突然得自己出题。",
    paragraphs: [
      "@一线打工人，我反对把每一种慌都挂到房租账上。假如今天房租已经付清，你陪家人吃完饭，晚上还会不会觉得这一天白过了？",
      "如果还会，我们得追问一句：谁定的及格线？公司能告诉你今天交了几件事，它凭什么替你判断陪家人的两个小时值不值？",
    ],
    reasoning: "样片推演：先把必要支出按住，观察愧疚感还会不会出现。这个反例用来区分经济担心和自我评分。",
  },
  {
    seat: zhuangzi,
    replyTo: socrates,
    thesis: "发条拧久了，松开一寸，你就以为表坏了。",
    paragraphs: [
      "@苏格拉底，我同意你问谁在打分。可我还想把那张评分表揉了。你早上晒会儿太阳，没晒出个心得，太阳也没问你今天产出了什么。",
      "一个人拿「有用」换体面换惯了，闲半天就觉得欠了谁。先坐一盏茶，别急着给闲坐这件事也领个工牌。",
    ],
    reasoning: "样片推演：如果休息也得变成打卡任务，沿用的还是原来的评价标准。先留一段时间观察这种冲动。",
  },
  {
    seat: musk,
    replyTo: zhuangzi,
    thesis: "上班每天都给你进度条。长假把进度条拔了，系统会找下一条。",
    paragraphs: [
      "@庄子，我不同意把目标也一块揉掉。做个便宜的测试：两天都不办公，一天什么都不排，另一天修好一把椅子。用不用打卡一样，看下午哪个人更坐得住。",
      "有开始、有结束、马上看得到结果，这叫反馈。少一条反馈，警报就响；响了也用不着给自己扣一顶懒人的帽子。",
    ],
    reasoning: "样片推演：对比两天的任务结构与可见反馈，把公司考核从两天都拿走。发言提出的是可以自查的假设。",
  },
  {
    seat: worker,
    replyTo: socrates,
    thesis: "房租到期就扣款，银行卡余额比下班铃准多了。",
    paragraphs: [
      "@苏格拉底，我不同意先假设房租付清。这个月能付，下个月呢？招聘软件填完空窗期，还等不到一条面试消息，陪家人吃饭时我照样会瞄手机。",
      "我先数存款能扛几个月，再看有没社保、有没有人能搭把手。退路画出来以后，我才有心情琢磨什么叫好好过一天。",
    ],
    reasoning: "样片推演：把眼下的固定支出和找工作的不确定性纳入讨论。经济缓冲各不相同，不预填统一门槛。",
  },
  {
    seat: socrates,
    replyTo: worker,
    thesis: "账单有到期日。总觉得自己必须有用的那笔账，谁签的字？",
    paragraphs: [
      "@一线打工人，我同意先摊开账单。假如三个月开销已经留好，周一睡过九点还觉得丢脸，你会给那份丢脸找哪张发票？",
      "我会把两种不安写成两道题：眼下要保住什么，安稳下来以后想把时间给谁。都用「赶紧忙起来」作答，题目会越堆越厚。",
    ],
    reasoning: "样片推演：接受安全垫这个约束，再用有缓冲仍内疚的情境检验解释范围。两个问题可以并存。",
  },
  {
    seat: zhuangzi,
    replyTo: musk,
    thesis: "椅子可以修。可你屁股一挨凳子就想立项，那股慌还在指挥你。",
    paragraphs: [
      "@马斯克，我反对一心慌就塞给自己一个小目标。你当然可以修椅子，修完呢？给椅子做个周报，再把凳子也纳进来？",
      "先留半个时辰不交货。坐不住就看看自己在等哪声铃。想挪动手脚，午后再修椅子也来得及。",
    ],
    reasoning: "样片推演：小任务可能让人短暂安定，也可能把交付压力带进休息。对比完成任务后的感受和继续加码的冲动。",
  },
  {
    seat: musk,
    replyTo: zhuangzi,
    thesis: "我愿意把进度条做短，做完按停，装回抽屉。",
    paragraphs: [
      "@庄子，我同意要有停止条件。给自己二十分钟，修椅子，修不好也把工具收起来。晚上记一笔：我稳了些，还是开始嫌自己只修了一半？",
      "如果还想加码，下次换个散步的日子对照。有效的办法应该让你更自在，用完还想拿它抽自己，就扔了。",
    ],
    reasoning: "样片推演：把二十分钟当可逆实验。以事后状态衡量效果，避免用完成量给方法自证。",
  },
  {
    seat: worker,
    replyTo: musk,
    thesis: "上午把账算清，下午出门走走，散步不用跟任何人交报表。",
    paragraphs: [
      "@马斯克，我赞同给事情设个结束点。上午四十分钟看岗位、算开支，时间到就关招聘软件。剩下的半天去买菜，顺路看看河。",
      "周末复盘一回：钱实在不够，就先问问能接什么短活；手里还有余地，就给自己一段可安心停下的时间。工位空着，不等于我这个人也空了。",
    ],
    reasoning: "样片推演：用实际支出决定需要处理的事务，留一段不按求职进度衡量的时间，两部分都能调整。",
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
    text: "先说清你想到的是哪一种「不上班」，以及那一刻最让人不安的是什么。各席给出自己的解释和例子，也可以追问桌上的说法。下一轮，挑一个会让你改口的反例。",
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
    verdict: "下班带走了公司的评分表，停工却没带走房租，也没教会你怎么给自己的一天打分。",
    divergences: [
      {
        title: "一停就慌：被系统拧紧了，还是大脑缺了目标？",
        sides: [
          { speakers: [zhuangzi.name], stance: "上班用「有没有用」打分，休息继续拿这把尺，坐一会儿都觉得亏欠。" },
          { speakers: [musk.name], stance: "突然失去目标和反馈会让人找不着北。一件能收尾的小事可以试出差别。" },
        ],
        crux: "做完一件小事，心里松了，还是转头又给自己派下一单？",
      },
      {
        title: "焦虑的根子：没想明白怎么过，还是缺钱和退路？",
        sides: [
          { speakers: [socrates.name], stance: "有了缓冲还在给闲暇判零分，就得追问谁教你这样打分。" },
          { speakers: [worker.name], stance: "房租、空窗期和账户余额天天提醒你。先把接下来几个月的退路算清。" },
        ],
        crux: "如果几个月的固定开支已有着落，那个不用打卡的早晨还会让你发慌吗？",
      },
    ],
    consensuses: [
      "把两种慌写清：一栏写实际支出与期限，一栏写没人评分时冒出的担忧。",
      "做个短实验：一天留白，另一天只做一件能收尾的小事，晚上各记一句感受。",
      "给忙和闲都划边界：处理眼下的事要有截止时间，也留一段不交成绩单的时间。",
    ],
    questions: [
      "下次不用打卡的早晨，你最先想打开的是工作群、招聘软件，还是银行账户？",
      "假如接下来几个月开销都有着落，哪件不用向人汇报的事会让你觉得今天过得值？",
      "给休息日做一次对照，你更想先试半小时留白，还是做一件能当场收尾的小事？",
    ],
    route: moderator,
  },
  created_at: "",
  updated_at: "",
  finished_at: null,
};
