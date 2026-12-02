# Bullion & Block Macro Desk

Real-time **Gold (XAU/USD)**, **Bitcoin (BTC/USD)**, and **DXY** macro intelligence workstation featuring live RSS news wires, an automated US economic calendar (NFP, CPI, PPI, ADP, FOMC, GDP, Unemployment Rate, Initial Jobless Claims), an Actual vs Forecast surprise calculator, AI macro outcome predictions, conditional trading signals, automatic pre-release alerts, a historical accuracy tracker, and an embeddable Blogger.com HTML/JavaScript widget.

---

## Option 1: Deploy Static Site to GitHub Pages (Automatic)

This repository includes `.github/workflows/deploy-gh-pages.yml` and a client-side live market/RSS adapter so it runs directly on **GitHub Pages** with zero backend required:

1. Push this repository to GitHub (`main` branch).
2. Open **Settings → Pages** in your GitHub repository.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. Every push to `main` automatically runs `npm test`, `npm run lint`, `npm run build`, and publishes `dist/` to `https://<your-username>.github.io/<repo-name>/`.

> **Optional Hybrid Mode**: If you also deploy the Express backend (`server.ts`) on Render, Railway, or Cloud Run, enter that backend URL inside **Export → Backend API Base URL** in the app to enable server-side Gemini AI predictions and direct XML RSS proxying from your GitHub Pages site.

---

## Option 2: Full-Stack Deployment (Express + Gemini AI)

Run the full Node.js + Express backend (for server-side RSS XML parsing and `@google/genai` AI predictions):

```bash
git clone https://github.com/your-username/bullion-block-macro-desk.git
cd bullion-block-macro-desk
npm install
cp .env.example .env
# Set GEMINI_API_KEY in .env
```

### Development
```bash
npm run dev
```

### Production
```bash
npm run build
npm run start
```

### Environment Variables
| Variable | Purpose |
| --- | --- |
| `GEMINI_API_KEY` | Server-side API key for `@google/genai` AI macro predictions |
| `PORT` | Server listening port (default `3000`) |
| `APP_URL` | Public URL of your deployed backend |

---

## Option 3: Embed on Blogger.com

1. Open the **Export** view in the app.
2. Point **Backend API Base URL** to your deployed full-stack server URL (or keep defaults).
3. Copy the generated HTML/JavaScript gadget code.
4. In **Blogger Dashboard → Layout → Add a Gadget → HTML/JavaScript**, paste the snippet and save.
