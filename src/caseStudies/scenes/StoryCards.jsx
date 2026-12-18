// The nine cards of a firm's Annual Return in story order, marked by what
// decides each one: a story picked from the firm's year (and skipped when
// nothing fits), a version set by how much the firm used Carta's AI plugin,
// or the same for everyone. Drawn to match RouteLists.

const CARDS = [
  ['01', 'Opener', 'same'],
  ['02', 'Big number', 'pick'],
  ['03', 'Connectivity', 'pick'],
  ['04', 'Comparison', 'pick'],
  ['05', 'Reveal', 'pick'],
  ['06', 'Your year with Carta + AI', 'ai'],
  ['07', 'Fortune ball', 'same'],
  ['08', 'A message from Henry', 'same'],
  ['09', 'Ending', 'same'],
]
const KINDS = {
  pick: ['Picks a story', 'from the firm’s year, or is skipped'],
  ai: ['Set by AI use', 'one of four versions'],
  same: ['Same for everyone', ''],
}

const CSS = `
.sc { --mute: #888888; --edge: #111111; --fill: #e6e6e6; --accent: #ff6b4a; color: #111111; padding: 6%; container-type: inline-size; }
.sc__legend { display: flex; flex-wrap: wrap; gap: 1.1rem; font-size: 0.75rem; color: var(--mute); margin: 0 0 1.25rem; }
.sc__legend span { display: inline-flex; align-items: center; gap: 0.45rem; }
.sc__legend i { width: 12px; height: 12px; }
.sc__row { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(9, minmax(0, 1fr)); gap: 0.25rem; }
.sc__card { aspect-ratio: 9 / 16; min-width: 0; padding: 0.4rem 0.3rem 0.45rem; display: flex; flex-direction: column; justify-content: space-between; font-size: 0.5625rem; line-height: 1.25; }
.sc__card small { font-size: 0.5rem; }
.sc__card small { color: var(--mute); }
.k-pick { border: 1px solid var(--edge); }
.k-ai { border: 1px solid var(--accent); }
.k-same { background: var(--fill); border: 1px solid var(--fill); }
.k-same, .k-same small { color: var(--mute); }
@container (max-width: 560px) {
  .sc__row { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .sc__card { aspect-ratio: 4 / 3; font-size: 0.75rem; padding: 0.5rem; }
  .sc__card small { font-size: 0.6875rem; }
}
:root[data-theme='dark'] .sc { --mute: #8b90a6; --edge: #e8e8ee; --fill: #232840; color: #e8e8ee; }
`

export default function StoryCards() {
  return (
    <div className="sc">
      <style>{CSS}</style>
      <div className="sc__legend">
        {Object.entries(KINDS).map(([k, [name]]) => (
          <span key={k}>
            <i className={`k-${k}`} />
            {name}
          </span>
        ))}
      </div>
      <ol className="sc__row">
        {CARDS.map(([no, name, kind]) => (
          <li key={no} className={`sc__card k-${kind}`} title={`${KINDS[kind][0]}${KINDS[kind][1] ? `, ${KINDS[kind][1]}` : ''}`}>
            <small>Card {no}</small>
            <span>{name}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}
