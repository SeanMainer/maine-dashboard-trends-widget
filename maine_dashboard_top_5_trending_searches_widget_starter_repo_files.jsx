// Repo: maine-dashboard-trends-widget
// Description: Next.js starter for the Maine Dashboard with a single widget: “Top 5 Trending Searches in Maine”.
// Includes Tailwind (minimal config), MIT License, and README. Ready to clone & run.

// =========================
// File: package.json
// =========================
{
  "name": "maine-dashboard-trends-widget",
  "version": "0.0.1",
  "private": true,
  "license": "MIT",
  "scripts": {
    "dev": "next dev -p 5173",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "next": "14.2.5",
    "react": "18.2.0",
    "react-dom": "18.2.0"
  },
  "devDependencies": {
    "autoprefixer": "10.4.20",
    "eslint": "8.57.0",
    "eslint-config-next": "14.2.5",
    "postcss": "8.4.41",
    "tailwindcss": "3.4.9"
  }
}

// =========================
// File: next.config.js
// =========================
/** @type {import('next').NextConfig} */
const nextConfig = { reactStrictMode: true };
module.exports = nextConfig;

// =========================
// File: postcss.config.js
// =========================
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};

// =========================
// File: tailwind.config.js
// =========================
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./pages/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./app/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Roboto", "Inter", "Noto Sans", "Ubuntu", "Cantarell", "Helvetica Neue", "Arial", "sans-serif"],
      },
      colors: {
        // Approximate METLN-like news aesthetic; easy to swap later.
        ink: "#0F172A",        // deep slate/ink
        pine: "#0E7490",       // pine teal accent
        buoy: "#B91C1C",       // buoy red accent
        paper: "#F8FAFC",      // background
      },
      boxShadow: {
        card: "0 8px 24px rgba(15, 23, 42, 0.06)",
      },
      borderRadius: {
        brand: "1.25rem", // ~rounded-2xl but named
      },
    },
  },
  plugins: [],
};

// =========================
// File: pages/_app.jsx
// =========================
import "../styles/globals.css";

export default function App({ Component, pageProps }) {
  return <Component {...pageProps} />;
}

// =========================
// File: styles/globals.css
// =========================
@tailwind base;
@tailwind components;
@tailwind utilities;

/* Brand tokens (override here later if METLN shares exact values) */
:root {
  --brand-ink: #0F172A;
  --brand-pine: #0E7490;
  --brand-buoy: #B91C1C;
  --brand-paper: #F8FAFC;
}

body {
  @apply bg-paper text-ink antialiased;
}

/* Card style matching METLN-ish look: soft corners, subtle shadow, clean typography */
.card {
  @apply bg-white rounded-brand shadow-card border border-slate-100;
}
.card-header {
  @apply flex items-center justify-between mb-3;
}
.card-title {
  @apply text-xl font-semibold tracking-tight;
}
.card-subtle {
  @apply text-xs text-slate-500;
}

/* Pill badge */
.badge {
  @apply text-xs px-2 py-1 rounded-full bg-slate-100 text-slate-600;
}

/* Brand button (future-proof) */
.btn-primary {
  @apply inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-pine text-white hover:opacity-90 transition;
}

// =========================
// File: pages/index.jsx
// =========================
import { useEffect, useState } from "react";

