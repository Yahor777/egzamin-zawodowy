// Usługi (services.msc, Zarządzanie komputerem → Usługi i aplikacje → Usługi): the list (Nazwa, Opis, Stan,
// Typ uruchomienia, Logowanie jako), the extended view, and Właściwości with the tabs Ogólne / Logowanie /
// Odzyskiwanie / Zależności. State changes go through services.ts (one source of truth with RRAS etc.).
import { useState } from 'react'
import type { PcState } from '../net'
import { LOGON_LABEL, START_LABEL, START_ORDER, allSvcStates, dependents, findSvc, pauseSvc, setStartType, startSvc, stateLabel, stateText, stopSvc, svcState, type SvcOp, type SvcStart } from './services'
import { MiGears } from './icons-mmc'
import { Act, Mmc } from './apps-sys'
import { SvModal } from './apps-server'
import { Tabs, useLongPress, useMsg, usePc, type MenuItem, type WinProps } from './ui'

const TITLE = 'Usługi'

export function useServices() {
  const api = usePc()
  const st = api.state
  const [sel, setSel] = useState<string | null>(null)
  const [props, setProps] = useState<string | null>(null)
  const [tab, setTab] = useState<'ext' | 'std'>('ext')
  const [msg, show] = useMsg()
  const rows = allSvcStates(st).sort((a, b) => a.def.display.localeCompare(b.def.display, 'pl'))
  const cur = sel ? rows.find((r) => r.def.name === sel) : undefined

  /** run an operation; Windows shows "System Windows nie może…" on errors */
  const run = (r: SvcOp, verb: 'uruchomić' | 'zatrzymać' | 'wstrzymać' | 'wznowić', display: string) => {
    if (!r.ok) {
      void show(TITLE, `System Windows nie może ${verb} usługi ${display} na Komputer lokalny.\n\nBłąd ${r.code}: ${r.err}`, 'error')
      return false
    }
    api.update(() => r.st)
    return true
  }
  const start = (name: string) => {
    const d = findSvc(api.state, name)!
    run(startSvc(api.state, name), 'uruchomić', d.display)
  }
  const stop = async (name: string) => {
    const d = findSvc(api.state, name)!
    const deps = dependents(api.state, name).filter((x) => svcState(api.state, x).run)
    if (deps.length) {
      const b = await show('Zatrzymaj inne usługi', `Gdy zatrzymasz usługę ${d.display}, zostaną zatrzymane także następujące usługi:\n\n${deps.map((x) => '  ' + x.display).join('\n')}\n\nCzy chcesz zatrzymać te usługi?`, 'question', ['Tak', 'Nie'])
      if (b !== 'Tak') return
    }
    run(stopSvc(api.state, name, true), 'zatrzymać', d.display)
  }
  const pause = (name: string, p: boolean) => {
    const d = findSvc(api.state, name)!
    run(pauseSvc(api.state, name, p), p ? 'wstrzymać' : 'wznowić', d.display)
  }
  const restart = (name: string) => {
    const d = findSvc(api.state, name)!
    const r = stopSvc(api.state, name, true)
    if (!r.ok) return void run(r, 'zatrzymać', d.display)
    run(startSvc(r.st, name), 'uruchomić', d.display)
  }
  const menu = (name: string): MenuItem[] => {
    const s = svcState(st, findSvc(st, name)!)
    return [
      { label: 'Uruchom', disabled: s.run, onClick: () => start(name) },
      { label: 'Zatrzymaj', disabled: !s.run || !!s.def.fixed, onClick: () => void stop(name) },
      { label: 'Wstrzymaj', disabled: !s.run || s.paused || !s.def.pause, onClick: () => pause(name, true) },
      { label: 'Wznów', disabled: !s.paused, onClick: () => pause(name, false) },
      { label: 'Uruchom ponownie', disabled: !s.run || !!s.def.fixed, onClick: () => restart(name) },
      { sep: true },
      { label: 'Wszystkie zadania', disabled: true },
      { sep: true },
      { label: 'Odśwież', onClick: () => {} },
      { sep: true },
      { label: 'Właściwości', bold: true, onClick: () => setProps(name) },
      { sep: true },
      { label: 'Pomoc', disabled: true },
    ]
  }

  const actions = (
    <>
      <div className="mmc-act-g">{TITLE}</div>
      <Act disabled>Eksportuj listę...</Act>
      <Act onClick={() => setTab(tab === 'ext' ? 'std' : 'ext')}>{tab === 'ext' ? 'Widok standardowy' : 'Widok rozszerzony'}</Act>
      {cur && (
        <>
          <div className="mmc-act-g sel">{cur.def.display}</div>
          {menu(cur.def.name)
            .filter((m) => !m.sep && !m.disabled && m.label !== 'Odśwież' && m.label !== 'Pomoc')
            .map((m) => (
              <Act key={m.label} onClick={m.onClick}>
                {m.label}
              </Act>
            ))}
        </>
      )}
    </>
  )

  const center = (
    <div className={`svc ${tab}`}>
      {!api.compact && (
        <div className="ev-h svc-h">
          <MiGears /> <b>Usługi (lokalne)</b>
        </div>
      )}
      {tab === 'ext' && !api.compact && (
        <div className="svc-ext">
          {cur ? (
            <>
              <h3>{cur.def.display}</h3>
              {!cur.def.fixed && cur.run && (
                <p>
                  <button className="svc-link" onClick={() => void stop(cur.def.name)}>
                    Zatrzymaj
                  </button>{' '}
                  usługę
                </p>
              )}
              {cur.run && !cur.def.fixed && (
                <p>
                  <button className="svc-link" onClick={() => restart(cur.def.name)}>
                    Uruchom ponownie
                  </button>{' '}
                  usługę
                </p>
              )}
              {!cur.run && (
                <p>
                  <button className="svc-link" onClick={() => start(cur.def.name)}>
                    Uruchom
                  </button>{' '}
                  usługę
                </p>
              )}
              <p>
                <b>Opis:</b>
                <br />
                {cur.def.desc}
              </p>
            </>
          ) : (
            <p>Wybierz element, aby wyświetlić jego opis.</p>
          )}
        </div>
      )}
      <div className="lv svc-list">
        <table className="fw-table">
          <thead>
            <tr>
              {['Nazwa', 'Opis', 'Stan', 'Typ uruchomienia', 'Logowanie jako'].map((c, k) => (
                <th key={c} className={`c${k}`}>
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <SvcRow key={r.def.name} name={r.def.name} on={sel === r.def.name} onSel={() => setSel(r.def.name)} onOpen={() => setProps(r.def.name)} menu={menu(r.def.name)} cells={[r.def.display, r.def.desc, stateLabel(r), START_LABEL[r.start], LOGON_LABEL[r.def.logon]]} />
            ))}
          </tbody>
        </table>
      </div>
      <div className="svc-tabs">
        <button className={tab === 'ext' ? 'on' : ''} onClick={() => setTab('ext')}>
          Rozszerzony
        </button>
        <button className={tab === 'std' ? 'on' : ''} onClick={() => setTab('std')}>
          Standardowy
        </button>
      </div>
    </div>
  )
  const dialogs = (
    <>
      {props && <SvcProps name={props} onClose={() => setProps(null)} />}
      {msg}
    </>
  )
  return { center, actions, dialogs }
}

