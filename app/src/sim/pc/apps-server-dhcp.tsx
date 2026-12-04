// Windows Server 2022: konsola DHCP (dhcpmgmt.msc) — serwer, zakresy, pula adresów, dzierżawy, zastrzeżenia, opcje.
// Every dialog changes ServerState.dhcp; the network (labs/ctx.ts windowsDhcpServers) reads only that state.
import { useState, type ReactNode } from 'react'
import { ipToInt, intToIp, networkOf, pcAddress, prefixToMask, sameSubnet, type DhcpScope, type DhcpServe } from '../net'
import { leasesOf } from '../domain'
import { ListView, Mmc } from './apps-sys'
import { DhcpScopeWizard } from './apps-server-dhcp-wiz'
import {
  WsDhcpRoot, WsExclRange, WsFilterAllow, WsFilterDeny, WsFilterFolder, WsFolder, WsFolderDown, WsLease, WsLeaseFolder, WsOptFolder, WsOption, WsPolicyFolder, WsPoolFolder, WsPoolRange, WsReservation, WsResFolder, WsServer, WsServerDown, WsServerOk,
} from './icons-ws'
import { dhcpOf, fmtLease, hasRole, scopeError, scopeId, srv, withSrv } from './server'
import { Radio, type Node } from './sv-common'
import { IpInput, Tabs, useMsg, usePc, type MenuItem, type WinProps } from './ui'
import { MMC_TAIL, subMenuItem, WsDlg, WsInfoPane, WsListBox, WsMoreActions, WsRow, WsSpin } from './ws-ui'

const srvIps = (st: { adapters: Parameters<typeof pcAddress>[0][] }) => st.adapters.map((a) => pcAddress(a)?.addr.ip).filter((x): x is string => !!x)
type Res = DhcpScope['reservations'][number]
type DDlg = { k: 'scope' } | { k: 'res'; id: string; edit?: string } | { k: 'excl'; id: string } | { k: 'opts'; id: string } | { k: 'props'; id: string } | { k: 'stats'; id: string } | { k: 'reconcile'; id: string }

/** "Obsługiwane typy" of a reservation (Nowe zastrzeżenie) */
export const SERVE_LABEL: Record<DhcpServe, string> = { both: 'Oba', dhcp: 'DHCP', bootp: 'BOOTP' }
/** "Przypisz adresy IP dynamicznie do klientów" (Właściwości zakresu → Zaawansowane) */
const SCOPE_SERVE: Record<DhcpServe, string> = { dhcp: 'Tylko DHCP', bootp: 'Tylko BOOTP', both: 'Oba' }
/** option codes the console shows, in the real naming of the Polish Windows Server */
export const OPTS: { code: string; name: string; desc: string; kind: 'ip' | 'str' | 'none' }[] = [
  { code: '002', name: 'Przesunięcie czasu', desc: 'Przesunięcie UTC w sekundach', kind: 'none' },
  { code: '003', name: 'Router', desc: 'Tablica adresów routerów uporządkowana według preferencji', kind: 'ip' },
  { code: '004', name: 'Serwery czasu', desc: 'Tablica serwerów czasu uporządkowana według preferencji', kind: 'none' },
  { code: '005', name: 'Serwery nazw', desc: 'Tablica serwerów nazw [IEN 116] uporządkowana według preferencji', kind: 'none' },
  { code: '006', name: 'Serwery DNS', desc: 'Tablica serwerów DNS uporządkowana według preferencji', kind: 'ip' },
  { code: '007', name: 'Serwery dziennika', desc: 'Tablica serwerów MIT_LCS UDP uporządkowana według preferencji', kind: 'none' },
  { code: '012', name: 'Nazwa hosta', desc: 'Nazwa hosta klienta (komputera)', kind: 'none' },
  { code: '015', name: 'Nazwa domeny DNS', desc: 'Nazwa domeny DNS dla rozpoznawania nazw hostów klienta', kind: 'str' },
  { code: '044', name: 'Serwery WINS/NBNS', desc: 'Serwery NBNS uporządkowane według preferencji', kind: 'none' },
  { code: '046', name: 'Typ węzła WINS/NBT', desc: '0x1 = węzeł B, 0x2 = węzeł P, 0x4 = węzeł M, 0x8 = węzeł H', kind: 'none' },
]
const list = (s: string) => s.split(/[,;\s]+/).filter(Boolean)
const macId = (m: string) => m.replace(/[-:]/g, '').toLowerCase()
/** the number of addresses the scope hands out: the range minus exclusions */
export function scopeSize(s: DhcpScope): number {
  const a = ipToInt(s.start) ?? 0
  const b = ipToInt(s.end) ?? -1
  let n = Math.max(0, b - a + 1)
  for (let x = a; x <= b; x++) if (s.excl.some((e) => x >= (ipToInt(e.start) ?? 1) && x <= (ipToInt(e.end) ?? 0))) n--
  return n
}
const SUBS: [string, string, (p: { size?: number }) => ReactNode][] = [
  ['pool', 'Pula adresów', WsPoolFolder],
  ['lease', 'Dzierżawy adresów', WsLeaseFolder],
  ['res', 'Zastrzeżenia', WsResFolder],
  ['opt', 'Opcje zakresu', WsOptFolder],
  ['pol', 'Zasady', WsPolicyFolder],
]
const ic = (C: (p: { size?: number }) => ReactNode) => <C size={16} />
const fmtDate = (d: Date) => `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()} ${d.toLocaleTimeString('pl-PL')}`
const POL_COLS = ['Nazwa zasady', 'Kolejność przetwarzania', 'Poziom', 'Stan', 'Opis']
const OPT_COLS = ['Nazwa opcji', 'Dostawca', 'Wartość', 'Nazwa zasady']

