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
  exitAfterSave: boolean
  done: () => void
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
    }
    if (r.ok && ed.exitAfterSave) {
      close()
      return true
    }
    setEd(next)
    return r.ok
  }
  const save = (exitAfter = false) => {
    if (!ed.path) {
      setEd({ ...ed, askName: true, askSave: false, askOver: false, exitAfterSave: exitAfter, status: '' })
      return
    }
    if (exitAfter) {
      const r = ed.req.save(ed.text)
      if (r.ok) close()
      else setEd({ ...ed, status: r.msg, askSave: false })
      return
    }
    doSave()
  }
  const exit = () => {
    if (dirty) setEd({ ...ed, askSave: true, status: '' })
    else close()
  }
  const writeName = () => {
    const n = ed.name.trim()
    if (!n) return
    const r = ed.req.resolve?.(n)
    if (r?.exists && r.path !== ed.path) setEd({ ...ed, askOver: true })
    else doSave(n)
  }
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
    if (ed.askSave) {
      if (k === 'y' || k === 't') {
        e.preventDefault()
        save(true)
      } else if (k === 'n') {
        e.preventDefault()
        close()
      } else if ((e.ctrlKey && k === 'c') || k === 'escape') {
        e.preventDefault()
        setEd({ ...ed, askSave: false, status: '' })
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
  const title = ed.path ? ed.path.replace(/^.*\/(?=[^/]+$)/, (m) => (ed.path.length > 40 ? '' : m)) : 'New Buffer'
  return (
    <div className="lt-editor" onKeyDown={onKey}>
      <div className="lt-ed-head">
        <span>GNU nano 7.2</span>
        <span className="lt-ed-title">{ed.path || title}</span>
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
          <span className="lt-ed-ask">Save modified buffer? (Answering No will DISCARD changes)</span>
        ) : ed.askOver ? (
          <span className="lt-ed-ask">File exists, OVERWRITE?</span>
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
          <button type="button" onClick={() => setEd({ ...ed, askSave: false })}>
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
        <div className="lt-ed-bar">
          <button type="button" onClick={writeName}>
            <b>^T</b> To Files
          </button>
          <button type="button" onClick={() => setEd({ ...ed, askName: false })}>
            <b>^C</b> Cancel
          </button>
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
        write(value + '\n' + r.list.join('  ') + '\n')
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
        {editor && <Editor ed={editor} setEd={setEditor} />}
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
