# service-agent

极限飞盘规则客服。对话由大模型生成，规则检索走本地向量库，会话记录存在 PostgreSQL。

## 用了什么

| 用途       | 组件                                                                             | 默认值                                           |
| ---------- | -------------------------------------------------------------------------------- | ------------------------------------------------ |
| 对话模型   | [OpenRouter](https://openrouter.ai) 上的百度文心，经 LangChain `ChatOpenAI` 调用 | `baidu/ernie-5.5-flash-preview:free`             |
| 向量模型   | 本地 [Ollama](https://ollama.com)                                                | `bge-m3`，地址 `http://localhost:11434`          |
| 业务数据库 | [PostgreSQL](https://www.postgresql.org)                                         | `localhost:5432`，库名 `serviceAgent`            |
| 向量数据库 | [Qdrant](https://qdrant.tech)                                                    | `http://127.0.0.1:6333`，集合名 `knowledge_base` |

PostgreSQL 存两件事：聊天线程和消息（表 `thread`、`message`），以及 LangGraph 的对话检查点（进程启动时由 `PostgresSaver.setup()` 自动建表）。Qdrant 只存知识库向量，文档来自 `src/knowledge-base` 下的 PDF。

## 环境要求

- Node.js 20+
- PostgreSQL 14+
- Qdrant（本地 Docker 即可）
- Ollama，并已拉取 `bge-m3`
- 一个 OpenRouter API Key

## 安装

```bash
npm install
```

复制环境变量并填上自己的值：

```bash
# .env
API_KEY=你的 OpenRouter API Key
BASE_URL=https://openrouter.ai/api/v1
MODEL=baidu/ernie-5.5-flash-preview:free

DATABASE_URL=postgresql://postgres:你的密码@localhost:5432/serviceAgent

QDRANT_URL=http://127.0.0.1:6333

PORT=3000
NODE_ENV=development
```

`MODEL` 可以换成 OpenRouter 上其他兼容 OpenAI Chat Completions 的模型。换模型只改这一项，代码不用动。

可选：需要 [LangSmith](https://smith.langchain.com) 追踪时再加 `LANGSMITH_TRACING`、`LANGSMITH_ENDPOINT`、`LANGSMITH_API_KEY`。不配也能正常对话。

## 准备数据库

创建库和业务表。检查点相关的表不用手写，应用启动时会自动创建。

```sql
CREATE DATABASE "serviceAgent";

\c serviceAgent

CREATE TABLE thread (
    thread_id TEXT PRIMARY KEY,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE message (
    id BIGSERIAL PRIMARY KEY,
    thread_id TEXT NOT NULL REFERENCES thread (thread_id),
    role TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

启动 Qdrant：

```bash
docker run -p 6333:6333 -p 6334:6334 qdrant/qdrant
```

拉取向量模型并确认 Ollama 在跑：

```bash
ollama pull bge-m3
ollama serve
```

把 PDF 规则文档放进 `src/knowledge-base/`，然后构建一次索引（写入 Qdrant 集合 `knowledge_base`）：

```bash
npx tsx src/knowledge-base/indexer.ts
```

## 启动

```bash
npm run dev
```

浏览器打开 [http://localhost:3000](http://localhost:3000)。

知识库检索在代码里固定连 `http://127.0.0.1:6333`。本机 Qdrant 用上面的 Docker 命令即可；改成远程地址时要同时改 `.env` 里的 `QDRANT_URL` 和 `src/tools/knowledge-search.ts`。
