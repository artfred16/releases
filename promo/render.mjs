// Renders every promo to ../assets/video/<id>.mp4 plus a poster frame <id>.jpg.
// Usage: npm run render            (all)    npm run render -- satchel   (one)
import { execFileSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'

const all = ['whisker', 'monieover', 'scratchpawd', 'satchel', 'chatabby', 'pawnorama', 'calicroon-web', 'copeecat', 'meowdo', 'catsnip', 'tabbyshot', 'pawtluck']
const ids = process.argv.slice(2).length ? process.argv.slice(2) : all
mkdirSync('../assets/video', { recursive: true })
const run = (...args) => execFileSync('npx', ['remotion', ...args], { stdio: 'inherit' })
for (const id of ids) {
  run('render', 'src/index.ts', id, `../assets/video/${id}.mp4`)
  // Poster: the first screenshot, once it has settled in.
  run('still', 'src/index.ts', id, `../assets/video/${id}.jpg`, '--frame=130', '--jpeg-quality=85')
}
