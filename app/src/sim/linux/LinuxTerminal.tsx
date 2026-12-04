import { TermHelp } from '../help/TermHelp'
import { explainLinux, type Help } from '../help/explain'
import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState, type ClipboardEvent, type KeyboardEvent, type ReactNode } from 'react'
import './linux.css'
import { createShell, Interrupt, type EditRequest, type LinuxNetwork, type Shell, type TermIO } from './engine.ts'
import type { LinuxState } from './model.ts'

export interface LinuxTerminalProps {
  state: LinuxState
  onChange: (s: LinuxState) => void
  network?: LinuxNetwork
  loginUser?: string
  /** false while the terminal sits in a hidden tab (it stays mounted); refocuses when shown again */
  active?: boolean
  /** continue the shell session saved in state.session (cwd, su stack…) — default true */
  resume?: boolean
  /** localStorage key suffix: the last lines of the screen are kept there and shown again after a reload */
  persistKey?: string
}

const MAX_LINES = 3000
const SAVED_LINES = 500
/** localStorage key of a saved screen (LabPage removes it on reset) */
const scrollKey = (k: string) => `inf02.term.${k}`

interface SavedScreen {
  id: string
  lines: string[]
}
function loadScreen(k: string | undefined, id: string): string[] | null {
  if (!k) return null
  try {
    const raw = localStorage.getItem(scrollKey(k))
    if (!raw) return null
    const v = JSON.parse(raw) as SavedScreen
    return v && v.id === id && Array.isArray(v.lines) ? v.lines.filter((l) => typeof l === 'string') : null
  } catch {
    return null
  }
}

