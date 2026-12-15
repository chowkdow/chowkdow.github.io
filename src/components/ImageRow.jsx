// a few pictures in a line along the bottom of the box, sitting on the same
// line - spread evenly across it, or (gap) centred with that space between
// each (widths as shares of the row, so they keep their sizes as the box
// grows and shrinks)
// (center: in the middle of the box up and down, instead of along the
// bottom)
export default function ImageRow({ items, bottom = '8%', side = '6%', gap, center = false }) {
  return (
    <div
      style={{
        position: 'absolute',
        left: side,
        right: side,
        ...(center ? { top: '50%', transform: 'translateY(-50%)' } : { bottom }),
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: gap ? 'center' : 'space-between',
        gap,
      }}
    >
      {items.map(({ src, alt = '', width }) => (
        // (width: of the row, worked out from the box's share)
        <img key={src} src={src} alt={alt} style={{ display: 'block', width, height: 'auto' }} />
      ))}
    </div>
  )
}
