<h1 align="center">AI 圆桌讨论室</h1>

<p align="center">
同一个问题，听腻了四平八稳的回答？把苏格拉底、庄子、马斯克和卡帕西拉到一张立体圆桌上，让他们当面挑刺。你也能入座，直接 @ 任何一席追问。
</p>

<p align="center">
<kbd>MIT</kbd> &nbsp; <kbd>Zero Python Deps</kbd> &nbsp; <kbd>OpenAI-Compatible &amp; Ollama</kbd> &nbsp; <kbd>Free Interactive Demo</kbd>
</p>

<p align="center"><strong>为什么我们一不上班就会焦虑？</strong> 庄子和马斯克先吵了起来。</p>

<p align="center">
<a href="docs/screenshots/01-roundtable-clash.png"><img src="docs/screenshots/01-roundtable-clash.png" alt="为什么我们一不上班就会焦虑？庄子与马斯克在四席陶瓷圆桌交锋，下方展示分歧速览。" width="1100"></a>
</p>

<p align="center"><a href="#三步开局">三步开局，免 Key 试玩</a> · <a href="#配置模型">接入自己的模型</a></p>

## 能玩出什么火花？

| 一键上桌 | 他们会在哪儿吵起来？ |
| --- | --- |
| **不上班焦虑局** · 辩论 | 「不用打卡，为什么反而慌？」庄子想把评分表揉了，马斯克想用修椅子做个对照。苏格拉底追问谁在打分，一线打工人把房租账单放到桌上。 |
| **AGI 造神辩论局** · 辩论 | 「AGI 真会来，还是科技圈的一场造神？」马斯克、卡帕西和伊利亚各拿一个证据，苏格拉底先让他们说清楚怎样才算 AGI。 |
| **AI 时代红队局** · 红队找茬 | 「我们高估了哪项不可替代的能力？」黄仁勋、卡帕西、约翰·卡马克和资深产品经理挑一项工作拆给你看，模型能做到哪一步，出了错又该谁接手。 |
| **社区老书店脑洞局** · 创意碰撞 | 「70 平米老书店快倒闭，怎么让年轻人周末还想来？」庄子和尼采拆掉旧想法，资深产品经理找回访理由，冷酷投资人问两个周末能试出什么。 |

「不上班焦虑局」已内置完整两轮。其余题目可一键填入议题、背景和席位，接入模型后开聊。

## 一张桌子，六种玩法

### 立体圆桌 · 看清谁在跟谁交锋

在样片里点开分歧弧线，桌心会切换到该组争点，下面展开双方观点。切到「共识」看绿色连线，或打开独立悬浮窗。手机端是竖椭圆，点席位同样能打开速览、跳到全文。[查看庄子与马斯克的分歧](docs/screenshots/01-roundtable-clash.png)

[![手机端四席竖椭圆圆桌](docs/screenshots/06-mobile-roundtable.png)](docs/screenshots/06-mobile-roundtable.png)

### 主持人 · 开场留白，收场追到卡点

主持人先请各席拿出解释、例子和反例，再让席位回应彼此。总结把双方论点并排，并追问一个可以分开两种解释的问题。

[![深色主持总结：庄子对马斯克、苏格拉底对一线打工人](docs/screenshots/02-moderator-vs-summary.png)](docs/screenshots/02-moderator-vs-summary.png)

### 角色库与蒸馏 · 一张桌坐得下几种脑回路

哲学圆桌、科技与工程、现实与产品共 17 席。你可以从 4 套顾问团开局，也可以在「角色蒸馏」填入人物与关注点，编辑生成的思考框架、表达习惯和盲点，再存到「我的蒸馏」。

[![角色蒸馏表单：以查理·芒格的公开思想为例](docs/screenshots/05-persona-distill.png)](docs/screenshots/05-persona-distill.png)

### 混搭模型 · 给每席分配自己的模型

给苏格拉底分配 DeepSeek，让庄子接本机 Ollama，主持人再选一条路由。也可以只配一个模型，让全桌共用。图中用本地配置演示模型分配控件。

[![选席、顾问团、角色分组与各席模型选择](docs/screenshots/03-compose-arena.png)](docs/screenshots/03-compose-arena.png)

