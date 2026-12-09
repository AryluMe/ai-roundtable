<h1 align="center">AI 圆桌讨论室 · AI Roundtable</h1>

<p align="center">
问单个 AI 久了，你会发现它太爱顺着你说话了，哪怕让它挑刺，最后也要端水收尾。<br>
所以我做了张立体圆桌，把马斯克、黄仁勋、特朗普、童锦程、峰哥、庄子拉到一块儿当面互怼，顺手也给你留了个座位。
</p>

<p align="center">
<kbd>MIT</kbd> &nbsp; <kbd>零第三方 Python 依赖</kbd> &nbsp; <kbd>支持 OpenAI 兼容接口 &amp; Ollama</kbd> &nbsp; <kbd>没 Key 也能先玩样片</kbd>
</p>

<p align="center">
<a href="docs/screenshots/01-roundtable-clash.png"><img src="docs/screenshots/01-roundtable-clash.png" alt="中国人为什么不上班就会焦虑？庄子与马斯克在四席陶瓷圆桌交锋" width="1100"></a><br>
<sub>内置演示局：《中国人为什么不上班就会焦虑？》苏格拉底、庄子、马斯克、峰哥刚坐下就吵起来了</sub>
</p>

<p align="center"><a href="#这玩意到底能干嘛">能拿来干嘛</a> · <a href="#为什么不只是套壳扮演">灵感与灵魂</a> · <a href="#3-分钟跑起来没-key-也能先逛">3 分钟本地跑起来</a> · <a href="#接上自己的模型">接 DeepSeek / Ollama</a></p>

---

## 为什么不只是套壳扮演？

