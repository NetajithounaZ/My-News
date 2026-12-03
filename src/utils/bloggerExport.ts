export interface BloggerWidgetConfig {
  title: string;
  apiBaseUrl: string;
  theme: 'light' | 'dark';
  showQuotes: boolean;
  showCalendar: boolean;
  showNews: boolean;
  maxItems: number;
}

export function generateBloggerHtmlWidget(config: BloggerWidgetConfig): string {
  const safeBaseUrl = config.apiBaseUrl.replace(/\/+$/, '');
  const isDark = config.theme === 'dark';
  const bg = isDark ? '#0f172a' : '#ffffff';
  const border = isDark ? '#1e293b' : '#e2e8f0';
  const text = isDark ? '#f8fafc' : '#0f172a';
  const muted = isDark ? '#94a3b8' : '#64748b';
  const subBg = isDark ? '#1e293b' : '#f8fafc';

  return `<!-- Bullion & Block Macro Desk — Blogger.com HTML/JavaScript Gadget -->
<div id="bb-macro-widget" style="font-family: 'DM Sans', system-ui, -apple-system, sans-serif; background:${bg}; color:${text}; border:1px solid ${border}; border-radius:10px; padding:16px; max-width:100%; box-sizing:border-box;">
  <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid ${border}; padding-bottom:10px; margin-bottom:12px;">
    <strong style="font-size:15px; letter-spacing:-0.01em;">${escapeHtml(config.title)}</strong>
    <span id="bb-widget-updated" style="font-size:11px; color:${muted}; font-family:monospace;">Syncing...</span>
  </div>
  ${config.showQuotes ? `<div id="bb-widget-quotes" style="display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:8px; margin-bottom:12px;"></div>` : ''}
  ${config.showCalendar ? `<div id="bb-widget-calendar" style="margin-bottom:12px;"></div>` : ''}
  ${config.showNews ? `<div id="bb-widget-news"></div>` : ''}
  <div style="margin-top:12px; padding-top:8px; border-top:1px solid ${border}; font-size:11px; color:${muted}; display:flex; justify-content:space-between;">
    <span>XAU/USD · BTC/USD · US Macro</span>
    <a href="${escapeHtml(safeBaseUrl)}" target="_blank" rel="noopener noreferrer" style="color:#d97706; text-decoration:none; font-weight:600;">Open Full Desk</a>
  </div>
</div>
<script>
(function(){
  var BASE = ${JSON.stringify(safeBaseUrl)};
  var MAX_ITEMS = ${Math.max(2, Math.min(10, config.maxItems))};
  function esc(s){return String(s||'').replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function loadFallbackQuotes(){
    return Promise.all([
      fetch('https://api.binance.com/api/v3/ticker/24hr?symbol=PAXGUSDT').then(function(r){return r.json();}).catch(function(){return null;}),
      fetch('https://api.binance.com/api/v3/ticker/24hr?symbol=BTCUSDT').then(function(r){return r.json();}).catch(function(){return null;}),
      fetch('https://api.frankfurter.app/latest?from=USD&to=EUR,JPY,GBP,CAD,SEK,CHF').then(function(r){return r.json();}).catch(function(){return null;})
    ]).then(function(res){
      var gold = res[0], btc = res[1], fx = res[2];
      var out = [];
      if(gold && gold.lastPrice){
        out.push({symbol:'XAU/USD', unit:'$', price:Number(gold.lastPrice), change24hPct:Number(gold.priceChangePercent||0)});
      }
      if(btc && btc.lastPrice){
        out.push({symbol:'BTC/USD', unit:'$', price:Number(btc.lastPrice), change24hPct:Number(btc.priceChangePercent||0)});
      }
      if(fx && fx.rates && fx.rates.EUR && fx.rates.JPY && fx.rates.GBP && fx.rates.CAD && fx.rates.SEK && fx.rates.CHF){
        var r = fx.rates;
        var dxy = 50.14348112 * Math.pow(r.EUR,0.576) * Math.pow(r.JPY,0.136) * Math.pow(r.GBP,0.119) * Math.pow(r.CAD,0.091) * Math.pow(r.SEK,0.042) * Math.pow(r.CHF,0.036);
        out.push({symbol:'DXY', unit:'', price:Number(dxy.toFixed(2)), change24hPct:0});
      }
      return out.length ? {quotes: out} : null;
    });
  }
  function loadFallbackNews(){
    return fetch('https://api.rss2json.com/v1/api.json?rss_url=' + encodeURIComponent('https://www.coindesk.com/arc/outboundfeeds/rss/'))
      .then(function(r){return r.json();})
      .then(function(d){
        if(!d || !Array.isArray(d.items)) return null;
        return {
          items: d.items.slice(0, MAX_ITEMS).map(function(it){
            return {title: it.title, link: it.link, source: 'CoinDesk', asset: 'BTC', impactHint: 'Medium'};
          })
        };
      }).catch(function(){return null;});
  }
  var DEFAULT_CAL = {
    events: [
      {title:'US Non-Farm Payrolls (NFP)', impact:'Extreme', forecast:175, unit:'K'},
      {title:'US CPI (YoY)', impact:'Extreme', forecast:2.7, unit:'%'},
      {title:'FOMC Rate Decision', impact:'Extreme', forecast:4.25, unit:'%'},
      {title:'US Initial Jobless Claims', impact:'High', forecast:218, unit:'K'}
    ]
  };
  function load(){
    var hasApi = BASE && BASE.indexOf('github.io') === -1;
    Promise.all([
      hasApi ? fetch(BASE + '/api/market').then(function(r){return r.ok ? r.json() : null;}).catch(function(){return null;}) : Promise.resolve(null),
      hasApi ? fetch(BASE + '/api/calendar').then(function(r){return r.ok ? r.json() : null;}).catch(function(){return null;}) : Promise.resolve(null),
      hasApi ? fetch(BASE + '/api/feeds').then(function(r){return r.ok ? r.json() : null;}).catch(function(){return null;}) : Promise.resolve(null)
    ]).then(function(res){
      return Promise.all([
        res[0] && Array.isArray(res[0].quotes) ? Promise.resolve(res[0]) : loadFallbackQuotes(),
        Promise.resolve(res[1] && Array.isArray(res[1].events) ? res[1] : DEFAULT_CAL),
        res[2] && Array.isArray(res[2].items) ? Promise.resolve(res[2]) : loadFallbackNews()
      ]);
    }).then(function(res){
      var m = res[0], c = res[1], f = res[2];
      var upd = document.getElementById('bb-widget-updated');
      if(upd) upd.textContent = new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'});
      var qEl = document.getElementById('bb-widget-quotes');
      if(qEl && m && Array.isArray(m.quotes)){
        qEl.innerHTML = m.quotes.map(function(q){
          var pos = q.change24hPct >= 0;
          return '<div style="background:${subBg}; border:1px solid ${border}; border-radius:6px; padding:8px;">'
            + '<div style="font-size:11px; color:${muted};">' + esc(q.symbol) + '</div>'
            + '<div style="font-size:14px; font-weight:700; font-family:monospace;">' + esc(q.unit + q.price.toLocaleString()) + '</div>'
            + '<div style="font-size:11px; font-family:monospace; color:' + (pos ? '#16a34a' : '#dc2626') + ';">' + (pos ? '+' : '') + q.change24hPct.toFixed(2) + '%</div>'
            + '</div>';
        }).join('');
      }
      var cEl = document.getElementById('bb-widget-calendar');
      if(cEl && c && Array.isArray(c.events)){
        cEl.innerHTML = '<div style="font-size:12px; font-weight:600; margin-bottom:6px;">Upcoming US Macro</div>'
          + c.events.slice(0, MAX_ITEMS).map(function(ev){
            return '<div style="display:flex; justify-content:space-between; font-size:12px; padding:5px 0; border-bottom:1px solid ${border};">'
              + '<span>' + esc(ev.title) + ' <span style="color:${muted};">(' + esc(ev.impact) + ')</span></span>'
              + '<span style="font-family:monospace;">F: ' + esc(ev.forecast + ev.unit) + '</span>'
              + '</div>';
          }).join('');
      }
      var nEl = document.getElementById('bb-widget-news');
      if(nEl && f && Array.isArray(f.items)){
        nEl.innerHTML = '<div style="font-size:12px; font-weight:600; margin-bottom:6px;">Live XAU &amp; BTC Wire</div>'
          + f.items.slice(0, MAX_ITEMS).map(function(it){
            return '<div style="font-size:12px; padding:5px 0; border-bottom:1px solid ${border};">'
              + '<a href="' + esc(it.link) + '" target="_blank" rel="noopener noreferrer" style="color:${text}; text-decoration:none; font-weight:500;">' + esc(it.title) + '</a>'
              + '<div style="font-size:11px; color:${muted};">' + esc(it.source) + ' · ' + esc(it.asset) + ' · ' + esc(it.impactHint) + '</div>'
              + '</div>';
          }).join('');
      }
    });
  }
  load();
  setInterval(load, 60000);
})();
</script>`;
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function generateGitHubReadme(appName: string): string {
  return `# ${appName}

Real-time Gold (XAU/USD), Bitcoin (BTC/USD), and DXY macro intelligence workstation featuring live RSS news wires, an automated US economic calendar, Actual vs Forecast surprise calculations, Gemini AI outcome predictions, conditional trading signals, automatic alerts, historical accuracy tracking, and an embeddable Blogger.com HTML widget.

- **Live Site**: https://netajithounaz.github.io/My-News/
- **Repository**: https://github.com/NetajithounaZ/My-News

## Deploy to GitHub Pages (Automatic)
1. Push this repository to GitHub (\`main\` branch).
2. In **Settings → Pages**, set **Source** to **GitHub Actions**.
3. \`.github/workflows/deploy-gh-pages.yml\` runs \`npm test\`, \`npm run lint\`, \`npm run build\`, and deploys \`dist/\` automatically with relative asset paths (\`base: './'\`) and browser-direct market/RSS fallbacks.

## Full-Stack Run (Express + Server-Side Gemini AI)
\`\`\`bash
git clone https://github.com/NetajithounaZ/My-News.git
cd My-News
npm install
cp .env.example .env
# Add GEMINI_API_KEY in .env
npm run dev
\`\`\`

## Production Build
\`\`\`bash
npm run build
npm run start
\`\`\`

## Environment Variables
- \`GEMINI_API_KEY\` — Server-side key for AI macro predictions.
- \`PORT\` — Server port (defaults to \`3000\`).
- \`APP_URL\` — Public URL of your deployed backend.
`;
}
