// Windows Server 2022: Menedżer DNS (dnsmgmt.msc) — strefy, rekordy, właściwości strefy (SOA, serwery nazw, transfery).
import { useState, type ReactNode } from 'react'
import { ipToInt, type DnsRecord, type DnsSoa, type DnsState, type DnsZone } from '../net'
import { ListView, Mmc } from './apps-sys'
import { absName, addPtr, bumpSerial, dnsOf, dotted, isPrimary, netIdOfReverse, newZone, recData, reverseOf, reverseZoneFor, reverseZoneName, serverFqdn, serverIp, soaOf, splitSecs, TYPE_LABEL, UNITS, withSoa, zoneNameError } from './dns'
import { IcWarn } from './icons'
import { WsDnsRoot, WsFolder, WsForwarders, WsRecord, WsRootHints, WsServer, WsZone, WsZoneOff } from './icons-ws'
import { srv, withSrv } from './server'
import { Btn, Chk, Field, ListBox, OkCancel, Radio, Sel, TabbedBody, type Node } from './sv-common'
import { MMC_TAIL, subMenuItem, SvDlg as SvModal, WsInfoPane, WsMoreActions, WsWizard } from './ws-ui'
import { useMsg, usePc, type MenuItem, type WinProps } from './ui'

type Dlg =
  | { k: 'zone'; reverse: boolean }
  | { k: 'host' }
  | { k: 'cname' }
  | { k: 'mx' }
  | { k: 'ptr' }
  | { k: 'srvprops' }
  | { k: 'zprops'; name: string; tab?: number }
  | { k: 'rprops'; i: number }
const SCOPES: [string, string][] = [
  ['forest', 'Do wszystkich serwerów DNS uruchomionych na kontrolerach domeny w tym lesie'],
  ['domain', 'Do wszystkich serwerów DNS uruchomionych na kontrolerach domeny w tej domenie'],
  ['all', 'Do wszystkich kontrolerów domeny w tej domenie (na potrzeby zgodności z systemem Windows 2000)'],
]
// texts of the real wizard (ZSE Rzeszów, lekcja 9 — screenshots of a Polish Windows Server 2022)
export const DYN = {
  secure: 'Zezwalaj tylko na zabezpieczone aktualizacje dynamiczne (zalecane dla Active Directory)',
  nonsecure: 'Zezwalaj na zabezpieczone oraz niezabezpieczone aktualizacje dynamiczne',
  none: 'Nie zezwalaj na aktualizacje dynamiczne',
} as const
const DYN_DESC = {
  secure: 'Ta opcja jest dostępna tylko dla stref zintegrowanych z usługą Active Directory.',
  nonsecure: 'Aktualizacje dynamiczne rekordów zasobów są akceptowane od dowolnego klienta.',
  none: 'Aktualizacje dynamiczne rekordów zasobów nie są akceptowane przez tę strefę. Musisz ręcznie zaktualizować te rekordy.',
} as const
const SAME = '(identyczny jak folder nadrzędny)'
const DYN_SHORT = { secure: 'Tylko zabezpieczone', nonsecure: 'Niezabezpieczone i zabezpieczone', none: 'Brak' } as const
export const zoneType = (z: DnsZone) => {
  const k = z.kind ?? 'primary'
  if (k === 'secondary') return 'Pomocnicza standardowa'
  if (k === 'stub') return z.ad ? 'Skrótowa zintegrowana z usługą Active Directory' : 'Skrótowa standardowa'
  return z.ad ? 'Podstawowa zintegrowana z usługą Active Directory' : 'Podstawowa standardowa'
}
const NOT_LOADED = 'Strefa nie została załadowana przez serwer DNS'

