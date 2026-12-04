// Windows Server 2022: Użytkownicy i komputery usługi Active Directory (dsa.msc) — console, "Nowy obiekt" dialogs,
// user/group property sheets and the object picker, laid out like the real snap-in.
import { useState, type ReactNode } from 'react'
import type { AdGroup, AdUser } from '../net'
import { domainPasswordPolicy, pwViolation, type PwPolicy } from '../domain'
import { lockedNow, lockPolicyOf, PW_POLICY_MSG, unlocked } from './secpol'
import { createHomeFolder, expandUser } from './profiles'
import { Act, ListView, Mmc, type LvRowData, type Node } from './mmc-frame'
import { Box, DBtn, Dlg, Hr, Row, SheetTabs } from './mmc-dlg'
import { MiAddToGroup, MiComputer, MiDirBook, MiDomain, MiFilter, MiFind, MiFolder, MiGroup, MiNewGroup, MiNewOu, MiNewUser, MiOu, MiUser } from './icons-mmc'
import { adOf, BUILTIN_CONTAINERS, initialAd, srv, withSrv } from './server'
import { useMsg, usePc, type MenuItem, type WinProps } from './ui'

type Dlgs =
  | { k: 'ou' }
  | { k: 'user' }
  | { k: 'group' }
  | { k: 'gprops'; name: string }
  | { k: 'uprops'; logon: string }
  | { k: 'addto'; logon: string }
  | { k: 'reset'; logon: string }
  | { k: 'ro'; name: string; desc: string; type: string }

const SCOPE_TXT = { local: 'Lokalna domenowa', global: 'Globalna', universal: 'Uniwersalna' } as const
export const grpType = (g: Pick<AdGroup, 'type' | 'scope' | 'ou'>) => `Grupa ${g.type === 'security' ? 'zabezpieczeń' : 'dystrybucyjna'} - ${g.ou === 'Builtin' ? 'Lokalna wbudowana' : SCOPE_TXT[g.scope]}`

// descriptions of the built-in objects (as the Polish Windows Server 2022 shows them)
const DESC: Record<string, string> = {
  Administrator: 'Wbudowane konto do administrowania komputerem/domeną',
  Gość: 'Wbudowane konto do dostępu do komputera/domeny dla gościa',
  krbtgt: 'Konto usługi centrum dystrybucji kluczy',
  'Administratorzy domeny': 'Wyznaczeni administratorzy domeny',
  'Administratorzy schematu': 'Wyznaczeni administratorzy schematu',
  'Administratorzy przedsiębiorstwa': 'Wyznaczeni administratorzy przedsiębiorstwa',
  'Użytkownicy domeny': 'Wszyscy użytkownicy domeny',
  'Komputery domeny': 'Wszystkie stacje robocze i serwery przyłączone do domeny',
  'Kontrolery domeny': 'Wszystkie kontrolery domeny w domenie',
  Administratorzy: 'Administratorzy mają pełny i nieograniczony dostęp do komputera/domeny',
  Użytkownicy: 'Użytkownicy nie mogą przypadkowo lub celowo wprowadzać zmian w całym systemie i mogą uruchamiać większość aplikacji',
  'Operatorzy kont': 'Członkowie mogą administrować kontami użytkowników i grup domeny',
  'Operatorzy kopii zapasowych': 'Operatorzy kopii zapasowych mogą zastąpić ograniczenia zabezpieczeń tylko w celu wykonania kopii zapasowej lub przywrócenia plików',
}
/** groups that exist in a fresh domain but are not part of the simulated state (shown read-only) */
const EXTRA: Record<string, [string, AdGroup['scope'], string][]> = {
  Users: [
    ['Administratorzy kluczy', 'global', 'Członkowie tej grupy mogą wykonywać akcje administracyjne na obiektach kluczy w obrębie domeny.'],
    ['Administratorzy kluczy przedsiębiorstwa', 'universal', 'Członkowie tej grupy mogą wykonywać akcje administracyjne na obiektach kluczy w obrębie lasu.'],
    ['DnsAdmins', 'local', 'DNS Administrators Group'],
    ['DnsUpdateProxy', 'global', 'DNS clients who are permitted to perform dynamic updates on behalf of some other clients (such as DHCP servers).'],
    ['Goście domeny', 'global', 'Wszyscy goście domeny'],
    ['Grupa bez replikacji haseł na kontrolerze RODC', 'local', 'Członkowie tej grupy nie mogą mieć swoich haseł replikowanych na wszystkie kontrolery domeny tylko do odczytu w domenie'],
    ['Grupa z replikacją haseł na kontrolerze RODC', 'local', 'Członkowie tej grupy mogą mieć swoje hasła replikowane na wszystkie kontrolery domeny tylko do odczytu w domenie'],
    ['Klonowalne kontrolery domen', 'global', 'Elementy członkowskie tej grupy, które są kontrolerami domeny, mogą być klonowane.'],
    ['Kontrolery domeny tylko do odczytu', 'global', 'Elementy członkowskie tej grupy są kontrolerami domeny tylko do odczytu w domenie'],
    ['Kontrolery domeny tylko do odczytu przedsiębiorstwa', 'universal', 'Elementy członkowskie tej grupy są kontrolerami domeny tylko do odczytu w przedsiębiorstwie'],
    ['Protected Users', 'global', 'Członkowie tej grupy mają dodatkowe zabezpieczenia przed zagrożeniami dotyczącymi uwierzytelniania. Aby uzyskać więcej informacji, zobacz http://go.microsoft.com/fwlink/?LinkId=298939.'],
    ['Serwery RAS i IAS', 'local', 'Serwery w grupie mogą uzyskiwać dostęp do właściwości zdalnego dostępu użytkowników'],
    ['Twórcy-właściciele zasad grupy', 'global', 'Członkowie tej grupy mogą modyfikować zasady grupy dla domeny'],
    ['Wydawcy certyfikatów', 'local', 'Członkowie tej grupy mogą publikować certyfikaty w katalogu'],
  ],
  Builtin: [
    ['Czytelnicy dziennika zdarzeń', 'local', 'Członkowie tej grupy mogą odczytywać dzienniki zdarzeń z komputera lokalnego'],
    ['Dostęp zgodny z systemami starszymi niż Windows 2000', 'local', 'Grupa zgodności z poprzednimi wersjami, która zezwala na dostęp do odczytu wszystkim użytkownikom i grupom w domenie'],
    ['Goście', 'local', 'Goście mają domyślnie te same prawa dostępu co członkowie grupy Użytkownicy, z wyjątkiem konta Gość, które ma dodatkowe ograniczenia'],
    ['Grupa autoryzacji dostępu systemu Windows', 'local', 'Członkowie tej grupy mają dostęp do obliczonego atrybutu tokenGroupsGlobalAndUniversal obiektów użytkowników'],
    ['IIS_IUSRS', 'local', 'Wbudowana grupa używana przez Internetowe usługi informacyjne.'],
    ['Operatorzy drukowania', 'local', 'Członkowie mogą administrować drukarkami domeny'],
    ['Operatorzy konfiguracji sieci', 'local', 'Członkowie tej grupy mogą mieć niektóre uprawnienia administracyjne do zarządzania konfiguracją funkcji sieciowych'],
    ['Operatorzy kryptograficzni', 'local', 'Członkowie są uprawnieni do wykonywania operacji kryptograficznych.'],
    ['Operatorzy serwera', 'local', 'Członkowie mogą administrować serwerami domeny'],
    ['Przychodzące zaufania lasu twórców', 'local', 'Członkowie tej grupy mogą tworzyć przychodzące, jednokierunkowe zaufania do tego lasu'],
    ['Replikator', 'local', 'Obsługuje replikację plików w domenie'],
    ['Serwery licencji usług terminalowych', 'local', 'Członkowie tej grupy mogą aktualizować konta użytkowników w usłudze Active Directory za pomocą informacji o wystawionych licencjach'],
    ['Użytkownicy DCOM', 'local', 'Członkowie mogą uruchamiać, aktywować i używać obiektów DCOM na tym komputerze.'],
    ['Użytkownicy dzienników wydajności', 'local', 'Członkowie tej grupy mogą planować rejestrowanie liczników wydajności, włączać dostawców śledzenia i zbierać śledzenia zdarzeń lokalnie i zdalnie'],
    ['Użytkownicy monitora wydajności', 'local', 'Członkowie tej grupy mogą uzyskiwać dostęp do danych licznika wydajności lokalnie i zdalnie'],
    ['Użytkownicy pulpitu zdalnego', 'local', 'Członkowie tej grupy uzyskują prawa do logowania się zdalnego'],
    ['Użytkownicy zarządzania zdalnego', 'local', 'Członkowie tej grupy mogą uzyskiwać dostęp do zasobów usługi WMI za pośrednictwem protokołów zarządzania'],
  ],
}
const CONT_DESC: Record<string, string> = {
  Users: 'Default container for upgraded user accounts',
  Computers: 'Default container for upgraded computer accounts',
  'Domain Controllers': 'Default container for domain controllers',
  'Managed Service Accounts': 'Default container for managed service accounts',
  ForeignSecurityPrincipals: 'Default container for security identifiers (SIDs) associated with objects from external, trusted domains',
}
const FSP = ['S-1-5-4', 'S-1-5-9', 'S-1-5-11', 'S-1-5-17']

