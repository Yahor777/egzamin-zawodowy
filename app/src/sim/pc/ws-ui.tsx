// Classic Win32 dialog shells of the Windows Server consoles (DHCP, DNS, FSRM, druk, RRAS):
// property dialog with "?" and "X" in the title bar, Wizard 97 pages (welcome/finish with a banner, interior pages with a white header),
// and the MMC "information" result pane (the big blue (i) with a title and text, shown by empty nodes).
import { useEffect, useRef, type ReactNode } from 'react'
import { WsInfo, WsPrinter } from './icons-ws'
import { usePc, type MenuItem } from './ui'
import './ws-consoles.css'

/** Enter = default button, Esc = Cancel (like a real dialog) */
function useDlgKeys(onEnter?: () => void, onEsc?: () => void) {
  const ref = useRef<HTMLDivElement>(null)
  const cb = useRef({ onEnter, onEsc })
  cb.current = { onEnter, onEsc }
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const h = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && cb.current.onEsc) {
        e.stopPropagation()
        cb.current.onEsc()
      } else if (e.key === 'Enter' && cb.current.onEnter) {
        const t = e.target as HTMLElement
        if (t.tagName === 'TEXTAREA' || t.tagName === 'BUTTON' || t.tagName === 'SELECT') return
        e.preventDefault()
        cb.current.onEnter()
      }
    }
    el.addEventListener('keydown', h)
    if (!el.contains(document.activeElement)) el.focus({ preventScroll: true })
    return () => el.removeEventListener('keydown', h)
  }, [])
  return ref
}

const TitleBtns = ({ help, onClose }: { help?: boolean; onClose?: () => void }) => (
  <span className="wsd-tb">
    {help && (
      <button className="wsd-tbb" tabIndex={-1} aria-label="Pomoc">
        ?
      </button>
    )}
    <button className="wsd-tbb x" tabIndex={-1} aria-label="Zamknij" onClick={onClose} disabled={!onClose}>
      <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
        <path d="M0.5 0.5l9 9M9.5 0.5l-9 9" stroke="currentColor" strokeWidth="1" />
      </svg>
    </button>
  </span>
)

/** a classic dialog: grey body, buttons at the bottom right */
export function WsDlg({
  title,
  children,
  buttons,
  width = 420,
  onEnter,
  onClose,
  help = true,
  className = '',
}: {
  title: string
  children: ReactNode
  buttons?: ReactNode
  width?: number
  onEnter?: () => void
  onClose?: () => void
  help?: boolean
  className?: string
}) {
  const ref = useDlgKeys(onEnter, onClose)
  return (
    <div className="w-modal-veil wsd-veil">
      <div ref={ref} className={`wsd ${className}`} tabIndex={-1} role="dialog" aria-label={title} style={{ width: `min(${width}px, 100%)` }}>
        <div className="wsd-title">
          <span className="wsd-cap">{title}</span>
          <TitleBtns help={help} onClose={onClose} />
        </div>
        <div className="wsd-body">{children}</div>
        {buttons && <div className="wsd-btns">{buttons}</div>}
      </div>
    </div>
  )
}

/** drop-in for SvModal in the consoles of this area: the same props, rendered as a classic dialog */
export const SvDlg = ({ title, children, buttons, wide, onClose, width }: { title: string; children: ReactNode; buttons: ReactNode; wide?: boolean; onClose?: () => void; width?: number }) => (
  <WsDlg title={title} width={width ?? (wide ? 470 : 400)} buttons={buttons} onClose={onClose}>
    {children}
  </WsDlg>
)

/** label | control rows of a classic dialog */
export const WsRow = ({ label, children, htmlFor, w }: { label: ReactNode; children: ReactNode; htmlFor?: string; w?: number }) => (
  <div className="wsd-row" style={w ? { gridTemplateColumns: `${w}px minmax(0,1fr)` } : undefined}>
    <label htmlFor={htmlFor}>{label}</label>
    <div className="wsd-ctl">{children}</div>
  </div>
)

export type WizArt = 'dhcp' | 'dns' | 'rras' | 'print'

