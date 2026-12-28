// Platform tabs on install guides. Picks the visitor's OS by default.
document.querySelectorAll('[data-tabs]').forEach((root) => {
  const buttons = [...root.querySelectorAll('.tabs button')]
  const panels = [...root.querySelectorAll('.panel')]
  const show = (key) => {
    buttons.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === key)))
    panels.forEach((p) => (p.hidden = p.dataset.panel !== key))
  }
  buttons.forEach((b) => b.addEventListener('click', () => show(b.dataset.tab)))
  const ua = navigator.userAgent
  // An iPad calls itself a Mac, but only an iPad has a touch screen.
  const apple = /iPhone|iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)
  const guess = apple && buttons.some((b) => b.dataset.tab === 'ipad') ? 'ipad' : /Android/.test(ua) ? 'android' : /Windows/.test(ua) ? 'windows' : /Linux/.test(ua) ? 'linux' : 'macos'
  show(buttons.some((b) => b.dataset.tab === guess) ? guess : buttons[0].dataset.tab)
})
