// Windows Server 2022: konsola DHCP (dhcpmgmt.msc) — serwer, zakresy, pula adresów, dzierżawy, zastrzeżenia, opcje.
// Every dialog changes ServerState.dhcp; the network (labs/ctx.ts windowsDhcpServers) reads only that state.
import { useState } from 'react'
import { ipToInt, intToIp, networkOf, pcAddress, prefixToMask, sameSubnet, type DhcpScope, type DhcpServe } from '../net'
import { leasesOf } from '../domain'
import { Act, ListView, Mmc } from './apps-sys'
import { NewScope } from './apps-server-mmc'
import { IcFolder, IcMgmt, IcUser } from './icons'
import { dhcpOf, fmtLease, scopeError, scopeId, srv, withSrv } from './server'
import { Btn, Chk, Field, ListBox, OkCancel, Radio, SvModal, TabbedBody, type Node } from './sv-common'
import { IpInput, useMsg, usePc, type MenuItem, type WinProps } from './ui'

const srvIps = (st: { adapters: Parameters<typeof pcAddress>[0][] }) => st.adapters.map((a) => pcAddress(a)?.addr.ip).filter((x): x is string => !!x)
type Res = DhcpScope['reservations'][number]
type DDlg = { k: 'scope' } | { k: 'res'; id: string; edit?: string } | { k: 'excl'; id: string } | { k: 'opts'; id: string } | { k: 'props'; id: string } | { k: 'stats'; id: string } | { k: 'reconcile'; id: string }

