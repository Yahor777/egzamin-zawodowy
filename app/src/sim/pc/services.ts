// Windows services (services.msc, Zarządzanie komputerem → Usługi, sc, net start/stop, Get-Service …). Pure, no React.
// The catalogue holds the defaults of Windows Server 2022 / Windows 11 (Polish display names); PcState.services keeps only
// what the student changed. Role services appear with their role. Where another console already owns the state the
// service reads/writes it (Routing i dostęp zdalny = rras.running), so there is one source of truth.
import type { PcState, PcSvcOverride, PcSvcStart } from '../net'
import { isServer, srv } from './server'
import { rrasOf, setRrasRunning } from './rras'

export type SvcStart = PcSvcStart
export type Logon = 'sys' | 'local' | 'net'

export interface SvcDef {
  name: string
  display: string
  desc: string
  exe: string
  /** default start type and state (server / client when they differ) */
  start: SvcStart
  run: boolean
  client?: { start: SvcStart; run: boolean }
  logon: Logon
  /** only on this edition */
  os?: 'server' | 'client'
  /** shown only with this role (or role service) installed */
  role?: string
  /** shown only on a domain controller */
  dc?: boolean
  deps?: string[]
  /** "Wstrzymaj" is possible */
  pause?: boolean
  /** cannot be stopped (Zatrzymaj is grey) */
  fixed?: boolean
}

const W = 'C:\\Windows\\system32\\'
const SVCHOST = (k: string) => `${W}svchost.exe -k ${k} -p`

