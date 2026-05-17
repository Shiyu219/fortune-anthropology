# 招财祈福 · 互动体验

Vite + React 前端，AI 文案与签文通过 `/api/chat` 代理（本地 Express 或 Cloudflare Pages Functions）。

## 本地开发

```bash
npm install
cp .env.example .env   # 填写 OPENAI_API_KEY（仅本地 Express 使用）
npm start              # Express :3001 + Vite :5173，/api 由 Vite 代理到本地服务
```

仅前端：

```bash
npm run dev
```

仅本地 API 代理（需已配置 `server/config.js` 或环境变量）：

```bash
npm run server
```

健康检查：

- 本地：`http://127.0.0.1:3001/api/health`
- Cloudflare：`https://<你的域名>/api/health`

## 构建

```bash
npm run build
```

产物在 `dist/`，静态资源（场景图）来自 `public/images/`。

## 部署到 Cloudflare Pages

### 构建配置

| 项 | 值 |
|----|-----|
| Build command | `npm run build` |
| Build output directory | `dist` |
| Node.js version | 18 或 20 |

### 环境变量（Dashboard → Settings → Environment variables）

在 **Production** 与 **Preview** 中配置（不要写入前端、不要提交到 Git）：

```
OPENAI_API_KEY=你的真实key
OPENAI_BASE_URL=https://api.openai-next.com
```

线上请求路径：

```
浏览器 → POST /api/chat → functions/api/chat.ts → OPENAI_BASE_URL/v1/chat/completions
```

`functions/api/health.ts` 提供健康检查：`{ "ok": true, "runtime": "cloudflare-pages-functions" }`。

### 安全说明

- **不要** 使用 `VITE_OPENAI_API_KEY` 或在前端暴露 Key。
- `.env` 已在 `.gitignore` 中，勿提交到 GitHub。
- `server/config.js` 仅用于本地 Express，已忽略版本控制。

## API 阶段（stage）

`POST /api/chat` JSON body 中的 `stage`：

| stage | 说明 |
|-------|------|
| `scene-copy` | 场景互动文案 |
| `revelation` | 财神签文（默认） |
| `wish-response` / `follow-up` / `share-card` | 与 revelation 相同签文逻辑（预留兼容） |

响应格式与 `src/api/chat.ts` 一致。
