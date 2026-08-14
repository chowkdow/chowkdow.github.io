export default function Contact() {
  return (
    <section style={{ padding: '2rem 0', maxWidth: '640px' }}>
      <h1>Contact</h1>
      <p>
        Email: <a href="mailto:you@example.com">you@example.com</a>
      </p>
      <p>
        <a href="https://linkedin.com/in/yourname" target="_blank" rel="noreferrer">
          LinkedIn
        </a>
        {' · '}
        <a href="https://instagram.com/yourname" target="_blank" rel="noreferrer">
          Instagram
        </a>
      </p>
    </section>
  )
}
