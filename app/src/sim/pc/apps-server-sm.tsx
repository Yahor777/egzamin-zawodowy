// Windows Server 2022: Menedżer serwera (Server Manager) — header bar, navigation, Pulpit nawigacyjny,
// Serwer lokalny, Wszystkie serwery, role pages, Usługi plików i magazynowania (Serwery/Woluminy/Dyski/Pule magazynu/Udziały).
// Layout, colours and texts follow the Polish Windows Server 2022; the data comes from the simulated server state.
import { useState, type ReactNode } from 'react'
import { NewShareWizard } from './apps-files'
import { disksOf, fmtMB, volUsed, volumes } from './disk'
import { IcCircleArrow, IcCircleRefresh, IcExpandCircle, IcFlag, IcInfoSmall, IcLens, IcListOpts, IcSaveQuery, IcSmNav, IcUpOk, IcWarnSmall } from './icons-srv'
import { OS_NAME, ROLES, serverTools, srv } from './server'
import { allSvcStates, type SvcState } from './services'
import { removeShare, userShares } from './smb'
import { useMsg, usePc, type MenuItem, type WinProps } from './ui'
import './srv-mgr.css'

const START_TXT: Record<string, string> = { auto: 'Automatycznie', delayed: 'Automatycznie (opóźnione uruchomienie)', demand: 'Ręcznie', disabled: 'Wyłączona' }
const FS_PAGES: [string, string, number][] = [
  ['FS', 'Serwery', 0],
  ['FS:vol', 'Woluminy', 0],
  ['FS:disk', 'Dyski', 1],
  ['FS:pool', 'Pule magazynu', 1],
  ['FS:shares', 'Udziały', 0],
  ['FS:iscsi', 'iSCSI', 0],
  ['FS:wf', 'Foldery robocze', 0],
]
/** services shown on a role page */
function roleServices(all: SvcState[], role: string): SvcState[] {
  if (role === 'local' || role === 'all') return all
  if (role === 'FS') return all.filter((s) => ['LanmanServer', 'LanmanWorkstation', 'SrmSvc', 'SrmReports', 'smphost', 'ShellHWDetection'].includes(s.def.name))
  if (role === 'ADDS') return all.filter((s) => s.def.dc || s.def.role === 'ADDS' || ['Netlogon', 'W32Time', 'Dfs', 'DFSR', 'NTDS', 'ADWS', 'kdc', 'IsmServ'].includes(s.def.name))
  if (role === 'IIS') return all.filter((s) => s.def.role === 'IIS' || s.def.role?.startsWith('Web'))
  return all.filter((s) => s.def.role === role)
}
const pad = (n: number) => String(n).padStart(2, '0')
const stamp = (d: Date) => `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`

