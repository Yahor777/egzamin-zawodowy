// Audit of the question bank (public/data/questions.json).
//
//   node scripts/audit-questions.mjs            # summary + issue lists
//   node scripts/audit-questions.mjs --json     # machine-readable output
//   node scripts/audit-questions.mjs --flagged  # also print every doubt/outdated/ocr question
//
// Checks: correct index, 4 answers, empty/duplicate answers, duplicate stems,
// missing figure files, imageAnswers without figures, ru translation, expl presence,
// expl that seems to name a wrong option, OCR garbage, topic distribution.
// Exit code 1 if a hard error is found (invalid correct, missing figure file, broken ru).
import { readFileSync, existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const pub = resolve(here, '../public')
const bank = JSON.parse(readFileSync(resolve(pub, 'data/questions.json'), 'utf8'))
const args = new Set(process.argv.slice(2))

const issues = {}
const add = (check, id, msg) => (issues[check] ??= []).push({ id, msg })
const norm = (s) => String(s ?? '').toLowerCase().replace(/[\s.,;:!?„”"'()–-]+/g, ' ').trim()

const ids = new Set()
const stems = new Map()
for (const q of bank) {
  if (ids.has(q.id)) add('duplicate id', q.id, '')
  ids.add(q.id)
  if (!Array.isArray(q.answers) || q.answers.length !== 4) add('answers != 4', q.id, `${q.answers?.length}`)
  if (!Number.isInteger(q.correct) || q.correct < 0 || q.correct >= (q.answers?.length ?? 0)) add('invalid correct', q.id, `${q.correct}`)
  const imgAns = q.imageAnswers || (q.figures ?? []).some((f) => f.where && f.where !== 'stem')
  ;(q.answers ?? []).forEach((a, i) => {
    if (!String(a).trim() && !imgAns) add('empty answer', q.id, `#${i}`)
  })
  const na = (q.answers ?? []).map((a) => String(a).trim().toLowerCase().replace(/\s+/g, " ")).filter(Boolean)
  if (new Set(na).size !== na.length) add('duplicate answers', q.id, JSON.stringify(q.answers))
  // same stem + same answer set = the same question twice; same stem with other answers is fine
  const key = norm(q.stem) + '|' + [...na].sort().join('|')
  if (!q.figures?.length) {
    if (stems.has(key)) add('duplicate question', q.id, `same as ${stems.get(key)}`)
    else stems.set(key, q.id)
  }
  if (!String(q.stem ?? '').trim()) add('empty stem', q.id, '')
  for (const f of q.figures ?? []) {
    if (!f.src || !existsSync(resolve(pub, f.src))) add('figure file missing', q.id, f.src)
  }
  if (q.imageAnswers && !(q.figures ?? []).length) add('imageAnswers without figures', q.id, '')
  if (/\b(rysunk|ilustracj|zdjęci|schemat|tabel|przedstawion|zamieszczon|pokazan|widoczn)\w*/i.test(q.stem) && !(q.figures ?? []).length)
    add('stem mentions a figure, none attached', q.id, q.stem.slice(0, 90))
  // ru
  if (!q.ru || !String(q.ru.stem ?? '').trim()) add('ru stem missing', q.id, '')
  else if (!Array.isArray(q.ru.answers) || q.ru.answers.length !== (q.answers ?? []).length) add('ru answers count differs', q.id, `${q.ru.answers?.length}`)
  else if (!imgAns && q.ru.answers.some((a) => !String(a).trim())) add('ru answer empty', q.id, '')
  // expl
  if (!q.expl?.pl?.trim()) add('expl.pl missing', q.id, '')
  if (!q.expl?.ru?.trim()) add('expl.ru missing', q.id, '')
  // heuristic: explanation says "odpowiedź X" / "ответ X" with a letter different from the key
  const letter = 'ABCD'[q.correct]
  for (const t of [q.expl?.pl, q.expl?.ru]) {
    const m = String(t ?? '').match(/(?:poprawn\w* (?:jest )?odpowied\w*|prawidłow\w* odpowied\w*|правильн\w* ответ\w*)\s*(?:to\s*|—\s*|:\s*)?([A-D])\b/i)
    if (m && m[1] !== letter) add('expl names other letter', q.id, `key ${letter}, expl ${m[1]}`)
  }
  // heuristic: the correct answer text (if distinctive) should appear in the explanation
  const ca = String(q.answers?.[q.correct] ?? '').trim()
  if (!imgAns && ca.length >= 2 && ca.length <= 24 && /^[\w./:-]+$/u.test(ca)) {
    const others = q.answers.filter((_, i) => i !== q.correct).map((a) => String(a).trim()).filter((a) => /^[\w./:-]+$/u.test(a))
    const pl = String(q.expl?.pl ?? '')
    const has = (s) => new RegExp(`(^|[^\\w./-])${s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}($|[^\\w/-])`, 'i').test(pl)
    if (pl && !has(ca) && others.length === 3 && others.some(has)) add('expl mentions other option, not the key', q.id, `key "${ca}"`)
  }
  // OCR garbage: odd characters or broken words
  const txt = [q.stem, ...(q.answers ?? [])].join(' ')
  if (/[�□�]|[A-Za-zżźćńółęąś]{2,}[0-9]{1,2}[a-zżźćńółęąś]{2,}|\s[,.;:]\w|\b(?:l|I){3,}\b/.test(txt)) add('possible OCR garbage', q.id, txt.slice(0, 100))
}

// topic distribution vs. the written exam (40 questions)
const topicCount = {}
for (const q of bank) for (const t of q.topics ?? []) topicCount[t] = (topicCount[t] ?? 0) + 1
const flagged = { ocr: bank.filter((q) => q.ocr).length, doubt: bank.filter((q) => q.doubt).length, outdated: bank.filter((q) => q.outdated).length }

if (args.has('--json')) {
  console.log(JSON.stringify({ total: bank.length, issues, topicCount, flagged }, null, 1))
} else {
  console.log(`questions: ${bank.length}`)
  console.log(`flagged: ocr ${flagged.ocr}, doubt ${flagged.doubt}, outdated ${flagged.outdated}`)
  console.log('topics:', Object.entries(topicCount).sort((a, b) => b[1] - a[1]).map(([t, n]) => `${t} ${n} (${((n / bank.length) * 40).toFixed(1)}/40)`).join(', '))
  for (const [check, list] of Object.entries(issues)) {
    console.log(`\n## ${check}: ${list.length}`)
    for (const it of list.slice(0, 60)) console.log(`  ${it.id}  ${it.msg}`)
    if (list.length > 60) console.log(`  … +${list.length - 60}`)
  }
  if (args.has('--flagged')) {
    for (const q of bank.filter((q) => q.doubt || q.outdated)) {
      console.log(`\n[${q.id}] ${q.doubt ? 'DOUBT: ' + q.doubt : 'OUTDATED'}\n  ${q.stem}`)
      q.answers.forEach((a, i) => console.log(`  ${i === q.correct ? '*' : ' '} ${'ABCD'[i]}. ${a}`))
    }
  }
}
const hard = ['duplicate id', 'answers != 4', 'invalid correct', 'figure file missing', 'ru stem missing', 'ru answers count differs']
process.exitCode = hard.some((h) => issues[h]?.length) ? 1 : 0