export const SERVICES: SvcDef[] = [
  { name: 'AudioSrv', display: 'Audio systemu Windows', desc: 'Zarządza dźwiękiem dla programów opartych na systemie Windows. Jeżeli ta usługa zostanie zatrzymana, urządzenia i efekty dźwiękowe nie będą działać prawidłowo.', exe: SVCHOST('LocalServiceNetworkRestricted'), start: 'demand', run: false, client: { start: 'auto', run: true }, logon: 'local' },
  { name: 'BFE', display: 'Aparat filtrowania podstawowego', desc: 'Aparat filtrowania podstawowego (BFE) jest usługą zarządzającą zasadami zapory i zasadami zabezpieczeń IP (IPsec) oraz implementującą filtrowanie w trybie użytkownika.', exe: SVCHOST('LocalServiceNoNetworkFirewall'), start: 'auto', run: true, logon: 'local', fixed: true },
  { name: 'BITS', display: 'Usługa inteligentnego transferu w tle (BITS)', desc: 'Przesyła pliki w tle przy użyciu nieużywanej przepustowości sieci.', exe: SVCHOST('netsvcs'), start: 'demand', run: false, client: { start: 'delayed', run: true }, logon: 'sys' },
  { name: 'CryptSvc', display: 'Usługi kryptograficzne', desc: 'Udostępnia trzy usługi zarządzania: Bazę danych katalogów, Usługę chronionego magazynu głównego i Usługę automatycznej aktualizacji certyfikatu głównego.', exe: SVCHOST('NetworkService'), start: 'auto', run: true, logon: 'net' },
  { name: 'DcomLaunch', display: 'Program uruchamiający proces serwera DCOM', desc: 'Usługa DCOMLAUNCH uruchamia serwery COM i DCOM w odpowiedzi na żądania aktywacji obiektu.', exe: SVCHOST('DcomLaunch'), start: 'auto', run: true, logon: 'sys', fixed: true },
  { name: 'Dhcp', display: 'Klient DHCP', desc: 'Rejestruje i aktualizuje adresy IP oraz rekordy DNS dla tego komputera. Jeżeli ta usługa zostanie zatrzymana, ten komputer nie będzie odbierał dynamicznych adresów IP ani aktualizacji DNS.', exe: SVCHOST('LocalServiceNetworkRestricted'), start: 'auto', run: true, logon: 'local', deps: ['nsi'] },
  { name: 'Dnscache', display: 'Klient DNS', desc: 'Usługa Klient DNS (dnscache) buforuje nazwy DNS (Domain Name System) i rejestruje pełną nazwę komputera dla tego komputera.', exe: SVCHOST('NetworkService'), start: 'auto', run: true, logon: 'net', deps: ['nsi'], fixed: true },
  { name: 'EventLog', display: 'Dziennik zdarzeń systemu Windows', desc: 'Ta usługa zarządza zdarzeniami i dziennikami zdarzeń. Obsługuje rejestrowanie zdarzeń, wysyłanie zapytań o zdarzenia, subskrybowanie zdarzeń i archiwizowanie dzienników zdarzeń.', exe: SVCHOST('LocalServiceNetworkRestricted'), start: 'auto', run: true, logon: 'local' },
  { name: 'Fax', display: 'Faks', desc: 'Umożliwia wysyłanie i odbieranie faksów z wykorzystaniem zasobów faksowych dostępnych na tym komputerze lub w sieci.', exe: `${W}fxssvc.exe`, start: 'demand', run: false, logon: 'net', os: 'client', deps: ['Spooler'] },
  { name: 'FDResPub', display: 'Publikacja zasobów odnajdowania funkcji', desc: 'Publikuje ten komputer i zasoby przyłączone do tego komputera, dzięki czemu mogą one zostać odnalezione w sieci.', exe: SVCHOST('LocalServiceAndNoImpersonation'), start: 'demand', run: false, logon: 'local' },
  { name: 'gpsvc', display: 'Klient zasad grupy', desc: 'Usługa odpowiedzialna za zastosowanie ustawień skonfigurowanych przez administratorów dla komputera i użytkowników za pośrednictwem składnika Zasady grupy.', exe: SVCHOST('netsvcs'), start: 'auto', run: true, logon: 'sys', fixed: true },
  { name: 'LanmanServer', display: 'Serwer', desc: 'Obsługuje udostępnianie plików, drukarek i nazwanych potoków w sieci dla tego komputera. Jeśli ta usługa zostanie zatrzymana, funkcje te nie będą dostępne.', exe: SVCHOST('smbsvcs'), start: 'auto', run: true, logon: 'sys', pause: true },
  { name: 'LanmanWorkstation', display: 'Stacja robocza', desc: 'Tworzy i utrzymuje połączenia sieciowe klienta z serwerami zdalnymi przy użyciu protokołu SMB. Jeśli ta usługa zostanie zatrzymana, połączenia te będą niedostępne.', exe: SVCHOST('NetworkService'), start: 'auto', run: true, logon: 'net', pause: true, deps: ['nsi'] },
  { name: 'LmHosts', display: 'Pomocnik NetBIOS przez TCP/IP', desc: 'Zapewnia obsługę usługi NetBIOS przez TCP/IP (NetBT) i rozpoznawania nazw NetBIOS dla klientów w sieci.', exe: SVCHOST('LocalServiceNetworkRestricted'), start: 'demand', run: true, logon: 'local' },
  { name: 'mpssvc', display: 'Zapora Windows Defender', desc: 'Zapora Windows Defender pomaga chronić komputer przez blokowanie nieautoryzowanego dostępu do komputera za pośrednictwem Internetu lub sieci.', exe: SVCHOST('LocalServiceNoNetworkFirewall'), start: 'auto', run: true, logon: 'local', deps: ['BFE'], fixed: true },
  { name: 'Netlogon', display: 'Logowanie do sieci', desc: 'Obsługuje bezpieczny kanał między tym komputerem a kontrolerem domeny w celu uwierzytelniania użytkowników i usług.', exe: `${W}lsass.exe`, start: 'demand', run: false, logon: 'sys', pause: true, deps: ['LanmanWorkstation'] },
  { name: 'Netman', display: 'Połączenia sieciowe', desc: 'Zarządza obiektami w folderze Połączenia sieciowe i połączenia telefoniczne, w którym można wyświetlić połączenia sieciowe i zdalne.', exe: SVCHOST('LocalSystemNetworkRestricted'), start: 'demand', run: true, logon: 'sys' },
  { name: 'NlaSvc', display: 'Rozpoznawanie lokalizacji sieci', desc: 'Zbiera i przechowuje informacje o konfiguracji sieci oraz powiadamia programy o modyfikacji tych informacji.', exe: SVCHOST('NetworkService'), start: 'auto', run: true, logon: 'net', deps: ['nsi', 'Dhcp'] },
  { name: 'nsi', display: 'Usługa interfejsu magazynu sieci', desc: 'Ta usługa dostarcza powiadomienia o dodaniu lub usunięciu interfejsu sieciowego, zmianach adresów IP itp.', exe: SVCHOST('LocalService'), start: 'auto', run: true, logon: 'local', fixed: true },
  { name: 'PlugPlay', display: 'Plug and Play', desc: 'Umożliwia komputerowi rozpoznawanie zmian sprzętowych i dostosowywanie do nich bez wymagania interwencji użytkownika.', exe: SVCHOST('DcomLaunch'), start: 'demand', run: true, logon: 'sys', fixed: true },
  { name: 'RpcSs', display: 'Zdalne wywołanie procedury (RPC)', desc: 'Usługa RPCSS jest Menedżerem kontroli usług dla serwerów COM i DCOM.', exe: SVCHOST('rpcss'), start: 'auto', run: true, logon: 'net', fixed: true, deps: ['DcomLaunch'] },
  { name: 'SamSs', display: 'Menedżer kont zabezpieczeń', desc: 'Uruchomienie tej usługi jest sygnałem dla innych usług, że Menedżer kont zabezpieczeń (SAM) jest gotowy do przyjmowania żądań.', exe: `${W}lsass.exe`, start: 'auto', run: true, logon: 'sys', fixed: true, deps: ['RpcSs'] },
  { name: 'Schedule', display: 'Harmonogram zadań', desc: 'Umożliwia użytkownikowi konfigurowanie i planowanie zadań automatycznych na tym komputerze.', exe: SVCHOST('netsvcs'), start: 'auto', run: true, logon: 'sys', fixed: true },
  { name: 'seclogon', display: 'Logowanie pomocnicze', desc: 'Umożliwia uruchamianie procesów z alternatywnymi poświadczeniami.', exe: SVCHOST('netsvcs'), start: 'demand', run: false, logon: 'sys' },
  { name: 'SENS', display: 'Usługa powiadamiania o zdarzeniach systemowych', desc: 'Monitoruje zdarzenia systemowe i powiadamia subskrybentów systemu zdarzeń COM+ o tych zdarzeniach.', exe: SVCHOST('netsvcs'), start: 'auto', run: true, logon: 'sys' },
  { name: 'ShellHWDetection', display: 'Wykrywanie sprzętu powłoki', desc: 'Dostarcza powiadomienia o zdarzeniach sprzętowych autoodtwarzania.', exe: SVCHOST('netsvcs'), start: 'auto', run: true, logon: 'sys' },
  { name: 'SNMPTRAP', display: 'Pułapka SNMP', desc: 'Odbiera komunikaty pułapek generowane przez lokalnych lub zdalnych agentów protokołu SNMP i przekazuje te komunikaty do programów zarządzania SNMP działających na tym komputerze.', exe: `${W}snmptrap.exe`, start: 'demand', run: false, logon: 'local' },
  { name: 'Spooler', display: 'Bufor wydruku', desc: 'Ta usługa buforuje zadania drukowania i obsługuje interakcję z drukarką. Jeśli ją wyłączysz, nie będzie można drukować ani wyświetlać drukarek.', exe: `${W}spoolsv.exe`, start: 'auto', run: true, logon: 'sys', deps: ['RpcSs'] },
  { name: 'sppsvc', display: 'Ochrona oprogramowania', desc: 'Umożliwia pobieranie, instalowanie i wymuszanie licencji cyfrowych dla systemu Windows i aplikacji systemu Windows.', exe: `${W}sppsvc.exe`, start: 'delayed', run: false, logon: 'net' },
  { name: 'SSDPSRV', display: 'Odnajdowanie SSDP', desc: 'Odnajduje urządzenia sieciowe i usługi, które używają protokołu odnajdowania SSDP, takie jak urządzenia UPnP.', exe: SVCHOST('LocalServiceAndNoImpersonation'), start: 'disabled', run: false, client: { start: 'demand', run: true }, logon: 'local' },
  { name: 'TapiSrv', display: 'Telefonia', desc: 'Zapewnia obsługę interfejsu telefonii (TAPI) dla programów sterujących urządzeniami telefonicznymi na komputerze lokalnym.', exe: SVCHOST('NetworkService'), start: 'demand', run: false, logon: 'net' },
  { name: 'TermService', display: 'Usługi pulpitu zdalnego', desc: 'Umożliwia użytkownikom interakcyjne łączenie się z komputerem zdalnym. Pulpit zdalny i serwer hosta sesji usług pulpitu zdalnego są zależne od tej usługi.', exe: SVCHOST('NetworkService'), start: 'demand', run: false, logon: 'net', deps: ['RpcSs'] },
  { name: 'Themes', display: 'Kompozycje', desc: 'Udostępnia funkcję zarządzania kompozycjami środowiska użytkownika.', exe: SVCHOST('netsvcs'), start: 'auto', run: true, logon: 'sys' },
  { name: 'upnphost', display: 'Host urządzenia UPnP', desc: 'Umożliwia hostowanie urządzeń UPnP na tym komputerze.', exe: SVCHOST('LocalServiceAndNoImpersonation'), start: 'disabled', run: false, client: { start: 'demand', run: false }, logon: 'local', deps: ['SSDPSRV'] },
  { name: 'W32Time', display: 'Czas systemu Windows', desc: 'Utrzymuje synchronizację daty i godziny na wszystkich klientach i serwerach w sieci.', exe: SVCHOST('LocalService'), start: 'demand', run: false, logon: 'local' },
  { name: 'Wcmsvc', display: 'Menedżer połączeń systemu Windows', desc: 'Podejmuje automatyczne decyzje dotyczące łączenia/rozłączania na podstawie dostępnych opcji łączności sieciowej.', exe: SVCHOST('LocalServiceNetworkRestricted'), start: 'auto', run: true, logon: 'local' },
  { name: 'Wecsvc', display: 'Moduł zbierający zdarzenia systemu Windows', desc: 'Ta usługa zarządza trwałymi subskrypcjami zdarzeń ze źródeł zdalnych, które obsługują protokół WS-Management.', exe: SVCHOST('NetworkService'), start: 'demand', run: false, logon: 'net' },
  { name: 'WinDefend', display: 'Usługa Program antywirusowy Microsoft Defender', desc: 'Pomaga chronić użytkowników przed złośliwym oprogramowaniem i innym potencjalnie niepożądanym oprogramowaniem.', exe: '"C:\\ProgramData\\Microsoft\\Windows Defender\\platform\\4.18.24090.11-0\\MsMpEng.exe"', start: 'auto', run: true, logon: 'sys', fixed: true },
  { name: 'WinRM', display: 'Zdalne zarządzanie systemem Windows (WS-Management)', desc: 'Usługa Zdalne zarządzanie systemem Windows (WinRM) implementuje protokół WS-Management do zdalnego zarządzania.', exe: SVCHOST('NetworkService'), start: 'auto', run: true, client: { start: 'demand', run: false }, logon: 'net', deps: ['RpcSs'] },
  { name: 'Winmgmt', display: 'Instrumentacja zarządzania Windows', desc: 'Udostępnia wspólny interfejs i model obiektowy umożliwiający dostęp do informacji dotyczących zarządzania systemem operacyjnym, urządzeniami, aplikacjami i usługami.', exe: SVCHOST('netsvcs'), start: 'auto', run: true, logon: 'sys', deps: ['RpcSs'] },
  { name: 'WlanSvc', display: 'Usługa autokonfiguracji sieci WLAN', desc: 'Usługa WLANSVC zapewnia logikę wymaganą do konfigurowania, odnajdowania, łączenia się i rozłączania z siecią WLAN.', exe: SVCHOST('LocalSystemNetworkRestricted'), start: 'auto', run: true, logon: 'sys', os: 'client' },
  { name: 'WSearch', display: 'Windows Search', desc: 'Zapewnia indeksowanie zawartości, buforowanie właściwości i wyniki wyszukiwania dla plików, wiadomości e-mail i innej zawartości.', exe: `${W}SearchIndexer.exe /Embedding`, start: 'delayed', run: true, logon: 'sys', os: 'client', deps: ['RpcSs'] },
  { name: 'wuauserv', display: 'Windows Update', desc: 'Umożliwia wykrywanie, pobieranie i instalowanie aktualizacji dla systemu Windows i innych programów.', exe: SVCHOST('netsvcs'), start: 'demand', run: false, logon: 'sys', deps: ['RpcSs'] },
  // ---- role services
  { name: 'DHCPServer', display: 'Serwer DHCP', desc: 'Wykonuje konfigurację protokołu TCP/IP dla klientów DHCP, łącznie z dynamicznymi przydziałami adresów IP, określeniem serwerów DNS i WINS oraz nazw domen połączeń.', exe: SVCHOST('DHCPServer'), start: 'auto', run: true, logon: 'net', os: 'server', role: 'DHCP', deps: ['RpcSs', 'Tcpip'] },
  { name: 'DNS', display: 'Serwer DNS', desc: 'Umożliwia klientom DNS rozpoznawanie nazw DNS przez odpowiadanie na zapytania DNS oraz żądania dynamicznej aktualizacji DNS.', exe: `${W}dns.exe`, start: 'auto', run: true, logon: 'sys', os: 'server', role: 'DNS', deps: ['RpcSs'] },
  { name: 'WAS', display: 'Usługa aktywacji procesów systemu Windows', desc: 'Usługa aktywacji procesów systemu Windows (WAS) udostępnia usługi aktywacji procesów, zarządzania zasobami i monitorowania kondycji dla aplikacji aktywowanych przez komunikaty.', exe: SVCHOST('iissvcs'), start: 'demand', run: true, logon: 'sys', os: 'server', role: 'IIS', deps: ['RpcSs'] },
  { name: 'W3SVC', display: 'Usługa publikowania w sieci WWW', desc: 'Zapewnia łączność sieci Web i administrację witryn sieci Web za pomocą Menedżera usług IIS.', exe: SVCHOST('iissvcs'), start: 'auto', run: true, logon: 'sys', os: 'server', role: 'IIS', deps: ['WAS'], pause: true },
  { name: 'ftpsvc', display: 'Usługa FTP Microsoft', desc: 'Umożliwia temu serwerowi działanie jako serwer protokołu FTP (File Transfer Protocol).', exe: SVCHOST('ftpsvc'), start: 'auto', run: true, logon: 'sys', os: 'server', role: 'Web-Ftp-Service', pause: true },
  { name: 'RemoteAccess', display: 'Routing i dostęp zdalny', desc: 'Oferuje firmom usługi routingu w sieciach lokalnych i rozległych.', exe: SVCHOST('netsvcs'), start: 'disabled', run: false, logon: 'sys', os: 'server', role: 'RAS', deps: ['RpcSs', 'BFE'] },
  { name: 'SrmSvc', display: 'Menedżer zasobów serwera plików', desc: 'Monitoruje ilość miejsca używaną w woluminach magazynowych oraz osłania i filtruje pliki zapisywane na woluminach.', exe: SVCHOST('netsvcs'), start: 'auto', run: true, logon: 'sys', os: 'server', role: 'FS-Resource-Manager', deps: ['RpcSs'] },
  { name: 'NTDS', display: 'Usługi domenowe Active Directory', desc: 'Usługi domenowe AD DS przechowują informacje o obiektach w sieci i udostępniają je użytkownikom i administratorom sieci.', exe: `${W}lsass.exe`, start: 'auto', run: true, logon: 'sys', os: 'server', dc: true, deps: ['SamSs'] },
  { name: 'Kdc', display: 'Centrum dystrybucji kluczy Kerberos', desc: 'Na kontrolerach domeny ta usługa umożliwia użytkownikom logowanie się w sieci przy użyciu protokołu uwierzytelniania Kerberos.', exe: `${W}lsass.exe`, start: 'auto', run: true, logon: 'sys', os: 'server', dc: true, deps: ['SamSs'] },
  { name: 'DFSR', display: 'Replikacja DFS', desc: 'Umożliwia synchronizowanie folderów na wielu serwerach w połączeniach sieciowych lokalnych lub WAN.', exe: `${W}DFSRs.exe`, start: 'auto', run: true, logon: 'sys', os: 'server', dc: true, deps: ['RpcSs'] },
]

