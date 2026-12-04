<h1 align="center">AI 圆桌讨论室 · AI Roundtable</h1>

<p align="center">
问单个 AI 久了就会发现，它太爱哄着你说话了，哪怕让它挑刺，最后也总要端水收尾。<br>
所以我做了张立体圆桌，把苏格拉底、庄子、马斯克、卡帕西拉到一块儿当面互怼，顺手也给你留了个座位。
</p>

<p align="center">
<kbd>MIT</kbd> &nbsp; <kbd>零第三方 Python 依赖</kbd> &nbsp; <kbd>支持 OpenAI 兼容接口 &amp; Ollama</kbd> &nbsp; <kbd>没 Key 也能先玩样片</kbd>
</p>

<p align="center">
<a href="docs/screenshots/01-roundtable-clash.png"><img src="docs/screenshots/01-roundtable-clash.png" alt="为什么我们一不上班就会焦虑？庄子与马斯克在四席陶瓷圆桌交锋" width="1100"></a><br>
<sub>内置演示局：《为什么我们一不上班就会焦虑？》庄子和马斯克刚坐下就先杠起来了</sub>
</p>

<p align="center"><a href="#3-分钟跑起来没-key-也能先逛">3 分钟本地跑起来</a> · <a href="#接上自己的模型">接 DeepSeek / Ollama</a> · <a href="#说明与边界">说明与边界</a></p>

---

## 这张桌子能聊出什么火花？

开局直接内置了几个挺上头的跨界局，点一下就能自动填好题目、背景和席位：

| 开局模板 | 桌上坐了谁 | 上桌之后会发生什么 |
| --- | --- | --- |
| **不上班焦虑局**（辩论 · 已内置完整两轮样片） | 苏格拉底、庄子、马斯克、一线打工人 | 庄子说发条拧久了松一寸你就以为表坏了，马斯克反驳大脑没目标本来就会慌，苏格拉底追问谁替你定的及格线，打工人直接把房租账单拍桌上。 |
| **AGI 造神辩论局**（辩论） | 马斯克、卡帕西、伊利亚、苏格拉底 | 三位科技圈主角各自拿工程和算力证据互拆，苏格拉底先让他们把“什么才算 AGI”讲明白再吵。 |
| **AI 时代红队局**（红队找茬） | 黄仁勋、卡帕西、约翰·卡马克、资深产品经理 | 专门拿来做压力测试：挑一项你觉得稳了的能力拆到底，看看模型能做到哪一步、真翻车了谁接盘。 |
| **社区老书店脑洞局**（创意碰撞） | 庄子、尼采、资深产品经理、冷酷投资人 | 70 平快倒闭的老书店怎么救？哲学家拆掉老思路，产品经理找回访理由，投资人现场算两个周末能不能试出结果。 |

其中**「不上班焦虑局」**已经做成零 Key 可点交互样片，跑起来就能直接点开圆桌、看分歧弧线、切深色总结，不用先填任何账号。

---

## 平时自己玩，最爽的几个地方

### 1. 谁跟谁在吵，一眼看圆桌就行
聊长了最烦翻几千字记录找重点。点一下顶上的「分歧」，桌上直接拉出红蓝弧线标出交锋双方，桌心跟着切焦点、下面展开精简对照；切到「共识」能看绿色连线。翻正文时右下角还有独立悬浮圆桌窗，手机端也会自动排成竖椭圆。

<p align="center">
<a href="docs/screenshots/06-mobile-roundtable.png"><img src="docs/screenshots/06-mobile-roundtable.png" alt="手机端竖椭圆圆桌与绿色共识连线" width="280"></a>
</p>

### 2. 主持人开场不带节奏，收场直接摆 VS 擂台
主持人先给开放切口让各席独立破题，后面再互相点名反驳。收场不是敷衍写一段“综上所述”，而是把吵得最凶的矛盾排成左右 **VS 擂台**，底下直接标出「真正卡点」和留给你的问题。

<p align="center">
<a href="docs/screenshots/02-moderator-vs-summary.png"><img src="docs/screenshots/02-moderator-vs-summary.png" alt="深色黑曜石主持人总结与两组 VS 擂台" width="960"></a>
</p>

### 3. 每个座位都能混搭不同模型
你可以让苏格拉底跑 DeepSeek、庄子跑电脑上免费的本地 Ollama，主持人再单配一个模型，看不同大模型套上不同脑回路之后谁能说服谁。懒得折腾也行，只填一个模型，全桌和主持人自动共用。

<p align="center">
<a href="docs/screenshots/03-compose-arena.png"><img src="docs/screenshots/03-compose-arena.png" alt="选席、顾问团与各席独立模型配置" width="960"></a>
</p>

