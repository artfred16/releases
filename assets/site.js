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
  // A link to a panel, such as #ipad, opens its tab first.
  const follow = (hash) => {
    const panel = panels.find((p) => p.id && '#' + p.id === hash)
    if (panel) show(panel.dataset.panel)
    return panel
  }
  document.addEventListener('click', (e) => follow(e.target.closest('a[href^="#"]')?.getAttribute('href')))
  addEventListener('hashchange', () => follow(location.hash)?.scrollIntoView())
  if (location.hash) follow(location.hash)?.scrollIntoView()
})

// Copy buttons: copy the <code> next to the button.
document.querySelectorAll('[data-copy]').forEach((button) => {
  button.addEventListener('click', async () => {
    const text = button.parentElement.querySelector('code').textContent
    try {
      await navigator.clipboard.writeText(text)
      button.textContent = 'Copied'
    } catch {
      getSelection().selectAllChildren(button.parentElement.querySelector('code'))
      button.textContent = 'Press ⌘C'
    }
    setTimeout(() => (button.textContent = 'Copy'), 2000)
  })
})

// Version history: show the two newest versions and fold the rest into "Older versions".
document.querySelectorAll('.changelog .wrap').forEach((wrap) => {
  const versions = [...wrap.querySelectorAll(':scope > h3')]
  if (versions.length <= 2) return
  const box = document.createElement('details')
  box.className = 'older'
  const summary = document.createElement('summary')
  summary.textContent = `Older versions (${versions.length - 2})`
  box.append(summary)
  for (let node = versions[2]; node; ) {
    const next = node.nextElementSibling
    box.append(node)
    node = next
  }
  wrap.append(box)
})

// A link to something inside a closed platform section (such as #mac-command) opens it first.
const openFor = (hash) => {
  const el = hash && hash.length > 1 && document.getElementById(hash.slice(1))
  const box = el && el.closest('details')
  if (box) { box.open = true; el.scrollIntoView({ block: 'start' }) }
}
document.addEventListener('click', (e) => openFor(e.target.closest('a[href^="#"]')?.getAttribute('href')))
addEventListener('hashchange', () => openFor(location.hash))
if (location.hash) openFor(location.hash)