/** the art of the welcome/finish banner and of the header icon (drawn, not copied) */
function Art({ kind, big }: { kind: WizArt; big?: boolean }) {
  if (kind === 'dhcp')
    return big ? (
      <svg viewBox="0 0 164 340" preserveAspectRatio="xMidYMin slice" aria-hidden="true" className="wsw-art">
        <rect width="164" height="340" fill="#0a1a6e" />
        <path d="M0 40L60 70V340H0z" fill="#0c2288" />
        <path d="M60 70l104-30v300H60z" fill="#10299c" />
        <path d="M60 70V340M0 40l60 30 104-30" stroke="#2a46c0" strokeWidth="2" fill="none" />
        {[120, 170, 220, 270].map((y) => (
          <path key={y} d={`M0 ${y - 30}L60 ${y}l104-30`} stroke="#1a36b0" strokeWidth="1" fill="none" />
        ))}
        <rect x="120" y="255" width="18" height="14" fill="#2a46c0" />
        <rect x="86" y="16" width="62" height="62" fill="#fff" />
        <rect x="90" y="20" width="54" height="54" fill="#1630b8" />
        <FolderStack x={95} y={26} />
      </svg>
    ) : (
      <svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true">
        <rect width="48" height="48" fill="#1630b8" />
        <FolderStack x={2} y={4} s={0.8} />
      </svg>
    )
  if (kind === 'print') return big ? null : <WsPrinter size={44} />
  if (kind === 'dns')
    return big ? (
      <svg viewBox="0 0 164 340" preserveAspectRatio="xMidYMin slice" aria-hidden="true" className="wsw-art">
        <defs>
          <linearGradient id="wsw-dns-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#d9d9d9" />
            <stop offset="1" stopColor="#f6f6f6" />
          </linearGradient>
        </defs>
        <rect width="164" height="340" fill="url(#wsw-dns-bg)" />
        <Tower x={70} y={70} s={2.3} />
      </svg>
    ) : (
      <svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true">
        <Tower x={14} y={2} s={1.4} />
      </svg>
    )
  return big ? (
    <svg viewBox="0 0 164 340" preserveAspectRatio="xMidYMin slice" aria-hidden="true" className="wsw-art">
      <defs>
        <linearGradient id="wsw-rr-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0b6b7c" />
          <stop offset="0.55" stopColor="#1b8a96" />
          <stop offset="1" stopColor="#0d5c6c" />
        </linearGradient>
      </defs>
      <rect width="164" height="340" fill="url(#wsw-rr-bg)" />
      <path d="M-20 260C40 200 120 230 190 150" stroke="#3fb0b8" strokeWidth="18" fill="none" opacity="0.35" />
      <path d="M-20 320C60 260 120 300 190 230" stroke="#5cc4c8" strokeWidth="10" fill="none" opacity="0.3" />
    </svg>
  ) : null
}
const FolderStack = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="#fff" stroke="#000" strokeWidth="1.5" strokeLinejoin="round">
    {[0, 6, 12].map((d) => (
      <g key={d} transform={`translate(${12 - d} ${d * 0.6})`}>
        <path d="M2 8l6-6h10l2 3h10v28l-28 6z" />
        <path d="M6 12l20-4M6 17l20-4M6 22l14-3" fill="none" strokeWidth="1" />
      </g>
    ))}
  </g>
)
const Tower = ({ x, y, s }: { x: number; y: number; s: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M2 4l10-3 10 3v32l-10 3-10-3z" fill="#b8bcc0" />
    <path d="M12 1l10 3v32l-10 3z" fill="#8c9196" />
    <path d="M2 4l10 3 10-3" fill="none" stroke="#e6e8ea" strokeWidth="0.8" />
    <path d="M12 7v32" stroke="#6d7277" strokeWidth="0.6" />
    {[10, 13, 16].map((yy) => (
      <path key={yy} d={`M4 ${yy}l6 1.6`} stroke="#4b4f54" strokeWidth="1.2" />
    ))}
    <circle cx="7" cy="30" r="1" fill="#3fa34d" />
  </g>
)

/**
 * A Wizard 97 page. `outer` = welcome / finish page (banner on the left, big heading);
 * otherwise an interior page with a white header (heading + subtitle + icon).
 */
export function WsWizard({
  title,
  art,
  outer,
  heading,
  sub,
  children,
  onBack,
  onNext,
  onFinish,
  onCancel,
  nextDisabled,
  busy,
  width = 520,
}: {
  title: string
  art: WizArt
  outer?: boolean
  heading: string
  sub?: string
  children: ReactNode
  onBack?: () => void
  onNext?: () => void
  onFinish?: () => void
  onCancel: () => void
  nextDisabled?: boolean
  busy?: boolean
  width?: number
}) {
  const ref = useDlgKeys(() => (onFinish ? onFinish() : !nextDisabled && onNext?.()), onCancel)
  return (
    <div className="w-modal-veil wsd-veil">
      <div ref={ref} className={`wsd wsw ${outer ? 'outer' : ''}`} tabIndex={-1} role="dialog" aria-label={title} style={{ width: `min(${width}px, 100%)` }}>
        <div className="wsd-title">
          <span className="wsd-cap">{title}</span>
          <TitleBtns onClose={busy ? undefined : onCancel} />
        </div>
        {outer ? (
          <div className="wsw-outer">
            <div className="wsw-banner">
              <Art kind={art} big />
            </div>
            <div className="wsw-ocontent">
              <h2>{heading}</h2>
              {children}
            </div>
          </div>
        ) : (
          <>
            <div className="wsw-head">
              <div>
                <b>{heading}</b>
                {sub && <p>{sub}</p>}
              </div>
              <span className="wsw-hicon">
                <Art kind={art} />
              </span>
            </div>
            <div className="wsw-body">{children}</div>
          </>
        )}
        <div className="wsw-foot">
          <button className="w-btn" disabled={!onBack || busy} onClick={onBack}>
            &lt; Wstecz
          </button>
          {onFinish ? (
            <button className="w-btn primary" disabled={busy} onClick={onFinish}>
              Zakończ
            </button>
          ) : (
            <button className="w-btn primary" disabled={!onNext || nextDisabled || busy} onClick={onNext}>
              Dalej &gt;
            </button>
          )}
          <button className="w-btn wsw-cancel" disabled={busy} onClick={onCancel}>
            Anuluj
          </button>
        </div>
      </div>
    </div>
  )
}

/** a disabled cascading item of a real MMC context menu (Wszystkie zadania ›, Widok ›) */
export const subMenuItem = (label: string): MenuItem => ({ label: `${label}  ›`, disabled: true })
/** the tail every MMC context menu ends with */
export const MMC_TAIL: MenuItem[] = [{ sep: true }, { label: 'Pomoc', onClick: () => {} }]

/** the Akcje pane of a real console: a header per object and "Więcej akcji ›" that opens the same menu as the right click */
export function WsMoreActions({ title, items, sel }: { title: string; items: MenuItem[]; sel?: boolean }) {
  const api = usePc()
  return (
    <>
      <div className={`mmc-act-g ${sel ? 'sel' : ''}`}>{title}</div>
      <button
        className="mmc-act ws-more"
        disabled={!items.length}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          api.menuAt(r.left, r.bottom, items)
        }}
      >
        Więcej akcji <span aria-hidden="true">›</span>
      </button>
    </>
  )
}

