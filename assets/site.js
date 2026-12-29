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
// When entries name their platforms (<h3 data-platform="mac windows">), the newest entry
// for each platform stays instead, and untagged ones (such as gallery news) fold too.
document.querySelectorAll('.changelog .wrap').forEach((wrap) => {
  const versions = [...wrap.querySelectorAll(':scope > h3')]
  const seen = new Set()
  const keep = versions.some((h) => h.dataset.platform)
    ? versions.filter((h) => {
        const platforms = (h.dataset.platform || '').split(/\s+/).filter(Boolean)
        const newest = platforms.some((p) => !seen.has(p))
        platforms.forEach((p) => seen.add(p))
        return newest
      })
    : versions.slice(0, 2)
  const fold = versions.filter((h) => !keep.includes(h))
  if (!fold.length) return
  const box = document.createElement('details')
  box.className = 'older'
  const summary = document.createElement('summary')
  summary.textContent = `Older versions (${fold.length})`
  box.append(summary)
  for (const head of fold) {
    const entry = [head]
    for (let node = head.nextElementSibling; node && node.tagName !== 'H3' && node !== box; node = node.nextElementSibling) entry.push(node)
    box.append(...entry)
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

// Page navigation: a row with a link to each <section data-nav="Label">, plus "How to use"
// at the far right when the page links to its guide. The section you're
// reading is marked, and on phones the row scrolls to keep its link in view.
const navSections = [...document.querySelectorAll('main > section[id][data-nav]')]
const topBar = document.querySelector('header.top')
if (topBar && navSections.length > 1) {
  const bar = document.createElement('div')
  bar.className = 'page-nav'
  bar.setAttribute('role', 'navigation')
  bar.setAttribute('aria-label', 'On this page')
  const row = document.createElement('div')
  row.className = 'pn-row'
  bar.append(row)
  const links = new Map()
  for (const section of navSections) {
    const a = document.createElement('a')
    a.href = '#' + section.id
    a.innerHTML = section.dataset.nav
    row.append(a)
    links.set(section, a)
  }
  // The guide is another page, so its link stands apart at the far right of the bar.
  if (document.querySelector('main a[href="guide/"]')) {
    const guide = document.createElement('a')
    guide.href = 'guide/'
    guide.className = 'pn-guide'
    guide.innerHTML = 'How to use <span aria-hidden="true">→</span>'
    row.append(guide)
  }
  // With a colored hero, the bar goes right under it and sticks once you scroll past (see site.css).
  const band = document.querySelector('main > .hero.band')
  if (band) { bar.classList.add('below-hero'); band.after(bar) } else topBar.append(bar)
  const stickUnder = () => { if (band) bar.style.top = topBar.offsetHeight + 'px' }
  stickUnder()
  addEventListener('resize', stickUnder)
  let current = null
  const mark = () => {
    const line = bar.getBoundingClientRect().bottom + 48
    let now = null
    for (const section of navSections) if (section.getBoundingClientRect().top <= line) now = section
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) now = navSections.at(-1)
    if (now === current) return
    links.get(current)?.removeAttribute('aria-current')
    current = now
    const a = links.get(now)
    if (!a) return
    a.setAttribute('aria-current', 'true')
    row.scrollTo({ left: a.offsetLeft - (row.clientWidth - a.offsetWidth) / 2, behavior: 'smooth' })
  }
  addEventListener('scroll', mark, { passive: true })
  addEventListener('resize', mark)
  mark()
}
