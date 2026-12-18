import { useCallback, useEffect, useRef, useState } from 'react'

// the comment tool (dev only - see mountComments.jsx): press C, or the
// Comment button in the bottom left, then click anything on the page and
// type a note. Each note gets a numbered pin on the spot and is saved to
// comments.json (through the dev server's /__comments), with where it was:
// the page, the element, its text and its section - so Claude can read the
// file and work through them. Done notes (status 'done') drop their pins

const Z = 2147483000
const INK = '#111111'
const BLUE = '#2f6bff'

// a path to the element that should still find it after a reload
function selectorFor(el) {
  const parts = []
  while (el && el.nodeType === 1 && el !== document.body) {
    if (el.id) {
      parts.unshift(`#${CSS.escape(el.id)}`)
      return parts.join(' > ')
    }
    let i = 1
    let s = el
    while ((s = s.previousElementSibling)) if (s.tagName === el.tagName) i++
    parts.unshift(`${el.tagName.toLowerCase()}:nth-of-type(${i})`)
    el = el.parentElement
  }
  return ['body', ...parts].join(' > ')
}

function textOf(el) {
  const t = el.innerText || el.getAttribute('alt') || el.getAttribute('aria-label') || ''
  return t.replace(/\s+/g, ' ').trim().slice(0, 160)
}

// what the note's about, for reading it later without the page open
function describe(el, clientX, clientY) {
  const rect = el.getBoundingClientRect()
  const section = el.closest('section[id]')
  const heading = section?.querySelector('h1, h2')
  return {
    page: window.location.pathname,
    selector: selectorFor(el),
    tag: el.tagName.toLowerCase(),
    className: typeof el.className === 'string' ? el.className : '',
    text: textOf(el),
    section: section ? section.id : null,
    sectionHeading: heading ? textOf(heading) : null,
    // where in the element it was clicked, 0-1 across and down
    at: {
      x: rect.width ? +((clientX - rect.left) / rect.width).toFixed(3) : 0,
      y: rect.height ? +((clientY - rect.top) / rect.height).toFixed(3) : 0,
    },
    // (and on the page, if the element can't be found again)
    pageX: Math.round(clientX + window.scrollX),
    pageY: Math.round(clientY + window.scrollY),
    viewport: `${window.innerWidth}x${window.innerHeight}`,
    theme: document.documentElement.dataset.theme ?? document.documentElement.className ?? '',
  }
}

const isOwn = (el) => !!el?.closest?.('[data-comment-tool]')
const isTyping = (el) => el && (el.isContentEditable || /^(input|textarea|select)$/i.test(el.tagName))