// ---------------------------------------------------------------- ANSI rendering
interface Style {
  fg?: number
  bg?: number
  bold?: boolean
  dim?: boolean
}
function applySgr(st: Style, codes: number[]): Style {
  const s = { ...st }
  if (!codes.length) codes = [0]
  for (const c of codes) {
    if (c === 0) {
      delete s.fg
      delete s.bg
      s.bold = false
      s.dim = false
    } else if (c === 1) s.bold = true
    else if (c === 2) s.dim = true
    else if (c === 22) {
      s.bold = false
      s.dim = false
    } else if (c >= 30 && c <= 37) s.fg = c - 30
    else if (c >= 90 && c <= 97) s.fg = c - 90 + 8
    else if (c === 39) delete s.fg
    else if (c >= 40 && c <= 47) s.bg = c - 40
    else if (c === 49) delete s.bg
  }
  return s
}
function renderAnsi(line: string, key: number | string): ReactNode {
  if (!line.includes('\x1b')) return line
  const out: ReactNode[] = []
  let st: Style = {}
  let i = 0
  let buf = ''
  let k = 0
  const flush = () => {
    if (!buf) return
    const cls = [st.fg !== undefined ? `lt-fg${st.fg}` : '', st.bg !== undefined ? `lt-bg${st.bg}` : '', st.bold ? 'lt-b' : '', st.dim ? 'lt-dim' : ''].filter(Boolean).join(' ')
    out.push(cls ? <span key={`${key}-${k++}`} className={cls}>{buf}</span> : buf)
    buf = ''
  }
  while (i < line.length) {
    if (line[i] === '\x1b' && line[i + 1] === '[') {
      const m = /^\x1b\[([0-9;]*)([A-Za-z])/.exec(line.slice(i))
      if (m) {
        if (m[2] === 'm') {
          flush()
          st = applySgr(st, m[1] ? m[1].split(';').map(Number) : [])
        }
        i += m[0].length
        continue
      }
    }
    buf += line[i]
    i++
  }
  flush()
  return out
}

const Lines = memo(function Lines({ lines }: { lines: string[]; version: number }) {
  return (
    <>
      {lines.map((l, i) => (
        <div className="lt-line" key={i}>
          {l ? renderAnsi(l, i) : ' '}
        </div>
      ))}
    </>
  )
})

// ---------------------------------------------------------------- editor overlay
interface EditorState {
  req: EditRequest
  text: string
  saved: string
  path: string
  status: string
  askSave: boolean
  askName: boolean
  askOver?: boolean
  name: string
  /** file name as nano shows it in the title bar (as typed on the command line / at "File Name to Write") */
  title?: string
  exitAfterSave: boolean
  done: () => void
}

/**
 * vim 9.1 (vim.basic on Ubuntu 24.04), basics only: Normal / Insert mode, the ":" command line
 * (:w :q :wq :x :q! :w name), `"file" 5L, 80B` messages and the E37/E32/E492 errors.
 */
function VimEditor({ ed, setEd }: { ed: EditorState; setEd: (e: EditorState | null) => void }) {
  const taRef = useRef<HTMLTextAreaElement>(null)
  const cmdRef = useRef<HTMLInputElement>(null)
  const [mode, setMode] = useState<'normal' | 'insert' | 'cmd'>('normal')
  const [cmd, setCmd] = useState('')
  const [err, setErr] = useState(false)
  const pending = useRef('')
  const name = ed.title ?? ed.req.display ?? ''
  const info = (t: string) => {
    const lines = t ? t.split('\n').length - (t.endsWith('\n') ? 1 : 0) : 0
    const bytes = new TextEncoder().encode(t && !t.endsWith('\n') ? t + '\n' : t).length
    return `${lines}L, ${bytes}B`
  }
  const [msg, setMsg] = useState(() => (ed.req.status?.startsWith('[ Error') ? ed.req.status : name ? (ed.req.isNew ? `"${name}" [New]` : `"${name}" ${info(ed.req.content)}`) : ''))
  useEffect(() => {
    if (mode === 'cmd') cmdRef.current?.focus()
    else taRef.current?.focus()
  }, [mode])
  const close = () => {
    setEd(null)
    ed.done()
  }
  const say = (m: string, isErr = false) => {
    setMsg(m)
    setErr(isErr)
  }
  const write = (target?: string): boolean => {
    const fname = target || name
    if (!fname) {
      say('E32: No file name', true)
      return false
    }
    const r = ed.req.save(ed.text, target)
    if (!r.ok) {
      say(`"${fname}" E212: Can't open file for writing`, true)
      return false
    }
    const wasNew = ed.req.isNew && !ed.title && ed.saved === ed.req.content && !target
    setEd({ ...ed, saved: ed.text, path: r.path || ed.path, title: fname })
    say(`"${fname}" ${wasNew || target ? '[New] ' : ''}${info(ed.text)} written`)
    return true
  }
  const run = (line: string) => {
    const c = line.trim()
    setMode('normal')
    setCmd('')
    const m = /^(w|write|q|quit|wq|x|xit|exit)(!?)(?:\s+(\S+))?$/.exec(c)
    if (!c) return
    if (!m) {
      say(`E492: Not an editor command: ${c}`, true)
      return
    }
    const [, v, bang, arg] = m
    const dirty = ed.text !== ed.saved
    if (v === 'q' || v === 'quit') {
      if (dirty && !bang) say('E37: No write since last change (add ! to override)', true)
      else close()
      return
    }
    if (v === 'w' || v === 'write') {
      write(arg)
      return
    }
    // :wq always writes, :x only when modified
    if ((v === 'wq' || dirty || arg) && !write(arg)) return
    close()
  }
  const caretLineBounds = (t: string, pos: number) => {
    const a = t.lastIndexOf('\n', pos - 1) + 1
    let b = t.indexOf('\n', pos)
    if (b < 0) b = t.length
    return [a, b] as const
  }
  const setCaret = (p: number) =>
    requestAnimationFrame(() => {
      const ta = taRef.current
      if (ta) ta.selectionStart = ta.selectionEnd = p
    })
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Escape' || (e.ctrlKey && e.key === '[')) {
      e.preventDefault()
      if (mode === 'insert') say('')
      setMode('normal')
      return
    }
    if (mode !== 'normal') return
    if (e.ctrlKey || e.metaKey || ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'].includes(e.key)) return
    e.preventDefault()
    const ta = e.currentTarget
    const pos = ta.selectionStart
    const t = ed.text
    const [ls, le] = caretLineBounds(t, pos)
    const k = e.key
    if (pending.current === 'd') {
      pending.current = ''
      if (k === 'd') {
        const end = le < t.length ? le + 1 : le
        const start = le >= t.length && ls > 0 ? ls - 1 : ls
        setEd({ ...ed, text: t.slice(0, start) + t.slice(end) })
        setCaret(Math.min(start, t.length - (end - start)))
      }
      return
    }
    const insert = (p: number, text = '') => {
      if (text) setEd({ ...ed, text: t.slice(0, p) + text + t.slice(p) })
      setMode('insert')
      say('-- INSERT --')
      setCaret(p + (text ? text.length : 0))
    }
    switch (k) {
      case 'i':
        return insert(pos)
      case 'a':
        return insert(Math.min(pos + 1, le))
      case 'I':
        return insert(ls)
      case 'A':
        return insert(le)
      case 'o':
        return insert(le, '\n')
      case 'O': {
        setEd({ ...ed, text: t.slice(0, ls) + '\n' + t.slice(ls) })
        setMode('insert')
        say('-- INSERT --')
        setCaret(ls)
        return
      }
      case 'x':
        if (pos < le) {
          setEd({ ...ed, text: t.slice(0, pos) + t.slice(pos + 1) })
          setCaret(pos)
        }
        return
      case 'd':
        pending.current = 'd'
        return
      case 'h':
        return setCaret(Math.max(ls, pos - 1))
      case 'l':
        return setCaret(Math.min(le, pos + 1))
      case 'j': {
        if (le >= t.length) return
        const [ns, ne] = caretLineBounds(t, le + 1)
        return setCaret(Math.min(ns + (pos - ls), ne))
      }
      case 'k': {
        if (ls === 0) return
        const [ps, pe] = caretLineBounds(t, ls - 1)
        return setCaret(Math.min(ps + (pos - ls), pe))
      }
      case 'G':
        return setCaret(t.length)
      case '0':
        return setCaret(ls)
      case '$':
        return setCaret(le)
      case ':':
        setMode('cmd')
        setCmd('')
        say('')
        return
    }
  }
  const lines = ed.text.split('\n')
  const tildes = Math.max(0, 30 - lines.length)
  return (
    <div className="lt-editor lt-vim">
      <div className="lt-vim-body">
        <textarea
          ref={taRef}
          className="lt-ed-text"
          value={ed.text}
          readOnly={mode !== 'insert'}
          onKeyDown={onKey}
          onChange={(e) => setEd({ ...ed, text: e.target.value })}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          wrap="off"
          aria-label="Edytor vim"
        />
        <div className="lt-vim-tilde" aria-hidden>
          {'\n'.repeat(Math.max(0, lines.length - (ed.text.endsWith('\n') ? 1 : 0)))}
          {Array.from({ length: tildes }, () => '~').join('\n')}
        </div>
      </div>
      <div className="lt-vim-status">
        {mode === 'cmd' ? (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              run(cmd)
            }}
          >
            :
            <input
              ref={cmdRef}
              value={cmd}
              onChange={(e) => setCmd(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape' || (e.key === 'Backspace' && !cmd)) {
                  e.preventDefault()
                  setMode('normal')
                }
              }}
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              aria-label="Polecenie vim"
            />
          </form>
        ) : (
          <span className={err ? 'lt-vim-err' : mode === 'insert' ? 'lt-b' : ''}>{msg}</span>
        )}
      </div>
      <div className="lt-ed-bar">
        <button type="button" onClick={() => (mode === 'insert' ? (say(''), setMode('normal')) : (setMode('insert'), say('-- INSERT --')))}>
          {mode === 'insert' ? 'Esc' : 'i'}
        </button>
        <button type="button" onClick={() => (setMode('cmd'), setCmd(''))}>
          :
        </button>
        <button type="button" onClick={() => run('wq')}>
          :wq
        </button>
        <button type="button" onClick={() => run('q!')}>
          :q!
        </button>
      </div>
    </div>
  )
}