export default function Home() {
  const [items, setItems] = useState([]);
  const [source, setSource] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const run = async () => {
      try {
        const res = await fetch("/api/maine-trends");
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        setItems(data.items || []);
        setSource(data.source || null);
      } catch (e) {
        setError(e.message);
      }
    };
    run();
  }, []);

  return (
    <main className="min-h-screen p-6">
      <div className="max-w-3xl mx-auto">
        <header className="mb-6">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-pine/10 grid place-items-center">
              <span className="text-pine font-bold">MD</span>
            </div>
            <div>
              <h1 className="text-3xl font-semibold tracking-tight">Maine Dashboard</h1>
              <p className="text-sm text-slate-600 mt-0.5">
                Starter widget • Top 5 trending Google searches <span className="font-medium">today</span>.
                <span className="ml-1">(State-level when available; falls back to U.S. realtime)</span>
              </p>
            </div>
          </div>
        </header>

        <section className="card p-5">
          <div className="card-header">
            <h2 className="card-title">Top 5 Trending Searches</h2>
            {source && <span className="badge">{source}</span>}
          </div>

          {error && (
            <div className="text-sm text-red-700 mb-3">Failed to load data: {error}</div>
          )}

          {items.length === 0 ? (
            <div className="animate-pulse h-24 bg-slate-100 rounded-lg" />
          ) : (
            <ol className="space-y-3 list-decimal list-inside">
              {items.map((it, idx) => (
                <li key={idx} className="">
                  <div className="flex items-start gap-3">
                    <div className="flex-1">
                      <div className="font-medium leading-snug">
                        {it.query}
                      </div>
                      {it.exploreUrl && (
                        <a href={it.exploreUrl} target="_blank" rel="noreferrer" className="text-xs underline text-pine">View on Google Trends</a>
                      )}
                    </div>
                    {typeof it.searches === "number" && (
                      <div className="text-xs text-slate-500 shrink-0">{it.searches.toLocaleString()} searches</div>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          )}

          <div className="card-subtle mt-4">
            Tip: add <code>SERPAPI_KEY</code> to <code>.env.local</code> for state-specific results (US-ME) when available.
          </div>
        </section>

        <footer className="mt-8 text-xs text-slate-500">
          © {new Date().getFullYear()} Maine Dashboard (prototype)
        </footer>
      </div>
    </main>
  );
}

// =========================
// File: pages/api/maine-trends.js
// =========================
export default async function handler(req, res) {
  try {
    const apiKey = process.env.SERPAPI_KEY?.trim();

    if (apiKey) {
      // SerpAPI: Google Trends Trending Now — try Maine (US-ME)
      const dailyUrl = new URL("https://serpapi.com/search");
      dailyUrl.searchParams.set("engine", "google_trends_trending_now");
      dailyUrl.searchParams.set("geo", "US-ME");
      dailyUrl.searchParams.set("hl", "en-US");
      dailyUrl.searchParams.set("api_key", apiKey);

      const r1 = await fetch(dailyUrl, { headers: { "User-Agent": "MaineDashboard/1.0" } });
      if (r1.ok) {
        const j = await r1.json();
        const dailyItems = (j.trending_searches || [])
          .slice(0, 5)
          .map((t) => ({
            query: t.title,
            searches: parseFormattedTraffic(t.formattedTraffic),
            exploreUrl: t.explore_link || null,
          }));
        if (dailyItems.length) {
          return res.status(200).json({ items: dailyItems, source: "Google Trends via SerpAPI (US-ME)" });
        }
      }

      // Realtime attempt (hint via `when=now`, some accounts support it)
      const rtUrl = new URL("https://serpapi.com/search");
      rtUrl.searchParams.set("engine", "google_trends_trending_now");
      rtUrl.searchParams.set("geo", "US-ME");
      rtUrl.searchParams.set("hl", "en-US");
      rtUrl.searchParams.set("when", "now");
      rtUrl.searchParams.set("api_key", apiKey);
      const r2 = await fetch(rtUrl, { headers: { "User-Agent": "MaineDashboard/1.0" } });
      if (r2.ok) {
        const j2 = await r2.json();
        const rtItems = (j2.trending_searches || [])
          .slice(0, 5)
          .map((t) => ({ query: t.title, searches: parseFormattedTraffic(t.formattedTraffic), exploreUrl: t.explore_link || null }));
        if (rtItems.length) {
          return res.status(200).json({ items: rtItems, source: "Google Trends via SerpAPI (US-ME realtime)" });
        }
      }
    }

    // Public fallback: Google US realtime stories → entity names (no key required)
    const rt = await fetch("https://trends.google.com/trends/api/realtimetrends?hl=en-US&tz=-240&cat=all&fi=0&fs=0&geo=US&ri=300&rs=20&sort=0", {
      headers: { "User-Agent": "MaineDashboard/1.0" },
    });
    if (!rt.ok) throw new Error(`Google realtime endpoint HTTP ${rt.status}`);
    const text = await rt.text();
    const json = JSON.parse(text.replace(/^\)\]\}\',/, ""));
    const stories = json?.storySummaries?.trendingStories || [];

    const flat = stories
      .flatMap((s) => s.entityNames || [])
      .slice(0, 5)
      .map((name) => ({
        query: name,
        searches: null,
        exploreUrl: "https://trends.google.com/trends/trendingsearches/realtime?geo=US&hl=en-US",
      }));

    return res.status(200).json({ items: flat, source: "Google Trends (US realtime fallback)" });
  } catch (err) {
    return res.status(500).json({ items: [], source: null, error: err.message });
  }
}

function parseFormattedTraffic(txt) {
  if (!txt) return null;
  const n = parseInt(txt.replace(/[^0-9]/g, ""), 10);
  if (Number.isNaN(n)) return null;
  if (/M\+/.test(txt)) return n * 1_000_000;
  if (/K\+/.test(txt)) return n * 1_000;
  return n;
}

// =========================
// File: .env.local.example
// =========================
# Copy to .env.local and fill in. Leave unset to use public U.S. fallback.
SERPAPI_KEY=

// =========================
// File: README.md
// =========================
# Maine Dashboard — Trends Widget (Starter)

A minimal Next.js starter for **Maine Dashboard** with a single production-ready widget:

> **Top 5 Trending Google Searches (Maine-first, U.S. fallback)**

- ✅ **Runs locally** in minutes
- ✅ **Tailwind** (minimal, brandable)
- ✅ **MIT license**
- ✅ **Maine-specific** via SerpAPI (optional), **U.S. realtime** fallback without any key

## Quick Start

```bash
# 1) Clone
git clone https://github.com/YOUR_GITHUB_USERNAME/maine-dashboard-trends-widget.git
cd maine-dashboard-trends-widget

# 2) Install deps
npm install

# 3) (Optional) add SERPAPI for Maine-specific results
cp .env.local.example .env.local
# edit .env.local and set SERPAPI_KEY=...

# 4) Run
npm run dev
# open http://localhost:5173
```

## What you get
- **/pages/index.jsx** — UI with a card styled to a METLN-like news aesthetic (ink/paper, subtle shadow, pine accent).
- **/pages/api/maine-trends.js** — API route that:
  - Uses **SerpAPI** for `US-ME` when `SERPAPI_KEY` is present.
  - Falls back to **public Google US realtime** entities (no key) so you always see data.
- **Tailwind** preset with brand tokens and easy overrides in `styles/globals.css` and `tailwind.config.js`.

## Branding
Colors are defined in two places for convenience:
- `tailwind.config.js` → `colors.ink`, `colors.pine`, `colors.buoy`, `colors.paper`
- `styles/globals.css` → CSS variables `--brand-*`

Swap these with official METLN values when you have them. The card/UI will update automatically.

## Deploy
- **Vercel**: one-click import the repo; it will detect Next.js.
- **Netlify**: set build command `next build` and publish `/.next` via Next adapter (or use Next on Netlify plugin).

## Notes on Data Sources
- Google’s **public** endpoints don’t expose state-level “top searches” freely. This starter uses SerpAPI to approximate Maine-specific results. You can later switch to Google’s official **Trends API (alpha)** if granted access.

## License
MIT — see `LICENSE`.

---
Made for rapid prototyping the **Maine Dashboard**.

// =========================
// File: LICENSE
// =========================
MIT License

Copyright (c) 2025 Maine Dashboard

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
