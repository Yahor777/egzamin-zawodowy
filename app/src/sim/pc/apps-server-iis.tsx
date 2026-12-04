// Windows Server 2022: Menedżer internetowych usług informacyjnych (IIS) — layout of the real IIS 10 console:
// address bar, menu (Plik/Wyświetl/Pomoc), Połączenia tree, Features View with area groups, Widok funkcji/zawartości,
// Akcje pane, status bar. Dialogs live in apps-server-iis-dlg.tsx, icons in icons-iis.tsx.
import { useRef, useState, type ReactNode } from 'react'
import type { IisBinding, IisFtpRule, IisSite, IisState } from '../net'
import { bindingConflict, conflictMsg, DEFAULT_DOCS, iisOf, URL_AUTH_DEFAULT, urlAuthRules } from './iis'
import { children as fsChildren } from './fs'
import { hasRole, srv, withSrv } from './server'
import { useMsg, usePc, type MenuItem, type WinProps } from './ui'
import { AddDoc, AddFtp, AddPool, AddWebsite, AdvancedSettings, BasicSettings, Bindings, bindingLabel, Ck, FtpRuleDlg, redirectDraftOf, RedirectBody, RenameInput, UrlRuleDlg, type RedirectDraft } from './apps-server-iis-dlg'
import {
  FeatIcon,
  IcIisAddSite,
  IcIisArrow,
  IcIisBrowse,
  IcIisConnect,
  IcIisContent,
  IcIisDelete,
  IcIisDisconnect,
  IcIisDownload,
  IcIisExplore,
  IcIisFeatures,
  IcIisFile,
  IcIisFilterFunnel,
  IcIisFolder,
  IcIisHelp,
  IcIisHome,
  IcIisInfo,
  IcIisNavArrow,
  IcIisPools,
  IcIisRefresh,
  IcIisRestart,
  IcIisSave,
  IcIisServer,
  IcIisServer32,
  IcIisSettings,
  IcIisShowAll,
  IcIisSite,
  IcIisStart,
  IcIisStartArrow,
  IcIisStopSq,
  IcIisStopX,
  IcIisUp,
  IcIisViews,
  IcIisWarnTri,
  type FeatIconId,
} from './icons-iis'
import './iis.css'

const MSG = 'Menedżer internetowych usług informacyjnych (IIS)'
const NA = 'Ta funkcja nie jest obsługiwana w symulatorze.'

type Feat = 'docs' | 'browse' | 'auth' | 'ftpauth' | 'ftprules' | 'redirect' | 'urlauth'
type Dlg =
  | { k: 'web' }
  | { k: 'ftp' }
  | { k: 'ftppub'; id: number }
  | { k: 'bind'; id: number }
  | { k: 'basic'; id: number }
  | { k: 'adv'; id: number }
  | { k: 'addDoc'; id: number }
  | { k: 'rule'; id: number; deny?: boolean }
  | { k: 'uarule'; id: number; type: 'allow' | 'deny' }
  | { k: 'pool' }

// ---------------- Features View catalogue (IIS 10, Polish names) ----------------
type Area = 'ASP.NET' | 'FTP' | 'IIS' | 'Zarządzanie'
type Cat = 'Funkcje HTTP' | 'Kondycja i diagnostyka' | 'Wydajność' | 'Zabezpieczenia' | 'Składniki serwera' | 'Zarządzanie'
type Lvl = 'srv' | 'web' | 'fsite' | 'site'
interface FDef {
  key: string
  label: string
  icon: FeatIconId
  area: Area
  cat: Cat
  at: Lvl[]
  impl?: Feat
  /** role service needed for the icon to appear */
  req?: string
}
const FEATURES: FDef[] = [
  { key: 'output-cache', label: 'Buforowanie danych wyjściowych', icon: 'output-cache', area: 'IIS', cat: 'Wydajność', at: ['srv', 'web'] },
  { key: 'certs', label: 'Certyfikaty serwera', icon: 'certs', area: 'IIS', cat: 'Zabezpieczenia', at: ['srv'] },
  { key: 'docs', label: 'Dokument domyślny', icon: 'default-doc', area: 'IIS', cat: 'Funkcje HTTP', at: ['srv', 'web'], impl: 'docs' },
  { key: 'req-filter', label: 'Filtrowanie żądań', icon: 'req-filter', area: 'IIS', cat: 'Zabezpieczenia', at: ['srv', 'web'] },
  { key: 'compression', label: 'Kompresja', icon: 'compression', area: 'IIS', cat: 'Wydajność', at: ['srv', 'web'] },
  { key: 'handlers', label: 'Mapowania obsługi', icon: 'handlers', area: 'IIS', cat: 'Składniki serwera', at: ['srv', 'web'] },
  { key: 'modules', label: 'Moduły', icon: 'modules', area: 'IIS', cat: 'Składniki serwera', at: ['srv', 'web'] },
  { key: 'headers', label: 'Nagłówki odpowiedzi HTTP', icon: 'headers', area: 'IIS', cat: 'Funkcje HTTP', at: ['srv', 'web'] },
  { key: 'workers', label: 'Procesy robocze', icon: 'workers', area: 'IIS', cat: 'Kondycja i diagnostyka', at: ['srv'] },
  { key: 'browse', label: 'Przeglądanie katalogów', icon: 'dir-browse', area: 'IIS', cat: 'Funkcje HTTP', at: ['srv', 'web'], impl: 'browse' },
  { key: 'redirect', label: 'Przekierowywanie HTTP', icon: 'redirect', area: 'IIS', cat: 'Funkcje HTTP', at: ['srv', 'web'], impl: 'redirect', req: 'Web-Http-Redirect' },
  { key: 'urlauth', label: 'Reguły autoryzacji', icon: 'authz', area: 'IIS', cat: 'Zabezpieczenia', at: ['srv', 'web'], impl: 'urlauth', req: 'Web-Url-Auth' },
  { key: 'logging', label: 'Rejestrowanie', icon: 'logging', area: 'IIS', cat: 'Kondycja i diagnostyka', at: ['srv', 'web'] },
  { key: 'errors', label: 'Strony błędów', icon: 'errors', area: 'IIS', cat: 'Funkcje HTTP', at: ['srv', 'web'] },
  { key: 'mime', label: 'Typy MIME', icon: 'mime', area: 'IIS', cat: 'Funkcje HTTP', at: ['srv', 'web'] },
  { key: 'ssl', label: 'Ustawienia protokołu SSL', icon: 'ssl', area: 'IIS', cat: 'Zabezpieczenia', at: ['web'] },
  { key: 'auth', label: 'Uwierzytelnianie', icon: 'auth', area: 'IIS', cat: 'Zabezpieczenia', at: ['srv', 'web'], impl: 'auth' },
  { key: 'ftp-sessions', label: 'Bieżące sesje FTP', icon: 'ftp-sessions', area: 'FTP', cat: 'Składniki serwera', at: ['fsite'] },
  { key: 'ftp-filter', label: 'Filtrowanie żądań FTP', icon: 'ftp-filter', area: 'FTP', cat: 'Zabezpieczenia', at: ['srv', 'fsite'] },
  { key: 'ftp-isolation', label: 'Izolowanie użytkowników FTP', icon: 'ftp-isolation', area: 'FTP', cat: 'Zabezpieczenia', at: ['srv', 'fsite'] },
  { key: 'ftp-messages', label: 'Komunikaty FTP', icon: 'ftp-messages', area: 'FTP', cat: 'Składniki serwera', at: ['srv', 'fsite'] },
  { key: 'ftp-firewall', label: 'Obsługa zapory FTP', icon: 'ftp-firewall', area: 'FTP', cat: 'Zabezpieczenia', at: ['srv', 'fsite'] },
  { key: 'ftp-ip', label: 'Ograniczenia adresów IP i domen FTP', icon: 'ftp-ip', area: 'FTP', cat: 'Zabezpieczenia', at: ['srv', 'fsite'] },
  { key: 'ftp-logon', label: 'Ograniczenia prób logowania na koncie FTP', icon: 'ftp-logon', area: 'FTP', cat: 'Zabezpieczenia', at: ['srv'] },
  { key: 'ftp-browse', label: 'Przeglądanie katalogów FTP', icon: 'ftp-browse', area: 'FTP', cat: 'Składniki serwera', at: ['srv', 'fsite'] },
  { key: 'ftprules', label: 'Reguły autoryzacji FTP', icon: 'ftp-authz', area: 'FTP', cat: 'Zabezpieczenia', at: ['srv', 'fsite'], impl: 'ftprules' },
  { key: 'ftp-logging', label: 'Rejestrowanie FTP', icon: 'ftp-logging', area: 'FTP', cat: 'Kondycja i diagnostyka', at: ['srv', 'fsite'] },
  { key: 'ftp-ssl', label: 'Ustawienia SSL usługi FTP', icon: 'ftp-ssl', area: 'FTP', cat: 'Zabezpieczenia', at: ['srv', 'fsite'] },
  { key: 'ftpauth', label: 'Uwierzytelnianie FTP', icon: 'ftp-auth', area: 'FTP', cat: 'Zabezpieczenia', at: ['srv', 'fsite'], impl: 'ftpauth' },
  { key: 'delegation', label: 'Delegowanie funkcji', icon: 'delegation', area: 'Zarządzanie', cat: 'Zarządzanie', at: ['srv'] },
  { key: 'config-editor', label: 'Edytor konfiguracji', icon: 'config-editor', area: 'Zarządzanie', cat: 'Zarządzanie', at: ['srv', 'site'] },
  { key: 'shared-config', label: 'Shared Configuration', icon: 'shared-config', area: 'Zarządzanie', cat: 'Zarządzanie', at: ['srv'] },
]
const FEAT_DESC: Partial<Record<Feat, string>> = {
  docs: 'Użyj tej funkcji w celu określenia plików domyślnych zwracanych wówczas, gdy klient nie zażąda określonego pliku. Ustaw dokumenty domyślne według priorytetu.',
  browse: 'Użyj tej funkcji, aby określić informacje wyświetlane na liście katalogów.',
  redirect: 'Użyj tej funkcji, aby określić reguły przekierowywania żądań przychodzących do innego pliku lub adresu URL.',
}
type Grouping = 'Obszar' | 'Kategoria' | 'Brak grupowania'
type ViewMode = 'icons' | 'tiles' | 'list'

