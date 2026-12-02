import type { ReactNode } from 'react'
import type { LabSave } from '../labs/ctx'
import type { DeviceKey } from '../net'
import type { Station } from './station'
import './dock.css'

/** What a dock tile shows: the task sheet, the desk (cables) or one device. */
export type DockArt = 'task' | 'bench' | 'router' | 'switch' | 'linux' | 'winserver' | 'win11' | 'laptop' | 'printer'
export type DockState = 'on' | 'off' | 'boot'

export interface DockItem {
  key: string
  label: string
  art: DockArt
  /** power state (devices only) */
  state?: DockState
  /** one short line under the name: IP, "кабель не подключён", progress… */
  sub?: string
  /** dotted outline: the device has no cable yet */
  unplugged?: boolean
}

/** A row of drawn devices (monitors, router, switch) — tap one to work on it. */
export function DeviceDock({ items, current, onSelect, label, extra }: { items: DockItem[]; current: string; onSelect: (key: string) => void; label: string; extra?: ReactNode }) {
  return (
    <nav className="dock" aria-label={label}>
      <div className="dock-row" role="tablist">
        {items.map((it) => (
          <button
            key={it.key}
            role="tab"
            aria-selected={current === it.key}
            className={`dock-tile${current === it.key ? ' on' : ''}${it.state ? ` st-${it.state}` : ''}${it.unplugged ? ' unplugged' : ''}`}
            onClick={() => onSelect(it.key)}
          >
            <span className="dock-art" aria-hidden="true">
              <DeviceArt art={it.art} state={it.state} />
            </span>
            <span className="dock-name">
              {it.state && <i className={`dock-led ${it.state}`} aria-hidden="true" />}
              {it.label}
            </span>
            {it.sub && <span className="dock-sub">{it.sub}</span>}
          </button>
        ))}
        {extra}
      </div>
    </nav>
  )
}

/** Small hand-drawn device pictures (inline SVG, theme colours). */
export function DeviceArt({ art, state = 'on' }: { art: DockArt; state?: DockState }) {
  const off = state === 'off'
  switch (art) {
    case 'task':
      return (
        <svg viewBox="0 0 64 48" className="art">
          <rect x="18" y="5" width="28" height="38" rx="3" className="a-body" />
          <rect x="25" y="2" width="14" height="7" rx="2" className="a-dark" />
          <path d="M23 17h18M23 23h18M23 29h12M23 35h15" className="a-line" />
        </svg>
      )
    case 'bench':
      return (
        <svg viewBox="0 0 64 48" className="art">
          <rect x="4" y="30" width="56" height="5" rx="2" className="a-body" />
          <path d="M10 35v9M54 35v9" className="a-stroke" />
          <rect x="10" y="20" width="18" height="9" rx="1.5" className="a-dark" />
          <rect x="36" y="23" width="20" height="6" rx="1.5" className="a-dark" />
          <path d="M19 20c0-10 26-12 26 3" className="a-cable" />
        </svg>
      )
    case 'router':
      return (
        <svg viewBox="0 0 64 48" className="art">
          <path d="M18 24l-4-16M46 24l4-16" className="a-stroke" />
          <rect x="8" y="24" width="48" height="14" rx="4" className="a-dark" />
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={i} cx={16 + i * 7} cy="31" r="1.8" className={off ? 'a-led-off' : i === 0 ? 'a-led-wan' : 'a-led'} />
          ))}
          <rect x="47" y="29" width="5" height="4" rx="1" className="a-port" />
        </svg>
      )
    case 'switch':
      return (
        <svg viewBox="0 0 64 48" className="art">
          <rect x="4" y="18" width="56" height="14" rx="2.5" className="a-dark" />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <g key={i}>
              <rect x={9 + i * 6} y="24" width="4.4" height="4" rx="0.8" className="a-port" />
              <circle cx={11.2 + i * 6} cy="21.5" r="0.9" className={off ? 'a-led-off' : 'a-led'} />
            </g>
          ))}
        </svg>
      )
    case 'printer':
      return (
        <svg viewBox="0 0 64 48" className="art">
          <rect x="20" y="6" width="24" height="12" className="a-paper" />
          <rect x="10" y="16" width="44" height="18" rx="3" className="a-dark" />
          <rect x="20" y="30" width="24" height="12" className="a-paper" />
          <circle cx="48" cy="21" r="1.6" className={off ? 'a-led-off' : 'a-led'} />
        </svg>
      )
    case 'laptop':
      return (
        <svg viewBox="0 0 64 48" className="art">
          <rect x="12" y="8" width="40" height="26" rx="2" className="a-dark" />
          <rect x="15" y="11" width="34" height="20" className={off ? 'a-screen-off' : 'a-win11'} />
          <path d="M6 38h52l-4 4H10z" className="a-body" />
        </svg>
      )
    default: {
      // a monitor; the screen shows the OS
      return (
        <svg viewBox="0 0 64 48" className="art">
          <rect x="6" y="3" width="52" height="34" rx="2.5" className="a-dark" />
          <g>
            <rect x="9" y="6" width="46" height="28" rx="1" className={off ? 'a-screen-off' : art === 'linux' ? 'a-term' : art === 'winserver' ? 'a-srv' : 'a-win11'} />
            {!off && art === 'linux' && <path d="M12 11h10M12 16h18M12 21h7" className="a-prompt" />}
            {!off && art === 'winserver' && (
              <>
                <rect x="9" y="6" width="46" height="5" className="a-srv-bar" />
                <rect x="12" y="14" width="12" height="17" className="a-srv-side" />
                <rect x="27" y="14" width="25" height="7" className="a-srv-tile" />
                <rect x="27" y="23" width="25" height="8" className="a-srv-tile2" />
              </>
            )}
            {!off && art === 'win11' && (
              <g className="a-logo">
                <rect x="27" y="14" width="4.6" height="4.6" />
                <rect x="32.4" y="14" width="4.6" height="4.6" />
                <rect x="27" y="19.4" width="4.6" height="4.6" />
                <rect x="32.4" y="19.4" width="4.6" height="4.6" />
              </g>
            )}
          </g>
          <path d="M26 37h12l2 6H24z" className="a-body" />
          <rect x="20" y="43" width="24" height="2.5" rx="1" className="a-body" />
        </svg>
      )
    }
  }
}

