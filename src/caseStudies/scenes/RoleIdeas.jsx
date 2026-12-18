// One of the four ways I explored for discovering skills by role, as a small
// sketch in action, on its own in a grey box (`idea` picks which): a fill-in
// sentence whose dropdown opens and picks a new role, role chips being
// picked, a starter pack dealing its cards, or a two-question match filling
// itself in.
// With reduced motion each holds still on a finished frame.
import { useEffect, useState } from 'react'

const ROLES = [
  ['fund finance', ['Consolidated reports', 'Budget vs actuals', 'Ask about your fund data']],
  ['the deal team', ['Co-investor lookup', 'Waterfall modeling', 'Fund modeling']],
  ['investor relations', ['Tear sheets', 'AGM deck builder', 'Brand board']],
]
const CHIPS = ['Everyone', 'General partner', 'Deal team', 'Valuations', 'Fund finance']
const PACK = [
  '“Show me my firm’s balance sheet as of this month”',
  '“What transactions does Carta need me to explain?”',
  '“Compare YTD actuals against the budget”',
]

const CSS = `
.ri { --ink: #111111; --mute: #8a8a8a; --soft: #ffffff; --soft-on: #f0f0f0; --card: #ffffff; --line: #e2e2e2; --pick: #111111; --pick-ink: #ffffff;
  color: var(--ink); height: 100%; box-sizing: border-box; container-type: inline-size; }
.ri__cell { height: 100%; box-sizing: border-box; display: flex; align-items: center; justify-content: center; padding: 8cqi; overflow: hidden; font-size: 3.2cqi; line-height: 1.3; }
.ri__stack { display: flex; flex-direction: column; align-items: center; gap: 4cqi; width: 100%; }

.ri__sentence { font-size: 5.2cqi; margin: 0; display: flex; align-items: baseline; gap: 1.6cqi; }
.ri__sentence b { font-weight: 500; border-bottom: 2px solid var(--ink); padding: 0 0.6cqi; display: inline-block; animation: ri-in 0.45s ease both; }
.ri__drop { position: relative; display: inline-block; }
.ri__menu { position: absolute; left: 0; top: calc(100% + 1.2cqi); z-index: 2; min-width: 100%; background: var(--card); border: 1px solid var(--line); box-shadow: 0 2cqi 5cqi -2cqi rgba(0, 0, 0, 0.18); padding: 0.8cqi 0; font-size: 3.2cqi; white-space: nowrap; animation: ri-open 0.2s ease both; }
.ri__menu span { display: block; padding: 1cqi 2.4cqi; transition: background 0.2s; }
.ri__menu span.on { background: var(--soft-on); }
@keyframes ri-open { from { opacity: 0; transform: translateY(-1cqi); } }
.ri__sentence small { font-size: 2.8cqi; }
.ri__pills { display: flex; gap: 1.6cqi; flex-wrap: wrap; justify-content: center; }
.ri__pill { padding: 1.2cqi 2.4cqi; border-radius: 99px; background: var(--soft); white-space: nowrap; animation: ri-in 0.45s ease both; }
.ri__pill:nth-child(2) { animation-delay: 0.08s; }
.ri__pill:nth-child(3) { animation-delay: 0.16s; }

.ri__chips { display: flex; flex-wrap: wrap; gap: 1.4cqi; justify-content: center; }
.ri__chip { background: var(--card); padding: 1.1cqi 2.2cqi; border: 1px solid var(--line); border-radius: 99px; white-space: nowrap; transition: background 0.25s, color 0.25s, border-color 0.25s; }
.ri__chip.on { background: var(--pick); border-color: var(--pick); color: var(--pick-ink); }

.ri__pack { position: relative; width: 66%; }
.ri__pack::before, .ri__pack::after { content: ''; position: absolute; inset: 0; border: 1px solid var(--line); background: var(--card); }
.ri__pack::before { transform: translate(3.2cqi, -3.2cqi); }
.ri__pack::after { transform: translate(1.6cqi, -1.6cqi); }
.ri__pack-card { position: relative; z-index: 1; border: 1px solid var(--line); background: var(--card); padding: 3.2cqi; display: flex; flex-direction: column; gap: 2cqi; animation: ri-deal 0.5s ease both; }
.ri__pack-card small { color: var(--mute); }
.ri__prompt { background: var(--soft); padding: 1.8cqi 2.2cqi; min-height: 9.2cqi; }
.ri__next { align-self: flex-end; }

.ri__steps { display: flex; flex-direction: column; gap: 2cqi; width: 88%; }
.ri__q { background: var(--card); display: flex; align-items: center; justify-content: space-between; gap: 2cqi; border: 1px solid var(--line); padding: 1.8cqi 2.4cqi; }
.ri__q small { color: var(--mute); line-height: 1; }
.ri__q > span { line-height: 1; }
.ri__q span { transition: opacity 0.3s; }
.ri__top { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1.6cqi; }
.ri__top span { background: var(--pick); color: var(--pick-ink); padding: 1.6cqi 2cqi; transition: opacity 0.35s, transform 0.35s; }
.ri__top span:nth-child(2) { transition-delay: 0.1s; }
.ri__top span:nth-child(3) { transition-delay: 0.2s; }
.ri .off { opacity: 0; }
.ri__top .off { transform: translateY(1.2cqi); }

@keyframes ri-in { from { opacity: 0; transform: translateY(1cqi); } }
@keyframes ri-deal { from { opacity: 0; transform: translateX(6cqi) rotate(2deg); } }
@media (prefers-reduced-motion: reduce) {
  .ri * { animation: none !important; transition: none !important; }
}

:root[data-theme='dark'] .ri { --ink: #f2f2f2; --mute: #8d93a6; --soft: #1e2234; --soft-on: #2a2f47; --card: #1e2234; --line: #2e3450; --pick: #f2f2f2; --pick-ink: #111111; }

`