export default function CommentTool() {
  const [comments, setComments] = useState([])
  const [mode, setMode] = useState(false)
  const [hover, setHover] = useState(null)
  const [draft, setDraft] = useState(null)
  const [openId, setOpenId] = useState(null)
  const [panel, setPanel] = useState(false)
  const [, setTick] = useState(0)
  const [path, setPath] = useState(window.location.pathname)
  // a note being edited: its id and the text so far
  const [editing, setEditing] = useState(null)
  // (the Send button's label for a moment after copying)
  const [sent, setSent] = useState(false)
  const draftRef = useRef(null)

  const load = useCallback(() => {
    fetch('/__comments')
      .then((r) => r.json())
      .then((list) => Array.isArray(list) && setComments(list))
      .catch(() => {})
  }, [])

  const save = useCallback((list) => {
    setComments(list)
    fetch('/__comments', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(list) })
  }, [])

  // (read again on coming back to the tab, to see what Claude marked done)
  useEffect(() => {
    load()
    window.addEventListener('focus', load)
    return () => window.removeEventListener('focus', load)
  }, [load])

  // pins follow the page: on scroll and resize, and a few times a second
  // for anything else that moves (and to notice a new page)
  useEffect(() => {
    let raf = 0
    const bump = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => setTick((t) => t + 1))
    }
    const timer = setInterval(() => {
      setPath(window.location.pathname)
      bump()
    }, 400)
    window.addEventListener('scroll', bump, true)
    window.addEventListener('resize', bump)
    return () => {
      clearInterval(timer)
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', bump, true)
      window.removeEventListener('resize', bump)
    }
  }, [])

  // C turns commenting on and off; Esc leaves it
  useEffect(() => {
    const onKey = (e) => {
      if (isTyping(e.target) || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'c' || e.key === 'C') {
        setMode((m) => !m)
        setDraft(null)
        setHover(null)
      } else if (e.key === 'Escape') {
        setMode(false)
        setDraft(null)
        setHover(null)
        setOpenId(null)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // while commenting: outline what's under the mouse, and a click anywhere
  // (but on the tool) starts a note there instead of doing what it would
  useEffect(() => {
    if (!mode) return
    const onMove = (e) => {
      if (isOwn(e.target)) return setHover(null)
      setHover(e.target.getBoundingClientRect())
    }
    const block = (e) => {
      if (isOwn(e.target)) return
      e.preventDefault()
      e.stopPropagation()
    }
    const onClick = (e) => {
      if (isOwn(e.target)) return
      e.preventDefault()
      e.stopPropagation()
      setOpenId(null)
      setDraft({ x: e.clientX, y: e.clientY, info: describe(e.target, e.clientX, e.clientY), text: '' })
    }
    document.addEventListener('mousemove', onMove, true)
    document.addEventListener('pointerdown', block, true)
    document.addEventListener('mousedown', block, true)
    document.addEventListener('click', onClick, true)
    document.documentElement.style.cursor = 'crosshair'
    return () => {
      document.removeEventListener('mousemove', onMove, true)
      document.removeEventListener('pointerdown', block, true)
      document.removeEventListener('mousedown', block, true)
      document.removeEventListener('click', onClick, true)
      document.documentElement.style.cursor = ''
    }
  }, [mode])

  useEffect(() => {
    if (draft) draftRef.current?.focus()
  }, [draft?.x, draft?.y]) // eslint-disable-line react-hooks/exhaustive-deps

  const addDraft = () => {
    const note = draft.text.trim()
    if (!note) return setDraft(null)
    const n = comments.reduce((m, c) => Math.max(m, c.n ?? 0), 0) + 1
    save([...comments, { id: `${Date.now()}`, n, status: 'open', note, created: new Date().toISOString(), ...draft.info }])
    setDraft(null)
  }

  const remove = (id) => {
    save(comments.filter((c) => c.id !== id))
    setOpenId(null)
    setEditing(null)
  }

  // saves an edited note (an emptied one is deleted)
  const saveEdit = () => {
    if (!editing) return
    const note = editing.text.trim()
    if (!note) return remove(editing.id)
    save(comments.map((c) => (c.id === editing.id ? { ...c, note, edited: new Date().toISOString() } : c)))
    setEditing(null)
  }

  // the edit box, for the pin's card and the panel
  const editBox = () => (
    <div>
      <textarea
        autoFocus
        value={editing.text}
        onChange={(e) => setEditing({ ...editing, text: e.target.value })}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            saveEdit()
          } else if (e.key === 'Escape') {
            e.stopPropagation()
            setEditing(null)
          }
        }}
        rows={3}
        style={{ ...font, width: '100%', boxSizing: 'border-box', padding: 8, border: '1px solid #ddd', resize: 'vertical', outline: 'none' }}
      />
      <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
        <button type="button" onClick={saveEdit} style={{ ...button, background: INK, color: '#fff', boxShadow: 'none' }}>
          Save
        </button>
        <button type="button" onClick={() => setEditing(null)} style={{ ...button, boxShadow: 'none', background: '#eee' }}>
          Cancel
        </button>
      </div>
    </div>
  )

  // "sending": a browser page can't message Claude, so this copies a
  // ready-made message with every open note - paste it into the chat
  const send = async () => {
    const list = comments.filter((c) => c.status !== 'done')
    const lines = list.map((c) => `${c.n}. ${(c.page ?? '').split('#')[0]}${c.section ? ` #${c.section}` : ''}: ${c.note}`)
    const msg = `check comments\n\n${lines.join('\n')}`
    try {
      await navigator.clipboard.writeText(msg)
    } catch {
      const t = document.createElement('textarea')
      t.value = msg
      document.body.appendChild(t)
      t.select()
      document.execCommand('copy')
      t.remove()
    }
    setSent(true)
    setTimeout(() => setSent(false), 2200)
  }

  // where a note's pin goes now, on screen
  const placeOf = (c) => {
    let el = null
    try {
      el = document.querySelector(c.selector)
    } catch {
      el = null
    }
    if (el) {
      const r = el.getBoundingClientRect()
      if (r.width || r.height) return { x: r.left + c.at.x * r.width, y: r.top + c.at.y * r.height }
    }
    return { x: c.pageX - window.scrollX, y: c.pageY - window.scrollY }
  }

  const open = comments.filter((c) => c.status !== 'done')
  // (the page alone - the #section in the address changes as you scroll)
  const pageOf = (c) => (c.page ?? '').split('#')[0]
  const here = open.filter((c) => pageOf(c) === path)

  const goTo = (c) => {
    setPanel(false)
    if (pageOf(c) !== path) {
      window.history.pushState({}, '', pageOf(c))
      window.dispatchEvent(new PopStateEvent('popstate'))
    }
    setTimeout(() => {
      const { y } = placeOf(c)
      window.scrollBy({ top: y - window.innerHeight / 2, behavior: 'smooth' })
      setOpenId(c.id)
    }, 300)
  }

  const font = { fontFamily: 'Figtree, system-ui, sans-serif', fontSize: 13, lineHeight: 1.4, color: INK }
  const button = {
    ...font,
    border: 'none',
    padding: '7px 11px',
    cursor: 'pointer',
    background: '#fff',
    boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
  }

  return (
    <div data-comment-tool style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: Z }}>
      {/* the site's grey cursor sits under this layer and hides the real one
          (BlueCursor.css), so the real cursor comes back over the tool */}
      <style>{`
        .has-blue-cursor [data-comment-tool] * { cursor: default !important; }
        .has-blue-cursor [data-comment-tool] button { cursor: pointer !important; }
        .has-blue-cursor [data-comment-tool] textarea,
        .has-blue-cursor [data-comment-tool] input { cursor: text !important; }
      `}</style>
      {/* what a click would comment on */}
      {mode && hover && !draft && (
        <div
          style={{
            position: 'fixed',
            left: hover.left,
            top: hover.top,
            width: hover.width,
            height: hover.height,
            outline: `2px solid ${BLUE}`,
            background: 'rgba(47,107,255,0.06)',
          }}
        />
      )}

      {/* the pins on this page */}
      {here.map((c) => {
        const { x, y } = placeOf(c)
        const isOpen = openId === c.id
        return (
          <div key={c.id} style={{ position: 'fixed', left: x - 11, top: y - 11, pointerEvents: 'auto' }}>
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? null : c.id)}
              title={c.note}
              style={{
                ...font,
                width: 22,
                height: 22,
                padding: 0,
                border: '2px solid #fff',
                borderRadius: '50%',
                background: BLUE,
                color: '#fff',
                fontSize: 11,
                fontWeight: 600,
                cursor: 'pointer',
                boxShadow: '0 1px 4px rgba(0,0,0,0.3)',
              }}
            >
              {c.n}
            </button>
            {isOpen && (
              <div
                style={{
                  ...font,
                  position: 'absolute',
                  top: 28,
                  left: 0,
                  width: 240,
                  padding: 12,
                  background: '#fff',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
                }}
              >
                {editing?.id === c.id ? (
                  editBox()
                ) : (
                  <>
                    <p style={{ margin: '0 0 10px', whiteSpace: 'pre-wrap' }}>{c.note}</p>
                    <div style={{ display: 'flex', gap: 14 }}>
                      <button type="button" onClick={() => setEditing({ id: c.id, text: c.note })} style={{ ...button, boxShadow: 'none', padding: 0 }}>
                        Edit
                      </button>
                      <button type="button" onClick={() => remove(c.id)} style={{ ...button, boxShadow: 'none', padding: 0, color: '#c0392b' }}>
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        )
      })}

      {/* the note being written */}
      {draft && (
        <div
          style={{
            ...font,
            position: 'fixed',
            left: Math.min(draft.x, window.innerWidth - 300),
            top: Math.min(draft.y + 12, window.innerHeight - 170),
            width: 280,
            padding: 12,
            background: '#fff',
            boxShadow: '0 4px 16px rgba(0,0,0,0.25)',
            pointerEvents: 'auto',
          }}
        >
          <p style={{ margin: '0 0 6px', color: '#888', fontSize: 11, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {draft.info.tag}
            {draft.info.text ? ` · ${draft.info.text}` : ''}
          </p>
          <textarea
            ref={draftRef}
            value={draft.text}
            onChange={(e) => setDraft({ ...draft, text: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                addDraft()
              } else if (e.key === 'Escape') {
                e.stopPropagation()
                setDraft(null)
              }
            }}
            rows={3}
            placeholder="What should change? (Enter to save)"
            style={{ ...font, width: '100%', boxSizing: 'border-box', padding: 8, border: '1px solid #ddd', resize: 'vertical', outline: 'none' }}
          />
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            <button type="button" onClick={addDraft} style={{ ...button, background: INK, color: '#fff', boxShadow: 'none' }}>
              Save
            </button>
            <button type="button" onClick={() => setDraft(null)} style={{ ...button, boxShadow: 'none', background: '#eee' }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* every open note, across pages */}
      {panel && (
        <div
          style={{
            ...font,
            position: 'fixed',
            left: 16,
            bottom: 60,
            width: 320,
            maxHeight: '60vh',
            overflow: 'auto',
            background: '#fff',
            boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
            pointerEvents: 'auto',
          }}
        >
          {open.length === 0 && <p style={{ margin: 0, padding: 12, color: '#888' }}>No open notes</p>}
          {open.map((c) =>
            editing?.id === c.id ? (
              <div key={c.id} style={{ padding: '10px 12px', borderBottom: '1px solid #f0f0f0' }}>
                <span style={{ color: BLUE, fontWeight: 600 }}>{c.n}</span>{' '}
                <span style={{ color: '#888' }}>{c.page}</span>
                <div style={{ marginTop: 6 }}>{editBox()}</div>
              </div>
            ) : (
            <div key={c.id} style={{ display: 'flex', gap: 10, padding: '10px 12px', borderBottom: '1px solid #f0f0f0' }}>
              <button
                type="button"
                onClick={() => goTo(c)}
                style={{ ...font, flex: 1, textAlign: 'left', border: 'none', background: 'none', padding: 0, cursor: 'pointer' }}
              >
                <span style={{ color: BLUE, fontWeight: 600 }}>{c.n}</span>{' '}
                <span style={{ color: '#888' }}>{c.page}</span>
                <br />
                {c.note}
              </button>
              <button
                type="button"
                onClick={() => setEditing({ id: c.id, text: c.note })}
                title="Edit"
                style={{ ...font, alignSelf: 'flex-start', border: 'none', background: 'none', color: '#888', cursor: 'pointer' }}
              >
                Edit
              </button>
              <button type="button" onClick={() => remove(c.id)} title="Delete" style={{ ...font, alignSelf: 'flex-start', border: 'none', background: 'none', color: '#aaa', cursor: 'pointer' }}>
                ✕
              </button>
            </div>
            ),
          )}
        </div>
      )}

      {/* the bar: commenting on or off, and the notes */}
      <div style={{ position: 'fixed', left: 16, bottom: 16, display: 'flex', gap: 8, pointerEvents: 'auto' }}>
        <button
          type="button"
          onClick={() => {
            setMode((m) => !m)
            setDraft(null)
            setHover(null)
          }}
          style={{ ...button, background: mode ? BLUE : INK, color: '#fff' }}
        >
          {mode ? 'Commenting… (Esc)' : 'Comment (C)'}
        </button>
        <button type="button" onClick={() => setPanel((p) => !p)} style={button}>
          {open.length} {open.length === 1 ? 'note' : 'notes'}
        </button>
        {/* copies a message with every open note, to paste to Claude */}
        {open.length > 0 && (
          <button type="button" onClick={send} style={{ ...button, background: sent ? '#1e8e3e' : '#fff', color: sent ? '#fff' : INK }}>
            {sent ? 'Copied! Paste it to Claude' : 'Send to Claude'}
          </button>
        )}
      </div>
    </div>
  )
}