export function Aduc(_p: WinProps) {
  const api = usePc()
  const st = api.state
  const v = srv(st)
  const domain = v.domain?.name ?? ''
  const netbios = v.domain?.netbios ?? ''
  const ad = adOf(st)
  const [node, setNode] = useState('domain')
  const [sel, setSel] = useState<string | null>(null)
  const [dlg, setDlg] = useState<Dlgs | null>(null)
  const [msg, show] = useMsg()
  const setAd = (f: (a: NonNullable<typeof v.ad>) => NonNullable<typeof v.ad>) => api.update((s) => withSrv(s, (x) => ({ ...x, ad: f(x.ad ?? initialAd(s.hostname)) })))
  const T = 'Active Directory Domain Services'
  const rootLabel = `Użytkownicy i komputery usługi Active Directory [${st.hostname}.${domain}]`

  if (!domain)
    return (
      <Mmc title="Użytkownicy i komputery usługi Active Directory" nodes={[{ id: 'root', label: 'Użytkownicy i komputery usługi Active Directory', icon: <MiDirBook />, depth: 0 }]} cur="root" onNode={() => {}} actions={null} actionsPane={false}>
        <p className="mmc-empty">Nie można odnaleźć domeny. Ten serwer nie jest jeszcze kontrolerem domeny — podnieś jego poziom w Menedżerze serwera (flaga powiadomień).</p>
      </Mmc>
    )

  const ouNodes = (parent: string, depth: number): Node[] => ad.ous.filter((o) => o.parent === parent).flatMap((o) => [{ id: `ou:${o.name}`, label: o.name, icon: <MiOu />, depth, kids: true, closed: true }, ...ouNodes(o.name, depth + 1)])
  const nodes: Node[] = [
    { id: 'root', label: rootLabel, icon: <MiDirBook />, depth: 0 },
    { id: 'saved', label: 'Zapisane zapytania', icon: <MiFolder />, depth: 1, kids: true, closed: true },
    { id: 'domain', label: domain, icon: <MiDomain />, depth: 1 },
    ...BUILTIN_CONTAINERS.flatMap((c) => [{ id: c, label: c, icon: c === 'Domain Controllers' ? <MiOu /> : <MiFolder />, depth: 2, kids: true, closed: true }, ...(c === 'Domain Controllers' ? ouNodes(c, 3) : [])]),
    ...ouNodes('', 2),
  ]
  const cont = node === 'domain' ? '' : node.startsWith('ou:') ? node.slice(3) : node
  const inRoot = node === 'domain'
  const isCont = node !== 'root' && node !== 'saved'
  /** OUs can be created only in the domain or in another OU (not in Users, Computers …) */
  const canOu = inRoot || node.startsWith('ou:') || node === 'Domain Controllers'
  const pathOf = (c: string): string => {
    if (!c) return `${domain}/`
    const o = ad.ous.find((x) => x.name === c)
    if (o && o.parent) return `${pathOf(o.parent).replace(/\/$/, '')}/${c}`
    return `${domain}/${c}`
  }
  const where = pathOf(cont)

  const delOu = async (name: string) => {
    if (ad.users.some((u) => u.ou === name) || ad.groups.some((g) => g.ou === name) || ad.ous.some((o) => o.parent === name)) return void show(T, `Nie można usunąć jednostki organizacyjnej „${name}”, ponieważ zawiera obiekty podrzędne. Usuń najpierw jej zawartość.`, 'error')
    if ((await show(T, `Czy na pewno chcesz usunąć obiekt Jednostka organizacyjna o nazwie „${name}”?`, 'warn', ['Tak', 'Nie'])) === 'Tak') setAd((a) => ({ ...a, ous: a.ous.filter((o) => o.name !== name) }))
  }
  const delUser = async (u: AdUser) => {
    if (u.logon === 'Administrator' || u.logon === 'krbtgt') return void show(T, 'Nie można usunąć wbudowanego konta.', 'error')
    if ((await show(T, `Czy na pewno chcesz usunąć obiekt Użytkownik o nazwie „${u.full}”?`, 'warn', ['Tak', 'Nie'])) === 'Tak')
      setAd((a) => ({ ...a, users: a.users.filter((x) => x.logon !== u.logon), groups: a.groups.map((g) => ({ ...g, members: g.members.filter((m) => m !== u.logon) })) }))
  }
  const delGroup = async (g: AdGroup) => {
    if (g.ou === 'Builtin' || (g.ou === 'Users' && /domeny|schematu|przedsiębiorstwa/.test(g.name))) return void show(T, 'Nie można usunąć wbudowanej grupy.', 'error')
    if ((await show(T, `Czy na pewno chcesz usunąć obiekt Grupa o nazwie „${g.name}”?`, 'warn', ['Tak', 'Nie'])) === 'Tak') setAd((a) => ({ ...a, groups: a.groups.filter((x) => x.name !== g.name).map((x) => ({ ...x, members: x.members.filter((m) => m !== g.name) })) }))
  }
  const toggleUser = async (u: AdUser) => {
    setAd((a) => ({ ...a, users: a.users.map((x) => (x.logon === u.logon ? { ...x, disabled: !x.disabled } : x)) }))
    await show(T, `Obiekt ${u.full} został ${u.disabled ? 'włączony' : 'wyłączony'}.`, 'info')
  }

  // ---- menus (as in the real snap-in)
  const NEW_SUB = (ou: boolean): MenuItem[] => [
    { label: 'Komputer', disabled: true },
    { label: 'Kontakt', disabled: true },
    { label: 'Grupa', onClick: () => setDlg({ k: 'group' }) },
    { label: 'InetOrgPerson', disabled: true },
    { label: 'msDS-KeyCredential', disabled: true },
    { label: 'msDS-ResourcePropertyList', disabled: true },
    { label: 'msDS-ShadowPrincipalContainer', disabled: true },
    { label: 'msImaging-PSPs', disabled: true },
    { label: 'Alias kolejki usługi kolejkowania wiadomości', disabled: true },
    ...(ou ? [{ label: 'Jednostka organizacyjna', onClick: () => setDlg({ k: 'ou' }) }] : []),
    { label: 'Drukarka', disabled: true },
    { label: 'Użytkownik', onClick: () => setDlg({ k: 'user' }) },
    { label: 'Folder udostępniony', disabled: true },
  ]
  const VIEW_SUB: MenuItem[] = [{ label: 'Dodaj/usuń kolumny...', onClick: () => {} }, { sep: true }, { label: 'Duże ikony', onClick: () => {} }, { label: 'Małe ikony', onClick: () => {} }, { label: 'Lista', onClick: () => {} }, { label: 'Szczegóły', onClick: () => {} }, { sep: true }, { label: 'Użytkownicy, kontakty, grupy i komputery jako kontenery', onClick: () => {} }, { label: 'Funkcje zaawansowane', onClick: () => {} }, { sep: true }, { label: 'Opcje filtru...', onClick: () => {} }, { label: 'Dostosuj...', onClick: () => {} }]
  const contMenu = (id: string): MenuItem[] => {
    const ouOk = id === 'domain' || id.startsWith('ou:') || id === 'Domain Controllers'
    return [
      ...(id === 'domain'
        ? [{ label: 'Deleguj kontrolę...', onClick: () => {} }, { label: 'Znajdź...', onClick: () => {} }, { label: 'Zmień domenę...', onClick: () => {} }, { label: 'Zmień kontroler domeny...', onClick: () => {} }, { label: 'Podnieś poziom funkcjonalności domeny...', onClick: () => {} }, { label: 'Wzorce operacji...', onClick: () => {} }]
        : [{ label: 'Deleguj kontrolę...', onClick: () => {} }, ...(id.startsWith('ou:') ? [{ label: 'Przenieś...', onClick: () => {} }] : []), { label: 'Znajdź...', onClick: () => {} }]),
      { sep: true },
      { label: 'Nowy', sub: NEW_SUB(ouOk) },
      { label: 'Wszystkie zadania', sub: [{ label: 'Deleguj kontrolę...', onClick: () => {} }, { label: 'Znajdź...', onClick: () => {} }] },
      { sep: true },
      { label: 'Widok', sub: VIEW_SUB },
      { sep: true },
      ...(id.startsWith('ou:') ? [{ label: 'Wytnij', disabled: true }, { label: 'Usuń', onClick: () => void delOu(id.slice(3)) }, { label: 'Zmień nazwę', disabled: true }, { sep: true }] : []),
      { label: 'Odśwież', onClick: () => {} },
      { label: 'Eksportuj listę...', onClick: () => {} },
      { sep: true },
      { label: 'Właściwości', onClick: () => {} },
      { sep: true },
      { label: 'Pomoc', onClick: () => {} },
    ]
  }
  const userMenu = (u: AdUser): MenuItem[] => [
    { label: 'Kopiuj...', disabled: true },
    { label: 'Dodaj do grupy...', onClick: () => setDlg({ k: 'addto', logon: u.logon }) },
    { label: 'Nazwy mapowane...', disabled: true },
    { label: u.disabled ? 'Włącz konto' : 'Wyłącz konto', onClick: () => void toggleUser(u) },
    { label: 'Resetuj hasło...', onClick: () => setDlg({ k: 'reset', logon: u.logon }) },
    { label: 'Przenieś...', disabled: true },
    { label: 'Otwórz stronę główną', disabled: !u.web },
    { label: 'Wyślij wiadomość e-mail', disabled: !u.email },
    { sep: true },
    { label: 'Wszystkie zadania', sub: [{ label: 'Resetuj hasło...', onClick: () => setDlg({ k: 'reset', logon: u.logon }) }, { label: 'Przenieś...', disabled: true }] },
    { sep: true },
    { label: 'Wytnij', disabled: true },
    { label: 'Usuń', onClick: () => void delUser(u) },
    { label: 'Zmień nazwę', disabled: true },
    { sep: true },
    { label: 'Właściwości', bold: true, onClick: () => setDlg({ k: 'uprops', logon: u.logon }) },
    { sep: true },
    { label: 'Pomoc', onClick: () => {} },
  ]
  const groupMenu = (g: AdGroup): MenuItem[] => [
    { label: 'Dodaj do grupy...', disabled: true },
    { label: 'Przenieś...', disabled: true },
    { label: 'Wyślij wiadomość e-mail', disabled: !g.email },
    { sep: true },
    { label: 'Wszystkie zadania', sub: [{ label: 'Przenieś...', disabled: true }] },
    { sep: true },
    { label: 'Wytnij', disabled: true },
    { label: 'Usuń', onClick: () => void delGroup(g) },
    { label: 'Zmień nazwę', disabled: true },
    { sep: true },
    { label: 'Właściwości', bold: true, onClick: () => setDlg({ k: 'gprops', name: g.name }) },
    { sep: true },
    { label: 'Pomoc', onClick: () => {} },
  ]
  const roMenu = (name: string, desc: string, type: string): MenuItem[] => [{ label: 'Właściwości', bold: true, onClick: () => setDlg({ k: 'ro', name, desc, type }) }, { sep: true }, { label: 'Pomoc', onClick: () => {} }]

  const openRow = (key: string) => {
    const t = key.slice(0, 1)
    const rest = key.slice(2)
    if (t === 'c') setNode(rest)
    else if (t === 'o') setNode(`ou:${rest}`)
    else if (t === 'u') setDlg({ k: 'uprops', logon: rest })
    else if (t === 'g') setDlg({ k: 'gprops', name: rest })
    else if (t === 'x') {
      const r = rows.find((x) => x.key === key)
      if (r) setDlg({ k: 'ro', name: r.cells[0], desc: r.cells[2] ?? '', type: r.cells[1] })
    }
  }
  const dcCont = cont === 'Domain Controllers'
  const rows: LvRowData[] = (() => {
    if (!isCont) return []
    const r: LvRowData[] = []
    if (inRoot) BUILTIN_CONTAINERS.forEach((c) => r.push({ key: `c:${c}`, icon: c === 'Domain Controllers' ? <MiOu /> : <MiFolder />, cells: [c, c === 'Builtin' ? 'builtinDomain' : c === 'Domain Controllers' ? 'Jednostka organizacyjna' : 'Kontener', CONT_DESC[c] ?? ''], menu: contMenu(c) }))
    ad.ous.filter((o) => o.parent === cont).forEach((o) => r.push({ key: `o:${o.name}`, icon: <MiOu />, cells: [o.name, 'Jednostka organizacyjna', ''], menu: contMenu(`ou:${o.name}`) }))
    if (!inRoot) {
      ad.users.filter((u) => u.ou === cont).forEach((u) => r.push({ key: `u:${u.logon}`, icon: <MiUser />, cells: [u.full, 'Użytkownik', u.description ?? DESC[u.logon] ?? ''], off: u.disabled, menu: userMenu(u) }))
      ad.groups.filter((g) => g.ou === cont).forEach((g) => r.push({ key: `g:${g.name}`, icon: <MiGroup />, cells: [g.name, grpType(g), g.description ?? DESC[g.name] ?? ''], menu: groupMenu(g) }))
      ;(EXTRA[cont] ?? []).filter(([n]) => !ad.groups.some((g) => g.name === n)).forEach(([n, scope, d]) => {
        const type = grpType({ type: 'security', scope, ou: cont })
        r.push({ key: `x:${n}`, icon: <MiGroup />, cells: [n, type, d], menu: roMenu(n, d, type) })
      })
    }
    if (cont === 'Computers') (ad.computers ?? []).filter((c) => c.ou === 'Computers').forEach((c) => r.push({ key: `k:${c.name}`, icon: <MiComputer />, cells: [c.name, 'Komputer', ''], menu: [] }))
    if (dcCont) r.push({ key: 'k:dc', icon: <MiComputer />, cells: [st.hostname, 'Komputer', 'GC', 'Default-First-Site-Name', ''], menu: [] })
    if (cont === 'ForeignSecurityPrincipals') FSP.forEach((s) => r.push({ key: `x:${s}`, icon: <MiGroup />, cells: [s, 'Obcy podmiot zabezpieczeń', ''], menu: [] }))
    return r.sort((a, b) => a.cells[0].localeCompare(b.cells[0], 'pl'))
  })()

  const selU = sel?.startsWith('u:') ? ad.users.find((u) => u.logon === sel.slice(2)) : undefined
  const selG = sel?.startsWith('g:') ? ad.groups.find((g) => g.name === sel.slice(2)) : undefined
  const selO = sel?.startsWith('o:') ? sel.slice(2) : undefined
  const props = selU ? () => setDlg({ k: 'uprops', logon: selU.logon }) : selG ? () => setDlg({ k: 'gprops', name: selG.name }) : undefined
  const del = selU ? () => void delUser(selU) : selG ? () => void delGroup(selG) : selO ? () => void delOu(selO) : undefined
  const nodeLabel = node === 'domain' ? domain : node === 'root' ? 'Użytkownicy i komputery usługi Active Directory' : node === 'saved' ? 'Zapisane zapytania' : cont
  const actions = (
    <>
      <div className="mmc-act-g">{nodeLabel}</div>
      {isCont && (
        <>
          <Act onClick={() => {}}>Deleguj kontrolę...</Act>
          <Act onClick={() => {}}>Znajdź...</Act>
          <Act onClick={() => setDlg({ k: 'user' })}>Nowy użytkownik...</Act>
          <Act onClick={() => setDlg({ k: 'group' })}>Nowa grupa...</Act>
          {canOu && <Act onClick={() => setDlg({ k: 'ou' })}>Nowa jednostka organizacyjna...</Act>}
        </>
      )}
      {selU && (
        <>
          <div className="mmc-act-g sel">{selU.full}</div>
          <Act onClick={() => setDlg({ k: 'addto', logon: selU.logon })}>Dodaj do grupy...</Act>
          <Act onClick={() => void toggleUser(selU)}>{selU.disabled ? 'Włącz konto' : 'Wyłącz konto'}</Act>
          <Act onClick={() => setDlg({ k: 'reset', logon: selU.logon })}>Resetuj hasło...</Act>
          <Act onClick={() => void delUser(selU)}>Usuń</Act>
          <Act onClick={() => setDlg({ k: 'uprops', logon: selU.logon })}>Właściwości</Act>
        </>
      )}
      {selG && (
        <>
          <div className="mmc-act-g sel">{selG.name}</div>
          <Act onClick={() => void delGroup(selG)}>Usuń</Act>
          <Act onClick={() => setDlg({ k: 'gprops', name: selG.name })}>Właściwości</Act>
        </>
      )}
    </>
  )
  return (
    <Mmc
      title="Użytkownicy i komputery usługi Active Directory"
      nodes={nodes}
      cur={node}
      onNode={(n) => {
        setNode(n)
        setSel(null)
      }}
      nodeMenu={(id) => (id === 'root' || id === 'saved' ? [{ label: 'Odśwież', onClick: () => {} }, { sep: true }, { label: 'Pomoc', onClick: () => {} }] : contMenu(id))}
      actions={actions}
      actionsPane={false}
      onProps={props}
      onDelete={del}
      viewMenu={[{ label: 'Użytkownicy, kontakty, grupy i komputery jako kontenery', onClick: () => {} }, { label: 'Funkcje zaawansowane', onClick: () => {} }]}
      tools={[
        { icon: <MiNewUser />, title: 'Utwórz nowego użytkownika w bieżącym kontenerze.', onClick: () => setDlg({ k: 'user' }), disabled: !isCont },
        { icon: <MiNewGroup />, title: 'Utwórz nową grupę w bieżącym kontenerze.', onClick: () => setDlg({ k: 'group' }), disabled: !isCont },
        { icon: <MiNewOu />, title: 'Utwórz nową jednostkę organizacyjną w bieżącym kontenerze.', onClick: () => setDlg({ k: 'ou' }), disabled: !canOu },
        { icon: <MiFilter />, title: 'Dodaj filtr wyszukiwania do bieżącego widoku.', onClick: () => {} },
        { icon: <MiFind />, title: 'Znajdź obiekty w usłudze Active Directory Domain Services.', onClick: () => {} },
        { icon: <MiAddToGroup />, title: 'Dodaj wybrane obiekty do określonej grupy.', onClick: selU ? () => setDlg({ k: 'addto', logon: selU.logon }) : undefined, disabled: !selU },
      ]}
    >
      {isCont ? (
        <ListView
          cols={dcCont ? ['Nazwa', 'Typ', 'Typ kontrolera domeny', 'Lokacja', 'Opis'] : ['Nazwa', 'Typ', 'Opis']}
          widths={dcCont ? [180, 100, 140, 170, 160] : [200, 100, 150]}
          rows={rows}
          sel={sel}
          onSel={setSel}
          onOpen={openRow}
          onBlankMenu={contMenu(node)}
        />
      ) : (
        <ListView cols={node === 'root' ? ['Nazwa', 'Typ', 'Opis'] : ['Nazwa', 'Typ', 'Opis']} rows={node === 'root' ? [{ key: 'saved', icon: <MiFolder />, cells: ['Zapisane zapytania', '', 'Folder do przechowywania zapisanych zapytań'], menu: [] }, { key: 'domain', icon: <MiDomain />, cells: [domain, 'Domena', ''], menu: contMenu('domain') }] : []} sel={sel} onSel={setSel} onOpen={(k) => setNode(k)} onBlankMenu={[]} widths={[210, 200, 300]} />
      )}
      {dlg?.k === 'ou' && <NewOu where={where} existing={ad.ous.map((o) => o.name)} onClose={() => setDlg(null)} onOk={(name) => setAd((a) => ({ ...a, ous: [...a.ous, { name, parent: cont }] }))} />}
      {dlg?.k === 'user' && (
        <NewUser
          policy={domainPasswordPolicy(st)}
          domain={domain}
          netbios={netbios}
          where={where}
          users={ad.users}
          onClose={() => setDlg(null)}
          onOk={(u) => setAd((a) => ({ ...a, users: [...a.users, { ...u, ou: cont || 'Users' }], groups: a.groups.map((g) => (g.name === 'Użytkownicy domeny' ? { ...g, members: [...g.members, u.logon] } : g)) }))}
          show={show}
        />
      )}
      {dlg?.k === 'group' && <NewGroup where={where} existing={ad.groups.map((g) => g.name)} onClose={() => setDlg(null)} onOk={(g) => setAd((a) => ({ ...a, groups: [...a.groups, { ...g, ou: cont || 'Users', members: [] }] }))} />}
      {dlg?.k === 'gprops' && (
        <GroupProps
          g={ad.groups.find((g) => g.name === dlg.name)!}
          ad={ad}
          domain={domain}
          pathOf={pathOf}
          show={show}
          onClose={() => setDlg(null)}
          onSave={(f) => setAd((a) => ({ ...a, groups: a.groups.map((g) => (g.name === dlg.name ? f(g) : g)) }))}
        />
      )}
      {dlg?.k === 'uprops' && (
        <UserProps
          u={ad.users.find((u) => u.logon === dlg.logon)!}
          domain={domain}
          netbios={netbios}
          ad={ad}
          pathOf={pathOf}
          show={show}
          onClose={() => setDlg(null)}
          onGroups={(names) =>
            setAd((a) => ({ ...a, groups: a.groups.map((g) => (names.includes(g.name) ? (g.members.includes(dlg.logon) ? g : { ...g, members: [...g.members, dlg.logon] }) : g.members.includes(dlg.logon) ? { ...g, members: g.members.filter((m) => m !== dlg.logon) } : g)) }))
          }
          onSave={(f) => {
            // Profil → Folder macierzysty → Połącz: ADUC creates the folder on the server (the user gets Pełna kontrola)
            let err: string | null = null
            api.update((s) => {
              const a = adOf(s)
              const old = a.users.find((x) => x.logon === dlg.logon)!
              const nu = f(old)
              const next = withSrv(s, (x) => ({ ...x, ad: { ...a, users: a.users.map((q) => (q.logon === dlg.logon ? nu : q)) } }))
              if (nu.homeDirectory === old.homeDirectory && nu.homeDrive === old.homeDrive) return next
              const r = createHomeFolder(next, nu)
              err = r.err
              return r.next
            })
            if (err) void show(T, err, 'warn')
          }}
        />
      )}
      {dlg?.k === 'reset' && (
        <ResetPassword
          u={ad.users.find((u) => u.logon === dlg.logon)!}
          policy={domainPasswordPolicy(st)}
          locked={lockedNow(ad.users.find((u) => u.logon === dlg.logon)!, lockPolicyOf(st))}
          show={show}
          onClose={() => setDlg(null)}
          onOk={(pw, must, unlock) => setAd((a) => ({ ...a, users: a.users.map((x) => (x.logon === dlg.logon ? { ...(unlock ? unlocked(x) : x), password: pw, mustChange: must } : x)) }))}
        />
      )}
      {dlg?.k === 'addto' && (
        <AdPicker
          title="Wybieranie: Grupy"
          types="Grupy lub Wbudowane podmioty zabezpieczeń"
          domain={domain}
          cands={ad.groups.map((g) => ({ id: g.name, name: g.name, kind: 'group' as const, folder: pathOf(g.ou) }))}
          show={show}
          onClose={() => setDlg(null)}
          onOk={(ids) => {
            setAd((a) => ({ ...a, groups: a.groups.map((g) => (ids.includes(g.name) && !g.members.includes(dlg.logon) ? { ...g, members: [...g.members, dlg.logon] } : g)) }))
            void show(T, 'Operacja Dodaj do grupy została ukończona pomyślnie.', 'info')
          }}
        />
      )}
      {dlg?.k === 'ro' && (
        <Dlg title={`Właściwości: ${dlg.name}`} width={420} onEsc={() => setDlg(null)} onEnter={() => setDlg(null)} buttons={<><DBtn def onClick={() => setDlg(null)}>OK</DBtn><DBtn onClick={() => setDlg(null)}>Anuluj</DBtn><DBtn disabled>Zastosuj</DBtn></>}>
          <SheetTabs rows={[['Ogólne', 'Członkowie', 'Członek grupy', 'Zarządzany przez']]} cur="Ogólne" onChange={() => {}} />
          <div className="mm-page">
            <div className="mm-objhead">
              <MiGroup size={32} />
              <span>{dlg.name}</span>
            </div>
            <Hr />
            <Row label="Opis:">
              <input className="w-input" readOnly value={dlg.desc} />
            </Row>
            <p className="mm-note">{dlg.type}. Obiekt wbudowany — w symulatorze tylko do odczytu.</p>
          </div>
        </Dlg>
      )}
      {msg}
    </Mmc>
  )
}

