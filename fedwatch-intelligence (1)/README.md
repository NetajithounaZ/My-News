# FedWatch Intelligence

**Institutional Economic Intelligence** — A client-side financial intelligence terminal and Blogger XML theme builder deployable as a static **GitHub Pages** website or restored directly on **Blogger.com**.

## Deploy as a GitHub Pages Website (Automated via GitHub Actions)

1. Create a new repository on GitHub (for example, `fedwatch-intelligence`).
2. Push this project to the `main` branch:
   ```bash
   git init
   git add .
   git commit -m "Initial FedWatch Intelligence deployment"
   git branch -M main
   git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_REPO>.git
   git push -u origin main
   ```
3. In your GitHub repository, open **Settings → Pages**.
4. Under **Build and deployment → Source**, select **GitHub Actions**.
5. The included workflow (`.github/workflows/deploy-pages.yml`) runs unit tests, builds the Vite production bundle with the repository's Pages base path, and publishes your live website to:
   `https://<YOUR_USERNAME>.github.io/<YOUR_REPO>/`

## Alternative: Direct Static Upload (No Node / No Build Needed)

Open the **Deploy & Blogger XML** section inside the running app and click **Download GitHub Pages Static ZIP**. Extract and upload the static `index.html`, `404.html`, and `.nojekyll` directly to a GitHub repository and enable **Settings → Pages → Deploy from a branch (`main` / root)**.

## Local Development & Verification

```bash
npm install
npm test
npm run lint
npm run build
npm run dev
```

## Blogger.com Deployment

Download `public/fedwatch-intelligence-theme.xml` (or export it from the **Deploy & Blogger XML** tab) and upload via **Blogger → Theme → Restore**.

## Data Provenance & Security

- Probes the official **U.S. Treasury Fiscal Data API** (`api.fiscaldata.treasury.gov`) over HTTPS (no API key required).
- Never fabricates live market rates or FOMC probabilities; displays `DATA UNAVAILABLE` or `CONNECT DATA SOURCE` for CORS- or key-restricted providers (Federal Reserve, FRED, BLS, BEA) until verified manually or imported via JSON/CSV.
- Stores user-created events, verified rates, and forecast accuracy logs in browser `localStorage`.
