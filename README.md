# My News — XAU/USD, BTC/USD & US Macro Intelligence

Live **Gold (XAU/USD)**, **Bitcoin (BTC/USD)**, and **US Dollar Index (DXY)** macro intelligence workstation built with **React 19**, **TypeScript**, **Tailwind CSS v4**, **Express**, and **Gemini AI (`@google/genai`)**.

- **Live GitHub Pages Demo**: [https://netajithounaz.github.io/My-News/](https://netajithounaz.github.io/My-News/)
- **Repository**: [https://github.com/NetajithounaZ/My-News](https://github.com/NetajithounaZ/My-News)

---

## Core Capabilities

| Module | What It Does |
| --- | --- |
| **Real-Time RSS & Spot Wire** | Aggregates live CoinDesk, Cointelegraph, Yahoo Finance (Gold & BTC), and Federal Reserve RSS feeds plus custom `https://` RSS feed support |
| **Live Market Telemetry** | Displays XAU/USD, BTC/USD, and DXY spot prices, 24h ranges, sparklines, and ICE basket calculation fallback in static mode |
| **Automated US Economic Calendar** | Tracks US **NFP, CPI, PPI, ADP, FOMC, GDP, Unemployment Rate, and Initial Jobless Claims** with Low/Medium/High/Extreme impact scores |
| **Actual vs Forecast Calculator** | Computes raw delta, % surprise, economic outcome (Positive / Negative / Neutral), and asset directional bias |
| **Gold, DXY & Bitcoin Engines** | Generates bullish/bearish XAU/USD scenarios, Treasury yield & DXY strength analysis, and BTC liquidity reaction insights |
| **AI News Prediction** | Server-side Gemini (`gemini-4-hydrogen`) structured JSON synthesis when connected to the Express backend |
| **Conditional Trading Signals** | Produces conditional `BUY` / `SELL` / `WAIT` setups with entry confirmation, invalidation levels, and event-volatility risk warnings |
| **Automatic Alerts & Accuracy Tracker** | Configurable 15m/30m/60m pre-release countdown alerts and persistent win-rate tracking across XAU/USD and BTC/USD |
| **Blogger.com Widget Export** | Generates a copy-ready, CORS-enabled HTML/JavaScript gadget for Blogger layouts and posts |

---

## Deployment

### 1. GitHub Pages (Automatic Static Deployment)
This repository ships with `.github/workflows/deploy-gh-pages.yml` and a browser-direct fallback adapter (`src/utils/staticMarketClient.ts`) so it runs directly on GitHub Pages:

1. Open **Settings → Pages** in `NetajithounaZ/My-News`.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Push to `main` (or run **Deploy to GitHub Pages** manually in the **Actions** tab).

### 2. Full-Stack Node.js Deployment (Express + Server-Side Gemini AI)
To enable server-side `@google/genai` AI predictions (`/api/analyze`) and direct XML RSS proxying:

```bash
git clone https://github.com/NetajithounaZ/My-News.git
cd My-News
npm install
cp .env.example .env
# Set GEMINI_API_KEY in .env
npm run build
npm run start
```

For local development with Vite middleware + Express:

```bash
npm run dev
```

| Environment Variable | Description |
| --- | --- |
| `GEMINI_API_KEY` | Required server-side API key for `/api/analyze` Gemini predictions |
| `PORT` | HTTP server port (defaults to `3000`) |
| `APP_URL` | Public URL of your deployed backend |

### 3. Blogger.com Widget Embedding
Open **Export** inside the app, configure your widget title/theme/API URL, click **Copy Blogger HTML**, and paste it into **Blogger Dashboard → Layout → Add a Gadget → HTML/JavaScript**.

---

## Project Structure

```text
├── .github/workflows/deploy-gh-pages.yml  # CI test, lint, build & GitHub Pages deploy
├── server.ts                              # Express API (/api/market, /api/feeds, /api/calendar, /api/analyze)
├── src/
│   ├── components/                        # Modular dashboard views (Calendar, Predictor, Accuracy, Export, Wire)
│   ├── data/                              # Deterministic US economic calendar & tracker seeds
│   ├── types/                             # Shared TypeScript interfaces
│   └── utils/                             # Pure macro math, RSS sanitizer, Blogger generator, static client + tests
├── index.html
├── package.json
└── vite.config.ts                         # Relative base ('./') for GitHub Pages subpath hosting
```

## Verification

```bash
npm test   # Runs node:test unit suites via tsx
npm run lint
npm run build
```

## License

MIT © 2026 NetajithounaZ
