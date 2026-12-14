// where the home page was scrolled to, kept as you scroll it, so coming
// back to it (the back button, or a case study's back arrow) puts you
// straight back where you were rather than at the top
const KEY = 'home-scroll'

export function saveHomeScroll() {
  try {
    sessionStorage.setItem(KEY, String(window.scrollY))
  } catch {
    // (private browsing etc - it just won't be remembered)
  }
}

export function savedHomeScroll() {
  try {
    const v = sessionStorage.getItem(KEY)
    return v == null ? null : Number(v)
  } catch {
    return null
  }
}
