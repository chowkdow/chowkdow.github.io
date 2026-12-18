// "How a firm's cards are picked", cut to about half of the route machine's
// panel: the four cards that pick a story, in the order they pick, each
// story's strength, and what share of 2,000 firms got it. Clean lists four
// across, with boxed card heads; follows the site's light and dark theme

// strength: s strong, m medium, l light, f fallback. share: % of firms
const CARDS = [
  {
    name: "Reveal",
    no: "05",
    order: "Picks first.",
    stories: [
      ["New investments made", 14, "s"],
      ["New fund or deal", 11, "s"],
      ["Capital returned", 14, "s"],
      ["Companies marked up", 8, "m"],
      ["Loyal backer", 4, "l"],
      ["Longest relationship", 30, "l"],
      ["Busiest month", 2, "l"],
      ["Longest company relationship", 0.5, "l"],
      ["Your funds on Carta", 2, "f"],
    ],
    skipped: 15,
  },
  {
    name: "Big number",
    no: "02",
    order: "Picks second.",
    stories: [
      ["New fund or deal", 16, "s"],
      ["New investments", 21, "s"],
      ["Investors came back", 1, "s"],
      ["Capital returned", 4, "s"],
      ["Investors joined", 8, "s"],
      ["Companies marked up", 8, "m"],
      ["Time back", 7, "m"],
      ["Hot off the press", 13, "l"],
      ["Your time on Carta", 11, "f"],
      ["Welcome to Carta", 6, "f"],
      ["Your funds on Carta", 1, "f"],
    ],
    skipped: 5,
  },
  {
    name: "Connectivity",
    no: "03",
    order: "Picks third.",
    stories: [
      ["Investors came back", 0.5, "s"],
      ["Investors joined", 13, "m"],
      ["Longest relationship", 32, "l"],
      ["Longest company relationship", 11, "l"],
      ["Team on Carta", 18, "f"],
      ["Your funds on Carta", 3, "f"],
    ],
    skipped: 21,
  },
  {
    name: "Comparison",
    no: "04",
    order: "Picks last.",
    stories: [
      ["Financials out fast", 14, "m"],
      ["Payments on time", 1, "m"],
      ["Faster than last year", 1, "m"],
      ["Payments on autopilot", 6, "m"],
      ["Investor engagement", 7, "m"],
      ["Busiest month", 8, "l"],
      ["Then and now", 11, "f"],
      ["Your team, this year against last", 3, "f"],
    ],
    skipped: 48,
  },
];
const STRENGTH = { s: "Strong", m: "Medium", l: "Light", f: "Fallback" };
const pct = (v) => (v < 1 ? "<1%" : `${v}%`);

const CSS = `
.rl { --coral: #ff6b4a; --mute: #888888; --track: #e4e4e4; --edge: #111111; --head: #ffffff; --rule: #d6d6d6; color: #111111; padding: 6%; container-type: inline-size; }
.rl__legend { display: flex; flex-wrap: wrap; gap: 1.1rem; font-size: 0.75rem; color: var(--mute); margin: 0 0 1.25rem; }
.rl__legend span { display: inline-flex; align-items: center; gap: 0.4rem; }
.rl__legend i { width: 9px; height: 9px; }
.rl .k-s { background: var(--coral); } .rl .k-m { background: #f2b544; } .rl .k-l { background: #b9b9b9; }
.rl .k-f { background: repeating-linear-gradient(135deg, #9a9a9a 0 2px, transparent 2px 4px); }
.rl__cols { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 0 0.9rem; }
/* (each card spans two shared rows, head and list, so the heads all match
   in height and the lists start level) */
.rl__card { display: grid; grid-row: span 2; grid-template-rows: subgrid; }
.rl__head { margin: 0 0 0.8rem; padding: 0.55rem 0.65rem 0.6rem; font-weight: 400; background: var(--head); }
.rl__head small { display: block; font-size: 0.6875rem; color: var(--mute); margin-bottom: 0.15rem; }
.rl__head b { display: block; font-weight: 500; font-size: 0.9375rem; }
.rl__head span { display: block; font-size: 0.6875rem; color: var(--mute); margin-top: 0.1rem; line-height: 1.3; }
.rl__st { margin: 0 0 0.55rem; font-size: 0.75rem; line-height: 1.25; }
.rl__st > div:first-child { display: flex; justify-content: space-between; gap: 0.4rem; }
.rl__st > div:first-child span:last-child { color: var(--mute); font-variant-numeric: tabular-nums; white-space: nowrap; }
.rl__bar { height: 2px; background: var(--track); margin-top: 0.25rem; }
.rl__bar i { display: block; height: 100%; }
.rl__st.is-skip { color: var(--mute); }
@container (max-width: 520px) { .rl__cols { grid-template-columns: repeat(2, minmax(0, 1fr)); } .rl__card { margin-bottom: 1.25rem; } }
:root[data-theme='dark'] .rl { --mute: #8b90a6; --track: #262b40; --edge: #e8e8ee; --head: #1f2438; --rule: #343a52; color: #e8e8ee; }
`;

export default function RouteLists() {
  return (
    <div className="rl">
      <style>{CSS}</style>
      <div className="rl__legend">
        {Object.entries(STRENGTH).map(([k, v]) => (
          <span key={k}>
            <i className={`k-${k}`} />
            {v}
          </span>
        ))}
      </div>
      <div className="rl__cols">
        {CARDS.map((c) => (
          <div key={c.name} className="rl__card">
            <h3 className="rl__head">
              <small>Card {c.no}</small>
              <b>{c.name}</b>
              <span>{c.order}</span>
            </h3>
            <div>
              {c.stories.map(([n, v, k]) => (
                <div key={n} className="rl__st">
                  <div>
                    <span>{n}</span>
                    <span>{pct(v)}</span>
                  </div>
                  <div className="rl__bar">
                    <i
                      className={`k-${k}`}
                      style={{ width: `${Math.max(v, 1)}%` }}
                    />
                  </div>
                </div>
              ))}
              <div className="rl__st is-skip">
                <div>
                  <span>Skipped</span>
                  <span>{pct(c.skipped)}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
