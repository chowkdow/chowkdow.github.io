// the 22 year-end recaps looked at for The Annual Return, as a grid of
// one-colour logos (thin lines between them only, a small square where they
// cross). Each logo is /case-studies/annual-return/recaps/<id>.png, black
// on clear, trimmed tight
const LOGOS = '/case-studies/annual-return/recaps/'
const GROUPS = [
  {
    title: 'Fintech',
    apps: ['Copilot Money', 'EQ Bank', 'Monarch Money', 'Robinhood', 'GCash', 'Monzo', 'Nubank', 'OKX', 'Revolut', 'Up Bank', 'eToro'],
  },
  { title: 'AI', apps: ['Claude', 'ChatGPT', 'Grammarly', 'Canva'] },
  {
    title: 'Consumer & tech',
    apps: ['Spotify', 'Apple Music', 'YouTube', 'Duolingo', 'PlayStation', 'Oura', 'Uber'],
  },
]
// each logo's width over its height, so a long wordmark and a squarer mark
// can be sized to look about as big as each other
const ASPECT = {
  'copilot-money': 5.732, 'eq-bank': 2.332, 'monarch-money': 6.923, robinhood: 5.114, gcash: 4.265, monzo: 4.526,
  nubank: 2.439, okx: 3.557, revolut: 4.523, 'up-bank': 1.025, etoro: 3.249, claude: 4.663, chatgpt: 4.186,
  grammarly: 4.61, canva: 3.114, spotify: 3.659, 'apple-music': 4.169, youtube: 2.4, duolingo: 3.913,
  playstation: 6.067, oura: 3.214, uber: 2.885,
}
const APPS = GROUPS.flatMap((g) => g.apps.map((name) => ({ name, group: g.title })))
const idOf = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-')

const CSS = `
/* (the same room round it as a picture shown whole in a grey box: 6%) */
.recaps { padding: 6%; }
/* two layers on one spot: the lines underneath (fading out at the edges)
   and the logos on top, on the same grid */
.recaps__board { container-type: inline-size; display: grid; }
.recaps__lines, .recaps__logos { --cols: 6; grid-area: 1 / 1; list-style: none; margin: 0; padding: 0; display: grid; gap: 1px; grid-template-columns: repeat(var(--cols), 1fr); }
.recaps__lines li, .recaps__logos li { aspect-ratio: 3 / 2; }
/* (columns and rows rounded to whole pixels, so every line falls on a pixel
   and they all look the same width) */
@supports (width: round(down, 10.5px, 1px)) {
  .recaps__lines, .recaps__logos {
    --col: round(down, calc((100cqw - (var(--cols) - 1) * 1px) / var(--cols)), 1px);
    justify-self: center;
    grid-template-columns: repeat(var(--cols), var(--col));
    grid-auto-rows: round(down, calc(var(--col) / 1.5), 1px);
  }
  .recaps__lines li, .recaps__logos li { aspect-ratio: auto; }
}
.recaps__lines {
  background: #d9d9d9;
  -webkit-mask-image: linear-gradient(to right, transparent, #000 14%, #000 86%, transparent), linear-gradient(to bottom, transparent, #000 16%, #000 84%, transparent);
  -webkit-mask-composite: source-in;
  mask-image: linear-gradient(to right, transparent, #000 14%, #000 86%, transparent), linear-gradient(to bottom, transparent, #000 16%, #000 84%, transparent);
  mask-composite: intersect;
}
.recaps__lines li { position: relative; background: #f6f6f6; }
.recaps__lines li::after { content: ''; position: absolute; z-index: 1; right: -4px; bottom: -4px; width: 7px; height: 7px; background: #8a8a8a; }
.recaps__lines li:nth-child(6n)::after, .recaps__lines li:nth-last-child(-n + 6)::after { display: none; }
.recaps__logos { position: relative; z-index: 2; }
.recaps__logos li { display: grid; place-items: center; }
.recaps__logos img { position: static; inset: auto; height: auto; max-width: 84%; object-fit: contain; }
@container (max-width: 520px) {
  .recaps__lines, .recaps__logos { --cols: 3; }
  .recaps__lines li::after { display: block; }
  .recaps__lines li:nth-child(3n)::after, .recaps__lines li:nth-last-child(-n + 3)::after { display: none; }
}
:root[data-theme='dark'] .recaps__lines { background: #2c3146; }
:root[data-theme='dark'] .recaps__lines li { background: #161a29; }
:root[data-theme='dark'] .recaps__lines li::after { background: #59607a; }
:root[data-theme='dark'] .recaps__logos img { filter: invert(1); }
`

export default function RecapNames() {
  // (6 across or 3 across: 24 cells fills the last row either way)
  const cells = Math.ceil(APPS.length / 6) * 6
  return (
    <div className="recaps">
      <style>{CSS}</style>
      <div className="recaps__board">
        <ul className="recaps__lines" aria-hidden="true">
          {Array.from({ length: cells }, (_, i) => (
            <li key={i} />
          ))}
        </ul>
        <ul className="recaps__logos">
          {APPS.map((a) => {
            const id = idOf(a.name)
            return (
              <li key={a.name} title={a.name}>
                <img src={`${LOGOS}${id}.png`} alt={a.name} style={{ width: `${Math.min(84, 31 * Math.sqrt(ASPECT[id] ?? 3))}%` }} />
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
