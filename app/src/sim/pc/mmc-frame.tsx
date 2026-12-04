// The Microsoft Management Console frame shared by every console of the simulator (dsa.msc, compmgmt.msc, gpmc.msc …):
// menu Plik/Akcja/Widok/Pomoc, the standard toolbar, the console tree with expanders, the list view with sortable
// columns, the „Akcje” pane with collapsible sections and the status bar. On a phone (compact) the tree becomes chips
// and the actions a button bar.
import { Children, Fragment, isValidElement, useEffect, useMemo, useRef, useState, type KeyboardEvent as RKeyboardEvent, type ReactElement, type ReactNode } from 'react'
import { MiActToggle, MiBack, MiExpander, MiExport, MiFwd, MiHelp, MiProps, MiRefresh, MiTreeToggle, MiTri, MiUp } from './icons-mmc'
import { useLongPress, usePc, type MenuItem } from './ui'
import './mmc.css'

export interface Node {
  id: string
  label: string
  icon?: ReactNode
  depth: number
  /** show an expander although no child node is listed (like containers in the real consoles) */
  kids?: boolean
  /** start collapsed */
  closed?: boolean
}

export interface ToolBtn {
  icon?: ReactNode
  title?: string
  onClick?: () => void
  disabled?: boolean
  sep?: boolean
}

export interface MmcProps {
  nodes: Node[]
  cur: string
  onNode: (id: string) => void
  children: ReactNode
  actions: ReactNode
  title: string
  /** right-click (long press on touch) menu of a node in the console tree */
  nodeMenu?: (id: string) => MenuItem[]
  /** the „Akcje” pane is shown at start (dsa.msc, gpmc.msc, services.msc … start without it) */
  actionsPane?: boolean
  /** false: console without a tree (diskmgmt.msc, devmgmt.msc) */
  tree?: boolean
  /** snap-in buttons appended to the standard toolbar */
  tools?: ToolBtn[]
  /** enables the Właściwości toolbar button / Akcja › Właściwości */
  onProps?: () => void
  /** enables the Usuń toolbar button */
  onDelete?: () => void
  /** status bar text */
  status?: ReactNode
  /** extra items on top of the Widok menu */
  viewMenu?: MenuItem[]
  /** consoles hosting MDI windows (gpmc.msc) have an „Okno” menu */
  windowMenu?: boolean
}

// ---------------------------------------------------------------- helpers
const flat = (n: ReactNode): ReactNode[] =>
  Children.toArray(n).flatMap((c) => (isValidElement(c) && c.type === Fragment ? flat((c.props as { children?: ReactNode }).children) : [c]))

export const textOf = (n: ReactNode): string => {
  if (n === null || n === undefined || typeof n === 'boolean') return ''
  if (typeof n === 'string' || typeof n === 'number') return String(n)
  if (Array.isArray(n)) return n.map(textOf).join('')
  if (isValidElement(n)) return textOf((n.props as { children?: ReactNode }).children)
  return ''
}

const isHead = (c: ReactNode): c is ReactElement<{ className?: string; children?: ReactNode }> =>
  isValidElement(c) && typeof c.type === 'string' && String((c.props as { className?: string }).className ?? '').split(/\s+/).includes('mmc-act-g')

interface Section {
  head: string | null
  sel: boolean
  items: ReactNode[]
}
const sectionsOf = (actions: ReactNode): Section[] => {
  const out: Section[] = []
  for (const c of flat(actions)) {
    if (isHead(c)) out.push({ head: textOf(c.props.children), sel: String(c.props.className).includes('sel'), items: [] })
    else {
      if (!out.length) out.push({ head: null, sel: false, items: [] })
      out[out.length - 1].items.push(c)
    }
  }
  return out
}
/** Act elements of a section as menu items (Akcja menu, „Więcej akcji”) */
const menuOf = (items: ReactNode[]): MenuItem[] =>
  items.flatMap((c) => {
    if (!isValidElement(c)) return []
    const p = c.props as { onClick?: () => void; disabled?: boolean; children?: ReactNode; className?: string }
    if (c.type !== Act && !String(p.className ?? '').includes('mmc-act')) return []
    return [{ label: textOf(p.children), onClick: p.onClick, disabled: p.disabled }]
  })

