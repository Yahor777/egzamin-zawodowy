// Windows Server 2022 File Explorer chrome (Windows 10): ribbon tabs Plik / Narzędzia główne / Udostępnianie / Widok,
// address bar with breadcrumbs, search box, navigation pane (Szybki dostęp, Ten komputer, Sieć) and status bar.
// The folder contents are rendered by the caller (FsBrowser / Explorer); only the server mode uses this.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { IcArrow10, IcDesk16, IcDocs16, IcDown16, IcDrive10, IcHelpRound, IcNet16, IcPics16, IcPin, IcQuickStar, IcRefresh10, IcThisPc16, IcViewDetails, IcViewTiles } from './icons-ex10'
import { usePc, type MenuItem } from './ui'
import './ex10.css'

export interface RibbonBtn {
  label: string
  icon?: ReactNode
  big?: boolean
  check?: boolean
  disabled?: boolean
  onClick?: () => void
}
export type RibbonGroup = { name: string; items: RibbonBtn[] }
export interface Ex10Props {
  /** Win10 breadcrumbs: [label, target] */
  crumbs: [string, string | null][]
  crumbIcon: ReactNode
  /** text shown when the address bar is edited */
  addrText: string
  onGo: (text: string) => void
  onNav: (to: string) => void
  onUp?: () => void
  title: string
  /** key of the selected entry of the navigation pane */
  navSel: string
  drives: { label: string; to: string; sys?: boolean }[]
  home: RibbonGroup[]
  share: RibbonGroup[]
  view: RibbonGroup[]
  status: ReactNode
  children: ReactNode
  /** window history kept by the caller across the Explorer views */
  hist: { back: () => void; fwd: () => void; canBack: boolean; canFwd: boolean; recent: string[] }
}

const QUICK: [string, string, ReactNode][] = [
  ['Pulpit', 'C:\\Users\\Administrator\\Desktop', <IcDesk16 key="d" />],
  ['Pobrane', 'C:\\Users\\Administrator\\Downloads', <IcDown16 key="p" />],
  ['Dokumenty', 'C:\\Users\\Administrator\\Documents', <IcDocs16 key="o" />],
  ['Obrazy', 'C:\\Users\\Administrator\\Pictures', <IcPics16 key="i" />],
]

/** per-window back/forward history of the Explorer (survives switching between "Ten komputer" and folders) */
const HIST = new Map<number, { back: string[]; fwd: string[]; cur: string; skip?: boolean }>()
export function useExHistory(wid: number | undefined, arg: string, setArg: (a: string) => void) {
  const key = wid ?? -1
  const h = HIST.get(key) ?? { back: [], fwd: [], cur: arg }
  if (!HIST.has(key)) HIST.set(key, h)
  if (h.cur !== arg) {
    if (!h.skip) {
      h.back.push(h.cur)
      h.fwd = []
    }
    h.skip = false
    h.cur = arg
  }
  return {
    canBack: h.back.length > 0,
    canFwd: h.fwd.length > 0,
    recent: [...h.back].reverse().slice(0, 8),
    back: () => {
      const p = h.back.pop()
      if (p === undefined) return
      h.fwd.unshift(h.cur)
      h.skip = true
      setArg(p)
    },
    fwd: () => {
      const p = h.fwd.shift()
      if (p === undefined) return
      h.back.push(h.cur)
      h.skip = true
      setArg(p)
    },
  }
}

