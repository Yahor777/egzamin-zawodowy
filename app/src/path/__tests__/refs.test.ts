// Every learning-path reference to a section of a note / doc / practice file must point to an existing heading.
// Run: node src/path/__tests__/refs.test.ts
import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const root = join(process.cwd(), 'public', 'content')
type Ref = { type?: string; id?: string; section?: string; route?: string }
type Step = { id: string; refs?: Ref[] }
const cur = JSON.parse(readFileSync(join(root, 'path', 'curriculum.json'), 'utf8')) as { modules: { steps: Step[] }[] }

const dir: Record<string, string> = { note: 'notes', howto: 'howto', practice: 'practice' }
const norm = (s: string) => s.replace(/[*`_]/g, '').replace(/\s+/g, ' ').trim().replace(/^\d+(\.\d+)*\.?\s+/, '').toLowerCase()

let failures = 0
let checked = 0
for (const m of cur.modules) {
  for (const s of m.steps) {
    for (const r of s.refs ?? []) {
      const d = r.type ? dir[r.type] : undefined
      if (!d || !r.id) continue
      const file = join(root, d, `${r.id}.md`)
      if (!existsSync(file)) {
        failures++
        console.log(`  FAIL ${s.id}: missing file ${d}/${r.id}.md`)
        continue
      }
      if (!r.section) continue
      checked++
      const heads = readFileSync(file, 'utf8')
        .split('\n')
        .filter((l) => /^#{1,4} /.test(l))
        .map((l) => norm(l.replace(/^#+ /, '')))
      const want = norm(r.section)
      if (!heads.some((h) => h === want || h.startsWith(want))) {
        failures++
        console.log(`  FAIL ${s.id}: section "${r.section}" not found in ${d}/${r.id}.md`)
      }
    }
  }
}
console.log(failures ? `REFS: ${failures} broken` : `REFS OK (${checked} section links)`)
if (failures) process.exit(1)