export const VIEW_ITEMS = (extra: MenuItem[] = []): MenuItem[] => [
  ...extra,
  ...(extra.length ? [{ sep: true }] : []),
  { label: 'Dodaj/usuń kolumny...', onClick: () => {} },
  { sep: true },
  { label: 'Duże ikony', onClick: () => {} },
  { label: 'Małe ikony', onClick: () => {} },
  { label: 'Lista', onClick: () => {} },
  { label: '• Szczegóły', onClick: () => {} },
  { sep: true },
  { label: 'Dostosuj...', onClick: () => {} },
]

// ---------------------------------------------------------------- the frame
export function Mmc({ nodes, cur, onNode, children, actions, title, nodeMenu, actionsPane = true, tree = true, tools, onProps, onDelete, status, viewMenu, windowMenu }: MmcProps) {
  const api = usePc()
  const root = useRef<HTMLDivElement>(null)
  const [showTree, setShowTree] = useState(true)
  const [showAct, setShowAct] = useState(actionsPane)
  const [closed, setClosed] = useState<Set<string>>(() => new Set(nodes.filter((n) => n.closed).map((n) => n.id)))
  const [folded, setFolded] = useState<Set<string>>(new Set())
  const [emptied, setEmptied] = useState<Set<string>>(new Set())
  const [treeW, setTreeW] = useState<number | null>(null)
  const treeRef = useRef<HTMLDivElement>(null)
  // back / forward history of the console tree
  const hist = useRef<{ back: string[]; fwd: string[]; last: string; nav: boolean }>({ back: [], fwd: [], last: cur, nav: false })
  const [, bump] = useState(0)
  useEffect(() => {
    const h = hist.current
    if (cur === h.last) return
    if (!h.nav) {
      h.back.push(h.last)
      h.fwd = []
    }
    h.nav = false
    h.last = cur
    bump((x) => x + 1)
  }, [cur])

  const idx = nodes.findIndex((n) => n.id === cur)
  const hasKids = (i: number) => (i + 1 < nodes.length && nodes[i + 1].depth > nodes[i].depth) || (!!nodes[i].kids && !emptied.has(nodes[i].id))
  const realKids = (i: number) => i + 1 < nodes.length && nodes[i + 1].depth > nodes[i].depth
  const parentOf = (i: number) => {
    for (let j = i - 1; j >= 0; j--) if (nodes[j].depth < nodes[i].depth) return j
    return -1
  }
  // make sure the current node is visible (open its ancestors)
  useEffect(() => {
    if (idx < 0) return
    const need: string[] = []
    for (let p = parentOf(idx); p >= 0; p = parentOf(p)) if (closed.has(nodes[p].id)) need.push(nodes[p].id)
    if (need.length) setClosed((s) => new Set([...s].filter((x) => !need.includes(x))))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cur])

  const visible = useMemo(() => {
    const out: { n: Node; i: number }[] = []
    let hideBelow = Infinity
    nodes.forEach((n, i) => {
      if (n.depth > hideBelow) return
      hideBelow = Infinity
      out.push({ n, i })
      if (closed.has(n.id)) hideBelow = n.depth
    })
    return out
  }, [nodes, closed])

  const toggle = (id: string, i: number) => {
    if (!realKids(i) && nodes[i].kids) {
      // an empty container: the expander disappears after the first click, like in MMC
      setEmptied((s) => new Set([...s, id]))
      return
    }
    setClosed((s) => {
      const n = new Set(s)
      if (n.has(id)) n.delete(id)
      else n.add(id)
      return n
    })
  }

  const go = (id: string) => onNode(id)
  const back = () => {
    const h = hist.current
    const t = h.back.pop()
    if (t === undefined) return
    h.fwd.push(h.last)
    h.nav = true
    go(t)
  }
  const fwd = () => {
    const h = hist.current
    const t = h.fwd.pop()
    if (t === undefined) return
    h.back.push(h.last)
    h.nav = true
    go(t)
  }
  const up = () => {
    const p = idx >= 0 ? parentOf(idx) : -1
    if (p >= 0) go(nodes[p].id)
  }

  const secs = sectionsOf(actions)
  const nodeSec = secs.find((s) => !s.sel) ?? secs[0]
  const selSec = secs.find((s) => s.sel)
  const viewItems = VIEW_ITEMS(viewMenu)
  const closeWin = () => (root.current?.closest('.w-frame')?.querySelector('button[aria-label="Zamknij"]') as HTMLButtonElement | null)?.click()
  const menuItems = (m: string): MenuItem[] => {
    if (m === 'Plik') return [{ label: 'Opcje...', onClick: () => {} }, { sep: true }, { label: 'Zakończ', onClick: closeWin }]
    if (m === 'Akcja') {
      const own = menuOf((selSec ?? nodeSec)?.items ?? [])
      return [
        ...own,
        ...(own.length ? [{ sep: true }] : []),
        { label: 'Nowe okno z tego miejsca', onClick: () => {} },
        { sep: true },
        ...(onDelete ? [{ label: 'Usuń', onClick: onDelete }] : []),
        { label: 'Odśwież', onClick: () => {} },
        { label: 'Eksportuj listę...', onClick: () => {} },
        { sep: true },
        { label: 'Właściwości', disabled: !onProps, onClick: onProps },
        { sep: true },
        { label: 'Pomoc', onClick: () => {} },
      ]
    }
    if (m === 'Widok') return [{ label: `${showTree ? '✓ ' : ''}Drzewo konsoli`, onClick: () => setShowTree(!showTree) }, { label: `${showAct ? '✓ ' : ''}Okienko akcji`, onClick: () => setShowAct(!showAct) }, { sep: true }, ...viewItems]
    if (m === 'Okno') return [{ label: 'Nowe okno', onClick: () => {} }, { label: 'Kaskadowo', onClick: () => {} }, { label: 'Sąsiadująco poziomo', onClick: () => {} }, { label: 'Rozmieść ikony', onClick: () => {} }, { sep: true }, { label: `1 ${title}`, icon: '✓', onClick: () => {} }]
    return [{ label: 'Tematy Pomocy', onClick: () => {} }, { sep: true }, { label: `Informacje o: ${title}`, onClick: () => {} }]
  }
  const openMenu = (m: string, el: HTMLElement) => {
    const r = el.getBoundingClientRect()
    api.menuAt(r.left, r.bottom, menuItems(m))
  }

  const h = hist.current
  const tb = (key: string, icon: ReactNode, t: string, onClick?: () => void, disabled?: boolean) => (
    <button key={key} className="mmc-tbtn" title={t} aria-label={t} disabled={disabled || !onClick} onClick={onClick}>
      {icon}
    </button>
  )

  if (api.compact)
    return (
      <div ref={root} className="mmc compact">
        {tree && (
          <div className="mmc-chips" role="tablist" aria-label={title}>
            {nodes
              .filter((n) => n.depth > 0 || nodes.length === 1)
              .map((n) => (
                <button key={n.id} role="tab" aria-selected={cur === n.id} className={cur === n.id ? 'on' : ''} onClick={() => onNode(n.id)}>
                  {n.label}
                </button>
              ))}
          </div>
        )}
        <div className="mmc-body">
          <div className="mmc-center">{children}</div>
        </div>
        <div className="mmc-actbar">{actions}</div>
      </div>
    )

  return (
    <div ref={root} className="mmc mmc2">
      <div className="mmc-menu" role="menubar">
        {(windowMenu ? ['Plik', 'Akcja', 'Widok', 'Okno', 'Pomoc'] : ['Plik', 'Akcja', 'Widok', 'Pomoc']).map((m) => (
          <button key={m} role="menuitem" className="mmc-menu-btn" onClick={(e) => openMenu(m, e.currentTarget)}>
            {m}
          </button>
        ))}
      </div>
      <div className="mmc-tool" role="toolbar" aria-label="Pasek narzędzi">
        {tb('back', <MiBack off={!h.back.length} />, 'Wstecz', back, !h.back.length)}
        {tb('fwd', <MiFwd off={!h.fwd.length} />, 'Dalej', fwd, !h.fwd.length)}
        {tree && <span className="mmc-tsep" />}
        {tree && tb('up', <MiUp off={idx <= 0 || parentOf(idx) < 0} />, 'W górę o jeden poziom', up, idx <= 0 || parentOf(idx) < 0)}
        {tree && tb('tree', <MiTreeToggle />, 'Pokaż/ukryj drzewo konsoli', () => setShowTree(!showTree))}
        <span className="mmc-tsep" />
        {onDelete && tb('del', <span className="mi-del">✕</span>, 'Usuń', onDelete)}
        {tb('props', <MiProps off={!onProps} />, 'Właściwości', onProps, !onProps)}
        {tb('refresh', <MiRefresh />, 'Odśwież', () => bump((x) => x + 1))}
        {tb('export', <MiExport />, 'Eksportuj listę', () => {})}
        <span className="mmc-tsep" />
        {tb('help', <MiHelp />, 'Pomoc', () => {})}
        {tb('act', <MiActToggle />, 'Pokaż/ukryj okienko akcji', () => setShowAct(!showAct))}
        {tools?.length ? <span className="mmc-tsep" /> : null}
        {tools?.map((t, i) => (t.sep ? <span key={`s${i}`} className="mmc-tsep" /> : tb(`t${i}`, t.icon, t.title ?? '', t.onClick, t.disabled)))}
      </div>
      <div className={`mmc-body ${tree && showTree ? 'has-tree' : ''} ${showAct ? 'has-act' : ''}`}>
        {tree && showTree && (
          <div
            ref={treeRef}
            className="mmc-tree"
            style={treeW ? { width: treeW } : undefined}
            role="tree"
            aria-label={title}
            onKeyDown={(e: RKeyboardEvent) => {
              const vi = visible.findIndex((v) => v.n.id === cur)
              if (e.key === 'ArrowDown' && vi < visible.length - 1) go(visible[vi + 1].n.id)
              else if (e.key === 'ArrowUp' && vi > 0) go(visible[vi - 1].n.id)
              else if (e.key === 'ArrowRight' && idx >= 0 && hasKids(idx)) closed.has(cur) ? toggle(cur, idx) : realKids(idx) && go(nodes[idx + 1].id)
              else if (e.key === 'ArrowLeft' && idx >= 0) realKids(idx) && !closed.has(cur) ? toggle(cur, idx) : up()
              else return
              e.preventDefault()
            }}
          >
            {visible.map(({ n, i }) => (
              <TreeRow key={n.id} n={n} on={cur === n.id} open={!closed.has(n.id)} kids={hasKids(i)} onSel={() => go(n.id)} onToggle={() => toggle(n.id, i)} menu={nodeMenu?.(n.id)} />
            ))}
          </div>
        )}
        {tree && showTree && (
          <div
            className="mmc-split"
            aria-hidden="true"
            onPointerDown={(e) => {
              const el = treeRef.current
              if (!el) return
              e.currentTarget.setPointerCapture(e.pointerId)
              const x0 = e.clientX
              const w0 = el.getBoundingClientRect().width
              const mv = (ev: PointerEvent) => setTreeW(Math.max(90, Math.min(600, w0 + ev.clientX - x0)))
              const up = () => {
                window.removeEventListener('pointermove', mv)
                window.removeEventListener('pointerup', up)
              }
              window.addEventListener('pointermove', mv)
              window.addEventListener('pointerup', up)
            }}
          />
        )}
        <div className="mmc-center">{children}</div>
        {showAct && (
          <div className="mmc-actions" aria-label="Akcje">
            <div className="mmc-act-h">Akcje</div>
            {secs.map((s, i) => {
              const key = `${i}:${s.head ?? ''}`
              const isFolded = folded.has(key)
              const own = s.items
              const names = new Set(menuOf(own).map((m) => m.label))
              const tail: [string, ReactNode, (() => void) | null][] =
                i === 0
                  ? [
                      ['Widok', null, null],
                      ['Odśwież', <MiRefresh key="r" />, () => {}],
                      ['Eksportuj listę...', <MiExport key="e" />, () => {}],
                      ['Pomoc', <MiHelp key="h" />, () => {}],
                    ]
                  : [['Pomoc', <MiHelp key="h" />, () => {}]]
              return (
                <div key={key} className="mmc-asec">
                  {s.head !== null && (
                    <button className={`mmc-asec-h ${s.sel ? 'sel' : ''}`} aria-expanded={!isFolded} onClick={() => setFolded((f) => (f.has(key) ? new Set([...f].filter((x) => x !== key)) : new Set([...f, key])))}>
                      <span>{s.head}</span>
                      <MiTri dir={isFolded ? 'down' : 'up'} />
                    </button>
                  )}
                  {!isFolded && (
                    <div className="mmc-asec-b">
                      {own}
                      {own.length === 0 ? (
                        <button className="mmc-act more" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); api.menuAt(r.right - 40, r.top, [...viewItems, { sep: true }, { label: 'Odśwież', onClick: () => {} }, { label: 'Pomoc', onClick: () => {} }]) }}>
                          <span className="mmc-act-ic" />
                          Więcej akcji
                          <MiTri dir="right" />
                        </button>
                      ) : (
                        tail
                          .filter(([l]) => !names.has(l))
                          .map(([l, ic, f]) =>
                            f ? (
                              <Act key={l} icon={ic} onClick={f}>
                                {l}
                              </Act>
                            ) : (
                              <button key={l} className="mmc-act more" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); api.menuAt(r.right - 40, r.top, viewItems) }}>
                                <span className="mmc-act-ic" />
                                {l}
                                <MiTri dir="right" />
                              </button>
                            ),
                          )
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
      <div className="mmc-status" role="status">
        <span>{status}</span>
        <span />
        <span />
      </div>
    </div>
  )
}

function TreeRow({ n, on, open, kids, onSel, onToggle, menu }: { n: Node; on: boolean; open: boolean; kids: boolean; onSel: () => void; onToggle: () => void; menu?: MenuItem[] }) {
  const api = usePc()
  const lp = useLongPress((x, y) => {
    onSel()
    if (menu?.length) api.menuAt(x, y, menu)
  })
  return (
    <button
      role="treeitem"
      aria-selected={on}
      aria-expanded={kids ? open : undefined}
      className={`mt-row ${on ? 'on' : ''}`}
      style={{ paddingLeft: 2 + n.depth * 19 }}
      onClick={onSel}
      onDoubleClick={() => kids && onToggle()}
      {...(menu?.length ? lp : {})}
    >
      <span
        className="mt-exp"
        onClick={(e) => {
          e.stopPropagation()
          if (kids) onToggle()
        }}
      >
        {kids && <MiExpander open={open} />}
      </span>
      {n.icon}
      <span className="mt-lbl">{n.label}</span>
    </button>
  )
}

/** one link of the „Akcje” pane */
export const Act = ({ children, onClick, disabled, icon }: { children: ReactNode; onClick?: () => void; disabled?: boolean; icon?: ReactNode }) => (
  <button className="mmc-act" onClick={onClick} disabled={disabled}>
    <span className="mmc-act-ic">{icon}</span>
    <span className="mmc-act-t">{children}</span>
  </button>
)

// ---------------------------------------------------------------- list view (Szczegóły)
export interface LvRowData {
  key: string
  icon: ReactNode
  cells: string[]
  off?: boolean
  menu: MenuItem[]
}

export function ListView({
  cols,
  rows,
  sel,
  onSel,
  onOpen,
  onBlankMenu,
  widths,
  sortable = true,
  empty = 'Brak elementów do wyświetlenia w tym widoku.',
}: {
  cols: string[]
  rows: LvRowData[]
  sel: string | null
  onSel: (k: string) => void
  onOpen: (k: string) => void
  onBlankMenu: MenuItem[]
  /** column widths in px (the last one may be omitted) */
  widths?: number[]
  sortable?: boolean
  empty?: string
}) {
  const api = usePc()
  const blank = useLongPress((x, y) => onBlankMenu.length && api.menuAt(x, y, onBlankMenu))
  const [sort, setSort] = useState<{ c: number; dir: 1 | -1 } | null>(null)
  const shown = sort ? [...rows].sort((a, b) => sort.dir * (a.cells[sort.c] ?? '').localeCompare(b.cells[sort.c] ?? '', 'pl', { numeric: true })) : rows
  const keyNav = (e: RKeyboardEvent) => {
    const i = shown.findIndex((r) => r.key === sel)
    if (e.key === 'ArrowDown' && i < shown.length - 1) onSel(shown[i + 1].key)
    else if (e.key === 'ArrowUp' && i > 0) onSel(shown[i - 1].key)
    else if (e.key === 'Enter' && sel) onOpen(sel)
    else return
    e.preventDefault()
  }
  return (
    <div className="lv" tabIndex={-1} onKeyDown={keyNav} {...blank}>
      <table className={`fw-table ${widths ? 'fixed' : ''}`} style={widths ? { width: cols.reduce((a, _, i) => a + (widths[i] ?? 160), 0) } : undefined}>
        {widths && (
          <colgroup>
            {cols.map((c, i) => (
              <col key={c} style={{ width: widths[i] ?? 160 }} />
            ))}
          </colgroup>
        )}
        <thead>
          <tr>
            {cols.map((c, i) => (
              <th
                key={c}
                className={sort?.c === i ? 'sorted' : ''}
                onClick={() => sortable && setSort(sort?.c === i ? { c: i, dir: sort.dir === 1 ? -1 : 1 } : { c: i, dir: 1 })}
                aria-sort={sort?.c === i ? (sort.dir === 1 ? 'ascending' : 'descending') : undefined}
              >
                {sort?.c === i && <span className="lv-arrow">{sort.dir === 1 ? '˄' : '˅'}</span>}
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {shown.map((r) => (
            <LvRow key={r.key} r={r} sel={sel === r.key} onSel={() => onSel(r.key)} onOpen={() => onOpen(r.key)} />
          ))}
        </tbody>
      </table>
      {rows.length === 0 && empty && <p className="lv-empty">{empty}</p>}
    </div>
  )
}

function LvRow({ r, sel, onSel, onOpen }: { r: LvRowData; sel: boolean; onSel: () => void; onOpen: () => void }) {
  const api = usePc()
  const lp = useLongPress((x, y) => {
    onSel()
    if (r.menu.length) api.menuAt(x, y, r.menu)
  })
  const [tap, setTap] = useState(0)
  return (
    <tr
      className={`${sel ? 'sel' : ''} ${r.off ? 'off' : ''}`}
      data-row={r.key}
      onClick={() => {
        onSel()
        const now = Date.now()
        if (api.compact && now - tap < 450) onOpen()
        setTap(now)
      }}
      onDoubleClick={() => !api.compact && onOpen()}
      {...lp}
    >
      {r.cells.map((c, i) => (
        <td key={i} title={c.length > 30 ? c : undefined}>
          {i === 0 ? (
            <span className="fw-name">
              {r.icon}
              {r.off && <span className="lv-down">↓</span>}
              <span className="lv-t">{c}</span>
            </span>
          ) : (
            c
          )}
        </td>
      ))}
    </tr>
  )
}