export function DnsManager(_p: WinProps) {
  const api = usePc()
  const st = api.state
  const v = srv(st)
  const dns = dnsOf(st)
  const host = st.hostname.toUpperCase()
  const [node, setNode] = useState('srv')
  const [sel, setSel] = useState<string | null>(null)
  const [dlg, setDlg] = useState<Dlg | null>(null)
  const [msg, show] = useMsg()
  const setDns = (f: (d: DnsState) => DnsState) => api.update((s) => withSrv(s, (x) => ({ ...x, dns: f(dnsOf(s)) })))
  const setZone = (name: string, f: (z: DnsZone) => DnsZone) => setDns((d) => ({ ...d, zones: d.zones.map((z) => (z.name === name ? f(z) : z)) }))
  /** record changes raise the serial number of the zone (Numer seryjny on the SOA tab) */
  const addRec = (name: string, r: DnsRecord) => setZone(name, (z) => bumpSerial({ ...z, records: [...z.records, r] }))

  const fwd = dns.zones.filter((z) => !z.reverse)
  const rev = dns.zones.filter((z) => z.reverse)
  const domZone = v.domain?.name
  const sub = (z: DnsZone) => (z.name === domZone ? ['_msdcs', '_sites', '_tcp', '_udp', 'DomainDnsZones', 'ForestDnsZones'] : [])
  const ic = (C: (p: { size?: number }) => ReactNode) => <C size={16} />
  const zIcon = (z: DnsZone) => ic(isPrimary(z) ? WsZone : WsZoneOff)
  const nodes: Node[] = [
    { id: 'root', label: 'DNS', icon: ic(WsDnsRoot), depth: 0 },
    { id: 'srv', label: host, icon: ic(WsServer), depth: 1 },
    { id: 'fwd', label: 'Strefy wyszukiwania do przodu', icon: ic(WsFolder), depth: 2 },
    ...fwd.flatMap((z): Node[] => [{ id: `z:${z.name}`, label: z.name, icon: zIcon(z), depth: 3 }, ...sub(z).map((s) => ({ id: `z:${z.name}:${s}`, label: s, icon: ic(WsFolder), depth: 4 }))]),
    { id: 'rev', label: 'Strefy wyszukiwania wstecznego', icon: ic(WsFolder), depth: 2 },
    ...rev.map((z): Node => ({ id: `z:${z.name}`, label: z.name, icon: zIcon(z), depth: 3 })),
    { id: 'trust', label: 'Punkty zaufania', icon: ic(WsFolder), depth: 2 },
    { id: 'cond', label: 'Usługi warunkowego przesyłania dalej', icon: ic(WsFolder), depth: 2 },
  ]
  const [, zname = '', zsub = ''] = node.startsWith('z:') ? node.split(':') : []
  const zone = dns.zones.find((z) => z.name === zname)
  const inZone = zone && !zsub

  const delZone = async (z: DnsZone) => {
    if ((await show('Menedżer DNS', `Czy chcesz usunąć strefę ${z.name} z serwera?`, 'warn', ['Tak', 'Nie'])) === 'Tak') {
      setDns((d) => ({ ...d, zones: d.zones.filter((x) => x.name !== z.name) }))
      setNode(z.reverse ? 'rev' : 'fwd')
    }
  }
  const delRec = async (i: number) => {
    if (!zone) return
    const r = zone.records[i]
    if ((await show('DNS', `Czy chcesz usunąć ${r.name === '@' ? zone.name : `${r.name}`} z serwera?`, 'warn', ['Tak', 'Nie'])) === 'Tak') {
      setZone(zone.name, (z) => bumpSerial({ ...z, records: z.records.filter((_, j) => j !== i) }))
      setSel(null)
    }
  }
  const view = subMenuItem('Widok')
  const refresh: MenuItem = { label: 'Odśwież', onClick: () => {} }
  const exportList: MenuItem = { label: 'Eksportuj listę...', onClick: () => {} }
  const recMenu = (z: DnsZone | undefined): MenuItem[] =>
    !z || !isPrimary(z)
      ? []
      : [
          { label: 'Nowy host (A lub AAAA)...', onClick: () => (setNode(`z:${z.name}`), setDlg({ k: 'host' })) },
          { label: 'Nowy alias (CNAME)...', onClick: () => (setNode(`z:${z.name}`), setDlg({ k: 'cname' })) },
          { label: 'Nowa usługa wymiany poczty (MX)...', onClick: () => (setNode(`z:${z.name}`), setDlg({ k: 'mx' })) },
          ...(z.reverse ? [{ label: 'Nowy wskaźnik (PTR)...', onClick: () => (setNode(`z:${z.name}`), setDlg({ k: 'ptr' })) }] : []),
          { label: 'Nowa domena...', disabled: true },
          { label: 'Nowe delegowanie...', disabled: true },
          { label: 'Inne nowe rekordy...', disabled: true },
        ]
  const zoneMenu = (z: DnsZone): MenuItem[] => [
    { label: 'Aktualizuj plik danych serwera', disabled: z.ad },
    { label: 'Załaduj ponownie', onClick: () => {} },
    ...(isPrimary(z) ? [] : [{ label: 'Transferuj z serwera głównego', onClick: () => void show('DNS', `Serwer DNS nie może skontaktować się z serwerami głównymi strefy ${z.name} (${(z.masters ?? []).join(', ') || 'brak'}). Strefa nie została załadowana.`, 'warn') }]),
    ...recMenu(z),
    subMenuItem('DNSSEC'),
    { sep: true },
    subMenuItem('Wszystkie zadania'),
    { sep: true },
    view,
    { sep: true },
    { label: 'Usuń', onClick: () => void delZone(z) },
    refresh,
    exportList,
    { sep: true },
    { label: 'Właściwości', onClick: () => setDlg({ k: 'zprops', name: z.name }) },
    ...MMC_TAIL,
  ]
  const srvMenu: MenuItem[] = [
    { label: 'Konfiguruj serwer DNS...', disabled: true },
    { label: 'Nowa strefa...', onClick: () => setDlg({ k: 'zone', reverse: false }) },
    { label: 'Ustaw starzenie/oczyszczanie dla wszystkich stref...', disabled: true },
    { label: 'Oczyść nieaktualne rekordy zasobów', disabled: true },
    { label: 'Aktualizuj pliki danych serwera', onClick: () => {} },
    { label: 'Wyczyść pamięć podręczną', onClick: () => {} },
    { label: 'Uruchom program nslookup', onClick: () => api.open('cmd') },
    { sep: true },
    subMenuItem('Wszystkie zadania'),
    { sep: true },
    view,
    { sep: true },
    { label: 'Usuń', disabled: true },
    refresh,
    exportList,
    { sep: true },
    { label: 'Właściwości', onClick: () => setDlg({ k: 'srvprops' }) },
    ...MMC_TAIL,
  ]
  const nodeMenu = (id: string): MenuItem[] => {
    if (id === 'srv') return srvMenu
    if (id === 'root') return [{ label: 'Połącz z serwerem DNS...', disabled: true }, { sep: true }, view, { sep: true }, refresh, exportList, ...MMC_TAIL]
    if (id === 'fwd' || id === 'rev') return [{ label: 'Nowa strefa...', onClick: () => setDlg({ k: 'zone', reverse: id === 'rev' }) }, { sep: true }, view, { sep: true }, refresh, exportList, ...MMC_TAIL]
    if (id === 'trust') return [{ label: 'Importuj ›', disabled: true }, { sep: true }, view, { sep: true }, refresh, exportList, ...MMC_TAIL]
    if (id === 'cond') return [{ label: 'Nowa usługa warunkowego przesyłania dalej...', disabled: true }, { sep: true }, view, { sep: true }, refresh, exportList, ...MMC_TAIL]
    if (id === 'hints' || id === 'fwders') return [{ label: 'Właściwości', onClick: () => setDlg({ k: 'srvprops' }) }, ...MMC_TAIL]
    const z = id.startsWith('z:') && id.split(':').length === 2 ? dns.zones.find((x) => x.name === id.slice(2)) : undefined
    return z ? zoneMenu(z) : [view, { sep: true }, refresh, exportList, ...MMC_TAIL]
  }
  const folderRows = (list: DnsZone[]) => list.map((z) => ({ key: `z:${z.name}`, icon: zIcon(z), cells: [z.name, zoneType(z), isPrimary(z) ? 'Uruchomiona' : 'Nie załadowano', 'Niepodpisana', '', ''], menu: zoneMenu(z) }))
  const openRec = (k: string) => {
    if (!zone) return
    if (k.startsWith('f:')) return setNode(`z:${zone.name}:${k.slice(2)}`)
    const i = Number(k.slice(2))
    const r = zone.records[i]
    if (r?.type === 'SOA') return setDlg({ k: 'zprops', name: zone.name, tab: 1 })
    if (r?.type === 'NS') return setDlg({ k: 'zprops', name: zone.name, tab: 2 })
    if (r) setDlg({ k: 'rprops', i })
  }
  const recItemMenu = (i: number): MenuItem[] => {
    const r = zone?.records[i]
    if (!r) return []
    return [
      { label: 'Aktualizuj plik danych serwera', disabled: true },
      { sep: true },
      subMenuItem('Wszystkie zadania'),
      { sep: true },
      { label: 'Usuń', disabled: r.type === 'SOA', onClick: () => void delRec(i) },
      { sep: true },
      { label: 'Właściwości', onClick: () => openRec(`r:${i}`) },
      ...MMC_TAIL,
    ]
  }
  const nodeLabel = nodes.find((n) => n.id === node)?.label ?? 'DNS'
  const selItem = (): [string, MenuItem[]] | null => {
    if (!sel) return null
    if (inZone && sel.startsWith('r:')) {
      const r = zone.records[Number(sel.slice(2))]
      return r ? [r.name === '@' ? SAME : r.name, recItemMenu(Number(sel.slice(2)))] : null
    }
    const n = inZone && sel.startsWith('f:') ? `z:${zone.name}:${sel.slice(2)}` : sel
    const label = nodes.find((x) => x.id === n)?.label ?? (sel === 'hints' ? 'Wskazówki dotyczące serwera głównego' : sel === 'fwders' ? 'Usługi przesyłania dalej' : '')
    return label ? [label, nodeMenu(n)] : null
  }
  const si = selItem()
  const actions = (
    <>
      <WsMoreActions title={nodeLabel} items={nodeMenu(node)} />
      {si && <WsMoreActions sel title={si[0]} items={si[1]} />}
    </>
  )
  const lv = (cols: string[], rows: Parameters<typeof ListView>[0]['rows'], onOpen: (k: string) => void, blank: MenuItem[]) => <ListView cols={cols} rows={rows} sel={sel} onSel={setSel} onOpen={onOpen} onBlankMenu={blank} />
  const zoneFolder = zone && zsub
  const pane = (() => {
    if (node === 'root') return lv(['Nazwa'], [{ key: 'srv', icon: ic(WsServer), cells: [host], menu: srvMenu }], () => setNode('srv'), nodeMenu('root'))
    if (node === 'srv')
      return lv(
        ['Nazwa'],
        [
          { key: 'fwd', icon: ic(WsFolder), cells: ['Strefy wyszukiwania do przodu'], menu: nodeMenu('fwd') },
          { key: 'rev', icon: ic(WsFolder), cells: ['Strefy wyszukiwania wstecznego'], menu: nodeMenu('rev') },
          { key: 'trust', icon: ic(WsFolder), cells: ['Punkty zaufania'], menu: nodeMenu('trust') },
          { key: 'cond', icon: ic(WsFolder), cells: ['Usługi warunkowego przesyłania dalej'], menu: nodeMenu('cond') },
          { key: 'hints', icon: ic(WsRootHints), cells: ['Wskazówki dotyczące serwera głównego'], menu: nodeMenu('hints') },
          { key: 'fwders', icon: ic(WsForwarders), cells: ['Usługi przesyłania dalej'], menu: nodeMenu('fwders') },
        ],
        (k) => (k === 'hints' || k === 'fwders' ? setDlg({ k: 'srvprops' }) : setNode(k)),
        srvMenu,
      )
    if (node === 'fwd' || node === 'rev') {
      if (!(node === 'fwd' ? fwd : rev).length)
        return (
          <WsInfoPane title="Dodawanie nowej strefy">
            <p>System DNS (Domain Name System - system nazw domen) umożliwia podział przestrzeni obsługiwanej przez system na strefy. Każda strefa przechowuje informacje na temat jednej lub więcej ciągłych domen DNS.</p>
            <p>Aby utworzyć nową strefę, kliknij w menu „Akcja” polecenie „Nowa strefa”.</p>
          </WsInfoPane>
        )
      return lv(['Nazwa', 'Typ', 'Stan', 'Stan DNSSEC', 'Wygaśnięcie następnego klucza', 'Klucz podpisywania'], folderRows(node === 'fwd' ? fwd : rev), (k) => setNode(k), nodeMenu(node))
    }
    if (node === 'trust') return lv(['Nazwa', 'Typ', 'Stan', 'Ważne od', 'Ważne do'], [], () => {}, nodeMenu('trust'))
    if (node === 'cond') return lv(['Nazwa', 'Serwery główne'], [], () => {}, nodeMenu('cond'))
    if (zoneFolder && zsub === '_tcp')
      return lv(['Nazwa', 'Typ', 'Dane', 'Sygnatura czasowa'], ['_gc', '_kerberos', '_kpasswd', '_ldap'].map((n) => ({ key: n, icon: ic(WsRecord), cells: [n, 'Lokalizator usługi (SRV)', `[0][100][${n === '_gc' ? 3268 : n === '_ldap' ? 389 : n === '_kerberos' ? 88 : 464}] ${serverFqdn(st)}.`, 'statyczna'], menu: [] })), () => {}, nodeMenu(node))
    if (zoneFolder) return lv(['Nazwa', 'Typ', 'Dane', 'Sygnatura czasowa'], [], () => {}, nodeMenu(node))
    if (inZone && !isPrimary(zone))
      return (
        <WsInfoPane title={NOT_LOADED}>
          <p>Serwery główne: {(zone.masters ?? []).join(', ') || '—'}.</p>
          <p>W symulatorze nie ma drugiego serwera DNS, z którego można by pobrać strefę (transfer strefy).</p>
        </WsInfoPane>
      )
    if (inZone)
      return lv(
        ['Nazwa', 'Typ', 'Dane', 'Sygnatura czasowa'],
        [
          ...sub(zone).map((n) => ({ key: `f:${n}`, icon: ic(WsFolder), cells: [n, '', '', ''], menu: nodeMenu(`z:${zone.name}:${n}`) })),
          ...zone.records.map((r, i) => ({
            key: `r:${i}`,
            icon: ic(WsRecord),
            cells: [r.name === '@' ? SAME : r.name, TYPE_LABEL[r.type], recData(r), !r.ts || r.ts === 'statyczny' ? 'statyczna' : r.ts],
            menu: recItemMenu(i),
          })),
        ],
        openRec,
        zoneMenu(zone),
      )
    return null
  })()

  return (
    <Mmc
      title="Menedżer DNS"
      nodes={nodes}
      cur={node}
      onNode={(n) => {
        setNode(n)
        setSel(null)
      }}
      actions={actions}
      nodeMenu={nodeMenu}
    >
      {pane}
      {dlg?.k === 'zone' && (
        <ZoneWizard
          reverse={dlg.reverse}
          dc={!!v.domain}
          domain={v.domain?.name ?? ''}
          zones={dns.zones}
          onClose={() => setDlg(null)}
          onOk={(z) => {
            setDns((d) => ({ ...d, zones: [...d.zones, newZone(z.name, st, z)] }))
            setNode(`z:${z.name}`)
          }}
        />
      )}
      {zone && dlg?.k === 'host' && <HostDlg zone={zone} zones={dns.zones} onClose={() => setDlg(null)} show={show} onAdd={(zs) => setDns((d) => ({ ...d, zones: zs }))} />}
      {zone && dlg?.k === 'cname' && <CnameDlg zone={zone} onClose={() => setDlg(null)} onOk={(r) => addRec(zone.name, r)} />}
      {zone && dlg?.k === 'mx' && <MxDlg zone={zone} onClose={() => setDlg(null)} onOk={(r) => addRec(zone.name, r)} />}
      {zone && dlg?.k === 'ptr' && <PtrDlg zone={zone} zones={dns.zones} onClose={() => setDlg(null)} onOk={(r) => addRec(zone.name, r)} />}
      {zone && dlg?.k === 'rprops' && zone.records[dlg.i] && (
        <RecordProps
          zone={zone}
          zones={dns.zones}
          rec={zone.records[dlg.i]}
          onClose={() => setDlg(null)}
          onOk={(r, ptr) =>
            setDns((d) => {
              let zones = d.zones.map((z) => (z.name === zone.name ? bumpSerial({ ...z, records: z.records.map((x, j) => (j === dlg.i ? r : x)) }) : z))
              if (ptr && r.type === 'A') zones = addPtr(zones, absName(zone.name, r.name), r.data).zones
              return { ...d, zones }
            })
          }
        />
      )}
      {dlg?.k === 'srvprops' && <ServerProps host={host} ips={dns.forwarders} onClose={() => setDlg(null)} onOk={(f) => setDns((d) => ({ ...d, forwarders: f }))} />}
      {dlg?.k === 'zprops' && dns.zones.find((z) => z.name === dlg.name) && (
        <ZoneProps z={dns.zones.find((z) => z.name === dlg.name)!} tab={dlg.tab ?? 0} selfFqdn={`${serverFqdn(st)}.`} selfIp={serverIp(st)} onClose={() => setDlg(null)} onOk={(z) => setZone(dlg.name, () => z)} />
      )}
      {msg}
    </Mmc>
  )
}

