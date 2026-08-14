export default function Footer() {
  return (
    <footer className="container" style={{ padding: '3rem 1.5rem', marginTop: '3rem', borderTop: '1px solid var(--border)', color: 'var(--muted)', fontSize: '0.9rem' }}>
      © {new Date().getFullYear()} Jennifer Yi
    </footer>
  )
}