// ---------------- names and labels ----------------
export const START_LABEL: Record<SvcStart, string> = {
  auto: 'Automatyczny',
  delayed: 'Automatyczny (opóźnione uruchomienie)',
  demand: 'Ręczny',
  disabled: 'Wyłączony',
}
export const START_ORDER: SvcStart[] = ['delayed', 'auto', 'demand', 'disabled']
export const LOGON_LABEL: Record<Logon, string> = { sys: 'System lokalny', local: 'Usługa lokalna', net: 'Usługa sieciowa' }
export const LOGON_ACCOUNT: Record<Logon, string> = { sys: 'LocalSystem', local: 'NT AUTHORITY\\LocalService', net: 'NT AUTHORITY\\NetworkService' }

/** the services of this machine (edition, installed roles, domain controller) */
export function serviceDefs(st: PcState): SvcDef[] {
  const server = isServer(st)
  const v = srv(st)
  return SERVICES.filter((d) => (d.os === 'server' ? server : d.os === 'client' ? !server : true) && (!d.role || v.roles.includes(d.role)) && (!d.dc || !!v.domain))
}

export const findSvc = (st: PcState, name: string): SvcDef | undefined => {
  const n = name.trim().toLowerCase()
  return serviceDefs(st).find((d) => d.name.toLowerCase() === n)
}
/** net start accepts the display name too */
export const findSvcAny = (st: PcState, name: string): SvcDef | undefined => {
  const n = name.trim().toLowerCase()
  return findSvc(st, n) ?? serviceDefs(st).find((d) => d.display.toLowerCase() === n)
}