// ---------------- Kreator nowych stref ----------------
function ZoneWizard({ reverse, dc, domain, zones, onClose, onOk }: { reverse: boolean; dc: boolean; domain: string; zones: DnsZone[]; onClose: () => void; onOk: (z: Partial<DnsZone> & { name: string }) => void }) {
  const [step, setStep] = useState('welcome')
  const [kind, setKind] = useState<'primary' | 'secondary' | 'stub'>('primary')
  const [ad, setAd] = useState(dc)
  const [scope, setScope] = useState('domain')
  const [ver, setVer] = useState<'v4' | 'v6'>('v4')
  const [name, setName] = useState('')
  const [netId, setNetId] = useState('')
  const [byName, setByName] = useState(false)
  const [file, setFile] = useState(true)
  const [masters, setMasters] = useState<string[]>([])
  const [mIn, setMIn] = useState('')
  const [mSel, setMSel] = useState<string | null>(null)
  const [dyn, setDyn] = useState<DnsZone['dynamic']>('none')
  const [err, setErr] = useState('')
  // a secondary zone is never stored in AD; a stub zone can be
  const useAd = dc && ad && kind !== 'secondary'
  const zoneName = reverse && !byName ? (reverseZoneName(netId) ?? '') : name.trim().toLowerCase()
  const steps = ['welcome', 'type', ...(useAd ? ['scope'] : []), ...(reverse ? ['revtype'] : []), 'name', ...(!useAd ? ['file'] : []), ...(kind === 'primary' ? ['dyn'] : ['masters']), 'finish']
  const idx = steps.indexOf(step)
  const titles: Record<string, [string, string]> = {
    welcome: ['Kreator nowych stref - Zapraszamy!', ''],
    type: ['Typ strefy', 'Serwer DNS obsługuje rozmaite typy stref i sposoby magazynowania danych.'],
    scope: ['Zakres replikacji strefy usługi Active Directory', 'Można wybrać sposób replikowania danych DNS w sieci.'],
    revtype: ['Nazwa strefy wyszukiwania wstecznego', 'Strefa wyszukiwania wstecznego tłumaczy adresy IP na nazwy DNS.'],
    name: reverse ? ['Nazwa strefy wyszukiwania wstecznego', 'Strefa wyszukiwania wstecznego tłumaczy adresy IP na nazwy DNS.'] : ['Nazwa strefy', 'Jaka jest nazwa nowej strefy?'],
    file: ['Plik strefy', 'Można utworzyć nowy plik strefy lub użyć pliku skopiowanego z innego serwera DNS.'],
    masters: ['Serwery główne DNS', 'Określ serwery DNS, z których chcesz skopiować strefę.'],
    dyn: ['Aktualizacja dynamiczna', 'Można określić, że ta strefa DNS akceptuje dynamiczne aktualizacje zabezpieczone lub niezabezpieczone albo nie akceptuje dynamicznych aktualizacji.'],
    finish: ['Kończenie pracy Kreatora nowych stref', ''],
  }
  const next = () => {
    setErr('')
    if (step === 'revtype' && ver === 'v6') return setErr('Strefy wyszukiwania wstecznego IPv6 nie są obsługiwane w tym symulatorze. Wybierz „Strefa wyszukiwania wstecznego IPv4”.')
    if (step === 'name') {
      if (reverse && !byName && !reverseZoneName(netId)) return setErr('Wprowadź prawidłowy identyfikator sieci, np. 192.168.1')
      if (reverse && byName && !zoneName.endsWith('.in-addr.arpa')) return setErr('Nazwa strefy wyszukiwania wstecznego musi kończyć się na .in-addr.arpa')
      const e = zoneNameError(zoneName, zones)
      if (e) return setErr(e)
      setDyn(useAd ? 'secure' : 'none')
    }
    if (step === 'masters' && !masters.length) return setErr('Należy określić co najmniej jeden serwer główny.')
    setStep(steps[idx + 1])
  }
  const addMaster = () => {
    if (ipToInt(mIn.trim()) === null) return setErr('Wprowadź prawidłowy adres IP serwera głównego.')
    setErr('')
    setMasters([...masters.filter((x) => x !== mIn.trim()), mIn.trim()])
    setMIn('')
  }
  const finish = () => {
    onOk({ name: zoneName, reverse, ad: useAd, scope: useAd ? scope : undefined, dynamic: kind === 'primary' ? dyn : 'none', ...(kind !== 'primary' ? { kind, masters } : {}) })
    onClose()
  }
  const kindLabel = { primary: 'Podstawowa', secondary: 'Pomocnicza', stub: 'Skrótowa' }[kind]
  const errP = err && (
    <p className="wsd-err" role="alert">
      {err}
    </p>
  )
  const W = { title: 'Kreator nowych stref', art: 'dns' as const, width: 580, onCancel: onClose, onBack: idx > 0 ? () => (setErr(''), setStep(steps[idx - 1])) : undefined, onNext: next }
  if (step === 'welcome')
    return (
      <WsWizard {...W} outer heading="Kreator nowych stref - Zapraszamy!">
        <p>Ten kreator pomaga utworzyć nową strefę dla serwera DNS.</p>
        <p>Strefa dokonuje translacji nazw systemu DNS na dotyczące ich dane, takie jak adresy IP lub usługi sieciowe.</p>
        <p>Aby kontynuować, kliknij przycisk Dalej.</p>
      </WsWizard>
    )
  if (step === 'finish')
    return (
      <WsWizard {...W} outer heading="Kończenie pracy Kreatora nowych stref" onFinish={finish}>
        <p>Praca Kreatora nowych stref została zakończona pomyślnie. Określono następujące ustawienia:</p>
        <div className="wsw-sum">
          <p>Nazwa: {zoneName}</p>
          <p>Typ: {useAd ? `${kindLabel} zintegrowana z usługą Active Directory` : `${kindLabel} standardowa`}</p>
          <p>Typ wyszukiwania: {reverse ? 'Wstecz' : 'Do przodu'}</p>
          {!useAd && <p>Nazwa pliku: {zoneName}.dns</p>}
          {kind !== 'primary' && <p>Serwery główne: {masters.join(', ')}</p>}
        </div>
        <p>Uwaga: Należy teraz dodać rekordy do strefy lub upewnić się, że rekordy są aktualizowane dynamicznie. Można następnie zweryfikować rozpoznawanie nazw za pomocą narzędzia nslookup.</p>
        <p>Aby zamknąć kreatora i utworzyć nową strefę, kliknij przycisk Zakończ.</p>
      </WsWizard>
    )
  return (
    <WsWizard {...W} heading={titles[step][0]} sub={titles[step][1]}>
      {step === 'type' && (
        <>
          <p>Wybierz typ strefy, którą chcesz utworzyć:</p>
          <div className="wsw-opt">
            <Radio name="zt" on={kind === 'primary'} onChange={() => setKind('primary')}>
              Strefa podstawowa
            </Radio>
            <p>Tworzy kopię strefy, którą można aktualizować bezpośrednio na tym serwerze.</p>
          </div>
          <div className="wsw-opt">
            <Radio name="zt" on={kind === 'secondary'} onChange={() => setKind('secondary')}>
              Strefa pomocnicza
            </Radio>
            <p>Tworzy kopię strefy istniejącej na innym serwerze. Ta opcja pomaga równoważyć obciążenia związane z przetwarzaniem danych przez serwery podstawowe i zapewnia odporność na uszkodzenia.</p>
          </div>
          <div className="wsw-opt">
            <Radio name="zt" on={kind === 'stub'} onChange={() => setKind('stub')}>
              Strefa skrótowa
            </Radio>
            <p>Tworzy kopię strefy zawierającą tylko rekordy zasobów Serwer nazw (NS), Adres startowy uwierzytelniania (SOA) i ewentualnie sklejek hosta (A). Serwer zawierający strefę skrótową nie jest autorytatywny dla tej strefy.</p>
          </div>
          <label className={`w-check ${!dc || kind === 'secondary' ? 'dis' : ''}`}>
            <input type="checkbox" checked={useAd} disabled={!dc || kind === 'secondary'} onChange={(e) => setAd(e.target.checked)} />
            <span>Przechowuj strefę w usłudze Active Directory (dostępne, jeśli serwer DNS jest zapisywalnym kontrolerem domeny)</span>
          </label>
        </>
      )}
      {step === 'scope' && (
        <>
          <p>Wybierz, w jaki sposób mają być replikowane dane strefy:</p>
          {SCOPES.map(([k, l]) => (
            <Radio key={k} name="zs" on={scope === k} onChange={() => setScope(k)}>
              {l}: {domain}
            </Radio>
          ))}
          <Radio name="zs" on={false} onChange={() => {}} disabled>
            Do wszystkich kontrolerów domeny określonych w zakresie tej partycji katalogu:
          </Radio>
          <select className="w-input dnsw-part" disabled aria-label="Partycja katalogu" />
        </>
      )}
      {step === 'revtype' && (
        <>
          <p>Określ, czy chcesz utworzyć strefę wyszukiwania wstecznego dla adresów IPv4, czy dla adresów IPv6.</p>
          <Radio name="zv" on={ver === 'v4'} onChange={() => setVer('v4')}>
            Strefa wyszukiwania wstecznego IPv4
          </Radio>
          <Radio name="zv" on={ver === 'v6'} onChange={() => setVer('v6')}>
            Strefa wyszukiwania wstecznego IPv6
          </Radio>
        </>
      )}
      {step === 'name' &&
        (reverse ? (
          <>
            <p>Aby zidentyfikować strefę wyszukiwania wstecznego, wpisz identyfikator sieci lub nazwę strefy.</p>
            <Radio name="zn" on={!byName} onChange={() => setByName(false)}>
              Identyfikator sieci:
            </Radio>
            <div className="wsd-ind">
              <input className="w-input dnsw-net" aria-label="Identyfikator sieci" id="netid" inputMode="decimal" value={netId} disabled={byName} onChange={(e) => setNetId(e.target.value)} />
              <p>Identyfikator sieci jest częścią adresu IP należącego do tej strefy. Wprowadź identyfikator sieci w zwykłej kolejności (nieodwrócony).</p>
              <p>Jeśli w identyfikatorze sieci zostanie użyte zero, pojawi się ono w nazwie strefy. Na przykład identyfikator sieci 10 utworzy strefę 10.in-addr.arpa, a identyfikator sieci 10.0 utworzy strefę 0.10.in-addr.arpa.</p>
            </div>
            <Radio name="zn" on={byName} onChange={() => setByName(true)}>
              Nazwa strefy wyszukiwania wstecznego:
            </Radio>
            <div className="wsd-ind">
              <input className="w-input dnsw-wide" aria-label="Nazwa strefy wstecznej" value={byName ? name : (reverseZoneName(netId) ?? '')} disabled={!byName} onChange={(e) => setName(e.target.value)} />
            </div>
          </>
        ) : (
          <>
            <p>Nazwa strefy określa część obszaru nazw DNS, dla którego ten serwer jest autorytatywny. Może to być nazwa domeny organizacji (np. microsoft.com) lub część nazwy domeny (np. nowastrefa.microsoft.com). Nazwa strefy nie jest nazwą serwera DNS.</p>
            <p className="dhw-lbl">Nazwa strefy:</p>
            <input id="zname" className="w-input dnsw-wide" autoFocus autoCapitalize="off" spellCheck={false} value={name} onChange={(e) => setName(e.target.value)} />
          </>
        ))}
      {step === 'file' && (
        <>
          <p>Czy chcesz utworzyć nowy plik strefy, czy użyć istniejącego pliku skopiowanego z innego serwera DNS?</p>
          <Radio name="zf" on={file} onChange={() => setFile(true)}>
            Utwórz nowy plik o tej nazwie:
          </Radio>
          <div className="wsd-ind">
            <input className="w-input dnsw-wide" readOnly value={`${zoneName}.dns`} aria-label="Nazwa pliku strefy" />
          </div>
          <Radio name="zf" on={!file} onChange={() => setFile(false)} disabled={kind !== 'primary'}>
            Użyj tego istniejącego pliku:
          </Radio>
          <div className="wsd-ind">
            <input className="w-input dnsw-wide" disabled={file} aria-label="Istniejący plik" />
            <p>Aby użyć istniejącego pliku, najpierw skopiuj go do folderu %SystemRoot%\system32\dns na tym serwerze, a następnie kliknij przycisk Dalej.</p>
          </div>
        </>
      )}
      {step === 'masters' && (
        <>
          <p>Określ serwery DNS, z których chcesz skopiować strefę. Kontaktowanie się z serwerami odbywa się w pokazanej kolejności.</p>
          <p className="dhw-lbl">Serwery główne:</p>
          <div className="wsd-table">
            <table>
              <thead>
                <tr>
                  <th>Adres IP</th>
                  <th>Nazwa FQDN serwera</th>
                  <th>Zweryfikowane</th>
                </tr>
              </thead>
              <tbody>
                {masters.map((m) => (
                  <tr key={m} className={mSel === m ? 'sel' : ''} onClick={() => setMSel(m)}>
                    <td>{m}</td>
                    <td>Nieznany</td>
                    <td>Sprawdzanie poprawności...</td>
                  </tr>
                ))}
                <tr>
                  <td colSpan={3}>
                    <span className="sv-fillrow">
                      <input id="zmaster" className="w-input" inputMode="decimal" placeholder="<Kliknij tutaj, aby dodać adres IP lub nazwę DNS>" value={mIn} onChange={(e) => setMIn(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.stopPropagation(), e.preventDefault(), addMaster())} />
                      <button className="w-btn" onClick={addMaster}>
                        Dodaj
                      </button>
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="dhw-right">
            <button className="w-btn" disabled={!mSel} onClick={() => (setMasters(masters.filter((x) => x !== mSel)), setMSel(null))}>
              Usuń
            </button>
          </div>
        </>
      )}
      {step === 'dyn' && (
        <>
          <p>Aktualizacje dynamiczne pozwalają komputerom klienckim usługi DNS na rejestrowanie i dynamiczne aktualizowanie ich rekordów zasobów przy użyciu serwera DNS za każdym razem, kiedy nastąpią jakieś zmiany.</p>
          <p>Wybierz typ aktualizacji dynamicznych, na które chcesz zezwalać:</p>
          {(['secure', 'nonsecure', 'none'] as const).map((k) => (
            <div key={k} className="wsw-opt">
              <Radio name="zd" on={dyn === k} disabled={k === 'secure' && !useAd} onChange={() => setDyn(k)}>
                {DYN[k]}
              </Radio>
              <p>{DYN_DESC[k]}</p>
              {k === 'nonsecure' && (
                <p className="dnsw-warn">
                  <IcWarn size={16} /> Ta opcja stanowi poważne zagrożenie zabezpieczeń, ponieważ aktualizacje mogą być akceptowane z niezaufanych źródeł.
                </p>
              )}
            </div>
          ))}
        </>
      )}
      {errP}
    </WsWizard>
  )
}

