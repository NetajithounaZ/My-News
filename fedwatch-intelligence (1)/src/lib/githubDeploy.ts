import {
  generateBloggerBodyMarkup,
  generateBloggerSkinCss,
  generateBloggerVanillaJs,
} from './bloggerThemeGenerator';
import { sanitizeText } from './economics';

export function normalizeGitHubSlug(raw: string, fallback: string): string {
  const cleaned = sanitizeText(raw, 80)
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || fallback;
}

export function buildGitHubPagesUrl(username: string, repoName: string): string {
  const user = normalizeGitHubSlug(username, 'your-username');
  const repo = normalizeGitHubSlug(repoName, 'fedwatch-intelligence');
  if (repo === `${user}.github.io`) {
    return `https://${user}.github.io/`;
  }
  return `https://${user}.github.io/${repo}/`;
}

export function buildGitPushCommands(username: string, repoName: string): string {
  const user = normalizeGitHubSlug(username, 'your-username');
  const repo = normalizeGitHubSlug(repoName, 'fedwatch-intelligence');
  return [
    'git init',
    'git add .',
    'git commit -m "Deploy FedWatch Intelligence to GitHub Pages"',
    'git branch -M main',
    `git remote add origin https://github.com/${user}/${repo}.git`,
    'git push -u origin main',
  ].join('\n');
}

export const GITHUB_ACTIONS_WORKFLOW_YML = `name: Deploy FedWatch Intelligence to GitHub Pages

on:
  push:
    branches: ['main']
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: 'pages'
  cancel-in-progress: true

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'

      - name: Install dependencies
        run: |
          if [ -f package-lock.json ]; then
            npm ci
          else
            npm install
          fi

      - name: Run unit tests
        run: npm test

      - name: Setup GitHub Pages
        id: pages
        uses: actions/configure-pages@v5

      - name: Build static site
        env:
          GITHUB_PAGES_BASE: \${{ steps.pages.outputs.base_path }}/
        run: npm run build

      - name: Add SPA 404 fallback and .nojekyll
        run: |
          cp dist/index.html dist/404.html
          touch dist/.nojekyll

      - name: Upload Pages artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: './dist'

  deploy:
    environment:
      name: github-pages
      url: \${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
`;

export function generateGitHubStaticIndexHtml(): string {
  const css = generateBloggerSkinCss();
  const js = generateBloggerVanillaJs();
  const body = generateBloggerBodyMarkup().replace(
    '<slot-blogger-main/>',
    `<div class='fw-empty'>Standalone GitHub Pages static deployment. Use Economic Calendar, Surprise &amp; Scenarios, Federal Reserve Monitor, and Forecast Tracker directly in your browser.</div>`
  );

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>FedWatch Intelligence — Institutional Economic Intelligence</title>
  <meta name="description" content="Institutional Economic Intelligence dashboard hosted on GitHub Pages." />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@600;700&display=swap" rel="stylesheet" />
  <style>
${css}
  </style>
</head>
<body>
${body}
<script>
${js}
</script>
</body>
</html>
`;
}