export function ServerManager({ arg, setArg }: WinProps) {
  const api = usePc()
  const st = api.state
  const v = srv(st)
  const [msg, show] = useMsg()
  const [notif, setNotif] = useState(false)
  const [ie, setIe] = useState(true)
  const [ieAsk, setIeAsk] = useState(false)
  const [newShare, setNewShare] = useState(false)
  const [hist, setHist] = useState<{ back: string[]; fwd: string[] }>({ back: [], fwd: [] })
  const [wTab, setWTab] = useState<'qs' | 'new' | 'more'>('qs')
  const [hideWelcome, setHideWelcome] = useState(false)
  const page = arg || 'dash'
  const host = st.hostname.toUpperCase()
  const roles = ROLES.filter((r) => v.roles.includes(r.id) && r.id !== 'FS')
  const navRoles = [...roles.map((r) => ({ id: r.id, label: r.id === 'ADDS' ? 'Usługi AD DS' : r.nav })), { id: 'FS', label: 'Usługi plików i magazynowania' }].sort((a, b) => a.label.localeCompare(b.label, 'pl'))
  const domain = v.domain
  const pend = v.pending.length
  const isFs = page === 'FS' || page.startsWith('FS:')
  const svcs = allSvcStates(st)
  const go = (p: string) => {
    if (p === page) return
    setHist((h) => ({ back: [...h.back, page], fwd: [] }))
    setArg(p)
    setNotif(false)
  }
  const back = () => {
    const p = hist.back[hist.back.length - 1]
    if (p === undefined) return
    setHist((h) => ({ back: h.back.slice(0, -1), fwd: [page, ...h.fwd] }))
    setArg(p)
  }
  const fwd = () => {
    const p = hist.fwd[0]
    if (p === undefined) return
    setHist((h) => ({ back: [...h.back, page], fwd: h.fwd.slice(1) }))
    setArg(p)
  }

  const menu = (e: React.MouseEvent, items: MenuItem[]) => {
    const r = e.currentTarget.getBoundingClientRect()
    api.menuAt(r.left, r.bottom, items)
  }
  const menuRight = (e: React.MouseEvent, items: MenuItem[]) => {
    const r = e.currentTarget.getBoundingClientRect()
    api.menuAt(r.right - 200, r.bottom, items)
  }
  const only = () => void show('Menedżer serwera', 'W tym ćwiczeniu jest dostępny tylko serwer lokalny.', 'info')
  const tools = serverTools(st)
  const toolItem = (t: (typeof tools)[number]): MenuItem => ({ label: t.label, onClick: () => (t.app ? api.open(t.app, t.arg) : api.open('mmcstub', t.label)) })
  const manage: MenuItem[] = [
    { label: 'Dodaj role i funkcje', onClick: () => api.open('srvroles') },
    { label: 'Usuń role i funkcje', onClick: () => void show('Menedżer serwera', 'Kreator usuwania ról i funkcji jest niedostępny w symulatorze.', 'info') },
    { label: 'Dodaj serwery', onClick: only },
    { label: 'Utwórz grupę serwerów', onClick: only },
    { label: 'Właściwości Menedżera serwera', onClick: () => void show('Właściwości Menedżera serwera', 'Okres odświeżania: 10 minut.\nNie uruchamiaj Menedżera serwera automatycznie podczas logowania: wyłączone.', 'info') },
  ]
  const view: MenuItem[] = [{ label: 'Pokaż kafelek Zapraszamy', onClick: () => setHideWelcome(false), disabled: !hideWelcome }]
  const help: MenuItem[] = [
    { label: 'Pomoc Menedżera serwera', onClick: () => void show('Pomoc', 'Pomoc online nie jest dostępna w symulatorze.', 'info') },
    { label: 'Witryna TechCenter systemu Windows Server', disabled: true },
    { label: 'Fora TechNet dotyczące Menedżera serwera', disabled: true },
    { label: 'Prześlij opinię do firmy Microsoft', disabled: true },
    { sep: true },
    { label: 'Menedżer serwera — informacje', onClick: () => void show('Menedżer serwera — informacje', `Menedżer serwera\nWersja: 10.0.20348.1\n${OS_NAME}`, 'info') },
  ]
  const crumbs: string[] = page === 'dash' ? ['Pulpit nawigacyjny'] : page === 'local' ? ['Serwer lokalny'] : page === 'all' ? ['Wszystkie serwery'] : isFs ? ['Usługi plików i magazynowania', FS_PAGES.find((f) => f[0] === page)?.[1] ?? 'Serwery'] : [navRoles.find((r) => r.id === page)?.label ?? 'Role']
  const ip = st.adapters.map((a) => a.lease?.ip || a.ip).filter(Boolean).join(',') || '169.254.0.10'

  // ---- tiles of the dashboard
  const stoppedAuto = (role: string) => roleServices(svcs, role).filter((s) => (s.start === 'auto' || s.start === 'delayed') && !s.run && s.def.name !== 'RemoteAccess' && !['gupdate', 'sppsvc', 'MapsBroker', 'edgeupdate', 'RemoteRegistry', 'WbioSrvc', 'tiledatamodelsvc'].includes(s.def.name)).length
  const tile = (id: string, label: string, kind: string) => {
    const bad = stoppedAuto(id)
    return (
      <div key={id} className={`sm-tile ${bad ? 'bad' : ''}`}>
        <button className="sm-tile-h" onClick={() => go(id === 'FS' ? 'FS' : id)}>
          <span className="sm-tile-ic">
            <IcSmNav kind={kind} size={22} />
          </span>
          <b>{label}</b>
          <span className="sm-tile-n">1</span>
        </button>
        <ul>
          <li>
            <IcUpOk size={16} /> Łatwość zarządzania
          </li>
          <li>Zdarzenia</li>
          <li className={bad ? 'red' : ''} onClick={bad ? () => go(id) : undefined}>
            Usługi{bad ? <span className="sm-cnt">{bad}</span> : null}
          </li>
          <li>Wydajność</li>
          <li>Wyniki BPA</li>
        </ul>
      </div>
    )
  }

  // ---- shared sections (ZDARZENIA, USŁUGI, BPA, WYDAJNOŚĆ, ROLE I FUNKCJE)
  const now = new Date()
  const ago = (min: number) => stamp(new Date(now.getTime() - min * 60000))
  const events: string[][] = (
    page === 'ADDS'
      ? [
          ['4013', 'Ostrzeżenie', 'Microsoft-Windows-DNS-Server-Service', 'DNS Server', ago(3)],
          ['3041', 'Ostrzeżenie', 'Microsoft-Windows-ActiveDirectory_DomainService', 'Directory Service', ago(4)],
          ['2886', 'Ostrzeżenie', 'Microsoft-Windows-ActiveDirectory_DomainService', 'Directory Service', ago(4)],
          ['1463', 'Ostrzeżenie', 'Microsoft-Windows-ActiveDirectory_DomainService', 'Directory Service', ago(5)],
        ]
      : page === 'DNS'
        ? [['4013', 'Ostrzeżenie', 'Microsoft-Windows-DNS-Server-Service', 'DNS Server', ago(3)]]
        : page === 'DHCP'
          ? [['1056', 'Ostrzeżenie', 'Microsoft-Windows-DHCP-Server', 'System', ago(6)]]
          : page === 'local' || page === 'all' || page === 'FS'
            ? [
                ['10016', 'Błąd', 'Microsoft-Windows-DistributedCOM', 'System', ago(8)],
                ['134', 'Ostrzeżenie', 'Microsoft-Windows-Time-Service', 'System', ago(11)],
                ['7023', 'Błąd', 'Service Control Manager', 'System', ago(12)],
              ]
            : []
  ).map((e) => [host, ...e])
  const roleSvcs = roleServices(svcs, isFs ? 'FS' : page)
  const filterBar = (
    <div className="sm-fbar">
      <span className="sm-filter">
        <input placeholder="Filtr" aria-label="Filtr" />
        <IcLens size={14} />
      </span>
      <button className="sm-qb" aria-label="Kryteria" onClick={(e) => menu(e, [{ label: 'Dodaj kryteria', disabled: true }])}>
        <IcListOpts /> <i className="sm-tri" />
      </button>
      <button className="sm-qb" aria-label="Zapisane zapytania" onClick={(e) => menu(e, [{ label: 'Zapisz zapytanie', disabled: true }])}>
        <IcSaveQuery /> <i className="sm-tri" />
      </button>
      <span className="sm-fgrow" />
      <span className="sm-exp" aria-hidden="true">
        <IcExpandCircle />
      </span>
    </div>
  )
  const section = (title: string, sub: string, body: ReactNode, tasks: MenuItem[] = [{ label: 'Odśwież', onClick: () => {} }], ic?: ReactNode) => (
    <section className="sm-sec" aria-label={title}>
      <div className="sm-sec-h">
        {ic && <span className="sm-sec-ic">{ic}</span>}
        <div>
          <h3>{title}</h3>
          <span>{sub}</span>
        </div>
        <button className="sm-tasks" onClick={(e) => menuRight(e, tasks)}>
          ZADANIA <i className="sm-tri" />
        </button>
      </div>
      {body}
    </section>
  )
  const table = (cols: string[], rows: ReactNode[][], opts?: { sel?: number; onSel?: (i: number) => void; onMenu?: (i: number, e: React.MouseEvent) => void; group?: string; empty?: string; widths?: number[] }) => (
    <div className="sm-tbox">
      {filterBar}
      <div className="sm-tscroll">
        <table className="sm-tbl">
          <colgroup>{cols.map((c, i) => <col key={c} style={opts?.widths?.[i] ? { width: opts.widths[i] } : undefined} />)}</colgroup>
          <thead>
            <tr>
              {cols.map((c) => (
                <th key={c}>{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {opts?.group && (
              <tr className="sm-grp">
                <td colSpan={cols.length}>
                  <span className="sm-grp-t">◢</span> {opts.group}
                </td>
              </tr>
            )}
            {rows.map((r, i) => (
              <tr key={i} className={opts?.sel === i ? 'sel' : ''} onClick={() => opts?.onSel?.(i)} onContextMenu={(e) => (e.preventDefault(), opts?.onMenu?.(i, e))} onDoubleClick={(e) => opts?.onMenu?.(i, e)}>
                {r.map((c, k) => (
                  <td key={k}>{c}</td>
                ))}
              </tr>
            ))}
            {!rows.length && (
              <tr className="sm-empty">
                <td colSpan={cols.length}>{opts?.empty ?? 'Brak elementów do wyświetlenia.'}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
  const evSec = section('ZDARZENIA', `Wszystkie zdarzenia | Razem: ${events.length}`, table(['Nazwa serwera', 'Identyfikator', 'Ważność', 'Źródło', 'Dziennik', 'Data i godzina'], events, { widths: [110, 90, 90, 0, 140, 150] }), [
    { label: 'Konfiguruj dane zdarzeń', disabled: true },
    { label: 'Odśwież', onClick: () => {} },
  ])
  const svcSec = section(
    'USŁUGI',
    `Wszystkie usługi | Razem: ${roleSvcs.length}`,
    table(
      ['Nazwa serwera', 'Nazwa wyświetlana', 'Nazwa usługi', 'Stan', 'Typ uruchomienia'],
      roleSvcs.map((s) => [host, s.def.display, s.def.name, s.paused ? 'Wstrzymana' : s.run ? 'Uruchomiona' : 'Zatrzymana', START_TXT[s.start]]),
      {
        widths: [110, 0, 130, 100, 200],
        onMenu: (_i, e) => api.menuAt(e.clientX, e.clientY, [
          { label: 'Uruchom usługi', onClick: () => api.open('services') },
          { label: 'Zatrzymaj usługi', onClick: () => api.open('services') },
          { label: 'Uruchom ponownie usługi', onClick: () => api.open('services') },
          { label: 'Wstrzymaj usługi', disabled: true },
          { label: 'Wznów usługi', disabled: true },
        ]),
      },
    ),
    [{ label: 'Pokaż wszystkie usługi', onClick: () => api.open('services') }, { label: 'Odśwież', onClick: () => {} }],
  )
  const bpaSec = section(
    'ANALIZATOR NAJLEPSZYCH ROZWIĄZAŃ',
    'Ostrzeżenia lub błędy | 0 z 0 łącznie',
    <div className="sm-tbox">
      {filterBar}
      <div className="sm-yellow">Analizator najlepszych rozwiązań nie został uruchomiony na tym serwerze. Aby uruchomić skanowanie, wybierz polecenie Rozpocznij skanowanie BPA z menu Zadania.</div>
    </div>,
    [{ label: 'Rozpocznij skanowanie BPA', onClick: () => void show('Analizator najlepszych rozwiązań', 'Skanowanie BPA nie jest dostępne w symulatorze.', 'info') }],
  )
  const perfSec = section(
    'WYDAJNOŚĆ',
    'Wszystkie liczniki wydajności | Razem: 0',
    <div className="sm-tbox">
      {filterBar}
      <div className="sm-tscroll">
        <table className="sm-tbl">
          <thead>
            <tr>
              <th>Nazwa serwera</th>
              <th>Stan licznika</th>
              <th>Pierwsze wystąpienie</th>
              <th>Typ alertu</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{host}</td>
              <td>Wyłączone</td>
              <td />
              <td />
            </tr>
          </tbody>
        </table>
      </div>
    </div>,
    [{ label: 'Uruchom liczniki wydajności', disabled: true }, { label: 'Konfiguruj alerty wydajności', disabled: true }],
  )
  const rf = [
    ...ROLES.filter((r) => v.roles.includes(r.id) || r.id === 'FS').flatMap((r) => [[host, r.name, 'Rola', r.name], ...(r.sub ?? []).filter((q) => v.roles.includes(q.id) || (r.id === 'FS' && ['FS-FileServer', 'Storage-Services'].includes(q.id))).map((q) => [host, q.name, 'Usługa roli', `${r.name}\\${q.name}`])]),
    ...[['.NET Framework 4.8', 'Funkcja', 'Funkcje programu .NET Framework 4.8\\.NET Framework 4.8'], ['Windows Defender Antivirus', 'Funkcja', 'Funkcje usługi Windows Defender\\Windows Defender Antivirus'], ['Windows PowerShell 5.1', 'Funkcja', 'Windows PowerShell\\Windows PowerShell 5.1'], ['Obsługa udostępniania plików SMB 1.0/CIFS', 'Funkcja', 'Obsługa udostępniania plików SMB 1.0/CIFS'], ['Klient programu WoW64', 'Funkcja', 'Klient programu WoW64']].map((x) => [host, ...x]),
  ]
  const rfSec = section('ROLE I FUNKCJE', `Wszystkie role i funkcje | Razem: ${rf.length}`, table(['Nazwa serwera', 'Nazwa', 'Typ', 'Ścieżka'], rf, { widths: [110, 0, 100, 0] }), [
    { label: 'Dodaj role i funkcje', onClick: () => api.open('srvroles') },
    { label: 'Usuń role i funkcje', disabled: true },
    { label: 'Odśwież', onClick: () => {} },
  ])
  const serversSec = (title = 'SERWERY') =>
    section(
      title,
      'Wszystkie serwery | Razem: 1',
      table(['Nazwa serwera', 'Adres IPv4', 'Łatwość zarządzania', 'Ostatnia aktualizacja', 'Aktywacja systemu Windows'], [[host, ip, 'Online - liczniki wydajności nie zostały uruchomione', stamp(now), '00454-60000-00001-AA763 (Aktywowano)']], {
        sel: 0,
        widths: [120, 140, 0, 150, 0],
        onMenu: (_i, e) =>
          api.menuAt(e.clientX, e.clientY, [
            { label: 'Dodaj role i funkcje', onClick: () => api.open('srvroles') },
            { label: 'Zamknij serwer lokalny', disabled: true },
            { label: 'Zarządzanie komputerem', onClick: () => api.open('compmgmt') },
            { label: 'Połączenie pulpitu zdalnego', disabled: true },
            { label: 'Windows PowerShell', onClick: () => api.open('cmd', 'ps') },
            { label: 'Konfiguruj tworzenie zespołu kart interfejsu sieciowego', disabled: true },
            { label: 'Zarządzaj jako…', disabled: true },
            { label: 'Uruchom liczniki wydajności', disabled: true },
            { label: 'Odśwież', onClick: () => {} },
            { label: 'Kopiuj', disabled: true },
          ]),
      }),
      [{ label: 'Dodaj serwery', onClick: only }, { label: 'Odśwież', onClick: () => {} }],
    )

  // ---- Serwer lokalny: WŁAŚCIWOŚCI
  const link = (val: ReactNode, onClick?: () => void) =>
    onClick ? (
      <button className="sm-plink" onClick={onClick}>
        {val}
      </button>
    ) : (
      <span className="sm-pval">{val}</span>
    )
  const fw = st.firewall
  const fwText = domain ? `Domena: ${fw?.domain === false ? 'Wyłączone' : 'Włączone'}` : `Publiczne: ${fw?.public === false ? 'Wyłączone' : 'Włączone'}`
  const adapterVal = (a: (typeof st.adapters)[number]) =>
    a.dhcp ? (
      <>
        {link(a.lease ? `${a.lease.ip}` : 'Adres IPv4 przypisany przez protokół DHCP', () => api.open('control', 'ncpa'))}, {link('Protokół IPv6 włączony', () => api.open('control', 'ncpa'))}
      </>
    ) : (
      <>
        {link(a.ip || 'Nie połączono', () => api.open('control', 'ncpa'))}, {link('Protokół IPv6 włączony', () => api.open('control', 'ncpa'))}
      </>
    )
  const totalDisk = disksOf(st).reduce((n, d) => n + d.size, 0)
  const props: [string, ReactNode][][] = [
    [
      ['Nazwa komputera', link(host, () => api.open('sysdm'))],
      [domain ? 'Domena' : 'Grupa robocza', link(domain ? domain.name : (st.workgroup ?? 'WORKGROUP'), () => api.open('sysdm'))],
    ],
    [
      ['Zapora Microsoft Defender', link(fwText, () => api.open('control', 'fw'))],
      ['Zdalne zarządzanie', link('Włączone', () => void show('Konfigurowanie zdalnego zarządzania', 'Zdalne zarządzanie tym serwerem z innych komputerów jest włączone.', 'info'))],
      ['Pulpit zdalny', link('Wyłączone', () => api.open('sysdm'))],
      ['Tworzenie zespołu kart interfejsu sieciowego', link('Wyłączone', () => void show('Tworzenie zespołu kart interfejsu sieciowego', 'Tworzenie zespołu kart nie jest dostępne w symulatorze.', 'info'))],
      ...st.adapters.map((a): [string, ReactNode] => [a.name, adapterVal(a)]),
    ],
    [
      ['Wersja systemu operacyjnego', link('Microsoft Windows Server 2022 Standard Evaluation')],
      ['Informacje o sprzęcie', link('innotek GmbH VirtualBox')],
    ],
  ]
  const props2: [string, ReactNode][][] = [
    [
      ['Ostatnie instalowanie aktualizacji', link('Nigdy', () => api.open('settings', 'update'))],
      ['Windows Update', link('Pobieraj aktualizacje tylko przy użyciu usługi Windows Update', () => api.open('settings', 'update'))],
      ['Ostatnie sprawdzenie dostępności aktualizacji', link('Nigdy', () => api.open('settings', 'update'))],
    ],
    [
      ['Program antywirusowy Microsoft Defender', link('Ochrona w czasie rzeczywistym: Włączone', () => api.open('settings', 'system'))],
      ['Opinie i diagnostyka', link('Ustawienia', () => api.open('settings', 'system'))],
      ['Konfiguracja zwiększonych zabezpieczeń programu IE', link(ie ? 'Włączone' : 'Wyłączone', () => setIeAsk(true))],
      ['Strefa czasowa', link('(UTC+01:00) Sarajewo, Skopie, Warszawa, Zagrzeb', () => api.open('settings', 'time'))],
      ['Identyfikator produktu', link('00454-60000-00001-AA763 (aktywowano)', () => api.open('settings', 'about'))],
    ],
    [
      ['Procesory', link('Intel(R) Core(TM) i5-10400 CPU @ 2.90GHz')],
      ['Zainstalowana pamięć (RAM)', link('4 GB')],
      ['Całkowite miejsce na dysku', link(fmtMB(totalDisk))],
    ],
  ]

  // ---- navigation
  const navItems: [string, string, string][] = [
    ['dash', 'Pulpit nawigacyjny', 'dash'],
    ['local', 'Serwer lokalny', 'local'],
    ['all', 'Wszystkie serwery', 'all'],
    ...navRoles.map((r): [string, string, string] => [r.id, r.label, r.id]),
  ]

  return (
    <div className={`smgr ${api.compact ? 'compact' : ''}`}>
      <header className="sm-head">
        <div className="sm-hl">
          <button className="sm-circ" aria-label="Wstecz" title="Wstecz" disabled={!hist.back.length} onClick={back}>
            <IcCircleArrow dir="left" size={34} />
          </button>
          <button className="sm-circ small" aria-label="Dalej" title="Dalej" disabled={!hist.fwd.length} onClick={fwd}>
            <IcCircleArrow dir="right" size={26} />
          </button>
          <button className="sm-hdd" aria-label="Ostatnie strony" onClick={(e) => menu(e, [...hist.back].reverse().slice(0, 8).map((p) => ({ label: p === 'dash' ? 'Pulpit nawigacyjny' : p === 'local' ? 'Serwer lokalny' : p === 'all' ? 'Wszystkie serwery' : (navRoles.find((r) => r.id === p)?.label ?? FS_PAGES.find((f) => f[0] === p)?.[1] ?? p), onClick: () => go(p) })))}>
            <i className="sm-tri w" />
          </button>
          <h1 className="sm-crumb">
            <span>Menedżer serwera</span>
            {crumbs.map((c) => (
              <span key={c}>
                <i className="sm-crumb-arr" aria-hidden="true" />
                {c}
              </span>
            ))}
          </h1>
        </div>
        <div className="sm-hr">
          <button className="sm-hdd" aria-label="Pokaż listę" onClick={(e) => menuRight(e, [{ label: 'Odśwież', onClick: () => {} }])}>
            <i className="sm-tri w" />
          </button>
          <button className="sm-circ" aria-label="Odśwież „" title="Odśwież" onClick={() => setNotif(false)}>
            <IcCircleRefresh size={26} />
          </button>
          <span className="sm-bar" aria-hidden="true" />
          <button className={`sm-flagb ${notif ? 'on' : ''}`} aria-label="Powiadomienia" title="Powiadomienia" onClick={() => setNotif((n) => !n)}>
            <IcFlag size={28} />
            {pend > 0 && (
              <span className="sm-flag-warn" aria-label="Konfiguracja po wdrożeniu">
                <IcWarnSmall size={18} />
              </span>
            )}
            {pend === 0 && v.roles.length > 0 && <span className="sm-flag-n">{Math.min(9, v.roles.length)}</span>}
          </button>
          <nav className="sm-menus" aria-label="Menu">
            <button onClick={(e) => menuRight(e, manage)}>Zarządzaj</button>
            <button onClick={(e) => menuRight(e, tools.map(toolItem))}>Narzędzia</button>
            <button onClick={(e) => menuRight(e, view)}>Widok</button>
            <button onClick={(e) => menuRight(e, help)}>Pomoc</button>
          </nav>
        </div>
      </header>

      <div className="sm-body">
        <nav className={`sm-nav ${isFs ? 'narrow' : ''}`} aria-label="Nawigacja Menedżera serwera">
          {navItems.map(([id, label, kind]) => {
            const on = id === 'FS' ? isFs : page === id
            return (
              <button key={id} className={on ? 'on' : ''} onClick={() => go(id)} title={label} aria-label={label}>
                <span className="sm-nav-ic">
                  <IcSmNav kind={kind} />
                </span>
                <span className="sm-nav-t">{label}</span>
                {id === 'FS' && <i className="sm-nav-arr" aria-hidden="true" />}
              </button>
            )
          })}
        </nav>
        {isFs && (
          <nav className="sm-subnav" aria-label="Usługi plików i magazynowania">
            {FS_PAGES.map(([id, label, ind]) => (
              <button key={id} className={page === id ? 'on' : ''} style={ind ? { paddingLeft: 30 } : undefined} onClick={() => go(id)}>
                {label}
              </button>
            ))}
          </nav>
        )}

        <main className="sm-main">
          {notif && (
            <div className="sm-notif" role="dialog" aria-label="Powiadomienia">
              {pend === 0 && v.roles.length === 0 && <p className="sm-n-none">Brak powiadomień</p>}
              {(
                [
                  ['ADDS', `Wymagana konfiguracja dla Usługi domenowe Active Directory na ${host}`, 'Podnieś poziom tego serwera do poziomu kontrolera domeny', 'srvpromote'],
                  ['DHCP', `Wymagana konfiguracja dla Serwer DHCP na ${host}`, 'Dokończ konfigurację serwera DHCP', 'srvdhcpcfg'],
                  ['RAS', `Wymagana konfiguracja dla Dostęp zdalny na ${host}`, 'Otwórz Kreatora wprowadzenia', 'rrasgs'],
                ] as const
              )
                .filter(([id]) => v.pending.includes(id))
                .map(([id, text, act, app]) => (
                  <div key={id} className="sm-n">
                    <IcWarnSmall size={18} />
                    <div>
                      <b>Konfiguracja po wdrożeniu</b>
                      <span className="sm-n-bar" />
                      <p>{text}</p>
                      <button
                        className="sm-n-link"
                        onClick={() => {
                          setNotif(false)
                          api.open(app)
                        }}
                      >
                        {act}
                      </button>
                    </div>
                  </div>
                ))}
              {v.roles.length > 0 && (
                <div className="sm-n">
                  <IcInfoSmall size={18} />
                  <div>
                    <b>Instalacja funkcji</b>
                    <span className="sm-n-bar full" />
                    <p>{pend ? `Wymagana jest konfiguracja. Instalacja na serwerze ${host} powiodła się.` : `Instalacja na serwerze ${host} powiodła się.`}</p>
                    <button
                      className="sm-n-link"
                      onClick={() => {
                        setNotif(false)
                        api.open('srvroles')
                      }}
                    >
                      Dodaj role i funkcje
                    </button>
                  </div>
                </div>
              )}
              <button className="sm-n-det" onClick={() => setNotif(false)}>
                Szczegóły zadania
              </button>
            </div>
          )}

          {page === 'dash' && (
            <div className="sm-pane">
              {!hideWelcome && (
                <>
                  <h2 className="sm-h2">MENEDŻER SERWERA — ZAPRASZAMY!</h2>
                  <div className="sm-welcome">
                    <div className="sm-w-side">
                      <button className={`a ${wTab === 'qs' ? 'on' : ''}`} onClick={() => setWTab('qs')}>
                        SZYBKI START
                      </button>
                      <button className={`b ${wTab === 'new' ? 'on' : ''}`} onClick={() => setWTab('new')}>
                        CO NOWEGO
                      </button>
                      <button className={`c ${wTab === 'more' ? 'on' : ''}`} onClick={() => setWTab('more')}>
                        DOWIEDZ SIĘ WIĘCEJ
                      </button>
                    </div>
                    <div className="sm-w-main">
                      {wTab === 'qs' && (
                        <>
                          <button className="sm-qs big" onClick={() => go('local')}>
                            <span className="sm-qs-n">1</span>Konfiguruj ten serwer lokalny
                          </button>
                          <div className="sm-qs-list">
                            <button className="sm-qs" onClick={() => api.open('srvroles')}>
                              <span className="sm-qs-n">2</span>Dodaj role i funkcje
                            </button>
                            <button className="sm-qs" onClick={only}>
                              <span className="sm-qs-n">3</span>Dodaj inne serwery do zarządzania
                            </button>
                            <button className="sm-qs" onClick={only}>
                              <span className="sm-qs-n">4</span>Utwórz grupę serwerów
                            </button>
                            <button className="sm-qs" onClick={() => void show('Menedżer serwera', 'Usługi w chmurze nie są dostępne w symulatorze.', 'info')}>
                              <span className="sm-qs-n">5</span>Połącz ten serwer z usługami w chmurze
                            </button>
                          </div>
                        </>
                      )}
                      {wTab === 'new' && (
                        <div className="sm-qs-list">
                          <span className="sm-qs plain">Zarządzaj serwerem przy użyciu centrum administracyjnego systemu Windows</span>
                        </div>
                      )}
                      {wTab === 'more' && (
                        <div className="sm-qs-list">
                          <span className="sm-qs plain">Dowiedz się więcej o Menedżerze serwera</span>
                        </div>
                      )}
                      <button className="sm-hide" onClick={() => setHideWelcome(true)}>
                        Ukryj
                      </button>
                    </div>
                  </div>
                </>
              )}
              <h2 className="sm-h2 sm-mt">ROLE I GRUPY SERWERÓW</h2>
              <p className="sm-sub">
                Role: {roles.length + 1} | Grupy serwerów: 1 | Łączna liczba serwerów: 1
              </p>
              <div className="sm-tiles">
                {navRoles.map((r) => tile(r.id, r.label, r.id))}
                {tile('local', 'Serwer lokalny', 'local')}
                {tile('all', 'Wszystkie serwery', 'all')}
              </div>
            </div>
          )}

          {page === 'local' && (
            <div className="sm-pane">
              <section className="sm-sec" aria-label="WŁAŚCIWOŚCI">
                <div className="sm-sec-h">
                  <span className="sm-sec-ic big">
                    <IcSmNav kind="local" size={30} />
                  </span>
                  <div>
                    <h3>WŁAŚCIWOŚCI</h3>
                    <span>Dla {host}</span>
                  </div>
                  <button
                    className="sm-tasks"
                    onClick={(e) =>
                      menuRight(e, [
                        { label: 'Dodaj role i funkcje', onClick: () => api.open('srvroles') },
                        { label: 'Usuń role i funkcje', disabled: true },
                        { label: 'Odśwież', onClick: () => {} },
                      ])
                    }
                  >
                    ZADANIA <i className="sm-tri" />
                  </button>
                </div>
                <div className="sm-props">
                  <div className="sm-props-in">
                    {[props, props2].map((col, ci) => (
                      <dl key={ci} className="sm-pcol">
                        {col.map((grp, gi) => (
                          <div key={gi} className="sm-pgrp">
                            {grp.map(([k, val]) => (
                              <div className="sm-prow" key={k}>
                                <dt>{k}</dt>
                                <dd>{val}</dd>
                              </div>
                            ))}
                          </div>
                        ))}
                      </dl>
                    ))}
                  </div>
                </div>
              </section>
              {evSec}
              {svcSec}
              {bpaSec}
              {perfSec}
              {rfSec}
            </div>
          )}

          {page === 'all' && (
            <div className="sm-pane">
              {serversSec()}
              {evSec}
              {svcSec}
              {bpaSec}
              {perfSec}
              {rfSec}
            </div>
          )}

          {navRoles.some((r) => r.id === page) && page !== 'FS' && (
            <div className="sm-pane">
              {serversSec()}
              {evSec}
              {svcSec}
              {bpaSec}
              {perfSec}
              {rfSec}
            </div>
          )}

          {page === 'FS' && (
            <div className="sm-pane">
              {serversSec()}
              {evSec}
              {svcSec}
              {bpaSec}
            </div>
          )}

          {page === 'FS:vol' && (
            <div className="sm-pane">
              {section(
                'WOLUMINY',
                `Wszystkie woluminy | Razem: ${volumes(st).filter((x) => x.p.fs).length}`,
                table(
                  ['Wolumin', 'Stan', 'Aprowizacja', 'Pojemność', 'Wolne miejsce', 'Procent użycia', 'Etykieta systemu plików'],
                  volumes(st)
                    .filter((x) => x.p.fs)
                    .map((x) => {
                      const used = volUsed(st, x.p)
                      const pct = Math.min(100, Math.round((used / x.p.size) * 100))
                      return [x.p.letter ? `${x.p.letter}:` : `\\\\?\\Volume{${x.d}${x.i}…}\\`, '', 'Stała', fmtMB(x.p.size), fmtMB(Math.max(0, x.p.size - used)), <span className="sm-pct" key="p"><i style={{ width: `${pct}%` }} />{pct}%</span>, x.p.label ?? '']
                    }),
                  { group: `${host} (${volumes(st).filter((x) => x.p.fs).length})`, widths: [140, 60, 90, 90, 100, 130, 0] },
                ),
                [{ label: 'Nowy wolumin…', onClick: () => api.open('diskmgmt') }, { label: 'Odśwież', onClick: () => {} }],
                <IcSmNav kind="FS" size={26} />,
              )}
            </div>
          )}

          {page === 'FS:disk' && (
            <div className="sm-pane">
              {section(
                'DYSKI',
                `Wszystkie dyski | Razem: ${disksOf(st).length}`,
                table(
                  ['Numer', 'Wirtualny dysk', 'Stan', 'Pojemność', 'Nieprzydzielone', 'Partycja', 'Tylko do odczytu', 'Typ magistrali', 'Nazwa'],
                  disksOf(st).map((d, i) => {
                    const used = d.parts.reduce((n, p) => n + p.size, 0)
                    return [String(i), '', d.offline ? 'Offline' : 'Online', fmtMB(d.size), fmtMB(Math.max(0, d.size - used)), d.style ? d.style.toUpperCase() : 'Nieznana', '', 'SATA', 'VBOX HARDDISK']
                  }),
                  { group: `${host} (${disksOf(st).length})`, widths: [60, 100, 70, 90, 110, 80, 110, 100, 0] },
                ),
                [{ label: 'Nowa pula magazynu…', disabled: true }, { label: 'Odśwież', onClick: () => {} }],
              )}
            </div>
          )}

          {page === 'FS:pool' && (
            <div className="sm-pane">
              {section(
                'PULE MAGAZYNU',
                'Pule magazynu | Razem: 1',
                table(['Nazwa', 'Typ', 'Zarządzane przez', 'Dostępne dla', 'Pojemność z możliwością odczytu i zapisu', 'Pojemność'], [['Primordial', 'Dostępne dyski', host, host, '', fmtMB(totalDisk)]], { group: `Miejsca do magazynowania (1)` }),
                [{ label: 'Nowa pula magazynu…', disabled: true }, { label: 'Odśwież', onClick: () => {} }],
              )}
            </div>
          )}

          {page === 'FS:shares' && <SharesPage host={host} onNew={() => setNewShare(true)} section={section} table={table} />}

          {(page === 'FS:iscsi' || page === 'FS:wf') && (
            <div className="sm-pane">
              {section(
                page === 'FS:iscsi' ? 'DYSKI WIRTUALNE ISCSI' : 'FOLDERY ROBOCZE',
                page === 'FS:iscsi' ? 'Wszystkie dyski wirtualne iSCSI | Razem: 0' : 'Wszystkie foldery robocze | Razem: 0',
                <div className="sm-tbox">
                  <p className="sm-center">{page === 'FS:iscsi' ? 'Aby utworzyć dysk wirtualny iSCSI, zainstaluj usługę roli Serwer docelowy iSCSI.' : 'Aby utworzyć udział synchronizacji dla folderów roboczych, zainstaluj usługę roli Foldery robocze.'}</p>
                  <button className="sm-center sm-plink" onClick={() => api.open('srvroles')}>
                    Uruchom Kreatora dodawania ról i funkcji
                  </button>
                </div>,
              )}
            </div>
          )}
        </main>
      </div>
      {newShare && <NewShareWizard onClose={() => setNewShare(false)} />}
      {ieAsk && <IeEscDialog on={ie} onOk={(x) => (setIe(x), setIeAsk(false))} onCancel={() => setIeAsk(false)} />}
      {msg}
    </div>
  )
}

type SectionFn = (title: string, sub: string, body: ReactNode, tasks?: MenuItem[], ic?: ReactNode) => ReactNode
type TableFn = (cols: string[], rows: ReactNode[][], opts?: { sel?: number; onSel?: (i: number) => void; onMenu?: (i: number, e: React.MouseEvent) => void; group?: string; empty?: string; widths?: number[] }) => ReactNode

/** Usługi plików i magazynowania ▸ Udziały: shares list + WOLUMIN + Przydział panes */
function SharesPage({ host, onNew, section, table }: { host: string; onNew: () => void; section: SectionFn; table: TableFn }) {
  const api = usePc()
  const st = api.state
  const shares = userShares(st)
  const [sel, setSel] = useState(0)
  const cur = shares[sel] ?? shares[0]
  const vol = cur ? volumes(st).find((x) => x.p.letter && cur.path.toUpperCase().startsWith(`${x.p.letter}:`)) : undefined
  const used = vol ? volUsed(st, vol.p) : 0
  const pct = vol ? Math.round((used / vol.p.size) * 1000) / 10 : 0
  const shareMenu = (i: number, e: React.MouseEvent) => {
    setSel(i)
    const s = shares[i]
    api.menuAt(e.clientX, e.clientY, [
      { label: 'Otwórz udział', onClick: () => api.open('explorer', s.path) },
      { label: 'Zatrzymaj udostępnianie', onClick: () => api.update((x) => removeShare(x, s.name)) },
      { label: 'Właściwości', onClick: () => api.open('fsprops', s.path) },
    ])
  }
  return (
    <div className="sm-pane sm-split">
      <div className="sm-split-l">
        {section(
          'Udziały',
          `Wszystkie udziały | Razem: ${shares.length}`,
          table(
            ['Udział', 'Ścieżka lokalna', 'Protokół', 'Typ dostępności'],
            shares.map((s) => [s.name, s.path, 'SMB', 'Nieklastrowany']),
            { sel, onSel: setSel, onMenu: shareMenu, group: `${host} (${shares.length})`, empty: 'Brak udziałów. Aby utworzyć udział plików, uruchom Kreatora nowego udziału.', widths: [120, 0, 80, 120] },
          ),
          [
            { label: 'Nowy udział…', onClick: onNew },
            { label: 'Odśwież', onClick: () => {} },
          ],
          <IcSmNav kind="FS" size={26} />,
        )}
        {!shares.length && (
          <button className="sm-plink sm-center" onClick={onNew}>
            Aby utworzyć udział plików, uruchom Kreatora nowego udziału.
          </button>
        )}
      </div>
      <div className="sm-split-r">
        {section(
          'WOLUMIN',
          cur && vol ? `${vol.p.letter}: na ${host}` : 'Nie wybrano udziału',
          <div className="sm-tbox sm-volbox">
            {cur && vol ? (
              <>
                <div className="sm-vol-row">
                  <span>Pojemność:</span> <b>{fmtMB(vol.p.size)}</b>
                </div>
                <div className="sm-vol-g">
                  <div>
                    <span>Używanych: {pct.toLocaleString('pl-PL')}%</span>
                    <span className="sm-vbar">
                      <i style={{ width: `${pct}%` }} />
                    </span>
                  </div>
                  <div className="sm-vleg">
                    <span>
                      <i className="u" /> Zajęte miejsce: {fmtMB(used)}
                    </span>
                    <span>
                      <i /> Wolne miejsce: {fmtMB(vol.p.size - used)}
                    </span>
                  </div>
                </div>
                <button className="sm-plink sm-vgo" onClick={() => api.open('diskmgmt')}>
                  Przejdź do omówienia woluminów &gt;
                </button>
              </>
            ) : (
              <p className="sm-center i">Wybierz udział, aby wyświetlić powiązany wolumin.</p>
            )}
          </div>,
          [{ label: 'Odśwież', onClick: () => {} }],
        )}
        {section(
          'Przydział',
          cur ? `${cur.name} na ${host}` : '',
          <div className="sm-tbox sm-volbox">
            <p className="sm-center i">Brak powiązanego przydziału.</p>
            <button className="sm-plink sm-center i" onClick={() => api.open('fsrm')}>
              Otwórz okno Konfigurowanie przydziału w celu ustawienia przydziału.
            </button>
          </div>,
          [{ label: 'Konfiguruj przydział…', onClick: () => api.open('fsrm') }],
        )}
      </div>
    </div>
  )
}

function IeEscDialog({ on, onOk, onCancel }: { on: boolean; onOk: (on: boolean) => void; onCancel: () => void }) {
  const [adm, setAdm] = useState(on)
  const [usr, setUsr] = useState(true)
  return (
    <div className="w-modal-veil">
      <div className="w-msg sm-ie" role="dialog" aria-label="Konfiguracja zwiększonych zabezpieczeń programu Internet Explorer">
        <div className="w-msg-title">
          <span>Konfiguracja zwiększonych zabezpieczeń programu Internet Explorer</span>
        </div>
        <div className="sm-ie-b">
          <p>Konfiguracja zwiększonych zabezpieczeń programu Internet Explorer (IE ESC) zmniejsza narażenie serwera na potencjalne ataki z zawartości sieci Web.</p>
          <p>Konfiguracja zwiększonych zabezpieczeń programu Internet Explorer jest domyślnie włączona dla grup Administratorzy i Użytkownicy.</p>
          <b>Administratorzy:</b>
          <label className="w-radio">
            <input type="radio" name="ie-a" checked={adm} onChange={() => setAdm(true)} /> Włączone (zalecane)
          </label>
          <label className="w-radio">
            <input type="radio" name="ie-a" checked={!adm} onChange={() => setAdm(false)} /> Wyłączone
          </label>
          <b>Użytkownicy:</b>
          <label className="w-radio">
            <input type="radio" name="ie-u" checked={usr} onChange={() => setUsr(true)} /> Włączone (zalecane)
          </label>
          <label className="w-radio">
            <input type="radio" name="ie-u" checked={!usr} onChange={() => setUsr(false)} /> Wyłączone
          </label>
        </div>
        <div className="w-msg-btns">
          <button className="w-btn primary" onClick={() => onOk(adm)}>
            OK
          </button>
          <button className="w-btn" onClick={onCancel}>
            Anuluj
          </button>
        </div>
      </div>
    </div>
  )
}
