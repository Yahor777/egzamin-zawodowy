// Windows Server 2022 shell pieces with the Windows 10 look: Start menu (rail + app list + "Windows Server" tiles),
// search pane, Win+X menu entries. Used by PcSim only in server mode.
import { useState, type ReactNode } from 'react'
import { GUI_CMDS } from './shell'
import { IcCmd, IcControl, IcFolder, IcPs, IcRun, IcSystem, IcTools } from './icons'
import { IcDocLine, IcExplorer10, IcGear10, IcHamburger, IcPicLine, IcPower10, IcSearch10, IcSrvMgr, IcUserLine } from './icons-srv'
import type { MenuItem } from './ui'
import './srv-shell.css'

export interface SrvStartApp {
  key: string
  label: string
  icon: ReactNode
  run: string
}

/** groups of the Start list that are folders in Windows Server 2022 */
const FOLDERS: { label: string; keys: string[] }[] = [
  { label: 'Akcesoria systemu Windows', keys: ['notepad'] },
  { label: 'Narzędzia administracyjne systemu Windows', keys: ['aduc', 'dhcpmgmt', 'dnsmgmt', 'gpmc', 'fsrm', 'rras', 'printmgmt', 'inetmgr', 'compmgmt', 'secpol', 'msinfo32', 'services', 'diskmgmt', 'wf'] },
  { label: 'System Windows', keys: ['cmd', 'control', 'explorer', 'taskmgr', 'run', 'devmgmt', 'ncpa', 'lusrmgr', 'dxdiag'] },
  { label: 'Windows PowerShell', keys: ['ps'] },
]
const TOP = ['edge', 'srvmgr', 'settings']