export interface SvcState {
  def: SvcDef
  start: SvcStart
  run: boolean
  paused: boolean
}

const ov = (st: PcState, name: string): PcSvcOverride => st.services?.[name.toLowerCase()] ?? {}

export function svcState(st: PcState, def: SvcDef): SvcState {
  const o = ov(st, def.name)
  const base = !isServer(st) && def.client ? def.client : { start: def.start, run: def.run }
  let start = o.start ?? base.start
  let run = o.run ?? base.run
  if (def.name === 'RemoteAccess') {
    // the RRAS console owns the state: configured = Automatyczny, running = rras.running
    const r = rrasOf(st)
    if (r.configured) {
      start = o.start ?? 'auto'
      run = r.running
    } else run = false
  }
  if (def.name === 'Netlogon' && srv(st).domain) {
    start = o.start ?? 'auto'
    run = o.run ?? true
  }
  if (def.name === 'W32Time' && srv(st).domain) {
    start = o.start ?? 'auto'
    run = o.run ?? true
  }
  return { def, start, run, paused: run && !!o.paused }
}

export const allSvcStates = (st: PcState) => serviceDefs(st).map((d) => svcState(st, d))

/** the service is installed and serving (running, not paused); unknown services count as running */
export function svcActive(st: PcState, name: string): boolean {
  const d = SERVICES.find((x) => x.name.toLowerCase() === name.toLowerCase())
  if (!d) return true
  const s = svcState(st, d)
  return s.run && !s.paused
}