export function Ex10(p: Ex10Props) {
  const api = usePc()
  const [tab, setTab] = useState<'file' | 'home' | 'share' | 'view' | null>(null)
  const [pinned, setPinned] = useState(false)
  const [edit, setEdit] = useState(false)
  const [txt, setTxt] = useState(p.addrText)
  const inRef = useRef<HTMLInputElement>(null)
  useEffect(() => setTxt(p.addrText), [p.addrText])
  useEffect(() => {
    if (edit) inRef.current?.select()
  }, [edit])
  const groups = tab === 'home' ? p.home : tab === 'share' ? p.share : tab === 'view' ? p.view : []
  const shown = tab && tab !== 'file' ? tab : pinned ? 'home' : null
  const shownGroups = shown === 'home' ? p.home : shown === 'share' ? p.share : shown === 'view' ? p.view : groups
  const fileMenu: MenuItem[] = [
    { label: 'Otwórz nowe okno', onClick: () => api.open('explorer', 'thispc') },
    { label: 'Otwórz program Windows PowerShell', onClick: () => api.open('cmd', 'ps') },
    { sep: true },
    { label: 'Opcje', onClick: () => api.open('folderopts') },
    { label: 'Pomoc', disabled: true },
    { label: 'Zamknij', onClick: () => api.closeApp('explorer') },
  ]
  return (
    <div className={`ex10 ${api.compact ? 'compact' : ''}`}>
      <div className="ex10-tabs" role="tablist">
        <button
          className={`ex10-file ${tab === 'file' ? 'on' : ''}`}
          role="tab"
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect()
            api.menuAt(r.left, r.bottom, fileMenu)
          }}
        >
          Plik
        </button>
        {(
          [
            ['home', 'Narzędzia główne'],
            ['share', 'Udostępnianie'],
            ['view', 'Widok'],
          ] as const
        ).map(([k, l]) => (
          <button key={k} role="tab" aria-selected={shown === k} className={shown === k ? 'on' : ''} onClick={() => setTab(tab === k ? null : k)}>
            {l}
          </button>
        ))}
        <span className="ex10-grow" />
        <button className="ex10-ic" aria-label={pinned ? 'Minimalizuj Wstążkę' : 'Rozwiń Wstążkę'} title={pinned ? 'Minimalizuj Wstążkę (Ctrl+F1)' : 'Rozwiń Wstążkę (Ctrl+F1)'} onClick={() => (setPinned(!pinned), setTab(null))}>
          <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
            <path d={pinned ? 'M1 7l4-4 4 4' : 'M1 3l4 4 4-4'} fill="none" stroke="currentColor" />
          </svg>
        </button>
        <button className="ex10-ic" aria-label="Pomoc" title="Pomoc">
          <IcHelpRound />
        </button>
      </div>
      {shown && (
        <>
          {tab && !pinned && <div className="ex10-veil" onPointerDown={() => setTab(null)} />}
          <div className={`ex10-ribbon ${tab && !pinned ? 'float' : ''}`} role="toolbar" aria-label="Wstążka">
            {shownGroups.map((g) => (
              <div key={g.name} className="ex10-grp">
                <div className="ex10-grp-in">
                  {g.items.map((b) => (
                    <button
                      key={b.label}
                      className={`ex10-rb ${b.big ? 'big' : ''} ${b.check !== undefined ? 'chk' : ''}`}
                      disabled={b.disabled}
                      onClick={() => {
                        b.onClick?.()
                        if (!pinned) setTab(null)
                      }}
                    >
                      {b.check !== undefined ? <span className={`ex10-cb ${b.check ? 'on' : ''}`} /> : <span className="ex10-rb-ic">{b.icon}</span>}
                      <span>{b.label}</span>
                    </button>
                  ))}
                </div>
                <div className="ex10-grp-n">{g.name}</div>
              </div>
            ))}
          </div>
        </>
      )}
      <div className="ex10-addr">
        <button className="ex10-nav" aria-label="Wstecz" title="Wstecz" disabled={!p.hist.canBack} onClick={p.hist.back}>
          <IcArrow10 dir="left" />
        </button>
        <button className="ex10-nav" aria-label="Dalej" title="Dalej" disabled={!p.hist.canFwd} onClick={p.hist.fwd}>
          <IcArrow10 dir="right" />
        </button>
        <button className="ex10-nav sm" aria-label="Ostatnie lokalizacje" onClick={(e) => api.menuAt(e.clientX, e.clientY, p.hist.recent.length ? p.hist.recent.map((r) => ({ label: r, onClick: () => p.onNav(r) })) : [{ label: '(brak)', disabled: true }])}>
          <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true">
            <path d="M1 2.5l3 3 3-3" fill="none" stroke="currentColor" />
          </svg>
        </button>
        <button className="ex10-nav" aria-label="W górę" title="W górę" disabled={!p.onUp} onClick={p.onUp}>
          <IcArrow10 dir="up" />
        </button>
        <div className="ex10-box" onClick={(e) => e.target === e.currentTarget && setEdit(true)}>
          {edit ? (
            <input
              ref={inRef}
              id="ex-addr"
              aria-label="Pasek adresu"
              value={txt}
              autoFocus
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              onChange={(e) => setTxt(e.target.value)}
              onBlur={() => setEdit(false)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setEdit(false)
                  p.onGo(txt)
                }
                if (e.key === 'Escape') {
                  setEdit(false)
                  setTxt(p.addrText)
                }
              }}
            />
          ) : (
            <>
              <span className="ex10-crumb-ic">{p.crumbIcon}</span>
              {p.crumbs.map(([l, to]) => (
                <span key={`${l}-${to}`} className="ex10-crumb">
                  <i aria-hidden="true">›</i>
                  <button onClick={() => to && p.onNav(to)}>{l}</button>
                </span>
              ))}
              <span className="ex10-box-fill" onClick={() => setEdit(true)} />
            </>
          )}
          <button className="ex10-box-b" aria-label="Poprzednie lokalizacje" onClick={() => setEdit(true)}>
            <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true">
              <path d="M1 2.5l3 3 3-3" fill="none" stroke="currentColor" />
            </svg>
          </button>
          <button className="ex10-box-b" aria-label={`Odśwież „${p.title}” (F5)`} title={`Odśwież „${p.title}” (F5)`}>
            <IcRefresh10 />
          </button>
        </div>
        <label className="ex10-search">
          <input placeholder={`Przeszukaj: ${p.title}`} aria-label={`Przeszukaj: ${p.title}`} />
          <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="9.5" cy="6.5" r="4.6" fill="none" stroke="currentColor" strokeWidth="1.2" />
            <path d="M6.3 9.7 1.5 14.5" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        </label>
      </div>
      <div className="ex10-body">
        {!api.compact && (
          <nav className="ex10-navpane" aria-label="Okienko nawigacji">
            <button className={p.navSel === 'home' ? 'on' : ''} onClick={() => p.onNav('home')}>
              <IcQuickStar /> Szybki dostęp
            </button>
            {QUICK.map(([l, to, ic]) => (
              <button key={to} className={`sub ${p.navSel === to ? 'on' : ''}`} onClick={() => p.onNav(to)}>
                {ic} <span className="ex10-nl">{l}</span>
                <span className="ex10-pin">
                  <IcPin />
                </span>
              </button>
            ))}
            <span className="ex10-gap" />
            <button className={p.navSel === 'thispc' ? 'on' : ''} onClick={() => p.onNav('thispc')}>
              <IcThisPc16 /> Ten komputer
            </button>
            {p.drives.map((d) => (
              <button key={d.to} className={`sub ${p.navSel === d.to ? 'on' : ''}`} onClick={() => p.onNav(d.to)}>
                <IcDrive10 size={16} sys={d.sys} /> <span className="ex10-nl">{d.label}</span>
              </button>
            ))}
            <span className="ex10-gap" />
            <button className={p.navSel === 'net' ? 'on' : ''} onClick={() => p.onNav('net')}>
              <IcNet16 /> Sieć
            </button>
          </nav>
        )}
        <div className="ex10-main">{p.children}</div>
      </div>
      <div className="ex10-status">
        <span>{p.status}</span>
        <span className="ex10-views" aria-hidden="true">
          <i className="on">
            <IcViewDetails size={14} />
          </i>
          <i>
            <IcViewTiles size={14} />
          </i>
        </span>
      </div>
    </div>
  )
}