// ===================================================================== Nowy obiekt
const NewHead = ({ icon, where }: { icon: ReactNode; where: string }) => (
  <>
    <div className="mm-newhead">
      {icon}
      <span>Utwórz w:</span>
      <span>{where}</span>
    </div>
    <Hr />
  </>
)

function NewOu({ where, existing, onClose, onOk }: { where: string; existing: string[]; onClose: () => void; onOk: (n: string) => void }) {
  const [name, setName] = useState('')
  const [prot, setProt] = useState(true)
  const [err, setErr] = useState('')
  const ok = () => {
    const n = name.trim()
    if (!n) return setErr('Wprowadź nazwę jednostki organizacyjnej.')
    if (existing.some((e) => e.toLowerCase() === n.toLowerCase())) return setErr('Obiekt o takiej nazwie już istnieje.')
    onOk(n)
    onClose()
  }
  return (
    <Dlg title="Nowy obiekt - Jednostka organizacyjna" width={440} white help={false} onEnter={ok} onEsc={onClose} buttons={<><DBtn def onClick={ok} disabled={!name.trim()}>OK</DBtn><DBtn onClick={onClose}>Anuluj</DBtn><DBtn onClick={() => {}}>Pomoc</DBtn></>}>
      <NewHead icon={<MiOu size={32} />} where={where} />
      <label className="mm-lbl" htmlFor="ou-name">
        Nazwa:
      </label>
      <input id="ou-name" className="w-input" autoFocus value={name} onChange={(e) => setName(e.target.value)} />
      <label className="w-check mm-chk">
        <input type="checkbox" checked={prot} onChange={(e) => setProt(e.target.checked)} />
        <span>Chroń kontener przed przypadkowym usunięciem</span>
      </label>
      <div className="mm-spacer" />
      {err && <p className="sv-err">{err}</p>}
    </Dlg>
  )
}