function Editor({ ed, setEd }: { ed: EditorState; setEd: (e: EditorState | null) => void }) {
  const taRef = useRef<HTMLTextAreaElement>(null)
  const nameRef = useRef<HTMLInputElement>(null)
  const yesRef = useRef<HTMLButtonElement>(null)
  const overRef = useRef<HTMLButtonElement>(null)
  const dirty = ed.text !== ed.saved
  useEffect(() => {
    if (ed.askOver) overRef.current?.focus()
    else if (ed.askName) nameRef.current?.focus()
    else if (ed.askSave) yesRef.current?.focus()
    else taRef.current?.focus()
  }, [ed.askName, ed.askSave, ed.askOver])
  const close = () => {
    setEd(null)
    ed.done()
  }
  const doSave = (name?: string): boolean => {
    const r = ed.req.save(ed.text, name)
    const next = { ...ed, status: r.msg, askName: false, askSave: false, askOver: false }
    if (r.ok) {
      next.saved = ed.text
      if (r.path) next.path = r.path
      if (name) next.title = name
    }
    if (r.ok && ed.exitAfterSave) {
      close()
      return true
    }
    setEd(next)
    return r.ok
  }
  // nano 7.2: ^O (and Y after ^X) always asks "File Name to Write:" with the current name filled in
  const save = (exitAfter = false) => {
    setEd({ ...ed, askName: true, askSave: false, askOver: false, exitAfterSave: exitAfter, name: ed.title ?? ed.req.display ?? ed.path, status: '' })
  }
  const exit = () => {
    if (dirty) setEd({ ...ed, askSave: true, status: '' })
    else close()
  }
  const writeName = () => {
    const n = ed.name.trim()
    if (!n) {
      setEd({ ...ed, askName: false, status: '[ Cancelled ]' })
      return
    }
    const r = ed.req.resolve?.(n)
    if (r?.exists && r.path !== ed.path) setEd({ ...ed, askOver: true })
    else doSave(n)
  }
  const cancelAsk = () => setEd({ ...ed, askName: false, askSave: false, askOver: false, status: '[ Cancelled ]' })
  const onKey = (e: KeyboardEvent<HTMLElement>) => {
    const k = e.key.toLowerCase()
    if (ed.askOver) {
      if (k === 'y' || k === 't') {
        e.preventDefault()
        doSave(ed.name.trim())
      } else if (k === 'n' || (e.ctrlKey && k === 'c') || k === 'escape') {
        e.preventDefault()
        setEd({ ...ed, askOver: false })
      }
      return
    }
    if (ed.askName) {
      if ((e.ctrlKey && k === 'c') || k === 'escape') {
        e.preventDefault()
        cancelAsk()
      }
      return
    }
    if (ed.askSave) {
      if (k === 'y' || k === 't') {
        e.preventDefault()
        save(true)
      } else if (k === 'n') {
        e.preventDefault()
        close()
      } else if ((e.ctrlKey && k === 'c') || k === 'escape') {
        e.preventDefault()
        cancelAsk()
      }
      return
    }
    if (e.ctrlKey && (k === 'o' || k === 's')) {
      e.preventDefault()
      save()
      return
    }
    if (e.ctrlKey && k === 'x') {
      e.preventDefault()
      exit()
      return
    }
    if (e.key === 'Tab' && e.target === taRef.current) {
      e.preventDefault()
      const ta = taRef.current!
      const s = ta.selectionStart
      const t = ed.text.slice(0, s) + '\t' + ed.text.slice(ta.selectionEnd)
      setEd({ ...ed, text: t })
      requestAnimationFrame(() => {
        ta.selectionStart = ta.selectionEnd = s + 1
      })
    }
  }
  const title = ed.title ?? ed.req.display ?? ed.path
  return (
    <div className="lt-editor" onKeyDown={onKey}>
      <div className="lt-ed-head">
        <span>GNU nano 7.2</span>
        <span className="lt-ed-title">{title || 'New Buffer'}</span>
        <span>{dirty ? 'Modified' : ''}</span>
      </div>
      {ed.req.note && <div className="lt-ed-note">{ed.req.note}</div>}
      <textarea
        ref={taRef}
        className="lt-ed-text"
        value={ed.text}
        onChange={(e) => setEd({ ...ed, text: e.target.value, status: '' })}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        autoComplete="off"
        wrap="off"
        aria-label="Edytor pliku"
      />
      <div className="lt-ed-status">
        {ed.askSave ? (
          <span className="lt-ed-ask">Save modified buffer? </span>
        ) : ed.askOver ? (
          <span className="lt-ed-ask">File "{ed.name.trim()}" exists; OVERWRITE? </span>
        ) : ed.askName ? (
          <form
            className="lt-ed-ask"
            onSubmit={(e) => {
              e.preventDefault()
              writeName()
            }}
          >
            File Name to Write:{' '}
            <input
              ref={nameRef}
              value={ed.name}
              onChange={(e) => setEd({ ...ed, name: e.target.value })}
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
            />
          </form>
        ) : (
          <span className="lt-ed-msg">{ed.status}</span>
        )}
      </div>
      {ed.askSave ? (
        <div className="lt-ed-bar">
          <button type="button" ref={yesRef} onClick={() => save(true)}>
            <b>Y</b> Yes
          </button>
          <button type="button" onClick={close}>
            <b>N</b> No
          </button>
          <button type="button" onClick={cancelAsk}>
            <b>^C</b> Cancel
          </button>
        </div>
      ) : ed.askOver ? (
        <div className="lt-ed-bar">
          <button type="button" ref={overRef} onClick={() => doSave(ed.name.trim())}>
            <b>Y</b> Yes
          </button>
          <button type="button" onClick={() => setEd({ ...ed, askOver: false })}>
            <b>N</b> No
          </button>
        </div>
      ) : ed.askName ? (
        // nano 7.2 "Write Out" shortcuts; only Cancel (and Enter) do something here
        <div className="lt-ed-bar lt-ed-hints">
          <div>
            <button type="button" title="Pomoc — nie zaimplementowano">
              <b>^G</b> Help
            </button>
            <button type="button" title="Format DOS — nie zaimplementowano">
              <b>M-D</b> DOS Format
            </button>
            <button type="button" title="Dopisz — nie zaimplementowano">
              <b>M-A</b> Append
            </button>
            <button type="button" title="Kopia zapasowa — nie zaimplementowano">
              <b>M-B</b> Backup File
            </button>
          </div>
          <div>
            <button type="button" onClick={cancelAsk}>
              <b>^C</b> Cancel
            </button>
            <button type="button" title="Format Mac — nie zaimplementowano">
              <b>M-M</b> Mac Format
            </button>
            <button type="button" title="Wstaw na początku — nie zaimplementowano">
              <b>M-P</b> Prepend
            </button>
            <button type="button" title="Przeglądaj — nie zaimplementowano">
              <b>^T</b> Browse
            </button>
          </div>
        </div>
      ) : (
        <div className="lt-ed-bar lt-ed-hints">
          <div>
            <button type="button" title="Pomoc — nie zaimplementowano">
              <b>^G</b> Help
            </button>
            <button type="button" onClick={() => save()}>
              <b>^O</b> Write Out
            </button>
            <button type="button" title="Wyszukiwanie — nie zaimplementowano">
              <b>^W</b> Where Is
            </button>
            <button type="button" title="Wycinanie — nie zaimplementowano">
              <b>^K</b> Cut
            </button>
            <button type="button" title="Wykonywanie — nie zaimplementowano">
              <b>^T</b> Execute
            </button>
            <button type="button" title="Lokalizacja — nie zaimplementowano">
              <b>^C</b> Location
            </button>
          </div>
          <div>
            <button type="button" onClick={exit}>
              <b>^X</b> Exit
            </button>
            <button type="button" title="Odczyt pliku — nie zaimplementowano">
              <b>^R</b> Read File
            </button>
            <button type="button" title="Zamiana — nie zaimplementowano">
              <b>^\</b> Replace
            </button>
            <button type="button" title="Wklejanie — nie zaimplementowano">
              <b>^U</b> Paste
            </button>
            <button type="button" title="Wyjustowanie — nie zaimplementowano">
              <b>^J</b> Justify
            </button>
            <button type="button" title="Skok do linii — nie zaimplementowano">
              <b>^/</b> Go To Line
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

/** readline's match list: equal-width columns (longest + 2), filled top to bottom */
function completionColumns(list: string[], width: number): string {
  const w = Math.max(...list.map((x) => x.length)) + 2
  const cols = Math.max(1, Math.floor(width / w))
  const rows = Math.ceil(list.length / cols)
  let out = ''
  for (let r = 0; r < rows; r++) {
    let line = ''
    for (let c = 0; c < cols; c++) {
      const it = list[c * rows + r]
      if (it === undefined) break
      line += list[(c + 1) * rows + r] === undefined ? it : it.padEnd(w)
    }
    out += line + '\n'
  }
  return out
}

// ---------------------------------------------------------------- terminal
type Mode = { kind: 'prompt' } | { kind: 'busy' } | { kind: 'read'; hidden: boolean; resolve: (v: string | null) => void; reject: (e: unknown) => void }

export function LinuxTerminal({ state, onChange, network, loginUser, active = true, resume = true, persistKey }: LinuxTerminalProps) {
  const linesRef = useRef<string[]>([])
  const partialRef = useRef('')
  const [version, setVersion] = useState(0)
  const [mode, setModeState] = useState<Mode>({ kind: 'busy' })
  const modeRef = useRef<Mode>(mode)
  const [value, setValueState] = useState('')
  const [caret, setCaret] = useState(0)
  const setValue = (v: string) => {
    setValueState(v)
    setCaret(v.length)
  }
  const syncCaret = () => {
    const el = inputRef.current
    if (el) setCaret(el.selectionStart ?? el.value.length)
  }
  const [editor, setEditor] = useState<EditorState | null>(null)
  const [full, setFull] = useState(false)
  const abortRef = useRef(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const screenRef = useRef<HTMLDivElement>(null)
  const histIdx = useRef<number | null>(null)
  const draft = useRef('')
  const lastTab = useRef('')
  const queue = useRef<string[]>([])
  const lastEmitted = useRef<LinuxState>(state)
  const onChangeRef = useRef(onChange)
  onChangeRef.current = onChange
  const shellRef = useRef<Shell | null>(null)
  const started = useRef(false)
  const restored = useRef(false)
  const persistRef = useRef(persistKey)
  persistRef.current = persistKey
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const saveScreen = useCallback(() => {
    if (saveTimer.current) {
      clearTimeout(saveTimer.current)
      saveTimer.current = null
    }
    const k = persistRef.current
    const sh = shellRef.current
    if (!k || !sh) return
    try {
      const v: SavedScreen = { id: sh.sessionId, lines: linesRef.current.slice(-SAVED_LINES) }
      localStorage.setItem(scrollKey(k), JSON.stringify(v))
    } catch {
      /* ignore */
    }
  }, [])
  const scheduleSave = useCallback(() => {
    if (!persistRef.current || saveTimer.current) return
    saveTimer.current = setTimeout(saveScreen, 1000)
  }, [saveScreen])

  const setMode = (m: Mode) => {
    modeRef.current = m
    setModeState(m)
  }
  const bump = () => setVersion((v) => v + 1)

  // output of the command being run, for the learner help bar
  const captureRef = useRef<string | null>(null)
  const [help, setHelp] = useState<Help | null>(null)
  const write = useCallback((s: string) => {
    if (!s) return
    if (captureRef.current !== null && captureRef.current.length < 20000) captureRef.current += s
    // clear-screen sequence
    if (s.includes('\x1b[2J')) {
      linesRef.current = []
      partialRef.current = ''
      s = s.slice(s.lastIndexOf('\x1b[2J') + 4).replace(/^\x1b\[3J/, '')
    }
    const parts = s.split('\n')
    const lines = linesRef.current
    for (let i = 0; i < parts.length; i++) {
      let seg = parts[i].replace(/\x1b\[H/g, '')
      if (seg.includes('\r')) seg = seg.slice(seg.lastIndexOf('\r') + 1)
      if (i === 0) partialRef.current += seg
      else {
        lines.push(partialRef.current)
        partialRef.current = seg
      }
    }
    if (lines.length > MAX_LINES) lines.splice(0, lines.length - MAX_LINES)
    bump()
    scheduleSave()
  }, [scheduleSave])

  // stable IO object for the shell
  const ioRef = useRef<TermIO | null>(null)
  if (!ioRef.current) {
    ioRef.current = {
      write: (s) => write(s),
      readLine: (prompt, opts) =>
        new Promise<string | null>((resolve, reject) => {
          if (prompt) write(prompt)
          setMode({ kind: 'read', hidden: !!opts?.hidden, resolve, reject })
          setValue('')
        }),
      edit: (req) =>
        new Promise<void>((resolve) => {
          setEditor({ req, text: req.content, saved: req.content, path: req.path, status: req.status || '', askSave: false, askName: false, name: '', exitAfterSave: false, done: resolve })
        }),
      sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
      aborted: () => abortRef.current,
      clear: () => {
        linesRef.current = []
        partialRef.current = ''
        bump()
        scheduleSave()
      },
    }
  }
  if (!shellRef.current) {
    shellRef.current = createShell(
      JSON.parse(JSON.stringify(state)) as LinuxState,
      ioRef.current,
      (st) => {
        const copy = JSON.parse(JSON.stringify(st)) as LinuxState
        lastEmitted.current = copy
        onChangeRef.current(copy)
      },
      network,
      loginUser,
      resume,
    )
    // a resumed session gets its screen back (the lines saved for this very session)
    const sh = shellRef.current
    if (resume && state.session && state.session.id === sh.sessionId) {
      const lines = loadScreen(persistKey, sh.sessionId)
      if (lines) {
        linesRef.current = lines
        restored.current = true
      }
    }
  }
  const sh = shellRef.current
  sh.network = network

  const showPrompt = useCallback(() => {
    write(sh.prompt())
    setMode({ kind: 'prompt' })
  }, [sh, write])

  const runLine = useCallback(
    async (line: string) => {
      write(line + '\n')
      setValue('')
      histIdx.current = null
      abortRef.current = false
      setMode({ kind: 'busy' })
      captureRef.current = ''
      try {
        await sh.runLine(line)
      } catch (e) {
        write(`\n[błąd symulatora: ${(e as Error)?.message || e}]\n`)
      }
      setHelp(explainLinux(line, captureRef.current ?? ''))
      captureRef.current = null
      abortRef.current = false
      const next = queue.current.shift()
      if (next !== undefined) {
        write(sh.prompt())
        void runLine(next)
        return
      }
      showPrompt()
    },
    [sh, write, showPrompt],
  )

  // start: motd + prompt
  useEffect(() => {
    if (started.current) return
    started.current = true
    if (!restored.current) write(sh.motd(sh.cur.user))
    showPrompt()
  }, [sh, write, showPrompt])

  // keep the screen across reloads: throttled saves + a final one when the page is hidden/closed
  useEffect(() => {
    if (!persistKey) return
    const flush = () => saveScreen()
    const vis = () => document.visibilityState === 'hidden' && flush()
    window.addEventListener('pagehide', flush)
    document.addEventListener('visibilitychange', vis)
    return () => {
      window.removeEventListener('pagehide', flush)
      document.removeEventListener('visibilitychange', vis)
      flush()
    }
  }, [persistKey, saveScreen])

  // external state replacement (e.g. lab reset)
  useEffect(() => {
    if (state === lastEmitted.current) return
    lastEmitted.current = state
    sh.st = JSON.parse(JSON.stringify(state)) as LinuxState
    sh.pending = ''
    sh.login(loginUser || sh.st.loginUser)
    if (modeRef.current.kind === 'prompt') {
      linesRef.current = []
      partialRef.current = ''
      write(sh.motd(sh.cur.user))
      showPrompt()
    }
  }, [state, sh, loginUser, write, showPrompt])

  // auto-scroll
  useLayoutEffect(() => {
    const el = screenRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [version, mode, editor])

  useEffect(() => {
    if (active && !editor && mode.kind !== 'busy') inputRef.current?.focus({ preventScroll: true })
  }, [mode, editor, active])

  // shown again (tab switch): it was display:none, so re-scroll to the bottom and take the focus back
  useLayoutEffect(() => {
    if (!active) return
    const el = screenRef.current
    if (el) el.scrollTop = el.scrollHeight
    const root = rootRef.current
    const ed = root?.querySelector<HTMLTextAreaElement>('.lt-ed-text')
    if (ed) ed.focus({ preventScroll: true })
    else if (modeRef.current.kind !== 'busy') inputRef.current?.focus({ preventScroll: true })
  }, [active])

  const history = () => sh.st.history

  const submit = () => {
    const m = modeRef.current
    if (m.kind === 'prompt') {
      void runLine(value)
    } else if (m.kind === 'read') {
      write((m.hidden ? '' : value) + (m.hidden ? '' : '\n'))
      setValue('')
      setMode({ kind: 'busy' })
      m.resolve(value)
    }
  }

  const interrupt = () => {
    const m = modeRef.current
    if (m.kind === 'prompt') {
      write(value + '^C\n')
      setValue('')
      sh.pending = ''
      histIdx.current = null
      showPrompt()
    } else if (m.kind === 'read') {
      write((m.hidden ? '' : value) + '^C\n')
      setValue('')
      abortRef.current = true
      setMode({ kind: 'busy' })
      m.reject(new Interrupt())
    } else {
      abortRef.current = true
    }
  }

  const histMove = (dir: -1 | 1) => {
    if (modeRef.current.kind !== 'prompt') return
    const h = history()
    if (!h.length) return
    if (histIdx.current === null) {
      if (dir === 1) return
      draft.current = value
      histIdx.current = h.length - 1
    } else {
      const n = histIdx.current + dir
      if (n >= h.length) {
        histIdx.current = null
        setValue(draft.current)
        return
      }
      histIdx.current = Math.max(0, n)
    }
    setValue(h[histIdx.current])
    requestAnimationFrame(() => {
      const el = inputRef.current
      if (el) el.selectionStart = el.selectionEnd = el.value.length
    })
  }

  const tab = () => {
    if (modeRef.current.kind !== 'prompt') return
    const r = sh.complete(value)
    if (r.line !== value) {
      setValue(r.line)
      lastTab.current = ''
      return
    }
    if (r.list) {
      if (lastTab.current === value) {
        write(value + '\n' + completionColumns(r.list, 80))
        write(sh.prompt())
        lastTab.current = ''
      } else lastTab.current = value
    }
  }

  const insert = (s: string) => {
    const el = inputRef.current
    if (!el) return
    const a = el.selectionStart ?? value.length
    const b = el.selectionEnd ?? value.length
    const v = value.slice(0, a) + s + value.slice(b)
    setValueState(v)
    setCaret(a + s.length)
    requestAnimationFrame(() => {
      el.focus()
      el.selectionStart = el.selectionEnd = a + s.length
    })
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    const k = e.key
    if (e.ctrlKey && (k === 'c' || k === 'C')) {
      const sel = window.getSelection()?.toString()
      if (sel) return
      e.preventDefault()
      interrupt()
      return
    }
    if (e.ctrlKey && (k === 'l' || k === 'L')) {
      e.preventDefault()
      linesRef.current = []
      bump()
      return
    }
    if (e.ctrlKey && (k === 'd' || k === 'D')) {
      e.preventDefault()
      const m = modeRef.current
      if (m.kind === 'read' && !value) {
        setMode({ kind: 'busy' })
        m.resolve(null)
      } else if (m.kind === 'prompt' && !value) void runLine('exit')
      return
    }
    if (e.ctrlKey && (k === 'u' || k === 'U')) {
      e.preventDefault()
      setValue('')
      return
    }
    if (k === 'Enter') {
      e.preventDefault()
      submit()
      return
    }
    if (k === 'Tab') {
      e.preventDefault()
      tab()
      return
    }
    if (k === 'ArrowUp') {
      e.preventDefault()
      histMove(-1)
      return
    }
    if (k === 'ArrowDown') {
      e.preventDefault()
      histMove(1)
      return
    }
    lastTab.current = ''
  }

  const onPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const t = e.clipboardData.getData('text')
    if (!t.includes('\n') || modeRef.current.kind !== 'prompt') return
    e.preventDefault()
    const lines = (value + t).replace(/\r/g, '').split('\n')
    if (lines[lines.length - 1] === '') lines.pop()
    const [first, ...rest] = lines
    queue.current.push(...rest)
    void runLine(first)
  }

  const extra = (key: string) => {
    if (editor) return
    switch (key) {
      case 'Tab':
        tab()
        break
      case 'Ctrl+C':
        interrupt()
        break
      case '↑':
        histMove(-1)
        break
      case '↓':
        histMove(1)
        break
      default:
        insert(key)
    }
    inputRef.current?.focus({ preventScroll: true })
  }

  const focusInput = () => {
    if (window.getSelection()?.toString()) return
    inputRef.current?.focus({ preventScroll: true })
  }

  const hidden = mode.kind === 'read' && mode.hidden
  const busy = mode.kind === 'busy'

  return (
    <div ref={rootRef} className={'lt-root' + (full ? ' lt-full' : '')}>
      <div className="lt-top">
        <span className="lt-dots" aria-hidden>
          <i />
          <i />
          <i />
        </span>
        <span className="lt-title">
          {sh.cur.user}@{sh.st.hostname}: {sh.cur.cwd}
        </span>
        <button type="button" className="lt-fullbtn" onClick={() => setFull((f) => !f)} aria-label={full ? 'Zamknij pełny ekran' : 'Pełny ekran'} title={full ? 'Zamknij pełny ekran' : 'Pełny ekran'}>
          {full ? '⤡' : '⤢'}
        </button>
      </div>
      <div className="lt-body">
        <div className="lt-screen" ref={screenRef} onClick={focusInput} role="log" aria-label="Terminal serwera Linux">
          <Lines lines={linesRef.current} version={version} />
          <div className="lt-line lt-current">
            {renderAnsi(partialRef.current, 'p')}
            {!busy &&
              (hidden ? (
                <span className="lt-cursor">{'\u00a0'}</span>
              ) : (
                <>
                  {value.slice(0, caret)}
                  <span className="lt-cursor">{value[caret] ?? '\u00a0'}</span>
                  {value.slice(caret + 1)}
                </>
              ))}
            <input
              ref={inputRef}
              className="lt-input"
              value={busy ? '' : value}
              onChange={(e) => {
                if (modeRef.current.kind !== 'busy') {
                  setValue(e.target.value)
                  setCaret(e.target.selectionStart ?? e.target.value.length)
                }
              }}
              onSelect={syncCaret}
              onKeyUp={syncCaret}
              onKeyDown={onKeyDown}
              onPaste={onPaste}
              autoCapitalize="off"
              autoCorrect="off"
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="send"
              aria-label={hidden ? 'Hasło (niewidoczne)' : 'Polecenie'}
              type="text"
            />
          </div>
        </div>
        {editor && (editor.req.editor === 'vim' ? <VimEditor ed={editor} setEd={setEditor} /> : <Editor ed={editor} setEd={setEditor} />)}
      </div>
      {!editor && (
        <TermHelp
          help={help}
          onUse={(c) => {
            setValue(c)
            setCaret(c.length)
            inputRef.current?.focus({ preventScroll: true })
          }}
        />
      )}
      {!editor && (
        <div className="lt-keys" role="toolbar" aria-label="Dodatkowe klawisze">
          {['Tab', 'Ctrl+C', '↑', '↓', '|', '/', '-', '~', '$'].map((k) => (
            <button key={k} type="button" onPointerDown={(e) => e.preventDefault()} onClick={() => extra(k)}>
              {k}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