// ---------------- rekordy ----------------
const fqdnOf = (zone: string, rel: string) => `${rel.trim() && rel.trim() !== '@' ? `${rel.trim()}.` : ''}${zone}`
const dup = (z: DnsZone, name: string, type: DnsRecord['type'], data?: string) => z.records.some((r) => r.name.toLowerCase() === name.toLowerCase() && r.type === type && (type === 'CNAME' || data === undefined || r.data === data))
const LABEL_RE = /^(@|[a-z0-9_*]([a-z0-9_-]*[a-z0-9_])?(\.[a-z0-9_]([a-z0-9_-]*[a-z0-9_])?)*)$/i
const nameErr = (n: string) => (n && !LABEL_RE.test(n) ? `Nazwa „${n}” zawiera nieprawidłowe znaki. Nazwa DNS może zawierać litery, cyfry, łączniki (-) i podkreślenia (_).` : '')

/** Przeglądaj... — host records (A) of the forward zones, as in the real "Przeglądaj" tree */
function BrowseHosts({ zones, onClose, onPick }: { zones: DnsZone[]; onClose: () => void; onPick: (fqdn: string) => void }) {
  const items = zones.filter((z) => !z.reverse && isPrimary(z)).flatMap((z) => z.records.filter((r) => r.type === 'A' || r.type === 'AAAA').map((r) => `${absName(z.name, r.name)}.`))
  const [sel, setSel] = useState<string | null>(null)
  return (
    <SvModal onClose={onClose} title="Przeglądaj" buttons={<OkCancel disabled={!sel} onOk={() => (sel && onPick(sel), onClose())} onCancel={onClose} />}>
      <p>Rekordy: hosty (rekordy A) w strefach wyszukiwania do przodu</p>
      <ListBox items={[...new Set(items)]} sel={sel} onSel={setSel} height={140} />
      {!items.length && <p className="sv-sub">Brak rekordów hosta (A). Najpierw dodaj hosta.</p>}
    </SvModal>
  )
}