export function DhcpConsole(_p: WinProps) {
  const api = usePc()
  const st = api.state
  const host = st.hostname
  const dhcp = dhcpOf(st)
  const dom = srv(st).domain
  const fqdn = dom ? `${host.toLowerCase()}.${dom.name}` : host.toLowerCase()
  const [node, setNode] = useState('srv')
  const [sel, setSel] = useState<string | null>(null)
  const [dlg, setDlg] = useState<DDlg | null>(null)
  const [msg, show] = useMsg()
  const setD = (f: (d: typeof dhcp) => typeof dhcp) => api.update((s) => withSrv(s, (x) => ({ ...x, dhcp: f(x.dhcp ?? { authorized: false, scopes: [] }) })))
  const auth = dhcp.authorized
  const Proto = auth ? WsServerOk : WsServerDown
  const nodes: Node[] = [
    { id: 'root', label: 'DHCP', icon: ic(WsDhcpRoot), depth: 0 },
    { id: 'srv', label: fqdn, icon: ic(WsServer), depth: 1 },
    { id: 'ipv4', label: 'IPv4', icon: ic(Proto), depth: 2 },
    ...dhcp.scopes.flatMap((s): Node[] => {
      const id = scopeId(s)
      return [
        { id: `sc:${id}`, label: `Zakres [${id}] ${s.name}`, icon: ic(s.active ? WsFolder : WsFolderDown), depth: 3 },
        ...SUBS.flatMap(([k, l, I]): Node[] => [
          { id: `sc:${id}:${k}`, label: l, icon: ic(I), depth: 4 },
          ...(k === 'res' ? s.reservations.map((r) => ({ id: `sc:${id}:res:${r.ip}`, label: `[${r.ip}] ${r.name}`, icon: ic(WsReservation), depth: 5 })) : []),
        ]),
      ]
    }),
    { id: 'sopt', label: 'Opcje serwera', icon: ic(WsOptFolder), depth: 3 },
    { id: 'spol', label: 'Zasady', icon: ic(WsPolicyFolder), depth: 3 },
    { id: 'filt', label: 'Filtry', icon: ic(WsFilterFolder), depth: 3 },
    { id: 'filt:allow', label: 'Zezwalaj', icon: ic(WsFilterAllow), depth: 4 },
    { id: 'filt:deny', label: 'Odmów', icon: ic(WsFilterDeny), depth: 4 },
    { id: 'ipv6', label: 'IPv6', icon: ic(Proto), depth: 2 },
    { id: 'ipv6:sopt', label: 'Opcje serwera', icon: ic(WsOptFolder), depth: 3 },
  ]
  const [, sid, sub, resIp] = node.startsWith('sc:') ? node.split(':') : [0, '', '', '']
  const scope = dhcp.scopes.find((s) => scopeId(s) === sid)
  // leases handed out to the clients on the bench (the console reads them from the network)
  const leases = api.network.bench ? srvIps(st).flatMap((ip) => leasesOf(api.network.bench!.model, ip)) : []
  const leasesIn = (s: DhcpScope) => leases.filter((l) => sameSubnet(l.ip, s.start, s.prefix))
  const patchScope = (id: string, f: (s: DhcpScope) => DhcpScope) => setD((d) => ({ ...d, scopes: d.scopes.map((s) => (scopeId(s) === id ? f(s) : s)) }))
  const go = (n: string) => {
    setNode(n)
    setSel(null)
  }
  const del = async (s: DhcpScope) => {
    if ((await show('DHCP', `Usunięcie zakresu spowoduje usunięcie wszystkich informacji o dzierżawach i zastrzeżeniach dla tego zakresu.\n\nCzy na pewno chcesz usunąć zakres [${scopeId(s)}] ${s.name}?`, 'warn', ['Tak', 'Nie'])) === 'Tak') {
      setD((d) => ({ ...d, scopes: d.scopes.filter((x) => scopeId(x) !== scopeId(s)) }))
      go('ipv4')
    }
  }
  const toggle = async (s: DhcpScope) => {
    if (s.active && (await show('DHCP', `Dezaktywowanie zakresu spowoduje, że serwer DHCP przestanie wydzierżawiać adresy z tego zakresu. Czy na pewno chcesz dezaktywować zakres [${scopeId(s)}] ${s.name}?`, 'warn', ['Tak', 'Nie'])) !== 'Tak') return
    patchScope(scopeId(s), (x) => ({ ...x, active: !x.active }))
  }
  const delRes = async (id: string, ip: string) => {
    if ((await show('DHCP', `Czy na pewno chcesz usunąć zastrzeżenie ${ip}?`, 'warn', ['Tak', 'Nie'])) !== 'Tak') return
    patchScope(id, (x) => ({ ...x, reservations: x.reservations.filter((q) => q.ip !== ip) }))
    if (node.endsWith(`:res:${ip}`)) go(`sc:${id}:res`)
  }
  const delExcl = (id: string, i: number) => patchScope(id, (x) => ({ ...x, excl: x.excl.filter((_, k) => k !== i) }))
  const refresh: MenuItem = { label: 'Odśwież', onClick: () => {} }
  const exportList: MenuItem = { label: 'Eksportuj listę...', onClick: () => {} }
  const view = subMenuItem('Widok')
  const scopeMenu = (s: DhcpScope): MenuItem[] => {
    const id = scopeId(s)
    return [
      { label: 'Wyświetl statystykę...', onClick: () => setDlg({ k: 'stats', id }) },
      { sep: true },
      { label: 'Konfiguruj tryb failover...', disabled: true },
      { label: 'Replikuj zakres trybu failover...', disabled: true },
      { sep: true },
      { label: 'Uzgodnij...', onClick: () => setDlg({ k: 'reconcile', id }) },
      { label: s.active ? 'Dezaktywuj' : 'Aktywuj', onClick: () => void toggle(s) },
      { sep: true },
      subMenuItem('Wszystkie zadania'),
      { sep: true },
      view,
      { sep: true },
      { label: 'Usuń', onClick: () => void del(s) },
      refresh,
      exportList,
      { sep: true },
      { label: 'Właściwości', onClick: () => setDlg({ k: 'props', id }) },
      ...MMC_TAIL,
    ]
  }
  const subMenu = (id: string, k: string): MenuItem[] =>
    k === 'pool'
      ? [{ label: 'Nowy zakres wykluczeń...', onClick: () => setDlg({ k: 'excl', id }) }, { sep: true }, view, { sep: true }, refresh, exportList, ...MMC_TAIL]
      : k === 'res'
        ? [{ label: 'Nowe zastrzeżenie...', onClick: () => setDlg({ k: 'res', id }) }, { sep: true }, view, { sep: true }, refresh, exportList, ...MMC_TAIL]
        : k === 'opt'
          ? [{ label: 'Konfiguruj opcje...', onClick: () => setDlg({ k: 'opts', id }) }, { sep: true }, view, { sep: true }, refresh, exportList, ...MMC_TAIL]
          : k === 'lease'
            ? [view, { sep: true }, refresh, exportList, ...MMC_TAIL]
            : [{ label: 'Nowe zasady...', disabled: true }, { sep: true }, view, { sep: true }, refresh, exportList, ...MMC_TAIL]
  const toggleAuth = async () => {
    if (auth && (await show('DHCP', `Czy na pewno chcesz usunąć autoryzację serwera ${fqdn} w usłudze Active Directory?\n\nNieautoryzowany serwer DHCP nie wydzierżawia adresów klientom.`, 'warn', ['Tak', 'Nie'])) !== 'Tak') return
    setD((d) => ({ ...d, authorized: !d.authorized }))
  }
  const srvMenu: MenuItem[] = [
    { label: 'Dodaj/Usuń powiązania...', disabled: true },
    { label: auth ? 'Dezautoryzuj' : 'Autoryzuj', onClick: () => void toggleAuth() },
    { sep: true },
    { label: 'Kopia zapasowa...', disabled: true },
    { label: 'Przywróć...', disabled: true },
    { sep: true },
    subMenuItem('Wszystkie zadania'),
    { sep: true },
    view,
    { sep: true },
    { label: 'Usuń', disabled: true },
    refresh,
    exportList,
    { sep: true },
    { label: 'Właściwości', disabled: true },
    ...MMC_TAIL,
  ]
  const ipv4Menu: MenuItem[] = [
    { label: 'Wyświetl statystykę...', disabled: !dhcp.scopes.length, onClick: () => dhcp.scopes[0] && setDlg({ k: 'stats', id: scopeId(dhcp.scopes[0]) }) },
    { label: 'Nowy zakres...', onClick: () => setDlg({ k: 'scope' }) },
    ...(dhcp.scopes.length ? [{ label: 'Nowy superzakres...', disabled: true }] : []),
    { label: 'Nowy zakres multiemisji...', disabled: true },
    { sep: true },
    { label: 'Konfiguruj tryb failover...', disabled: true },
    { label: 'Replikuj zakresy trybu failover...', disabled: true },
    { sep: true },
    { label: 'Definiuj klasy użytkowników...', disabled: true },
    { label: 'Definiuj klasy dostawców...', disabled: true },
    { sep: true },
    { label: 'Uzgodnij wszystkie zakresy...', disabled: !dhcp.scopes.length, onClick: () => dhcp.scopes[0] && setDlg({ k: 'reconcile', id: scopeId(dhcp.scopes[0]) }) },
    { sep: true },
    { label: 'Ustaw uprzednio zdefiniowane opcje...', disabled: true },
    { sep: true },
    refresh,
    { sep: true },
    { label: 'Właściwości', disabled: true },
    ...MMC_TAIL,
  ]
  const resMenu = (id: string, r: Res): MenuItem[] => [
    { label: 'Konfiguruj opcje...', disabled: true },
    { sep: true },
    view,
    { sep: true },
    { label: 'Usuń', onClick: () => void delRes(id, r.ip) },
    refresh,
    { sep: true },
    { label: 'Właściwości', onClick: () => setDlg({ k: 'res', id, edit: r.ip }) },
    ...MMC_TAIL,
  ]
  const nodeMenu = (id: string): MenuItem[] => {
    if (id === 'srv') return srvMenu
    if (id === 'ipv4') return ipv4Menu
    if (id === 'root') return [{ label: 'Dodaj serwer...', disabled: true }, { sep: true }, view, { sep: true }, refresh, exportList, ...MMC_TAIL]
    if (id === 'sopt' || id === 'ipv6:sopt') return [{ label: 'Konfiguruj opcje...', disabled: true }, { sep: true }, view, { sep: true }, refresh, exportList, ...MMC_TAIL]
    if (id === 'spol' || id.startsWith('filt')) return [{ label: id === 'spol' ? 'Nowe zasady...' : 'Nowy filtr...', disabled: true }, { sep: true }, view, { sep: true }, refresh, exportList, ...MMC_TAIL]
    if (id === 'ipv6') return [{ label: 'Nowy zakres...', disabled: true }, { sep: true }, refresh, { sep: true }, { label: 'Właściwości', disabled: true }, ...MMC_TAIL]
    const [, s, k, ip] = id.startsWith('sc:') ? id.split(':') : []
    const sc = s ? dhcp.scopes.find((x) => scopeId(x) === s) : undefined
    if (!sc) return []
    if (k === 'res' && ip) {
      const r = sc.reservations.find((x) => x.ip === ip)
      return r ? resMenu(s, r) : []
    }
    return k ? subMenu(s, k) : scopeMenu(sc)
  }
  const nodeLabel = (id: string) => nodes.find((n) => n.id === id)?.label ?? 'DHCP'
  // Akcje: the node + the selected item, each with "Więcej akcji ›" (the same menu as the right click)
  const selMenu = (): [string, MenuItem[]] | null => {
    if (!sel) return null
    if (node === 'srv' || node === 'ipv4' || node === 'filt' || (scope && !sub)) {
      const n = scope && !sub ? `sc:${sid}:${sel}` : sel
      return [nodeLabel(n), nodeMenu(n)]
    }
    if (scope && sub === 'res') {
      const r = scope.reservations.find((x) => x.ip === sel)
      return r ? [`[${r.ip}] ${r.name}`, resMenu(sid, r)] : null
    }
    if (scope && sub === 'pool' && sel.startsWith('e')) return [scope.excl[Number(sel.slice(1))]?.start ?? '', [{ label: 'Usuń', onClick: () => delExcl(sid, Number(sel.slice(1))) }, { sep: true }, refresh, ...MMC_TAIL]]
    if (scope && sub === 'opt') return [sel, [{ label: 'Właściwości', onClick: () => setDlg({ k: 'opts', id: sid }) }, { label: 'Usuń', onClick: () => delOpt(sid, sel) }, ...MMC_TAIL]]
    return null
  }
  const sm = selMenu()
  const actions = (
    <>
      <WsMoreActions title={nodeLabel(node)} items={nodeMenu(node)} />
      {sm && <WsMoreActions sel title={sm[0]} items={sm[1]} />}
    </>
  )
  const delOpt = (id: string, code: string) => patchScope(id, (x) => ({ ...x, ...(code === '003' ? { router: '' } : code === '006' ? { dns: '' } : { dnsDomain: '' }) }))
  const optRows = (s: DhcpScope) =>
    [
      ...(s.router ? [{ key: '003', icon: ic(WsOption), cells: ['003 Router', 'Standardowy', list(s.router).join(', '), 'Brak'] }] : []),
      ...(s.dns ? [{ key: '006', icon: ic(WsOption), cells: ['006 Serwery DNS', 'Standardowy', list(s.dns).join(', '), 'Brak'] }] : []),
      ...(s.dnsDomain ? [{ key: '015', icon: ic(WsOption), cells: ['015 Nazwa domeny DNS', 'Standardowy', s.dnsDomain, 'Brak'] }] : []),
    ].map((r) => ({ ...r, menu: [{ label: 'Właściwości', bold: true, onClick: () => setDlg({ k: 'opts', id: scopeId(s) }) }, { label: 'Usuń', onClick: () => delOpt(scopeId(s), r.key) }, ...MMC_TAIL] as MenuItem[] }))
  const dScope = dlg && 'id' in dlg ? dhcp.scopes.find((s) => scopeId(s) === dlg.id) : undefined
  const lv = (cols: string[], rows: Parameters<typeof ListView>[0]['rows'], onOpen: (k: string) => void, blank: MenuItem[]) => <ListView cols={cols} rows={rows} sel={sel} onSel={setSel} onOpen={onOpen} onBlankMenu={blank} />
  const myIp = srvIps(st)[0] ?? ''
  const res = scope && resIp ? scope.reservations.find((r) => r.ip === resIp) : undefined

  const pane = (() => {
    if (node === 'root') return lv(['Nazwa', 'Stan'], [{ key: 'srv', icon: ic(WsServer), cells: [fqdn, auth ? 'Autoryzowany' : 'Nieautoryzowany'], menu: srvMenu }], () => go('srv'), [])
    if (node === 'srv')
      return lv(['Nazwa'], [{ key: 'ipv4', icon: ic(Proto), cells: ['IPv4'], menu: ipv4Menu }, { key: 'ipv6', icon: ic(Proto), cells: ['IPv6'], menu: nodeMenu('ipv6') }], go, srvMenu)
    if (node === 'ipv4') {
      if (!dhcp.scopes.length)
        return (
          <WsInfoPane title="Dodawanie zakresu">
            <p>Zakres to zestaw adresów IP przyporządkowanych do komputerów żądających dynamicznych adresów IP. Zakres trzeba utworzyć i skonfigurować. Aby można było przyporządkowywać dynamiczne adresy IP, musisz utworzyć i aktywować zakres.</p>
            <p>Aby dodać nowy zakres, wybierz w menu „Akcja” polecenie „Nowy zakres”.</p>
            <p>Więcej informacji o konfigurowaniu serwera DHCP można znaleźć w Pomocy online.</p>
          </WsInfoPane>
        )
      return lv(
        ['Zawartość serwera DHCP', 'Stan', 'Opis', 'Stan trybu failover'],
        [
          ...dhcp.scopes.map((s) => ({ key: `sc:${scopeId(s)}`, icon: ic(s.active ? WsFolder : WsFolderDown), cells: [`Zakres [${scopeId(s)}] ${s.name}`, s.active ? '** Aktywny **' : '** Nieaktywny **', s.desc, 'Niedostępne'], off: !s.active, menu: scopeMenu(s) })),
          { key: 'sopt', icon: ic(WsOptFolder), cells: ['Opcje serwera', '', '', ''], menu: nodeMenu('sopt') },
          { key: 'spol', icon: ic(WsPolicyFolder), cells: ['Zasady', '', '', ''], menu: nodeMenu('spol') },
          { key: 'filt', icon: ic(WsFilterFolder), cells: ['Filtry', '', '', ''], menu: nodeMenu('filt') },
        ],
        go,
        ipv4Menu,
      )
    }
    if (node === 'filt') return lv(['Nazwa'], [{ key: 'filt:allow', icon: ic(WsFilterAllow), cells: ['Zezwalaj'], menu: nodeMenu('filt:allow') }, { key: 'filt:deny', icon: ic(WsFilterDeny), cells: ['Odmów'], menu: nodeMenu('filt:deny') }], go, nodeMenu('filt'))
    if (node === 'filt:allow' || node === 'filt:deny') return lv(['Adres MAC', 'Opis'], [], () => {}, nodeMenu(node))
    if (node === 'sopt' || node === 'ipv6:sopt')
      return (
        <WsInfoPane title="Opcje serwera">
          <p>Opcje serwera to ustawienia konfiguracji (na przykład adresy serwerów DNS), które serwer DHCP przypisuje wszystkim klientom ze wszystkich zakresów. Opcje zakresu i zastrzeżenia mają pierwszeństwo przed opcjami serwera.</p>
          <p>Aby skonfigurować opcję serwera, w menu „Akcja” kliknij polecenie „Konfiguruj opcje”.</p>
        </WsInfoPane>
      )
    if (node === 'spol') return lv(POL_COLS, [], () => {}, nodeMenu('spol'))
    if (node === 'ipv6')
      return (
        <WsInfoPane title="Dodawanie zakresu">
          <p>Zakres to zestaw adresów IPv6 przyporządkowanych do komputerów żądających dynamicznych adresów IPv6. Aby dodać nowy zakres, wybierz w menu „Akcja” polecenie „Nowy zakres”.</p>
        </WsInfoPane>
      )
    if (!scope) return null
    if (!sub) return lv(['Zawartość zakresu'], SUBS.map(([k, l, I]) => ({ key: k, icon: ic(I), cells: [l], menu: subMenu(sid, k) })), (k) => go(`sc:${sid}:${k}`), scopeMenu(scope))
    if (sub === 'pool')
      return lv(
        ['Początkowy adres IP', 'Końcowy adres IP', 'Opis'],
        [
          { key: 'r', icon: ic(WsPoolRange), cells: [scope.start, scope.end, 'Zakres adresów do rozpowszechniania'], menu: subMenu(sid, 'pool') },
          ...scope.excl.map((e, i) => ({ key: `e${i}`, icon: ic(WsExclRange), cells: [e.start, e.end, 'Adresy IP wykluczone z rozpowszechniania'], menu: [{ label: 'Usuń', onClick: () => delExcl(sid, i) }, { sep: true }, refresh, ...MMC_TAIL] as MenuItem[] })),
        ],
        () => {},
        subMenu(sid, 'pool'),
      )
    if (sub === 'lease')
      return lv(
        ['Adres IP klienta', 'Nazwa', 'Wygaśnięcie dzierżawy', 'Typ', 'Unikatowy identyfikator', 'Opis', 'Ochrona dostępu do sieci', 'Wygaśnięcie okresu próbnego', 'Filtr', 'Zasady'],
        leasesIn(scope).map((l) => {
          const r = scope.reservations.find((x) => macId(x.mac) === macId(l.mac))
          return {
            key: l.ip,
            icon: ic(r ? WsReservation : WsLease),
            cells: [l.ip, l.name, r ? 'Zastrzeżenie (aktywne)' : scope.unlimited ? 'Nieograniczony' : fmtDate(new Date(Date.now() + scope.leaseMin * 60000)), r ? SERVE_LABEL[r.type ?? 'both'] : 'DHCP', macId(l.mac), r?.desc ?? '', 'Pełny dostęp', 'Nie dotyczy', 'Brak', 'Brak'],
            menu: [{ label: 'Usuń', disabled: true }, refresh, ...MMC_TAIL] as MenuItem[],
          }
        }),
        () => {},
        subMenu(sid, 'lease'),
      )
    if (sub === 'res' && res) return lv(OPT_COLS, [], () => {}, resMenu(sid, res))
    if (sub === 'res') {
      if (!scope.reservations.length)
        return (
          <WsInfoPane title="Zastrzeżenia">
            <p>Zastrzeżenie gwarantuje, że klient DHCP ma zawsze przyporządkowany ten sam adres IP.</p>
            <p>Aby dodać zastrzeżenie, kliknij w menu „Akcja” polecenie „Nowe zastrzeżenie”.</p>
            <p>Uwaga: Wykluczenie zapobiega udostępnianiu klientowi DHCP adresu z określonego przedziału adresów. Zakres wykluczeń może być definiowany w puli adresów.</p>
            <p>Więcej informacji o zastrzeżeniach i wykluczeniach można znaleźć w Pomocy online.</p>
          </WsInfoPane>
        )
      return lv(['Zastrzeżenia'], scope.reservations.map((r) => ({ key: r.ip, icon: ic(WsReservation), cells: [`[${r.ip}] ${r.name}`], menu: resMenu(sid, r) })), (k) => go(`sc:${sid}:res:${k}`), subMenu(sid, 'res'))
    }
    if (sub === 'opt') {
      if (!optRows(scope).length)
        return (
          <WsInfoPane title="Opcje zakresu">
            <p>Opcje zakresu to ustawienia konfiguracji (na przykład adresy routerów i serwerów DNS), które serwer DHCP przypisuje klientom tego zakresu. Opcje zakresu mają pierwszeństwo przed opcjami serwera.</p>
            <p>Aby skonfigurować opcję zakresu, w menu „Akcja” kliknij polecenie „Konfiguruj opcje”.</p>
          </WsInfoPane>
        )
      return lv(OPT_COLS, optRows(scope), () => setDlg({ k: 'opts', id: sid }), subMenu(sid, 'opt'))
    }
    return lv(POL_COLS, [], () => {}, subMenu(sid, 'pol'))
  })()

  return (
    <Mmc title="DHCP" nodes={nodes} cur={node} onNode={go} actions={actions} nodeMenu={nodeMenu}>
      {pane}
      {dlg?.k === 'scope' && (
        <DhcpScopeWizard
          hostDomain={dom?.name ?? ''}
          dnsIps={hasRole(st, 'DNS') && myIp ? [myIp] : []}
          resolve={(n) => (myIp && [host.toLowerCase(), fqdn].includes(n.toLowerCase().replace(/\.$/, '')) ? myIp : null)}
          existing={dhcp.scopes}
          show={show}
          onClose={() => setDlg(null)}
          onOk={(s) => {
            setD((d) => ({ ...d, scopes: [...d.scopes, s] }))
            go('ipv4')
          }}
        />
      )}
      {dlg?.k === 'res' && dScope && <ResDlg scope={dScope} edit={dlg.edit} onClose={() => setDlg(null)} onOk={(r, old) => patchScope(dlg.id, (x) => ({ ...x, reservations: [...x.reservations.filter((q) => q.ip !== (old ?? r.ip)), r] }))} />}
      {dlg?.k === 'excl' && dScope && <ExclDlg scope={dScope} onClose={() => setDlg(null)} onAdd={(e) => patchScope(dlg.id, (x) => ({ ...x, excl: [...x.excl, e] }))} />}
      {dlg?.k === 'opts' && dScope && <OptsDlg scope={dScope} onClose={() => setDlg(null)} onOk={(p) => patchScope(dlg.id, (x) => ({ ...x, ...p }))} />}
      {dlg?.k === 'props' && dScope && <ScopeProps scope={dScope} others={dhcp.scopes.filter((s) => s !== dScope)} onClose={() => setDlg(null)} onOk={(s) => patchScope(dlg.id, () => s)} />}
      {dlg?.k === 'stats' && dScope && <StatsDlg scope={dScope} inUse={leasesIn(dScope).length} onClose={() => setDlg(null)} />}
      {dlg?.k === 'reconcile' && dScope && <ReconcileDlg scope={dScope} show={show} onClose={() => setDlg(null)} />}
      {msg}
    </Mmc>
  )
}