const hasFtp = (s: IisSite) => s.kind === 'ftp' || !!s.ftp
const ftpAuthOf = (s: IisSite) => (s.kind === 'ftp' ? s.auth : (s.ftp?.auth ?? { anonymous: false, basic: false }))
const ftpRulesOf = (s: IisSite) => (s.kind === 'ftp' ? (s.rules ?? []) : (s.ftp?.rules ?? []))
const withFtpAuth = (s: IisSite, key: 'anonymous' | 'basic', on: boolean): IisSite => (s.kind === 'ftp' ? { ...s, auth: { ...s.auth, [key]: on } } : { ...s, ftp: { ssl: 'Bez protokołu SSL', rules: [], ...s.ftp, auth: { ...ftpAuthOf(s), [key]: on } } })
const withFtpRules = (s: IisSite, rules: IisFtpRule[]): IisSite => (s.kind === 'ftp' ? { ...s, rules } : { ...s, ftp: { ssl: 'Bez protokołu SSL', auth: { anonymous: false, basic: false }, ...s.ftp, rules } })
const expandPath = (p: string) => p.replace(/%SystemDrive%/gi, 'C:')
const ipOf = (st: Parameters<typeof iisOf>[0]) => st.adapters.find((a) => !a.dhcp && a.ip)?.ip ?? st.adapters[0]?.lease?.ip ?? ''
const browseLabel = (b: IisBinding) => (b.host ? `Przeglądaj ${b.host} na ${b.ip}:${b.port} (${b.type})` : `Przeglądaj ${b.ip}:${b.port} (${b.type})`)

// ---------------- Akcje pane model ----------------
type A = { t: 'h'; label: string; fold?: string } | { t: 'a'; label: string; icon?: ReactNode; on?: () => void; dis?: boolean; bold?: boolean } | { t: 'sep' } | { t: 'alert'; icon: ReactNode; text: string }