function HostDlg({ zone, zones, onClose, onAdd, show }: { zone: DnsZone; zones: DnsZone[]; onClose: () => void; onAdd: (z: DnsZone[]) => void; show: ReturnType<typeof useMsg>[1] }) {
  const [name, setName] = useState('')
  const [ip, setIp] = useState('')
  const [ptr, setPtr] = useState(false)
  const [added, setAdded] = useState(false)
  const add = async () => {
    const v6 = ip.includes(':')
    const e = nameErr(name.trim())
    if (e) return void show('Menedżer DNS', e, 'error')
    if (!v6 && ipToInt(ip.trim()) === null) return void show('Menedżer DNS', 'Wprowadzony adres IP jest nieprawidłowy. Wprowadź prawidłowy adres IPv4 lub IPv6.', 'error')
    const rel = name.trim() || '@'
    const type = v6 ? 'AAAA' : 'A'
    if (dup(zone, rel, type, ip.trim())) return void show('Menedżer DNS', 'Nie można utworzyć rekordu: rekord zasobu o tych samych danych już istnieje.', 'error')
    let zs = zones.map((z) => (z === zone ? bumpSerial({ ...z, records: [...z.records, { name: rel, type: type as DnsRecord['type'], data: ip.trim(), ts: 'statyczna' }] }) : z))
    let note = ''
    if (ptr && !v6) {
      const r = addPtr(zs, fqdnOf(zone.name, name), ip.trim())
      zs = r.zones
      if (!r.ok) note = 'Ostrzeżenie: Nie można utworzyć skojarzonego rekordu wskaźnika (PTR). Prawdopodobnie strefa wyszukiwania wstecznego nie istnieje lub nie zezwala na aktualizacje.'
    }
    onAdd(zs)
    if (note) await show('Menedżer DNS', note, 'warn')
    await show('DNS', `Rekord hosta ${fqdnOf(zone.name, name)} został pomyślnie utworzony.`, 'info')
    setName('')
    setIp('')
    setAdded(true)
  }
  return (
    <SvModal onClose={onClose}
      title="Nowy host"
      buttons={
        <>
          <Btn primary onClick={() => void add()}>
            Dodaj hosta
          </Btn>
          <Btn onClick={onClose}>{added ? 'Gotowe' : 'Anuluj'}</Btn>
        </>
      }
    >
      <p>Nazwa (jeżeli pole pozostanie puste, użyta zostanie nazwa domeny nadrzędnej):</p>
      <input id="host-name" className="w-input" autoFocus autoCapitalize="off" spellCheck={false} value={name} onChange={(e) => setName(e.target.value)} />
      <p>W pełni kwalifikowana nazwa domeny (FQDN):</p>
      <input className="w-input" readOnly value={`${fqdnOf(zone.name, name)}.`} aria-label="FQDN" />
      <p>Adres IP:</p>
      <input id="host-ip" className="w-input" inputMode="decimal" value={ip} onChange={(e) => setIp(e.target.value)} />
      <Chk on={ptr} onChange={setPtr}>
        Utwórz skojarzony rekord wskaźnika (PTR)
      </Chk>
      {zone.ad && (
        <Chk on={false} onChange={() => {}}>
          Zezwalaj każdemu uwierzytelnionemu użytkownikowi na aktualizowanie rekordów DNS z tą samą nazwą właściciela
        </Chk>
      )}
    </SvModal>
  )
}

function CnameDlg({ zone, onClose, onOk, title = 'Nowy rekord zasobu', init }: { zone: DnsZone; onClose: () => void; onOk: (r: DnsRecord) => void; title?: string; init?: DnsRecord }) {
  const api = usePc()
  const [name, setName] = useState(init?.name === '@' ? '' : (init?.name ?? ''))
  const [target, setTarget] = useState(init?.data ?? '')
  const [browse, setBrowse] = useState(false)
  const [err, setErr] = useState('')
  const ok = () => {
    const rel = name.trim()
    if (nameErr(rel)) return setErr(nameErr(rel))
    if (!target.trim()) return setErr('Wprowadź w pełni kwalifikowaną nazwę domeny (FQDN) hosta docelowego.')
    if (ipToInt(target.trim()) !== null) return setErr('Alias musi wskazywać nazwę hosta (FQDN), a nie adres IP.')
    if (!init && zone.records.some((r) => r.name.toLowerCase() === (rel || '@').toLowerCase() && r.type !== 'NS' && r.type !== 'SOA')) return setErr('Nie można utworzyć rekordu: rekord zasobu o tej nazwie już istnieje. Rekord aliasu (CNAME) nie może współistnieć z innymi rekordami o tej samej nazwie.')
    onOk({ name: rel || '@', type: 'CNAME', data: dotted(target.trim()), ts: 'statyczna' })
    onClose()
  }
  return (
    <>
      <SvModal onClose={onClose} title={title} buttons={<OkCancel onOk={ok} onCancel={onClose} />}>
        <TabbedBody tabs={['Alias (CNAME)']}>
          {() => (
            <>
              <p>Nazwa aliasu (jeśli pole pozostanie puste, użyta zostanie domena nadrzędna):</p>
              <input id="cn-name" className="w-input" autoFocus autoCapitalize="off" spellCheck={false} readOnly={!!init} value={name} onChange={(e) => setName(e.target.value)} />
              <p>W pełni kwalifikowana nazwa domeny (FQDN):</p>
              <input className="w-input" readOnly value={`${fqdnOf(zone.name, name)}.`} aria-label="FQDN" />
              <p>W pełni kwalifikowana nazwa domeny (FQDN) hosta docelowego:</p>
              <div className="sv-fillrow">
                <input id="cn-target" className="w-input" autoCapitalize="off" spellCheck={false} value={target} onChange={(e) => setTarget(e.target.value)} />
                <Btn onClick={() => setBrowse(true)}>Przeglądaj...</Btn>
              </div>
              {zone.ad && (
                <Chk on={false} onChange={() => {}}>
                  Zezwalaj każdemu uwierzytelnionemu użytkownikowi na aktualizowanie wszystkich rekordów DNS z tą samą nazwą. To ustawienie ma zastosowanie tylko do rekordów DNS dla nowej nazwy.
                </Chk>
              )}
              {err && <p className="sv-err">{err}</p>}
            </>
          )}
        </TabbedBody>
      </SvModal>
      {browse && <BrowseHosts zones={dnsOf(api.state).zones} onClose={() => setBrowse(false)} onPick={setTarget} />}
    </>
  )
}

function MxDlg({ zone, onClose, onOk, title = 'Nowy rekord zasobu', init }: { zone: DnsZone; onClose: () => void; onOk: (r: DnsRecord) => void; title?: string; init?: DnsRecord }) {
  const api = usePc()
  const [name, setName] = useState(init?.name === '@' ? '' : (init?.name ?? ''))
  const [target, setTarget] = useState(init?.data ?? '')
  const [pref, setPref] = useState(String(init?.pref ?? 10))
  const [browse, setBrowse] = useState(false)
  const [err, setErr] = useState('')
  const ok = () => {
    if (nameErr(name.trim())) return setErr(nameErr(name.trim()))
    if (!target.trim()) return setErr('Wprowadź w pełni kwalifikowaną nazwę domeny (FQDN) serwera poczty.')
    if (!/^\d{1,5}$/.test(pref.trim()) || Number(pref) > 65535) return setErr('Priorytet serwera poczty musi być liczbą z zakresu od 0 do 65535.')
    onOk({ name: name.trim() || '@', type: 'MX', data: dotted(target.trim()), pref: Number(pref), ts: 'statyczna' })
    onClose()
  }
  return (
    <>
      <SvModal onClose={onClose} title={title} buttons={<OkCancel onOk={ok} onCancel={onClose} />}>
        <TabbedBody tabs={['Usługa wymiany poczty (MX)']}>
          {() => (
            <>
              <p>Host lub domena podrzędna:</p>
              <input id="mx-name" className="w-input" autoCapitalize="off" spellCheck={false} readOnly={!!init} value={name} onChange={(e) => setName(e.target.value)} />
              <p className="sv-sub">Domyślnie przy tworzeniu rekordu serwera wymiany poczty system DNS używa nazwy domeny nadrzędnej. Możesz określić nazwę hosta lub domeny podrzędnej, ale w większości wdrożeń powyższe pole jest pozostawiane puste.</p>
              <p>W pełni kwalifikowana nazwa domeny (FQDN):</p>
              <input className="w-input" readOnly value={`${fqdnOf(zone.name, name)}.`} aria-label="FQDN" />
              <p>W pełni kwalifikowana nazwa domeny (FQDN) serwera poczty:</p>
              <div className="sv-fillrow">
                <input id="mx-target" className="w-input" autoCapitalize="off" spellCheck={false} value={target} onChange={(e) => setTarget(e.target.value)} />
                <Btn onClick={() => setBrowse(true)}>Przeglądaj...</Btn>
              </div>
              <p>Priorytet serwera poczty:</p>
              <input id="mx-pref" className="w-input" inputMode="numeric" value={pref} onChange={(e) => setPref(e.target.value)} />
              {err && <p className="sv-err">{err}</p>}
            </>
          )}
        </TabbedBody>
      </SvModal>
      {browse && <BrowseHosts zones={dnsOf(api.state).zones} onClose={() => setBrowse(false)} onPick={setTarget} />}
    </>
  )
}