function SvcRow({ name, on, onSel, onOpen, menu, cells }: { name: string; on: boolean; onSel: () => void; onOpen: () => void; menu: MenuItem[]; cells: string[] }) {
  const api = usePc()
  const lp = useLongPress((x, y) => (onSel(), api.menuAt(x, y, menu)))
  const [tap, setTap] = useState(0)
  return (
    <tr
      className={on ? 'sel' : ''}
      data-svc={name}
      onClick={() => {
        onSel()
        const now = Date.now()
        if (api.compact && now - tap < 450) onOpen()
        setTap(now)
      }}
      onDoubleClick={() => !api.compact && onOpen()}
      {...lp}
    >
      {cells.map((c, k) => (
        <td key={k} className={`c${k}`}>
          {k === 0 && <MiGears />} {c}
        </td>
      ))}
    </tr>
  )
}

// ---------------- Właściwości ----------------
const TABS = ['Ogólne', 'Logowanie', 'Odzyskiwanie', 'Zależności']
const RECOVERY = ['Nie podejmuj żadnej akcji', 'Uruchom ponownie usługę', 'Uruchom program', 'Uruchom ponownie komputer']

function SvcProps({ name, onClose }: { name: string; onClose: () => void }) {
  const api = usePc()
  const def = findSvc(api.state, name)!
  const s = svcState(api.state, def)
  const [tab, setTab] = useState(0)
  const [start, setStart] = useState<SvcStart>(s.start)
  const [params, setParams] = useState('')
  const [msg, show] = useMsg()
  const dirty = start !== s.start
  const apply = (st: PcState): PcState | null => {
    if (!dirty) return st
    const r = setStartType(st, name, start)
    return r.ok ? r.st : null
  }
  const op = (f: (st: PcState) => SvcOp, verb: string) => {
    // like the real dialog: the start type chosen in the combo is saved before Uruchom
    const base = apply(api.state) ?? api.state
    const r = f(base)
    if (!r.ok) {
      api.update(() => base)
      return void show(TITLE, `System Windows nie może ${verb} usługi ${def.display} na Komputer lokalny.\n\nBłąd ${r.code}: ${r.err}`, 'error')
    }
    api.update(() => r.st)
  }
  const stopIt = async () => {
    const deps = dependents(api.state, name).filter((x) => svcState(api.state, x).run)
    if (deps.length && (await show('Zatrzymaj inne usługi', `Gdy zatrzymasz usługę ${def.display}, zostaną zatrzymane także następujące usługi:\n\n${deps.map((x) => '  ' + x.display).join('\n')}\n\nCzy chcesz zatrzymać te usługi?`, 'question', ['Tak', 'Nie'])) !== 'Tak') return
    op((st) => stopSvc(st, name, true), 'zatrzymać')
  }
  const save = () => {
    const n = apply(api.state)
    if (n) api.update(() => n)
  }
  const deps = (def.deps ?? []).map((n) => findSvc(api.state, n)?.display ?? n)
  const rdeps = dependents(api.state, name).map((d) => d.display)
  return (
    <SvModal
      title={`Właściwości: ${def.display} (Komputer lokalny)`}
      wide
      buttons={
        <>
          <button className="w-btn primary" onClick={() => (save(), onClose())}>
            OK
          </button>
          <button className="w-btn" onClick={onClose}>
            Anuluj
          </button>
          <button className="w-btn" disabled={!dirty} onClick={save}>
            Zastosuj
          </button>
        </>
      }
    >
      <div className="svc-tabsw">
        <Tabs tabs={TABS} cur={tab} onChange={setTab} />
      </div>
      <div className="svc-page">
        {tab === 0 && (
          <div className="dm-form svc-form">
            <span>Nazwa usługi:</span>
            <span>{def.name}</span>
            <span>Nazwa wyświetlana:</span>
            <input className="w-input" value={def.display} readOnly aria-label="Nazwa wyświetlana" />
            <span>Opis:</span>
            <textarea className="w-input svc-desc" value={def.desc} readOnly aria-label="Opis" />
            <span className="svc-span">Ścieżka do wykonywalnego:</span>
            <input className="w-input svc-span" value={def.exe} readOnly aria-label="Ścieżka do wykonywalnego" />
            <label htmlFor="svc-start">Typ uruchomienia:</label>
            <select id="svc-start" className="w-input" value={start} onChange={(e) => setStart(e.target.value as SvcStart)}>
              {START_ORDER.map((k) => (
                <option key={k} value={k}>
                  {START_LABEL[k]}
                </option>
              ))}
            </select>
            <span>Stan usługi:</span>
            <b data-testid="svc-state">{stateText(s)}</b>
            <div className="svc-span dm-btns">
              <button className="w-btn" disabled={s.run} onClick={() => op((st) => startSvc(st, name), 'uruchomić')}>
                Uruchom
              </button>
              <button className="w-btn" disabled={!s.run || !!def.fixed} onClick={() => void stopIt()}>
                Zatrzymaj
              </button>
              <button className="w-btn" disabled={!s.run || s.paused || !def.pause} onClick={() => op((st) => pauseSvc(st, name, true), 'wstrzymać')}>
                Wstrzymaj
              </button>
              <button className="w-btn" disabled={!s.paused} onClick={() => op((st) => pauseSvc(st, name, false), 'wznowić')}>
                Wznów
              </button>
            </div>
            <p className="svc-span dm-note">Możesz określić parametry uruchomienia, które mają zastosowanie, gdy usługa jest uruchamiana z tego miejsca.</p>
            <label htmlFor="svc-par">Parametry uruchomienia:</label>
            <input id="svc-par" className="w-input" value={params} disabled={s.run} onChange={(e) => setParams(e.target.value)} />
          </div>
        )}
        {tab === 1 && (
          <>
            <p>Logowanie jako:</p>
            <label className="w-radio">
              <input type="radio" checked={def.logon === 'sys'} readOnly /> Konto systemu lokalnego
            </label>
            <label className="w-check" style={{ paddingLeft: 22 }}>
              <input type="checkbox" disabled /> Zezwalaj usłudze na interakcję z pulpitem
            </label>
            <label className="w-radio">
              <input type="radio" checked={def.logon !== 'sys'} readOnly /> To konto:
            </label>
            <div className="dm-form">
              <span />
              <input className="w-input" readOnly value={def.logon === 'sys' ? '' : LOGON_LABEL[def.logon]} aria-label="To konto" />
              <span>Hasło:</span>
              <input className="w-input" type="password" readOnly value={def.logon === 'sys' ? '' : '••••••••••••••'} aria-label="Hasło" />
              <span>Potwierdź hasło:</span>
              <input className="w-input" type="password" readOnly value={def.logon === 'sys' ? '' : '••••••••••••••'} aria-label="Potwierdź hasło" />
            </div>
          </>
        )}
        {tab === 2 && (
          <>
            <p>Wybierz akcję komputera w przypadku niepowodzenia usługi.</p>
            <div className="dm-form">
              {['Pierwszy błąd:', 'Drugi błąd:', 'Kolejne błędy:'].map((l, k) => (
                <Rec key={l} label={l} def={k < 2 ? 1 : 0} />
              ))}
              <span>Resetuj licznik błędów po:</span>
              <span>
                <input className="w-input svc-num" defaultValue="1" aria-label="dni" /> dni
              </span>
              <span>Uruchom ponownie usługę po:</span>
              <span>
                <input className="w-input svc-num" defaultValue="1" aria-label="minut" /> min
              </span>
            </div>
          </>
        )}
        {tab === 3 && (
          <>
            <p className="dm-note">Niektóre usługi zależą od innych usług, sterowników systemowych lub grup kolejności ładowania. Jeśli składnik systemowy zostanie zatrzymany lub nie jest uruchomiony poprawnie, może to mieć wpływ na usługi zależne.</p>
            <p>{def.display}</p>
            <p>Ta usługa zależy od następujących składników systemu:</p>
            <div className="sv-list">{deps.length ? deps.map((d) => <div key={d}>{d}</div>) : <div>&lt;Brak zależności&gt;</div>}</div>
            <p>Następujące składniki systemowe zależą od tej usługi:</p>
            <div className="sv-list">{rdeps.length ? rdeps.map((d) => <div key={d}>{d}</div>) : <div>&lt;Brak zależności&gt;</div>}</div>
          </>
        )}
      </div>
      {msg}
    </SvModal>
  )
}

function Rec({ label, def }: { label: string; def: number }) {
  return (
    <>
      <span>{label}</span>
      <select className="w-input" defaultValue={RECOVERY[def]} aria-label={label}>
        {RECOVERY.map((r) => (
          <option key={r}>{r}</option>
        ))}
      </select>
    </>
  )
}

// ---------------- services.msc ----------------
export function ServicesApp(_p: WinProps) {
  const sv = useServices()
  return (
    <Mmc title={TITLE} nodes={[{ id: 'svc', label: 'Usługi (lokalne)', icon: <MiGears />, depth: 0 }]} cur="svc" onNode={() => {}} actions={sv.actions} actionsPane={false}>
      {sv.center}
      {sv.dialogs}
    </Mmc>
  )
}
