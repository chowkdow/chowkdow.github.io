import { Children, Fragment, isValidElement } from 'react'
import './Reveal.css'

// text that comes in on load a piece at a time, each piece rising into
// place one after the other. Its words are split out of any plain text it
// holds; anything else in it (a link, a logo) comes in whole, as one piece,
// in its turn.
//   kind 'mask' - each piece slides up from behind an edge just under it
//                 (for the big name)
//   kind 'soft' - each piece rises a little, fading in
//                 (for running text)
// `delay` is when the first piece starts and `step` the gap between
// pieces, in ms
export default function Reveal({ children, kind = 'soft', delay = 0, step = 40 }) {
  let i = 0
  const piece = (content, key) => {
    const style = { '--reveal-delay': `${delay + step * i++}ms` }
    return kind === 'mask' ? (
      <span key={key} className="reveal reveal--mask">
        <span className="reveal__inner" style={style}>
          {content}
        </span>
      </span>
    ) : (
      <span key={key} className="reveal reveal--soft" style={style}>
        {content}
      </span>
    )
  }

  const walk = (node, path) =>
    Children.map(node, (child, n) => {
      const key = `${path}.${n}`
      if (typeof child === 'string') {
        // words with the spaces between them kept as plain text, so lines
        // still wrap between words as before
        return child.split(/(\s+)/).map((part, w) => (part === '' ? null : /^\s+$/.test(part) ? part : piece(part, `${key}.${w}`)))
      }
      if (isValidElement(child) && child.type === Fragment) return walk(child.props.children, key)
      if (child == null || typeof child === 'boolean') return child
      return piece(child, key)
    })

  return walk(children, 'r')
}
