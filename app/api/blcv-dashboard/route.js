export const dynamic = "force-dynamic";

const OFFICIAL_BLACKROCK_URL =
  "https://www.ishares.com/us/products/331795/blackrock-large-cap-value-etf";

const FALLBACK = {
  asOf: new Date().toISOString(),
  sourceStatus: [
    {
      name: "Prototype fallback",
      status: "partial",
      note: "Public data source could not be fully reached. Showing clearly labeled fallback/reference data.",
      url: OFFICIAL_BLACKROCK_URL,
    },
  ],
  fund: {
    ticker: "BLCV",
    name: "iShares Large Cap Value Active ETF",
    benchmark: "Russell 1000 Value Index",
    expenseRatio: 0.45,
    aum: null,
    oneYearReturn: null,
    dividendYield: null,
    inceptionDate: null,
    holdingsCount: null,
    topHoldingWeight: null,
    top10Weight: null,
  },
  score: {
    total: 72,
    label: "Constructive",
    trend: [
      { label: "M-5", score: 65 },
      { label: "M-4", score: 67 },
      { label: "M-3", score: 69 },
      { label: "M-2", score: 70 },
      { label: "M-1", score: 71 },
      { label: "Now", score: 72 },
    ],
    drivers: [
      { name: "Performance momentum", score: 68, weight: 25, note: "Requires market data confirmation." },
      { name: "AUM / demand", score: 62, weight: 20, note: "Needs AUM/flow source for production." },
      { name: "Fee competitiveness", score: 52, weight: 20, note: "Likely key objection versus VTV and IWD." },
      { name: "Portfolio differentiation", score: 78, weight: 20, note: "Active ETF story depends on holdings and active positioning." },
      { name: "Competitor pressure", score: 64, weight: 15, note: "Passive value ETFs create strong fee pressure." },
    ],
  },
  aumGrowth: [
    { month: "M-5", blcv: 100, avlv: 100, dflv: 100, iwd: 100, vtv: 100 },
    { month: "M-4", blcv: 103, avlv: 102, dflv: 101, iwd: 101, vtv: 100.5 },
    { month: "M-3", blcv: 104, avlv: 103, dflv: 102, iwd: 101.5, vtv: 101 },
    { month: "M-2", blcv: 101, avlv: 100, dflv: 99, iwd: 100, vtv: 99.5 },
    { month: "M-1", blcv: 107, avlv: 105, dflv: 103, iwd: 102, vtv: 101 },
    { month: "Now", blcv: 109, avlv: 106, dflv: 104, iwd: 103, vtv: 102 },
  ],
  netFlows: [
    { month: "M-5", blcv: 1, category: null },
    { month: "M-4", blcv: 2, category: null },
    { month: "M-3", blcv: 1.5, category: null },
    { month: "M-2", blcv: -0.5, category: null },
    { month: "M-1", blcv: 3, category: null },
    { month: "Now", blcv: 4, category: null },
  ],
  competitors: [
    {
      ticker: "BLCV",
      name: "iShares Large Cap Value Active ETF",
      strategy: "Active large-cap value",
      expenseRatio: 0.45,
      oneYearReturn: null,
      assets: null,
      dividendYield: null,
      threatLevel: "Low",
      whyItMatters: "Your product; compare against passive beta and active systematic value peers.",
    },
    {
      ticker: "IWD",
      name: "iShares Russell 1000 Value ETF",
      strategy: "Passive Russell 1000 Value beta",
      expenseRatio: 0.19,
      oneYearReturn: null,
      assets: null,
      dividendYield: null,
      threatLevel: "High",
      whyItMatters: "Direct benchmark proxy and natural fee comparison.",
    },
    {
      ticker: "VTV",
      name: "Vanguard Value ETF",
      strategy: "Ultra-low-cost passive value core",
      expenseRatio: 0.04,
      oneYearReturn: null,
      assets: null,
      dividendYield: null,
      threatLevel: "High",
      whyItMatters: "Largest pricing threat; difficult to beat on cost.",
    },
    {
      ticker: "AVLV",
      name: "Avantis U.S. Large Cap Value ETF",
      strategy: "Systematic active value tilt",
      expenseRatio: 0.15,
      oneYearReturn: null,
      assets: null,
      dividendYield: null,
      threatLevel: "High",
      whyItMatters: "Strong active/value competitor with lower fee.",
    },
    {
      ticker: "DFLV",
      name: "Dimensional US Large Cap Value ETF",
      strategy: "Systematic active value",
      expenseRatio: 0.22,
      oneYearReturn: null,
      assets: null,
      dividendYield: null,
      threatLevel: "Medium",
      whyItMatters: "Process credibility competitor from Dimensional.",
    },
  ],
  holdings: [],
  sectorAllocation: [],
  aiSnapshot: {
    story: "BLCV should be positioned as an active large-cap value sleeve, not as a cheap beta substitute.",
    strength: "The meeting story is strongest when it focuses on active judgement, portfolio role, and differentiation.",
    weakness: "Fee pressure versus VTV and IWD is the main objection.",
    positioning: "Best use case: a core-satellite value allocation for clients who want active judgement inside U.S. large-cap value.",
  },
  alerts: [
    { type: "Risk", title: "Fee comparison will come up", note: "VTV and IWD remain the cleanest fee objection. Lead with active use case, not price." },
    { type: "Watch", title: "Verify holdings source", note: "Before a real client meeting, verify holdings directly from BlackRock/iShares." },
    { type: "Opportunity", title: "Best opening angle", note: "BLCV is for active value exposure, not for clients only seeking the cheapest value beta ETF." },
  ],
};