// one tick every 1.6s; with reduced motion it stays on a finished frame
function useTick() {
  const [t, setT] = useState(0)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setT(3)
      return undefined
    }
    const id = setInterval(() => setT((n) => n + 1), 1600)
    return () => clearInterval(id)
  }, [])
  return t
}

export default function RoleIdeas({ idea = 'sentence' }) {
  const t = useTick()
  // the sentence: closed on a role for two beats, then the menu opens on it,
  // then the highlight moves to the next role, which is picked as it closes
  const phase = t % 4
  const at = Math.floor(t / 4) % ROLES.length
  const [role, pills] = ROLES[at]
  const hover = phase === 3 ? (at + 1) % ROLES.length : at
  const chip = (t % (CHIPS.length - 1)) + 1
  const card = t % PACK.length
  const step = t % 5 // 0 empty, 1 role, 2 plate, 3-4 top three
  return (
    <div className="ri" aria-hidden="true">
      <style>{CSS}</style>
      {idea === 'sentence' && (
        <div className="ri__cell">
          <div className="ri__stack">
            <p className="ri__sentence">
              I’m in{' '}
              <span className="ri__drop">
                <b key={role}>{role}</b>
                <small> ▾</small>
                {phase >= 2 && (
                  <span className="ri__menu">
                    {ROLES.map(([r], i) => (
                      <span key={r} className={i === hover ? 'on' : undefined}>
                        {r}
                      </span>
                    ))}
                  </span>
                )}
              </span>
            </p>
            <div className="ri__pills" key={role}>
              {pills.map((p) => (
                <span key={p} className="ri__pill">
                  {p}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
      {idea === 'chips' && (
        <div className="ri__cell">
          <div className="ri__stack">
            <div className="ri__chips">
              {CHIPS.map((r, i) => (
                <span key={r} className={`ri__chip${i === chip ? ' on' : ''}`}>
                  {r}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
      {idea === 'packs' && (
        <div className="ri__cell">
          <div className="ri__pack">
            <div className="ri__pack-card" key={card}>
              <small>Fund finance starter · {card + 1} of 3</small>
              <span className="ri__prompt">{PACK[card]}</span>
              <span className="ri__next">Next →</span>
            </div>
          </div>
        </div>
      )}
      {idea === 'match' && (
        <div className="ri__cell">
          <div className="ri__steps">
            <span className="ri__q">
              <small>1 · Your role</small>
              <span className={step >= 1 ? '' : 'off'}>Fund finance</span>
            </span>
            <span className="ri__q">
              <small>2 · On your plate</small>
              <span className={step >= 2 ? '' : 'off'}>Month-end close</span>
            </span>
            <div className="ri__top">
              {['Fund data', 'Reconciliation', 'Fund admin'].map((x) => (
                <span key={x} className={step >= 3 ? '' : 'off'}>
                  {x}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