/** services that depend on this one (directly or not) */
export function dependents(st: PcState, name: string): SvcDef[] {
  const out: SvcDef[] = []
  const walk = (n: string) => {
    for (const d of serviceDefs(st)) if (d.deps?.some((x) => x.toLowerCase() === n.toLowerCase()) && !out.includes(d)) {
      out.push(d)
      walk(d.name)
    }
  }
  walk(name)
  return out
}

function patch(st: PcState, name: string, p: PcSvcOverride): PcState {
  const k = name.toLowerCase()
  const cur = st.services?.[k] ?? {}
  return { ...st, services: { ...(st.services ?? {}), [k]: { ...cur, ...p } } }
}

// ---------------- operations ----------------
export type SvcOp = { ok: true; st: PcState; started?: SvcDef[]; stopped?: SvcDef[] } | { ok: false; code: number; err: string }
const E1058 = 'Nie można uruchomić usługi, ponieważ jest ona wyłączona lub nie ma skojarzonych z nią włączonych urządzeń.'
export const ERR = {
  1058: E1058,
  1060: 'Określona usługa nie istnieje jako zainstalowana usługa.',
  1062: 'Usługa nie została uruchomiona.',
  1056: 'Wystąpienie usługi już jest uruchomione.',
  1068: 'Nie można uruchomić usługi lub grupy zależności.',
  1051: 'Kontrolka zatrzymania została wysłana do usługi, od której zależą inne uruchomione usługi.',
  1052: 'Żądana kontrolka jest nieprawidłowa dla tej usługi.',
  1067: 'Proces został nieoczekiwanie zakończony.',
} as const