const Btn = ({ children, onClick, disabled, primary }: { children: ReactNode; onClick?: () => void; disabled?: boolean; primary?: boolean }) => (
  <button className={`w-btn ${primary ? 'primary' : ''}`} onClick={onClick} disabled={disabled}>
    {children}
  </button>
)
const OkCancelApply = ({ onOk, onCancel }: { onOk: () => void; onCancel: () => void }) => (
  <>
    <Btn primary onClick={onOk}>
      OK
    </Btn>
    <Btn onClick={onCancel}>Anuluj</Btn>
    <Btn onClick={onOk}>Zastosuj</Btn>
  </>
)

// ---------------- Nowe zastrzeżenie / Właściwości zastrzeżenia ----------------
function ResDlg({ scope, edit, onClose, onOk }: { scope: DhcpScope; edit?: string; onClose: () => void; onOk: (r: Res, old?: string) => void }) {
  const ex = edit ? scope.reservations.find((r) => r.ip === edit) : undefined
  const [name, setName] = useState(ex?.name ?? '')
  const [ip, setIp] = useState(ex?.ip ?? '')
  const [mac, setMac] = useState(ex?.mac ?? '')
  const [desc, setDesc] = useState(ex?.desc ?? '')
  const [type, setType] = useState<DhcpServe>(ex?.type ?? 'both')
  const [err, setErr] = useState('')
  const add = () => {
    const x = ipToInt(ip)
    if (!name.trim()) return setErr('Wprowadź nazwę zastrzeżenia.')
    if (x === null || !sameSubnet(ip, scope.start, scope.prefix)) return setErr(`Określony adres IP nie należy do podsieci zakresu (${scopeId(scope)}/${scope.prefix}).`)
    if (x < (ipToInt(scope.start) ?? 0) || x > (ipToInt(scope.end) ?? 0)) return setErr('Określony adres IP jest poza zakresem adresów tego zakresu.')
    if (!/^([0-9a-f]{2}[-:]?){5}[0-9a-f]{2}$/i.test(mac.trim())) return setErr('Wprowadź prawidłowy adres MAC (12 cyfr szesnastkowych).')
    const m = mac.trim().replace(/[-:]/g, '').toUpperCase()
    if (scope.reservations.some((r) => r.ip === ip && r.ip !== ex?.ip)) return setErr('Określony adres IP jest już używany przez inne zastrzeżenie.')
    if (scope.reservations.some((r) => r.mac.replace(/[-:]/g, '').toUpperCase() === m && r.ip !== ex?.ip)) return setErr('Określony unikatowy identyfikator jest już używany przez inne zastrzeżenie.')
    onOk({ name: name.trim(), ip, mac: m, desc, ...(type !== 'both' ? { type } : {}) }, ex?.ip)
    if (ex) return onClose()
    // like the real dialog: it stays open for the next reservation
    setName('')
    setIp(networkOf(scope.start, scope.prefix).replace(/\.0$/, '.'))
    setMac('')
    setDesc('')
    setType('both')
    setErr('')
  }
  const fields = (
    <>
      <WsRow label="Nazwa zastrzeżenia:" htmlFor="rs-name" w={118}>
        <input id="rs-name" className="w-input" autoFocus value={name} onChange={(e) => setName(e.target.value)} />
      </WsRow>
      <WsRow label="Adres IP:" w={118}>
        <IpInput id="rs-ip" label="Adres IP zastrzeżenia" value={ip} onChange={setIp} />
      </WsRow>
      <WsRow label="Adres MAC:" htmlFor="rs-mac" w={118}>
        <input id="rs-mac" className="w-input" autoCapitalize="off" spellCheck={false} value={mac} onChange={(e) => setMac(e.target.value)} />
      </WsRow>
      <WsRow label="Opis:" htmlFor="rs-desc" w={118}>
        <input id="rs-desc" className="w-input" value={desc} onChange={(e) => setDesc(e.target.value)} />
      </WsRow>
      <fieldset className="wsd-group">
        <legend>Obsługiwane typy</legend>
        {(['both', 'dhcp', 'bootp'] as const).map((k) => (
          <Radio key={k} name="rs-type" on={type === k} onChange={() => setType(k)}>
            {SERVE_LABEL[k]}
          </Radio>
        ))}
      </fieldset>
      {err && <p className="wsd-err">{err}</p>}
    </>
  )
  if (ex)
    return (
      <WsDlg title={`Właściwości: [${ex.ip}] ${ex.name}`} width={410} onEnter={add} onClose={onClose} buttons={<OkCancelApply onOk={add} onCancel={onClose} />}>
        <Tabs tabs={['Ogólne', 'DNS', 'Ochrona dostępu do sieci']} cur={0} onChange={() => {}} />
        <div className="wsd-tabpage">{fields}</div>
      </WsDlg>
    )
  return (
    <WsDlg
      title="Nowe zastrzeżenie"
      width={330}
      onEnter={add}
      onClose={onClose}
      buttons={
        <>
          <Btn onClick={add}>Dodaj</Btn>
          <Btn onClick={onClose}>Zamknij</Btn>
        </>
      }
    >
      <p>Podaj informacje o zastrzeżonym kliencie.</p>
      {fields}
    </WsDlg>
  )
}