export function SrvStartMenu({ apps, q, setQ, run, close, onPower, onUser, compact, user }: { apps: SrvStartApp[]; q: string; setQ: (q: string) => void; run: (cmd: string) => void; close: () => void; onPower: (x: number, y: number) => void; onUser: (x: number, y: number) => void; compact: boolean; user: string }) {
  const [openF, setOpenF] = useState<string | null>(null)
  const by = (k: string) => apps.find((a) => a.key === k)
  const entries: ({ kind: 'app'; label: string; app: SrvStartApp } | { kind: 'folder'; label: string; items: SrvStartApp[] })[] = [
    ...TOP.flatMap((k) => (by(k) ? [{ kind: 'app' as const, label: by(k)!.label, app: by(k)! }] : [])),
    ...FOLDERS.map((f) => ({ kind: 'folder' as const, label: f.label, items: f.keys.flatMap((k) => (by(k) ? [by(k)!] : [])) })).filter((f) => f.items.length),
  ].sort((a, b) => a.label.localeCompare(b.label, 'pl'))
  const tiles: { label: string; icon: ReactNode; run: string; wide?: boolean }[] = [
    { label: 'Menedżer serwera', icon: <IcSrvMgr size={32} />, run: 'servermanager' },
    { label: 'Windows PowerShell', icon: <IcPs size={32} />, run: 'powershell' },
    { label: 'Narzędzia administracyjne systemu Windows', icon: <IcTools size={32} />, run: 'tools' },
    { label: 'Menedżer zadań', icon: <IcSystem size={32} />, run: 'taskmgr' },
    { label: 'Panel sterowania', icon: <IcControl size={32} />, run: 'control' },
    { label: 'Wiersz polecenia', icon: <IcCmd size={32} />, run: 'cmd' },
    { label: 'Eksplorator plików', icon: <IcExplorer10 size={32} />, run: 'explorer' },
    { label: 'Uruchom', icon: <IcRun size={32} />, run: 'run' },
  ]
  if (q.length) return <SrvSearchPane apps={apps} q={q} setQ={setQ} run={run} close={close} compact={compact} />
  return (
    <>
      <div className="pc-veil" onPointerDown={close} />
      <div className={`s10-start ${compact ? 'compact' : ''}`} role="dialog" aria-label="Start" onKeyDown={(e) => e.key === 'Escape' && close()}>
        <div className="s10-rail">
          <button className="s10-rb" aria-label="Rozwiń" title="Rozwiń">
            <IcHamburger />
          </button>
          <span className="s10-rsp" />
          <button className="s10-rb" aria-label={user} title={user} onClick={(e) => onUser(e.clientX, e.clientY)}>
            <span className="s10-ava">
              <IcUserLine size={14} />
            </span>
          </button>
          <button className="s10-rb" aria-label="Dokumenty" title="Dokumenty" onClick={() => run('C:\\Users\\Administrator\\Documents')}>
            <IcDocLine />
          </button>
          <button className="s10-rb" aria-label="Obrazy" title="Obrazy" onClick={() => run('C:\\Users\\Administrator\\Pictures')}>
            <IcPicLine />
          </button>
          <button className="s10-rb" aria-label="Ustawienia" title="Ustawienia" onClick={() => run('ms-settings:')}>
            <IcGear10 />
          </button>
          <button className="s10-rb" aria-label="Zasilanie" title="Zasilanie" onClick={(e) => onPower(e.clientX, e.clientY)}>
            <IcPower10 />
          </button>
        </div>
        <div className="s10-list" role="list" aria-label="Lista aplikacji">
          {entries.map((e, i) => {
            const letter = e.label[0].toUpperCase()
            const head = i === 0 || entries[i - 1].label[0].toUpperCase() !== letter
            return (
              <div key={e.label} role="listitem">
                {head && <div className="s10-letter">{letter}</div>}
                {e.kind === 'app' ? (
                  <button className="s10-li" onClick={() => run(e.app.run)}>
                    <span className="s10-li-ic">{e.app.key === 'srvmgr' ? <IcSrvMgr size={24} /> : e.app.icon}</span>
                    <span className="s10-li-t">{e.label}</span>
                  </button>
                ) : (
                  <>
                    <button className="s10-li" aria-expanded={openF === e.label} onClick={() => setOpenF(openF === e.label ? null : e.label)}>
                      <span className="s10-li-ic fold">
                        <IcFolder size={24} />
                      </span>
                      <span className="s10-li-t">{e.label}</span>
                      <span className={`s10-chev ${openF === e.label ? 'up' : ''}`} aria-hidden="true">
                        <svg width="12" height="12" viewBox="0 0 12 12">
                          <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" />
                        </svg>
                      </span>
                    </button>
                    {openF === e.label &&
                      e.items.map((a) => (
                        <button key={a.key} className="s10-li sub" onClick={() => run(a.run)}>
                          <span className="s10-li-ic">{a.icon}</span>
                          <span className="s10-li-t">{a.label}</span>
                        </button>
                      ))}
                  </>
                )}
              </div>
            )
          })}
        </div>
        {!compact && (
          <div className="s10-tiles">
            <div className="s10-th">Windows Server</div>
            <div className="s10-grid">
              {tiles.map((t) => (
                <button key={t.label} className="s10-tile" onClick={() => run(t.run)} title={t.label}>
                  <span className="s10-tile-ic">{t.icon}</span>
                  <span className="s10-tile-t">{t.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  )
}

/** Windows 10 search pane above the taskbar search box */
function SrvSearchPane({ apps, q, setQ, run, close, compact }: { apps: SrvStartApp[]; q: string; setQ: (q: string) => void; run: (cmd: string) => void; close: () => void; compact: boolean }) {
  const ql = q.trim().toLowerCase()
  const matches = !ql ? [] : apps.filter((a) => a.label.toLowerCase().includes(ql) || a.run.toLowerCase().startsWith(ql))
  const cmdHit = !!ql && !!(GUI_CMDS[ql] || ['cmd', 'powershell', 'control', 'notepad', 'explorer'].includes(ql) || /^\d{1,3}(\.\d{1,3}){3}$/.test(ql) || /^https?:\/\//.test(ql))
  const best = cmdHit ? { label: q.trim(), sub: 'Polecenie uruchomienia', icon: <IcRun size={32} />, run: q.trim() } : matches[0] ? { label: matches[0].label, sub: 'Aplikacja', icon: matches[0].icon, run: matches[0].run } : null
  const rest = cmdHit ? matches : matches.slice(1)
  return (
    <>
      <div className="pc-veil" onPointerDown={close} />
      <div className={`s10-search ${compact ? 'compact' : ''}`} role="dialog" aria-label="Wyszukiwanie">
        {compact && (
          <div className="s10-sbox">
            <IcSearch10 />
            <input aria-label="Wpisz tutaj, aby wyszukać" placeholder="Wpisz tutaj, aby wyszukać" autoFocus value={q.trimStart()} onChange={(e) => setQ(e.target.value || ' ')} autoCapitalize="off" autoCorrect="off" spellCheck={false} onKeyDown={(e) => (e.key === 'Enter' && best ? run(best.run) : e.key === 'Escape' ? close() : undefined)} />
          </div>
        )}
        <div className="s10-sbody">
          <div className="s10-sres">
            <div className="s10-sh">Najlepsze dopasowanie</div>
            {best ? (
              <button className="s10-sr best" onClick={() => run(best.run)}>
                <span className="s10-li-ic">{best.icon}</span>
                <span>
                  <b>{best.label}</b>
                  <small>{best.sub}</small>
                </span>
              </button>
            ) : (
              <p className="s10-none">{ql ? `Brak wyników dla „${q.trim()}”.` : 'Wpisz nazwę aplikacji lub polecenie (np. ncpa.cpl).'}</p>
            )}
            {rest.length > 0 && <div className="s10-sh">Aplikacje</div>}
            {rest.map((a) => (
              <button key={a.key} className="s10-sr" onClick={() => run(a.run)}>
                <span className="s10-li-ic">{a.icon}</span>
                <span>{a.label}</span>
              </button>
            ))}
          </div>
          {best && !compact && (
            <div className="s10-sdet">
              <span className="s10-sdet-ic">{best.icon}</span>
              <b>{best.label}</b>
              <small>{best.sub}</small>
              <hr />
              <button className="s10-sopen" onClick={() => run(best.run)}>
                Otwórz
              </button>
              {best.sub === 'Aplikacja' && (
                <button className="s10-sopen" onClick={() => run(best.run)}>
                  Uruchom jako administrator
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  )
}

/** Win+X menu of Windows Server 2022 (Windows 10 layout) */
export function srvWinX(o: { open: (app: string, arg?: string) => void; search: () => void; restart: () => void; desktop: () => void; shutdown: () => void }): MenuItem[] {
  return [
    { label: 'Aplikacje i funkcje', onClick: () => o.open('settings', 'apps') },
    { label: 'Opcje zasilania', onClick: () => o.open('settings', 'power') },
    { label: 'Podgląd zdarzeń', onClick: () => o.open('mmcstub', 'Podgląd zdarzeń') },
    { label: 'System', onClick: () => o.open('settings', 'about') },
    { label: 'Menedżer urządzeń', onClick: () => o.open('devmgmt') },
    { label: 'Połączenia sieciowe', onClick: () => o.open('control', 'ncpa') },
    { label: 'Zarządzanie dyskami', onClick: () => o.open('diskmgmt') },
    { label: 'Zarządzanie komputerem', onClick: () => o.open('compmgmt') },
    { label: 'Windows PowerShell', onClick: () => o.open('cmd', 'ps') },
    { label: 'Windows PowerShell (administrator)', onClick: () => o.open('cmd', 'ps') },
    { sep: true },
    { label: 'Menedżer zadań', onClick: () => o.open('taskmgr') },
    { label: 'Ustawienia', onClick: () => o.open('settings', 'system') },
    { label: 'Eksplorator plików', onClick: () => o.open('explorer', 'thispc') },
    { label: 'Wyszukaj', onClick: o.search },
    { label: 'Uruchom', onClick: () => o.open('run') },
    { sep: true },
    { label: 'Zamknij lub wyloguj się  ›', onClick: o.shutdown },
    { label: 'Pulpit', onClick: o.desktop },
  ]
}