export function IisManager(p: WinProps) {
  const api = usePc()
  const st = api.state
  const v = srv(st)
  const iis = iisOf(st)
  const host = st.hostname.toUpperCase()
  const ftpOn = hasRole(st, 'Web-Ftp-Service')
  const [hist, setHist] = useState<{ list: string[]; i: number }>({ list: ['sites'], i: 0 })
  const node = hist.list[hist.i]
  const [view, setView] = useState<'features' | 'content'>('features')
  const [feat, setFeat] = useState<string | null>(null)
  const [sel, setSel] = useState<string | null>(null)
  const [fsel, setFsel] = useState<string | null>(null)
  const [dlg, setDlg] = useState<Dlg | null>(null)
  const [group, setGroup] = useState<Grouping>('Obszar')
  const [lgroup, setLgroup] = useState('Brak grupowania')
  const [mode, setMode] = useState<ViewMode>('icons')
  const [filter, setFilter] = useState('')
  const [folded, setFolded] = useState<Set<string>>(new Set())
  const [open, setOpen] = useState<Set<string>>(new Set(['root', 'sites']))
  const [srvStopped, setSrvStopped] = useState(false)
  const [renaming, setRenaming] = useState<number | null>(null)
  const [draft, setDraft] = useState<RedirectDraft | null>(null)
  const [browseCols, setBrowseCols] = useState({ time: true, size: true, ext: true, date: true, long: false })
  const [alert, setAlert] = useState<string | null>(null)
  const [msg, show] = useMsg()
  const menuPos = useRef({ x: 0, y: 0 })
  const setI = (f: (i: IisState) => IisState) => api.update((s) => withSrv(s, (x) => ({ ...x, iis: f(iisOf(s)) })))
  const patch = (id: number, f: (s: IisSite) => IisSite) => setI((i) => ({ ...i, sites: i.sites.map((s) => (s.id === id ? f(s) : s)) }))

  const siteOf = (n: string) => (n.startsWith('site:') || n.startsWith('dir:') ? iis.sites.find((s) => s.id === Number(n.split(':')[1])) : undefined)
  const site = siteOf(node)
  const dirRel = node.startsWith('dir:') ? node.split(':').slice(2).join(':') : ''
  const go = (n: string) => {
    if (n === node) return void (setFeat(null), setSel(null), setFsel(null))
    setHist((h) => ({ list: [...h.list.slice(0, h.i + 1), n], i: h.i + 1 }))
    setSel(null)
    setFsel(null)
    setFeat(null)
    setDraft(null)
    setAlert(null)
    if (n.startsWith('site:') || n.startsWith('dir:')) setOpen((o) => new Set([...o, 'root', 'sites']))
  }
  const back = () => hist.i > 0 && (setHist({ ...hist, i: hist.i - 1 }), setFeat(null), setSel(null), setFsel(null))
  const fwd = () => hist.i < hist.list.length - 1 && (setHist({ ...hist, i: hist.i + 1 }), setFeat(null), setSel(null), setFsel(null))
  const openFeat = (key: string) => {
    const f = FEATURES.find((x) => x.key === key)
    setFeat(key)
    setSel(null)
    setAlert(null)
    setView('features')
    if (f?.impl === 'redirect' && site) setDraft(redirectDraftOf(site))
  }

  // ---------------- operations ----------------
  const start = (s: IisSite) => {
    const clash = s.bindings.map((b) => bindingConflict(iis.sites, s.id, b)).find(Boolean)
    if (clash) return void show(MSG, conflictMsg(s.name), 'error')
    patch(s.id, (x) => ({ ...x, running: true }))
  }
  const stop = (s: IisSite) => patch(s.id, (x) => ({ ...x, running: false }))
  const del = async (s: IisSite) => {
    if ((await show('Potwierdzanie usuwania', 'Czy na pewno chcesz usunąć tę pozycję?', 'question', ['Tak', 'Nie'])) === 'Tak') {
      setI((i) => ({ ...i, sites: i.sites.filter((x) => x.id !== s.id) }))
      go('sites')
    }
  }
  const unpublish = async (s: IisSite) => {
    if ((await show('Potwierdzanie usuwania', 'Czy na pewno chcesz usunąć publikację FTP?', 'question', ['Tak', 'Nie'])) !== 'Tak') return
    patch(s.id, (x) => {
      const { ftp: _ftp, ...rest } = x
      return { ...rest, bindings: x.bindings.filter((b) => b.type !== 'ftp') }
    })
  }
  const browse = (b?: IisBinding) => {
    const url = `http://${b?.host || (b && b.ip !== '*' ? b.ip : 'localhost')}${b && b.port !== 80 ? `:${b.port}` : ''}/`
    if (api.browser) api.open('edge')
    else void show(MSG, `Przeglądarka nie jest dostępna w tym ćwiczeniu. Otwórz ręcznie adres ${url}`, 'info')
  }
  const pubFtp = (s: IisSite) => {
    if (!ftpOn) return void show(MSG, 'Usługa FTP nie jest zainstalowana na tym serwerze. Zainstaluj ją w Menedżerze serwera: Dodaj role i funkcje → Serwer sieci Web (IIS) → Serwer FTP → Usługa FTP.', 'warn')
    setDlg({ k: 'ftppub', id: s.id })
  }
  const addFtp = () => {
    if (!ftpOn) return void show(MSG, 'Usługa FTP nie jest zainstalowana na tym serwerze. Zainstaluj ją w Menedżerze serwera: Dodaj role i funkcje → Serwer sieci Web (IIS) → Serwer FTP → Usługa FTP.', 'warn')
    setDlg({ k: 'ftp' })
  }
  const na = () => void show(MSG, NA, 'info')
  const explore = (s: IisSite) => api.open('explorer', expandPath(s.path) + (dirRel ? `\\${dirRel}` : ''))
  const perms = (s: IisSite) => api.open('fsprops', expandPath(s.path) + (dirRel ? `\\${dirRel}` : ''))
  const rename = (s: IisSite, n: string | null) => {
    setRenaming(null)
    if (!n || n === s.name) return
    if (iis.sites.some((x) => x.id !== s.id && x.name.toLowerCase() === n.toLowerCase())) return void show(MSG, `Witryna o nazwie „${n}” już istnieje.`, 'error')
    patch(s.id, (x) => ({ ...x, name: n }))
  }
  const sub = (items: MenuItem[]) => () => window.setTimeout(() => api.menuAt(menuPos.current.x + 150, menuPos.current.y, items), 0)
  const webMgmt = (s: IisSite): MenuItem[] => [
    { label: 'Uruchom ponownie', icon: <IcIisRestart />, disabled: !s.running, onClick: () => (stop(s), start(s)) },
    { label: 'Rozpocznij', icon: <IcIisStartArrow off={s.running} />, disabled: s.running, onClick: () => start(s) },
    { label: 'Zatrzymaj', icon: <IcIisStopSq off={!s.running} />, disabled: !s.running, onClick: () => stop(s) },
    { sep: true },
    { label: 'Przeglądaj', icon: <IcIisBrowse />, onClick: () => browse(s.bindings.find((b) => b.type !== 'ftp')) },
    { label: 'Ustawienia zaawansowane...', onClick: () => setDlg({ k: 'adv', id: s.id }) },
  ]
  const ftpMgmt = (s: IisSite): MenuItem[] => [
    { label: 'Uruchom ponownie', disabled: !s.running, onClick: () => (stop(s), start(s)) },
    { label: 'Uruchom', disabled: s.running, onClick: () => start(s) },
    { label: 'Zatrzymaj', disabled: !s.running, onClick: () => stop(s) },
    { sep: true },
    { label: 'Ustawienia zaawansowane...', onClick: () => setDlg({ k: 'adv', id: s.id }) },
  ]
  const siteMenu = (s: IisSite): MenuItem[] => [
    { label: 'Eksploruj', icon: <IcIisExplore />, onClick: () => explore(s) },
    { label: 'Edytuj uprawnienia...', onClick: () => perms(s) },
    { sep: true },
    { label: 'Dodaj aplikację...', onClick: na },
    { label: 'Dodaj katalog wirtualny...', onClick: na },
    { sep: true },
    { label: 'Edytuj powiązania...', onClick: () => setDlg({ k: 'bind', id: s.id }) },
    { sep: true },
    s.kind === 'ftp' ? { label: 'Zarządzaj witryną FTP  ›', onClick: sub(ftpMgmt(s)) } : { label: 'Zarządzanie witryną sieci Web  ›', onClick: sub(webMgmt(s)) },
    { sep: true },
    { label: 'Odśwież', icon: <IcIisRefresh />, onClick: () => {} },
    { label: 'Usuń', icon: <IcIisDelete />, onClick: () => void del(s) },
    ...(s.kind === 'http' ? ([{ sep: true }, s.ftp ? { label: 'Usuń publikację FTP', onClick: () => void unpublish(s) } : { label: 'Dodaj publikację FTP...', onClick: () => pubFtp(s) }, ...(s.ftp ? [{ label: 'Zarządzaj witryną FTP  ›', onClick: sub(ftpMgmt(s)) }] : [])] as MenuItem[]) : []),
    { sep: true },
    { label: 'Zmień nazwę', onClick: () => (go(`site:${s.id}`), setRenaming(s.id)) },
    { sep: true },
    { label: 'Przełącz do widoku zawartości', icon: <IcIisContent />, onClick: () => (go(`site:${s.id}`), setView('content')) },
  ]
  const sitesMenu: MenuItem[] = [
    { label: 'Dodaj witrynę sieci Web...', icon: <IcIisAddSite />, onClick: () => setDlg({ k: 'web' }) },
    { sep: true },
    { label: 'Odśwież', icon: <IcIisRefresh />, onClick: () => {} },
    { sep: true },
    { label: 'Dodaj witrynę FTP', icon: <IcIisAddSite />, onClick: addFtp },
    { sep: true },
    { label: 'Przełącz do widoku zawartości', icon: <IcIisContent />, onClick: () => (go('sites'), setView('content')) },
  ]
  const poolsMenu: MenuItem[] = [
    { label: 'Dodaj pulę aplikacji...', onClick: () => setDlg({ k: 'pool' }) },
    { sep: true },
    { label: 'Odśwież', icon: <IcIisRefresh />, onClick: () => {} },
    { sep: true },
    { label: 'Przełącz do widoku zawartości', icon: <IcIisContent />, onClick: () => (go('pools'), setView('content')) },
  ]
  const rootMenu: MenuItem[] = [
    { label: 'Odśwież', icon: <IcIisRefresh />, onClick: () => {} },
    { label: 'Rozpocznij', icon: <IcIisStartArrow off={!srvStopped} />, disabled: !srvStopped, onClick: () => setSrvStopped(false) },
    { label: 'Zatrzymaj', icon: <IcIisStopSq off={srvStopped} />, disabled: srvStopped, onClick: () => setSrvStopped(true) },
    { sep: true },
    { label: 'Usuń połączenie', icon: <IcIisDisconnect />, disabled: true },
    { sep: true },
    { label: 'Przełącz do widoku zawartości', icon: <IcIisContent />, onClick: () => (go('root'), setView('content')) },
  ]
  const menuFor = (n: string): MenuItem[] => (n === 'sites' ? sitesMenu : n === 'pools' ? poolsMenu : n === 'root' ? rootMenu : siteOf(n) && n.startsWith('site:') ? siteMenu(siteOf(n)!) : [])
  const ctx = (e: { clientX: number; clientY: number }, items: MenuItem[]) => {
    if (!items.length) return
    menuPos.current = { x: e.clientX, y: e.clientY }
    api.menuAt(e.clientX, e.clientY, items)
  }

  // ---------------- tree ----------------
  type TNode = { id: string; label: string; icon: ReactNode; depth: number; kids: boolean }
  const tree: TNode[] = [{ id: 'start', label: 'Strona początkowa', icon: <IcIisStart />, depth: 0, kids: false }, { id: 'root', label: `${host} (${v.domain?.netbios ?? host}\\Administrator)`, icon: <IcIisServer />, depth: 0, kids: true }]
  const dirKids = (s: IisSite, rel: string) => fsChildren(st, expandPath(s.path) + (rel ? `\\${rel}` : '')).filter((c) => c.dir)
  const pushDirs = (s: IisSite, rel: string, depth: number) => {
    for (const c of dirKids(s, rel)) {
      const r = rel ? `${rel}\\${c.name}` : c.name
      const id = `dir:${s.id}:${r}`
      tree.push({ id, label: c.name, icon: <IcIisFolder />, depth, kids: dirKids(s, r).length > 0 })
      if (open.has(id)) pushDirs(s, r, depth + 1)
    }
  }
  if (open.has('root')) {
    tree.push({ id: 'pools', label: 'Pule aplikacji', icon: <IcIisPools />, depth: 1, kids: false })
    tree.push({ id: 'sites', label: 'Witryny', icon: <IcIisFolder globe />, depth: 1, kids: iis.sites.length > 0 })
    if (open.has('sites'))
      for (const s of iis.sites) {
        const id = `site:${s.id}`
        tree.push({ id, label: s.name, icon: <IcIisSite />, depth: 2, kids: dirKids(s, '').length > 0 })
        if (open.has(id)) pushDirs(s, '', 3)
      }
  }
  const toggle = (id: string) => setOpen((o) => (o.has(id) ? new Set([...o].filter((x) => x !== id)) : new Set([...o, id])))

  // ---------------- breadcrumb ----------------
  const crumbs: [string, string][] =
    node === 'start'
      ? [['start', 'Strona początkowa']]
      : [
          ['root', host],
          ...(node === 'pools' ? ([['pools', 'Pule aplikacji']] as [string, string][]) : []),
          ...(node === 'sites' || site ? ([['sites', 'Witryny']] as [string, string][]) : []),
          ...(site ? ([[`site:${site.id}`, site.name]] as [string, string][]) : []),
          ...(dirRel ? dirRel.split('\\').map((part, i, arr) => [`dir:${site!.id}:${arr.slice(0, i + 1).join('\\')}`, part] as [string, string]) : []),
        ]
  const crumbIcon = node === 'start' ? <IcIisStart /> : node === 'root' ? <IcIisServer /> : node === 'pools' ? <IcIisPools /> : node === 'sites' ? <IcIisFolder globe /> : node.startsWith('dir:') ? <IcIisFolder /> : <IcIisSite />
  const kidsOf = (id: string): [string, string][] => {
    if (id === 'root') return [['pools', 'Pule aplikacji'], ['sites', 'Witryny']]
    if (id === 'sites') return iis.sites.map((s) => [`site:${s.id}`, s.name])
    const s = siteOf(id)
    if (!s) return []
    const rel = id.startsWith('dir:') ? id.split(':').slice(2).join(':') : ''
    return dirKids(s, rel).map((c) => [`dir:${s.id}:${rel ? rel + '\\' : ''}${c.name}`, c.name])
  }

  // ---------------- current page ----------------
  const lvl: Lvl[] = node === 'root' ? ['srv'] : site ? [...(site.kind === 'http' ? (['web'] as Lvl[]) : []), ...(hasFtp(site) && ftpOn && !dirRel ? (['fsite'] as Lvl[]) : []), 'site'] : []
  const visible = FEATURES.filter((f) => f.at.some((l) => lvl.includes(l)) && (f.area !== 'FTP' || ftpOn) && (!f.req || hasRole(st, f.req) || (f.impl === 'redirect' && !!site?.redirect) || (f.impl === 'urlauth' && !!site?.urlAuth)) && (!dirRel || f.area !== 'FTP'))
  const fdef = feat ? FEATURES.find((f) => f.key === feat) : undefined
  const homeName = node === 'root' ? host : site ? (dirRel ? dirRel.split('\\').pop()! : site.name) : ''
  const siteCfg = site ? `Konfiguracja: '${site.name}${dirRel ? '/' + dirRel.replace(/\\/g, '/') : ''}' web.config` : 'Gotowe'
  const status =
    fdef?.impl && site && !dirRel
      ? fdef.area === 'FTP'
        ? 'Konfiguracja: applicationHost.config'
        : fdef.impl === 'auth'
          ? `Konfiguracja: 'localhost' applicationHost.config , <location path="${site.name}" />`
          : siteCfg
      : 'Gotowe'

  // ---------------- actions ----------------
  const siteActs = (s: IisSite): A[] => {
    const web = s.kind === 'http'
    const ftpMg: A[] = [
      { t: 'h', label: 'Zarządzaj witryną FTP', fold: 'ftpmg' },
      ...(folded.has('ftpmg')
        ? []
        : ([
            { t: 'a', label: 'Uruchom ponownie', icon: <IcIisRestart />, dis: !s.running, on: () => (stop(s), start(s)) },
            { t: 'a', label: 'Uruchom', icon: <IcIisStartArrow off={s.running} />, dis: s.running, on: () => start(s) },
            { t: 'a', label: 'Zatrzymaj', icon: <IcIisStopSq off={!s.running} />, dis: !s.running, on: () => stop(s) },
            { t: 'sep' },
            { t: 'a', label: 'Ustawienia zaawansowane...', on: () => setDlg({ k: 'adv', id: s.id }) },
          ] as A[])),
    ]
    return [
      { t: 'a', label: 'Eksploruj', icon: <IcIisExplore />, on: () => explore(s) },
      { t: 'a', label: 'Edytuj uprawnienia...', on: () => perms(s) },
      { t: 'sep' },
      { t: 'h', label: 'Edytuj witrynę' },
      { t: 'a', label: 'Powiązania...', on: () => setDlg({ k: 'bind', id: s.id }) },
      { t: 'a', label: 'Ustawienia podstawowe...', icon: <IcIisSettings />, on: () => setDlg({ k: 'basic', id: s.id }) },
      { t: 'sep' },
      { t: 'a', label: 'Wyświetl aplikacje', on: () => openFeat('apps') },
      { t: 'a', label: 'Wyświetl katalogi wirtualne', on: () => openFeat('vdirs') },
      { t: 'sep' },
      ...(web
        ? ([
            { t: 'h', label: 'Zarządzanie witryną sieci Web', fold: 'webmg' },
            ...(folded.has('webmg')
              ? []
              : ([
                  { t: 'a', label: 'Uruchom ponownie', icon: <IcIisRestart />, dis: !s.running, on: () => (stop(s), start(s)) },
                  { t: 'a', label: 'Rozpocznij', icon: <IcIisStartArrow off={s.running} />, dis: s.running, on: () => start(s) },
                  { t: 'a', label: 'Zatrzymaj', icon: <IcIisStopSq off={!s.running} />, dis: !s.running, on: () => stop(s) },
                  { t: 'sep' },
                  { t: 'h', label: 'Przeglądanie witryny sieci Web' },
                  ...s.bindings.filter((b) => b.type !== 'ftp').map((b) => ({ t: 'a', label: browseLabel(b), icon: <IcIisBrowse />, on: () => browse(b) }) as A),
                  { t: 'sep' },
                  { t: 'a', label: 'Ustawienia zaawansowane...', on: () => setDlg({ k: 'adv', id: s.id }) },
                  { t: 'sep' },
                  { t: 'h', label: 'Konfiguruj' },
                  { t: 'a', label: 'Limity...', on: na },
                  { t: 'a', label: 'HSTS...', on: na },
                  { t: 'sep' },
                  s.ftp ? { t: 'a', label: 'Usuń publikację FTP', on: () => void unpublish(s) } : { t: 'a', label: 'Dodaj publikację FTP...', on: () => pubFtp(s) },
                ] as A[])),
            ...(s.ftp ? [{ t: 'sep' } as A, ...ftpMg] : []),
          ] as A[])
        : ftpMg),
      { t: 'sep' },
      { t: 'a', label: 'Pomoc', icon: <IcIisHelp />, on: () => {} },
    ]
  }
  const help: A = { t: 'a', label: 'Pomoc', icon: <IcIisHelp />, on: () => {} }
  const acts = ((): A[] => {
    if (node === 'start') return [help]
    if (view === 'content') {
      const base: A[] = [{ t: 'a', label: 'Przełącz do widoku funkcji', icon: <IcIisFeatures />, on: () => setView('features') }, { t: 'sep' }]
      if (site) return [...base, ...siteActs(site)]
      return [...base, help]
    }
    if (fdef && site && !dirRel) return featActs(fdef.impl, site)
    if (feat && site && (feat === 'apps' || feat === 'vdirs'))
      return feat === 'apps'
        ? [{ t: 'a', label: 'Dodaj aplikację...', on: na }, { t: 'a', label: 'Ustaw ustawienia domyślne aplikacji...', on: na }, { t: 'sep' }, help]
        : [{ t: 'a', label: 'Dodaj katalog wirtualny...', on: na }, { t: 'a', label: 'Ustaw ustawienia domyślne katalogu wirtualnego...', on: na }, { t: 'sep' }, help]
    if (feat) return [help]
    const open1: A[] = fsel ? [{ t: 'a', label: 'Otwórz funkcję', on: () => openFeat(fsel) }, { t: 'sep' }] : []
    if (node === 'root')
      return [
        ...open1,
        { t: 'h', label: 'Zarządzaj serwerem' },
        { t: 'a', label: 'Uruchom ponownie', icon: <IcIisRestart />, dis: srvStopped, on: () => setSrvStopped(false) },
        { t: 'a', label: 'Rozpocznij', icon: <IcIisStartArrow off={!srvStopped} />, dis: !srvStopped, on: () => setSrvStopped(false) },
        { t: 'a', label: 'Zatrzymaj', icon: <IcIisStopSq off={srvStopped} />, dis: srvStopped, on: () => setSrvStopped(true) },
        { t: 'sep' },
        { t: 'a', label: 'Wyświetl pule aplikacji', on: () => go('pools') },
        { t: 'a', label: 'Wyświetl witryny', on: () => go('sites') },
        { t: 'sep' },
        { t: 'a', label: 'Pobieranie nowych składników platformy sieci Web', icon: <IcIisDownload />, on: na },
        { t: 'sep' },
        help,
      ]
    if (node === 'sites') {
      const s = sel ? iis.sites.find((x) => `site:${x.id}` === sel) : undefined
      return [
        { t: 'a', label: 'Dodaj witrynę sieci Web...', icon: <IcIisAddSite />, on: () => setDlg({ k: 'web' }) },
        { t: 'a', label: 'Określ ustawienia domyślne witryny sieci Web...', on: na },
        { t: 'a', label: 'Dodaj witrynę FTP...', icon: <IcIisAddSite />, on: addFtp },
        { t: 'a', label: 'Określ ustawienia domyślne witryny FTP...', on: na },
        { t: 'sep' },
        ...(s ? [...siteActs(s).slice(0, -1), { t: 'a', label: 'Usuń', icon: <IcIisDelete />, on: () => void del(s) } as A, { t: 'sep' } as A] : []),
        help,
      ]
    }
    if (node === 'pools') {
      const pl = sel ? iis.pools.find((x) => `p:${x.name}` === sel) : undefined
      const setPool = (on: boolean) => pl && setI((i) => ({ ...i, pools: i.pools.map((x) => (x.name === pl.name ? { ...x, running: on } : x)) }))
      return [
        { t: 'a', label: 'Dodaj pulę aplikacji...', on: () => setDlg({ k: 'pool' }) },
        { t: 'a', label: 'Ustaw ustawienia domyślne puli aplikacji...', on: na },
        { t: 'sep' },
        ...(pl
          ? ([
              { t: 'h', label: 'Zarządzanie pulą aplikacji', fold: 'poolmg' },
              ...(folded.has('poolmg')
                ? []
                : ([
                    { t: 'a', label: 'Rozpocznij', icon: <IcIisStartArrow off={pl.running} />, dis: pl.running, on: () => setPool(true) },
                    { t: 'a', label: 'Zatrzymaj', icon: <IcIisStopSq off={!pl.running} />, dis: !pl.running, on: () => setPool(false) },
                    { t: 'a', label: 'Odtwórz...', icon: <IcIisRestart />, dis: !pl.running, on: () => {} },
                  ] as A[])),
              { t: 'sep' },
              { t: 'h', label: 'Edytuj pulę aplikacji' },
              { t: 'a', label: 'Ustawienia podstawowe...', icon: <IcIisSettings />, on: na },
              { t: 'a', label: 'Odtwarzanie...', on: na },
              { t: 'a', label: 'Ustawienia zaawansowane...', on: na },
              { t: 'a', label: 'Zmień nazwę', on: na },
              { t: 'sep' },
              { t: 'a', label: 'Usuń', icon: <IcIisDelete />, dis: iis.sites.some((s) => s.pool === pl.name), on: () => (setI((i) => ({ ...i, pools: i.pools.filter((x) => x.name !== pl.name) })), setSel(null)) },
              { t: 'sep' },
              { t: 'a', label: 'Wyświetl aplikacje', on: () => go('sites') },
              { t: 'sep' },
            ] as A[])
          : []),
        help,
      ]
    }
    if (site) return [...open1, ...siteActs(site)]
    return [help]
  })()

  function featActs(impl: Feat | undefined, s: IisSite): A[] {
    const alertA: A[] = alert ? [{ t: 'alert', icon: <IcIisInfo />, text: alert }, { t: 'sep' }] : []
    if (impl === 'docs') {
      const name = sel?.startsWith('d:') ? sel.slice(2) : null
      const i = name ? s.docs.indexOf(name) : -1
      const move = (d: number) =>
        patch(s.id, (x) => {
          const a = [...x.docs]
          ;[a[i], a[i + d]] = [a[i + d], a[i]]
          return { ...x, docs: a }
        })
      return [
        { t: 'a', label: 'Dodaj...', on: () => setDlg({ k: 'addDoc', id: s.id }) },
        { t: 'a', label: 'Usuń', icon: <IcIisDelete />, dis: i < 0, on: () => (patch(s.id, (x) => ({ ...x, docs: x.docs.filter((d) => d !== name) })), setSel(null)) },
        { t: 'a', label: 'Przenieś w górę', icon: <IcIisArrow dir="up" off={i <= 0} />, dis: i <= 0, on: () => move(-1) },
        { t: 'a', label: 'Przenieś w dół', icon: <IcIisArrow dir="down" off={i < 0 || i >= s.docs.length - 1} />, dis: i < 0 || i >= s.docs.length - 1, on: () => move(1) },
        { t: 'sep' },
        { t: 'a', label: 'Wyłącz', on: na },
        {
          t: 'a',
          label: 'Przywróć nadrzędne',
          on: async () => {
            if ((await show(MSG, 'Spowoduje to przywrócenie dziedziczonej konfiguracji funkcji i usunięcie wszystkich zmian lokalnych. Czy chcesz kontynuować?', 'question', ['Tak', 'Nie'])) === 'Tak') patch(s.id, (x) => ({ ...x, docs: [...DEFAULT_DOCS] }))
          },
        },
        { t: 'sep' },
        help,
      ]
    }
    if (impl === 'browse')
      return [
        ...(!s.dirBrowse ? ([{ t: 'alert', icon: <IcIisWarnTri />, text: 'Przeglądanie katalogów zostało wyłączone.' }, { t: 'sep' }] as A[]) : alertA),
        { t: 'a', label: 'Zastosuj', on: () => setAlert('Zmiany zostały pomyślnie zapisane.') },
        { t: 'a', label: 'Anuluj', on: () => setBrowseCols({ time: true, size: true, ext: true, date: true, long: false }) },
        { t: 'a', label: s.dirBrowse ? 'Wyłącz' : 'Włącz', on: () => (patch(s.id, (x) => ({ ...x, dirBrowse: !x.dirBrowse })), setAlert(null)) },
        { t: 'sep' },
        help,
      ]
    if (impl === 'redirect') {
      const d = draft ?? redirectDraftOf(s)
      return [
        ...alertA,
        {
          t: 'a',
          label: 'Zastosuj',
          on: () => {
            if (d.on && !d.url.trim()) return void show(MSG, 'Wprowadź miejsce docelowe przekierowania.', 'error')
            patch(s.id, (x) => ({ ...x, redirect: d.on && d.url.trim() ? { url: d.url.trim(), exact: d.exact, childOnly: d.child, status: d.code } : undefined }))
            setAlert('Zmiany zostały pomyślnie zapisane.')
          },
        },
        { t: 'a', label: 'Anuluj', on: () => (setDraft(redirectDraftOf(s)), setAlert(null)) },
        { t: 'sep' },
        help,
      ]
    }
    if (impl === 'urlauth') {
      const i = sel?.startsWith('u:') ? Number(sel.slice(2)) : -1
      return [
        { t: 'a', label: 'Dodaj regułę Zezwalaj...', on: () => setDlg({ k: 'uarule', id: s.id, type: 'allow' }) },
        { t: 'a', label: 'Dodaj regułę Odmów...', on: () => setDlg({ k: 'uarule', id: s.id, type: 'deny' }) },
        { t: 'sep' },
        { t: 'a', label: 'Edytuj ustawienia funkcji...', on: na },
        ...(i >= 0
          ? ([
              { t: 'sep' },
              { t: 'a', label: 'Edytuj...', on: na },
              { t: 'a', label: 'Usuń', icon: <IcIisDelete />, on: () => (patch(s.id, (x) => ({ ...x, urlAuth: urlAuthRules(x).filter((_, k) => k !== i) })), setSel(null)) },
            ] as A[])
          : []),
        { t: 'sep' },
        help,
      ]
    }
    if (impl === 'ftprules') {
      const i = sel?.startsWith('x:') ? Number(sel.slice(2)) : -1
      return [
        { t: 'a', label: 'Dodaj regułę Zezwalaj...', on: () => setDlg({ k: 'rule', id: s.id }) },
        { t: 'a', label: 'Dodaj regułę Odmów...', on: () => setDlg({ k: 'rule', id: s.id, deny: true }) },
        { t: 'sep' },
        { t: 'a', label: 'Edytuj ustawienia funkcji...', on: na },
        { t: 'sep' },
        { t: 'a', label: 'Edytuj...', dis: i < 0, on: na },
        { t: 'a', label: 'Usuń', icon: <IcIisDelete />, dis: i < 0, on: () => (patch(s.id, (x) => withFtpRules(x, ftpRulesOf(x).filter((_, k) => k !== i))), setSel(null)) },
        { t: 'sep' },
        help,
      ]
    }
    if (impl === 'auth' || impl === 'ftpauth') {
      const key = sel?.startsWith('a:') ? sel.slice(2) : null
      const fa = impl === 'ftpauth' ? ftpAuthOf(s) : s.auth
      const known = !!key && key in fa
      const on = known ? (fa as Record<string, boolean>)[key!] : false
      const set = (val: boolean) => patch(s.id, (x) => (impl === 'ftpauth' ? withFtpAuth(x, key as 'anonymous' | 'basic', val) : { ...x, auth: { ...x.auth, [key!]: val } }))
      return [
        ...(known ? ([on ? { t: 'a', label: 'Wyłącz', on: () => set(false) } : { t: 'a', label: 'Włącz', on: () => set(true) }, { t: 'a', label: 'Edytuj...', on: na }, { t: 'sep' }] as A[]) : []),
        help,
      ]
    }
    return [help]
  }

  // ---------------- centre: pages ----------------
  const filterBar = (opts: { groups: string[]; views?: boolean }) => (
    <div className="iis-fbar">
      <label className="iis-fbar-f">
        Filtr:
        <span className="iis-combo">
          <input value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filtr" />
          <span className="dd">▾</span>
        </span>
      </label>
      <button className="iis-tbtn" disabled={!filter}>
        <IcIisFilterFunnel off={!filter} /> Przejdź <span className="dd">▾</span>
      </button>
      <button className="iis-tbtn" onClick={() => setFilter('')}>
        <IcIisShowAll /> Pokaż wszystko
      </button>
      <span className="iis-vsep" />
      <label className="iis-fbar-g">
        Grupuj według:
        <select value={opts.views ? group : opts.groups.includes(lgroup) ? lgroup : opts.groups[0]} onChange={(e) => (opts.views ? setGroup(e.target.value as Grouping) : setLgroup(e.target.value))} aria-label="Grupuj według">
          {opts.groups.map((g) => (
            <option key={g}>{g}</option>
          ))}
        </select>
      </label>
      {opts.views && (
        <button
          className="iis-tbtn"
          aria-label="Widok"
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect()
            api.menuAt(r.left, r.bottom, [
              { label: 'Ikony', bold: mode === 'icons', onClick: () => setMode('icons') },
              { label: 'Kafelki', bold: mode === 'tiles', onClick: () => setMode('tiles') },
              { label: 'Lista', bold: mode === 'list', onClick: () => setMode('list') },
            ])
          }}
        >
          <IcIisViews /> <span className="dd">▾</span>
        </button>
      )}
    </div>
  )
  const head = (icon: ReactNode, title: string) => (
    <div className="iis-phead">
      {icon}
      <h2>{title}</h2>
    </div>
  )
  const grid = (cols: string[], rows: { key: string; icon?: ReactNode; cells: ReactNode[]; menu?: MenuItem[]; open?: () => void }[], widths?: number[]) => (
    <div className="iis-grid" role="grid" onContextMenu={(e) => e.preventDefault()}>
      <table>
        <thead>
          <tr>
            {cols.map((c, i) => (
              <th key={c} style={{ width: widths?.[i] ?? 120 }}>
                {c}
              </th>
            ))}
            <th className="fill" />
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr
              key={r.key}
              data-row={r.key}
              className={sel === r.key ? 'on' : ''}
              onClick={() => (setSel(r.key), api.compact && sel === r.key && r.open?.())}
              onDoubleClick={() => r.open?.()}
              onContextMenu={(e) => (e.preventDefault(), setSel(r.key), r.menu && ctx(e, r.menu))}
            >
              {r.cells.map((c, i) => (
                <td key={i}>
                  {i === 0 && r.icon ? (
                    <span className="iis-cell1">
                      {r.icon}
                      {c}
                    </span>
                  ) : (
                    c
                  )}
                </td>
              ))}
              <td className="fill" />
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )

  const featuresHome = () => {
    const list = visible.filter((f) => !filter || f.label.toLowerCase().includes(filter.toLowerCase())).sort((a, b) => a.label.localeCompare(b.label, 'pl'))
    const groups: [string, FDef[]][] =
      group === 'Brak grupowania'
        ? [['', list]]
        : [...new Set(list.map((f) => (group === 'Obszar' ? f.area : f.cat)))].sort((a, b) => (a === 'Zarządzanie' ? 1 : b === 'Zarządzanie' ? -1 : a.localeCompare(b, 'pl'))).map((g) => [g, list.filter((f) => (group === 'Obszar' ? f.area : f.cat) === g)])
    return (
      <div className="iis-page">
        {head(site ? (dirRel ? <IcIisFolder size={32} /> : <IcIisSite size={32} />) : <IcIisServer32 />, `Dom ${homeName}`)}
        {filterBar({ groups: ['Obszar', 'Kategoria', 'Brak grupowania'], views: true })}
        <div className={`iis-feats ${mode}`} role="listbox" aria-label="Widok funkcji">
          {groups.map(([g, fs]) => (
            <div key={g || 'all'} className="iis-fgroup">
              {g && (
                <button className="iis-ghead" onClick={() => setFolded((o) => (o.has(g) ? new Set([...o].filter((x) => x !== g)) : new Set([...o, g])))} aria-expanded={!folded.has(g)}>
                  <span>{g}</span>
                  <i />
                  <b className={folded.has(g) ? 'down' : ''}>⌃</b>
                </button>
              )}
              {!folded.has(g) && (
                <div className="iis-tiles">
                  {fs.map((f) => (
                    <button
                      key={f.key}
                      role="option"
                      aria-selected={fsel === f.key}
                      className={`iis-tile ${fsel === f.key ? 'on' : ''}`}
                      title={f.label}
                      onClick={() => (setFsel(f.key), api.compact && openFeat(f.key))}
                      onDoubleClick={() => openFeat(f.key)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), openFeat(f.key))}
                      onContextMenu={(e) => (e.preventDefault(), setFsel(f.key), ctx(e, [{ label: 'Otwórz funkcję', bold: true, onClick: () => openFeat(f.key) }]))}
                    >
                      <FeatIcon id={f.icon} size={mode === 'list' ? 16 : 32} />
                      <span>{f.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    )
  }

  const featurePage = (f: FDef | undefined, s: IisSite) => {
    // the real feature pages show the icon of the selected node (the site globe), not the feature icon
    const icon = dirRel ? <IcIisFolder size={32} /> : <IcIisSite size={32} />
    if (feat === 'apps')
      return (
        <div className="iis-page">
          {head(<IcIisSite size={32} />, 'Aplikacje')}
          <p className="iis-desc">Ta strona umożliwia wyświetlanie listy aplikacji i zarządzanie nią.</p>
          {filterBar({ groups: ['Brak grupowania'] })}
          {grid(['Ścieżka wirtualna', 'Ścieżka fizyczna', 'Pula aplikacji', 'Witryna'], s.kind === 'http' ? [{ key: 'app:/', icon: <IcIisSite />, cells: ['/', s.path, s.pool, s.name] }] : [], [140, 220, 140])}
        </div>
      )
    if (feat === 'vdirs')
      return (
        <div className="iis-page">
          {head(<IcIisSite size={32} />, 'Katalogi wirtualne')}
          <p className="iis-desc">Ta strona umożliwia wyświetlanie listy katalogów wirtualnych i zarządzanie nią.</p>
          {filterBar({ groups: ['Brak grupowania'] })}
          {grid(['Ścieżka wirtualna', 'Ścieżka fizyczna', 'Tożsamość'], [], [160, 240, 120])}
        </div>
      )
    if (!f?.impl || dirRel)
      return (
        <div className="iis-page">
          {head(icon, f?.label ?? '')}
          <p className="iis-note">
            {dirRel && f?.impl
              ? 'В симуляторе эта функция настраивается на уровне сайта, а не отдельной папки: выберите сайт в дереве «Połączenia».'
              : 'В симуляторе эта функция только показана: на экзамене INF.02 она не нужна. Вернитесь назад (стрелка в адресной строке) и откройте нужную функцию.'}
          </p>
        </div>
      )
    if (f.impl === 'docs')
      return (
        <div className="iis-page">
          {head(icon, f.label)}
          <p className="iis-desc">{FEAT_DESC.docs}</p>
          {grid(['Nazwa', 'Typ wpisu'], s.docs.map((d) => ({ key: `d:${d}`, cells: [d, DEFAULT_DOCS.includes(d) ? 'Odziedziczone' : 'Lokalne'] })), [190, 90])}
        </div>
      )
    if (f.impl === 'browse') {
      const c = browseCols
      const set = (k: keyof typeof c) => (v: boolean) => setBrowseCols({ ...c, [k]: v })
      return (
        <div className="iis-page">
          {head(icon, f.label)}
          <p className="iis-desc">{FEAT_DESC.browse}</p>
          <div className="iis-fpage-body">
            <Ck on={c.time} onChange={set('time')} disabled={!s.dirBrowse}>
              Godzina
            </Ck>
            <Ck on={c.size} onChange={set('size')} disabled={!s.dirBrowse}>
              Rozmiar
            </Ck>
            <Ck on={c.ext} onChange={set('ext')} disabled={!s.dirBrowse}>
              Rozszerzenie
            </Ck>
            <Ck on={c.date} onChange={set('date')} disabled={!s.dirBrowse}>
              Data
            </Ck>
            <div className="iis-indent">
              <Ck on={c.long} onChange={set('long')} disabled={!s.dirBrowse || !c.date}>
                Data w formacie długim
              </Ck>
            </div>
          </div>
        </div>
      )
    }
    if (f.impl === 'redirect')
      return (
        <div className="iis-page">
          {head(icon, f.label)}
          <RedirectBody d={draft ?? redirectDraftOf(s)} set={(d) => (setDraft(d), setAlert(null))} />
        </div>
      )
    if (f.impl === 'urlauth') {
      const rules = urlAuthRules(s)
      const whoTxt = (r: (typeof rules)[number]) => (r.who === 'users' ? (r.value ?? '') : r.who === 'all' ? 'Wszyscy użytkownicy' : r.who === 'anon' ? 'Wszyscy użytkownicy anonimowi' : '')
      return (
        <div className="iis-page">
          {head(icon, f.label)}
          {filterBar({ groups: ['Brak grupowania'] })}
          {grid(
            ['Tryb', 'Użytkownicy', 'Role', 'Czasowniki', 'Typ wpisu'],
            rules.map((r, i) => ({ key: `u:${i}`, cells: [r.type === 'allow' ? 'Zezwalaj' : 'Odmów', whoTxt(r), r.who === 'roles' ? (r.value ?? '') : '', '', !s.urlAuth || (i === rules.length - 1 && r.type === URL_AUTH_DEFAULT[0].type && r.who === URL_AUTH_DEFAULT[0].who) ? 'Odziedziczone' : 'Lokalne'] })),
            [80, 170, 130, 90],
          )}
        </div>
      )
    }
    if (f.impl === 'ftprules')
      return (
        <div className="iis-page">
          {head(icon, f.label)}
          {grid(
            ['Tryb', 'Użytkownicy', 'Role', 'Uprawnienia'],
            ftpRulesOf(s).map((r, i) => ({ key: `x:${i}`, cells: [r.deny ? 'Odmów' : 'Zezwalaj', r.role ? '' : r.who, r.role ? r.who : '', r.perm] })),
            [80, 120, 120, 120],
          )}
        </div>
      )
    // auth / ftpauth
    const ftp = f.impl === 'ftpauth'
    const fa = ftp ? ftpAuthOf(s) : s.auth
    const rows: [string, string, boolean, string][] = ftp
      ? [
          ['anonymous', 'Uwierzytelnianie anonimowe', fa.anonymous, 'Wbudowane'],
          ['basic', 'Uwierzytelnianie podstawowe', fa.basic, 'Wbudowane'],
        ]
      : [
          ['anonymous', 'Uwierzytelnianie anonimowe', s.auth.anonymous, ''],
          ...(hasRole(st, 'Web-Basic-Auth') || s.auth.basic ? ([['basic', 'Uwierzytelnianie podstawowe', s.auth.basic, 'Żądanie HTTP 401']] as [string, string, boolean, string][]) : []),
          ...(hasRole(st, 'Web-Windows-Auth') || s.auth.windows ? ([['windows', 'Uwierzytelnianie systemu Windows', s.auth.windows, 'Żądanie HTTP 401']] as [string, string, boolean, string][]) : []),
        ]
    return (
      <div className="iis-page">
        {head(icon, f.label)}
        {filterBar({ groups: ['Brak grupowania', 'Stan', 'Typ odpowiedzi'] })}
        {grid(
          ['Nazwa', 'Stan', ftp ? 'Typ' : 'Typ odpowiedzi'],
          rows.map(([k, n, on, t]) => ({ key: `a:${k}`, cells: [n, on ? 'Włączone' : 'Wyłączone', t] })),
          [230, 90, 130],
        )}
      </div>
    )
  }

  const contentPage = () => {
    if (node === 'root' || node === 'sites' || node === 'pools') {
      const rows =
        node === 'root'
          ? [
              { key: 'pools', icon: <IcIisPools />, cells: ['Pule aplikacji', 'Pule aplikacji'], open: () => go('pools') },
              { key: 'sites', icon: <IcIisFolder globe />, cells: ['Witryny', 'Witryny'], open: () => go('sites') },
            ]
          : node === 'sites'
            ? iis.sites.map((s) => ({ key: `site:${s.id}`, icon: <IcIisSite />, cells: [s.name, 'Witryna'], open: () => go(`site:${s.id}`), menu: siteMenu(s) }))
            : iis.pools.map((pl) => ({ key: `p:${pl.name}`, icon: <IcIisPools />, cells: [pl.name, 'Pula aplikacji'] }))
      return (
        <div className="iis-page">
          {head(node === 'root' ? <IcIisServer32 /> : node === 'pools' ? <IcIisPools size={32} /> : <IcIisFolder globe size={32} />, node === 'root' ? host : node === 'pools' ? 'Pule aplikacji' : 'Witryny')}
          {filterBar({ groups: ['Brak grupowania', 'Typ'] })}
          {grid(['Nazwa', 'Typ'], rows, [220, 140])}
        </div>
      )
    }
    if (site) {
      const dir = expandPath(site.path) + (dirRel ? `\\${dirRel}` : '')
      const items = fsChildren(st, dir)
      return (
        <div className="iis-page">
          {head(dirRel ? <IcIisFolder size={32} /> : <IcIisSite size={32} />, homeName)}
          {filterBar({ groups: ['Brak grupowania', 'Typ'] })}
          {grid(
            ['Nazwa', 'Typ'],
            items
              .filter((c) => !filter || c.name.toLowerCase().includes(filter.toLowerCase()))
              .map((c) => ({ key: `f:${c.name}`, icon: c.dir ? <IcIisFolder /> : <IcIisFile />, cells: [c.name, c.dir ? 'Folder' : `Plik ${c.name.includes('.') ? c.name.split('.').pop()!.toUpperCase() : ''}`.trim()], open: c.dir ? () => go(`dir:${site.id}:${dirRel ? dirRel + '\\' : ''}${c.name}`) : undefined })),
            [220, 140],
          )}
        </div>
      )
    }
    return null
  }

  const startPage = () => (
    <div className="iis-start">
      <div className="iis-start-band">
        <span>Internet Information Services 10</span>
        <small>Menedżer internetowych usług informacyjnych</small>
      </div>
      <div className="iis-start-cols">
        <div>
          <h3>Ostatnie połączenia</h3>
          <table className="iis-start-t">
            <thead>
              <tr>
                <th>Nazwa</th>
                <th>Serwer</th>
              </tr>
            </thead>
            <tbody>
              <tr onDoubleClick={() => go('root')} onClick={() => go('root')}>
                <td>
                  <span className="iis-cell1">
                    <IcIisServer />
                    {host}
                  </span>
                </td>
                <td>localhost</td>
              </tr>
            </tbody>
          </table>
          <h3>Zadania połączenia</h3>
          <button className="iis-link" onClick={() => go('root')}>
            Połącz z hostem lokalnym
          </button>
          <button className="iis-link" onClick={na}>
            Połącz z serwerem...
          </button>
          <button className="iis-link" onClick={na}>
            Połącz z witryną...
          </button>
          <button className="iis-link" onClick={na}>
            Połącz z aplikacją...
          </button>
        </div>
        <div>
          <h3>Zasoby online</h3>
          <button className="iis-link" onClick={na}>
            Wiadomości dotyczące usług IIS
          </button>
          <button className="iis-link" onClick={na}>
            Pobieranie usług IIS
          </button>
          <button className="iis-link" onClick={na}>
            Forum usług IIS
          </button>
          <button className="iis-link" onClick={na}>
            Witryna TechNet
          </button>
          <button className="iis-link" onClick={na}>
            Witryna MSDN
          </button>
          <h3>Wiadomości dotyczące usług IIS</h3>
          <p className="iis-dim">Wiadomości dotyczące usług IIS są wyłączone. Kliknij link Włącz wiadomości dotyczące usług IIS, aby pobrać najnowsze wiadomości online.</p>
          <button className="iis-link" onClick={na}>
            Włącz wiadomości dotyczące usług IIS
          </button>
        </div>
      </div>
    </div>
  )

  const centre = (() => {
    if (node === 'start') return startPage()
    if (view === 'content') return contentPage()
    if (site && feat) return featurePage(fdef, site)
    if (node === 'root' || site) return featuresHome()
    if (node === 'pools')
      return (
        <div className="iis-page">
          {head(<IcIisPools size={32} />, 'Pule aplikacji')}
          <p className="iis-desc">Ta strona umożliwia wyświetlanie listy pul aplikacji na serwerze i zarządzanie nią. Pule aplikacji są skojarzone z procesami roboczymi, zawierają jedną lub więcej aplikacji i zapewniają izolację między różnymi aplikacjami.</p>
          {filterBar({ groups: ['Brak grupowania', 'Stan', 'Wersja środowiska .NET CLR', 'Tryb potoku zarządzanego'] })}
          {grid(
            ['Nazwa', 'Stan', 'Wersja środowiska .NET CLR', 'Tryb potoku zarządzanego', 'Tożsamość', 'Aplikacje'],
            iis.pools
              .filter((pl) => !filter || pl.name.toLowerCase().includes(filter.toLowerCase()))
              .map((pl) => ({ key: `p:${pl.name}`, icon: <IcIisPools />, cells: [pl.name, pl.running ? 'Uruchomiono' : 'Zatrzymano', pl.clr || 'Brak kodu zarządzanego', pl.pipeline, 'ApplicationPoolIdentity', String(iis.sites.filter((s) => s.pool === pl.name).length)] })),
            [150, 90, 150, 150, 160, 70],
          )}
        </div>
      )
    if (node === 'sites')
      return (
        <div className="iis-page">
          {head(<IcIisServer32 />, 'Witryny')}
          {filterBar({ groups: ['Brak grupowania', 'Stan'] })}
          {grid(
            ['Nazwa', 'Identyfikator', 'Stan', 'Powiązanie', 'Ścieżka'],
            iis.sites
              .filter((s) => !filter || s.name.toLowerCase().includes(filter.toLowerCase()))
              .map((s) => ({ key: `site:${s.id}`, icon: <IcIisSite />, cells: [s.name, String(s.id), s.running ? 'Uruchomiono' : 'Zatrzymano', s.bindings.map(bindingLabel).join(','), s.path], menu: siteMenu(s), open: () => go(`site:${s.id}`) })),
            [150, 80, 90, 190, 220],
          )}
        </div>
      )
    return null
  })()

  // ---------------- menus of the window ----------------
  const topMenu = (m: string, r: DOMRect) => {
    const items: MenuItem[] =
      m === 'Plik'
        ? [
            { label: 'Połącz z serwerem...', icon: <IcIisConnect />, onClick: na },
            { label: 'Połącz z witryną...', onClick: na },
            { label: 'Połącz z aplikacją...', onClick: na },
            { sep: true },
            { label: 'Zapisz połączenia', icon: <IcIisSave off />, disabled: true },
            { sep: true },
            { label: 'Zakończ', onClick: () => p.close() },
          ]
        : m === 'Wyświetl'
          ? [
              { label: 'Widok funkcji', bold: view === 'features', onClick: () => setView('features') },
              { label: 'Widok zawartości', bold: view === 'content', disabled: node === 'start', onClick: () => setView('content') },
              { sep: true },
              { label: 'Grupuj według: Obszar', bold: group === 'Obszar', onClick: () => setGroup('Obszar') },
              { label: 'Grupuj według: Kategoria', bold: group === 'Kategoria', onClick: () => setGroup('Kategoria') },
              { label: 'Grupuj według: Brak grupowania', bold: group === 'Brak grupowania', onClick: () => setGroup('Brak grupowania') },
              { sep: true },
              { label: 'Odśwież', icon: <IcIisRefresh />, onClick: () => {} },
            ]
          : [
              { label: 'Pomoc dotycząca usług IIS', icon: <IcIisHelp />, onClick: () => {} },
              { label: 'Usługi IIS w witrynie iis.net', onClick: () => {} },
              { sep: true },
              { label: 'Informacje o programie Menedżer internetowych usług informacyjnych (IIS)', onClick: () => void show('Informacje', 'Menedżer internetowych usług informacyjnych (IIS)\nWersja 10.0.20348.1\n© Microsoft Corporation. Wszelkie prawa zastrzeżone.', 'info') },
            ]
    menuPos.current = { x: r.left, y: r.bottom }
    api.menuAt(r.left, r.bottom, items)
  }

  // ---------------- render ----------------
  const visibleIds = tree.map((t) => t.id)
  const actsNode = (
    <>
      {acts.map((a, i) =>
        a.t === 'sep' ? (
          <div key={i} className="iis-asep" />
        ) : a.t === 'h' ? (
          a.fold ? (
            <button key={i} className="iis-ah fold" onClick={() => setFolded((o) => (o.has(a.fold!) ? new Set([...o].filter((x) => x !== a.fold)) : new Set([...o, a.fold!])))} aria-expanded={!folded.has(a.fold)}>
              <span>{a.label}</span>
              <b className={folded.has(a.fold) ? 'down' : ''}>⌃</b>
            </button>
          ) : (
            <div key={i} className="iis-ah">
              {a.label}
            </div>
          )
        ) : a.t === 'alert' ? (
          <div key={i} className="iis-alert" role="status">
            {a.icon}
            <span>{a.text}</span>
          </div>
        ) : (
          <button key={i} className="iis-act" disabled={a.dis} onClick={a.on}>
            <span className="ic">{a.icon}</span>
            <span className="tx">{a.label}</span>
          </button>
        ),
      )}
    </>
  )

  return (
    <div className={`iis ${api.compact ? 'compact' : ''}`}>
      <div className="iis-addr">
        <button className="iis-nav" aria-label="Wstecz" disabled={hist.i === 0} onClick={back}>
          <IcIisNavArrow dir="left" off={hist.i === 0} />
        </button>
        <button className="iis-nav" aria-label="Dalej" disabled={hist.i >= hist.list.length - 1} onClick={fwd}>
          <IcIisNavArrow dir="right" off={hist.i >= hist.list.length - 1} />
        </button>
        <div className="iis-crumbs" role="navigation" aria-label="Adres">
          <span className="ic">{crumbIcon}</span>
          {crumbs.map(([id, label]) => (
            <span key={id} className="iis-crumb">
              <span className="arr">▸</span>
              <button onClick={() => go(id)}>{label}</button>
            </span>
          ))}
          {kidsOf(crumbs[crumbs.length - 1][0]).length > 0 && (
            <button
              className="iis-crumb arr-btn"
              aria-label="Elementy podrzędne"
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect()
                api.menuAt(
                  r.left,
                  r.bottom,
                  kidsOf(crumbs[crumbs.length - 1][0]).map(([id, label]) => ({ label, onClick: () => go(id) })),
                )
              }}
            >
              ▸
            </button>
          )}
          {kidsOf(crumbs[crumbs.length - 1][0]).length === 0 && <span className="iis-crumb arr">▸</span>}
        </div>
        {!api.compact && (
          <div className="iis-addr-tb">
            <button aria-label="Odśwież" title="Odśwież">
              <IcIisRefresh />
            </button>
            <button aria-label="Zatrzymaj" title="Zatrzymaj" disabled>
              <IcIisStopX />
            </button>
            <button aria-label="Strona główna" title="Strona główna" onClick={() => go('start')}>
              <IcIisHome />
            </button>
            <button aria-label="Pomoc" title="Pomoc">
              <IcIisHelp /> <span className="dd">▾</span>
            </button>
          </div>
        )}
      </div>
      <div className="iis-menu" role="menubar">
        {['Plik', 'Wyświetl', 'Pomoc'].map((m) => (
          <button key={m} role="menuitem" onClick={(e) => topMenu(m, e.currentTarget.getBoundingClientRect())}>
            {m}
          </button>
        ))}
      </div>
      {api.compact && (
        <div className="iis-chips" role="tablist" aria-label="Połączenia">
          {tree.map((n) => (
            <button key={n.id} role="tab" aria-selected={node === n.id} className={node === n.id ? 'on' : ''} onClick={() => (n.kids && !open.has(n.id) && toggle(n.id), go(n.id))} onContextMenu={(e) => (e.preventDefault(), ctx(e, menuFor(n.id)))}>
              {n.icon}
              {n.id === 'root' ? host : n.label}
            </button>
          ))}
        </div>
      )}
      <div className="iis-body">
        {!api.compact && (
          <div className="iis-conn">
            <div className="iis-ph">Połączenia</div>
            <div className="iis-conn-tb">
              <button aria-label="Utwórz nowe połączenie" title="Utwórz nowe połączenie" onClick={na}>
                <IcIisConnect /> <span className="dd">▾</span>
              </button>
              <button aria-label="Zapisz połączenia" title="Zapisz połączenia" disabled>
                <IcIisSave off />
              </button>
              <button aria-label="Do góry" title="Do góry" disabled={node === 'start' || node === 'root'} onClick={() => crumbs.length > 1 && go(crumbs[crumbs.length - 2][0])}>
                <IcIisUp off={node === 'start' || node === 'root'} />
              </button>
              <button aria-label="Usuń połączenie" title="Usuń połączenie" disabled>
                <IcIisDisconnect />
              </button>
            </div>
            <div
              className="iis-tree"
              role="tree"
              tabIndex={0}
              onKeyDown={(e) => {
                const i = visibleIds.indexOf(node)
                if (e.key === 'ArrowDown' && i < visibleIds.length - 1) (e.preventDefault(), go(visibleIds[i + 1]))
                if (e.key === 'ArrowUp' && i > 0) (e.preventDefault(), go(visibleIds[i - 1]))
                if (e.key === 'ArrowRight' && tree[i]?.kids && !open.has(node)) toggle(node)
                if (e.key === 'ArrowLeft' && open.has(node)) toggle(node)
                if (e.key === 'F2' && site && node.startsWith('site:')) setRenaming(site.id)
                if (e.key === 'Delete' && site && node.startsWith('site:')) void del(site)
              }}
            >
              {tree.map((n) => (
                <div
                  key={n.id}
                  role="treeitem"
                  aria-selected={node === n.id}
                  aria-expanded={n.kids ? open.has(n.id) : undefined}
                  className={`iis-tn ${node === n.id ? 'on' : ''}`}
                  style={{ paddingLeft: 2 + n.depth * 18 }}
                  onClick={() => go(n.id)}
                  onDoubleClick={() => n.kids && toggle(n.id)}
                  onContextMenu={(e) => (e.preventDefault(), go(n.id), ctx(e, menuFor(n.id)))}
                >
                  <span
                    className={`tw ${n.kids ? (open.has(n.id) ? 'open' : 'closed') : ''}`}
                    onClick={(e) => {
                      e.stopPropagation()
                      if (n.kids) toggle(n.id)
                    }}
                  >
                    {n.kids ? (open.has(n.id) ? '⌄' : '›') : ''}
                  </span>
                  <span className="dot" />
                  {n.icon}
                  {renaming !== null && n.id === `site:${renaming}` ? <RenameInput init={n.label} onDone={(val) => rename(iis.sites.find((s) => s.id === renaming)!, val)} /> : <span className="lb">{n.label}</span>}
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="iis-center">
          <div className="iis-cframe">{centre}</div>
          {node !== 'start' && (
            <div className="iis-vtabs" role="tablist">
              <button role="tab" aria-selected={view === 'features'} className={view === 'features' ? 'on' : ''} onClick={() => setView('features')}>
                <IcIisFeatures /> Widok funkcji
              </button>
              <button role="tab" aria-selected={view === 'content'} className={view === 'content' ? 'on' : ''} onClick={() => (setView('content'), setFeat(null))}>
                <IcIisContent /> Widok zawartości
              </button>
            </div>
          )}
        </div>
        {!api.compact && (
          <div className="iis-acts" aria-label="Akcje">
            <div className="iis-ph">Akcje</div>
            <div className="iis-acts-l">{actsNode}</div>
          </div>
        )}
      </div>
      {api.compact && (
        <div className="iis-actbar" aria-label="Akcje">
          {actsNode}
        </div>
      )}
      <div className="iis-status">
        <span>{status}</span>
        <IcIisServer />
      </div>

      {dlg?.k === 'web' && (
        <AddWebsite
          iis={iis}
          types={['http', 'https']}
          onClose={() => setDlg(null)}
          show={show}
          serverIp={ipOf(st)}
          onOk={(s, pool, failed) => {
            setI((i) => ({ ...i, next: i.next + 1, pools: pool && !i.pools.some((x) => x.name === pool) ? [...i.pools, { name: pool, clr: 'v4.0', pipeline: 'Zintegrowany', running: true }] : i.pools, sites: [...i.sites, s] }))
            go(`site:${s.id}`)
            if (failed) void show(MSG, conflictMsg(s.name), 'error')
          }}
        />
      )}
      {dlg?.k === 'ftp' && <AddFtp iis={iis} onClose={() => setDlg(null)} serverIp={ipOf(st)} onOk={(s) => (setI((i) => ({ ...i, next: i.next + 1, sites: [...i.sites, s] })), go(`site:${s.id}`))} />}
      {dlg?.k === 'bind' && (() => {
        const s = iis.sites.find((x) => x.id === dlg.id)
        return s ? <Bindings site={s} serverIp={ipOf(st)} types={ftpOn ? ['http', 'https', 'ftp'] : ['http', 'https']} onClose={() => setDlg(null)} onOk={(b) => patch(dlg.id, (x) => ({ ...x, bindings: b }))} onBrowse={browse} /> : null
      })()}
      {dlg?.k === 'basic' && (() => {
        const s = iis.sites.find((x) => x.id === dlg.id)
        return s ? <BasicSettings site={s} pools={iis.pools} onClose={() => setDlg(null)} onOk={(pool, path) => patch(dlg.id, (x) => ({ ...x, pool, path }))} /> : null
      })()}
      {dlg?.k === 'adv' && (() => {
        const s = iis.sites.find((x) => x.id === dlg.id)
        return s ? <AdvancedSettings site={s} onClose={() => setDlg(null)} /> : null
      })()}
      {dlg?.k === 'addDoc' && <AddDoc onClose={() => setDlg(null)} onOk={(n) => patch(dlg.id, (s) => ({ ...s, docs: s.docs.some((d) => d.toLowerCase() === n.toLowerCase()) ? s.docs : [n, ...s.docs] }))} />}
      {dlg?.k === 'rule' && <FtpRuleDlg deny={dlg.deny} onClose={() => setDlg(null)} onOk={(r) => patch(dlg.id, (s) => withFtpRules(s, [...ftpRulesOf(s), r]))} />}
      {dlg?.k === 'uarule' && <UrlRuleDlg type={dlg.type} onClose={() => setDlg(null)} onOk={(r) => patch(dlg.id, (s) => ({ ...s, urlAuth: [r, ...urlAuthRules(s)] }))} />}
      {dlg?.k === 'pool' && <AddPool pools={iis.pools} show={show} onClose={() => setDlg(null)} onOk={(pl) => setI((i) => ({ ...i, pools: [...i.pools, pl] }))} />}
      {dlg?.k === 'ftppub' && (
        <AddFtp
          iis={iis}
          existing={iis.sites.find((s) => s.id === dlg.id)}
          serverIp={ipOf(st)}
          onClose={() => setDlg(null)}
          onOk={(s) => {
            patch(dlg.id, () => s)
            void show('Dodaj publikację FTP', 'Publikacja FTP została pomyślnie dodana.', 'info')
          }}
        />
      )}
      {msg}
    </div>
  )
}