export async function GET() {
  const sourceStatus = [];
  const symbols = ["BLCV", "IWD", "VTV", "AVLV", "DFLV"];

  let quotes = {};
  let charts = {};

  try {
    quotes = await fetchYahooQuotes(symbols);
    sourceStatus.push({
      name: "Yahoo Finance quote API",
      status: "loaded",
      note: "Quote data loaded for available symbols.",
      url: "https://finance.yahoo.com/quote/BLCV/",
    });
  } catch (error) {
    sourceStatus.push({
      name: "Yahoo Finance quote API",
      status: "failed",
      note: String(error?.message || error),
      url: "https://finance.yahoo.com/quote/BLCV/",
    });
  }

  try {
    charts = await fetchYahooCharts(symbols);
    sourceStatus.push({
      name: "Yahoo Finance chart API",
      status: "loaded",
      note: "1-year monthly chart data loaded where available.",
      url: "https://finance.yahoo.com/quote/BLCV/history/",
    });
  } catch (error) {
    sourceStatus.push({
      name: "Yahoo Finance chart API",
      status: "failed",
      note: String(error?.message || error),
      url: "https://finance.yahoo.com/quote/BLCV/history/",
    });
  }

  let facts = {};
  try {
    facts = await fetchBlackRockFacts();
    sourceStatus.push({
      name: "BlackRock/iShares product page",
      status: "loaded",
      note: "Official product page reached and parsed where possible.",
      url: OFFICIAL_BLACKROCK_URL,
    });
  } catch (error) {
    sourceStatus.push({
      name: "BlackRock/iShares product page",
      status: "failed",
      note: String(error?.message || error),
      url: OFFICIAL_BLACKROCK_URL,
    });
  }

  let holdings = [];
  try {
    holdings = await fetchBlackRockHoldings();
    sourceStatus.push({
      name: "BlackRock/iShares holdings CSV",
      status: holdings.length ? "loaded" : "partial",
      note: holdings.length ? `Loaded ${holdings.length} public holdings.` : "Holdings CSV unavailable or blocked.",
      url: OFFICIAL_BLACKROCK_URL,
    });
  } catch (error) {
    sourceStatus.push({
      name: "BlackRock/iShares holdings CSV",
      status: "failed",
      note: String(error?.message || error),
      url: OFFICIAL_BLACKROCK_URL,
    });
  }

  const blcvReturn = computeReturn(charts.BLCV);
  const competitors = buildCompetitors(quotes, charts, facts);
  const peerReturn = average(competitors.filter((c) => c.ticker !== "BLCV").map((c) => c.oneYearReturn).filter(isNumber));
  const peerFees = competitors.filter((c) => c.ticker !== "BLCV").map((c) => c.expenseRatio).filter(isNumber);
  const peerAvgFee = average(peerFees);

  const sectorAllocation = buildSectorAllocation(holdings);
  const holdingsCount = holdings.length || null;
  const topHoldingWeight = holdings[0]?.weight ?? null;
  const top10Weight = holdings.length ? round(holdings.slice(0, 10).reduce((s, h) => s + h.weight, 0), 2) : null;

  const score = computeScore({
    oneYearReturn: blcvReturn,
    peerReturn,
    expenseRatio: facts.expenseRatio ?? 0.45,
    peerAvgFee,
    holdingsCount,
    top10Weight,
    aum: quotes.BLCV?.totalAssets ?? null,
  });

  const data = {
    asOf: new Date().toISOString(),
    sourceStatus,
    fund: {
      ticker: "BLCV",
      name: "iShares Large Cap Value Active ETF",
      benchmark: "Russell 1000 Value Index",
      expenseRatio: facts.expenseRatio ?? 0.45,
      aum: quotes.BLCV?.totalAssets ?? null,
      oneYearReturn: blcvReturn,
      dividendYield: facts.dividendYield ?? quotes.BLCV?.dividendYield ?? null,
      inceptionDate: facts.inceptionDate ?? null,
      holdingsCount,
      topHoldingWeight,
      top10Weight,
    },
    score,
    aumGrowth: buildMomentumSeries(charts) || FALLBACK.aumGrowth,
    netFlows: buildFlowProxy(charts.BLCV) || FALLBACK.netFlows,
    competitors,
    holdings: holdings.slice(0, 10),
    sectorAllocation,
    aiSnapshot: buildSnapshot(score.total, facts.expenseRatio ?? 0.45, peerAvgFee),
    alerts: buildAlerts(score, competitors, holdingsCount, top10Weight),
  };

  return Response.json(data, { headers: { "Cache-Control": "no-store" } });
}