export function setStartType(st: PcState, name: string, start: SvcStart): SvcOp {
  const d = findSvc(st, name)
  if (!d) return { ok: false, code: 1060, err: ERR[1060] }
  return { ok: true, st: patch(st, d.name, { start }) }
}

/** start the service and the services it depends on */
export function startSvc(st: PcState, name: string): SvcOp {
  const d = findSvc(st, name)
  if (!d) return { ok: false, code: 1060, err: ERR[1060] }
  const cur = svcState(st, d)
  if (cur.run) return { ok: false, code: 1056, err: ERR[1056] }
  if (cur.start === 'disabled') return { ok: false, code: 1058, err: ERR[1058] }
  let s = st
  const started: SvcDef[] = []
  for (const dep of d.deps ?? []) {
    const dd = findSvc(s, dep)
    if (!dd) continue
    const ds = svcState(s, dd)
    if (ds.run) continue
    const r = startSvc(s, dd.name)
    if (!r.ok) return { ok: false, code: 1068, err: ERR[1068] }
    s = r.st
    started.push(...(r.started ?? []))
  }
  if (d.name === 'RemoteAccess') {
    if (!rrasOf(s).configured) return { ok: false, code: 1067, err: 'Usługa Routing i dostęp zdalny na Komputer lokalny została uruchomiona, a następnie zatrzymana. Niektóre usługi są automatycznie zatrzymywane, jeśli nie są używane przez inne usługi lub programy.' }
    s = setRrasRunning(s, true)
  }
  s = patch(s, d.name, { run: true, paused: false })
  return { ok: true, st: s, started: [...started, d] }
}

