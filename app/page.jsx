"use client";

import { useEffect, useMemo, useState } from "react";

function fmtPct(value) {
  return value === null || value === undefined ? "N/A" : `${Number(value).toFixed(2)}%`;
}

function fmtMoney(value) {
  if (value === null || value === undefined) return "N/A";
  return `$${Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 2 }).format(value)}`;
}

function fmtNumber(value) {
  if (value === null || value === undefined) return "N/A";
  return Intl.NumberFormat("en-US").format(value);
}

function MiniLine({ data, keyName, height = 76 }) {
  const values = data.map((d) => d[keyName]).filter((v) => typeof v === "number");
  if (values.length < 2) return <div className="emptyChart">No chart data</div>;

  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const width = 300;
  const points = data
    .map((d, i) => {
      const v = typeof d[keyName] === "number" ? d[keyName] : min;
      const x = (i / Math.max(1, data.length - 1)) * width;
      const y = height - ((v - min) / span) * (height - 12) - 6;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <svg className="miniLine" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
      <polyline points={points} fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

function LineChart({ data }) {
  const keys = ["blcv", "avlv", "dflv", "iwd", "vtv"];
  const colors = {
    blcv: "#020617",
    avlv: "#2563eb",
    dflv: "#06b6d4",
    iwd: "#16a34a",
    vtv: "#d97706",
  };

  const allValues = data.flatMap((d) => keys.map((k) => d[k]).filter((v) => typeof v === "number"));
  if (allValues.length < 2) return <div className="emptyBigChart">AUM/price momentum data unavailable from source.</div>;

  const min = Math.min(...allValues);
  const max = Math.max(...allValues);
  const span = max - min || 1;
  const width = 760;
  const height = 320;

  const line = (key) =>
    data
      .map((d, i) => {
        const raw = typeof d[key] === "number" ? d[key] : min;
        const x = 44 + (i / Math.max(1, data.length - 1)) * (width - 78);
        const y = height - 42 - ((raw - min) / span) * (height - 86);
        return `${x},${y}`;
      })
      .join(" ");

  return (
    <div>
      <svg className="bigChart" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
        <line x1="44" y1="30" x2="44" y2="278" stroke="#94a3b8" />
        <line x1="44" y1="278" x2="730" y2="278" stroke="#94a3b8" />
        {[80, 140, 200, 260].map((y) => <line key={y} x1="44" y1={y} x2="730" y2={y} stroke="#e2e8f0" strokeDasharray="4" />)}
        {keys.map((key) => (
          <polyline key={key} points={line(key)} fill="none" stroke={colors[key]} strokeWidth={key === "blcv" ? 4 : 3} strokeLinecap="round" />
        ))}
        <text x="45" y="305" fill="#64748b" fontSize="13">6M indexed momentum</text>
      </svg>
      <div className="legend">
        {keys.map((k) => <span key={k}><i style={{ background: colors[k] }} />{k.toUpperCase()}</span>)}
      </div>
    </div>
  );
}

function SourceBadge({ status }) {
  return <span className={`sourceBadge ${status}`}>{status}</span>;
}

export default function Page() {
  const [state, setState] = useState("idle");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [showSources, setShowSources] = useState(false);
  const [holdingsFilter, setHoldingsFilter] = useState("");

  async function refresh() {
    setState("loading");
    setError("");
    try {
      const res = await fetch("/api/blcv-dashboard", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.message || "Data request failed");
      setData(json);
      setState("ready");
    } catch (e) {
      setError(e?.message || String(e));
      setState("error");
    }
  }

  function resetView() {
    setHoldingsFilter("");
    setShowSources(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  useEffect(() => {
    refresh();
  }, []);

  const filteredHoldings = useMemo(() => {
    if (!data) return [];
    const q = holdingsFilter.toLowerCase();
    return data.holdings.filter((h) =>
      h.ticker.toLowerCase().includes(q) ||
      h.name.toLowerCase().includes(q) ||
      h.sector.toLowerCase().includes(q)
    );
  }, [data, holdingsFilter]);

  if (state === "error") {
    return (
      <main className="page">
        <section className="errorBox">
          <h1>Dashboard data failed</h1>
          <p>{error}</p>
          <button onClick={refresh}>Try again</button>
        </section>
      </main>
    );
  }

  const loading = state === "loading" || !data;

  return (
    <main className="page">
      <section className="hero">
        <div>
          <div className="pills">
            <span>BLCV</span>
            <span>Product Strategist Dashboard</span>
            <span>Refreshable public-data prototype</span>
          </div>
          <h1>BLCV Product Strategist Dashboard</h1>
          <p>
            Strategy score, AUM and return context, competitor pressure, AI snapshot, holdings,
            sector allocation, watchlist alerts, and opportunity score drivers.
          </p>
          <div className="actions">
            <button className="primary" onClick={refresh} disabled={loading}>{loading ? "Refreshing..." : "Refresh data"}</button>
            <button className="secondary" onClick={resetView}>Reset view</button>
            <button className="secondary" onClick={() => setShowSources(!showSources)}>{showSources ? "Hide sources" : "Show sources"}</button>
          </div>
          <p className="lastUpdated">Last refreshed: {data ? new Date(data.asOf).toLocaleString() : "loading..."}</p>
        </div>

        <div className="scoreHero">
          <div className="scoreTop">
            <span>Strategy Score</span>
            <b>{data?.score.label || "Loading"}</b>
          </div>
          <div className="scoreNumber">{data?.score.total || "--"}<small>/100</small></div>
          {data && <MiniLine data={data.score.trend} keyName="score" />}
        </div>
      </section>

      {showSources && data && (
        <section className="card sourcePanel">
          <div className="sectionHead">
            <div>
              <label>Source status</label>
              <h2>What loaded and what did not</h2>
            </div>
          </div>
          <div className="sourceGrid">
            {data.sourceStatus.map((s) => (
              <div className="sourceItem" key={s.name}>
                <div><strong>{s.name}</strong><SourceBadge status={s.status} /></div>
                <p>{s.note}</p>
                {s.url && <a href={s.url} target="_blank">Open source</a>}
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="kpiGrid">
        <div className="card kpi"><label>AUM</label><strong>{fmtMoney(data?.fund.aum)}</strong><p>Public quote total assets where available.</p></div>
        <div className="card kpi"><label>1Y return</label><strong>{fmtPct(data?.fund.oneYearReturn)}</strong><p>Calculated from 1Y monthly market data.</p></div>
        <div className="card kpi"><label>Expense ratio</label><strong>{fmtPct(data?.fund.expenseRatio)}</strong><p>Compare directly against IWD, VTV, AVLV, DFLV.</p></div>
        <div className="card kpi"><label>Holdings</label><strong>{fmtNumber(data?.fund.holdingsCount)}</strong><p>From public iShares holdings when available.</p></div>
        <div className="card kpi"><label>Top holding weight</label><strong>{fmtPct(data?.fund.topHoldingWeight)}</strong><p>Shows concentration of top position.</p></div>
        <div className="card kpi"><label>Dividend yield</label><strong>{fmtPct(data?.fund.dividendYield)}</strong><p>Official page or quote source where available.</p></div>
        <div className="card kpi"><label>Inception date</label><strong>{data?.fund.inceptionDate || "N/A"}</strong><p>Official page where parsed.</p></div>
      </section>

      <section className="grid two">
        <div className="card">
          <div className="sectionHead">
            <div><label>AUM growth / momentum</label><h2>AUM growth and market momentum proxy</h2></div>
          </div>
          {data && <LineChart data={data.aumGrowth} />}
        </div>

        <div className="card">
          <div className="sectionHead">
            <div><label>Net flows chart</label><h2>Net flows proxy</h2></div>
          </div>
          <div className="bars">
            {data?.netFlows.map((f, i) => (
              <div key={i} className="barCol">
                <div className="barFill" style={{ height: `${Math.max(8, Math.abs(f.blcv || 0) * 8 + 16)}px` }} />
                <span>{f.month}</span>
              </div>
            ))}
          </div>
          <p className="hint">For production, connect an ETF flows provider. This prototype uses price/AUM momentum when true flows are unavailable.</p>
        </div>
      </section>

      <section className="card ai">
        <div className="sectionHead">
          <div><label>AI strategy snapshot</label><h2>What the strategist should know before the meeting</h2></div>
        </div>
        <div className="snapshotGrid">
          <div><strong>Story</strong><p>{data?.aiSnapshot.story}</p></div>
          <div><strong>Strength</strong><p>{data?.aiSnapshot.strength}</p></div>
          <div><strong>Weakness</strong><p>{data?.aiSnapshot.weakness}</p></div>
          <div><strong>Positioning</strong><p>{data?.aiSnapshot.positioning}</p></div>
        </div>
      </section>

      <section className="card grid">
        <div className="sectionHead">
          <div><label>Top competitors comparison</label><h2>BLCV versus key peers</h2></div>
        </div>
        <div className="tableWrap">
          <table>
            <thead><tr><th>ETF</th><th>Strategy</th><th>AUM</th><th>1Y Return</th><th>Expense</th><th>Yield</th><th>Threat</th><th>Why it matters</th></tr></thead>
            <tbody>
              {data?.competitors.map((c) => (
                <tr key={c.ticker}>
                  <td><strong>{c.ticker}</strong><br/><span>{c.name}</span></td>
                  <td>{c.strategy}</td>
                  <td>{fmtMoney(c.assets)}</td>
                  <td>{fmtPct(c.oneYearReturn)}</td>
                  <td>{fmtPct(c.expenseRatio)}</td>
                  <td>{fmtPct(c.dividendYield)}</td>
                  <td><span className={`threat ${String(c.threatLevel).toLowerCase()}`}>{c.threatLevel}</span></td>
                  <td>{c.whyItMatters}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid two">
        <div className="card">
          <div className="sectionHead">
            <div><label>Top holdings</label><h2>Current top holdings</h2></div>
            <input value={holdingsFilter} onChange={(e) => setHoldingsFilter(e.target.value)} placeholder="Search holdings" />
          </div>
          <div className="tableWrap">
            <table>
              <thead><tr><th>Ticker</th><th>Name</th><th>Sector</th><th>Weight</th></tr></thead>
              <tbody>
                {filteredHoldings.length ? filteredHoldings.map((h) => (
                  <tr key={`${h.ticker}-${h.name}`}><td><strong>{h.ticker}</strong></td><td>{h.name}</td><td>{h.sector}</td><td>{fmtPct(h.weight)}</td></tr>
                )) : <tr><td colSpan="4">Holdings unavailable from source. Open source status before using in a meeting.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="sectionHead">
            <div><label>Sector allocation</label><h2>Portfolio sector view</h2></div>
          </div>
          <div className="sectorList">
            {data?.sectorAllocation.length ? data.sectorAllocation.map((s) => (
              <div className="sector" key={s.sector}>
                <div><strong>{s.sector}</strong><span>{fmtPct(s.weight)}</span></div>
                <b style={{ width: `${Math.min(100, s.weight * 3)}%` }} />
              </div>
            )) : <p className="hint">Sector allocation unavailable until holdings source loads.</p>}
          </div>
        </div>
      </section>

      <section className="grid two">
        <div className="card">
          <div className="sectionHead"><div><label>Key watchlist alerts</label><h2>Risks and opportunities</h2></div></div>
          <div className="alertGrid">
            {data?.alerts.map((a, i) => (
              <div className={`alert ${String(a.type).toLowerCase()}`} key={i}>
                <span>{a.type}</span>
                <strong>{a.title}</strong>
                <p>{a.note}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="sectionHead"><div><label>Opportunity score drivers</label><h2>Why the strategy score is {data?.score.total || "--"}</h2></div></div>
          <div className="drivers">
            {data?.score.drivers.map((d) => (
              <div className="driver" key={d.name}>
                <div><strong>{d.name}</strong><span>{d.score}/100</span></div>
                <i><b style={{ width: `${d.score}%` }} /></i>
                <p>{d.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