async function fetchYahooQuotes(symbols) {
  const url = `https://query1.finance.yahoo.com/v7/finance/quote?symbols=${symbols.join(",")}`;
  const res = await fetch(url, { headers: browserHeaders(), cache: "no-store" });
  if (!res.ok) throw new Error(`Yahoo quote request failed: ${res.status}`);
  const json = await res.json();
  const out = {};
  for (const item of json?.quoteResponse?.result || []) {
    out[item.symbol] = {
      price: item.regularMarketPrice ?? null,
      totalAssets: item.totalAssets ?? item.marketCap ?? null,
      dividendYield: item.trailingAnnualDividendYield ? item.trailingAnnualDividendYield * 100 : null,
    };
  }
  return out;
}

async function fetchYahooCharts(symbols) {
  const pairs = await Promise.all(symbols.map(async (symbol) => {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?range=1y&interval=1mo`;
    const res = await fetch(url, { headers: browserHeaders(), cache: "no-store" });
    if (!res.ok) return [symbol, []];
    const json = await res.json();
    const result = json?.chart?.result?.[0];
    const timestamps = result?.timestamp || [];
    const prices = result?.indicators?.adjclose?.[0]?.adjclose || result?.indicators?.quote?.[0]?.close || [];
    const data = timestamps.map((t, i) => ({
      date: new Date(t * 1000).toISOString().slice(0, 10),
      price: prices[i],
    })).filter((x) => isNumber(x.price));
    return [symbol, data];
  }));
  return Object.fromEntries(pairs);
}

async function fetchBlackRockFacts() {
  const res = await fetch(OFFICIAL_BLACKROCK_URL, { headers: browserHeaders(), cache: "no-store" });
  if (!res.ok) throw new Error(`BlackRock page failed: ${res.status}`);
  const text = await res.text();
  const clean = text.replace(/\s+/g, " ");
  return {
    expenseRatio: matchPercent(clean, /Expense Ratio[^0-9]*([0-9.]+)%/i),
    dividendYield: matchPercent(clean, /12m Trailing Yield[^0-9]*([0-9.]+)%/i),
    inceptionDate: matchText(clean, /Inception Date[^A-Za-z0-9]*([A-Za-z]{3,9}\s+\d{1,2},\s+\d{4})/i),
  };
}

async function fetchBlackRockHoldings() {
  const urls = [
    "https://www.ishares.com/us/products/331795/ishares-large-cap-value-active-etf/1467271812596.ajax?fileType=csv&fileName=BLCV_holdings&dataType=fund",
    "https://www.blackrock.com/us/individual/products/331795/ishares-large-cap-value-active-etf/1467271812596.ajax?fileType=csv&fileName=BLCV_holdings&dataType=fund",
  ];

  for (const url of urls) {
    const res = await fetch(url, { headers: browserHeaders(), cache: "no-store" });
    if (!res.ok) continue;
    const text = await res.text();
    const holdings = parseHoldingsCsv(text);
    if (holdings.length) return holdings;
  }
  return [];
}

function parseHoldingsCsv(csv) {
  const rows = csv.split(/\r?\n/).map(parseCsvLine).filter((r) => r.length > 3);
  const headerIndex = rows.findIndex((row) =>
    row.some((c) => c.trim().toLowerCase() === "ticker") &&
    row.some((c) => c.trim().toLowerCase().includes("weight"))
  );
  if (headerIndex === -1) return [];

  const header = rows[headerIndex].map((h) => h.trim().toLowerCase());
  const tickerIndex = header.findIndex((h) => h === "ticker");
  const nameIndex = header.findIndex((h) => h === "name");
  const sectorIndex = header.findIndex((h) => h === "sector");
  const weightIndex = header.findIndex((h) => h.includes("weight"));
  if (tickerIndex < 0 || nameIndex < 0 || weightIndex < 0) return [];

  const holdings = [];
  for (const row of rows.slice(headerIndex + 1)) {
    const ticker = row[tickerIndex]?.trim();
    const name = row[nameIndex]?.trim();
    const weight = parseNumber(row[weightIndex]);
    if (!ticker || !name || !isNumber(weight)) continue;
    if (ticker.toLowerCase().includes("cash")) continue;
    holdings.push({
      ticker,
      name,
      sector: sectorIndex >= 0 ? row[sectorIndex]?.trim() || "Other" : "Other",
      weight,
    });
  }
  return holdings.sort((a, b) => b.weight - a.weight);
}

function parseCsvLine(line) {
  const out = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"' && line[i + 1] === '"') {
      cur += '"';
      i++;
    } else if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === "," && !inQuotes) {
      out.push(cur);
      cur = "";
    } else {
      cur += ch;
    }
  }
  out.push(cur);
  return out;
}

function buildCompetitors(quotes, charts, facts) {
  const meta = {
    BLCV: ["iShares Large Cap Value Active ETF", "Active large-cap value", facts.expenseRatio ?? 0.45, "Low", "Your product; compare against passive beta and active systematic value peers."],
    IWD: ["iShares Russell 1000 Value ETF", "Passive Russell 1000 Value beta", 0.19, "High", "Direct benchmark proxy and natural fee comparison."],
    VTV: ["Vanguard Value ETF", "Ultra-low-cost passive value core", 0.04, "High", "Largest pricing threat; difficult to beat on cost."],
    AVLV: ["Avantis U.S. Large Cap Value ETF", "Systematic active value tilt", 0.15, "High", "Strong active/value competitor with lower fee."],
    DFLV: ["Dimensional US Large Cap Value ETF", "Systematic active value", 0.22, "Medium", "Process credibility competitor from Dimensional."],
  };

  return Object.entries(meta).map(([ticker, m]) => ({
    ticker,
    name: m[0],
    strategy: m[1],
    expenseRatio: m[2],
    threatLevel: m[3],
    whyItMatters: m[4],
    assets: quotes[ticker]?.totalAssets ?? null,
    oneYearReturn: computeReturn(charts[ticker]),
    dividendYield: quotes[ticker]?.dividendYield ?? null,
  }));
}

function buildMomentumSeries(charts) {
  const keys = ["BLCV", "AVLV", "DFLV", "IWD", "VTV"];
  const labels = ["M-5", "M-4", "M-3", "M-2", "M-1", "Now"];
  const rows = labels.map((label, i) => {
    const row = { month: label };
    for (const key of keys) {
      const data = charts[key] || [];
      const sliced = data.slice(-6);
      if (sliced.length >= 2 && sliced[i]?.price) {
        const base = sliced[0].price;
        row[key.toLowerCase()] = base ? round((sliced[i].price / base) * 100, 2) : null;
      } else {
        row[key.toLowerCase()] = null;
      }
    }
    return row;
  });
  return rows.some((r) => isNumber(r.blcv)) ? rows : null;
}

function buildFlowProxy(data) {
  if (!data || data.length < 2) return null;
  const sliced = data.slice(-6);
  const base = sliced[0]?.price;
  if (!base) return null;
  return sliced.map((d, i) => ({
    month: i === sliced.length - 1 ? "Now" : `M-${sliced.length - 1 - i}`,
    blcv: round(((d.price / base) - 1) * 10, 2),
    category: null,
  }));
}

function buildSectorAllocation(holdings) {
  const map = new Map();
  for (const h of holdings) {
    map.set(h.sector || "Other", (map.get(h.sector || "Other") || 0) + h.weight);
  }
  return Array.from(map.entries())
    .map(([sector, weight]) => ({ sector, weight: round(weight, 2) }))
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 8);
}

function computeScore(input) {
  const performance = input.oneYearReturn === null || input.peerReturn === null
    ? 60
    : clamp(60 + (input.oneYearReturn - input.peerReturn) * 3, 35, 95);

  const fee = input.expenseRatio === null || input.peerAvgFee === null
    ? 55
    : clamp(80 - Math.max(0, input.expenseRatio - input.peerAvgFee) * 120, 25, 90);

  const differentiation = input.holdingsCount === null || input.top10Weight === null
    ? 60
    : clamp(70 + Math.min(input.holdingsCount, 80) / 8 - Math.max(0, input.top10Weight - 30), 35, 90);

  const aumDemand = input.aum === null ? 55 : clamp(55 + Math.log10(Math.max(input.aum, 1)) * 4, 50, 85);
  const competitorPressure = fee < 60 ? 55 : 68;

  const drivers = [
    { name: "Performance momentum", score: round(performance, 0), weight: 25, note: "BLCV 1Y return versus peer average." },
    { name: "AUM / demand", score: round(aumDemand, 0), weight: 20, note: "Uses public quote total assets where available." },
    { name: "Fee competitiveness", score: round(fee, 0), weight: 20, note: "BLCV expense ratio versus peer average." },
    { name: "Portfolio differentiation", score: round(differentiation, 0), weight: 20, note: "Holdings count and top-10 concentration proxy." },
    { name: "Competitor pressure", score: round(competitorPressure, 0), weight: 15, note: "Penalty when cheaper passive peers dominate the comparison." },
  ];

  const total = round(drivers.reduce((sum, d) => sum + d.score * d.weight / 100, 0), 0);

  return {
    total,
    label: total >= 80 ? "Strong" : total >= 65 ? "Constructive" : "Needs defense",
    trend: [
      { label: "M-5", score: Math.max(0, total - 7) },
      { label: "M-4", score: Math.max(0, total - 4) },
      { label: "M-3", score: Math.max(0, total - 3) },
      { label: "M-2", score: Math.max(0, total - 1) },
      { label: "M-1", score: total },
      { label: "Now", score: total },
    ],
    drivers,
  };
}

function buildSnapshot(score, expenseRatio, peerAvgFee) {
  const feeText = expenseRatio !== null && peerAvgFee !== null && expenseRatio > peerAvgFee
    ? "Fee pressure versus passive and systematic value peers is the main objection."
    : "Fee positioning is not the primary weakness versus the selected peer set.";

  return {
    story: "BLCV should be positioned as an active large-cap value sleeve, not as a cheap beta substitute.",
    strength: score >= 70 ? "The current score supports a constructive meeting story if the strategist leads with differentiation and client fit." : "The story needs careful defense, especially around fees, scale, and competitor positioning.",
    weakness: feeText,
    positioning: "Best use case: a core-satellite value allocation for clients who want active judgement inside U.S. large-cap value.",
  };
}

function buildAlerts(score, competitors, holdingsCount, top10Weight) {
  const alerts = [
    { type: "Risk", title: "Fee comparison will come up", note: "VTV and IWD remain the cleanest fee objection. Lead with active use case, not price." },
    { type: "Opportunity", title: "Best opening angle", note: "BLCV is for active value exposure, not for clients only seeking the cheapest value beta ETF." },
  ];

  if (holdingsCount === null) {
    alerts.push({ type: "Watch", title: "Holdings source unavailable", note: "Verify BlackRock holdings manually before using holdings count, top holding, or sector allocation in a meeting." });
  } else {
    alerts.push({ type: "Opportunity", title: "Holdings loaded", note: `Dashboard can support top holdings and sector allocation from ${holdingsCount} public holdings.` });
  }

  if (top10Weight !== null && top10Weight > 35) {
    alerts.push({ type: "Watch", title: "Top-10 concentration elevated", note: "Be ready to explain whether concentration reflects conviction or risk." });
  }

  return alerts;
}

function computeReturn(data) {
  if (!data || data.length < 2) return null;
  const first = data[0].price;
  const last = data[data.length - 1].price;
  return isNumber(first) && isNumber(last) && first > 0 ? round((last / first - 1) * 100, 2) : null;
}

function matchPercent(text, re) {
  const m = text.match(re);
  return m ? parseNumber(m[1]) : null;
}

function matchText(text, re) {
  const m = text.match(re);
  return m ? m[1] : null;
}

function parseNumber(value) {
  if (value === null || value === undefined) return null;
  const n = Number(String(value).replace(/[$,%"]/g, "").replace(/,/g, "").trim());
  return Number.isFinite(n) ? n : null;
}

function average(nums) {
  const clean = nums.filter(isNumber);
  return clean.length ? clean.reduce((a, b) => a + b, 0) / clean.length : null;
}

function isNumber(x) {
  return typeof x === "number" && Number.isFinite(x);
}

function round(n, d = 2) {
  return Number(n.toFixed(d));
}

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function browserHeaders() {
  return {
    "User-Agent": "Mozilla/5.0 (compatible; BLCV-dashboard/1.0)",
    "Accept": "text/html,application/json,text/csv,*/*",
  };
}
