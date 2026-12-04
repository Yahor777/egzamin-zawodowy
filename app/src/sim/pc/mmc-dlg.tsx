// Classic Win32 dialogs of the MMC snap-ins: title bar with ? and ✕, grey body, buttons bottom-right,
// multi-row property-sheet tabs, Enter = default button, Esc = Anuluj.
import { useEffect, useRef, type ReactNode } from 'react'
import './mmc-dlg.css'

export function Dlg({
  title,
  children,
  buttons,
  width = 420,
  onEnter,
  onEsc,
  help = true,
  className = '',
  white,
}: {
  title: string
  children: ReactNode
  buttons: ReactNode
  width?: number
  /** Enter outside a multi-line field */
  onEnter?: () => void
  /** Esc and the ✕ button */
  onEsc?: () => void
  help?: boolean
  className?: string
  /** white body (wizard pages like „Nowy obiekt”) */
  white?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    // focus the first field like Windows does when a dialog opens
    const el = ref.current?.querySelector<HTMLElement>('[autofocus], input:not([type=radio]):not([type=checkbox]):not([disabled]):not([readonly])')
    el?.focus({ preventScroll: true })
  }, [])
  return (
    <div className="w-modal-veil mm-veil">
      <div
        ref={ref}
        className={`w-msg sv-modal mm-dlg ${white ? 'white' : ''} ${className}`}
        style={{ width: `min(${width}px, 100%)` }}
        role="dialog"
        aria-label={title}
        onKeyDown={(e) => {
          const t = e.target as HTMLElement
          if (e.key === 'Escape' && onEsc) {
            e.stopPropagation()
            onEsc()
          } else if (e.key === 'Enter' && onEnter && t.tagName !== 'TEXTAREA' && t.tagName !== 'BUTTON') {
            e.preventDefault()
            onEnter()
          }
        }}
      >
        <div className="mm-dlg-t">
          <span>{title}</span>
          {help && (
            <span className="mm-dlg-cap" aria-hidden="true">
              ?
            </span>
          )}
          <button className="mm-dlg-x" aria-label="Zamknij" onClick={onEsc}>
            <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
              <path d="M0 0l10 10M10 0L0 10" stroke="currentColor" strokeWidth="1" />
            </svg>
          </button>
        </div>
        <div className="mm-dlg-b sv-modal-body">{children}</div>
        <div className="mm-dlg-f">{buttons}</div>
      </div>
    </div>
  )
}

/** property sheet tabs; with several rows the row holding the selected tab moves next to the page (Win32 behaviour) */
export function SheetTabs({ rows, cur, onChange }: { rows: string[][]; cur: string; onChange: (t: string) => void }) {
  const selRow = rows.findIndex((r) => r.includes(cur))
  const order = selRow < 0 ? rows : [...rows.filter((_, i) => i !== selRow), rows[selRow]]
  return (
    <div className="mm-tabs2" role="tablist">
      {order.map((r, i) => (
        <div key={i} className="mm-tabrow" style={{ marginLeft: rows.length > 1 ? (order.length - 1 - i) * 0 : 0 }}>
          {r.map((t) => (
            <button key={t} role="tab" aria-selected={cur === t} className={cur === t ? 'on' : ''} onClick={() => onChange(t)}>
              {t}
            </button>
          ))}
        </div>
      ))}
    </div>
  )
}

export const DBtn = ({ children, onClick, disabled, def }: { children: ReactNode; onClick?: () => void; disabled?: boolean; def?: boolean }) => (
  <button className={`mm-btn ${def ? 'def' : ''}`} onClick={onClick} disabled={disabled}>
    {children}
  </button>
)

/** label + field on one grid row */
export const Row = ({ label, children, id }: { label: string; children: ReactNode; id?: string }) => (
  <div className="mm-row">
    <label htmlFor={id}>{label}</label>
    <div className="mm-row-f">{children}</div>
  </div>
)

export const Hr = () => <div className="mm-hr" />

export const Box = ({ title, children, className = '' }: { title: string; children: ReactNode; className?: string }) => (
  <fieldset className={`mm-box ${className}`}>
    <legend>{title}</legend>
    {children}
  </fieldset>
)