// ---------------- Pula adresów → Nowy zakres wykluczeń ----------------
function ExclDlg({ scope, onClose, onAdd }: { scope: DhcpScope; onClose: () => void; onAdd: (e: { start: string; end: string }) => void }) {
  const [s, setS] = useState('')
  const [e, setE] = useState('')
  const [err, setErr] = useState('')
  const add = () => {
    const a = ipToInt(s)
    const end = e || s
    const b = ipToInt(end)
    if (a === null) return setErr('Wprowadź prawidłowy początkowy adres IP.')
    if (b === null || b < a) return setErr('Końcowy adres IP musi być większy lub równy początkowemu adresowi IP.')
    if (a < (ipToInt(scope.start) ?? 0) || b > (ipToInt(scope.end) ?? 0)) return setErr(`Zakres wykluczeń musi mieścić się w zakresie adresów ${scope.start} – ${scope.end}.`)
    if (scope.excl.some((x) => a <= (ipToInt(x.end) ?? 0) && b >= (ipToInt(x.start) ?? 0))) return setErr('Określony zakres wykluczeń nakłada się na istniejący zakres wykluczeń.')
    onAdd({ start: s, end })
    setS('')
    setE('')
    setErr('')
  }
  return (
    <WsDlg
      title="Dodawanie wykluczenia"
      width={300}
      onEnter={add}
      onClose={onClose}
      buttons={
        <>
          <Btn primary onClick={add}>
            Dodaj
          </Btn>
          <Btn onClick={onClose}>Zamknij</Btn>
        </>
      }
    >
      <p>Wpisz zakres adresów IP, który chcesz wykluczyć. Jeśli chcesz wykluczyć pojedynczy adres, wpisz go tylko w polu Początkowy adres IP.</p>
      <WsRow label="Początkowy adres IP:" w={118}>
        <IpInput id="ex-start" label="Początkowy adres IP" value={s} onChange={setS} />
      </WsRow>
      <WsRow label="Końcowy adres IP:" w={118}>
        <IpInput id="ex-end" label="Końcowy adres IP" value={e} onChange={setE} />
      </WsRow>
      {err && <p className="wsd-err">{err}</p>}
    </WsDlg>
  )
}