function PtrDlg({ zone, zones, onClose, onOk, title = 'Nowy rekord zasobu', init }: { zone: DnsZone; zones: DnsZone[]; onClose: () => void; onOk: (r: DnsRecord) => void; title?: string; init?: DnsRecord }) {
  const initIp = init ? `${netIdOfReverse(zone.name)}${init.name.split('.').reverse().join('.')}` : netIdOfReverse(zone.name)
  const [ip, setIp] = useState(initIp)
  const [host, setHost] = useState(init?.data ?? '')
  const [browse, setBrowse] = useState(false)
  const [err, setErr] = useState('')
  const rev = ipToInt(ip.trim()) === null ? '' : `${reverseOf(ip.trim())}.in-addr.arpa`
  const ok = () => {
    if (!rev || !rev.endsWith(`.${zone.name}`)) return setErr(`Adres IP musi należeć do sieci strefy ${zone.name} (${netIdOfReverse(zone.name)}x).`)
    if (!host.trim()) return setErr('Wprowadź nazwę hosta.')
    if (ipToInt(host.trim()) !== null) return setErr('Nazwa hosta musi być nazwą FQDN, a nie adresem IP.')
    const rel = rev.slice(0, rev.length - zone.name.length - 1)
    if (!init && zone.records.some((r) => r.type === 'PTR' && r.name === rel && r.data.toLowerCase() === dotted(host.trim()).toLowerCase())) return setErr('Nie można utworzyć rekordu: rekord zasobu o tych samych danych już istnieje.')
    onOk({ name: rel, type: 'PTR', data: dotted(host.trim()), ts: 'statyczna' })
    onClose()
  }
  return (
    <>
      <SvModal onClose={onClose} title={title} buttons={<OkCancel onOk={ok} onCancel={onClose} />}>
        <TabbedBody tabs={['Wskaźnik (PTR)']}>
          {() => (
            <>
              <p>Adres IP hosta:</p>
              <input id="ptr-ip" className="w-input" autoFocus inputMode="decimal" readOnly={!!init} value={ip} onChange={(e) => setIp(e.target.value)} />
              <p>W pełni kwalifikowana nazwa domeny (FQDN):</p>
              <input className="w-input" readOnly value={rev} aria-label="FQDN" />
              <p>Nazwa hosta:</p>
              <div className="sv-fillrow">
                <input id="ptr-host" className="w-input" autoCapitalize="off" spellCheck={false} value={host} onChange={(e) => setHost(e.target.value)} />
                <Btn onClick={() => setBrowse(true)}>Przeglądaj...</Btn>
              </div>
              {err && <p className="sv-err">{err}</p>}
            </>
          )}
        </TabbedBody>
      </SvModal>
      {browse && <BrowseHosts zones={zones} onClose={() => setBrowse(false)} onPick={setHost} />}
    </>
  )
}

/** Właściwości rekordu: A (+ «Aktualizuj skojarzony rekord wskaźnika (PTR)»), CNAME, MX, PTR */
function RecordProps({ zone, zones, rec, onClose, onOk }: { zone: DnsZone; zones: DnsZone[]; rec: DnsRecord; onClose: () => void; onOk: (r: DnsRecord, ptr: boolean) => void }) {
  const [ip, setIp] = useState(rec.data)
  const [ptr, setPtr] = useState(false)
  const [err, setErr] = useState('')
  const title = `Właściwości: ${rec.name === '@' ? zone.name : rec.name}`
  if (rec.type === 'CNAME') return <CnameDlg zone={zone} init={rec} title={title} onClose={onClose} onOk={(r) => onOk(r, false)} />
  if (rec.type === 'MX') return <MxDlg zone={zone} init={rec} title={title} onClose={onClose} onOk={(r) => onOk(r, false)} />
  if (rec.type === 'PTR') return <PtrDlg zone={zone} zones={zones} init={rec} title={title} onClose={onClose} onOk={(r) => onOk(r, false)} />
  const editable = rec.type === 'A' || rec.type === 'AAAA'
  const hasRev = !!reverseZoneFor(zones, ip.trim())
  const ok = () => {
    if (editable && !ip.includes(':') && ipToInt(ip.trim()) === null) return setErr('Wprowadzony adres IP jest nieprawidłowy.')
    onOk({ ...rec, data: ip.trim() }, ptr)
    onClose()
  }
  return (
    <SvModal onClose={onClose} title={title} buttons={<OkCancel onOk={ok} onCancel={onClose} />}>
      <TabbedBody tabs={[editable ? `Host (${rec.type})` : TYPE_LABEL[rec.type], ...(zone.ad ? ['Zabezpieczenia'] : [])]}>
        {(ti) => ti === 1 ? <p className="sv-sub">Uprawnienia rekordu pozostają domyślne.</p> : (
          <>
            <p>Host (jeśli pole pozostanie puste, użyta zostanie domena nadrzędna):</p>
            <input className="w-input" readOnly value={rec.name === '@' ? '' : rec.name} aria-label="Host" />
            <p>W pełni kwalifikowana nazwa domeny (FQDN):</p>
            <input className="w-input" readOnly value={`${fqdnOf(zone.name, rec.name)}.`} aria-label="FQDN" />
            <p>{editable ? 'Adres IP:' : 'Dane:'}</p>
            <input id="rp-ip" className="w-input" readOnly={!editable} value={ip} onChange={(e) => setIp(e.target.value)} />
            {rec.type === 'A' && (
              <label className={`w-check ${hasRev ? '' : 'dis'}`}>
                <input type="checkbox" checked={ptr} disabled={!hasRev} onChange={(e) => setPtr(e.target.checked)} />
                <span>Aktualizuj skojarzony rekord wskaźnika (PTR)</span>
              </label>
            )}
            {err && <p className="sv-err">{err}</p>}
          </>
        )}
      </TabbedBody>
    </SvModal>
  )
}

// ---------------- właściwości serwera ----------------
function ServerProps({ host, ips, onClose, onOk }: { host: string; ips: string[]; onClose: () => void; onOk: (f: string[]) => void }) {
  const [list, setList] = useState(ips)
  const [edit, setEdit] = useState(false)
  const body = (i: number): ReactNode =>
    i === 1 ? (
      <>
        <p>Usługi przesyłania dalej to serwery DNS, przy użyciu których ten serwer może rozpoznawać zapytania DNS dla rekordów, których ten serwer nie może rozpoznać.</p>
        <div className="sv-2col">
          <div className="sv-lb" style={{ height: 90 }}>
            <div style={{ display: 'flex', gap: 24, fontWeight: 600 }}>
              <span style={{ width: 130 }}>Adres IP</span>
              <span>Nazwa FQDN serwera</span>
            </div>
            {list.map((ip) => (
              <div key={ip} style={{ display: 'flex', gap: 24 }}>
                <span style={{ width: 130 }}>{ip}</span>
                <span>&lt;Próba rozpoznania&gt;</span>
              </div>
            ))}
          </div>
          <Btn onClick={() => setEdit(true)}>Edytuj...</Btn>
        </div>
        <Chk on={true} onChange={() => {}}>
          Użyj wskazówek dotyczących katalogu głównego, jeśli nie są dostępne usługi przesyłania dalej
        </Chk>
      </>
    ) : i === 0 ? (
      <>
        <p>Wybierz adresy IP, które będą obsługiwać zapytania DNS. Serwer może nasłuchiwać zapytań DNS na wszystkich adresach IP zdefiniowanych na tym komputerze lub możesz ograniczyć je do wybranych adresów IP.</p>
        <p>Nasłuchuj na:</p>
        <Radio name="if" on onChange={() => {}}>
          Wszystkie adresy IP
        </Radio>
        <Radio name="if" on={false} onChange={() => {}} disabled>
          Tylko następujące adresy IP:
        </Radio>
      </>
    ) : (
      <p className="sv-sub">Ustawienia tej karty nie są potrzebne na egzaminie i w symulatorze pozostają domyślne.</p>
    )
  return (
    <>
      <SvModal onClose={onClose} title={`Właściwości: ${host}`} wide buttons={<OkCancel onOk={() => (onOk(list), onClose())} onCancel={onClose} />}>
        <TabbedBody tabs={['Interfejsy', 'Usługi przesyłania dalej', 'Zaawansowane', 'Wskazówki dotyczące katalogu głównego', 'Rejestrowanie debugowania', 'Rejestrowanie zdarzeń', 'Monitorowanie']}>{body}</TabbedBody>
      </SvModal>
      {edit && <EditForwarders list={list} onClose={() => setEdit(false)} onOk={setList} />}
    </>
  )
}

