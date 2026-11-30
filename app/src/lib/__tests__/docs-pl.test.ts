// @ts-nocheck (a node-only script: node:fs, process)
// Polish Markdown files must mirror an existing Russian document and contain no Cyrillic.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { mdHeadingIndex, mdHeadings, mdSectionAt } from '../mdsec'

let failures = 0
const fail = (x) => {
  failures++
  console.log(`FAIL ${x}`)
}

const root = new URL('../../../public/content/', import.meta.url).pathname
const walk = (dir) => readdirSync(dir).flatMap((name) => {
  const full = join(dir, name)
  return statSync(full).isDirectory() ? walk(full) : [full]
})

const count = (re, text) => (text.match(re) ?? []).length

for (const file of walk(root).filter((f) => f.endsWith('.pl.md'))) {
  const base = file.replace(/\.pl\.md$/, '.md')
  const rel = file.slice(root.length)
  if (!existsSync(base)) {
    fail(`${rel}: missing matching ${base.slice(root.length)}`)
    continue
  }
  const text = readFileSync(file, 'utf8')
  const cyr = text.match(/[Ѐ-ӿ]/u)
  if (cyr) fail(`${rel}: contains Cyrillic character ${cyr[0]}`)
  if (existsSync(base)) {
    const ru = readFileSync(base, 'utf8')
    const ruH = count(/^#{1,6}\s/gm, ru)
    const plH = count(/^#{1,6}\s/gm, text)
    if (ruH !== plH) fail(`${rel}: ${plH} headings, twin has ${ruH}`)
    const ruD = count(/<details/g, ru)
    const plD = count(/<details/g, text)
    if (ruD !== plD) fail(`${rel}: ${plD} <details> blocks, twin has ${ruD}`)
  }
}

// RU→PL section mapping: the N-th heading of the RU file is the N-th of the PL file,
// so a stored Russian section name selects the matching Polish section.
const pairs = walk(root)
  .filter((f) => f.endsWith('.pl.md'))
  .map((f) => [f.replace(/\.pl\.md$/, '.md'), f])
  .filter(([ru]) => existsSync(ru))
let mapped = 0
for (const [ruFile, plFile] of pairs) {
  const ru = readFileSync(ruFile, 'utf8')
  const pl = readFileSync(plFile, 'utf8')
  for (const name of mdHeadings(ru)) {
    const i = mdHeadingIndex(ru, name)
    const sec = mdSectionAt(pl, i)
    if (!sec.split('\n')[0].startsWith('#')) fail(`${plFile.slice(root.length)}: section «${name}» did not map onto a heading`)
    if (i < 0) fail(`${ruFile.slice(root.length)}: heading «${name}» not found by mdHeadingIndex`)
    mapped++
  }
}
if (mapped === 0) fail('section mapping: no .md/.pl.md pairs checked')

if (failures) process.exit(1)
console.log('PL DOCS OK')