### 轮到你 · 真人入座和点名追问

可选辩论、决策、红队找茬、创意碰撞，搭配 1–4 轮和极速、均衡、深度三档。想听完整辩论就旁观，想插话就切到「圆桌共聊」。看到不服的观点，点「@ 回复」带上对象，原有草稿会保留。

[![中立开场、交锋和呼应徽标、查看思考与 @ 回复](docs/screenshots/04-turns-and-opening.png)](docs/screenshots/04-turns-and-opening.png)

### 带资料来 · 把讨论结果带走

粘贴公开网页、上传文本，配好相应服务后还可识图或联网检索。讨论可暂停、续跑及重试失败席位。收场后，从「分享导出」复制精华或 Markdown，也能生成可撤回的静态快照。[查看开局设置](docs/screenshots/03-compose-arena.png) · [查看总结](docs/screenshots/02-moderator-vs-summary.png)

## 三步开局

需要 Python 3.11+、Node.js 22.12+ 和 npm。

1. 获取源码。

   ```sh
   git clone https://github.com/AryluMe/ai-roundtable.git
   cd ai-roundtable
   ```

2. 安装前端依赖并构建。

   ```sh
   npm ci
   npm run build
   ```

3. 启动，打开[本机圆桌](http://127.1:8765)，点「精选演示样片」。试玩无需模型配置。

   ```sh
   python server.py
   ```

服务默认监听 IPv4 回环地址的 `8765` 端口。`127.1` 是回环地址短写。可用 `--host`、`--port` 或 `HOST`、`PORT` 修改绑定，`ROUNDTABLE_DATA_DIR` 可修改默认数据目录。

## 配置模型

把 `.env.example` 复制为 `.env`，写入配置后重启服务。填一个模型，主持人与所有席位即可共用。

**DeepSeek**（补上你的 Key）

```dotenv
OPENAI_API_KEY=
OPENAI_BASE_URL=https://api.deepseek.com/v1
DEFAULT_MODEL=deepseek-flash
```

**本机 Ollama**（先执行 `ollama pull qwen3:8b`，启动 Ollama 服务）

```dotenv
OPENAI_API_KEY=
OPENAI_BASE_URL=http://127.1:11434/v1
DEFAULT_MODEL=qwen3:8b
```

**多模型混搭**：把 `config.example.json` 复制为 `config.json`。模板默认使用本机 Ollama，把苏格拉底分配到 DeepSeek，把资深产品经理分配到本机模型。给远端路由设置 `key_env` 引用的变量，例如 `DEEPSEEK_API_KEY`。开局也能手动切换任一席位和主持人的模型。

其他服务可填入支持 OpenAI Chat Completions 的 HTTPS Base URL 与模型 ID。`OPENAI_API_BASE` 和 `OPENAI_MODEL` 也可用作别名。[DeepSeek 模型文档](https://api-docs.deepseek.com/quick_start/pricing/) · [Ollama 兼容接口文档](https://docs.ollama.com/api/openai-compatibility)

## 透明边界

- **样片**是手写合成内容。「查看思考」展示样片里的推演说明。内置人物与自定义蒸馏席位均基于公开资料提炼的模拟思考框架视角，不代表人物本人观点。
- **模型与数据**：会议、快照和蒸馏角色保存在本机 SQLite。发起模型请求时，相关议题、素材和对话会发送给所选模型服务。云端模型和检索可能收费。
- **可选能力**：公开网页提取支持可直接读取的文本页面。联网检索需配置 `TAVILY_API_KEY` 并打开开关。图片识读需将 `ROUNDTABLE_VISION_ROUTE` 指向支持图片输入的路由。配置不可用时，页面会给出提示。
- **分享**：链接由本机服务托管，读者需要能访问此地址。默认供本机单用户使用。开放给其他设备前，请通过可信私网或带身份验证的代理限制访问。

## English Summary

AI Roundtable is a self-hosted discussion room for two to six AI perspectives, with optional human participation. Switch between clashes and consensus on a visual table, assign different OpenAI-compatible models or Ollama to individual seats, and export the discussion to Markdown. The scripted interactive sample needs no key. The Python server uses only the standard library.

[MIT License](LICENSE)