### 4. 四种模式、轮次深度随便调，手痒了随时入座插话
支持**辩论 / 决策 / 红队找茬 / 创意碰撞**四种模式，1 到 4 轮、极速 / 均衡 / 深度三档自由选。想看戏就旁观，看到哪句不服气就切「圆桌共聊」坐上桌，点一下卡片上的 **`@ 回复`** 直接带对象追问，原本写了一半的草稿也不会丢。长发言默认收成精简速览，想看推理过程点开「查看思考」就行。

<p align="center">
<a href="docs/screenshots/04-turns-and-opening.png"><img src="docs/screenshots/04-turns-and-opening.png" alt="主持人中立开场、角色交锋徽标与查看思考" width="960"></a>
</p>

### 5. 内置 17 个视角，不够玩还能现场「蒸馏」新角色
内置哲学圆桌、科技与工程、现实与产品三组共 17 个视角，以及 4 套一键顾问团。想把查理·芒格或者任何你喜欢的思考视角拉上桌？点开「角色蒸馏」，填上名字和关注点，现场生成思考框架、说话习惯和盲点，微调完存进本地就能随时上桌。

<p align="center">
<a href="docs/screenshots/05-persona-distill.png"><img src="docs/screenshots/05-persona-distill.png" alt="以查理·芒格为例的站内角色蒸馏表单" width="960"></a>
</p>

### 6. 带素材上桌，聊完也能干净带走
- 可以贴公开网页链接抽正文、上传文本文件，配好对应服务后也能识图或开联网查资料；
- 支持多会议室并行、随时暂停和断点续跑，某个席位网络抽风可以单席重试；
- 散会后一键复制精华总结、导出 Markdown，或者生成可随时撤回的只读静态分享页。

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

启动后浏览器打开终端打印出的本机地址（默认端口 `8765`），点右上角**「精选演示样片」**就能免配置直接玩上面那局不上班焦虑局。

> 端口默认 `8765`，可用 `--host`、`--port` 或环境变量 `HOST`、`PORT` 修改；本地 SQLite 数据默认放在 `data/`，可用 `ROUNDTABLE_DATA_DIR` 改路径。

---

## 接上自己的模型

把 `.env.example` 复制一份改名为 `.env`，填好配置重启 `python server.py` 就能开自己的新局。

### 方式 A：接 DeepSeek（或其他 OpenAI 兼容接口）

```dotenv
OPENAI_API_KEY=你的Key
OPENAI_BASE_URL=https://api.deepseek.com/v1
DEFAULT_MODEL=deepseek-flash
```

OpenAI、OpenRouter、硅基流动、火山方舟、阿里百炼等支持 Chat Completions 的服务都可以直接填对应的 HTTPS Base URL 和模型名（也兼容 `OPENAI_API_BASE`、`OPENAI_MODEL`）。

### 方式 B：接电脑上免费的本地 Ollama

先拉一个本地模型（例如 `ollama pull qwen3:8b`）并启动 Ollama，将 `OPENAI_BASE_URL` 指向你的本机 Ollama 兼容接口（默认 `11434` 端口 `/v1`，完整示例见 `config.example.json`）：

```dotenv
OPENAI_API_KEY=
OPENAI_BASE_URL=http://127.1:11434/v1
DEFAULT_MODEL=qwen3:8b
```

### 方式 C：多模型混搭（每席单独选模型）

把 `config.example.json` 复制为 `config.json`，按模板配好多个路由和对应的 `key_env`（比如把 `DEEPSEEK_API_KEY` 填进 `.env`），开局就能在面板里给每个座位和主持人分别指定不同模型。

---

## 说明与边界

- **本地保存**：会议记录、自定义角色和分享快照都存在你本机的 SQLite 数据库里。真正发起讨论时，议题、素材和对话上下文会发往你选的模型接口；云端模型及可选服务按对应服务商计费。
- **可选能力**：网页提取仅读取无需登录的公开文本页面；联网检索需在 `.env` 配置 `TAVILY_API_KEY` 并在当场手动打开开关；图片识读需将 `ROUNDTABLE_VISION_ROUTE` 指向支持视觉输入的模型路由。未配置时页面会明示，不会静默切接口。
- **角色与样片**：内置「不上班焦虑局」是手写合成的交互样片；所有内置人物与蒸馏席位均基于公开资料提炼的模拟思考视角，不代表人物本人观点，模型输出仍需自行核对。
- **部署安全**：默认面向本机单用户使用；只读分享页由本机服务托管。如需暴露到局域网或公网，请套在可信私网或带鉴权的反向代理后面。

---

## 开发测试

```sh
python -m unittest discover -s tests
node --test
npm run build
```

## English Summary

**AI Roundtable** is a self-hosted multi-perspective AI discussion room (2–6 seats plus optional human participation). Instead of a single polite chat box, watch different personas challenge each other on a visual roundtable, inspect clashes and consensus, assign different OpenAI-compatible models or local Ollama per seat, distill new custom personas, and export Markdown summaries. The Python backend uses only the standard library, and the built-in interactive demo works without any API key.

[MIT License](LICENSE)
