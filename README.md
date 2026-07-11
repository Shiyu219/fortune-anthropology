# Fortune Anthropology

An AI-powered interactive web experience exploring global wealth rituals, folk beliefs, and digital divination through immersive scenes, fortune interactions, and downloadable fortune cards.

> This project presents cultural and creative experiences. It does not provide financial, investment, or professional advice.

## Features

- Immersive cultural scenes and interactive rituals
- AI-generated scene copy and fortune responses
- Downloadable fortune cards
- A React frontend with local Express and Cloudflare Pages API options
- Server-side API-key handling so credentials are not exposed to the browser

## Technology

- React 18, TypeScript, and Vite
- Express for the local API proxy
- Cloudflare Pages Functions for deployment
- OpenAI-compatible chat-completions API

## Local development

Requirements: Node.js 20 or later and npm.

```bash
git clone https://github.com/Shiyu219/fortune-anthropology.git
cd fortune-anthropology
npm ci
cp .env.example .env
```

Add your local API configuration to `.env`, then run the frontend and API proxy:

```bash
npm start
```

The Express API runs on port 3001 and Vite runs on port 5173. Vite proxies `/api` requests to the local server.

Frontend only:

```bash
npm run dev
```

Local API proxy only:

```bash
npm run server
```

Health check: `http://127.0.0.1:3001/api/health`.

## Test and build

```bash
npm test
npm run build
```

The production build is written to `dist/`. Scene assets are served from `public/images/`.

## Cloudflare Pages deployment

| Setting | Value |
| --- | --- |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Node.js version | 20 |

Configure these variables for both Production and Preview in **Settings → Environment variables**:

```text
OPENAI_API_KEY=your-real-key
OPENAI_BASE_URL=https://your-openai-compatible-endpoint.example
```

Requests follow this path:

```text
Browser → POST /api/chat → functions/api/chat.ts → API provider
```

The deployed health endpoint is `https://<your-domain>/api/health`.

## API stages

`POST /api/chat` accepts a JSON body containing `stage`:

| Stage | Purpose |
| --- | --- |
| `scene-copy` | Generates short copy for an interactive scene |
| `revelation` | Generates a fortune response |
| `wish-response`, `follow-up`, `share-card` | Reserved aliases using the revelation flow |

Response types are documented in `src/api/chat.ts`.

## Security

- Never use `VITE_OPENAI_API_KEY` or expose an API key in frontend code.
- `.env` is ignored by Git and must not be committed.
- `server/config.js` is for local development and is ignored by Git.
- Report suspected vulnerabilities privately to the maintainer instead of opening a public issue.

## Contributing

Contributions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening an issue or pull request.

## License

Licensed under the [MIT License](LICENSE).
