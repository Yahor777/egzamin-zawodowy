// @ts-nocheck (a node-only script: node:fs, process)
// Russian Markdown files paired with Polish versions must be genuinely Russian and must not mix scripts inside words.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

let failures = 0
const fail = (x) => {
  failures++
  console.log(`FAIL ${x}`)
}

const root = new URL('../../../public/content/', import.meta.url).pathname
const targets = [
  ...readdirSync(join(root, 'howto'))
    .filter((name) => name.endsWith('.md') && !name.endsWith('.pl.md'))
    .map((name) => join('howto', name)),
  ...readdirSync(join(root, 'practice'))
    .filter((name) => name.startsWith('cheat-') && name.endsWith('.md') && !name.endsWith('.pl.md'))
    .map((name) => join('practice', name)),
].filter((rel) => existsSync(join(root, rel.replace(/\.md$/, '.pl.md'))))

// Fenced blocks and inline code are excluded: commands, paths, config keys and real output must stay in Latin script.
const withoutCodeBlocks = (text) => text.replace(/```[^\n]*\n[\s\S]*?^```\s*$/gm, '').replace(/`[^`]*`/g, '')
const count = (text, script) => (text.match(new RegExp(`\\p{Script=${script}}`, 'gu')) || []).length

for (const rel of targets) {
  const text = readFileSync(join(root, rel), 'utf8')
  const prose = withoutCodeBlocks(text)
  const cyrillic = count(prose, 'Cyrillic')
  const latin = count(prose, 'Latin')
  const percent = cyrillic + latin ? (100 * cyrillic) / (cyrillic + latin) : 0
  // Windows how-to prose is dense with Polish UI terms (unchanged by design), so the floor is lower.
  if (percent < 30) fail(`${rel}: only ${percent.toFixed(1)}% Cyrillic letters outside code blocks`)

  for (const match of text.matchAll(/\p{L}+/gu)) {
    const word = match[0]
    if (/\p{Script=Cyrillic}/u.test(word) && /\p{Script=Latin}/u.test(word)) {
      fail(`${rel}: mixed Cyrillic/Latin word ${JSON.stringify(word)}`)
      break
    }
  }
}

if (failures) process.exit(1)
console.log('RU DOCS OK')