function EditForwarders({ list, onClose, onOk }: { list: string[]; onClose: () => void; onOk: (l: string[]) => void }) {
  const [items, setItems] = useState(list)
  const [ip, setIp] = useState('')
  const [pick, setPick] = useState<string | null>(null)
  const [err, setErr] = useState('')
  const add = () => {
    if (ipToInt(ip.trim()) === null) return setErr('Wprowadź prawidłowy adres IP serwera przesyłania dalej.')
    if (items.includes(ip.trim())) return setErr('Ten adres IP znajduje się już na liście.')
    setItems([...items, ip.trim()])
    setIp('')
    setErr('')
  }
  return (
    <SvModal onClose={onClose} title="Edytowanie usług przesyłania dalej" buttons={<OkCancel onOk={() => (onOk(items), onClose())} onCancel={onClose} />}>
      <p>Adresy IP serwerów przesyłania dalej:</p>
      <ListBox items={items} sel={pick} onSel={setPick} />
      <div className="sv-fillrow" style={{ marginTop: 6 }}>
        <input id="fwd-ip" className="w-input" inputMode="decimal" placeholder="<Kliknij tutaj, aby dodać adres IP lub nazwę DNS>" value={ip} onChange={(e) => setIp(e.target.value)} />
        <Btn onClick={add}>Dodaj</Btn>
        <Btn disabled={!pick} onClick={() => (setItems(items.filter((x) => x !== pick)), setPick(null))}>
          Usuń
        </Btn>
      </div>
      {err && <p className="sv-err">{err}</p>}
    </SvModal>
  )
}

// ---------------- właściwości strefy ----------------
type SoaForm = { serial: string; primary: string; contact: string; refresh: [string, string]; retry: [string, string]; expire: [string, string]; minTtl: [string, string]; ttl: string }
const toPair = (s: number): [string, string] => {
  const [n, u] = splitSecs(s)
  return [String(n), u]
}
const fromPair = ([n, u]: [string, string]) => {
  const k = UNITS.find((x) => x[0] === u)?.[1] ?? 1
  return /^\d+$/.test(n.trim()) ? Number(n) * k : NaN
}
/** "0 :1 :0 :0" → seconds */
const parseTtl = (s: string) => {
  const p = s.split(':').map((x) => x.trim())
  if (p.length !== 4 || p.some((x) => !/^\d+$/.test(x))) return NaN
  return Number(p[0]) * 86400 + Number(p[1]) * 3600 + Number(p[2]) * 60 + Number(p[3])
}
const fmtTtlField = (s: number) => `${Math.floor(s / 86400)} :${Math.floor((s % 86400) / 3600)} :${Math.floor((s % 3600) / 60)} :${s % 60}`

function Interval({ id, label, v, onChange }: { id: string; label: string; v: [string, string]; onChange: (v: [string, string]) => void }) {
  return (
    <label className="w-field row sv-f sv-soa">
      {label}
      <span className="sv-fillrow">
        <input id={id} className="w-input" inputMode="numeric" value={v[0]} onChange={(e) => onChange([e.target.value, v[1]])} aria-label={label} />
        <Sel value={v[1]} onChange={(u) => onChange([v[0], u])} options={UNITS.map((x) => x[0])} />
      </span>
    </label>
  )
}

