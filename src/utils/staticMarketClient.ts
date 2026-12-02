import type { MarketQuote, RssNewsItem } from '../types/macro';
import { normalizeFeedItems } from './rssSanitizer';

export interface UsdBaseRates {
  EUR: number;
  JPY: number;
  GBP: number;
  CAD: number;
  SEK: number;
  CHF: number;
}

/**
 * Official ICE US Dollar Index (DXY) geometric weighted formula
 * using 1 USD -> foreign currency exchange rates.
 */
export function computeIceDxyIndex(rates: UsdBaseRates): number {
  const { EUR, JPY, GBP, CAD, SEK, CHF } = rates;
  if ([EUR, JPY, GBP, CAD, SEK, CHF].some((v) => !Number.isFinite(v) || v <= 0)) {
    throw new Error('All six DXY basket exchange rates must be positive numbers.');
  }

  const dxy =
    50.14348112 *
    Math.pow(EUR, 0.576) *
    Math.pow(JPY, 0.136) *
    Math.pow(GBP, 0.119) *
    Math.pow(CAD, 0.091) *
    Math.pow(SEK, 0.042) *
    Math.pow(CHF, 0.036);

  return Number(dxy.toFixed(2));
}

export function buildApiEndpoint(baseUrl: string, apiPath: string): string {
  const cleanBase = baseUrl.trim().replace(/\/+$/, '');
  const cleanPath = apiPath.startsWith('/') ? apiPath : `/${apiPath}`;
  return cleanBase ? `${cleanBase}${cleanPath}` : cleanPath;
}

async function fetchJsonSafe<T>(url: string, timeoutMs = 4500): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json') && !contentType.includes('text/plain')) {
      return null;
    }
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchBrowserMarketQuotes(): Promise<MarketQuote[]> {
  const nowIso = new Date().toISOString();

  const [btcTicker, paxgTicker, fxRates] = await Promise.all([
    fetchJsonSafe<{
      lastPrice?: string;
      priceChangePercent?: string;
      highPrice?: string;
      lowPrice?: string;
    }>('https://api.binance.com/api/v3/ticker/24hr?symbol=BTCUSDT'),
    fetchJsonSafe<{
      lastPrice?: string;
      priceChangePercent?: string;
      highPrice?: string;
      lowPrice?: string;
    }>('https://api.binance.com/api/v3/ticker/24hr?symbol=PAXGUSDT'),
    fetchJsonSafe<{ rates?: Partial<UsdBaseRates> }>(
      'https://api.frankfurter.app/latest?from=USD&to=EUR,JPY,GBP,CAD,SEK,CHF'
    ),
  ]);

  let xauPrice = 2648.4;
  let xauChange = 0.64;
  let xauHigh = 2659.1;
  let xauLow = 2628.5;
  let xauLive = false;
  let xauSource = 'Desk Reference Snapshot';

  if (paxgTicker?.lastPrice) {
    xauPrice = Number(Number(paxgTicker.lastPrice).toFixed(2));
    xauChange = Number(Number(paxgTicker.priceChangePercent ?? 0).toFixed(2));
    xauHigh = Number(Number(paxgTicker.highPrice ?? xauPrice).toFixed(2));
    xauLow = Number(Number(paxgTicker.lowPrice ?? xauPrice).toFixed(2));
    xauLive = true;
    xauSource = 'Binance PAXG/XAU';
  }

  let btcPrice = 96420.0;
  let btcChange = 1.82;
  let btcHigh = 97380.0;
  let btcLow = 94250.0;
  let btcLive = false;
  let btcSource = 'Desk Reference Snapshot';

  if (btcTicker?.lastPrice) {
    btcPrice = Number(Number(btcTicker.lastPrice).toFixed(2));
    btcChange = Number(Number(btcTicker.priceChangePercent ?? 0).toFixed(2));
    btcHigh = Number(Number(btcTicker.highPrice ?? btcPrice).toFixed(2));
    btcLow = Number(Number(btcTicker.lowPrice ?? btcPrice).toFixed(2));
    btcLive = true;
    btcSource = 'Binance Spot';
  }

  let dxyPrice = 106.18;
  let dxyLive = false;
  let dxySource = 'Desk Reference Snapshot';
  const r = fxRates?.rates;
  if (r?.EUR && r?.JPY && r?.GBP && r?.CAD && r?.SEK && r?.CHF) {
    dxyPrice = computeIceDxyIndex({
      EUR: r.EUR,
      JPY: r.JPY,
      GBP: r.GBP,
      CAD: r.CAD,
      SEK: r.SEK,
      CHF: r.CHF,
    });
    dxyLive = true;
    dxySource = 'Frankfurter ECB Basket';
  }

  return [
    {
      symbol: 'XAU/USD',
      name: 'Gold Spot Proxy',
      price: xauPrice,
      change24hPct: xauChange,
      high24h: xauHigh,
      low24h: xauLow,
      unit: '$',
      source: xauSource,
      isLive: xauLive,
      updatedAt: nowIso,
      sparkline: [xauLow, (xauLow + xauPrice) / 2, xauPrice * 0.997, xauPrice * 1.002, xauPrice],
    },
    {
      symbol: 'BTC/USD',
      name: 'Bitcoin Spot',
      price: btcPrice,
      change24hPct: btcChange,
      high24h: btcHigh,
      low24h: btcLow,
      unit: '$',
      source: btcSource,
      isLive: btcLive,
      updatedAt: nowIso,
      sparkline: [btcLow, (btcLow + btcPrice) / 2, btcPrice * 0.995, btcPrice * 1.003, btcPrice],
    },
    {
      symbol: 'DXY',
      name: 'US Dollar Index',
      price: dxyPrice,
      change24hPct: 0.0,
      high24h: Number((dxyPrice + 0.25).toFixed(2)),
      low24h: Number((dxyPrice - 0.25).toFixed(2)),
      unit: '',
      source: dxySource,
      isLive: dxyLive,
      updatedAt: nowIso,
      sparkline: [dxyPrice - 0.18, dxyPrice - 0.09, dxyPrice + 0.05, dxyPrice],
    },
  ];
}