/** stop the service; with force also the running services that depend on it (services.msc asks first) */
export function stopSvc(st: PcState, name: string, force = false): SvcOp {
  const d = findSvc(st, name)
  if (!d) return { ok: false, code: 1060, err: ERR[1060] }
  const cur = svcState(st, d)
  if (!cur.run) return { ok: false, code: 1062, err: ERR[1062] }
  if (d.fixed) return { ok: false, code: 1052, err: ERR[1052] }
  const deps = dependents(st, d.name).filter((x) => svcState(st, x).run)
  if (deps.length && !force) return { ok: false, code: 1051, err: ERR[1051] }
  let s = st
  for (const x of [...deps].reverse()) {
    if (x.name === 'RemoteAccess') s = setRrasRunning(s, false)
    s = patch(s, x.name, { run: false, paused: false })
  }
  if (d.name === 'RemoteAccess') s = setRrasRunning(s, false)
  s = patch(s, d.name, { run: false, paused: false })
  return { ok: true, st: s, stopped: [...deps, d] }
}

export function pauseSvc(st: PcState, name: string, paused: boolean): SvcOp {
  const d = findSvc(st, name)
  if (!d) return { ok: false, code: 1060, err: ERR[1060] }
  const cur = svcState(st, d)
  if (!cur.run) return { ok: false, code: 1062, err: ERR[1062] }
  if (!d.pause) return { ok: false, code: 1052, err: ERR[1052] }
  return { ok: true, st: patch(st, d.name, { paused }) }
}

/** how the console shows the state: "Uruchomiona" / "Wstrzymana" / "" */
export const stateLabel = (s: SvcState) => (s.paused ? 'Wstrzymana' : s.run ? 'Uruchomiona' : '')
/** Stan usługi in the Właściwości dialog */
export const stateText = (s: SvcState) => (s.paused ? 'Wstrzymano' : s.run ? 'Uruchomiono' : 'Zatrzymano')
