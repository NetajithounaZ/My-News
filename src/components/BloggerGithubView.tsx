import React, { useMemo, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import type { EconomicEvent, MarketQuote, RssNewsItem } from '../types/macro';
import {
  generateBloggerHtmlWidget,
  generateGitHubReadme,
  type BloggerWidgetConfig,
} from '../utils/bloggerExport';

interface BloggerGithubViewProps {
  quotes: MarketQuote[];
  events: EconomicEvent[];
  news: RssNewsItem[];
  apiBaseUrl: string;
  onApiBaseUrlChange: (url: string) => void;
  deploymentMode: 'fullstack' | 'static';
}

export const BloggerGithubView: React.FC<BloggerGithubViewProps> = ({
  quotes,
  events,
  news,
  apiBaseUrl,
  onApiBaseUrlChange,
  deploymentMode,
}) => {
  const defaultOrigin =
    apiBaseUrl ||
    (typeof window !== 'undefined' ? window.location.origin : 'https://your-macro-desk.run.app');

  const [config, setConfig] = useState<BloggerWidgetConfig>({
    title: 'Gold & Bitcoin Macro Desk',
    apiBaseUrl: defaultOrigin,
    theme: 'light',
    showQuotes: true,
    showCalendar: true,
    showNews: true,
    maxItems: 4,
  });

  const [copiedType, setCopiedType] = useState<'blogger' | 'readme' | null>(null);

  const bloggerSnippet = useMemo(() => generateBloggerHtmlWidget(config), [config]);
  const readmeContent = useMemo(
    () => generateGitHubReadme('Bullion & Block Macro Desk'),
    []
  );

  const handleCopy = async (text: string, type: 'blogger' | 'readme') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(type);
      setTimeout(() => setCopiedType(null), 2500);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  const handleDownload = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const isPreviewDark = config.theme === 'dark';

  return (
    <div className="space-y-6">
      <section
        aria-label="Blogger.com Embeddable Widget Builder"
        className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Blogger.com HTML/JavaScript Gadget Generator
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Generate a self-contained widget for Blogger Layout gadgets or embedded blog posts
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleCopy(bloggerSnippet, 'blogger')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              {copiedType === 'blogger' ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
              ) : (
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              {copiedType === 'blogger' ? 'Copied HTML' : 'Copy Blogger HTML'}
            </button>
            <button
              type="button"
              onClick={() =>
                handleDownload(bloggerSnippet, 'blogger-macro-widget.html', 'text/html')
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-amber-600 text-white hover:bg-amber-500 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              Download Widget
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="widget-title"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                >
                  Widget Title
                </label>
                <input
                  id="widget-title"
                  type="text"
                  value={config.title}
                  onChange={(e) => setConfig({ ...config, title: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label
                  htmlFor="widget-theme"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                >
                  Widget Theme
                </label>
                <select
                  id="widget-theme"
                  value={config.theme}
                  onChange={(e) =>
                    setConfig({ ...config, theme: e.target.value as 'light' | 'dark' })
                  }
                  className="w-full px-3 py-1.5 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                >
                  <option value="light">Light Editorial</option>
                  <option value="dark">Dark Slate Desk</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label
                  htmlFor="widget-api"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                >
                  Backend API Base URL
                </label>
                <input
                  id="widget-api"
                  type="url"
                  value={config.apiBaseUrl}
                  onChange={(e) => setConfig({ ...config, apiBaseUrl: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs font-mono rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label
                  htmlFor="widget-max"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                >
                  Rows Shown
                </label>
                <input
                  id="widget-max"
                  type="number"
                  min={2}
                  max={8}
                  value={config.maxItems}
                  onChange={(e) =>
                    setConfig({ ...config, maxItems: Number(e.target.value) || 4 })
                  }
                  className="w-full px-3 py-1.5 text-xs font-mono rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-700 dark:text-slate-300">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.showQuotes}
                  onChange={(e) => setConfig({ ...config, showQuotes: e.target.checked })}
                />
                Show Live Quotes
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.showCalendar}
                  onChange={(e) => setConfig({ ...config, showCalendar: e.target.checked })}
                />
                Show US Calendar
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.showNews}
                  onChange={(e) => setConfig({ ...config, showNews: e.target.checked })}
                />
                Show RSS Wire
              </label>
            </div>

            <div>
              <label
                htmlFor="blogger-code-output"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Embeddable Blogger HTML/JS Code
              </label>
              <textarea
                id="blogger-code-output"
                readOnly
                rows={8}
                value={bloggerSnippet}
                className="w-full p-3 text-xs font-mono rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200"
              />
            </div>
          </div>

          <div className="space-y-3">
            <div className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Live Blogger Gadget Preview
            </div>
            <div
              className={`rounded-lg border p-4 space-y-3 ${
                isPreviewDark
                  ? 'bg-slate-950 border-slate-800 text-slate-100'
                  : 'bg-white border-slate-200 text-slate-900'
              }`}
            >
              <div
                className={`flex items-center justify-between pb-2 border-b ${
                  isPreviewDark ? 'border-slate-800' : 'border-slate-200'
                }`}
              >
                <span className="text-sm font-semibold">{config.title}</span>
                <span className="text-xs font-mono text-slate-500">Live Sync</span>
              </div>

              {config.showQuotes && (
                <div className="grid grid-cols-3 gap-2">
                  {quotes.map((q) => (
                    <div
                      key={q.symbol}
                      className={`p-2 rounded border ${
                        isPreviewDark
                          ? 'bg-slate-900 border-slate-800'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="text-[11px] text-slate-500">{q.symbol}</div>
                      <div className="text-xs font-mono font-bold tabular-nums">
                        {q.unit}
                        {q.price.toLocaleString()}
                      </div>
                      <div
                        className={`text-[11px] font-mono tabular-nums ${
                          q.change24hPct >= 0 ? 'text-emerald-600' : 'text-rose-600'
                        }`}
                      >
                        {q.change24hPct >= 0 ? '+' : ''}
                        {q.change24hPct.toFixed(2)}%
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {config.showCalendar && (
                <div className="space-y-1">
                  <div className="text-xs font-semibold">Upcoming US Macro</div>
                  {events.slice(0, config.maxItems).map((ev) => (
                    <div
                      key={ev.id}
                      className={`flex items-center justify-between text-xs py-1 border-b ${
                        isPreviewDark ? 'border-slate-800' : 'border-slate-100'
                      }`}
                    >
                      <span className="truncate pr-2">
                        {ev.title} ({ev.impact})
                      </span>
                      <span className="font-mono tabular-nums shrink-0">
                        F: {ev.forecast}
                        {ev.unit}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {config.showNews && (
                <div className="space-y-1">
                  <div className="text-xs font-semibold">Live XAU &amp; BTC Wire</div>
                  {news.slice(0, config.maxItems).map((item) => (
                    <div
                      key={item.id}
                      className={`text-xs py-1 border-b ${
                        isPreviewDark ? 'border-slate-800' : 'border-slate-100'
                      }`}
                    >
                      <div className="font-medium truncate">{item.title}</div>
                      <div className="text-[11px] text-slate-500">
                        {item.source} · {item.asset} · {item.impactHint}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="text-xs text-slate-500 dark:text-slate-400 space-y-1">
              <p className="font-medium text-slate-700 dark:text-slate-300">
                How to install on Blogger.com:
              </p>
              <p>
                1. Open your Blogger Dashboard → <strong>Layout</strong> → <strong>Add a Gadget</strong> → choose <strong>HTML/JavaScript</strong>.
              </p>
              <p>
                2. Paste the generated snippet above and click <strong>Save</strong>. CORS is pre-enabled on all public API endpoints.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section
        aria-label="GitHub Repository Deployment Kit"
        className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              GitHub Pages &amp; Full-Stack Deployment Kit
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Includes .github/workflows/deploy-gh-pages.yml for automatic GitHub Pages publishing and static client fallbacks
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleCopy(readmeContent, 'readme')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              {copiedType === 'readme' ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
              ) : (
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              {copiedType === 'readme' ? 'Copied README' : 'Copy README.md'}
            </button>
            <button
              type="button"
              onClick={() => handleDownload(readmeContent, 'README.md', 'text/markdown')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              Download README.md
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
          <div>
            <label
              htmlFor="remote-backend-url"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
            >
              Optional Remote Express Backend URL (for GitHub Pages + Gemini AI Hybrid)
            </label>
            <input
              id="remote-backend-url"
              type="url"
              value={apiBaseUrl}
              onChange={(e) => onApiBaseUrlChange(e.target.value)}
              placeholder="Leave blank for local / static GitHub Pages mode"
              className="w-full px-3 py-1.5 text-xs font-mono rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-400">
            Active Runtime Mode:{' '}
            <strong className="text-slate-900 dark:text-slate-100">
              {deploymentMode === 'fullstack'
                ? 'Full-Stack Express API (RSS + Gemini AI Active)'
                : 'Static GitHub Pages Mode (Browser-Direct Markets & RSS)'}
            </strong>
          </div>
        </div>

        <pre className="p-3 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-mono text-slate-800 dark:text-slate-200 overflow-x-auto">
          {readmeContent}
        </pre>

        <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
          <div className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Required GitHub Actions Workflow (<code>.github/workflows/deploy-gh-pages.yml</code>) — set GitHub Pages Source to <strong>GitHub Actions</strong>:
          </div>
          <pre className="p-3 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-mono text-slate-800 dark:text-slate-200 overflow-x-auto">{`name: Deploy to GitHub Pages
on:
  push:
    branches: [main, master]
  workflow_dispatch:
permissions:
  contents: read
  pages: write
  id-token: write
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm install --no-audit --no-fund
      - run: npm test && npm run lint
      - env:
          VITE_BASE_PATH: ./
        run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist
  deploy:
    environment:
      name: github-pages
      url: \${{ steps.deployment.outputs.page_url }}
    needs: build
    runs-on: ubuntu-latest
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4`}</pre>
        </div>
      </section>
    </div>
  );
};