function NewUser({ policy, domain, netbios, where, users, onClose, onOk, show }: { policy: PwPolicy; domain: string; netbios: string; where: string; users: AdUser[]; onClose: () => void; onOk: (u: AdUser) => void; show: ReturnType<typeof useMsg>[1] }) {
  const [step, setStep] = useState(0)
  const [first, setFirst] = useState('')
  const [ini, setIni] = useState('')
  const [last, setLast] = useState('')
  const [full, setFull] = useState('')
  const [fullTouched, setFullTouched] = useState(false)
  const [logon, setLogon] = useState('')
  const [pre, setPre] = useState('')
  const [preTouched, setPreTouched] = useState(false)
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [must, setMust] = useState(true)
  const [cannot, setCannot] = useState(false)
  const [never, setNever] = useState(false)
  const [dis, setDis] = useState(false)
  const fullName = fullTouched ? full : [first.trim(), ini.trim() && `${ini.trim()}.`, last.trim()].filter(Boolean).join(' ')
  const preName = preTouched ? pre : logon.trim().slice(0, 20)
  const T = 'Active Directory Domain Services'
  const canNext = step === 0 ? !!fullName.trim() && !!logon.trim() : true
  const next = async () => {
    if (step === 0) {
      if (!fullName.trim() || !logon.trim()) return
      if (users.some((u) => u.logon.toLowerCase() === logon.trim().toLowerCase())) return void show(T, `Nazwa logowania użytkownika „${logon.trim()}” jest już używana w tej domenie. Wybierz inną nazwę logowania.`, 'error')
      if (/[\\/[\]:;|=,+*?<>"@]/.test(logon.trim())) return void show(T, `Nazwa logowania „${logon.trim()}” zawiera nieprawidłowe znaki: " / \\ [ ] : ; | = , + * ? < >`, 'error')
      return setStep(1)
    }
    if (step === 1) {
      if (pw !== pw2) return void show(T, 'Wpisane hasła nie są zgodne. Wpisz hasło ponownie.', 'error')
      if (must && cannot) return void show(T, 'Zaznaczono opcje „Użytkownik musi zmienić hasło przy następnym logowaniu” i „Użytkownik nie może zmienić hasła”. Dla tego użytkownika można zaznaczyć tylko jedną z nich.', 'warn')
      if (must && never) return void show(T, 'Zaznaczono opcję „Hasło nigdy nie wygasa”. Użytkownik nie będzie musiał zmienić hasła przy następnym logowaniu.', 'warn').then(() => setMust(false))
      return setStep(2)
    }
    if (pwViolation(policy, pw, logon.trim(), fullName)) {
      setStep(1)
      return void show(T, `Usługi domenowe w usłudze Active Directory nie mogą utworzyć obiektu ${fullName}, ponieważ:\n\n${PW_POLICY_MSG}`, 'error')
    }
    onOk({ password: pw, logon: logon.trim(), first: first.trim(), last: last.trim(), full: fullName.trim(), initials: ini.trim() || undefined, ou: '', disabled: dis, mustChange: must, neverExpires: never, cannotChange: cannot })
    onClose()
  }
  const flags = [must && 'Użytkownik musi zmienić hasło przy następnym logowaniu.', cannot && 'Użytkownik nie może zmienić hasła.', never && 'Hasło nigdy nie wygasa.', dis && 'Konto jest wyłączone.'].filter(Boolean)
  const summary = [`Pełna nazwa: ${fullName}`, '', `Nazwa logowania użytkownika: ${logon.trim()}@${domain}`, ...(flags.length ? ['', ...flags] : [])].join('\n')
  return (
    <Dlg
      title="Nowy obiekt - Użytkownik"
      width={436}
      white
      help={false}
      onEnter={() => canNext && void next()}
      onEsc={onClose}
      buttons={
        <>
          <DBtn onClick={() => setStep(step - 1)} disabled={step === 0}>
            &lt; Wstecz
          </DBtn>
          <DBtn def onClick={() => void next()} disabled={!canNext}>
            {step === 2 ? 'Zakończ' : 'Dalej >'}
          </DBtn>
          <DBtn onClick={onClose}>Anuluj</DBtn>
        </>
      }
    >
      <NewHead icon={<MiUser size={32} />} where={where} />
      {step === 0 && (
        <div className="mm-nu">
          <div className="mm-nu-r3">
            <label htmlFor="nu-first">Imię:</label>
            <input id="nu-first" className="w-input" autoFocus value={first} onChange={(e) => setFirst(e.target.value)} />
            <label htmlFor="nu-ini">Inicjały:</label>
            <input id="nu-ini" className="w-input" maxLength={6} value={ini} onChange={(e) => setIni(e.target.value)} />
          </div>
          <div className="mm-nu-r">
            <label htmlFor="nu-last">Nazwisko:</label>
            <input id="nu-last" className="w-input" value={last} onChange={(e) => setLast(e.target.value)} />
          </div>
          <div className="mm-nu-r">
            <label htmlFor="nu-full">Pełna nazwa:</label>
            <input id="nu-full" className="w-input" value={fullName} onChange={(e) => (setFull(e.target.value), setFullTouched(true))} />
          </div>
          <label className="mm-lbl" htmlFor="nu-logon">
            Nazwa logowania użytkownika:
          </label>
          <div className="mm-2f">
            <input id="nu-logon" className="w-input" value={logon} onChange={(e) => setLogon(e.target.value)} autoCapitalize="off" spellCheck={false} />
            <select className="w-input" aria-label="Sufiks UPN" value={`@${domain}`} onChange={() => {}}>
              <option>@{domain}</option>
            </select>
          </div>
          <label className="mm-lbl" htmlFor="nu-pre">
            Nazwa logowania użytkownika (systemy starsze niż Windows 2000):
          </label>
          <div className="mm-2f">
            <input className="w-input" readOnly value={`${netbios}\\`} aria-label="Domena NetBIOS" tabIndex={-1} />
            <input id="nu-pre" className="w-input" value={preName} maxLength={20} onChange={(e) => (setPre(e.target.value), setPreTouched(true))} autoCapitalize="off" spellCheck={false} />
          </div>
        </div>
      )}
      {step === 1 && (
        <div className="mm-nu pw">
          <div className="mm-nu-r">
            <label htmlFor="nu-pw">Hasło:</label>
            <input id="nu-pw" className="w-input" type="password" autoComplete="new-password" autoFocus value={pw} onChange={(e) => setPw(e.target.value)} />
          </div>
          <div className="mm-nu-r">
            <label htmlFor="nu-pw2">Potwierdź hasło:</label>
            <input id="nu-pw2" className="w-input" type="password" autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} />
          </div>
          <div className="mm-gap" />
          <label className="w-check mm-chk">
            <input type="checkbox" checked={must} onChange={(e) => setMust(e.target.checked)} />
            <span>Użytkownik musi zmienić hasło przy następnym logowaniu</span>
          </label>
          <label className="w-check mm-chk">
            <input type="checkbox" checked={cannot} onChange={(e) => setCannot(e.target.checked)} />
            <span>Użytkownik nie może zmienić hasła</span>
          </label>
          <label className="w-check mm-chk">
            <input type="checkbox" checked={never} onChange={(e) => setNever(e.target.checked)} />
            <span>Hasło nigdy nie wygasa</span>
          </label>
          <label className="w-check mm-chk">
            <input type="checkbox" checked={dis} onChange={(e) => setDis(e.target.checked)} />
            <span>Konto jest wyłączone</span>
          </label>
        </div>
      )}
      {step === 2 && (
        <div className="mm-nu">
          <p>Po kliknięciu przycisku Zakończ zostanie utworzony następujący obiekt:</p>
          <textarea className="w-input mm-sum" readOnly value={summary} aria-label="Podsumowanie" />
        </div>
      )}
    </Dlg>
  )
}

function NewGroup({ where, existing, onClose, onOk }: { where: string; existing: string[]; onClose: () => void; onOk: (g: Omit<AdGroup, 'ou' | 'members'>) => void }) {
  const [name, setName] = useState('')
  const [pre, setPre] = useState<string | null>(null)
  const [scope, setScope] = useState<AdGroup['scope']>('global')
  const [type, setType] = useState<AdGroup['type']>('security')
  const [err, setErr] = useState('')
  const ok = () => {
    const n = name.trim()
    if (!n) return
    if (existing.some((e) => e.toLowerCase() === n.toLowerCase())) return setErr(`Nie można utworzyć obiektu „${n}”, ponieważ nazwa jest już używana.`)
    onOk({ name: n, scope, type })
    onClose()
  }
  return (
    <Dlg title="Nowy obiekt - Grupa" width={440} white help={false} onEnter={ok} onEsc={onClose} buttons={<><DBtn def onClick={ok} disabled={!name.trim()}>OK</DBtn><DBtn onClick={onClose}>Anuluj</DBtn></>}>
      <NewHead icon={<MiGroup size={32} />} where={where} />
      <label className="mm-lbl" htmlFor="ng-name">
        Nazwa grupy:
      </label>
      <input id="ng-name" className="w-input" autoFocus value={name} onChange={(e) => setName(e.target.value)} />
      <label className="mm-lbl" htmlFor="ng-pre">
        Nazwa grupy (systemy starsze niż Windows 2000):
      </label>
      <input id="ng-pre" className="w-input" value={pre ?? name.trim().slice(0, 20)} onChange={(e) => setPre(e.target.value)} />
      <div className="mm-cols2">
        <Box title="Zakres grupy">
          {(
            [
              ['local', 'Lokalny w domenie'],
              ['global', 'Globalny'],
              ['universal', 'Uniwersalny'],
            ] as const
          ).map(([k, l]) => (
            <label key={k} className="w-radio mm-chk">
              <input type="radio" name="gs" checked={scope === k} onChange={() => setScope(k)} /> {l}
            </label>
          ))}
        </Box>
        <Box title="Typ grupy">
          <label className="w-radio mm-chk">
            <input type="radio" name="gt" checked={type === 'security'} onChange={() => setType('security')} /> Zabezpieczenia
          </label>
          <label className="w-radio mm-chk">
            <input type="radio" name="gt" checked={type === 'distribution'} onChange={() => setType('distribution')} /> Dystrybucja
          </label>
        </Box>
      </div>
      {err && <p className="sv-err">{err}</p>}
    </Dlg>
  )
}

// ===================================================================== object picker
type Cand = { id: string; name: string; kind: 'user' | 'group' | 'computer'; folder: string; logon?: string }

export function AdPicker({ title, types, domain, cands, show, onClose, onOk }: { title: string; types: string; domain: string; cands: Cand[]; show: ReturnType<typeof useMsg>[1]; onClose: () => void; onOk: (ids: string[]) => void }) {
  const [txt, setTxt] = useState('')
  const [resolved, setResolved] = useState<Cand[] | null>(null)
  const [adv, setAdv] = useState(false)
  const [found, setFound] = useState<Cand[] | null>(null)
  const [multi, setMulti] = useState<{ term: string; list: Cand[]; pick: string | null } | null>(null)
  const label = (c: Cand) => (c.kind === 'user' ? `${c.name} (${c.logon}@${domain})` : c.name)
  const resolve = async (): Promise<Cand[] | null> => {
    const terms = txt
      .split(';')
      .map((t) => t.trim().replace(/^.*\\/, '').replace(/\s*\(.*\)$/, ''))
      .filter(Boolean)
    const out: Cand[] = []
    for (const t of terms) {
      const l = t.toLowerCase()
      const exact = cands.filter((c) => c.name.toLowerCase() === l || c.logon?.toLowerCase() === l || c.id.toLowerCase() === l)
      const pref = exact.length ? exact : cands.filter((c) => c.name.toLowerCase().startsWith(l) || c.logon?.toLowerCase().startsWith(l))
      if (pref.length === 1) out.push(pref[0])
      else if (pref.length > 1) {
        setMulti({ term: t, list: pref, pick: pref[0].id })
        return null
      } else {
        await show('Nie znaleziono nazwy', `Nie znaleziono obiektu (${types.includes('Użytkownicy') ? 'Użytkownik, Grupa lub Wbudowany podmiot zabezpieczeń' : 'Grupa lub Wbudowany podmiot zabezpieczeń'}) o następującej nazwie: „${t}”.\n\nSprawdź, czy wybrane typy obiektów i lokalizacja są poprawne oraz czy nazwa obiektu została wpisana poprawnie, lub usuń ten obiekt z zaznaczenia.`, 'error')
        return null
      }
    }
    return out
  }
  const check = async () => {
    const r = await resolve()
    if (r) {
      setResolved(r)
      setTxt(r.map(label).join('; '))
    }
  }
  const ok = async () => {
    const r = resolved && txt === resolved.map(label).join('; ') ? resolved : await resolve()
    if (!r) return
    if (r.length) onOk(r.map((c) => c.id))
    onClose()
  }
  return (
    <>
      <Dlg title={title} width={adv ? 560 : 470} help={false} onEsc={onClose} onEnter={() => void ok()} buttons={<>{!adv && <DBtn onClick={() => setAdv(true)}>Zaawansowane...</DBtn>}<span className="mm-flex" /><DBtn def onClick={() => void ok()}>OK</DBtn><DBtn onClick={onClose}>Anuluj</DBtn></>}>
        <label className="mm-lbl">Wybierz ten typ obiektu:</label>
        <div className="mm-2f wide">
          <input className="w-input" readOnly value={types} aria-label="Typ obiektu" />
          <DBtn>Typy obiektów...</DBtn>
        </div>
        <label className="mm-lbl">Z tej lokalizacji:</label>
        <div className="mm-2f wide">
          <input className="w-input" readOnly value={domain} aria-label="Lokalizacja" />
          <DBtn>Lokalizacje...</DBtn>
        </div>
        {!adv ? (
          <>
            <label className="mm-lbl" htmlFor="pick-names">
              Wprowadź nazwy obiektów do wybrania (<u className="mm-link">przykłady</u>):
            </label>
            <div className="mm-2f wide top">
              <textarea id="pick-names" className={`w-input mm-picktxt ${resolved && txt === resolved.map(label).join('; ') ? 'ok' : ''}`} autoFocus value={txt} onChange={(e) => setTxt(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), void ok())} spellCheck={false} autoCapitalize="off" />
              <DBtn onClick={() => void check()}>Sprawdź nazwy</DBtn>
            </div>
          </>
        ) : (
          <>
            <Box title="Wspólne zapytania">
              <div className="mm-2f wide">
                <span>Nazwa: Zaczyna się od</span>
                <DBtn onClick={() => setFound(cands)}>Znajdź teraz</DBtn>
              </div>
            </Box>
            <label className="mm-lbl">Wyniki wyszukiwania:</label>
            <div className="mm-lb tall" role="listbox">
              <div className="mm-lb-h">
                <span>Nazwa</span>
                <span>W folderze</span>
              </div>
              {(found ?? []).map((c) => (
                <div key={c.id} role="option" aria-selected={resolved?.[0]?.id === c.id} className={resolved?.[0]?.id === c.id ? 'on' : ''} onClick={() => (setResolved([c]), setTxt(label(c)))} onDoubleClick={() => (onOk([c.id]), onClose())}>
                  <span>
                    {c.kind === 'user' ? <MiUser /> : c.kind === 'computer' ? <MiComputer /> : <MiGroup />} {c.name}
                  </span>
                  <span>{c.folder}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </Dlg>
      {multi && (
        <Dlg
          title="Znaleziono wiele nazw"
          width={540}
          help={false}
          onEsc={() => setMulti(null)}
          buttons={
            <>
              <DBtn
                def
                onClick={() => {
                  const c = multi.list.find((x) => x.id === multi.pick)
                  if (c) {
                    setResolved([c])
                    setTxt(label(c))
                  }
                  setMulti(null)
                }}
              >
                OK
              </DBtn>
              <DBtn onClick={() => setMulti(null)}>Anuluj</DBtn>
            </>
          }
        >
          <p>Więcej niż jeden obiekt pasuje do nazwy „{multi.term}”. Wybierz jedną lub więcej nazw z listy lub ponownie wprowadź nazwę.</p>
          <label className="mm-lbl">Dopasowane nazwy:</label>
          <div className="mm-lb tall" role="listbox">
            <div className="mm-lb-h">
              <span>Nazwa</span>
              <span>W folderze</span>
            </div>
            {multi.list.map((c) => (
              <div key={c.id} role="option" aria-selected={multi.pick === c.id} className={multi.pick === c.id ? 'on' : ''} onClick={() => setMulti({ ...multi, pick: c.id })}>
                <span>
                  {c.kind === 'user' ? <MiUser /> : <MiGroup />} {c.name}
                </span>
                <span>{c.folder}</span>
              </div>
            ))}
          </div>
        </Dlg>
      )}
    </>
  )
}

const candsOf = (ad: ReturnType<typeof adOf>, pathOf: (c: string) => string): Cand[] => [
  ...ad.users.map((u) => ({ id: u.logon, name: u.full, logon: u.logon, kind: 'user' as const, folder: pathOf(u.ou) })),
  ...ad.groups.map((g) => ({ id: g.name, name: g.name, kind: 'group' as const, folder: pathOf(g.ou) })),
]

// ===================================================================== group properties
function GroupProps({ g, ad, domain, pathOf, show, onClose, onSave }: { g: AdGroup; ad: ReturnType<typeof adOf>; domain: string; pathOf: (c: string) => string; show: ReturnType<typeof useMsg>[1]; onClose: () => void; onSave: (f: (g: AdGroup) => AdGroup) => void }) {
  const [tab, setTab] = useState('Ogólne')
  const [desc, setDesc] = useState(g?.description ?? DESC[g?.name] ?? '')
  const [email, setEmail] = useState(g?.email ?? '')
  const [notes, setNotes] = useState(g?.notes ?? '')
  const [scope, setScope] = useState(g?.scope ?? 'global')
  const [type, setType] = useState(g?.type ?? 'security')
  const [members, setMembers] = useState<string[]>(g?.members ?? [])
  const [pick, setPick] = useState<string | null>(null)
  const [adding, setAdding] = useState(false)
  const [dirty, setDirty] = useState(false)
  if (!g) return null
  const touch = <T,>(f: (v: T) => void) => (v: T) => (f(v), setDirty(true))
  const builtin = g.ou === 'Builtin'
  const apply = () => {
    onSave((x) => ({ ...x, description: desc.trim() || undefined, email: email.trim() || undefined, notes: notes.trim() || undefined, scope: builtin ? x.scope : scope, type, members }))
    setDirty(false)
  }
  const memberOf = ad.groups.filter((x) => x.members.includes(g.name))
  const who = (m: string) => {
    const u = ad.users.find((x) => x.logon === m)
    if (u) return { name: u.full, folder: pathOf(u.ou), icon: <MiUser /> }
    const gg = ad.groups.find((x) => x.name === m)
    return { name: m, folder: gg ? pathOf(gg.ou) : domain, icon: <MiGroup /> }
  }
  return (
    <>
      <Dlg title={`Właściwości: ${g.name}`} width={430} onEsc={onClose} onEnter={() => (apply(), onClose())} buttons={<><DBtn def onClick={() => (apply(), onClose())}>OK</DBtn><DBtn onClick={onClose}>Anuluj</DBtn><DBtn disabled={!dirty} onClick={apply}>Zastosuj</DBtn></>}>
        <SheetTabs rows={[['Ogólne', 'Członkowie', 'Członek grupy', 'Zarządzany przez']]} cur={tab} onChange={setTab} />
        <div className="mm-page">
          {tab === 'Ogólne' && (
            <>
              <div className="mm-objhead">
                <MiGroup size={32} />
                <input className="w-input" readOnly value={g.name} aria-label="Nazwa grupy" />
              </div>
              <Hr />
              <Row label="Nazwa grupy (systemy starsze niż Windows 2000):">
                <input className="w-input" readOnly value={g.name.slice(0, 20)} />
              </Row>
              <Row label="Opis:" id="gp-desc">
                <input id="gp-desc" className="w-input" value={desc} onChange={(e) => touch(setDesc)(e.target.value)} />
              </Row>
              <Row label="Adres e-mail:" id="gp-mail">
                <input id="gp-mail" className="w-input" value={email} onChange={(e) => touch(setEmail)(e.target.value)} />
              </Row>
              <div className="mm-cols2">
                <Box title="Zakres grupy">
                  {(
                    [
                      ['local', 'Lokalny w domenie'],
                      ['global', 'Globalny'],
                      ['universal', 'Uniwersalny'],
                    ] as const
                  ).map(([k, l]) => (
                    <label key={k} className={`w-radio mm-chk ${builtin ? 'dis' : ''}`}>
                      <input type="radio" name="gps" disabled={builtin} checked={scope === k} onChange={() => touch(setScope)(k)} /> {l}
                    </label>
                  ))}
                </Box>
                <Box title="Typ grupy">
                  <label className="w-radio mm-chk">
                    <input type="radio" name="gpt" checked={type === 'security'} onChange={() => touch(setType)('security' as const)} /> Zabezpieczenia
                  </label>
                  <label className="w-radio mm-chk">
                    <input type="radio" name="gpt" checked={type === 'distribution'} onChange={() => touch(setType)('distribution' as const)} /> Dystrybucja
                  </label>
                </Box>
              </div>
              <label className="mm-lbl" htmlFor="gp-notes">
                Uwagi:
              </label>
              <textarea id="gp-notes" className="w-input mm-notes" value={notes} onChange={(e) => touch(setNotes)(e.target.value)} />
            </>
          )}
          {tab === 'Członkowie' && (
            <>
              <label className="mm-lbl">Członkowie:</label>
              <div className="mm-lb tall" role="listbox" aria-label="Członkowie">
                <div className="mm-lb-h">
                  <span>Nazwa</span>
                  <span>Folder usług domenowych w usłudze Active Directory</span>
                </div>
                {members.map((m) => {
                  const w = who(m)
                  return (
                    <div key={m} role="option" aria-selected={pick === m} className={pick === m ? 'on' : ''} onClick={() => setPick(m)}>
                      <span>
                        {w.icon} {w.name}
                      </span>
                      <span>{w.folder}</span>
                    </div>
                  )
                })}
              </div>
              <div className="mm-btnrow">
                <DBtn onClick={() => setAdding(true)}>Dodaj...</DBtn>
                <DBtn disabled={!pick} onClick={() => (setMembers(members.filter((m) => m !== pick)), setPick(null), setDirty(true))}>
                  Usuń
                </DBtn>
              </div>
            </>
          )}
          {tab === 'Członek grupy' && (
            <>
              <label className="mm-lbl">Członek grupy:</label>
              <div className="mm-lb tall" role="listbox">
                <div className="mm-lb-h">
                  <span>Nazwa</span>
                  <span>Folder usług domenowych w usłudze Active Directory</span>
                </div>
                {memberOf.map((x) => (
                  <div key={x.name}>
                    <span>
                      <MiGroup /> {x.name}
                    </span>
                    <span>{pathOf(x.ou)}</span>
                  </div>
                ))}
              </div>
              <div className="mm-btnrow">
                <DBtn disabled>Dodaj...</DBtn>
                <DBtn disabled>Usuń</DBtn>
              </div>
            </>
          )}
          {tab === 'Zarządzany przez' && (
            <>
              <Row label="Nazwa:">
                <input className="w-input" readOnly value="" />
              </Row>
              <div className="mm-btnrow">
                <DBtn>Zmień...</DBtn>
                <DBtn disabled>Właściwości</DBtn>
                <DBtn disabled>Wyczyść</DBtn>
              </div>
              <label className="w-check mm-chk dis">
                <input type="checkbox" disabled /> <span>Menedżer może aktualizować listę członkostwa</span>
              </label>
              <Row label="Biuro:">
                <input className="w-input" readOnly value="" />
              </Row>
              <Row label="Ulica:">
                <textarea className="w-input" readOnly value="" />
              </Row>
              <Row label="Miasto:">
                <input className="w-input" readOnly value="" />
              </Row>
            </>
          )}
        </div>
      </Dlg>
      {adding && (
        <AdPicker
          title="Wybieranie: Użytkownicy, Kontakty, Komputery, Konta usług lub Grupy"
          types="Użytkownicy, Konta usług, Grupy, lub Inne obiekty"
          domain={domain}
          cands={candsOf(ad, pathOf).filter((c) => c.id !== g.name)}
          show={show}
          onClose={() => setAdding(false)}
          onOk={(ids) => (setMembers([...members, ...ids.filter((i) => !members.includes(i))]), setDirty(true))}
        />
      )}
    </>
  )
}

// ===================================================================== user properties
const UTABS = [
  ['Telefonowanie', 'Środowisko', 'Sesje'],
  ['Zdalne sterowanie', 'Profil usług pulpitu zdalnego', 'Model COM+'],
  ['Ogólne', 'Adres', 'Konto', 'Profil', 'Telefony', 'Organizacja', 'Członek grupy'],
]
const DAYS_PL = ['niedziela', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota']
const ACCT_OPTS = ['Użytkownik musi zmienić hasło przy następnym logowaniu', 'Użytkownik nie może zmienić hasła', 'Hasło nigdy nie wygasa', 'Zachowaj hasło przy użyciu szyfrowania odwracalnego', 'Konto jest wyłączone', 'Logowanie interakcyjne wymaga karty inteligentnej', 'Konto jest poufne i nie może być delegowane', 'To konto obsługuje 128-bitowe szyfrowanie AES protokołu Kerberos.', 'To konto obsługuje 256-bitowe szyfrowanie AES protokołu Kerberos.', 'Nie wymagaj wstępnego uwierzytelniania protokołu Kerberos']

function LogonHoursDlg({ full, hours, onClose, onOk }: { full: string; hours: string; onClose: () => void; onOk: (h: string) => void }) {
  const [grid, setGrid] = useState(hours)
  const [mark, setMark] = useState<{ d0: number; h0: number; d1: number; h1: number } | null>(null)
  const inSel = (d: number, h: number) => !!mark && d >= Math.min(mark.d0, mark.d1) && d <= Math.max(mark.d0, mark.d1) && h >= Math.min(mark.h0, mark.h1) && h <= Math.max(mark.h0, mark.h1)
  const setSel = (on: boolean) => {
    if (!mark) return
    let g = grid
    for (let d = 0; d < 7; d++) for (let h = 0; h < 24; h++) if (inSel(d, h)) g = g.slice(0, d * 24 + h) + (on ? '1' : '0') + g.slice(d * 24 + h + 1)
    setGrid(g)
  }
  // Windows orders the days from Monday on Polish systems; the state keeps Sunday first
  const order = [1, 2, 3, 4, 5, 6, 0]
  const selAllowed = mark ? [...Array(7)].every((_, d) => [...Array(24)].every((__, h) => !inSel(d, h) || grid[d * 24 + h] === '1')) : true
  const desc = (() => {
    if (!mark) return ''
    const d0 = Math.min(mark.d0, mark.d1)
    const d1 = Math.max(mark.d0, mark.d1)
    const h0 = Math.min(mark.h0, mark.h1)
    const h1 = Math.max(mark.h0, mark.h1) + 1
    const days = d0 === d1 ? DAYS_PL[d0] : `${DAYS_PL[d0]} - ${DAYS_PL[d1]}`
    return `${days} od ${String(h0).padStart(2, '0')}:00 do ${String(h1 % 24).padStart(2, '0')}:00`
  })()
  return (
    <Dlg title={`Godziny logowania dla ${full}`} width={560} help={false} onEsc={onClose} onEnter={() => (onOk(grid), onClose())} buttons={null} className="mm-lh">
      <div className="mm-lh-wrap">
        <div>
          <table className="lh-grid mm-lhg" aria-label="Godziny logowania">
            <thead>
              <tr>
                <th>
                  <button className="mm-lh-all" onClick={() => setMark({ d0: 0, h0: 0, d1: 6, h1: 23 })}>
                    Wszystkie
                  </button>
                </th>
                {Array.from({ length: 24 }, (_, h) => (
                  <th key={h} className="mm-lh-h" onClick={() => setMark({ d0: 0, h0: h, d1: 6, h1: h })}>
                    {h % 2 === 0 ? h : ''}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {order.map((di) => (
                <tr key={di}>
                  <td>
                    <button className="mm-lh-day" onClick={() => setMark({ d0: di, h0: 0, d1: di, h1: 23 })}>
                      {DAYS_PL[di]}
                    </button>
                  </td>
                  {Array.from({ length: 24 }, (_, h) => (
                    <td
                      key={h}
                      className={`${grid[di * 24 + h] === '1' ? 'on' : ''} ${inSel(di, h) ? 'mk' : ''}`}
                      onPointerDown={() => setMark({ d0: di, h0: h, d1: di, h1: h })}
                      onPointerEnter={(e) => e.buttons === 1 && mark && setMark({ ...mark, d1: di, h1: h })}
                    />
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mm-lh-desc">{desc}</p>
        </div>
        <div className="mm-lh-side">
          <DBtn def onClick={() => (onOk(grid), onClose())}>
            OK
          </DBtn>
          <DBtn onClick={onClose}>Anuluj</DBtn>
          <div className="mm-gap" />
          <label className="w-radio mm-chk">
            <input type="radio" name="lh" checked={selAllowed} onChange={() => setSel(true)} />
            <i className="mm-lh-sw on" /> Zezwolenie na logowanie
          </label>
          <label className="w-radio mm-chk">
            <input type="radio" name="lh" checked={!selAllowed} onChange={() => setSel(false)} />
            <i className="mm-lh-sw" /> Odmowa logowania
          </label>
        </div>
      </div>
    </Dlg>
  )
}

function LogonToDlg({ list, onClose, onOk }: { list: string[] | undefined; onClose: () => void; onOk: (l: string[] | undefined) => void }) {
  const [all, setAll] = useState(!list)
  const [items, setItems] = useState<string[]>(list ?? [])
  const [name, setName] = useState('')
  const [pick, setPick] = useState<string | null>(null)
  const [err, setErr] = useState('')
  const add = () => {
    const n = name.trim()
    if (!n) return
    if (!/^[a-z0-9][a-z0-9-]{0,14}$/i.test(n)) return setErr('Nazwa komputera jest nieprawidłowa.')
    if (items.some((x) => x.toLowerCase() === n.toLowerCase())) return setErr('Ten komputer znajduje się już na liście.')
    setItems([...items, n])
    setName('')
    setErr('')
  }
  return (
    <Dlg title="Stacje robocze logowania" width={440} onEsc={onClose} buttons={<><DBtn def onClick={() => (onOk(all ? undefined : items), onClose())}>OK</DBtn><DBtn onClick={onClose}>Anuluj</DBtn></>}>
      <p>Ta funkcja wymaga protokołu NetBIOS przez TCP/IP. Aby ograniczyć możliwość logowania się użytkownika, wpisz nazwy NetBIOS lub DNS komputerów.</p>
      <p>Ten użytkownik może logować się do:</p>
      <label className="w-radio mm-chk">
        <input type="radio" name="lt" checked={all} onChange={() => setAll(true)} /> Wszystkie komputery
      </label>
      <label className="w-radio mm-chk">
        <input type="radio" name="lt" checked={!all} onChange={() => setAll(false)} /> Następujące komputery
      </label>
      <label className="mm-lbl" htmlFor="lt-name">
        Nazwa komputera:
      </label>
      <div className="mm-2f wide">
        <input id="lt-name" className="w-input" disabled={all} value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.stopPropagation(), add())} />
        <DBtn disabled={all || !name.trim()} onClick={add}>
          Dodaj
        </DBtn>
      </div>
      <div className="mm-2f wide top">
        <div className="mm-lb" style={{ height: 96 }} role="listbox">
          {items.map((i) => (
            <div key={i} role="option" aria-selected={pick === i} className={pick === i ? 'on' : ''} onClick={() => setPick(i)}>
              <span>{i}</span>
            </div>
          ))}
        </div>
        <div className="mm-btncol">
          <DBtn disabled>Edytuj</DBtn>
          <DBtn disabled={all || !pick} onClick={() => (setItems(items.filter((x) => x !== pick)), setPick(null))}>
            Usuń
          </DBtn>
        </div>
      </div>
      {err && <p className="sv-err">{err}</p>}
    </Dlg>
  )
}

function UserProps({ u, domain, netbios, ad, pathOf, show, onClose, onSave, onGroups }: { u: AdUser; domain: string; netbios: string; ad: ReturnType<typeof adOf>; pathOf: (c: string) => string; show: ReturnType<typeof useMsg>[1]; onClose: () => void; onSave: (f: (x: AdUser) => AdUser) => void; onGroups: (names: string[]) => void }) {
  const [tab, setTab] = useState('Ogólne')
  const [first, setFirst] = useState(u?.first ?? '')
  const [ini, setIni] = useState(u?.initials ?? '')
  const [last, setLast] = useState(u?.last ?? '')
  const [full, setFull] = useState(u?.full ?? '')
  const [desc, setDesc] = useState(u?.description ?? DESC[u?.logon] ?? '')
  const [office, setOffice] = useState(u?.office ?? '')
  const [phone, setPhone] = useState(u?.phone ?? '')
  const [email, setEmail] = useState(u?.email ?? '')
  const [web, setWeb] = useState(u?.web ?? '')
  const [attrs, setAttrs] = useState<Record<string, string>>(u?.attrs ?? {})
  const [expires, setExpires] = useState(u?.accountExpires ?? '')
  const [hoursVal, setHoursVal] = useState<string | undefined>(u?.logonHours)
  const [logonToVal, setLogonToVal] = useState<string[] | undefined>(u?.logonTo)
  const [must, setMust] = useState(!!u?.mustChange)
  const [cannot, setCannot] = useState(!!u?.cannotChange)
  const [neverExp, setNeverExp] = useState(!!u?.neverExpires)
  const [unlock, setUnlock] = useState(false)
  const [profile, setProfile] = useState(u?.profilePath ?? '')
  const [script, setScript] = useState(u?.scriptPath ?? '')
  const [homeMode, setHomeMode] = useState<'local' | 'connect'>(u?.homeDrive ? 'connect' : 'local')
  const [homeLocal, setHomeLocal] = useState(u?.homeDrive ? '' : (u?.homeDirectory ?? ''))
  const [homeLetter, setHomeLetter] = useState(u?.homeDrive ?? 'Z:')
  const [homeUnc, setHomeUnc] = useState(u?.homeDrive ? (u?.homeDirectory ?? '') : '')
  const [disabled2, setDisabled2] = useState(!!u?.disabled)
  const [groups, setGroups] = useState<string[]>(() => ad.groups.filter((g) => g.members.includes(u?.logon)).map((g) => g.name))
  const [gpick, setGpick] = useState<string | null>(null)
  const [sub, setSub] = useState<'hours' | 'to' | 'pick' | null>(null)
  const [dirty, setDirty] = useState(false)
  if (!u) return null
  const isLocked = u.lockedAt !== undefined
  const d = <T,>(f: (v: T) => void) => (v: T) => (f(v), setDirty(true))
  const at = (k: string) => attrs[k] ?? ''
  const setAt = (k: string) => (v: string) => (setAttrs({ ...attrs, [k]: v }), setDirty(true))
  const apply = () => {
    // the console shows the paths with %username% already replaced
    setProfile(expandUser(profile.trim(), u.logon))
    setHomeUnc(expandUser(homeUnc.trim(), u.logon))
    const cleanAttrs = Object.fromEntries(Object.entries(attrs).filter(([, v]) => v.trim()))
    onSave((x) => ({
      ...x,
      first: first.trim(),
      initials: ini.trim() || undefined,
      last: last.trim(),
      full: full.trim() || x.full,
      description: desc.trim() && desc.trim() !== DESC[x.logon] ? desc.trim() : undefined,
      office: office.trim() || undefined,
      phone: phone.trim() || undefined,
      email: email.trim() || undefined,
      web: web.trim() || undefined,
      attrs: Object.keys(cleanAttrs).length ? cleanAttrs : undefined,
      accountExpires: expires.trim() || undefined,
      logonHours: hoursVal,
      logonTo: logonToVal,
      mustChange: must || undefined,
      cannotChange: cannot || undefined,
      neverExpires: neverExp || undefined,
      // %username% is replaced with the logon name as soon as the dialog is applied, like in the real console
      profilePath: expandUser(profile.trim(), x.logon) || undefined,
      scriptPath: script.trim() || undefined,
      homeDirectory: (homeMode === 'connect' ? expandUser(homeUnc.trim(), x.logon) : homeLocal.trim()) || undefined,
      homeDrive: homeMode === 'connect' && homeUnc.trim() ? homeLetter : undefined,
      ...(unlock ? { badPw: undefined, lockedAt: undefined } : {}),
      disabled: disabled2 || undefined,
    }))
    const cur = ad.groups.filter((g) => g.members.includes(u.logon)).map((g) => g.name)
    if (cur.length !== groups.length || cur.some((g) => !groups.includes(g))) onGroups(groups)
    setDirty(false)
  }
  const inp = (id: string, val: string, set: (v: string) => void) => <input id={id} className="w-input" value={val} onChange={(e) => d(set)(e.target.value)} />
  const opt = (o: string): [boolean, ((v: boolean) => void) | null] =>
    o === ACCT_OPTS[0] ? [must, d(setMust)] : o === ACCT_OPTS[1] ? [cannot, d(setCannot)] : o === ACCT_OPTS[2] ? [neverExp, d(setNeverExp)] : o === ACCT_OPTS[4] ? [disabled2, d(setDisabled2)] : [false, null]
  const hoursStr = hoursVal ?? '1'.repeat(168)
  const ok = () => {
    if (must && neverExp) return void show('Active Directory Domain Services', 'Zaznaczono opcję „Hasło nigdy nie wygasa”. Użytkownik nie będzie musiał zmienić hasła przy następnym logowaniu.', 'warn').then(() => setMust(false))
    apply()
    onClose()
  }
  return (
    <>
      <Dlg title={`Właściwości: ${u.full}`} width={440} onEsc={onClose} onEnter={ok} buttons={<><DBtn def onClick={ok}>OK</DBtn><DBtn onClick={onClose}>Anuluj</DBtn><DBtn disabled={!dirty} onClick={apply}>Zastosuj</DBtn><DBtn onClick={() => {}}>Pomoc</DBtn></>}>
        <SheetTabs rows={UTABS} cur={tab} onChange={setTab} />
        <div className="mm-page">
          {tab === 'Ogólne' && (
            <>
              <div className="mm-objhead">
                <MiUser size={32} />
                <span>{u.full}</span>
              </div>
              <Hr />
              <div className="mm-nu-r3 g">
                <label htmlFor="up-first">Imię:</label>
                {inp('up-first', first, setFirst)}
                <label htmlFor="up-ini">Inicjały:</label>
                {inp('up-ini', ini, setIni)}
              </div>
              <Row label="Nazwisko:" id="up-last">
                {inp('up-last', last, setLast)}
              </Row>
              <Row label="Nazwa wyświetlana:" id="up-full">
                {inp('up-full', full, setFull)}
              </Row>
              <div className="mm-gap" />
              <Row label="Opis:" id="up-desc">
                {inp('up-desc', desc, setDesc)}
              </Row>
              <Row label="Biuro:" id="up-office">
                {inp('up-office', office, setOffice)}
              </Row>
              <div className="mm-gap" />
              <Row label="Numer telefonu:" id="up-phone">
                <div className="mm-2f">
                  {inp('up-phone', phone, setPhone)}
                  <DBtn>Inne...</DBtn>
                </div>
              </Row>
              <Row label="Adres e-mail:" id="up-email">
                {inp('up-email', email, setEmail)}
              </Row>
              <Row label="Strona sieci Web:" id="up-web">
                <div className="mm-2f">
                  {inp('up-web', web, setWeb)}
                  <DBtn>Inne...</DBtn>
                </div>
              </Row>
            </>
          )}
          {tab === 'Adres' && (
            <>
              <Row label="Ulica:" id="up-street">
                <textarea id="up-street" className="w-input mm-notes" value={at('street')} onChange={(e) => setAt('street')(e.target.value)} />
              </Row>
              <Row label="Skrytka pocztowa:" id="up-pob">
                <input id="up-pob" className="w-input" value={at('pob')} onChange={(e) => setAt('pob')(e.target.value)} />
              </Row>
              <Row label="Miasto:" id="up-city">
                <input id="up-city" className="w-input" value={at('city')} onChange={(e) => setAt('city')(e.target.value)} />
              </Row>
              <Row label="Województwo:" id="up-state">
                <input id="up-state" className="w-input" value={at('state')} onChange={(e) => setAt('state')(e.target.value)} />
              </Row>
              <Row label="Kod pocztowy:" id="up-zip">
                <input id="up-zip" className="w-input" value={at('zip')} onChange={(e) => setAt('zip')(e.target.value)} />
              </Row>
              <Row label="Kraj/region:" id="up-c">
                <select id="up-c" className="w-input" value={at('country')} onChange={(e) => setAt('country')(e.target.value)}>
                  <option value="" />
                  <option>Polska</option>
                  <option>Niemcy</option>
                  <option>Czechy</option>
                  <option>Słowacja</option>
                  <option>Ukraina</option>
                </select>
              </Row>
            </>
          )}
          {tab === 'Konto' && (
            <>
              <label className="mm-lbl">Nazwa logowania użytkownika:</label>
              <div className="mm-2f">
                <input className="w-input" readOnly value={u.logon} aria-label="Nazwa logowania użytkownika" />
                <select className="w-input" aria-label="Sufiks UPN" value={`@${domain}`} onChange={() => {}}>
                  <option>@{domain}</option>
                </select>
              </div>
              <label className="mm-lbl">Nazwa logowania użytkownika (systemy starsze niż Windows 2000):</label>
              <div className="mm-2f">
                <input className="w-input" readOnly value={`${netbios}\\`} aria-label="Domena NetBIOS" tabIndex={-1} />
                <input className="w-input" readOnly value={u.logon} aria-label="Nazwa starsza" />
              </div>
              <div className="mm-btnrow">
                <DBtn onClick={() => setSub('hours')}>Godziny logowania...</DBtn>
                <DBtn onClick={() => setSub('to')}>Zaloguj do...</DBtn>
              </div>
              <label className={`w-check mm-chk ${isLocked ? '' : 'dis'}`}>
                <input type="checkbox" disabled={!isLocked} checked={unlock} onChange={(e) => d(setUnlock)(e.target.checked)} />
                <span>{isLocked ? 'Odblokuj konto. To konto jest obecnie zablokowane na tym kontrolerze domeny usługi Active Directory.' : 'Odblokuj konto'}</span>
              </label>
              <label className="mm-lbl">Opcje konta:</label>
              <div className="mm-lb opts" role="group" aria-label="Opcje konta">
                {ACCT_OPTS.map((o) => {
                  const [on, set] = opt(o)
                  return (
                    <label key={o} className="w-check mm-chk">
                      <input type="checkbox" checked={on} onChange={(e) => set?.(e.target.checked)} readOnly={!set} />
                      <span>{o}</span>
                    </label>
                  )
                })}
              </div>
              <Box title="Wygasanie konta">
                <label className="w-radio mm-chk">
                  <input type="radio" name="ex" checked={!expires} onChange={() => d(setExpires)('')} /> Nigdy
                </label>
                <div className="mm-2f">
                  <label className="w-radio mm-chk">
                    <input type="radio" name="ex" checked={!!expires} onChange={() => d(setExpires)(expires || new Date(Date.now() + 30 * 864e5).toLocaleDateString('pl-PL'))} /> Z końcem:
                  </label>
                  <input className="w-input" aria-label="Data wygaśnięcia" disabled={!expires} value={expires} placeholder="15.06.2027" onChange={(e) => d(setExpires)(e.target.value)} />
                </div>
              </Box>
            </>
          )}
          {tab === 'Profil' && (
            <>
              <Box title="Profil użytkownika">
                <Row label="Ścieżka profilu:" id="up-profile">
                  <input id="up-profile" className="w-input" value={profile} onChange={(e) => d(setProfile)(e.target.value)} autoCapitalize="off" spellCheck={false} />
                </Row>
                <Row label="Skrypt logowania:" id="up-script">
                  <input id="up-script" className="w-input" value={script} onChange={(e) => d(setScript)(e.target.value)} autoCapitalize="off" spellCheck={false} />
                </Row>
              </Box>
              <Box title="Folder macierzysty">
                <div className="mm-2f">
                  <label className="w-radio mm-chk">
                    <input type="radio" name="home" checked={homeMode === 'local'} onChange={() => d(setHomeMode)('local' as const)} /> Ścieżka lokalna:
                  </label>
                  <input id="up-homelocal" className="w-input" aria-label="Ścieżka lokalna" disabled={homeMode !== 'local'} value={homeLocal} onChange={(e) => d(setHomeLocal)(e.target.value)} autoCapitalize="off" spellCheck={false} />
                </div>
                <div className="mm-home2">
                  <label className="w-radio mm-chk">
                    <input type="radio" name="home" checked={homeMode === 'connect'} onChange={() => d(setHomeMode)('connect' as const)} /> Połącz:
                  </label>
                  <select id="up-homedrive" className="w-input" aria-label="Litera dysku" disabled={homeMode !== 'connect'} value={homeLetter} onChange={(e) => d(setHomeLetter)(e.target.value)}>
                    {'DEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((l) => (
                      <option key={l}>{l}:</option>
                    ))}
                  </select>
                  <span>Do:</span>
                  <input id="up-homeunc" className="w-input" aria-label="Do" disabled={homeMode !== 'connect'} value={homeUnc} onChange={(e) => d(setHomeUnc)(e.target.value)} autoCapitalize="off" spellCheck={false} />
                </div>
              </Box>
            </>
          )}
          {tab === 'Telefony' && (
            <>
              <Box title="Numery telefonów">
                {(
                  [
                    ['homePhone', 'Domowy:'],
                    ['pager', 'Pager:'],
                    ['mobile', 'Komórkowy:'],
                    ['fax', 'Faks:'],
                    ['ipPhone', 'Telefon IP:'],
                  ] as const
                ).map(([k, l]) => (
                  <Row key={k} label={l} id={`up-${k}`}>
                    <div className="mm-2f">
                      <input id={`up-${k}`} className="w-input" value={at(k)} onChange={(e) => setAt(k)(e.target.value)} />
                      <DBtn>Inne...</DBtn>
                    </div>
                  </Row>
                ))}
              </Box>
              <label className="mm-lbl" htmlFor="up-info">
                Uwagi:
              </label>
              <textarea id="up-info" className="w-input mm-notes" value={at('info')} onChange={(e) => setAt('info')(e.target.value)} />
            </>
          )}
          {tab === 'Organizacja' && (
            <>
              <Row label="Stanowisko:" id="up-title">
                <input id="up-title" className="w-input" value={at('title')} onChange={(e) => setAt('title')(e.target.value)} />
              </Row>
              <Row label="Dział:" id="up-dept">
                <input id="up-dept" className="w-input" value={at('department')} onChange={(e) => setAt('department')(e.target.value)} />
              </Row>
              <Row label="Firma:" id="up-comp">
                <input id="up-comp" className="w-input" value={at('company')} onChange={(e) => setAt('company')(e.target.value)} />
              </Row>
              <Box title="Menedżer">
                <Row label="Nazwa:">
                  <input className="w-input" readOnly value={at('manager')} />
                </Row>
                <div className="mm-btnrow">
                  <DBtn>Zmień...</DBtn>
                  <DBtn disabled>Właściwości</DBtn>
                  <DBtn disabled={!at('manager')} onClick={() => setAt('manager')('')}>
                    Wyczyść
                  </DBtn>
                </div>
              </Box>
              <label className="mm-lbl">Podwładni:</label>
              <div className="mm-lb" style={{ height: 70 }} />
            </>
          )}
          {tab === 'Członek grupy' && (
            <>
              <label className="mm-lbl">Członek grupy:</label>
              <div className="mm-lb tall" role="listbox" aria-label="Członek grupy">
                <div className="mm-lb-h">
                  <span>Nazwa</span>
                  <span>Folder usług domenowych w usłudze Active Directory</span>
                </div>
                {groups.map((g) => {
                  const gg = ad.groups.find((x) => x.name === g)
                  return (
                    <div key={g} role="option" aria-selected={gpick === g} className={gpick === g ? 'on' : ''} onClick={() => setGpick(g)}>
                      <span>
                        <MiGroup /> {g}
                      </span>
                      <span>{gg ? pathOf(gg.ou) : domain}</span>
                    </div>
                  )
                })}
              </div>
              <div className="mm-btnrow">
                <DBtn onClick={() => setSub('pick')}>Dodaj...</DBtn>
                <DBtn disabled={!gpick || gpick === 'Użytkownicy domeny'} onClick={() => (setGroups(groups.filter((x) => x !== gpick)), setGpick(null), setDirty(true))}>
                  Usuń
                </DBtn>
              </div>
              <Hr />
              <div className="mm-2f">
                <span>Grupa podstawowa: Użytkownicy domeny</span>
                <DBtn disabled>Ustaw grupę podstawową</DBtn>
              </div>
              <p className="mm-note">Nie ma potrzeby zmieniać grupy podstawowej, chyba że używasz klientów komputerów Macintosh lub aplikacji zgodnych ze standardem POSIX.</p>
            </>
          )}
          {tab === 'Telefonowanie' && (
            <>
              <Box title="Uprawnienie dostępu do sieci">
                {['Zezwalaj na dostęp', 'Odmowa dostępu', 'Kontroluj dostęp poprzez zasady sieciowe serwera NPS'].map((t, i) => (
                  <label key={t} className="w-radio mm-chk">
                    <input type="radio" name="dial" defaultChecked={i === 2} /> {t}
                  </label>
                ))}
              </Box>
              <label className="w-check mm-chk dis">
                <input type="checkbox" disabled /> <span>Weryfikuj identyfikator dzwoniącego:</span>
              </label>
              <Box title="Opcje oddzwaniania">
                {['Bez oddzwaniania', 'Ustawiane przez dzwoniącego (tylko usługa routingu i dostępu zdalnego)', 'Zawsze oddzwaniaj na numer:'].map((t, i) => (
                  <label key={t} className="w-radio mm-chk">
                    <input type="radio" name="cb" defaultChecked={i === 0} /> {t}
                  </label>
                ))}
              </Box>
              <label className="w-check mm-chk">
                <input type="checkbox" /> <span>Przypisz statyczne adresy IP</span>
              </label>
              <label className="w-check mm-chk">
                <input type="checkbox" /> <span>Zastosuj trasy statyczne</span>
              </label>
            </>
          )}
          {(tab === 'Środowisko' || tab === 'Sesje' || tab === 'Zdalne sterowanie' || tab === 'Profil usług pulpitu zdalnego' || tab === 'Model COM+') && (
            <OtherTab tab={tab} />
          )}
        </div>
      </Dlg>
      {sub === 'hours' && <LogonHoursDlg full={u.full} hours={hoursStr} onClose={() => setSub(null)} onOk={(h) => (setHoursVal(h.includes('0') ? h : undefined), setDirty(true))} />}
      {sub === 'to' && <LogonToDlg list={logonToVal} onClose={() => setSub(null)} onOk={(l) => (setLogonToVal(l), setDirty(true))} />}
      {sub === 'pick' && (
        <AdPicker
          title="Wybieranie: Grupy"
          types="Grupy lub Wbudowane podmioty zabezpieczeń"
          domain={domain}
          cands={ad.groups.map((g) => ({ id: g.name, name: g.name, kind: 'group' as const, folder: pathOf(g.ou) }))}
          show={show}
          onClose={() => setSub(null)}
          onOk={(ids) => (setGroups([...groups, ...ids.filter((i) => !groups.includes(i))]), setDirty(true))}
        />
      )}
    </>
  )
}

/** the Remote Desktop / COM+ tabs: real layout, not used by the exam tasks */
function OtherTab({ tab }: { tab: string }) {
  if (tab === 'Środowisko')
    return (
      <>
        <p>Użyj tej karty do skonfigurowania środowiska uruchamiania usług pulpitu zdalnego. Te ustawienia zastępują ustawienia klienta.</p>
        <Box title="Program startowy">
          <label className="w-check mm-chk">
            <input type="checkbox" /> <span>Uruchamiaj następujący program przy logowaniu</span>
          </label>
          <Row label="Nazwa pliku programu:">
            <input className="w-input" disabled />
          </Row>
          <Row label="Uruchom w:">
            <input className="w-input" disabled />
          </Row>
        </Box>
        <Box title="Urządzenia klienckie">
          <label className="w-check mm-chk">
            <input type="checkbox" defaultChecked /> <span>Połącz dyski klienta przy logowaniu</span>
          </label>
          <label className="w-check mm-chk">
            <input type="checkbox" defaultChecked /> <span>Połącz drukarki klienta przy logowaniu</span>
          </label>
          <label className="w-check mm-chk">
            <input type="checkbox" defaultChecked /> <span>Domyślnie główna drukarka klienta</span>
          </label>
        </Box>
      </>
    )
  if (tab === 'Sesje')
    return (
      <>
        <p>Użyj tej karty, aby ustawić limity czasu i ustawienia ponownego łączenia usług pulpitu zdalnego.</p>
        {['Zakończ odłączoną sesję:', 'Limit aktywnej sesji:', 'Limit sesji bezczynnej:'].map((l) => (
          <Row key={l} label={l}>
            <select className="w-input" defaultValue="Nigdy">
              <option>Nigdy</option>
              <option>1 minuta</option>
              <option>1 godzina</option>
              <option>1 dzień</option>
            </select>
          </Row>
        ))}
        <Box title="Po osiągnięciu limitu sesji lub przerwaniu połączenia:">
          <label className="w-radio mm-chk">
            <input type="radio" name="ses" defaultChecked /> Odłącz od sesji
          </label>
          <label className="w-radio mm-chk">
            <input type="radio" name="ses" /> Zakończ sesję
          </label>
        </Box>
        <Box title="Zezwalaj na ponowne połączenie:">
          <label className="w-radio mm-chk">
            <input type="radio" name="rc" defaultChecked /> Z dowolnego klienta
          </label>
          <label className="w-radio mm-chk dis">
            <input type="radio" name="rc" disabled /> Tylko z klienta inicjującego
          </label>
        </Box>
      </>
    )
  if (tab === 'Zdalne sterowanie')
    return (
      <>
        <p>Użyj tej karty, aby skonfigurować ustawienia zdalnego sterowania usług pulpitu zdalnego.</p>
        <label className="w-check mm-chk">
          <input type="checkbox" defaultChecked /> <span>Włącz zdalne sterowanie</span>
        </label>
        <label className="w-check mm-chk">
          <input type="checkbox" defaultChecked /> <span>Wymagaj zgody użytkownika</span>
        </label>
        <Box title="Poziom kontroli">
          <label className="w-radio mm-chk">
            <input type="radio" name="rcl" /> Wyświetlaj sesję użytkownika
          </label>
          <label className="w-radio mm-chk">
            <input type="radio" name="rcl" defaultChecked /> Interakcja z sesją
          </label>
        </Box>
      </>
    )
  if (tab === 'Profil usług pulpitu zdalnego')
    return (
      <>
        <p>Użyj tej karty, aby skonfigurować profil użytkownika usług pulpitu zdalnego. Ustawienia z tego profilu mają zastosowanie do usług pulpitu zdalnego.</p>
        <Box title="Profil usług pulpitu zdalnego">
          <Row label="Ścieżka profilu:">
            <input className="w-input" />
          </Row>
        </Box>
        <Box title="Folder macierzysty usług pulpitu zdalnego">
          <label className="w-radio mm-chk">
            <input type="radio" name="tsh" defaultChecked /> Ścieżka lokalna:
          </label>
          <label className="w-radio mm-chk">
            <input type="radio" name="tsh" /> Połącz:
          </label>
        </Box>
        <label className="w-check mm-chk">
          <input type="checkbox" defaultChecked /> <span>Odmawiaj temu użytkownikowi uprawnień do logowania się na serwerze hosta sesji usług pulpitu zdalnego</span>
        </label>
      </>
    )
  return (
    <>
      <p>Partycja COM+ dla tego użytkownika:</p>
      <Row label="Zestaw partycji:">
        <select className="w-input" disabled>
          <option>&lt;brak&gt;</option>
        </select>
      </Row>
    </>
  )
}

/** Resetuj hasło (ADUC): the domain's password policy applies; the lockout can be cleared here as well */
function ResetPassword({ u, policy, locked, show, onClose, onOk }: { u: AdUser; policy: PwPolicy; locked: boolean; show: ReturnType<typeof useMsg>[1]; onClose: () => void; onOk: (pw: string, must: boolean, unlock: boolean) => void }) {
  const [p1, setP1] = useState('')
  const [p2, setP2] = useState('')
  const [must, setMust] = useState(true)
  const [unlock, setUnlock] = useState(false)
  const T = 'Active Directory Domain Services'
  const ok = async () => {
    if (p1 !== p2) return void show(T, 'Wpisane hasła nie są zgodne. Wpisz hasło ponownie.', 'error')
    if (pwViolation(policy, p1, u.logon, u.full)) return void show(T, `Nie można zmienić hasła użytkownika ${u.full} z powodu następującego błędu:\n\n${PW_POLICY_MSG}`, 'error')
    onOk(p1, must, unlock)
    await show(T, `Hasło użytkownika ${u.full} zostało zmienione.`, 'info')
    onClose()
  }
  return (
    <Dlg title="Resetowanie hasła" width={400} onEsc={onClose} onEnter={() => void ok()} buttons={<><DBtn def onClick={() => void ok()}>OK</DBtn><DBtn onClick={onClose}>Anuluj</DBtn></>}>
      <Row label="Nowe hasło:" id="rp-p1">
        <input id="rp-p1" className="w-input" type="password" autoFocus value={p1} onChange={(e) => setP1(e.target.value)} />
      </Row>
      <Row label="Potwierdź hasło:" id="rp-p2">
        <input id="rp-p2" className="w-input" type="password" value={p2} onChange={(e) => setP2(e.target.value)} />
      </Row>
      <label className="w-check mm-chk">
        <input type="checkbox" checked={must} onChange={(e) => setMust(e.target.checked)} />
        <span>Użytkownik musi zmienić hasło przy następnym logowaniu</span>
      </label>
      <p className="mm-note">Aby zmiany zostały zastosowane, użytkownik musi się wylogować, a następnie zalogować ponownie.</p>
      <p>Stan blokady konta na tym kontrolerze domeny: {locked ? 'Zablokowane' : 'Odblokowane'}</p>
      <label className={`w-check mm-chk ${locked ? '' : 'dis'}`}>
        <input type="checkbox" disabled={!locked} checked={unlock} onChange={(e) => setUnlock(e.target.checked)} />
        <span>Odblokuj konto użytkownika</span>
      </label>
    </Dlg>
  )
}
