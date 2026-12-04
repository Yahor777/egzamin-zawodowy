// Podgląd zdarzeń (eventvwr.msc and the node in Zarządzanie komputerem): Dzienniki systemu Windows with generated
// events that follow the computer's state (services, sign-ins, accounts), the preview pane and „Właściwości zdarzenia”.
import { useState, type ReactNode } from 'react'
import type { PcState } from '../net'
import { Act, ListView, Mmc, type Node } from './mmc-frame'
import { DBtn, Dlg, SheetTabs } from './mmc-dlg'
import { MiAuditOk, MiErr, MiEventVwr, MiFolder, MiInfo, MiLog, MiWarn } from './icons-mmc'
import { adOf, isServer, srv } from './server'
import { usePc, type WinProps } from './ui'
import './eventvwr.css'

export type Ev = { level: 'info' | 'warn' | 'err' | 'ok' | 'fail'; time: number; source: string; id: number; cat: string; msg: string; user?: string; log: string }
const LEVEL: Record<Ev['level'], string> = { info: 'Informacje', warn: 'Ostrzeżenie', err: 'Błąd', ok: 'Inspekcja zakończona sukcesem', fail: 'Inspekcja zakończona niepowodzeniem' }
const pad = (n: number) => String(n).padStart(2, '0')
export const fmtTime = (t: number) => {
  const d = new Date(t)
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

export const LOGS = ['Aplikacja', 'Zabezpieczenia', 'Instalacja', 'System', 'Zdarzenia przekazane dalej'] as const

/** events of one log, newest first */
export function eventsOf(st: PcState, log: string): Ev[] {
  const host = st.hostname
  const base = new Date()
  base.setHours(8, 0, 0, 0)
  const t0 = base.getTime()
  const at = (min: number, sec = 0) => t0 + min * 60000 + sec * 1000
  const out: Ev[] = []
  const add = (e: Omit<Ev, 'log'>) => out.push({ ...e, log })
  const server = isServer(st)
  if (log === 'System') {
    add({ level: 'info', time: at(0, 2), source: 'Kernel-General', id: 12, cat: 'Brak', msg: 'System operacyjny został uruchomiony o czasie systemowym.' })
    add({ level: 'info', time: at(0, 9), source: 'EventLog', id: 6005, cat: 'Brak', msg: 'Usługa Dziennik zdarzeń została uruchomiona.' })
    add({ level: 'info', time: at(0, 9), source: 'EventLog', id: 6013, cat: 'Brak', msg: 'Czas pracy systemu: 14 s.' })
    add({ level: 'info', time: at(0, 15), source: 'Service Control Manager', id: 7036, cat: 'Brak', msg: 'Usługa Klient DHCP weszła w stan uruchomienia.' })
    add({ level: 'warn', time: at(0, 40), source: 'Time-Service', id: 129, cat: 'Brak', msg: 'Klient NtpClient nie mógł ustawić hierarchii domeny do użycia jako źródło czasu. Ponowna próba nastąpi za 15 min.' })
    add({ level: 'info', time: at(1, 3), source: 'Service Control Manager', id: 7036, cat: 'Brak', msg: 'Usługa Bufor wydruku weszła w stan uruchomienia.' })
    if (srv(st).roles?.includes('DHCP')) add({ level: 'info', time: at(2, 1), source: 'Service Control Manager', id: 7036, cat: 'Brak', msg: 'Usługa Serwer DHCP weszła w stan uruchomienia.' })
    if (srv(st).roles?.includes('DNS')) add({ level: 'info', time: at(2, 5), source: 'Service Control Manager', id: 7036, cat: 'Brak', msg: 'Usługa Serwer DNS weszła w stan uruchomienia.' })
    if (srv(st).domain) add({ level: 'warn', time: at(3, 0), source: 'DNS Client Events', id: 1014, cat: '(1014)', msg: `Rozpoznawanie nazwy ${srv(st).domain?.name} przekroczyło limit czasu po tym, jak żaden ze skonfigurowanych serwerów DNS nie odpowiedział.` })
    add({ level: 'err', time: at(4, 10), source: 'DistributedCOM', id: 10016, cat: 'Brak', msg: 'Ustawienia uprawnień specyficzne dla aplikacji nie udzielają uprawnienia Aktywacja lokalna dla aplikacji serwera COM.' })
    add({ level: 'info', time: at(5, 30), source: 'Service Control Manager', id: 7040, cat: 'Brak', msg: 'Typ uruchomienia usługi Usługa inteligentnego transferu w tle (BITS) zmieniono z Uruchamianie automatyczne na Uruchamianie ręczne.' })
  } else if (log === 'Zabezpieczenia') {
    add({ level: 'ok', time: at(0, 20), source: 'Microsoft Windows security auditing.', id: 4608, cat: 'Zmiana stanu zabezpieczeń', msg: 'System Windows jest uruchamiany.' })
    add({ level: 'ok', time: at(1, 0), source: 'Microsoft Windows security auditing.', id: 4624, cat: 'Logon', msg: 'Konto zostało pomyślnie zalogowane.', user: 'SYSTEM' })
    add({ level: 'ok', time: at(6, 12), source: 'Microsoft Windows security auditing.', id: 4624, cat: 'Logon', msg: 'Konto zostało pomyślnie zalogowane.', user: 'Administrator' })
    add({ level: 'ok', time: at(6, 12), source: 'Microsoft Windows security auditing.', id: 4672, cat: 'Special Logon', msg: 'Do nowego logowania przypisano specjalne uprawnienia.', user: 'Administrator' })
    if (server && srv(st).domain) {
      const ad = adOf(st)
      ad.users
        .filter((u) => !['Administrator', 'Gość', 'krbtgt'].includes(u.logon))
        .forEach((u, i) => {
          add({ level: 'ok', time: at(10 + i * 2, 5), source: 'Microsoft Windows security auditing.', id: 4720, cat: 'User Account Management', msg: `Konto użytkownika zostało utworzone.\n\nNowe konto:\n\tNazwa konta: ${u.logon}`, user: 'Administrator' })
          if ((u.badPw ?? 0) > 0) add({ level: 'fail', time: at(30 + i, 0), source: 'Microsoft Windows security auditing.', id: 4625, cat: 'Logon', msg: `Nie można zalogować konta.\n\nKonto, dla którego wystąpił błąd logowania:\n\tNazwa konta: ${u.logon}`, user: u.logon })
          if (u.lockedAt !== undefined) add({ level: 'ok', time: u.lockedAt, source: 'Microsoft Windows security auditing.', id: 4740, cat: 'User Account Management', msg: `Konto użytkownika zostało zablokowane.\n\nNazwa konta: ${u.logon}` })
        })
    }
    st.users
      .filter((u) => !u.admin)
      .forEach((u, i) => add({ level: 'ok', time: at(12 + i * 3, 30), source: 'Microsoft Windows security auditing.', id: 4720, cat: 'User Account Management', msg: `Konto użytkownika zostało utworzone.\n\nNowe konto:\n\tNazwa konta: ${u.name}`, user: 'Administrator' }))
  } else if (log === 'Aplikacja') {
    add({ level: 'info', time: at(0, 50), source: 'Security-SPP', id: 16384, cat: 'Brak', msg: 'Pomyślnie zaplanowano ponowne uruchomienie usługi Ochrona oprogramowania.' })
    add({ level: 'info', time: at(1, 5), source: 'Winlogon', id: 6000, cat: 'Brak', msg: 'Subskrybent powiadomień usługi winlogon <SessionEnv> był niedostępny do obsługi zdarzenia powiadomienia.' })
    add({ level: 'warn', time: at(1, 30), source: 'Winlogon', id: 6000, cat: 'Brak', msg: 'Subskrybent powiadomień usługi winlogon <TermServ> był niedostępny do obsługi zdarzenia powiadomienia.' })
    add({ level: 'info', time: at(2, 0), source: 'ESENT', id: 916, cat: 'Ogólne', msg: 'svchost (2468,G,0) Funkcja beta „EseDiskFlushConsistency” jest włączona w ESENT.' })
    add({ level: 'err', time: at(3, 10), source: 'Application Error', id: 1000, cat: '(100)', msg: 'Nazwa aplikacji powodującej błąd: SearchHost.exe, wersja: 10.0.20348.1.' })
    add({ level: 'info', time: at(4, 40), source: 'Security-SPP', id: 16394, cat: 'Brak', msg: 'Zakończono uruchamianie w trybie offline. Wyniki sprawdzania licencji…' })
  } else if (log === 'Instalacja') {
    add({ level: 'info', time: at(0, 0) - 86400000, source: 'Servicing', id: 4, cat: 'Brak', msg: `Pakiet KB5034129 został pomyślnie zmieniony na stan Zainstalowane.` })
    if (server) add({ level: 'info', time: at(0, 0) - 3600000, source: 'Servicing', id: 2, cat: 'Brak', msg: 'Pakiet Microsoft-Windows-ServerManager został pomyślnie zmieniony na stan Zainstalowane.' })
  }
  return out.sort((a, b) => b.time - a.time).map((e) => ({ ...e, user: e.user ?? (log === 'Zabezpieczenia' ? 'Nie dotyczy' : 'SYSTEM'), source: e.source, msg: e.msg.replace('{host}', host) }))
}

const lvIcon = (l: Ev['level']) => (l === 'info' ? <MiInfo /> : l === 'warn' ? <MiWarn /> : l === 'err' ? <MiErr /> : <MiAuditOk />)

export const EV_TREE = (depth: number, local = true): Node[] => [
  { id: 'ev', label: local ? 'Podgląd zdarzeń (lokalny)' : 'Podgląd zdarzeń', icon: <MiEventVwr />, depth },
  { id: 'ev:custom', label: 'Widoki niestandardowe', icon: <MiFolder />, depth: depth + 1, closed: true },
  { id: 'ev:admin', label: 'Zdarzenia administracyjne', icon: <MiLog />, depth: depth + 2 },
  { id: 'ev:win', label: 'Dzienniki systemu Windows', icon: <MiFolder />, depth: depth + 1 },
  ...LOGS.map((l) => ({ id: `ev:${l}`, label: l, icon: <MiLog />, depth: depth + 2 })),
  { id: 'ev:apps', label: 'Dzienniki aplikacji i usług', icon: <MiFolder />, depth: depth + 1, kids: true, closed: true },
  { id: 'ev:subs', label: 'Subskrypcje', icon: <MiLog />, depth: depth + 1 },
]

export function useEventViewer(node: string): { center: ReactNode; actions: ReactNode; status: string } {
  const api = usePc()
  const st = api.state
  const [sel, setSel] = useState<string | null>(null)
  const [props, setProps] = useState<Ev | null>(null)
  const [cleared, setCleared] = useState<Record<string, number>>({})
  const log = node.startsWith('ev:') ? node.slice(3) : ''
  const isLog = (LOGS as readonly string[]).includes(log) || log === 'admin'
  const all = log === 'admin' ? ['Aplikacja', 'System', 'Zabezpieczenia'].flatMap((l) => eventsOf(st, l)).filter((e) => e.level === 'err' || e.level === 'warn' || e.level === 'fail').sort((a, b) => b.time - a.time) : isLog ? eventsOf(st, log) : []
  const evs = all.filter((e) => !cleared[log] || e.time > cleared[log])
  const key = (_e: Ev, i: number) => `${i}`
  const cur = sel !== null ? evs[Number(sel)] : undefined
  const sec = log === 'Zabezpieczenia'
  const label = log === 'admin' ? 'Zdarzenia administracyjne' : log

  let center: ReactNode
  if (isLog) {
    center = (
      <div className="ev">
        <div className="ev-h">
          <MiLog /> <b>{label}</b>
          <span>Liczba zdarzeń: {evs.length}</span>
        </div>
        <div className="ev-list">
          <ListView
            cols={[sec ? 'Słowa kluczowe' : 'Poziom', 'Data i godzina', 'Źródło', 'Identyfikator zdarzenia', 'Kategoria zadania']}
            widths={[sec ? 190 : 110, 140, 200, 140, 170]}
            rows={evs.map((e, i) => ({ key: key(e, i), icon: lvIcon(e.level), cells: [LEVEL[e.level], fmtTime(e.time), e.source.replace(/\.$/, ''), String(e.id), e.cat], menu: [{ label: 'Właściwości zdarzenia', bold: true, onClick: () => setProps(e) }, { label: 'Dołącz zadanie do tego zdarzenia...', onClick: () => {} }, { sep: true }, { label: 'Kopiuj', sub: [{ label: 'Kopiuj szczegóły jako tekst', onClick: () => {} }] }, { label: 'Zapisz wybrane zdarzenia...', onClick: () => {} }, { sep: true }, { label: 'Odśwież', onClick: () => {} }, { label: 'Pomoc', onClick: () => {} }] }))}
            sel={sel}
            onSel={setSel}
            onOpen={(k) => setProps(evs[Number(k)])}
            onBlankMenu={[]}
            sortable
          />
        </div>
        <div className="ev-prev">
          {cur ? (
            <>
              <div className="ev-prev-h">
                Zdarzenie {cur.id}, {cur.source.replace(/\.$/, '')}
              </div>
              <EvBody e={cur} host={st.hostname} />
            </>
          ) : (
            <div className="ev-prev-h"> </div>
          )}
        </div>
        {props && <EvProps e={props} host={st.hostname} onClose={() => setProps(null)} />}
      </div>
    )
  } else if (node === 'ev' || node === 'ev:win' || node === 'ev:custom' || node === 'ev:apps' || node === 'ev:subs') {
    const sum = ['Aplikacja', 'System', 'Zabezpieczenia', 'Instalacja'].map((l) => [l, eventsOf(st, l)] as const)
    center =
      node === 'ev' ? (
        <div className="ev-over">
          <div className="ev-h">
            <b>Podgląd zdarzeń (lokalny)</b>
          </div>
          <div className="ev-sec">Przegląd i podsumowanie</div>
          <p>Przegląd: Aby wyświetlić zdarzenia, które wystąpiły na komputerze, wybierz odpowiednie źródło, dziennik lub węzeł widoku niestandardowego w drzewie konsoli. Widok niestandardowy Zdarzenia administracyjne zawiera wszystkie zdarzenia administracyjne niezależnie od źródła.</p>
          <div className="ev-sec">Podsumowanie zdarzeń administracyjnych</div>
          <table className="fw-table ev-sum">
            <thead>
              <tr>
                <th>Typ zdarzenia</th>
                <th>Identyfikator zdarzenia</th>
                <th>Źródło</th>
                <th>Dziennik</th>
                <th>Ostatnia godzina</th>
              </tr>
            </thead>
            <tbody>
              {(['err', 'warn', 'info', 'ok'] as const).map((lv) =>
                sum.flatMap(([l, list]) =>
                  list
                    .filter((e) => e.level === lv)
                    .slice(0, 1)
                    .map((e) => (
                      <tr key={`${lv}${l}`}>
                        <td>
                          <span className="fw-name">
                            {lvIcon(lv)} {LEVEL[lv]}
                          </span>
                        </td>
                        <td>{e.id}</td>
                        <td>{e.source.replace(/\.$/, '')}</td>
                        <td>{l}</td>
                        <td>{list.filter((x) => x.level === lv).length}</td>
                      </tr>
                    )),
                ),
              )}
            </tbody>
          </table>
          <div className="ev-sec">Ostatnio wyświetlone węzły</div>
          <p>Dzienniki systemu Windows\System, Dzienniki systemu Windows\Zabezpieczenia</p>
        </div>
      ) : (
        <ListView
          cols={['Nazwa', 'Typ', 'Liczba zdarzeń', 'Rozmiar']}
          widths={[220, 120, 110, 100]}
          rows={node === 'ev:win' ? LOGS.map((l) => ({ key: `ev:${l}`, icon: <MiLog />, cells: [l, 'Administracyjny', String(eventsOf(st, l).length), l === 'Zdarzenia przekazane dalej' ? '0 bajtów' : '1,07 MB'], menu: [] })) : []}
          sel={null}
          onSel={() => {}}
          onOpen={() => {}}
          onBlankMenu={[]}
        />
      )
  }
  const actions = (
    <>
      <div className="mmc-act-g">{label || 'Podgląd zdarzeń (lokalny)'}</div>
      {isLog ? (
        <>
          <Act onClick={() => {}}>Otwórz zapisany dziennik...</Act>
          <Act onClick={() => {}}>Utwórz widok niestandardowy...</Act>
          <Act onClick={() => {}}>Importuj widok niestandardowy...</Act>
          {log !== 'admin' && <Act onClick={() => (setCleared({ ...cleared, [log]: Date.now() }), setSel(null))}>Wyczyść dziennik...</Act>}
          <Act onClick={() => {}}>Filtruj bieżący dziennik...</Act>
          <Act onClick={() => {}}>Właściwości</Act>
          <Act onClick={() => {}}>Znajdź...</Act>
          <Act onClick={() => {}}>Zapisz wszystkie zdarzenia jako...</Act>
          <Act onClick={() => {}}>Dołącz zadanie do tego dziennika...</Act>
        </>
      ) : (
        <>
          <Act onClick={() => {}}>Otwórz zapisany dziennik...</Act>
          <Act onClick={() => {}}>Utwórz widok niestandardowy...</Act>
          <Act onClick={() => {}}>Importuj widok niestandardowy...</Act>
          <Act onClick={() => {}}>Połącz z innym komputerem...</Act>
        </>
      )}
      {cur && (
        <>
          <div className="mmc-act-g sel">
            Zdarzenie {cur.id}, {cur.source.replace(/\.$/, '')}
          </div>
          <Act onClick={() => setProps(cur)}>Właściwości zdarzenia</Act>
          <Act onClick={() => {}}>Dołącz zadanie do tego zdarzenia...</Act>
          <Act onClick={() => {}}>Zapisz wybrane zdarzenia...</Act>
          <Act onClick={() => {}}>Kopiuj</Act>
        </>
      )}
    </>
  )
  return { center, actions, status: '' }
}

function EvBody({ e, host }: { e: Ev; host: string }) {
  const [tab, setTab] = useState('Ogólne')
  return (
    <div className="ev-body">
      <SheetTabs rows={[['Ogólne', 'Szczegóły']]} cur={tab} onChange={setTab} />
      <div className="ev-page">
        {tab === 'Ogólne' ? (
          <>
            <textarea className="w-input ev-msg" readOnly value={e.msg} aria-label="Opis zdarzenia" />
            <div className="ev-grid">
              <span>Nazwa dziennika:</span>
              <span>{e.log}</span>
              <span />
              <span />
              <span>Źródło:</span>
              <span>{e.source.replace(/\.$/, '')}</span>
              <span>Zarejestrowane:</span>
              <span>{fmtTime(e.time)}</span>
              <span>Identyfikator zdarzenia:</span>
              <span>{e.id}</span>
              <span>Kategoria zadania:</span>
              <span>{e.cat}</span>
              <span>Poziom:</span>
              <span>{e.level === 'ok' || e.level === 'fail' ? 'Informacje' : LEVEL[e.level]}</span>
              <span>Słowa kluczowe:</span>
              <span>{e.level === 'ok' ? 'Inspekcja zakończona sukcesem' : e.level === 'fail' ? 'Inspekcja zakończona niepowodzeniem' : 'Klasyczne'}</span>
              <span>Użytkownik:</span>
              <span>{e.user}</span>
              <span>Komputer:</span>
              <span>{host}</span>
              <span>Kod operacji:</span>
              <span>Informacje</span>
              <span />
              <span />
            </div>
          </>
        ) : (
          <pre className="ev-xml">{`- System\n   - Provider [ Name] ${e.source}\n   - EventID ${e.id}\n     Level 4\n     TimeCreated [ SystemTime] ${new Date(e.time).toISOString()}\n     Channel ${e.log}\n     Computer ${host}`}</pre>
        )}
      </div>
    </div>
  )
}

function EvProps({ e, host, onClose }: { e: Ev; host: string; onClose: () => void }) {
  return (
    <Dlg title={`Właściwości zdarzenia — Zdarzenie ${e.id}, ${e.source.replace(/\.$/, '')}`} width={620} help={false} onEsc={onClose} onEnter={onClose} buttons={<><DBtn>Kopiuj</DBtn><span className="mm-flex" /><DBtn def onClick={onClose}>Zamknij</DBtn></>}>
      <EvBody e={e} host={host} />
    </Dlg>
  )
}

/** eventvwr.msc */
export function EventViewerApp(_p: WinProps) {
  const [node, setNode] = useState('ev')
  const ev = useEventViewer(node)
  return (
    <Mmc title="Podgląd zdarzeń" nodes={EV_TREE(0)} cur={node} onNode={setNode} actions={ev.actions}>
      {ev.center}
    </Mmc>
  )
}
