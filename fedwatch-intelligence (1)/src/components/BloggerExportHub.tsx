import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Download,
  Eye,
  FileArchive,
  FileCode2,
  GitBranch,
  Globe,
  XCircle,
} from 'lucide-react';
import {
  generateBloggerHtmlPreviewDoc,
  generateBloggerXmlTheme,
} from '../lib/bloggerThemeGenerator';
import { validateBloggerXmlTheme } from '../lib/xmlValidator';
import { buildZipArchive } from '../lib/zipBuilder';
import {
  GITHUB_ACTIONS_WORKFLOW_YML,
  buildGitHubPagesUrl,
  buildGitPushCommands,
  generateGitHubStaticIndexHtml,
} from '../lib/githubDeploy';
import {
  DOC_AUTO_VS_MANUAL,
  DOC_DATA_SOURCES,
  DOC_INSTALLATION_GUIDE,
  DOC_TESTING_CHECKLIST,
  DOC_TROUBLESHOOTING,
} from '../data/seedData';

type HubMode = 'github' | 'blogger';
type DocTab = 'install' | 'sources' | 'automanual' | 'testing' | 'troubleshooting';

export function BloggerExportHub() {
  const [hubMode, setHubMode] = useState<HubMode>('github');
  const [activeDoc, setActiveDoc] = useState<DocTab>('install');
  const [showLivePreview, setShowLivePreview] = useState(false);
  const [copiedXml, setCopiedXml] = useState(false);
  const [copiedGit, setCopiedGit] = useState(false);
  const [copiedWorkflow, setCopiedWorkflow] = useState(false);

  const [ghUser, setGhUser] = useState('your-username');
  const [ghRepo, setGhRepo] = useState('fedwatch-intelligence');

  const xmlTheme = useMemo(() => generateBloggerXmlTheme(), []);
  const previewHtml = useMemo(() => generateBloggerHtmlPreviewDoc(), []);
  const staticSiteHtml = useMemo(() => generateGitHubStaticIndexHtml(), []);
  const validation = useMemo(() => validateBloggerXmlTheme(xmlTheme), [xmlTheme]);

  const livePagesUrl = useMemo(
    () => buildGitHubPagesUrl(ghUser, ghRepo),
    [ghUser, ghRepo]
  );
  const gitCommands = useMemo(
    () => buildGitPushCommands(ghUser, ghRepo),
    [ghUser, ghRepo]
  );

  function triggerDownload(bytes: Uint8Array | string, filename: string, mimeType: string) {
    let blob: Blob;
    if (typeof bytes === 'string') {
      blob = new Blob([bytes], { type: mimeType });
    } else {
      const copy = new Uint8Array(bytes.length);
      copy.set(bytes);
      blob = new Blob([copy.buffer], { type: mimeType });
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleDownloadXml() {
    triggerDownload(xmlTheme, 'fedwatch-intelligence-theme.xml', 'application/xml;charset=utf-8');
  }

  function handleDownloadBloggerZip() {
    const zipBytes = buildZipArchive([
      { filename: 'fedwatch-intelligence-theme.xml', content: xmlTheme },
      { filename: 'docs/01-INSTALLATION-GUIDE.md', content: DOC_INSTALLATION_GUIDE },
      { filename: 'docs/02-DATA-SOURCES-AND-CORS.md', content: DOC_DATA_SOURCES },
      { filename: 'docs/03-AUTOMATIC-VS-MANUAL-FEATURES.md', content: DOC_AUTO_VS_MANUAL },
      { filename: 'docs/04-TESTING-CHECKLIST.md', content: DOC_TESTING_CHECKLIST },
      { filename: 'docs/05-TROUBLESHOOTING-GUIDE.md', content: DOC_TROUBLESHOOTING },
    ]);
    triggerDownload(zipBytes, 'fedwatch-intelligence-blogger-package.zip', 'application/zip');
  }

  function handleDownloadGitHubSiteZip() {
    const zipBytes = buildZipArchive([
      { filename: 'index.html', content: staticSiteHtml },
      { filename: '404.html', content: staticSiteHtml },
      { filename: '.nojekyll', content: '' },
      { filename: '.github/workflows/deploy-pages.yml', content: GITHUB_ACTIONS_WORKFLOW_YML },
      { filename: 'fedwatch-intelligence-theme.xml', content: xmlTheme },
      {
        filename: 'README.md',
        content: `# FedWatch Intelligence\n\nLive GitHub Pages Target: ${livePagesUrl}\n\n## Quick Deploy\n1. Upload all files to your GitHub repository (${ghUser}/${ghRepo}).\n2. Enable Settings -> Pages -> Deploy from branch (main / root) or GitHub Actions.\n`,
      },
    ]);
    triggerDownload(zipBytes, 'fedwatch-intelligence-github-pages-site.zip', 'application/zip');
  }

  async function copyText(text: string, setter: (v: boolean) => void) {
    try {
      await navigator.clipboard.writeText(text);
      setter(true);
      window.setTimeout(() => setter(false), 2500);
    } catch {
      setter(false);
    }
  }

  const docContent: Record<DocTab, string> = {
    install: DOC_INSTALLATION_GUIDE,
    sources: DOC_DATA_SOURCES,
    automanual: DOC_AUTO_VS_MANUAL,
    testing: DOC_TESTING_CHECKLIST,
    troubleshooting: DOC_TROUBLESHOOTING,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-100">
            GitHub Repository Deploy &amp; Blogger XML Hub
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Deploy as a static GitHub Pages website via GitHub Actions or export the validated Blogger XML theme package.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Deployment targets"
          className="inline-flex gap-1 p-1 rounded-lg border border-slate-800 bg-[#0f172a]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={hubMode === 'github'}
            onClick={() => setHubMode('github')}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
              hubMode === 'github'
                ? 'bg-blue-600 text-white'
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            <GitBranch className="w-3.5 h-3.5" />
            GitHub Pages Deploy
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={hubMode === 'blogger'}
            onClick={() => setHubMode('blogger')}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
              hubMode === 'blogger'
                ? 'bg-blue-600 text-white'
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            <FileCode2 className="w-3.5 h-3.5" />
            Blogger XML Theme
          </button>
        </div>
      </div>

      {hubMode === 'github' ? (
        <div className="space-y-6">
          {/* GitHub Repository Configuration */}
          <div className="rounded-lg border border-slate-800 bg-[#0f172a] p-5 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-800">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-100">
                  GitHub Pages Repository Target
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  This project is pre-configured with Vite relative/base-path support, <code className="font-mono text-slate-200">.github/workflows/deploy-pages.yml</code>, and <code className="font-mono text-slate-200">public/.nojekyll</code>.
                </p>
              </div>
              <button
                type="button"
                onClick={handleDownloadGitHubSiteZip}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-500 cursor-pointer"
              >
                <FileArchive className="w-3.5 h-3.5" />
                Download GitHub Pages Static ZIP
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label htmlFor="gh-username" className="block text-xs text-slate-400 mb-1">
                  GitHub Username / Org
                </label>
                <input
                  id="gh-username"
                  type="text"
                  value={ghUser}
                  onChange={(e) => setGhUser(e.target.value)}
                  placeholder="your-username"
                  className="w-full rounded-md border border-slate-700 bg-[#0b1220] px-3 py-2 text-sm text-slate-100 font-mono"
                />
              </div>

              <div>
                <label htmlFor="gh-repo" className="block text-xs text-slate-400 mb-1">
                  Repository Name
                </label>
                <input
                  id="gh-repo"
                  type="text"
                  value={ghRepo}
                  onChange={(e) => setGhRepo(e.target.value)}
                  placeholder="fedwatch-intelligence"
                  className="w-full rounded-md border border-slate-700 bg-[#0b1220] px-3 py-2 text-sm text-slate-100 font-mono"
                />
              </div>

              <div>
                <p className="text-xs text-slate-400 mb-1">Live Website URL</p>
                <div className="flex items-center gap-2 rounded-md border border-slate-800 bg-[#0b1220] px-3 py-2 text-sm font-mono text-emerald-400 truncate">
                  <Globe className="w-4 h-4 shrink-0 text-blue-400" />
                  <span className="truncate" title={livePagesUrl}>
                    {livePagesUrl}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-slate-200">
                    Option A: Push Full Vite + React Repo via Git
                  </h3>
                  <button
                    type="button"
                    onClick={() => copyText(gitCommands, setCopiedGit)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-400 hover:text-blue-300 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    {copiedGit ? 'Copied Commands' : 'Copy Git Commands'}
                  </button>
                </div>
                <pre className="rounded-md border border-slate-800 bg-[#0b1220] p-3.5 font-mono text-xs text-slate-300 overflow-x-auto leading-relaxed">
                  {gitCommands}
                </pre>
                <p className="text-xs text-slate-400 leading-relaxed">
                  After pushing to <code className="font-mono text-slate-200">main</code>, go to <strong className="text-slate-200">Repository Settings &rarr; Pages &rarr; Source</strong> and choose <strong className="text-slate-200">GitHub Actions</strong>. The workflow runs <code className="font-mono text-slate-200">npm test</code>, builds <code className="font-mono text-slate-200">dist/</code> with the repo base path, and publishes automatically.
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold text-slate-200">
                    GitHub Actions Workflow (.github/workflows/deploy-pages.yml)
                  </h3>
                  <button
                    type="button"
                    onClick={() => copyText(GITHUB_ACTIONS_WORKFLOW_YML, setCopiedWorkflow)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-400 hover:text-blue-300 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    {copiedWorkflow ? 'Copied YAML' : 'Copy Workflow YAML'}
                  </button>
                </div>
                <pre className="rounded-md border border-slate-800 bg-[#0b1220] p-3.5 font-mono text-[11px] text-slate-300 overflow-x-auto max-h-52 leading-relaxed">
                  {GITHUB_ACTIONS_WORKFLOW_YML}
                </pre>
                <p className="text-xs text-slate-400 leading-relaxed">
                  <strong className="text-slate-200">Option B (Zero Build):</strong> Extract the downloaded <strong className="text-slate-200">GitHub Pages Static ZIP</strong> and upload <code className="font-mono text-slate-200">index.html</code>, <code className="font-mono text-slate-200">404.html</code>, and <code className="font-mono text-slate-200">.nojekyll</code> directly via GitHub&rsquo;s web UI, then enable <strong className="text-slate-200">Settings &rarr; Pages &rarr; Deploy from a branch</strong>.
                </p>
              </div>
            </div>
          </div>

          {/* Static Site Verification Summary */}
          <div className="rounded-lg border border-slate-800 bg-[#0f172a] p-5 space-y-3">
            <h2 className="font-display text-base font-semibold text-slate-100">
              GitHub Repository Readiness Checklist
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2 border-t border-slate-800">
              {[
                {
                  title: 'Relative & Subpath Vite Base',
                  detail: 'vite.config.ts configures GITHUB_PAGES_BASE with ./ fallback so assets resolve under /<repo>/ paths.',
                },
                {
                  title: 'GitHub Actions CI/CD',
                  detail: '.github/workflows/deploy-pages.yml runs npm test, builds Vite dist/, copies 404.html, and deploys via actions/deploy-pages.',
                },
                {
                  title: 'No-Jekyll & Secret Hygiene',
                  detail: 'public/.nojekyll prevents Jekyll asset filtering; .gitignore excludes .env* and local logs; zero private keys.',
                },
                {
                  title: 'Static Fallback Bundle',
                  detail: 'Downloadable ZIP contains standalone index.html + Blogger XML theme for drag-and-drop GitHub web upload.',
                },
              ].map((item) => (
                <div key={item.title} className="py-1 flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-slate-200">{item.title}</p>
                    <p className="mt-0.5 text-[11px] text-slate-400 leading-snug">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => copyText(xmlTheme, setCopiedXml)}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-md border border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              {copiedXml ? 'Copied XML' : 'Copy XML'}
            </button>
            <button
              type="button"
              onClick={handleDownloadXml}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md border border-blue-500/40 bg-blue-500/15 text-blue-300 hover:bg-blue-500/25 cursor-pointer"
            >
              <FileCode2 className="w-3.5 h-3.5" />
              Download XML Theme
            </button>
            <button
              type="button"
              onClick={handleDownloadBloggerZip}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-500 cursor-pointer"
            >
              <FileArchive className="w-3.5 h-3.5" />
              Download Blogger ZIP Package
            </button>
          </div>

          {/* XML Validation Report */}
          <div className="rounded-lg border border-slate-800 bg-[#0f172a] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-100">
                  XML Syntax &amp; Blogger Theme Restore Verification
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Generated theme size: {(xmlTheme.length / 1024).toFixed(1)} KB · Single-file XML (HTML5 + CSS3 + Vanilla JS)
                </p>
              </div>
              <span
                className={`text-xs font-mono font-semibold ${
                  validation.bloggerCompatible ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                {validation.bloggerCompatible ? 'VALID BLOGGER XML' : 'VALIDATION ERRORS'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2 border-t border-slate-800">
              {validation.checks.map((chk) => (
                <div key={chk.name} className="py-2 flex items-start gap-2.5">
                  {chk.passed ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className="text-xs font-semibold text-slate-200">{chk.name}</p>
                    <p className="mt-0.5 text-[11px] text-slate-400 leading-snug">{chk.detail}</p>
                  </div>
                </div>
              ))}
            </div>

            {validation.errors.length > 0 && (
              <div className="rounded-md border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300">
                {validation.errors.join(' | ')}
              </div>
            )}
          </div>

          {/* Standalone Blogger Theme Live Preview */}
          <div className="rounded-lg border border-slate-800 bg-[#0f172a] p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-100">
                  Standalone Blogger XML Runtime Preview
                </h2>
                <p className="text-xs text-slate-400">
                  Executes the exact Vanilla JS + CSS3 extracted from the generated Blogger XML inside a sandboxed iframe.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowLivePreview((prev) => !prev)}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-md border border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                {showLivePreview ? 'Hide Theme Preview' : 'Launch Theme Preview'}
              </button>
            </div>

            {showLivePreview && (
              <div className="rounded-md border border-slate-700 overflow-hidden bg-[#080d16]">
                <iframe
                  title="FedWatch Intelligence Blogger Theme Runtime Preview"
                  srcDoc={previewHtml}
                  className="w-full h-[640px] border-0"
                />
              </div>
            )}
          </div>

          {/* Documentation Tabs */}
          <div className="rounded-lg border border-slate-800 bg-[#0f172a] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Documentation sections">
                {(
                  [
                    ['install', 'Installation Guide'],
                    ['sources', 'Data Sources & CORS'],
                    ['automanual', 'Auto vs Manual'],
                    ['testing', 'Testing Checklist'],
                    ['troubleshooting', 'Troubleshooting'],
                  ] as Array<[DocTab, string]>
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={activeDoc === id}
                    onClick={() => setActiveDoc(id)}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                      activeDoc === id
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-400 hover:text-slate-100 bg-slate-900'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleDownloadXml}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-blue-300 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                fedwatch-intelligence-theme.xml
              </button>
            </div>

            <pre className="whitespace-pre-wrap font-sans text-xs text-slate-300 leading-relaxed bg-[#0b1220] border border-slate-800 rounded-md p-4 overflow-x-auto">
              {docContent[activeDoc]}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