export const SERVE_LABEL: Record<DhcpServe, string> = { both: 'Oba', dhcp: 'Tylko DHCP', bootp: 'Tylko BOOTP' }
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
/** the number of addresses the scope hands out: the range minus exclusions */
export function scopeSize(s: DhcpScope): number {
  const a = ipToInt(s.start) ?? 0
  const b = ipToInt(s.end) ?? -1
  let n = Math.max(0, b - a + 1)
  for (let x = a; x <= b; x++) if (s.excl.some((e) => x >= (ipToInt(e.start) ?? 1) && x <= (ipToInt(e.end) ?? 0))) n--
  return n
}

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
  const nodes: Node[] = [
    { id: 'root', label: 'DHCP', icon: <IcMgmt size={16} />, depth: 0 },
    { id: 'srv', label: `${fqdn} ${dhcp.authorized ? '' : '[nie autoryzowany]'}`.trim(), icon: <IcMgmt size={14} />, depth: 1 },
    { id: 'ipv4', label: 'IPv4', icon: <IcFolder size={14} />, depth: 2 },
    ...dhcp.scopes.flatMap((s): Node[] => {
      const id = scopeId(s)
      return [
        { id: `sc:${id}`, label: `Zakres [${id}] ${s.name}${s.active ? '' : ' (nieaktywny)'}`, icon: <IcFolder size={14} />, depth: 3 },
        { id: `sc:${id}:pool`, label: 'Pula adresów', icon: <IcFolder size={14} />, depth: 4 },
        { id: `sc:${id}:lease`, label: 'Dzierżawy adresów', icon: <IcFolder size={14} />, depth: 4 },
        { id: `sc:${id}:res`, label: 'Zastrzeżenia', icon: <IcFolder size={14} />, depth: 4 },
        { id: `sc:${id}:opt`, label: 'Opcje zakresu', icon: <IcFolder size={14} />, depth: 4 },
        { id: `sc:${id}:pol`, label: 'Zasady', icon: <IcFolder size={14} />, depth: 4 },
      ]
    }),
    { id: 'sopt', label: 'Opcje serwera', icon: <IcFolder size={14} />, depth: 3 },
    { id: 'spol', label: 'Zasady', icon: <IcFolder size={14} />, depth: 3 },
    { id: 'filt', label: 'Filtry', icon: <IcFolder size={14} />, depth: 3 },
    { id: 'ipv6', label: 'IPv6', icon: <IcFolder size={14} />, depth: 2 },
  ]
  const [, sid, sub] = node.startsWith('sc:') ? node.split(':') : [0, '', '']
  const scope = dhcp.scopes.find((s) => scopeId(s) === sid)
  // leases handed out to the clients on the bench (the console reads them from the network)
  const leases = api.network.bench ? srvIps(st).flatMap((ip) => leasesOf(api.network.bench!.model, ip)) : []
  const leasesIn = (s: DhcpScope) => leases.filter((l) => sameSubnet(l.ip, s.start, s.prefix))
  const patchScope = (id: string, f: (s: DhcpScope) => DhcpScope) => setD((d) => ({ ...d, scopes: d.scopes.map((s) => (scopeId(s) === id ? f(s) : s)) }))
  const del = async (s: DhcpScope) => {
    if ((await show('DHCP', `Usunięcie zakresu spowoduje usunięcie wszystkich informacji o dzierżawach i zastrzeżeniach dla tego zakresu.\n\nCzy na pewno chcesz usunąć zakres [${scopeId(s)}] ${s.name}?`, 'warn', ['Tak', 'Nie'])) === 'Tak') {
      setD((d) => ({ ...d, scopes: d.scopes.filter((x) => scopeId(x) !== scopeId(s)) }))
      setNode('ipv4')
    }
  }
  const toggle = async (s: DhcpScope) => {
    if (s.active && (await show('DHCP', `Dezaktywowanie zakresu spowoduje, że serwer DHCP przestanie wydzierżawiać adresy z tego zakresu. Czy na pewno chcesz dezaktywować zakres [${scopeId(s)}] ${s.name}?`, 'warn', ['Tak', 'Nie'])) !== 'Tak') return
    patchScope(scopeId(s), (x) => ({ ...x, active: !x.active }))
  }
  const delRes = (id: string, ip: string) => patchScope(id, (x) => ({ ...x, reservations: x.reservations.filter((q) => q.ip !== ip) }))
  const scopeMenu = (s: DhcpScope): MenuItem[] => {
    const id = scopeId(s)
    return [
      { label: 'Wyświetl statystyki...', onClick: () => setDlg({ k: 'stats', id }) },
      { label: 'Zaawansowane...', disabled: true },
      { label: 'Uzgodnij...', onClick: () => setDlg({ k: 'reconcile', id }) },
      { label: s.active ? 'Dezaktywuj' : 'Aktywuj', onClick: () => void toggle(s) },
      { sep: true },
      { label: 'Konfiguruj przełączanie awaryjne...', disabled: true },
      { label: 'Replikuj zakresy przełączania awaryjnego...', disabled: true },
      { sep: true },
      { label: 'Usuń', onClick: () => void del(s) },
      { label: 'Odśwież', onClick: () => {} },
      { label: 'Eksportuj listę...', disabled: true },
      { sep: true },
      { label: 'Właściwości', bold: true, onClick: () => setDlg({ k: 'props', id }) },
    ]
  }
  const subMenu = (id: string, k: string): MenuItem[] =>
    k === 'pool'
      ? [{ label: 'Nowy zakres wykluczeń...', onClick: () => setDlg({ k: 'excl', id }) }, { sep: true }, { label: 'Odśwież', onClick: () => {} }]
      : k === 'res'
        ? [{ label: 'Nowe zastrzeżenie...', onClick: () => setDlg({ k: 'res', id }) }, { sep: true }, { label: 'Odśwież', onClick: () => {} }]
        : k === 'opt'
          ? [{ label: 'Konfiguruj opcje...', onClick: () => setDlg({ k: 'opts', id }) }, { sep: true }, { label: 'Odśwież', onClick: () => {} }]
          : k === 'lease'
            ? [{ label: 'Odśwież', onClick: () => {} }]
            : [{ label: 'Nowe zasady...', disabled: true }]
  const srvMenu: MenuItem[] = [
    { label: 'Dodaj/usuń powiązania...', disabled: true },
    { label: 'Utwórz kopię zapasową...', disabled: true },
    { label: 'Przywróć...', disabled: true },
    { label: dhcp.authorized ? 'Dezautoryzuj' : 'Autoryzuj', onClick: () => setD((d) => ({ ...d, authorized: !d.authorized })) },
    { sep: true },
    { label: 'Odśwież', onClick: () => {} },
    { label: 'Właściwości', bold: true, disabled: true },
  ]
  const nodeMenu = (id: string): MenuItem[] => {
    if (id === 'srv') return srvMenu
    if (id === 'ipv4') return [{ label: 'Wyświetl statystyki...', disabled: true }, { label: 'Nowy zakres...', onClick: () => setDlg({ k: 'scope' }) }, { label: 'Nowy superzakres...', disabled: true }, { label: 'Nowy zakres multiemisji...', disabled: true }, { sep: true }, { label: 'Uzgodnij wszystkie zakresy...', disabled: !dhcp.scopes.length, onClick: () => dhcp.scopes[0] && setDlg({ k: 'reconcile', id: scopeId(dhcp.scopes[0]) }) }, { label: 'Odśwież', onClick: () => {} }]
    const [, s, k] = id.startsWith('sc:') ? id.split(':') : []
    const sc = s ? dhcp.scopes.find((x) => scopeId(x) === s) : undefined
    if (!sc) return []
    return k ? subMenu(s, k) : scopeMenu(sc)
  }
  const actions = (
    <>
      {node === 'srv' && (
        <>
          <div className="mmc-act-g">{fqdn}</div>
          <Act onClick={() => setD((d) => ({ ...d, authorized: !d.authorized }))}>{dhcp.authorized ? 'Dezautoryzuj' : 'Autoryzuj'}</Act>
        </>
      )}
      {(node === 'ipv4' || node === 'srv') && (
        <>
          <div className="mmc-act-g">IPv4</div>
          <Act onClick={() => setDlg({ k: 'scope' })}>Nowy zakres...</Act>
        </>
      )}
      {scope && sub === undefined && (
        <>
          <div className="mmc-act-g">{`Zakres [${sid}] ${scope.name}`}</div>
          <Act onClick={() => setDlg({ k: 'stats', id: sid })}>Wyświetl statystyki...</Act>
          <Act onClick={() => setDlg({ k: 'reconcile', id: sid })}>Uzgodnij...</Act>
          <Act onClick={() => void toggle(scope)}>{scope.active ? 'Dezaktywuj' : 'Aktywuj'}</Act>
          <Act onClick={() => void del(scope)}>Usuń</Act>
          <Act onClick={() => setDlg({ k: 'props', id: sid })}>Właściwości</Act>
        </>
      )}
      {scope && sub && sub !== 'lease' && sub !== 'pol' && (
        <>
          <div className="mmc-act-g">{{ pool: 'Pula adresów', res: 'Zastrzeżenia', opt: 'Opcje zakresu' }[sub]}</div>
          {subMenu(sid, sub)
            .filter((m) => m.label && m.label !== 'Odśwież')
            .map((m) => (
              <Act key={m.label} onClick={m.onClick}>
                {m.label}
              </Act>
            ))}
        </>
      )}
      {scope && sub === 'res' && sel && (
        <>
          <div className="mmc-act-g sel">{sel}</div>
          <Act onClick={() => setDlg({ k: 'res', id: sid, edit: sel })}>Właściwości</Act>
          <Act onClick={() => delRes(sid, sel)}>Usuń</Act>
        </>
      )}
      {scope && sub === 'pool' && sel?.startsWith('e') && (
        <>
          <div className="mmc-act-g sel">Wykluczenie</div>
          <Act onClick={() => patchScope(sid, (x) => ({ ...x, excl: x.excl.filter((_, i) => `e${i}` !== sel) }))}>Usuń</Act>
        </>
      )}
    </>
  )
  const optRows = (s: DhcpScope) => [
    ...(s.router ? [{ key: '003', icon: <IcFolder size={16} />, cells: ['003 Router', 'Standardowy', list(s.router).join(', '), 'Brak'], menu: [] as MenuItem[] }] : []),
    ...(s.dns ? [{ key: '006', icon: <IcFolder size={16} />, cells: ['006 Serwery DNS', 'Standardowy', list(s.dns).join(', '), 'Brak'], menu: [] as MenuItem[] }] : []),
    ...(s.dnsDomain ? [{ key: '015', icon: <IcFolder size={16} />, cells: ['015 Nazwa domeny DNS', 'Standardowy', s.dnsDomain, 'Brak'], menu: [] as MenuItem[] }] : []),
  ].map((r) => ({ ...r, menu: [{ label: 'Właściwości', bold: true, onClick: () => setDlg({ k: 'opts', id: scopeId(s) }) }, { label: 'Usuń', onClick: () => patchScope(scopeId(s), (x) => ({ ...x, ...(r.key === '003' ? { router: '' } : r.key === '006' ? { dns: '' } : { dnsDomain: '' }) })) }] }))
  const dScope = dlg && 'id' in dlg ? dhcp.scopes.find((s) => scopeId(s) === dlg.id) : undefined
  return (
    <Mmc
      title="DHCP"
      nodes={nodes}
      cur={node}
      onNode={(n) => {
        setNode(n)
        setSel(null)
      }}
      actions={actions}
      nodeMenu={nodeMenu}
    >
      {node === 'root' && <ListView cols={['Nazwa', 'Stan']} rows={[{ key: 'srv', icon: <IcMgmt size={16} />, cells: [fqdn, dhcp.authorized ? 'Autoryzowany' : 'Nie autoryzowany'], menu: srvMenu }]} sel={sel} onSel={setSel} onOpen={() => setNode('srv')} onBlankMenu={[]} />}
      {node === 'srv' && (
        <ListView
          cols={['Zawartość serwera DHCP', 'Stan']}
          rows={[
            { key: 'ipv4', icon: <IcFolder size={16} />, cells: ['IPv4', dhcp.authorized ? '** Działa **' : '** Nie autoryzowany **'], menu: nodeMenu('ipv4') },
            { key: 'ipv6', icon: <IcFolder size={16} />, cells: ['IPv6', '** Działa **'], menu: [] },
          ]}
          sel={sel}
          onSel={setSel}
          onOpen={(k) => setNode(k)}
          onBlankMenu={srvMenu}
        />
      )}
      {node === 'ipv4' && (
        <ListView
          cols={['Zawartość serwera DHCP', 'Stan', 'Opis', 'Stan przełączania awaryjnego']}
          rows={[
            ...dhcp.scopes.map((s) => ({ key: `sc:${scopeId(s)}`, icon: <IcFolder size={16} />, cells: [`Zakres [${scopeId(s)}] ${s.name}`, s.active ? '** Aktywny **' : '** Nieaktywny **', s.desc, 'Niedostępne'], off: !s.active, menu: scopeMenu(s) })),
            { key: 'sopt', icon: <IcFolder size={16} />, cells: ['Opcje serwera', '', '', ''], menu: [] },
            { key: 'spol', icon: <IcFolder size={16} />, cells: ['Zasady', '', '', ''], menu: [] },
            { key: 'filt', icon: <IcFolder size={16} />, cells: ['Filtry', '', '', ''], menu: [] },
          ]}
          sel={sel}
          onSel={setSel}
          onOpen={(k) => setNode(k)}
          onBlankMenu={nodeMenu('ipv4')}
        />
      )}
      {scope && !sub && (
        <ListView
          cols={['Zawartość zakresu']}
          rows={[
            ['pool', 'Pula adresów'],
            ['lease', 'Dzierżawy adresów'],
            ['res', 'Zastrzeżenia'],
            ['opt', 'Opcje zakresu'],
            ['pol', 'Zasady'],
          ].map(([k, l]) => ({ key: k, icon: <IcFolder size={16} />, cells: [l], menu: subMenu(sid, k) }))}
          sel={sel}
          onSel={setSel}
          onOpen={(k) => setNode(`sc:${sid}:${k}`)}
          onBlankMenu={scopeMenu(scope)}
        />
      )}
      {scope && sub === 'pool' && (
        <ListView
          cols={['Początkowy adres IP', 'Końcowy adres IP', 'Opis']}
          rows={[
            { key: 'r', icon: <IcFolder size={16} />, cells: [scope.start, scope.end, 'Zakres adresów dla dystrybucji'], menu: subMenu(sid, 'pool') },
            ...scope.excl.map((e, i) => ({ key: `e${i}`, icon: <IcFolder size={16} />, cells: [e.start, e.end, 'Zakres adresów wykluczonych z dystrybucji'], menu: [{ label: 'Usuń', onClick: () => patchScope(sid, (x) => ({ ...x, excl: x.excl.filter((_, k) => k !== i) })) }] })),
          ]}
          sel={sel}
          onSel={setSel}
          onOpen={() => {}}
          onBlankMenu={subMenu(sid, 'pool')}
        />
      )}
      {scope && sub === 'lease' && (
        <ListView
          cols={['Adres IP klienta', 'Nazwa', 'Wygaśnięcie dzierżawy', 'Typ', 'Unikatowy identyfikator']}
          rows={leasesIn(scope).map((l) => {
            const r = scope.reservations.find((x) => x.mac.replace(/[-:]/g, '').toUpperCase() === l.mac.replace(/[-:]/g, '').toUpperCase())
            return { key: l.ip, icon: <IcUser size={16} />, cells: [l.ip, l.name, r ? 'Zastrzeżenie (aktywne)' : scope.unlimited ? 'Nieograniczony' : new Date(Date.now() + scope.leaseMin * 60000).toLocaleString('pl-PL'), r ? SERVE_LABEL[r.type ?? 'both'] : 'DHCP', l.mac.replace(/[-:]/g, '').toLowerCase()], menu: [] }
          })}
          sel={sel}
          onSel={setSel}
          onOpen={() => {}}
          onBlankMenu={subMenu(sid, 'lease')}
        />
      )}
      {scope && sub === 'res' && (
        <ListView
          cols={['Zastrzeżenia', 'Identyfikator klienta', 'Opis']}
          rows={scope.reservations.map((r) => ({ key: r.ip, icon: <IcUser size={16} />, cells: [`Zastrzeżenie [${r.ip}] ${r.name}`, r.mac.toLowerCase(), r.desc], menu: [{ label: 'Usuń', onClick: () => delRes(sid, r.ip) }, { sep: true }, { label: 'Właściwości', bold: true, onClick: () => setDlg({ k: 'res', id: sid, edit: r.ip }) }] }))}
          sel={sel}
          onSel={setSel}
          onOpen={(k) => setDlg({ k: 'res', id: sid, edit: k })}
          onBlankMenu={subMenu(sid, 'res')}
        />
      )}
      {scope && sub === 'opt' && <ListView cols={['Nazwa opcji', 'Dostawca', 'Wartość', 'Nazwa zasady']} rows={optRows(scope)} sel={sel} onSel={setSel} onOpen={() => setDlg({ k: 'opts', id: sid })} onBlankMenu={subMenu(sid, 'opt')} />}
      {scope && sub === 'pol' && <p className="mmc-empty">Brak zasad dla tego zakresu.</p>}
      {(node === 'sopt' || node === 'ipv6' || node === 'spol' || node === 'filt') && <p className="mmc-empty">{node === 'ipv6' ? 'Brak zakresów IPv6.' : node === 'sopt' ? 'Brak skonfigurowanych opcji serwera.' : node === 'filt' ? 'Filtry: Zezwalaj, Odmów — brak wpisów.' : 'Brak zasad.'}</p>}

      {dlg?.k === 'scope' && (
        <NewScope
          hostDomain={dom?.name ?? ''}
          existing={dhcp.scopes}
          onClose={() => setDlg(null)}
          onOk={(s) => {
            setD((d) => ({ ...d, scopes: [...d.scopes, s] }))
            setNode('ipv4')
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
  return (
    <SvModal
      title={ex ? `Właściwości: [${ex.ip}] ${ex.name}` : 'Nowe zastrzeżenie'}
      buttons={
        ex ? (
          <OkCancel onOk={add} onCancel={onClose} />
        ) : (
          <>
            <Btn primary onClick={add}>
              Dodaj
            </Btn>
            <Btn onClick={onClose}>Zamknij</Btn>
          </>
        )
      }
    >
      {!ex && <p>Podaj informacje dla zarezerwowanego klienta.</p>}
      <Field label="Nazwa zastrzeżenia:">
        <input id="rs-name" className="w-input" autoFocus value={name} onChange={(e) => setName(e.target.value)} />
      </Field>
      <Field label="Adres IP:">
        <IpInput id="rs-ip" label="Adres IP zastrzeżenia" value={ip} onChange={setIp} />
      </Field>
      <Field label="Adres MAC:">
        <input id="rs-mac" className="w-input" autoCapitalize="off" value={mac} onChange={(e) => setMac(e.target.value)} placeholder="08-00-27-AA-BB-CC" />
      </Field>
      <Field label="Opis:">
        <input id="rs-desc" className="w-input" value={desc} onChange={(e) => setDesc(e.target.value)} />
      </Field>
      <fieldset className="w-group">
        <legend>Obsługiwane typy</legend>
        {(['both', 'dhcp', 'bootp'] as const).map((k) => (
          <Radio key={k} name="rs-type" on={type === k} onChange={() => setType(k)}>
            {SERVE_LABEL[k]}
          </Radio>
        ))}
      </fieldset>
      {err && <p className="sv-err">{err}</p>}
    </SvModal>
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
    <SvModal
      title="Dodawanie wykluczenia"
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
      <Field label="Początkowy adres IP:">
        <IpInput id="ex-start" label="Początkowy adres IP" value={s} onChange={setS} />
      </Field>
      <Field label="Końcowy adres IP:">
        <IpInput id="ex-end" label="Końcowy adres IP" value={e} onChange={setE} />
      </Field>
      {scope.excl.length > 0 && <p className="sv-sub">Wykluczone: {scope.excl.map((x) => (x.start === x.end ? x.start : `${x.start} – ${x.end}`)).join(', ')}</p>}
      {err && <p className="sv-err">{err}</p>}
    </SvModal>
  )
}

// ---------------- Opcje zakresu (Konfiguruj opcje...) ----------------
function OptsDlg({ scope, onClose, onOk }: { scope: DhcpScope; onClose: () => void; onOk: (p: Pick<DhcpScope, 'router' | 'dns' | 'dnsDomain'>) => void }) {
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
  const page = (adv: boolean) => (
    <>
      {adv && (
        <>
          <Field label="Klasa dostawcy:">
            <select className="w-input" aria-label="Klasa dostawcy">
              <option>Opcje standardowe DHCP</option>
              <option disabled>Opcje Microsoft Windows 2000</option>
            </select>
          </Field>
          <Field label="Klasa użytkownika:">
            <select className="w-input" aria-label="Klasa użytkownika">
              <option>Domyślna klasa użytkownika</option>
            </select>
          </Field>
        </>
      )}
      <p>Dostępne opcje:</p>
      <div className="sv-lb dhcp-opts" role="listbox" aria-label="Dostępne opcje">
        {OPTS.map((x) => (
          <div key={x.code} role="option" aria-selected={cur === x.code} className={cur === x.code ? 'on' : ''} onClick={() => (setCur(x.code), setPick(null), setErr(''))}>
            <input type="checkbox" aria-label={`${x.code} ${x.name}`} disabled={x.kind === 'none'} checked={!!on[x.code]} onChange={(e) => setOn({ ...on, [x.code]: e.target.checked })} /> {x.code} {x.name}
            <span className="dhcp-opt-desc">{x.desc}</span>
          </div>
        ))}
      </div>
      <fieldset className="w-group">
        <legend>Wprowadzanie danych</legend>
        {o.kind === 'ip' && (
          <>
            <Field label="Adres IP:">
              <span className="sv-fillrow">
                <input id={`opt-${cur}`} className="w-input" inputMode="decimal" value={ipIn} onChange={(e) => setIpIn(e.target.value)} />
                <Btn onClick={add}>Dodaj</Btn>
              </span>
            </Field>
            {cur === '006' && (
              <Field label="Nazwa serwera:">
                <span className="sv-fillrow">
                  <input className="w-input" disabled aria-label="Nazwa serwera" />
                  <Btn disabled>Rozpoznaj</Btn>
                </span>
              </Field>
            )}
            <div className="sv-2col">
              <ListBox items={arr} sel={pick} onSel={setPick} height={70} />
              <div className="sv-btncol">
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
          <Field label="Wartość ciągu:">
            <input id="opt-015" className="w-input" autoCapitalize="off" spellCheck={false} value={domain} onChange={(e) => (setDomain(e.target.value), setOn({ ...on, '015': !!e.target.value.trim() }))} />
          </Field>
        )}
        {o.kind === 'none' && <p className="sv-sub">Ta opcja nie jest używana w zadaniach egzaminacyjnych.</p>}
      </fieldset>
    </>
  )
  return (
    <SvModal title="Opcje zakresu" wide buttons={<><OkCancel onOk={ok} onCancel={onClose} /><button className="w-btn" onClick={ok}>Zastosuj</button></>}>
      <TabbedBody tabs={['Ogólne', 'Zaawansowane']}>{(i) => page(i === 1)}</TabbedBody>
      {err && <p className="sv-err">{err}</p>}
    </SvModal>
  )
}

// ---------------- Właściwości zakresu ----------------
function ScopeProps({ scope, others, onClose, onOk }: { scope: DhcpScope; others: DhcpScope[]; onClose: () => void; onOk: (s: DhcpScope) => void }) {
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
  const num = (v: string, max: number) => Math.max(0, Math.min(max, Number(v) || 0))
  return (
    <SvModal title={`Właściwości: Zakres [${scopeId(scope)}] ${scope.name}`} wide buttons={<><OkCancel onOk={ok} onCancel={onClose} /><button className="w-btn" onClick={ok}>Zastosuj</button></>}>
      <TabbedBody tabs={['Ogólne', 'DNS', 'Zaawansowane']}>
        {(i) =>
          i === 0 ? (
            <>
              <Field label="Nazwa zakresu:">
                <input id="sp-name" className="w-input" value={name} onChange={(e) => setName(e.target.value)} />
              </Field>
              <Field label="Adres początkowy:">
                <IpInput id="sp-start" label="Adres początkowy" value={start} onChange={setStart} />
              </Field>
              <Field label="Adres końcowy:">
                <IpInput id="sp-end" label="Adres końcowy" value={end} onChange={setEnd} />
              </Field>
              <Field label="Długość:">
                <input className="w-input" disabled value={scope.prefix} aria-label="Długość" />
              </Field>
              <Field label="Maska podsieci:">
                <input className="w-input" disabled value={prefixToMask(scope.prefix)} aria-label="Maska podsieci" />
              </Field>
              <fieldset className="w-group">
                <legend>Czas trwania dzierżawy dla klientów DHCP</legend>
                <Radio name="sp-l" on={!unl} onChange={() => setUnl(false)}>
                  Ograniczony do:
                </Radio>
                <div className="sv-lease sv-ind">
                  <label>
                    Dni: <input id="sp-days" className="w-input" type="number" min={0} max={999} disabled={unl} value={days} onChange={(e) => setDays(num(e.target.value, 999))} />
                  </label>
                  <label>
                    Godziny: <input id="sp-hours" className="w-input" type="number" min={0} max={23} disabled={unl} value={hours} onChange={(e) => setHours(num(e.target.value, 23))} />
                  </label>
                  <label>
                    Minuty: <input className="w-input" type="number" min={0} max={59} disabled={unl} value={mins} onChange={(e) => setMins(num(e.target.value, 59))} />
                  </label>
                </div>
                <Radio name="sp-l" on={unl} onChange={() => setUnl(true)}>
                  Nieograniczony
                </Radio>
              </fieldset>
              <Field label="Opis:">
                <input id="sp-desc" className="w-input" value={desc} onChange={(e) => setDesc(e.target.value)} />
              </Field>
            </>
          ) : i === 1 ? (
            <>
              <p>Możesz skonfigurować serwer DHCP tak, aby automatycznie aktualizował autorytatywne serwery DNS przy użyciu rekordów hosta (A) i wskaźnika (PTR) klientów DHCP.</p>
              <Chk on={ddnsOn} onChange={setDdnsOn}>
                Włącz aktualizacje dynamiczne DNS zgodnie z poniższymi ustawieniami:
              </Chk>
              <div className="sv-ind">
                <Radio name="sp-dns" disabled={!ddnsOn} on={ddns === 'request'} onChange={() => setDdns('request')}>
                  Dynamicznie aktualizuj rekordy A i PTR systemu DNS tylko na żądanie klientów DHCP
                </Radio>
                <Radio name="sp-dns" disabled={!ddnsOn} on={ddns === 'always'} onChange={() => setDdns('always')}>
                  Zawsze dynamicznie aktualizuj rekordy A i PTR systemu DNS
                </Radio>
              </div>
              <Chk on={ddnsOn} onChange={() => {}}>
                Odrzuć rekordy A i PTR po usunięciu dzierżawy
              </Chk>
              <Chk on={false} onChange={() => {}}>
                Dynamicznie aktualizuj rekordy A i PTR systemu DNS dla klientów DHCP, którzy nie żądają aktualizacji (na przykład klientów z systemem Windows NT 4.0)
              </Chk>
            </>
          ) : (
            <>
              <fieldset className="w-group">
                <legend>Przypisz adresy IP dynamicznie do klientów:</legend>
                {(['dhcp', 'bootp', 'both'] as const).map((k) => (
                  <Radio key={k} name="sp-serve" on={serve === k} onChange={() => setServe(k)}>
                    {SERVE_LABEL[k]}
                  </Radio>
                ))}
              </fieldset>
              {serve === 'bootp' && <p className="sv-sub">Zakres „Tylko BOOTP” nie przydziela adresów klientom DHCP (np. Windows 11).</p>}
              <fieldset className="w-group">
                <legend>Czas trwania dzierżawy dla klientów BOOTP</legend>
                <Radio name="sp-b" on onChange={() => {}} disabled={serve === 'dhcp'}>
                  Ograniczony do: 30 dni 0 godzin 0 minut
                </Radio>
                <Radio name="sp-b" on={false} onChange={() => {}} disabled={serve === 'dhcp'}>
                  Nieograniczony
                </Radio>
              </fieldset>
              <p>Opóźnienie w odpowiedzi na komunikaty klienta: 0 milisekund</p>
            </>
          )
        }
      </TabbedBody>
      {err && <p className="sv-err">{err}</p>}
    </SvModal>
  )
}

// ---------------- Wyświetl statystyki / Uzgodnij ----------------
function StatsDlg({ scope, inUse, onClose }: { scope: DhcpScope; inUse: number; onClose: () => void }) {
  const total = scopeSize(scope)
  const avail = Math.max(0, total - inUse)
  const pct = (n: number) => (total ? `${Math.round((100 * n) / total)}%` : '0%')
  const rows: [string, string][] = [
    ['Łączna liczba adresów', String(total)],
    ['W użyciu', `${inUse}`],
    ['Dostępne', `${avail}`],
    ['Procent w użyciu', pct(inUse)],
    ['Procent dostępnych', pct(avail)],
  ]
  return (
    <SvModal title={`Statystyka zakresu [${scopeId(scope)}] ${scope.name}`} buttons={<><Btn primary onClick={onClose}>Zamknij</Btn><Btn onClick={() => {}}>Odśwież</Btn></>}>
      <table className="fw-table" aria-label="Statystyka zakresu">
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
      <p className="sv-sub">Zakres: {scope.start} – {scope.end}, wykluczenia: {scope.excl.length}, zastrzeżenia: {scope.reservations.length}.</p>
    </SvModal>
  )
}

function ReconcileDlg({ scope, show, onClose }: { scope: DhcpScope; show: ReturnType<typeof useMsg>[1]; onClose: () => void }) {
  const verify = async () => {
    await show('DHCP', 'Baza danych jest spójna.', 'info')
    onClose()
  }
  return (
    <SvModal title={`Uzgodnij: Zakres [${scopeId(scope)}] ${scope.name}`} buttons={<><Btn primary onClick={() => void verify()}>Weryfikuj</Btn><Btn onClick={onClose}>Anuluj</Btn></>}>
      <p>Uzgadnianie sprawdza spójność informacji o zakresie w bazie danych DHCP z informacjami przechowywanymi w rejestrze.</p>
      <p>Aby sprawdzić spójność bazy danych DHCP, kliknij przycisk Weryfikuj.</p>
      <p className="sv-sub">Czas trwania dzierżawy: {scope.unlimited ? 'Nieograniczony' : fmtLease(scope.leaseMin)} · adres sieci: {intToIp(ipToInt(networkOf(scope.start, scope.prefix)) ?? 0)}</p>
    </SvModal>
  )
}
