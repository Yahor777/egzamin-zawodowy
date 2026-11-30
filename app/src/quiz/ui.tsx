// Shared parts of the interactive quizzes/drills in src/quiz: the 3-level hint ladder
// (doc section → hint → solution), an inline doc reader, a score box and seed helpers.
import { useState, type ReactNode } from 'react'
import { Markdown } from '../components/Markdown'
import { plPath, useContent } from '../lib/content'
import { mdHeadingIndex, mdSection, mdSectionAt } from '../lib/mdsec'
import { useLang } from '../lib/store'
import './quiz.css'

export { mdSection }

export interface DocLink {
  /** route like 'doc/hardware-ident' or 'practice/cheat-hardware-cabling' */
  to: string
  /** heading text (without #) of the section to show; missing = whole page */
  section?: string
  title_ru: string
}

const docPath = (to: string) => {
  const [kind, slug] = to.split('/')
  return kind === 'doc' ? `content/howto/${slug}.md` : `content/${kind}/${slug}.md`
}

export function DocInline({ d }: { d: DocLink }) {
  const lang = useLang()
  const polish = lang === 'pl'
  const path = docPath(d.to)
  const [ru, ruErr] = useContent<string>(path, 'text')
  const [pl] = useContent<string>(polish ? plPath(path) : null, 'text')
  if (ruErr && !pl) return <p className="hint">Не удалось загрузить «{d.title_ru}».</p>
  if (!ru) return <p className="hint">{polish ? 'Ładowanie…' : 'Загрузка…'}</p>
  // In PL mode the Russian section name maps to the heading at the same position in the twin doc.
  const text = polish && pl ? (d.section ? mdSectionAt(pl, mdHeadingIndex(ru, d.section)) : pl) : mdSection(ru, d.section)
  return (
    <div className="reading qz-doc">
      <Markdown text={text} />
    </div>
  )
}

/** multiplier for the result after using a hint level (curriculum.hint_ladder) */
export const hintFactor = (level: number) => (level >= 3 ? 0.5 : level >= 2 ? 0.75 : 1)

/**
 * 1) where to look (free) → 2) concrete hint (×0.75) → 3) solution (×0.5, not "сам").
 * Controlled: the parent keeps `level` so it can apply the factor to the score.
 */
export function HintLadder({ level, onLevel, docs, hint, solution }: { level: number; onLevel: (l: number) => void; docs: DocLink[]; hint: ReactNode; solution: ReactNode }) {
  const [doc, setDoc] = useState(0)
  const [ask, setAsk] = useState(false)
  const next = level + 1
  const label = ['Где искать (без штрафа)', 'Подсказка (результат ×0,75)', 'Показать решение (не засчитается как «сам»)'][level] ?? ''
  return (
    <section className="qz-help" aria-label="Помощь">
      {level >= 1 && docs.length > 0 && (
        <div className="qz-help-l">
          <h3>1. Где искать</h3>
          <div className="chips">
            {docs.map((d, i) => (
              <button key={d.to + (d.section ?? '')} className={`chip-btn ${doc === i ? 'on' : ''}`} onClick={() => setDoc(i)}>
                {d.title_ru}
              </button>
            ))}
          </div>
          <DocInline d={docs[doc]} />
        </div>
      )}
      {level >= 2 && (
        <div className="qz-help-l">
          <h3>2. Подсказка</h3>
          {hint}
        </div>
      )}
      {level >= 3 && (
        <div className="qz-help-l">
          <h3>3. Решение</h3>
          {solution}
        </div>
      )}
      {next <= 3 &&
        (ask && next === 3 ? (
          <div className="row">
            <span className="hint">Решение покажет все ответы. Дальше — только повтор завтра с новым вариантом.</span>
            <button
              className="btn danger"
              onClick={() => {
                setAsk(false)
                onLevel(3)
              }}
            >
              Показать
            </button>
            <button className="btn" onClick={() => setAsk(false)}>
              Отмена
            </button>
          </div>
        ) : (
          <button className="btn qz-help-btn" onClick={() => (next === 3 ? setAsk(true) : onLevel(next))}>
            {level === 0 ? 'Застрял? ' : ''}
            {label}
          </button>
        ))}
    </section>
  )
}

export function ScoreLine({ pct, got, total, factor = 1, pass = 75 }: { pct: number; got?: number; total?: number; factor?: number; pass?: number }) {
  const final = Math.round(pct * factor)
  return (
    <div className={`qz-score ${final >= pass ? "pass" : "fail"}`} role="status">
      <strong>{final}%</strong>
      <span>
        {got !== undefined && total !== undefined ? `${got} / ${total} pkt` : ''}
        {factor < 1 ? ` · с подсказкой ×${String(factor).replace('.', ',')}` : ''} — {final >= pass ? `сдано, порог ${pass}%` : `пока не сдано, порог ${pass}%`}
      </span>
    </div>
  )
}

/** seed per quiz kept in localStorage (a per-viewer convenience; falls back to a fresh seed) */
export function loadSeed(key: string): number {
  try {
    const v = Number(localStorage.getItem(`inf02.quiz.${key}.seed`))
    if (v > 0) return v
  } catch {
    /* ignore */
  }
  return newSeed(key)
}
export function newSeed(key: string): number {
  const s = 1 + Math.floor(Math.random() * 2 ** 31)
  try {
    localStorage.setItem(`inf02.quiz.${key}.seed`, String(s))
  } catch {
    /* ignore */
  }
  return s
}

export { shuffle } from './util'
