import { useState } from 'react'
import HeroClock from './HeroClock.jsx'
import HeroSceneOne from './HeroSceneOne.jsx'
import HeroClouds from './HeroClouds.jsx'
import HeroMascotSwitcher from './HeroMascotSwitcher.jsx'
import heroUwScene from '../hero-uw-scene.svg'
import './Hero.css'

const GROW_DELTA = 0.9

const MAIN_ROWS_DATA = [
  [
    { id: 'r0-1', widthOnly: true, content: 'label-favourites' },
    { id: 'r0-2', widthOnly: true },
    { id: 'r0-3', widthOnly: true },
    { id: 'r0-4', widthOnly: true },
  ],
  [
    { id: 'name', units: 2, isName: true },
    { id: 'r1-3', widthOnly: true },
    { id: 'r1-4', widthOnly: true },
  ],
  [
    { id: 'r2-1', widthOnly: true, content: 'scene-one' },
    { id: 'r2-2', widthOnly: true, content: 'label-calgary' },
    { id: 'r2-3', widthOnly: true },
    { id: 'r2-4', widthOnly: true },
  ],
  [
    { id: 'r3-1', widthOnly: true, content: 'label-waterloo' },
    { id: 'r3-2', widthOnly: true, content: 'scene-uw' },
    { id: 'r3-3', widthOnly: true },
    { id: 'r3-4', widthOnly: true },
  ],
]

const ROW_ACTIVE_GROW = 1.8
const ROW_INACTIVE_GROW = 0.8
const ITEM_ACTIVE_GROW = 2.6
const ITEM_INACTIVE_GROW = 0.8

function findMainActiveItem(id) {
  if (id == null) return null
  for (const row of MAIN_ROWS_DATA) {
    const item = row.find((it) => it.id === id)
    if (item) return item
  }
  return null
}

function EdgeColumn({ ids, activeId, onSelect, content = {}, boxBg = {} }) {
  const growId = ids.includes(activeId) ? activeId : null
  const otherCount = ids.length - 1
  const shrunkGrow = (otherCount - GROW_DELTA) / otherCount

  return (
    <div className="hero2-col">
      {ids.map((id) => {
        const isGrow = id === growId
        let grow = 1
        if (growId != null) {
          grow = isGrow ? 1 + GROW_DELTA : shrunkGrow
        }

        return (
          <div
            key={id}
            className={`hero2-box${isGrow ? ' hero2-box--active' : ''}`}
            style={{ flexGrow: grow, background: boxBg[id] }}
            onClick={() => onSelect(id)}
          >
            {content[id] && content[id](isGrow)}
          </div>
        )
      })}
    </div>
  )
}

const MASCOT_BG = {
  blue: '#E4F0FF',
  green: '#E7F5EB',
  yellow: '#FFF4DE',
  purple: '#F8E9FB',
}

export default function Hero() {
  const [activeId, setActiveId] = useState(null)
  const [mascotVariant, setMascotVariant] = useState('blue')

  function handleSelect(id) {
    setActiveId((prev) => (prev === id ? null : id))
  }

  const mainActiveItem = findMainActiveItem(activeId)
  const isMainActive = mainActiveItem != null
  const isWidthOnlyActive = Boolean(mainActiveItem && mainActiveItem.widthOnly)

  return (
    <section className="hero2">
      <div className="hero2-grid">
        <EdgeColumn
          ids={['c0-0', 'c0-1', 'c0-2', 'c0-3']}
          activeId={activeId}
          onSelect={handleSelect}
          content={{
            'c0-0': (isActive) => (
              <HeroMascotSwitcher isActive={isActive} onVariantChange={setMascotVariant} />
            ),
          }}
          boxBg={{ 'c0-0': MASCOT_BG[mascotVariant] }}
        />

        <div className="hero2-main">
          {MAIN_ROWS_DATA.map((row, rowIndex) => {
            const hasName = row.some((item) => item.isName)
            const rowHasActive = row.some((item) => item.id === activeId)
            const rowGrow =
              !isMainActive || isWidthOnlyActive
                ? 1
                : rowHasActive
                ? ROW_ACTIVE_GROW
                : ROW_INACTIVE_GROW

            return (
              <div
                className={`hero2-row${hasName ? ' hero2-row--anchored' : ''}`}
                style={{ flexGrow: rowGrow }}
                key={rowIndex}
              >
                {row.map((item) => {
                  if (item.isName) {
                    return (
                      <div className="hero2-box hero2-box-name" key={item.id}>
                        <HeroClock className="hero2-box-name__clock" />
                        <span>Jennifer Yi</span>
                      </div>
                    )
                  }

                  const isActive = activeId === item.id
                  const itemGrow = !isMainActive ? 1 : isActive ? ITEM_ACTIVE_GROW : ITEM_INACTIVE_GROW

                  return (
                    <div
                      className={`hero2-box${isActive ? ' hero2-box--active' : ''}${
                        item.content === 'scene-one' || item.content === 'scene-uw' ? ' hero2-box--has-content' : ''
                      }`}
                      style={{ flexGrow: itemGrow }}
                      key={item.id}
                      onClick={() => handleSelect(item.id)}
                    >
                      {item.content === 'scene-one' && <HeroSceneOne />}
                      {item.content === 'scene-uw' && (
                        <>
                          <img className="hero2-box__image" src={heroUwScene} alt="" />
                          <HeroClouds fillOpacity={0.6} scale={0.75} />
                        </>
                      )}
                      {item.content === 'label-favourites' && (
                        <div className="hero2-box__label">
                          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                          </svg>
                          <span>Favourites</span>
                        </div>
                      )}
                      {item.content === 'label-calgary' && (
                        <div className="hero2-box__label">
                          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                            <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
                          </svg>
                          <span>Calgary, AB</span>
                        </div>
                      )}
                      {item.content === 'mascots' && <HeroMascotSwitcher isActive={isActive} />}
                      {item.content === 'label-waterloo' && (
                        <div className="hero2-box__label">
                          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                            <path d="M5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82zM12 3L1 9l11 6 9-4.91V17h2V9L12 3z" />
                          </svg>
                          <span>Waterloo, ON</span>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )
          })}
        </div>

        <EdgeColumn ids={['c5-0', 'c5-1', 'c5-2', 'c5-3']} activeId={activeId} onSelect={handleSelect} />
      </div>
    </section>
  )
}
