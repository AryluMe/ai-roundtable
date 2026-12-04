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

export const COUNCIL_QUICK_STARTERS: ReadonlyArray<CouncilQuickStarter> = [
  {
    id: "starter-debate",
    mode: "debate",
    modeLabel: "辩论",
    shortTitle: "留在成熟公司，还是加入早期团队？",
    topic: "降薪加入早期团队，值得吗？",
    context: "假设你有一份稳定工作。早期团队邀请你做核心岗位，现金薪资少三成，提供期权和更大的决策空间。",
    presetIds: ["pragmatic-investor", "senior-pm", "frontline-worker"],
    rounds: 2,
  },
  {
    id: "starter-decision",
    mode: "decision",
    modeLabel: "决策",
    shortTitle: "员工值班改为每周轮值？",
    topic: "十人团队的客服值班，要不要从每日交接改为每周轮值？",
    context: "交接时间变短可能提高连续性，但团队担心一周内的打断过多。",
    presetIds: ["first-principles", "pragmatism", "frontline-worker"],
    rounds: 2,
  },
  {
    id: "starter-redteam",
    mode: "redteam",
    modeLabel: "红队找茬",
    shortTitle: "帮小商户自动归类票据",
    topic: "做一个面向小商户的拍照记账工具，有哪些地方会让用户放弃？",
    context: "只有一名工程师，计划先处理餐饮店的纸质票据。",
    presetIds: ["andrej-karpathy", "john-carmack", "senior-pm"],
    rounds: 2,
  },
  {
    id: "starter-brainstorm",
    mode: "brainstorm",
    modeLabel: "创意碰撞",
    shortTitle: "如何让社区书店成为周末聚点？",
    topic: "如何让一间社区书店成为大家周末愿意再来的地方？",
    context: "空间约 70 平方米。店主每周可以投入一个半天，改造预算有限。",
    presetIds: ["senior-pm", "zhuangzi", "frontline-worker"],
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

const investor = { id: "seat-investor", preset_id: "pragmatic-investor", name: "冷酷投资人", lens: "现金流与止损" };
const product = { id: "seat-product", preset_id: "senior-pm", name: "资深产品经理", lens: "职责与验证" };
const worker = { id: "seat-worker", preset_id: "frontline-worker", name: "一线打工人", lens: "时间与精力" };
const seats = [investor, product, worker];

const participants: CouncilParticipant[] = seats.map(({ id, preset_id, name, lens }) => ({
  id, preset_id, name, lens,
  group: "reality",
  prompt: "",
  route_id: "demo",
  provider_id: "demo",
  provider_label: "内置样片",
  model: "演示发言",
}));

const messages: CouncilMessage[] = [
  {
    seat: investor,
    thesis: "期权先按零入账。拿走三成现金之前，把退出损失算出来。",
    paragraphs: [
      "我先看两张表。一张是你的现金流：少三成薪水后，固定开支还有没有空间？另一张是公司的：按现有支出，账上还能撑多久，最近的实收来自哪几个客户？",
      "公司账看不着，就请对方给可以交叉核对的线索：付费续约、能公示的订单，或者现金奖金写进合同。你付的是每个月会发生的钱，期权到离职那天还可能得自掏腰包。",
      "退出也有价格。算进空窗、转岗准备和期权行权成本。只要坏结果扛不起，「更大主导权」就抵不了这个缺口。",
    ],
  },
  {
    seat: product,
    thesis: "如果能独立负责一个闭环，可以先试合作，再给决策权定价。",
    paragraphs: [
      "我不同意冷酷投资人把决策权留在账外。如果你接手一个用户问题，能自己找用户、改方案、上线并跟到复购，这是换工作时可以讲得清楚的能力。",
      "但「全面负责」很空。让对方挑一件最近没做完的事，问清谁能叫停、谁负责改优先级、你做对了如何验收。四周试合作跑一遍，答案就有了。",
      "你要带走的是一个别人核得实的工作样本。只让你写计划和追进度的岗位，再响亮也不值三成。",
    ],
  },
  {
    seat: worker,
    thesis: "把「主导权」写在日历上，看它是不是每晚都要你收尾。",
    paragraphs: [
      "先借我看两周会议和故障记录。晚上十一点有人接客服吗？休假用不用带电脑？谁拍脑袋换了方向，谁去给客户解释？",
      "到手收入少了，干活时间涨了，换算成有效时薪可能不止少三成。再加上请假和通勤，听起来体面的头衔，落到自己身上就是多打一份工。",
      "我愿意试，前提是有明确的周投入、结束日期和退出约定。加班打个招呼就能变成常态，那我先不动。",
    ],
  },
  {
    seat: investor,
    thesis: "同意先试。试合作前，把观察结果转成停止条件。",
    paragraphs: [
      "我同意资深产品经理的四周验证。签清楚一件事、一位负责人和一个交付标准，才值得占用周末。",
      "我再加一条：四周后如果依然说不清现金撑多久，决策就暂缓。愿意给数据的团队才有条件一起背风险。",
      "谈薪水时，可以要求一段有兑现条件的现金回补。回补和哪些可控里程碑挂钩，比先聊期权占多少更实在。",
    ],
  },
  {
    seat: product,
    thesis: "用同一项交付验证公司需求、决策权限和合作节奏。",
    paragraphs: [
      "一线打工人说得在理。试合作要跑一天真实流程：和客户聊一次，安排一次优先级，遇到分歧时现场定谁负责，最后看结果。",
      "试用期间要记录改了几回需求、每次改动是谁提出的，以及临时工作有没有占掉主要承诺。能接受的时间和节奏，应该写进全职约定。",
      "如果数据和资源都还说不清，就把下一步留在试合作，而不是先提交辞职。",
    ],
  },
  {
    seat: worker,
    thesis: "试完再决定。薪资、投入时间、权责边界都得单独过关。",
    paragraphs: [
      "我赞同冷酷投资人的现金底线，也赞同资深产品经理先跑一段。四周到期那天，留半天复盘，给口头承诺逐条写下证据。",
      "现金够不够花，晚上的活谁接，下季度还能不能干这个方向？只要一条回答是「到时再说」，那就延长观察或者留在原岗。",
      "熟悉的人邀约也一样。先做好结束合作还能正常来往的约定，很多话反而容易说开。",
    ],
  },
].map(({ seat, thesis, paragraphs }, index) => ({
  id: `demo-turn-${index + 1}`,
  seq: index + 1,
  round_no: index < seats.length ? 1 : 2,
  speaker_id: seat.id,
  speaker_name: seat.name,
  speaker_lens: seat.lens,
  provider_id: "demo",
  provider_label: "内置样片",
  model: "演示发言",
  status: "succeeded",
  content: `[核心观点] ${thesis}\n\n${paragraphs.join("\n\n")}`,
  latency_ms: 0,
  error_note: null,
  created_at: "",
}));

export const COUNCIL_DEMO_SAMPLE: CouncilSessionDetail = {
  id: "demo-career-choice",
  topic: COUNCIL_QUICK_STARTERS[0].topic,
  context: COUNCIL_QUICK_STARTERS[0].context,
  status: "completed",
  max_rounds: 2,
  reasoning_depth: "balanced",
  discussion_mode: "debate",
  opening_enabled: true,
  opening: {
    status: "succeeded",
    text: "这场讨论可以从现金底线、可迁移能力、团队的承诺和现实投入几个方向展开。各席可选择自己的切口，也可以质疑题目里「降薪才能获得主导权」的前提。",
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
    verdict: "把离职决定拆成四周的小规模合作。试完再按现金、权责和时间三项分别拍板。",
    divergences: [
      {
        title: "降薪三成，能买到有效的决策权吗？",
        sides: [
          { speakers: [product.name], stance: "如果能完成一项由你主导且有用户反馈的交付，就有机会带走可验证的成长。" },
          { speakers: [investor.name], stance: "现金损失当月到账，期权变现时间未知。先核对团队现金和个人退出成本。" },
        ],
        crux: "能否先做一项真实交付并验证权责，再决定是否接受长期现金降幅？",
      },
      {
        title: "如何分辨主导权和额外负担？",
        sides: [
          { speakers: [product.name], stance: "看清谁能定优先级，谁能验收，你能否接触用户并拿到结果。" },
          { speakers: [worker.name], stance: "看排班和临时任务。决策名义上给你，琐事也可能全落到你身上。" },
        ],
        crux: "试合作时同时记录决策权限和实际工时，并把试跑结果写进新约定。",
      },
    ],
    consensuses: [
      "先试合作：四周内选一项真实交付，明确交付范围、时间和结束条件。",
      "期权按零参与现金预算，先看固定收入和个人缓冲期。",
      "记录真实决策权、工时和回补条件，再讨论全职。",
    ],
    questions: [
      "能找一项什么样的真实交付来同时验证合作方式和业务需求？",
      "如果公司仍无法提供现金线索，手里的缓冲时间够不够承受离职？",
    ],
    route: moderator,
  },
  created_at: "",
  updated_at: "",
  finished_at: null,
};