// ---------------------------------------------------------------- items for a lab / sandbox

const firstIp = (cidrs: string[] | undefined) => cidrs?.find((c) => !c.startsWith('127.'))?.split('/')[0]

/** Status line + power state of one device on the desk. */
export function deviceStatus(d: DeviceKey, s: LabSave, st: Station | null, ru: boolean): Pick<DockItem, 'state' | 'sub' | 'unplugged'> {
  const on = st ? st.isPowered(d) : true
  const state: DockState = !on ? 'off' : st?.booting.includes(d) ? 'boot' : 'on'
  const cabled = s.links.some(([a, b]) => a.startsWith(d + ':') || b.startsWith(d + ':'))
  let ip: string | undefined
  if (d === 'router') ip = s.router?.lan.ip
  else if (d === 'switch') ip = s.switch?.ip.ip
  else if (d === 'linux' && s.linux) ip = firstIp(s.linux.ifaces.flatMap((i) => i.addrs.map((a) => a.cidr)))
  else if (d === 'pc' || d === 'server' || d === 'laptop') {
    const pc = s[d]
    const a = pc?.adapters.find((x) => x.enabled && (x.ip || x.lease))
    ip = a ? a.ip || (a as { lease?: { ip?: string } }).lease?.ip : undefined
  }
  const sub = state === 'off' ? (ru ? 'выключен' : 'wyłączony') : state === 'boot' ? (ru ? 'загрузка…' : 'start…') : !cabled && d !== 'printer' ? (ru ? 'без кабеля' : 'bez kabla') : ip || (ru ? 'нет IP' : 'brak IP')
  return { state, sub, unplugged: !cabled }
}

export function artOf(d: DeviceKey, s: LabSave): DockArt {
  if (d === 'pc') return s.pc?.os === 'server2022' ? 'winserver' : 'win11'
  if (d === 'server') return 'winserver'
  return d as DockArt
}
