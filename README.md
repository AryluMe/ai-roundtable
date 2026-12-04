# AI 圆桌讨论室

把一个问题交给 2–6 个不同视角的 AI 席位。看他们各自发言、互相回应，也可以亲自入座。Python 后端使用标准库，会议、分享快照和蒸馏角色保存在本机 SQLite。

- 浅色陶瓷与深色黑曜石圆桌支持移动端、独立悬浮窗、分歧连线和共识视角。
- 用观点速览浏览发言，点开正文或 @ 席位继续追问。主持总结并排呈现分歧双方。
- 提供辩论、决策、红队找茬、创意碰撞四种模式，支持 1–4 轮、三档深度、多会议室、暂停续跑和失败重试。
- 支持网页正文与文本素材、可选联网检索和图片解读。可导出 Markdown、复制精华或生成只读分享页。

## 实拍

| 浅色 · 分歧 | 深色 · VS 总结 |
| --- | --- |
| ![浅色圆桌分歧](docs/screenshots/desktop-light-stage.png) | ![深色主持总结](docs/screenshots/desktop-dark-summary.png) |

| 浅色 · 共识 | 手机端 · 竖圆桌 |
| --- | --- |
| ![浅色圆桌共识](docs/screenshots/desktop-light-consensus.png) | <img src="docs/screenshots/mobile-light-stage.png" alt="手机端竖圆桌" width="240"> |

图片来自本机运行的内置精选演示样片，内容为合成示例。

## 三步启动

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

3. 启动后打开 [本机圆桌](http://127.1:8765)，点击「精选演示样片」。演示无需模型配置。

   ```sh
   python server.py
   ```

`127.1` 是 IPv4 回环地址的短写。服务默认绑定回环地址的 `8765` 端口。可用 `--host`、`--port` 或环境变量 `HOST`、`PORT` 修改。使用 `ROUNDTABLE_DATA_DIR` 可更改默认的 `data/` 目录。

## 配置讨论模型

把 `.env.example` 复制为 `.env`，填入配置后重启服务。只配置一个模型时，主持人与各席位默认共用该模型。

**DeepSeek**（将空白的 key 值补上）

```dotenv
OPENAI_API_KEY=
OPENAI_BASE_URL=https://api.deepseek.com/v1
DEFAULT_MODEL=deepseek-flash
```

[DeepSeek 模型文档](https://api-docs.deepseek.com/quick_start/pricing/)

**本机 Ollama**（先运行 `ollama pull qwen3:8b` 并确保 Ollama 服务已启动）

```dotenv
OPENAI_API_KEY=
OPENAI_BASE_URL=http://127.1:11434/v1
DEFAULT_MODEL=qwen3:8b
```

[Ollama 兼容接口文档](https://docs.ollama.com/api/openai-compatibility)

其他 OpenAI-Compatible 服务可填入对应的 HTTPS Base URL 与模型 ID，包括 OpenAI、OpenRouter、硅基流动、火山方舟和阿里百炼。支持 `OPENAI_API_BASE` 和 `OPENAI_MODEL` 作为常见别名。接口需支持 Chat Completions。

**多模型混搭**（将 `config.example.json` 复制为 `config.json`）

- 示例将本机 Ollama 设为全桌默认模型，通过 `seat_routes` 给苏格拉底指定 DeepSeek，给资深产品经理指定本机模型。
- 为远程模型设置其 `key_env` 所引用的变量，如在 `.env` 填写 `DEEPSEEK_API_KEY`。也可在开会前为各席位单独选择已配置的模型。
- 文件中的 `default_route` 决定默认入口。配置了 `.env` 模型时，可用 `default` 引用该入口。

## 可选能力与数据边界

- **网页素材**只提取公开 HTTP(S) 网页文字。登录后内容、脚本渲染页面和非文本内容可能无法读取。
- **联网检索**需要 `.env` 中的 `TAVILY_API_KEY`，且需在该场会议或蒸馏任务中打开开关。查询会发送到 Tavily。
- **图片识读**需要设置 `ROUNDTABLE_VISION_ROUTE` 为支持图片输入的已配置模型路由 ID。提交图片会把图片发送到该模型。
- **模型调用**会把议题、素材和相关对话发送给所选服务。云端模型、视觉和检索提供方可能收费。出现故障时使用原配置重试。
- **自托管**默认供本机单用户使用。对其他设备开放 HTTP 入口前，请通过可信私网或带身份验证的代理限制访问。分享链接由本机服务托管，读者需要能访问该地址。分享页是可撤回的静态快照。
- **角色说明** 内置人物与自定义蒸馏席位均基于公开资料提炼的模拟思考框架视角，不代表人物本人观点。自定义角色可进一步使用你输入的材料。模型输出可能出错，请自行核对。

## 开发

```sh
python -m unittest discover -s tests
node --test
npm run build
```

## English

AI Roundtable is a self-hosted discussion room for two to six AI perspectives and optional human participation. The server uses only the Python standard library. Build the React frontend with `npm ci && npm run build`, then run `python server.py`. The interactive sample works without credentials. Configure your own OpenAI-compatible model or Ollama for live discussions. Persona simulations are independent of the people whose public work inspired them.

[MIT License](LICENSE)