/** the Akcje pane of consoles that list the actions themselves (FSRM): header + every menu item */
export function WsActionList({ title, items, sel }: { title: string; items: MenuItem[]; sel?: boolean }) {
  return (
    <>
      <div className={`mmc-act-g ${sel ? 'sel' : ''}`}>{title}</div>
      {items
        .filter((m) => !m.sep && m.label && !(m.disabled && !m.label.endsWith('›')))
        .map((m) => (
          <button key={m.label} className="mmc-act" disabled={m.disabled && !m.label!.endsWith('›')} onClick={m.onClick}>
            {m.label}
          </button>
        ))}
    </>
  )
}

/** the information result pane of an empty MMC node (big blue (i), bold title, text) */
export function WsInfoPane({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="wsi-pane">
      <WsInfo size={32} />
      <div>
        <b>{title}</b>
        {children}
      </div>
    </div>
  )
}

/** a list box with buttons on the right (Dodaj / Usuń / W górę / W dół) */
export function WsListBox({ items, sel, onSel, height = 90, label }: { items: string[]; sel: string | null; onSel: (i: string) => void; height?: number; label?: string }) {
  return (
    <div className="wsd-lb" style={{ height }} role="listbox" aria-label={label} tabIndex={0}>
      {items.map((i) => (
        <div key={i} role="option" aria-selected={sel === i} className={sel === i ? 'on' : ''} onClick={() => onSel(i)}>
          {i}
        </div>
      ))}
    </div>
  )
}

/** a spin box (numeric up/down) like the lease duration fields */
export function WsSpin({ id, value, onChange, min = 0, max, label, disabled, w = 44 }: { id?: string; value: number; onChange: (v: number) => void; min?: number; max: number; label: string; disabled?: boolean; w?: number }) {
  const clamp = (n: number) => Math.max(min, Math.min(max, n))
  return (
    <span className={`wsd-spin ${disabled ? 'dis' : ''}`} style={{ width: w + 16 }}>
      <input id={id} aria-label={label} className="w-input" inputMode="numeric" disabled={disabled} value={value} onChange={(e) => onChange(clamp(Number(e.target.value.replace(/\D/g, '')) || 0))} />
      <span className="wsd-spin-b">
        <button tabIndex={-1} disabled={disabled} aria-label={`${label}: więcej`} onClick={() => onChange(clamp(value + 1))}>
          <svg width="7" height="4" viewBox="0 0 7 4" aria-hidden="true">
            <path d="M0 4l3.5-4L7 4z" fill="currentColor" />
          </svg>
        </button>
        <button tabIndex={-1} disabled={disabled} aria-label={`${label}: mniej`} onClick={() => onChange(clamp(value - 1))}>
          <svg width="7" height="4" viewBox="0 0 7 4" aria-hidden="true">
            <path d="M0 0l3.5 4L7 0z" fill="currentColor" />
          </svg>
        </button>
      </span>
    </span>
  )
}