这个项目的灵感最初来自花叔开源的 [`nuwa-skill`](https://github.com/alchaincyf/nuwa-skill)（女娲造人术）。

很多人玩 AI 角色扮演，玩两句就腻了，因为普通提示词只学了个腔调，满嘴口头禅，骨子里还是同一个温顺的 AI。在这里，我们把每个人物拆成两层放上圆桌：
- **有“魂”**：每个人带着各自真实的思考维度、判断顺序和自带盲点（比如峰哥先翻账本看普通人退路，童锦程直接聊恋爱实话和真心分寸，庄子拆掉评价尺子，马斯克算反馈回路，特朗普盯条件底牌）。
- **有“声”**：保留自然的大白话节奏，压掉机械八股，而且首轮独立破题、第二轮点名互杠，真能吵出立场冲突。

你可以随时用内置的**「角色蒸馏」**功能，填上任何你想请教的人物或领域视角，现场提炼出他看问题的框架与盲点，直接存进本地角色库上桌。

---

## 这玩意到底能干嘛？

不只是图一乐看名人吵架，平时真能派上用场的场景有四种：

- **纠结拿不定主意（决策模式）**：跳槽、创业、大额消费、换城市，拉几个思路完全相反的人帮你算账、划止损线、给拍板条件。
- **看跨时空互怼 / 聊热点和感情（辩论模式）**：把热搜、社会话题、亲密关系里的拉扯丢上桌，看不同世界观当面拆台，比刷评论区过瘾。
- **想法落地前先挨顿毒打（红队找茬）**：写方案、做副业、谈暧昧对象之前，先让桌上的毒舌角色轮番泼冷水、挑漏洞、看清画饼。
- **思路卡壳时撞脑洞（创意碰撞）**：几套不同脑回路接力发散，帮你跳出自己固有的思考盲区。

### 内置的 5 个高话题开局模板（点一下就能开聊）

| 话题局 | 桌上阵容 | 聊什么 |
| --- | --- | --- |
| **彩礼与婚姻局**（辩论 · 已内置完整两轮样片） | 童锦程、峰哥、特朗普、第一性原理 | 《普通人结婚到底该不该要彩礼？》两边都是打工家庭刚凑够首付，先给面子还是先把钱说清楚，四位从人情、房贷、谈条件和底线账当面拆开聊。 |
| **不上班焦虑局**（辩论 · 已内置完整两轮样片） | 苏格拉底、庄子、马斯克、峰哥 | 《中国人为什么不上班就会焦虑？》庄子说鞭子一停站不稳，马斯克说人脑缺目标会空转，苏格拉底追问谁定的及格线，峰哥直接甩出房租和简历空窗。 |
| **情感识人防画饼局**（红队找茬） | 童锦程、峰哥、黄仁勋、庄子 | 暧昧期嘴上很甜、情绪价值拉满就是不给名分？拉这四位一起拆穿画饼套路、看清真心还是养鱼、什么时候该及时止损。 |
| **科技顶流辩论局**（辩论） | 马斯克、特朗普、卡帕西、伊利亚 | AGI 到底会不会来，还是硅谷包装出来的最大造神故事？算力派、工程派、研究派和商业博弈派当面互拆。 |
| **大厂 vs 单干决策局**（决策） | 黄仁勋、马斯克、特朗普、峰哥 | 存了点钱，该留在大厂苟着拿稳定工资，还是拉个小团队出来搏一把？现场帮你算现金流、试水门槛和退路。 |

其中**「彩礼与婚姻局」**（童锦程 × 峰哥 × 特朗普 × 第一性原理）与**「不上班焦虑局」**均已内置完整可交互样片，不填任何 API Key 就能把圆桌分歧、长发言交锋、深色总结和共识连线全点一遍；内置 20 个席位与多模型编排 Prompt 也已同步改成平时聊天的大白话风格，尽量去掉 AI 套话和生造词。

---

## 桌上的核心玩法

### 立体圆桌：谁在杠谁，看图就懂
聊长了最烦翻几千字记录找重点。点顶上的「分歧」，桌上直接连出红蓝弧线标清双方立场；切到「共识」看绿色连线。翻正文时右下角有悬浮圆桌窗随时对照，手机端也会自动排成竖椭圆。

<p align="center">
<a href="docs/screenshots/07-mobile-caili-roundtable.png"><img src="docs/screenshots/07-mobile-caili-roundtable.png" alt="手机端彩礼与婚姻局圆桌分歧连线" width="240"></a>
<a href="docs/screenshots/08-mobile-caili-turns.png"><img src="docs/screenshots/08-mobile-caili-turns.png" alt="手机端人物发言与去AI味对话" width="240"></a>
<a href="docs/screenshots/09-mobile-caili-summary-dark.png"><img src="docs/screenshots/09-mobile-caili-summary-dark.png" alt="手机端深色模式主持人收敛总结" width="240"></a>
</p>

<p align="center">
更多手机实机界面：<a href="docs/screenshots/10-mobile-caili-consensus.png">绿色共识视角</a> · <a href="docs/screenshots/11-mobile-caili-models.png">婚恋彩礼局与底模分配</a> · <a href="docs/screenshots/12-mobile-caili-topic.png">免 Key 样片切换与议题</a> · <a href="docs/screenshots/06-mobile-roundtable.png">不上班焦虑局竖椭圆圆桌</a>
</p>

### 主持人：开场不带节奏，收场直接摆 VS 擂台
主持人先给中立切口让各席各自破题，收尾不写敷衍的“综上所述”，而是把吵得最凶的矛盾排成左右 **VS 擂台**，底下直接戳出「真正卡点」和留给你的思考题。

<p align="center">
<a href="docs/screenshots/02-moderator-vs-summary.png"><img src="docs/screenshots/02-moderator-vs-summary.png" alt="深色黑曜石主持人总结与两组 VS 擂台" width="960"></a>
</p>

### 20 个内置视角 + 每席混搭不同模型
内置哲学圆桌、科技与商业、现实与人间三组共 **20 个视角**（含马斯克、黄仁勋、特朗普、童锦程、峰哥、庄子、苏格拉底、卡帕西等）与 **4 套一键顾问团**。每个座位都能单独绑不同模型——比如苏格拉底跑 DeepSeek、庄子跑电脑上免费的 Ollama，看不同大模型套上不同灵魂谁说服谁；只填一个模型也会自动全桌共用。

<p align="center">
<a href="docs/screenshots/03-compose-arena.png"><img src="docs/screenshots/03-compose-arena.png" alt="选席、顾问团与各席独立模型配置" width="960"></a>
</p>

### 4 种模式、1–4 轮、随时入座 `@ 回复`
支持辩论、决策、红队找茬、创意碰撞四种模式，1 到 4 轮和极速 / 均衡 / 深度三档自由选。想吃瓜就旁观，手痒了切「圆桌共聊」坐上桌，看到哪句不服直接点 **`@ 回复`** 怼回去（不清空已有草稿）。长发言默认收成精简速览，想看推理过程再点开「查看思考」。

<p align="center">
<a href="docs/screenshots/04-turns-and-opening.png"><img src="docs/screenshots/04-turns-and-opening.png" alt="主持人中立开场、角色交锋徽标与查看思考" width="960"></a>
</p>

### 站内一键「角色蒸馏」
觉得内置 20 个角色还不够玩？点「角色蒸馏」，填个人名和你想聚焦的角度（比如查理·芒格，或者任何你想请教的专家/视角），现场蒸馏出一套带思考模型、说话习惯和盲点的角色卡存进本地，以后随时拉上桌。

<p align="center">
<a href="docs/screenshots/05-persona-distill.png"><img src="docs/screenshots/05-persona-distill.png" alt="以查理·芒格为例的站内角色蒸馏表单" width="960"></a>
</p>

### 喂素材、控进度、导复盘
- 支持贴公开网页链接抽正文、上传文本文件，配好对应服务后也能识图和开联网查资料；
- 支持多会议室并行、随时暂停和断点续跑，哪一席抽风了可以直接单席重试；
- 散会后一键复制精华总结、导出完整 Markdown，或者生成可随时撤回的只读静态分享页。

---

## 3 分钟跑起来（没 Key 也能先逛）

环境要求：Python 3.11+、Node.js 22.12+、npm。后端只用 Python 标准库，**不需要 `pip install` 任何依赖**。

```sh
# 1. 拉下代码
git clone https://github.com/AryluMe/ai-roundtable.git
cd ai-roundtable

# 2. 构建前端
npm ci
npm run build

# 3. 启动本地服务
python server.py
```

启动后浏览器打开终端打印出的本机地址（默认端口 `8765`），点右上角**「精选演示样片」**（或直接打开 `/#demo`）就能免配置切换体验**「彩礼与婚姻局」**与**「不上班焦虑局」**两套内置样片。

> 可用 `--host`、`--port` 或环境变量 `HOST`、`PORT` 改监听地址；本地 SQLite 数据默认存在 `data/`，可用 `ROUNDTABLE_DATA_DIR` 修改。

---

## 接上自己的模型

把 `.env.example` 复制为 `.env`，填入配置后重启 `python server.py` 即可开新局。

### 接 DeepSeek（或任意 OpenAI 兼容接口）

```dotenv
OPENAI_API_KEY=你的Key
OPENAI_BASE_URL=https://api.deepseek.com/v1
DEFAULT_MODEL=deepseek-chat
```

OpenAI、OpenRouter、硅基流动、火山方舟、阿里百炼等支持 Chat Completions 的服务都可以直接填对应的 HTTPS Base URL 和模型 ID（也兼容 `OPENAI_API_BASE`、`OPENAI_MODEL`）。

### 接电脑上免费的本地 Ollama

先拉一个本地模型（如 `ollama pull qwen3:8b`）并启动 Ollama，将 `OPENAI_BASE_URL` 指向本机 Ollama 兼容接口（默认 `11434` 端口 `/v1`）：

```dotenv
OPENAI_API_KEY=
OPENAI_BASE_URL=http://127.1:11434/v1
DEFAULT_MODEL=qwen3:8b
```

### 多模型混搭（每席单独选模型）

把 `config.example.json` 复制为 `config.json`，按模板配好多个路由和对应 `key_env`（如在 `.env` 补上 `DEEPSEEK_API_KEY`），开局就能在面板里给每个座位和主持人分别指定不同模型。

---

## 说明与边界

- **灵感致谢**：人物认知蒸馏思路受花叔开源项目 [`nuwa-skill`](https://github.com/alchaincyf/nuwa-skill) 启发；内置人物与自定义蒸馏席位均基于公开资料提炼的模拟思考视角，不代表人物本人观点，模型输出仍需自行核对。
- **本地存储与计费**：会议记录、蒸馏角色和分享快照都保存在本机 SQLite。发起讨论时，议题、素材与对话上下文会发送至你所选的模型服务；云端模型、可选识图与联网检索按对应服务商计费。
- **可选能力**：网页素材只提取公开可访问的文本页面；联网检索需在 `.env` 配置 `TAVILY_API_KEY` 并手动开启；图片识读需将 `ROUNDTABLE_VISION_ROUTE` 指向支持图片输入的模型路由。
- **默认单用户**：服务默认面向本机单用户使用，只读分享页由本机托管；如要暴露给其他设备，请放在可信私网或带鉴权的反代后面。

---

## 开发测试

```sh
python -m unittest discover -s tests
node --test
npm run build
```

## English Summary

**AI Roundtable** is a self-hosted multi-perspective AI discussion room (2–6 seats plus optional human participation), inspired by the persona-distillation approach of `nuwa-skill`. Watch distinct cognitive frameworks debate, pressure-test decisions, or red-team ideas on a visual roundtable, assign different OpenAI-compatible models or local Ollama per seat, distill custom personas on the fly, and export Markdown summaries. The Python backend uses only the standard library, and the built-in interactive demo works without any API key.

[MIT License](LICENSE)