// ---------------- Opcje zakresu (Konfiguruj opcje...) ----------------
function OptsDlg({ scope, onClose, onOk }: { scope: DhcpScope; onClose: () => void; onOk: (p: Pick<DhcpScope, 'router' | 'dns' | 'dnsDomain'>) => void }) {
  const [tab, setTab] = useState(0)
  const [on, setOn] = useState<Record<string, boolean>>({ '003': !!scope.router, '006': !!scope.dns, '015': !!scope.dnsDomain })
  const [routers, setRouters] = useState(list(scope.router))
  const [dns, setDns] = useState(list(scope.dns))
  const [domain, setDomain] = useState(scope.dnsDomain)
  const [cur, setCur] = useState('003')
  const [ipIn, setIpIn] = useState('')
  const [pick, setPick] = useState<string | null>(null)
  const [err, setErr] = useState('')
  const o = OPTS.find((x) => x.code === cur)!
  const arr = cur === '003' ? routers : dns
  const setArr = cur === '003' ? setRouters : setDns
  const add = () => {
    if (ipToInt(ipIn.trim()) === null) return setErr('Wprowadź prawidłowy adres IP.')
    if (cur === '003' && !sameSubnet(ipIn.trim(), scope.start, scope.prefix)) return setErr('Adres routera musi należeć do tej samej podsieci co zakres.')
    setErr('')
    setArr([...arr.filter((x) => x !== ipIn.trim()), ipIn.trim()])
    setOn({ ...on, [cur]: true })
    setIpIn('')
  }
  const move = (d: -1 | 1) => {
    if (!pick) return
    const i = arr.indexOf(pick)
    const j = i + d
    if (j < 0 || j >= arr.length) return
    const n = [...arr]
    ;[n[i], n[j]] = [n[j], n[i]]
    setArr(n)
  }
  const ok = () => {
    if (on['003'] && !routers.length) return setErr('Opcja 003 Router jest zaznaczona, ale nie zawiera adresu IP.')
    if (on['006'] && !dns.length) return setErr('Opcja 006 Serwery DNS jest zaznaczona, ale nie zawiera adresu IP.')
    onOk({ router: on['003'] ? routers.join(',') : '', dns: on['006'] ? dns.join(',') : '', dnsDomain: on['015'] ? domain.trim() : '' })
    onClose()
  }
  return (
    <WsDlg title="Opcje zakresu" width={420} onClose={onClose} buttons={<OkCancelApply onOk={ok} onCancel={onClose} />}>
      <Tabs tabs={['Ogólne', 'Zaawansowane']} cur={tab} onChange={setTab} />
      <div className="wsd-tabpage">
        {tab === 1 && (
          <>
            <WsRow label="Klasa dostawcy:" w={110}>
              <select className="w-input" aria-label="Klasa dostawcy">
                <option>Opcje standardowe DHCP</option>
                <option disabled>Opcje Microsoft Windows 2000</option>
              </select>
            </WsRow>
            <WsRow label="Klasa użytkownika:" w={110}>
              <select className="w-input" aria-label="Klasa użytkownika">
                <option>Domyślna klasa użytkownika</option>
              </select>
            </WsRow>
          </>
        )}
        <div className="wsd-table wsd-optlist" role="listbox" aria-label="Dostępne opcje">
          <table>
            <thead>
              <tr>
                <th colSpan={2}>Dostępne opcje</th>
                <th>Opis</th>
              </tr>
            </thead>
            <tbody>
              {OPTS.map((x) => (
                <tr key={x.code} role="option" aria-selected={cur === x.code} className={cur === x.code ? 'sel' : ''} onClick={() => (setCur(x.code), setPick(null), setErr(''))}>
                  <td>
                    <input type="checkbox" aria-label={`${x.code} ${x.name}`} disabled={x.kind === 'none'} checked={!!on[x.code]} onChange={(e) => setOn({ ...on, [x.code]: e.target.checked })} />
                  </td>
                  <td>
                    {x.code} {x.name}
                  </td>
                  <td>{x.desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <fieldset className="wsd-group">
          <legend>Wprowadzanie danych</legend>
          {o.kind === 'ip' && (
            <>
              <WsRow label="Nazwa serwera:" w={90}>
                <input className="w-input" disabled aria-label="Nazwa serwera" />
                <Btn disabled>Rozpoznaj</Btn>
              </WsRow>
              <WsRow label="Adres IP:" w={90}>
                <IpInput id={`opt-${cur}`} label="Adres IP" value={ipIn} onChange={setIpIn} />
                <Btn onClick={add} disabled={!ipIn}>
                  Dodaj
                </Btn>
              </WsRow>
              <div className="wsd-lbrow">
                <WsListBox items={arr} sel={pick} onSel={setPick} height={64} label={o.name} />
                <div className="wsd-btncol">
                  <Btn disabled={!pick} onClick={() => (setArr(arr.filter((x) => x !== pick)), setPick(null))}>
                    Usuń
                  </Btn>
                  <Btn disabled={!pick} onClick={() => move(-1)}>
                    W górę
                  </Btn>
                  <Btn disabled={!pick} onClick={() => move(1)}>
                    W dół
                  </Btn>
                </div>
              </div>
            </>
          )}
          {o.kind === 'str' && (
            <WsRow label="Wartość ciągu:" htmlFor="opt-015" w={90}>
              <input id="opt-015" className="w-input" autoCapitalize="off" spellCheck={false} value={domain} onChange={(e) => (setDomain(e.target.value), setOn({ ...on, '015': !!e.target.value.trim() }))} />
            </WsRow>
          )}
          {o.kind === 'none' && <p className="wsd-note">Ta opcja nie jest używana w zadaniach egzaminacyjnych.</p>}
        </fieldset>
        {err && <p className="wsd-err">{err}</p>}
      </div>
    </WsDlg>
  )
}

// ---------------- Właściwości zakresu ----------------
function ScopeProps({ scope, others, onClose, onOk }: { scope: DhcpScope; others: DhcpScope[]; onClose: () => void; onOk: (s: DhcpScope) => void }) {
  const [tab, setTab] = useState(0)
  const [name, setName] = useState(scope.name)
  const [start, setStart] = useState(scope.start)
  const [end, setEnd] = useState(scope.end)
  const [desc, setDesc] = useState(scope.desc)
  const [unl, setUnl] = useState(!!scope.unlimited)
  const [days, setDays] = useState(Math.floor(scope.leaseMin / 1440))
  const [hours, setHours] = useState(Math.floor((scope.leaseMin % 1440) / 60))
  const [mins, setMins] = useState(scope.leaseMin % 60)
  const [serve, setServe] = useState<DhcpServe>(scope.serve ?? 'dhcp')
  const [ddnsOn, setDdnsOn] = useState(scope.ddns !== 'off')
  const [ddns, setDdns] = useState<'request' | 'always'>(scope.ddns === 'always' ? 'always' : 'request')
  const [err, setErr] = useState('')
  const ok = () => {
    if (!name.trim()) return setErr('Wprowadź nazwę zakresu.')
    const lease = days * 1440 + hours * 60 + mins
    if (!unl && lease <= 0) return setErr('Czas trwania dzierżawy musi być dłuższy niż 0.')
    const next: DhcpScope = { ...scope, name: name.trim(), start, end, desc, leaseMin: unl ? scope.leaseMin : lease, ...(unl ? { unlimited: true } : { unlimited: undefined }), ...(serve !== 'dhcp' ? { serve } : { serve: undefined }), ...(!ddnsOn ? { ddns: 'off' as const } : ddns === 'always' ? { ddns: 'always' as const } : { ddns: undefined }) }
    if (networkOf(start, scope.prefix) !== networkOf(scope.start, scope.prefix) || networkOf(end, scope.prefix) !== networkOf(scope.start, scope.prefix)) return setErr('Adresy początkowy i końcowy muszą należeć do tej samej podsieci co zakres (długość maski nie może być zmieniona).')
    const e = scopeError(next, others)
    if (e) return setErr(e)
    onOk(next)
    onClose()
  }
  return (
    <WsDlg title={`Właściwości: Zakres [${scopeId(scope)}] ${scope.name}`} width={420} onClose={onClose} buttons={<OkCancelApply onOk={ok} onCancel={onClose} />}>
      <Tabs tabs={['Ogólne', 'DNS', 'Ochrona dostępu do sieci', 'Zaawansowane']} cur={tab} onChange={setTab} />
      <div className="wsd-tabpage">
        {tab === 0 && (
          <>
            <fieldset className="wsd-group">
              <legend>Zakres</legend>
              <WsRow label="Nazwa zakresu:" htmlFor="sp-name" w={110}>
                <input id="sp-name" className="w-input" value={name} onChange={(e) => setName(e.target.value)} />
              </WsRow>
              <WsRow label="Adres początkowy:" w={110}>
                <IpInput id="sp-start" label="Adres początkowy" value={start} onChange={setStart} />
              </WsRow>
              <WsRow label="Adres końcowy:" w={110}>
                <IpInput id="sp-end" label="Adres końcowy" value={end} onChange={setEnd} />
              </WsRow>
              <WsRow label="Długość:" w={110}>
                <WsSpin label="Długość" value={scope.prefix} max={30} disabled onChange={() => {}} />
              </WsRow>
              <WsRow label="Maska podsieci:" w={110}>
                <IpInput id="sp-mask" label="Maska podsieci" mask disabled value={prefixToMask(scope.prefix)} onChange={() => {}} />
              </WsRow>
            </fieldset>
            <fieldset className="wsd-group">
              <legend>Czas trwania dzierżawy dla klientów DHCP</legend>
              <Radio name="sp-l" on={!unl} onChange={() => setUnl(false)}>
                Ograniczony do:
              </Radio>
              <div className="wsd-spins wsd-ind">
                <label>
                  Dni:
                  <WsSpin id="sp-days" label="Dni" value={days} max={999} disabled={unl} onChange={setDays} />
                </label>
                <label>
                  Godziny:
                  <WsSpin id="sp-hours" label="Godziny" value={hours} max={23} disabled={unl} onChange={setHours} />
                </label>
                <label>
                  Minuty:
                  <WsSpin id="sp-mins" label="Minuty" value={mins} max={59} disabled={unl} onChange={setMins} />
                </label>
              </div>
              <Radio name="sp-l" on={unl} onChange={() => setUnl(true)}>
                Nieograniczony
              </Radio>
            </fieldset>
            <WsRow label="Opis:" htmlFor="sp-desc" w={40}>
              <input id="sp-desc" className="w-input" value={desc} onChange={(e) => setDesc(e.target.value)} />
            </WsRow>
          </>
        )}
        {tab === 1 && (
          <>
            <p>Możesz skonfigurować serwer DHCP tak, aby automatycznie aktualizował autorytatywne serwery DNS przy użyciu rekordów hosta (A) i wskaźnika (PTR) klientów DHCP.</p>
            <label className="w-check">
              <input type="checkbox" checked={ddnsOn} onChange={(e) => setDdnsOn(e.target.checked)} />
              <span>Włącz aktualizacje dynamiczne DNS zgodnie z poniższymi ustawieniami:</span>
            </label>
            <div className="wsd-ind">
              <Radio name="sp-dns" disabled={!ddnsOn} on={ddns === 'request'} onChange={() => setDdns('request')}>
                Dynamicznie aktualizuj rekordy A i PTR systemu DNS tylko na żądanie klientów DHCP
              </Radio>
              <Radio name="sp-dns" disabled={!ddnsOn} on={ddns === 'always'} onChange={() => setDdns('always')}>
                Zawsze dynamicznie aktualizuj rekordy A i PTR systemu DNS
              </Radio>
            </div>
            <label className="w-check">
              <input type="checkbox" checked={ddnsOn} disabled={!ddnsOn} readOnly />
              <span>Odrzuć rekordy A i PTR po usunięciu dzierżawy</span>
            </label>
            <label className="w-check">
              <input type="checkbox" checked={false} readOnly />
              <span>Dynamicznie aktualizuj rekordy A i PTR systemu DNS dla klientów DHCP, którzy nie żądają aktualizacji (na przykład klientów z systemem Windows NT 4.0)</span>
            </label>
            <label className="w-check">
              <input type="checkbox" checked={false} readOnly />
              <span>Wyłącz dynamiczne aktualizacje rekordów PTR systemu DNS</span>
            </label>
          </>
        )}
        {tab === 2 && (
          <>
            <p>Ochrona dostępu do sieci (NAP) jest przestarzała w systemie Windows Server 2022.</p>
            <Radio name="sp-nap" on={false} disabled onChange={() => {}}>
              Włącz dla tego zakresu
            </Radio>
            <Radio name="sp-nap" on disabled onChange={() => {}}>
              Wyłącz dla tego zakresu
            </Radio>
          </>
        )}
        {tab === 3 && (
          <>
            <fieldset className="wsd-group">
              <legend>Przypisz adresy IP dynamicznie do klientów:</legend>
              {(['dhcp', 'bootp', 'both'] as const).map((k) => (
                <Radio key={k} name="sp-serve" on={serve === k} onChange={() => setServe(k)}>
                  {SCOPE_SERVE[k]}
                </Radio>
              ))}
            </fieldset>
            {serve === 'bootp' && <p className="wsd-note">Zakres „Tylko BOOTP” nie przydziela adresów klientom DHCP (np. Windows 11).</p>}
            <fieldset className="wsd-group">
              <legend>Czas trwania dzierżawy dla klientów BOOTP</legend>
              <Radio name="sp-b" on onChange={() => {}} disabled={serve === 'dhcp'}>
                Ograniczony do:
              </Radio>
              <div className="wsd-spins wsd-ind">
                <label>
                  Dni:
                  <WsSpin label="Dni BOOTP" value={30} max={999} disabled onChange={() => {}} />
                </label>
                <label>
                  Godziny:
                  <WsSpin label="Godziny BOOTP" value={0} max={23} disabled onChange={() => {}} />
                </label>
                <label>
                  Minuty:
                  <WsSpin label="Minuty BOOTP" value={0} max={59} disabled onChange={() => {}} />
                </label>
              </div>
              <Radio name="sp-b" on={false} onChange={() => {}} disabled={serve === 'dhcp'}>
                Nieograniczony
              </Radio>
            </fieldset>
            <WsRow label="Opóźnienie w odpowiedzi na komunikaty klienta (ms):" w={300}>
              <WsSpin label="Opóźnienie" value={0} max={1000} onChange={() => {}} />
            </WsRow>
          </>
        )}
        {err && <p className="wsd-err">{err}</p>}
      </div>
    </WsDlg>
  )
}

// ---------------- Wyświetl statystykę / Uzgodnij ----------------
function StatsDlg({ scope, inUse, onClose }: { scope: DhcpScope; inUse: number; onClose: () => void }) {
  const total = scopeSize(scope)
  const avail = Math.max(0, total - inUse)
  const pct = (n: number) => (total ? `${Math.round((100 * n) / total)}%` : '0%')
  const rows: [string, string][] = [
    ['Łączna liczba adresów', String(total)],
    ['W użyciu', `${inUse} (${pct(inUse)})`],
    ['Dostępne', `${avail} (${pct(avail)})`],
  ]
  return (
    <WsDlg
      title={`Statystyka zakresu ${scopeId(scope)}`}
      width={340}
      onEnter={onClose}
      onClose={onClose}
      buttons={
        <>
          <Btn primary onClick={onClose}>
            Zamknij
          </Btn>
          <Btn onClick={() => {}}>Odśwież</Btn>
        </>
      }
    >
      <div className="wsd-table">
        <table aria-label="Statystyka zakresu">
          <thead>
            <tr>
              <th>Opis</th>
              <th>Szczegóły</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([a, b]) => (
              <tr key={a}>
                <td>{a}</td>
                <td>{b}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="wsd-note">
        Zakres: {scope.start} – {scope.end}, wykluczenia: {scope.excl.length}, zastrzeżenia: {scope.reservations.length}.
      </p>
    </WsDlg>
  )
}

function ReconcileDlg({ scope, show, onClose }: { scope: DhcpScope; show: ReturnType<typeof useMsg>[1]; onClose: () => void }) {
  const verify = async () => {
    await show('DHCP', 'Baza danych jest spójna.', 'info')
    onClose()
  }
  return (
    <WsDlg
      title={`Uzgodnij: Zakres [${scopeId(scope)}] ${scope.name}`}
      width={380}
      onEnter={() => void verify()}
      onClose={onClose}
      buttons={
        <>
          <Btn primary onClick={() => void verify()}>
            Weryfikuj
          </Btn>
          <Btn onClick={onClose}>Anuluj</Btn>
        </>
      }
    >
      <p>Uzgadnianie sprawdza spójność informacji o zakresie w bazie danych DHCP z informacjami przechowywanymi w rejestrze.</p>
      <p>Aby sprawdzić spójność bazy danych DHCP, kliknij przycisk Weryfikuj.</p>
      <p className="wsd-note">
        Czas trwania dzierżawy: {scope.unlimited ? 'Nieograniczony' : fmtLease(scope.leaseMin)} · adres sieci: {intToIp(ipToInt(networkOf(scope.start, scope.prefix)) ?? 0)}
      </p>
    </WsDlg>
  )
}
