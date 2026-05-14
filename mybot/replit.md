# mybot

A Discord bot with slash commands and voice announcements. When someone joins a voice channel, the bot announces their name in Spanish using text-to-speech.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server + bot (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- Required env: `DISCORD_BOT_TOKEN` — Discord bot token from the Developer Portal

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- Discord: discord.js v14, @discordjs/voice
- TTS: google-tts-api
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- Build: esbuild (CJS bundle)

## Bot Commands

| Command | Description | Permission |
|---|---|---|
| `/ping` | Check latency | Everyone |
| `/hello` | Get a greeting | Everyone |
| `/say <message>` | Bot repeats your message | Everyone |
| `/roll [sides]` | Roll a die (default d6, max d1000) | Everyone |
| `/userinfo [user]` | Show info about a user | Everyone |
| `/serverinfo` | Show info about the server | Everyone |
| `/help` | List all commands | Everyone |
| `/announce <message> [channel] [language]` | Bot speaks in a voice channel | Admins only |

## Voice Features

When someone joins a voice channel, the bot automatically joins and announces their name in Spanish:
> "Atención, [name] ha entrado a la llamada."

> **Note:** Voice requires UDP networking. It works in production deployments but NOT in Replit's development environment.

## Deploying Externally (Free Options)

The bot needs to run 24/7 as a persistent process. All platforms below support this for free.

### Required Environment Variables

Copy `.env.example` and fill in your values:

```
DISCORD_BOT_TOKEN=   # From Discord Developer Portal → Your App → Bot → Token
SESSION_SECRET=      # Any random string (e.g. run: openssl rand -hex 32)
PORT=8080
NODE_ENV=production
```

### Option 1: Railway (Easiest)

1. Push this repo to GitHub
2. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
3. Select your repo — Railway auto-detects `railway.json` and uses the Dockerfile
4. Add environment variables in Railway's dashboard under **Variables**
5. Deploy — the bot goes live in ~2 minutes

### Option 2: Render

1. Push this repo to GitHub
2. Go to [render.com](https://render.com) → New → Blueprint
3. Connect your repo — Render reads `render.yaml` automatically
4. Fill in `DISCORD_BOT_TOKEN` and `SESSION_SECRET` when prompted
5. Click Apply — Render builds and deploys using the Dockerfile

### Option 3: Fly.io

1. Install the Fly CLI: `curl -L https://fly.io/install.sh | sh`
2. Login: `fly auth login`
3. From this project root: `fly launch --no-deploy` (say yes to use existing `fly.toml`)
4. Set secrets: `fly secrets set DISCORD_BOT_TOKEN=your_token SESSION_SECRET=random_string`
5. Deploy: `fly deploy`

### Option 4: Docker (Self-hosted / VPS)

```bash
docker build -t mybot .
docker run -d \
  -e DISCORD_BOT_TOKEN=your_token \
  -e SESSION_SECRET=random_string \
  -e PORT=8080 \
  -e NODE_ENV=production \
  --restart unless-stopped \
  mybot
```

## Where things live

- `artifacts/api-server/src/bot/` — all bot code
- `artifacts/api-server/src/bot/commands/` — individual slash commands
- `artifacts/api-server/src/bot/voice.ts` — voice join announcement
- `artifacts/api-server/src/bot/tts.ts` — shared TTS utility
- `artifacts/api-server/src/bot/index.ts` — bot client setup and event wiring

## Architecture decisions

- Bot runs alongside the Express HTTP server in the same process
- Slash commands registered globally at startup (takes up to 1 hour to propagate on first use)
- TTS audio files are generated to `/tmp` and deleted after playback
- Voice connections are destroyed immediately after the announcement finishes

## User preferences

- Bot name: mybot
- Default announcement language: Spanish (es)

## Gotchas

- Global slash commands can take up to 1 hour to appear in Discord after first registration
- Voice announcements require UDP networking — only works in proper deployment environments, not Replit dev
- If the bot token is ever pasted in chat or exposed, regenerate it immediately in the Discord Developer Portal
- The bot must have Connect + Speak permissions in Discord to use voice channels