const STATIC_RSS_SOURCES: Array<{
  name: string;
  url: string;
  defaultAsset: 'GOLD' | 'BTC' | 'MACRO';
}> = [
  {
    name: 'CoinDesk',
    url: 'https://www.coindesk.com/arc/outboundfeeds/rss/',
    defaultAsset: 'BTC',
  },
  {
    name: 'Cointelegraph',
    url: 'https://cointelegraph.com/rss',
    defaultAsset: 'BTC',
  },
  {
    name: 'Yahoo Finance Gold & BTC',
    url: 'https://feeds.finance.yahoo.com/rss/2.0/headline?s=GC=F,BTC-USD&region=US&lang=en-US',
    defaultAsset: 'GOLD',
  },
  {
    name: 'Federal Reserve',
    url: 'https://www.federalreserve.gov/feeds/press_all.xml',
    defaultAsset: 'MACRO',
  },
];

export async function fetchBrowserRssFeeds(customUrl?: string): Promise<{
  items: RssNewsItem[];
  sources: Array<{ name: string; status: 'live' | 'fallback'; count: number }>;
}> {
  const list = customUrl
    ? [{ name: 'Custom RSS Feed', url: customUrl, defaultAsset: 'MACRO' as const }, ...STATIC_RSS_SOURCES]
    : STATIC_RSS_SOURCES;

  const settled = await Promise.all(
    list.map(async (src) => {
      const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(src.url)}`;
      const data = await fetchJsonSafe<{
        status?: string;
        items?: Array<{
          title?: string;
          description?: string;
          link?: string;
          pubDate?: string;
        }>;
      }>(apiUrl, 5000);

      if (data?.status === 'ok' && Array.isArray(data.items) && data.items.length > 0) {
        const items = normalizeFeedItems(data.items, src.name, src.defaultAsset);
        return { name: src.name, status: 'live' as const, items };
      }
      return { name: src.name, status: 'fallback' as const, items: [] as RssNewsItem[] };
    })
  );

  const merged = settled
    .flatMap((s) => s.items)
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));

  return {
    items: merged.slice(0, 30),
    sources: settled.map((s) => ({
      name: s.name,
      status: s.status,
      count: s.items.length,
    })),
  };
}