function ZoneProps({ z, tab, selfFqdn, selfIp, onClose, onOk }: { z: DnsZone; tab: number; selfFqdn: string; selfIp: string; onClose: () => void; onOk: (z: DnsZone) => void }) {
  const soa0 = soaOf(z, selfFqdn)
  const [dyn, setDyn] = useState(z.dynamic)
  const [f, setF] = useState<SoaForm>({ serial: String(soa0.serial), primary: soa0.primary, contact: soa0.contact, refresh: toPair(soa0.refresh), retry: toPair(soa0.retry), expire: toPair(soa0.expire), minTtl: toPair(soa0.minTtl), ttl: fmtTtlField(soa0.ttl) })
  const [ns, setNs] = useState(z.ns ?? [])
  const [nsSel, setNsSel] = useState<string | null>(null)
  const [nsAdd, setNsAdd] = useState(false)
  const [xfer, setXfer] = useState(z.xfer ?? { allow: false, to: 'ns' as const, list: [] })
  const [xIn, setXIn] = useState('')
  const [err, setErr] = useState('')
  const set = (p: Partial<SoaForm>) => setF((x) => ({ ...x, ...p }))
  const primary = isPrimary(z)
  const tabs = ['Ogólne', 'Adres startowy uwierzytelnienia (SOA)', 'Serwery nazw', z.reverse ? 'WINS-R' : 'WINS', 'Transfery stref', ...(z.ad ? ['Zabezpieczenia'] : [])]
  const ok = () => {
    const soa: DnsSoa = { serial: Number(f.serial), primary: dotted(f.primary.trim()), contact: dotted(f.contact.trim().replace('@', '.')), refresh: fromPair(f.refresh), retry: fromPair(f.retry), expire: fromPair(f.expire), minTtl: fromPair(f.minTtl), ttl: parseTtl(f.ttl) }
    if (!/^\d+$/.test(f.serial.trim()) || soa.serial > 4294967295) return setErr('Numer seryjny musi być liczbą z zakresu od 0 do 4294967295.')
    if (!f.primary.trim() || !f.contact.trim()) return setErr('Pola „Serwer podstawowy” i „Osoba odpowiedzialna” nie mogą być puste.')
    for (const [k, l] of [['refresh', 'Interwał odświeżania'], ['retry', 'Interwał ponawiania prób'], ['expire', 'Wygasa po'], ['minTtl', 'Minimalny (domyślny) czas wygaśnięcia (TTL)']] as const) if (!Number.isFinite(soa[k]) || soa[k] <= 0) return setErr(`Wartość pola „${l}” jest nieprawidłowa. Wprowadź liczbę całkowitą większą od zera.`)
    if (!Number.isFinite(soa.ttl)) return setErr('Czas wygaśnięcia (TTL) dla tego rekordu musi mieć format DDDDD:GG.MM.SS.')
    const changed = (['primary', 'contact', 'refresh', 'retry', 'expire', 'minTtl', 'ttl'] as const).some((k) => soa[k] !== soa0[k])
    // like the real console: any change of the SOA data raises the serial (unless the student changed it)
    if (changed && soa.serial === soa0.serial) soa.serial++
    // the Serwery nazw tab edits the NS records of the zone (this server's own NS record stays)
    const nsRecs: DnsRecord[] = ns.map((n) => ({ name: '@', type: 'NS', data: n.fqdn }))
    const records = [...z.records.filter((r) => !(r.type === 'NS' && r.data !== selfFqdn && r.name === '@')), ...nsRecs]
    let nz: DnsZone = { ...z, dynamic: dyn, ns, xfer, records }
    if (primary) nz = withSoa(nz, soa)
    onOk(nz)
    onClose()
  }
  return (
    <>
      <SvModal onClose={onClose} title={`Właściwości: ${z.name}`} wide buttons={<><OkCancel onOk={ok} onCancel={onClose} /><button className="w-btn" onClick={ok}>Zastosuj</button></>}>
        <TabbedBodyAt tabs={tabs} start={tab}>
          {(i) =>
            i === 0 ? (
              <>
                <div className="sv-fillrow">
                  <span>Stan: {primary ? 'Uruchomiona' : 'Nie załadowano'}</span>
                  <Btn disabled={!primary}>Wstrzymaj</Btn>
                </div>
                <div className="sv-fillrow">
                  <span>Typ: {zoneType(z)}</span>
                  <Btn disabled>Zmień...</Btn>
                </div>
                <div className="sv-fillrow">
                  <span>Replikacja: {z.ad ? SCOPES.find((s) => s[0] === (z.scope ?? 'domain'))?.[1] ?? 'Wszystkie serwery DNS w tej domenie' : 'Nie jest zintegrowana z usługą Active Directory'}</span>
                  <Btn disabled>Zmień...</Btn>
                </div>
                {!z.ad && (
                  <Field label="Nazwa pliku strefy:">
                    <input className="w-input" readOnly value={`${z.name}.dns`} />
                  </Field>
                )}
                {primary && (
                  <>
                    <p>Aktualizacje dynamiczne:</p>
                    <select id="zp-dyn" className="w-input" value={dyn} onChange={(e) => setDyn(e.target.value as DnsZone['dynamic'])} aria-label="Aktualizacje dynamiczne">
                      {(['none', 'nonsecure', ...(z.ad ? ['secure'] : [])] as DnsZone['dynamic'][]).map((k) => (
                        <option key={k} value={k}>
                          {DYN_SHORT[k]}
                        </option>
                      ))}
                    </select>
                    {dyn === 'nonsecure' && <p className="sv-sub">Zezwolenie na niezabezpieczone aktualizacje dynamiczne jest istotnym zagrożeniem bezpieczeństwa, ponieważ aktualizacje mogą być akceptowane z niezaufanych źródeł.</p>}
                    <div className="sv-btnrow">
                      <Btn disabled>Starzenie...</Btn>
                    </div>
                  </>
                )}
                {!primary && <p>Serwery główne: {(z.masters ?? []).join(', ')}</p>}
              </>
            ) : i === 1 ? (
              primary ? (
                <>
                  <label className="w-field row sv-f sv-soa">
                    Numer seryjny:
                    <span className="sv-fillrow">
                      <input id="soa-serial" className="w-input" inputMode="numeric" value={f.serial} onChange={(e) => set({ serial: e.target.value })} />
                      <Btn onClick={() => set({ serial: String((Number(f.serial) || 0) + 1) })}>Zwiększ</Btn>
                    </span>
                  </label>
                  <label className="w-field row sv-f sv-soa">
                    Serwer podstawowy:
                    <span className="sv-fillrow">
                      <input id="soa-primary" className="w-input" autoCapitalize="off" spellCheck={false} value={f.primary} onChange={(e) => set({ primary: e.target.value })} />
                      <Btn disabled>Przeglądaj...</Btn>
                    </span>
                  </label>
                  <label className="w-field row sv-f sv-soa">
                    Osoba odpowiedzialna:
                    <span className="sv-fillrow">
                      <input id="soa-contact" className="w-input" autoCapitalize="off" spellCheck={false} value={f.contact} onChange={(e) => set({ contact: e.target.value })} />
                      <Btn disabled>Przeglądaj...</Btn>
                    </span>
                  </label>
                  <Interval id="soa-refresh" label="Interwał odświeżania:" v={f.refresh} onChange={(v) => set({ refresh: v })} />
                  <Interval id="soa-retry" label="Interwał ponawiania prób:" v={f.retry} onChange={(v) => set({ retry: v })} />
                  <Interval id="soa-expire" label="Wygasa po:" v={f.expire} onChange={(v) => set({ expire: v })} />
                  <Interval id="soa-minttl" label="Minimalny (domyślny) czas wygaśnięcia (TTL):" v={f.minTtl} onChange={(v) => set({ minTtl: v })} />
                  <label className="w-field row sv-f sv-soa">
                    Czas wygaśnięcia (TTL) dla tego rekordu:
                    <span className="sv-fillrow">
                      <input id="soa-ttl" className="w-input" value={f.ttl} onChange={(e) => set({ ttl: e.target.value })} />
                      <span className="sv-sub">DDDDD:GG.MM.SS</span>
                    </span>
                  </label>
                </>
              ) : (
                <p className="sv-sub">{NOT_LOADED}.</p>
              )
            ) : i === 2 ? (
              <>
                <p>Aby dodać serwery nazw do listy, kliknij przycisk Dodaj.</p>
                <p>Serwery nazw:</p>
                <div className="sv-lb" style={{ height: 100 }} role="listbox" aria-label="Serwery nazw">
                  <div style={{ display: 'flex', gap: 16, fontWeight: 600 }}>
                    <span style={{ flex: 1 }}>W pełni kwalifikowana nazwa domeny (FQDN) serwera</span>
                    <span style={{ width: 120 }}>Adres IP</span>
                  </div>
                  {[{ fqdn: selfFqdn, ip: selfIp }, ...ns].map((n, k) => (
                    <div key={n.fqdn} role="option" aria-selected={nsSel === n.fqdn} className={nsSel === n.fqdn ? 'on' : ''} onClick={() => k > 0 && setNsSel(n.fqdn)} style={{ display: 'flex', gap: 16 }}>
                      <span style={{ flex: 1 }}>{n.fqdn}</span>
                      <span style={{ width: 120 }}>[{n.ip}]</span>
                    </div>
                  ))}
                </div>
                <div className="sv-btnrow">
                  <Btn onClick={() => setNsAdd(true)}>Dodaj...</Btn>
                  <Btn disabled>Edytuj...</Btn>
                  <Btn disabled={!nsSel} onClick={() => (setNs(ns.filter((n) => n.fqdn !== nsSel)), setNsSel(null))}>
                    Usuń
                  </Btn>
                </div>
                <p className="sv-sub">* Reprezentuje adres IP pobrany w wyniku zapytania DNS i może nie być rzeczywistym rekordem przechowywanym w tej strefie.</p>
              </>
            ) : i === 4 ? (
              <>
                <p>Transfer strefy wysyła kopię strefy do serwerów, które o nią poproszą.</p>
                <Chk on={xfer.allow} onChange={(v) => setXfer({ ...xfer, allow: v })}>
                  Zezwalaj na transfery stref:
                </Chk>
                <div className="sv-ind">
                  <Radio name="xf" disabled={!xfer.allow} on={xfer.to === 'any'} onChange={() => setXfer({ ...xfer, to: 'any' })}>
                    Do dowolnego serwera
                  </Radio>
                  <Radio name="xf" disabled={!xfer.allow} on={xfer.to === 'ns'} onChange={() => setXfer({ ...xfer, to: 'ns' })}>
                    Tylko do serwerów wymienionych na karcie Serwery nazw
                  </Radio>
                  <Radio name="xf" disabled={!xfer.allow} on={xfer.to === 'list'} onChange={() => setXfer({ ...xfer, to: 'list' })}>
                    Tylko do następujących serwerów
                  </Radio>
                  {xfer.allow && xfer.to === 'list' && (
                    <>
                      <div className="sv-lb" style={{ height: 60 }}>
                        {xfer.list.map((x) => (
                          <div key={x}>{x}</div>
                        ))}
                      </div>
                      <div className="sv-fillrow">
                        <input id="xf-ip" className="w-input" inputMode="decimal" value={xIn} placeholder="Adres IP serwera pomocniczego" onChange={(e) => setXIn(e.target.value)} />
                        <Btn onClick={() => ipToInt(xIn.trim()) !== null && (setXfer({ ...xfer, list: [...xfer.list.filter((y) => y !== xIn.trim()), xIn.trim()] }), setXIn(''))}>Dodaj</Btn>
                      </div>
                    </>
                  )}
                </div>
                <p className="sv-sub">Aby określić serwery pomocnicze, które mają być powiadamiane o aktualizacjach strefy, kliknij przycisk Powiadom.</p>
                <div className="sv-btnrow">
                  <Btn disabled={!xfer.allow}>Powiadom...</Btn>
                </div>
              </>
            ) : (
              <p className="sv-sub">{i === 3 ? 'Wyszukiwanie WINS nie jest używane w zadaniach egzaminacyjnych; w symulatorze pozostaje wyłączone.' : 'Uprawnienia strefy zintegrowanej z usługą Active Directory pozostają domyślne.'}</p>
            )
          }
        </TabbedBodyAt>
        {err && (
          <p className="sv-err" role="alert">
            {err}
          </p>
        )}
      </SvModal>
      {nsAdd && <NsAdd onClose={() => setNsAdd(false)} onOk={(n) => setNs([...ns.filter((x) => x.fqdn !== n.fqdn), n])} />}
    </>
  )
}

/** TabbedBody that can open on a given tab (SOA record → the SOA tab) */
function TabbedBodyAt({ tabs, start, children }: { tabs: string[]; start: number; children: (i: number) => ReactNode }) {
  const [i, setI] = useState(start)
  return (
    <>
      <div className="w-tabs" role="tablist">
        {tabs.map((t, k) => (
          <button key={t} role="tab" aria-selected={i === k} className={i === k ? 'on' : ''} onClick={() => setI(k)}>
            {t}
          </button>
        ))}
      </div>
      <div className="sv-tabpage">{children(i)}</div>
    </>
  )
}

function NsAdd({ onClose, onOk }: { onClose: () => void; onOk: (n: { fqdn: string; ip: string }) => void }) {
  const [fqdn, setFqdn] = useState('')
  const [ip, setIp] = useState('')
  const [err, setErr] = useState('')
  const ok = () => {
    if (!fqdn.trim()) return setErr('Wprowadź w pełni kwalifikowaną nazwę domeny (FQDN) serwera.')
    if (ipToInt(ip.trim()) === null) return setErr('Wprowadź prawidłowy adres IP serwera.')
    onOk({ fqdn: dotted(fqdn.trim()), ip: ip.trim() })
    onClose()
  }
  return (
    <SvModal onClose={onClose} title="Nowy rekord serwera nazw" buttons={<OkCancel onOk={ok} onCancel={onClose} />}>
      <p>Wprowadź nazwę serwera i co najmniej jeden adres IP.</p>
      <p>W pełni kwalifikowana nazwa domeny (FQDN) serwera:</p>
      <div className="sv-fillrow">
        <input id="ns-fqdn" className="w-input" autoCapitalize="off" spellCheck={false} value={fqdn} onChange={(e) => setFqdn(e.target.value)} />
        <Btn disabled>Rozpoznaj</Btn>
      </div>
      <p>Adresy IP tego rekordu NS:</p>
      <input id="ns-ip" className="w-input" inputMode="decimal" placeholder="<Kliknij tutaj, aby dodać adres IP>" value={ip} onChange={(e) => setIp(e.target.value)} />
      {err && <p className="sv-err">{err}</p>}
    </SvModal>
  )
}
