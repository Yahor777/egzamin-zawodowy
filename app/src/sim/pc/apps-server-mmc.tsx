// Windows Server 2022 consoles: Użytkownicy i komputery usługi Active Directory, DHCP, pustą przystawkę MMC.
import { useState, type ReactNode } from 'react'
import { ipToInt, maskToPrefix, networkOf, pcAddress, prefixToMask, sameSubnet, type AdGroup, type AdUser, type DhcpScope } from '../net'
import { domainPasswordPolicy, leasesOf, pwViolation, type PwPolicy } from '../domain'
import { lockedNow, lockPolicyOf, PW_POLICY_MSG, unlocked } from './secpol'
import { createHomeFolder, expandUser } from './profiles'
import { Act, ListView, Mmc } from './apps-sys'
import { SvModal } from './apps-server'
import { IcCheck, IcFolder, IcGroup, IcMgmt, IcUser, IcUsers, IcWarn } from './icons'
import { adOf, BUILTIN_CONTAINERS, dhcpOf, fmtLease, initialAd, scopeError, scopeId, srv, withSrv } from './server'
import { IpInput, useMsg, usePc, type MenuItem, type WinProps } from './ui'

const srvIps = (st: { adapters: Parameters<typeof pcAddress>[0][] }) => st.adapters.map((a) => pcAddress(a)?.addr.ip).filter((x): x is string => !!x)

export type Node = { id: string; label: string; icon?: ReactNode; depth: number }

export const Btn = ({ children, onClick, disabled, primary }: { children: ReactNode; onClick?: () => void; disabled?: boolean; primary?: boolean }) => (
  <button className={`w-btn ${primary ? 'primary' : ''}`} onClick={onClick} disabled={disabled}>
    {children}
  </button>
)
export const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <label className="w-field row sv-f">
    {label}
    {children}
  </label>
)
export const Chk = ({ on, onChange, children }: { on: boolean; onChange: (v: boolean) => void; children: ReactNode }) => (
  <label className="w-check">
    <input type="checkbox" checked={on} onChange={(e) => onChange(e.target.checked)} />
    <span>{children}</span>
  </label>
)

// ---------------- Active Directory Users and Computers ----------------
type Dlg = { k: 'ou' } | { k: 'user' } | { k: 'group' } | { k: 'gprops'; name: string } | { k: 'uprops'; logon: string } | { k: 'addto'; logon: string } | { k: 'reset'; logon: string }

const grpType = (g: AdGroup) => `Grupa ${g.type === 'security' ? 'zabezpieczeń' : 'dystrybucyjna'} - ${{ local: 'Lokalna w domenie', global: 'Globalna', universal: 'Uniwersalna' }[g.scope]}`

export function Aduc(_p: WinProps) {
  const api = usePc()
  const st = api.state
  const v = srv(st)
  const domain = v.domain?.name ?? ''
  const ad = adOf(st)
  const [node, setNode] = useState('domain')
  const [sel, setSel] = useState<string | null>(null)
  const [dlg, setDlg] = useState<Dlg | null>(null)
  const [msg, show] = useMsg()
  const setAd = (f: (a: NonNullable<typeof v.ad>) => NonNullable<typeof v.ad>) => api.update((s) => withSrv(s, (x) => ({ ...x, ad: f(x.ad ?? initialAd(s.hostname)) })))

  if (!domain)
    return (
      <Mmc title="Użytkownicy i komputery usługi Active Directory" nodes={[{ id: 'root', label: 'Użytkownicy i komputery usługi Active Directory', icon: <IcUsers size={16} />, depth: 0 }]} cur="root" onNode={() => {}} actions={null}>
        <p className="mmc-empty">Nie można połączyć się z kontrolerem domeny: ten serwer nie jest jeszcze kontrolerem domeny. Podnieś poziom serwera w Menedżerze serwera (flaga powiadomień).</p>
      </Mmc>
    )

  const ouNodes = (parent: string, depth: number): Node[] => ad.ous.filter((o) => o.parent === parent).flatMap((o) => [{ id: `ou:${o.name}`, label: o.name, icon: <IcFolder size={14} />, depth }, ...ouNodes(o.name, depth + 1)])
  const nodes: Node[] = [
    { id: 'root', label: `Użytkownicy i komputery usługi Active Directory [${st.hostname}.${domain}]`, icon: <IcUsers size={16} />, depth: 0 },
    { id: 'saved', label: 'Zapisane zapytania', icon: <IcFolder size={14} />, depth: 1 },
    { id: 'domain', label: domain, icon: <IcMgmt size={14} />, depth: 1 },
    ...BUILTIN_CONTAINERS.map((c) => ({ id: c, label: c, icon: <IcFolder size={14} />, depth: 2 })),
    ...ouNodes('', 2),
  ]
  const cont = node === 'domain' ? '' : node.startsWith('ou:') ? node.slice(3) : node
  const inRoot = node === 'domain'
  const isCont = node !== 'root' && node !== 'saved'

  const delOu = async (name: string) => {
    if (ad.users.some((u) => u.ou === name) || ad.groups.some((g) => g.ou === name) || ad.ous.some((o) => o.parent === name)) return void show('Active Directory Domain Services', `Nie można usunąć jednostki organizacyjnej „${name}”, ponieważ zawiera obiekty podrzędne. Usuń najpierw jej zawartość.`, 'error')
    if ((await show('Active Directory Domain Services', `Czy na pewno chcesz usunąć jednostkę organizacyjną „${name}”?`, 'warn', ['Tak', 'Nie'])) === 'Tak') setAd((a) => ({ ...a, ous: a.ous.filter((o) => o.name !== name) }))
  }
  const delUser = async (u: AdUser) => {
    if (u.logon === 'Administrator' || u.logon === 'krbtgt') return void show('Active Directory Domain Services', 'Nie można usunąć wbudowanego konta.', 'error')
    if ((await show('Active Directory Domain Services', `Czy na pewno chcesz usunąć obiekt Użytkownik o nazwie „${u.full}”?`, 'warn', ['Tak', 'Nie'])) === 'Tak')
      setAd((a) => ({ ...a, users: a.users.filter((x) => x.logon !== u.logon), groups: a.groups.map((g) => ({ ...g, members: g.members.filter((m) => m !== u.logon) })) }))
  }
  const delGroup = async (g: AdGroup) => {
    if (g.ou === 'Builtin' || g.ou === 'Users' && /domeny|schematu|przedsiębiorstwa/.test(g.name)) return void show('Active Directory Domain Services', 'Nie można usunąć wbudowanej grupy.', 'error')
    if ((await show('Active Directory Domain Services', `Czy na pewno chcesz usunąć obiekt Grupa o nazwie „${g.name}”?`, 'warn', ['Tak', 'Nie'])) === 'Tak') setAd((a) => ({ ...a, groups: a.groups.filter((x) => x.name !== g.name).map((x) => ({ ...x, members: x.members.filter((m) => m !== g.name) })) }))
  }
  const toggleUser = (u: AdUser) => setAd((a) => ({ ...a, users: a.users.map((x) => (x.logon === u.logon ? { ...x, disabled: !x.disabled } : x)) }))
  const userMenu = (u: AdUser): MenuItem[] => [
    { label: 'Dodaj do grupy...', onClick: () => setDlg({ k: 'addto', logon: u.logon }) },
    { label: u.disabled ? 'Włącz konto' : 'Wyłącz konto', onClick: () => toggleUser(u) },
    { label: 'Resetuj hasło...', onClick: () => setDlg({ k: 'reset', logon: u.logon }) },
    { sep: true },
    { label: 'Usuń', onClick: () => void delUser(u) },
    { sep: true },
    { label: 'Właściwości', bold: true, onClick: () => setDlg({ k: 'uprops', logon: u.logon }) },
  ]
  const groupMenu = (g: AdGroup): MenuItem[] => [{ label: 'Usuń', onClick: () => void delGroup(g) }, { sep: true }, { label: 'Właściwości', bold: true, onClick: () => setDlg({ k: 'gprops', name: g.name }) }]
  const newMenu: MenuItem[] = [
    { label: 'Nowy ▸ Komputer', disabled: true },
    { label: 'Nowy ▸ Grupa', onClick: () => setDlg({ k: 'group' }) },
    { label: 'Nowy ▸ Jednostka organizacyjna', onClick: () => setDlg({ k: 'ou' }) },
    { label: 'Nowy ▸ Użytkownik', onClick: () => setDlg({ k: 'user' }) },
  ]
  const open = (key: string) => {
    const [t, ...rest] = [key.slice(0, 1), key.slice(2)]
    if (t === 'c') setNode(rest[0])
    else if (t === 'o') setNode(`ou:${rest[0]}`)
    else if (t === 'u') setDlg({ k: 'uprops', logon: rest[0] })
    else if (t === 'g') setDlg({ k: 'gprops', name: rest[0] })
  }
  const rows = (() => {
    if (!isCont) return []
    const r: { key: string; icon: ReactNode; cells: string[]; menu: MenuItem[]; off?: boolean }[] = []
    if (inRoot) {
      BUILTIN_CONTAINERS.forEach((c) => r.push({ key: `c:${c}`, icon: <IcFolder size={16} />, cells: [c, c === 'Builtin' ? 'builtinDomain' : c === 'Domain Controllers' ? 'Jednostka organizacyjna' : 'Kontener', c === 'Users' ? 'Default container for upgraded user accounts' : c === 'Computers' ? 'Default container for upgraded computer accounts' : c === 'Domain Controllers' ? 'Default container for domain controllers' : c === 'Managed Service Accounts' ? 'Default container for managed service accounts' : c === 'ForeignSecurityPrincipals' ? 'Default container for security principals' : ''], menu: [] }))
    }
    ad.ous.filter((o) => o.parent === cont).forEach((o) => r.push({ key: `o:${o.name}`, icon: <IcFolder size={16} />, cells: [o.name, 'Jednostka organizacyjna', ''], menu: [{ label: 'Usuń', onClick: () => delOu(o.name) }] }))
    ad.users.filter((u) => u.ou === cont && !inRoot).forEach((u) => r.push({ key: `u:${u.logon}`, icon: <IcUser size={16} />, cells: [u.full, 'Użytkownik', u.logon === 'Administrator' ? 'Wbudowane konto do administrowania komputerem/domeną' : ''], off: u.disabled, menu: userMenu(u) }))
    ad.groups.filter((g) => g.ou === cont && !inRoot).forEach((g) => r.push({ key: `g:${g.name}`, icon: <IcGroup size={16} />, cells: [g.name, grpType(g), ''], menu: groupMenu(g) }))
    if (cont === 'Computers') (ad.computers ?? []).filter((c) => c.ou === 'Computers').forEach((c) => r.push({ key: `k:${c.name}`, icon: <IcMgmt size={16} />, cells: [c.name, 'Komputer', ''], menu: [] }))
    if (cont === 'Domain Controllers') r.push({ key: 'k:dc', icon: <IcMgmt size={16} />, cells: [st.hostname, 'Komputer', 'DC, wykaz globalny'], menu: [] })
    return r
  })()

  const selU = sel?.startsWith('u:') ? ad.users.find((u) => u.logon === sel.slice(2)) : undefined
  const selG = sel?.startsWith('g:') ? ad.groups.find((g) => g.name === sel.slice(2)) : undefined
  const actions = (
    <>
      <div className="mmc-act-g">{node === 'domain' ? domain : cont || 'Kwerendy'}</div>
      {isCont && (
        <>
          <Act onClick={() => setDlg({ k: 'user' })}>Nowy użytkownik...</Act>
          <Act onClick={() => setDlg({ k: 'group' })}>Nowa grupa...</Act>
          <Act onClick={() => setDlg({ k: 'ou' })}>Nowa jednostka organizacyjna...</Act>
        </>
      )}
      {selU && (
        <>
          <div className="mmc-act-g sel">{selU.full}</div>
          <Act onClick={() => setDlg({ k: 'addto', logon: selU.logon })}>Dodaj do grupy...</Act>
          <Act onClick={() => toggleUser(selU)}>{selU.disabled ? 'Włącz konto' : 'Wyłącz konto'}</Act>
          <Act onClick={() => setDlg({ k: 'reset', logon: selU.logon })}>Resetuj hasło...</Act>
          <Act onClick={() => void delUser(selU)}>Usuń</Act>
          <Act onClick={() => setDlg({ k: 'uprops', logon: selU.logon })}>Właściwości</Act>
        </>
      )}
      {selG && (
        <>
          <div className="mmc-act-g sel">{selG.name}</div>
          <Act onClick={() => setDlg({ k: 'gprops', name: selG.name })}>Właściwości</Act>
          <Act onClick={() => void delGroup(selG)}>Usuń</Act>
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
      actions={actions}
    >
      {isCont ? (
        <ListView cols={['Nazwa', 'Typ', 'Opis']} rows={rows} sel={sel} onSel={setSel} onOpen={open} onBlankMenu={newMenu} />
      ) : (
        <p className="mmc-empty">Wybierz domenę w drzewie konsoli.</p>
      )}
      {dlg?.k === 'ou' && <NewOu parent={cont} existing={ad.ous.map((o) => o.name)} onClose={() => setDlg(null)} onOk={(name) => setAd((a) => ({ ...a, ous: [...a.ous, { name, parent: cont }] }))} where={node === 'domain' ? domain : cont} />}
      {dlg?.k === 'user' && <NewUser policy={domainPasswordPolicy(st)} domain={domain} netbios={v.domain?.netbios ?? ''} where={node === 'domain' ? domain : cont} users={ad.users} onClose={() => setDlg(null)} onOk={(u) => setAd((a) => ({ ...a, users: [...a.users, { ...u, ou: cont || 'Users' }], groups: a.groups.map((g) => (g.name === 'Użytkownicy domeny' ? { ...g, members: [...g.members, u.logon] } : g)) }))} show={show} />}
      {dlg?.k === 'group' && <NewGroup where={node === 'domain' ? domain : cont} existing={ad.groups.map((g) => g.name)} onClose={() => setDlg(null)} onOk={(g) => setAd((a) => ({ ...a, groups: [...a.groups, { ...g, ou: cont || 'Users', members: [] }] }))} />}
      {dlg?.k === 'gprops' && (
        <GroupProps
          g={ad.groups.find((g) => g.name === dlg.name)!}
          candidates={[...ad.users.map((u) => u.logon), ...ad.groups.map((g) => g.name)]}
          onClose={() => setDlg(null)}
          onMembers={(members) => setAd((a) => ({ ...a, groups: a.groups.map((g) => (g.name === dlg.name ? { ...g, members } : g)) }))}
        />
      )}
      {dlg?.k === 'uprops' && (
        <UserProps
          u={ad.users.find((u) => u.logon === dlg.logon)!}
          domain={domain}
          netbios={v.domain?.netbios ?? ''}
          groups={ad.groups.filter((g) => g.members.includes(dlg.logon)).map((g) => g.name)}
          onClose={() => setDlg(null)}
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
            if (err) void show('Active Directory Domain Services', err, 'warn')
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
        <AddTo
          who={dlg.logon}
          groups={ad.groups}
          onClose={() => setDlg(null)}
          onOk={(gname) => setAd((a) => ({ ...a, groups: a.groups.map((g) => (g.name === gname && !g.members.includes(dlg.logon) ? { ...g, members: [...g.members, dlg.logon] } : g)) }))}
        />
      )}
      {msg}
    </Mmc>
  )
}

function NewOu({ where, existing, onClose, onOk }: { parent: string; where: string; existing: string[]; onClose: () => void; onOk: (n: string) => void }) {
  const [name, setName] = useState('')
  const [prot, setProt] = useState(true)
  const [err, setErr] = useState('')
  const ok = () => {
    const n = name.trim()
    if (!n) return setErr('Wprowadź nazwę jednostki organizacyjnej.')
    if (existing.some((e) => e.toLowerCase() === n.toLowerCase())) return setErr('Obiekt o takiej nazwie już istnieje w tym kontenerze.')
    onOk(n)
    onClose()
  }
  return (
    <SvModal
      title="Nowy obiekt — Jednostka organizacyjna"
      buttons={
        <>
          <Btn primary onClick={ok}>
            OK
          </Btn>
          <Btn onClick={onClose}>Anuluj</Btn>
        </>
      }
    >
      <p>Utwórz w: {where}</p>
      <Field label="Nazwa:">
        <input id="ou-name" className="w-input" autoFocus value={name} onChange={(e) => setName(e.target.value)} />
      </Field>
      <Chk on={prot} onChange={setProt}>
        Chroń kontener przed przypadkowym usunięciem
      </Chk>
      {err && <p className="sv-err">{err}</p>}
    </SvModal>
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
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [must, setMust] = useState(true)
  const [cannot, setCannot] = useState(false)
  const [never, setNever] = useState(false)
  const [dis, setDis] = useState(false)
  const [err, setErr] = useState('')
  const fullName = fullTouched ? full : [first, ini && `${ini}.`, last].filter(Boolean).join(' ').trim()
  const T = 'Nowy obiekt - Użytkownik'
  const next = async () => {
    setErr('')
    if (step === 0) {
      if (!fullName) return setErr('Wprowadź imię i nazwisko lub pełną nazwę.')
      if (!logon.trim()) return setErr('Wprowadź nazwę logowania użytkownika.')
      if (users.some((u) => u.logon.toLowerCase() === logon.trim().toLowerCase())) return void show('Active Directory Domain Services', `Nazwa logowania „${logon.trim()}” jest już używana w tej domenie. Wybierz inną nazwę logowania.`, 'error')
      return setStep(1)
    }
    if (step === 1) {
      if (pw !== pw2) return void show(T, 'Hasła nie są zgodne. Wpisz ponownie hasło w obu polach.', 'error')
      if (must && cannot) return void show(T, 'Nie można jednocześnie zaznaczyć opcji „Użytkownik musi zmienić hasło przy następnym logowaniu” i „Użytkownik nie może zmienić hasła”.', 'error')
      if (must && never) return void show(T, 'Nie można jednocześnie zaznaczyć opcji „Użytkownik musi zmienić hasło przy następnym logowaniu” i „Hasło nigdy nie wygasa”.', 'error')
      return setStep(2)
    }
    const pe = pwViolation(policy, pw, logon.trim(), fullName) ? PW_POLICY_MSG : null
    if (pe) {
      setStep(1)
      return void show(T, `Nie można utworzyć następującego obiektu:\n\n${fullName}\n\nWindows nie może ustawić hasła dla użytkownika ${logon.trim()}, ponieważ:\n${pe}`, 'error')
    }
    onOk({ password: pw, logon: logon.trim(), first: first.trim(), last: last.trim(), full: fullName, ou: '', disabled: dis, mustChange: must, neverExpires: never, cannotChange: cannot })
    onClose()
  }
  return (
    <SvModal
      wide
      title={T}
      buttons={
        <>
          <Btn onClick={() => setStep(step - 1)} disabled={step === 0}>
            &lt; Wstecz
          </Btn>
          <Btn primary onClick={() => void next()}>
            {step === 2 ? 'Zakończ' : 'Dalej >'}
          </Btn>
          <Btn onClick={onClose}>Anuluj</Btn>
        </>
      }
    >
      <p>Utwórz w: {where}</p>
      {step === 0 && (
        <>
          <Field label="Imię:">
            <input id="nu-first" className="w-input" autoFocus value={first} onChange={(e) => setFirst(e.target.value)} />
          </Field>
          <Field label="Inicjały:">
            <input id="nu-ini" className="w-input" maxLength={6} value={ini} onChange={(e) => setIni(e.target.value)} />
          </Field>
          <Field label="Nazwisko:">
            <input id="nu-last" className="w-input" value={last} onChange={(e) => setLast(e.target.value)} />
          </Field>
          <Field label="Pełna nazwa:">
            <input id="nu-full" className="w-input" value={fullName} onChange={(e) => (setFull(e.target.value), setFullTouched(true))} />
          </Field>
          <Field label="Nazwa logowania użytkownika:">
            <span className="sv-logon">
              <input id="nu-logon" className="w-input" value={logon} onChange={(e) => setLogon(e.target.value)} autoCapitalize="off" spellCheck={false} />
              <span>@{domain}</span>
            </span>
          </Field>
          <Field label="Nazwa logowania użytkownika (systemy starsze niż Windows 2000):">
            <span className="sv-logon">
              <span>{netbios}\</span>
              <input className="w-input" value={logon} readOnly />
            </span>
          </Field>
        </>
      )}
      {step === 1 && (
        <>
          <Field label="Hasło:">
            <input id="nu-pw" className="w-input" type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} />
          </Field>
          <Field label="Potwierdź hasło:">
            <input id="nu-pw2" className="w-input" type="password" autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} />
          </Field>
          <Chk on={must} onChange={setMust}>
            Użytkownik musi zmienić hasło przy następnym logowaniu
          </Chk>
          <Chk on={cannot} onChange={setCannot}>
            Użytkownik nie może zmienić hasła
          </Chk>
          <Chk on={never} onChange={setNever}>
            Hasło nigdy nie wygasa
          </Chk>
          <Chk on={dis} onChange={setDis}>
            Konto jest wyłączone
          </Chk>
        </>
      )}
      {step === 2 && (
        <>
          <p>Po kliknięciu przycisku Zakończ zostanie utworzony następujący obiekt:</p>
          <p>Pełna nazwa: {fullName}</p>
          <p>Nazwa logowania użytkownika: {logon.trim()}@{domain}</p>
          {must && <p>Użytkownik musi zmienić hasło przy następnym logowaniu.</p>}
          {never && <p>Hasło nigdy nie wygasa.</p>}
          {dis && <p>Konto jest wyłączone.</p>}
        </>
      )}
      {err && <p className="sv-err">{err}</p>}
    </SvModal>
  )
}

function NewGroup({ where, existing, onClose, onOk }: { where: string; existing: string[]; onClose: () => void; onOk: (g: Omit<AdGroup, 'ou' | 'members'>) => void }) {
  const [name, setName] = useState('')
  const [scope, setScope] = useState<AdGroup['scope']>('global')
  const [type, setType] = useState<AdGroup['type']>('security')
  const [err, setErr] = useState('')
  return (
    <SvModal
      wide
      title="Nowy obiekt — Grupa"
      buttons={
        <>
          <Btn
            primary
            onClick={() => {
              const n = name.trim()
              if (!n) return setErr('Wprowadź nazwę grupy.')
              if (existing.some((e) => e.toLowerCase() === n.toLowerCase())) return setErr('Obiekt o takiej nazwie już istnieje.')
              onOk({ name: n, scope, type })
              onClose()
            }}
          >
            OK
          </Btn>
          <Btn onClick={onClose}>Anuluj</Btn>
        </>
      }
    >
      <p>Utwórz w: {where}</p>
      <Field label="Nazwa grupy:">
        <input id="ng-name" className="w-input" autoFocus value={name} onChange={(e) => setName(e.target.value)} />
      </Field>
      <div className="sv-cols">
        <fieldset className="w-group">
          <legend>Zakres grupy</legend>
          {(
            [
              ['local', 'Lokalna w domenie'],
              ['global', 'Globalna'],
              ['universal', 'Uniwersalna'],
            ] as const
          ).map(([k, l]) => (
            <label key={k} className="w-radio">
              <input type="radio" name="gs" checked={scope === k} onChange={() => setScope(k)} /> {l}
            </label>
          ))}
        </fieldset>
        <fieldset className="w-group">
          <legend>Typ grupy</legend>
          <label className="w-radio">
            <input type="radio" name="gt" checked={type === 'security'} onChange={() => setType('security')} /> Zabezpieczeń
          </label>
          <label className="w-radio">
            <input type="radio" name="gt" checked={type === 'distribution'} onChange={() => setType('distribution')} /> Dystrybucyjna
          </label>
        </fieldset>
      </div>
      {err && <p className="sv-err">{err}</p>}
    </SvModal>
  )
}

function GroupProps({ g, candidates, onClose, onMembers }: { g: AdGroup; candidates: string[]; onClose: () => void; onMembers: (m: string[]) => void }) {
  const [adding, setAdding] = useState(false)
  const [txt, setTxt] = useState('')
  const [err, setErr] = useState('')
  const [pick, setPick] = useState<string | null>(null)
  if (!g) return null
  const add = () => {
    const found = candidates.find((c) => c.toLowerCase() === txt.trim().toLowerCase())
    if (!found) return setErr(`Nie znaleziono obiektu „${txt.trim()}”. Sprawdź nazwę i spróbuj ponownie.`)
    if (!g.members.includes(found)) onMembers([...g.members, found])
    setAdding(false)
    setTxt('')
    setErr('')
  }
  return (
    <SvModal
      wide
      title={`Właściwości: ${g.name}`}
      buttons={
        <>
          <Btn primary onClick={onClose}>
            OK
          </Btn>
          <Btn onClick={onClose}>Anuluj</Btn>
        </>
      }
    >
      <p>
        <b>Członkowie</b> — {grpType(g)}
      </p>
      <div className="sv-list" role="listbox" aria-label="Członkowie">
        {g.members.length === 0 && <span className="sv-none">Brak członków.</span>}
        {g.members.map((m) => (
          <button key={m} className={pick === m ? 'on' : ''} onClick={() => setPick(m)}>
            <IcUser size={14} /> {m}
          </button>
        ))}
      </div>
      <div className="sv-btnrow">
        <Btn onClick={() => setAdding(true)}>Dodaj...</Btn>
        <Btn disabled={!pick} onClick={() => (onMembers(g.members.filter((m) => m !== pick)), setPick(null))}>
          Usuń
        </Btn>
      </div>
      {adding && (
        <div className="sv-sub-dlg">
          <b>Wybieranie: Użytkownicy, Kontakty, Komputery, Konta usług lub Grupy</b>
          <p>Wprowadź nazwy obiektów do wybrania:</p>
          <input id="gm-name" className="w-input" autoFocus value={txt} onChange={(e) => setTxt(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} />
          {err && <p className="sv-err">{err}</p>}
          <div className="sv-btnrow">
            <Btn onClick={add} primary>
              Sprawdź nazwy / OK
            </Btn>
            <Btn onClick={() => (setAdding(false), setErr(''))}>Anuluj</Btn>
          </div>
        </div>
      )}
    </SvModal>
  )
}

const UPROPS_TABS = ['Ogólne', 'Adres', 'Konto', 'Profil', 'Telefony', 'Organizacja', 'Członek grup', 'Telefonowanie', 'Środowisko', 'Sesje', 'Zdalne sterowanie', 'Profil usług pulpitu zdalnego', 'Model COM+']
const DAYS_PL = ['Niedziela', 'Poniedziałek', 'Wtorek', 'Środa', 'Czwartek', 'Piątek', 'Sobota']

function LogonHoursDlg({ full, hours, onClose, onOk }: { full: string; hours: string; onClose: () => void; onOk: (h: string) => void }) {
  const [grid, setGrid] = useState(hours)
  const flip = (d: number, h: number) => {
    const i = d * 24 + h
    setGrid(grid.slice(0, i) + (grid[i] === '1' ? '0' : '1') + grid.slice(i + 1))
  }
  return (
    <SvModal
      title={`Godziny logowania dla: ${full}`}
      buttons={
        <>
          <Btn primary onClick={() => (onOk(grid), onClose())}>
            OK
          </Btn>
          <Btn onClick={onClose}>Anuluj</Btn>
        </>
      }
    >
      <p>Kliknij pole godziny, aby przełączyć: niebieskie — logowanie dozwolone, puste — logowanie zabronione.</p>
      <table className="lh-grid" aria-label="Godziny logowania">
        <thead>
          <tr>
            <th></th>
            {Array.from({ length: 24 }, (_, h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {DAYS_PL.map((d, di) => (
            <tr key={d}>
              <td>{d}</td>
              {Array.from({ length: 24 }, (_, h) => (
                <td key={h} className={grid[di * 24 + h] === '1' ? 'on' : ''} onClick={() => flip(di, h)} />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </SvModal>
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
    if (!n) return setErr('Wpisz nazwę komputera.')
    if (!/^[a-z0-9][a-z0-9-]{0,14}$/i.test(n)) return setErr('Nazwa komputera jest nieprawidłowa.')
    if (items.some((x) => x.toLowerCase() === n.toLowerCase())) return setErr('Ten komputer znajduje się już na liście.')
    setItems([...items, n])
    setName('')
    setErr('')
  }
  return (
    <SvModal
      title="Logowanie na stacjach roboczych"
      buttons={
        <>
          <Btn primary onClick={() => (onOk(all ? undefined : items), onClose())}>
            OK
          </Btn>
          <Btn onClick={onClose}>Anuluj</Btn>
        </>
      }
    >
      <p>W polu Nazwa komputera wpisz nazwę NetBIOS lub DNS komputera.</p>
      <p>Ten użytkownik może logować się do:</p>
      <label className="w-radio">
        <input type="radio" name="lt" checked={all} onChange={() => setAll(true)} /> Wszystkie komputery
      </label>
      <label className="w-radio">
        <input type="radio" name="lt" checked={!all} onChange={() => setAll(false)} /> Następujące komputery
      </label>
      <Field label="Nazwa komputera:">
        <input id="lt-name" className="w-input" disabled={all} value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} />
      </Field>
      <div className="sv-btnrow">
        <Btn disabled={all} onClick={add}>
          Dodaj
        </Btn>
        <Btn
          disabled={all || !pick}
          onClick={() => {
            setItems(items.filter((x) => x !== pick))
            setPick(null)
          }}
        >
          Usuń
        </Btn>
      </div>
      <div className="sv-lb" style={{ height: 90 }} role="listbox">
        {items.map((i) => (
          <div key={i} role="option" aria-selected={pick === i} className={pick === i ? 'on' : ''} onClick={() => setPick(i)}>
            {i}
          </div>
        ))}
      </div>
      {err && <p className="sv-err">{err}</p>}
    </SvModal>
  )
}

function UserProps({ u, domain, netbios, groups, onClose, onSave }: { u: AdUser; domain: string; netbios: string; groups: string[]; onClose: () => void; onSave: (f: (x: AdUser) => AdUser) => void }) {
  const [tab, setTab] = useState(0)
  const [first, setFirst] = useState(u.first)
  const [ini, setIni] = useState(u.initials ?? '')
  const [last, setLast] = useState(u.last)
  const [full, setFull] = useState(u.full)
  const [desc, setDesc] = useState(u.description ?? '')
  const [office, setOffice] = useState(u.office ?? '')
  const [phone, setPhone] = useState(u.phone ?? '')
  const [email, setEmail] = useState(u.email ?? '')
  const [web, setWeb] = useState(u.web ?? '')
  const [expires, setExpires] = useState(u.accountExpires ?? '')
  const [hoursVal, setHoursVal] = useState<string | undefined>(u.logonHours)
  const [logonToVal, setLogonToVal] = useState<string[] | undefined>(u.logonTo)
  const [neverExp, setNeverExp] = useState(!!u.neverExpires)
  const [unlock, setUnlock] = useState(false)
  const [profile, setProfile] = useState(u.profilePath ?? '')
  const [script, setScript] = useState(u.scriptPath ?? '')
  const [homeMode, setHomeMode] = useState<'local' | 'connect'>(u.homeDrive ? 'connect' : 'local')
  const [homeLocal, setHomeLocal] = useState(u.homeDrive ? '' : (u.homeDirectory ?? ''))
  const [homeLetter, setHomeLetter] = useState(u.homeDrive ?? 'Z:')
  const [homeUnc, setHomeUnc] = useState(u.homeDrive ? (u.homeDirectory ?? '') : '')
  const isLocked = u.lockedAt !== undefined
  const [disabled2, setDisabled2] = useState(!!u.disabled)
  const [hours, setHours] = useState<string | null>(null)
  const [logonTo, setLogonTo] = useState<'open' | null>(null)
  if (!u) return null
  const apply = () => {
    // the console shows the paths with %username% already replaced
    setProfile(expandUser(profile.trim(), u.logon))
    setHomeUnc(expandUser(homeUnc.trim(), u.logon))
    onSave((x) => ({
      ...x,
      first: first.trim(),
      initials: ini.trim() || undefined,
      last: last.trim(),
      full: full.trim() || x.full,
      description: desc.trim() || undefined,
      office: office.trim() || undefined,
      phone: phone.trim() || undefined,
      email: email.trim() || undefined,
      web: web.trim() || undefined,
      accountExpires: expires.trim() || undefined,
      logonHours: hoursVal,
      logonTo: logonToVal,
      neverExpires: neverExp || undefined,
      // %username% is replaced with the logon name as soon as the dialog is applied, like in the real console
      profilePath: expandUser(profile.trim(), x.logon) || undefined,
      scriptPath: script.trim() || undefined,
      homeDirectory: (homeMode === 'connect' ? expandUser(homeUnc.trim(), x.logon) : homeLocal.trim()) || undefined,
      homeDrive: homeMode === 'connect' && homeUnc.trim() ? homeLetter : undefined,
      ...(unlock ? { badPw: undefined, lockedAt: undefined } : {}),
      disabled: disabled2 || undefined,
    }))
  }
  const inp = (id: string, val: string, set: (v: string) => void, autoFocus?: boolean) => <input id={id} className="w-input" autoFocus={autoFocus} value={val} onChange={(e) => set(e.target.value)} />
  const hoursStr = hoursVal ?? '1'.repeat(168)
  return (
    <>
      <SvModal
        wide
        title={`Właściwości: ${u.full}`}
        buttons={
          <>
            <Btn primary onClick={() => (apply(), onClose())}>
              OK
            </Btn>
            <Btn onClick={onClose}>Anuluj</Btn>
            <Btn onClick={apply}>Zastosuj</Btn>
            <Btn disabled>Pomoc</Btn>
          </>
        }
      >
        <div className="w-tabs mm-tabs" role="tablist">
          {UPROPS_TABS.map((t, i) => (
            <button key={t} role="tab" aria-selected={tab === i} className={tab === i ? 'on' : ''} onClick={() => setTab(i)}>
              {t}
            </button>
          ))}
        </div>
        {tab === 0 && (
          <>
            <div className="sv-cols">
              <Field label="Imię:">{inp('up-first', first, setFirst, true)}</Field>
              <Field label="Inicjały:">{inp('up-ini', ini, setIni)}</Field>
            </div>
            <Field label="Nazwisko:">{inp('up-last', last, setLast)}</Field>
            <Field label="Nazwa wyświetlana:">{inp('up-full', full, setFull)}</Field>
            <Field label="Opis:">{inp('up-desc', desc, setDesc)}</Field>
            <Field label="Biuro:">{inp('up-office', office, setOffice)}</Field>
            <Field label="Numer telefonu:">
              <span className="sv-fillrow">
                {inp('up-phone', phone, setPhone)}
                <Btn disabled>Inne...</Btn>
              </span>
            </Field>
            <Field label="Adres e-mail:">{inp('up-email', email, setEmail)}</Field>
            <Field label="Strona sieci Web:">
              <span className="sv-fillrow">
                {inp('up-web', web, setWeb)}
                <Btn disabled>Inne...</Btn>
              </span>
            </Field>
          </>
        )}
        {tab === 2 && (
          <>
            <p>
              Nazwa logowania użytkownika: <b>{u.logon}@{domain}</b>
            </p>
            <p>
              Nazwa logowania użytkownika (systemy starsze niż Windows 2000): <b>{netbios}\{u.logon}</b>
            </p>
            <div className="sv-btnrow">
              <Btn onClick={() => setHours('open')}>Godziny logowania...</Btn>
              <Btn onClick={() => setLogonTo('open')}>Zaloguj do...</Btn>
            </div>
            <label className={`w-check ${isLocked ? '' : 'dis'}`}>
              <input type="checkbox" disabled={!isLocked} checked={unlock} onChange={(e) => setUnlock(e.target.checked)} />
              <span>{isLocked ? 'Odblokuj konto. To konto jest obecnie zablokowane na tym kontrolerze domeny usługi Active Directory.' : 'Odblokuj konto'}</span>
            </label>
            <fieldset className="w-group">
              <legend>Opcje konta:</legend>
              <div className="sv-lb" style={{ height: 110, overflowY: 'auto' }}>
                {['Hasło nigdy nie wygasa', 'Zachowaj hasło przy użyciu szyfrowania odwracalnego', 'Konto jest wyłączone', 'Logowanie interakcyjne wymaga karty inteligentnej', 'Konto jest wrażliwe i nie może być delegowane', 'To konto obsługuje szyfrowanie Kerberos AES 128', 'To konto obsługuje szyfrowanie Kerberos AES 256', 'Nie wymagaj wstępnego uwierzytelniania Kerberos'].map((o) => (
                  <div key={o} className="w-check dis">
                    <input
                      type="checkbox"
                      disabled={!['Hasło nigdy nie wygasa', 'Konto jest wyłączone'].includes(o)}
                      checked={o === 'Hasło nigdy nie wygasa' ? neverExp : o === 'Konto jest wyłączone' ? disabled2 : false}
                      onChange={(e) => (o === 'Hasło nigdy nie wygasa' ? setNeverExp(e.target.checked) : o === 'Konto jest wyłączone' ? setDisabled2(e.target.checked) : undefined)}
                    />
                    <span>{o}</span>
                  </div>
                ))}
              </div>
            </fieldset>
            <fieldset className="w-group">
              <legend>Wygasanie konta</legend>
              <label className="w-radio">
                <input type="radio" name="ex" checked={!expires} onChange={() => setExpires('')} /> Nigdy
              </label>
              <label className="w-radio">
                <input type="radio" name="ex" checked={!!expires} onChange={() => setExpires(expires || new Date().toLocaleDateString('pl-PL'))} /> Z końcem:
              </label>
              <input className="w-input" aria-label="Data wygaśnięcia" disabled={!expires} value={expires} placeholder="poniedziałek, 15 czerwca 2026" onChange={(e) => setExpires(e.target.value)} style={{ maxWidth: 220 }} />
            </fieldset>
          </>
        )}
        {tab === 6 && (
          <>
            <p>Członek grup:</p>
            <div className="sv-lb" style={{ height: 130 }}>
              {groups.map((g) => (
                <div key={g}>{g}</div>
              ))}
              {groups.length === 0 && <div className="sv-none">Brak grup.</div>}
            </div>
            <div className="sv-btnrow">
              <Btn disabled>Dodaj...</Btn>
              <Btn disabled>Usuń</Btn>
            </div>
          </>
        )}
        {tab === 3 && (
          <>
            <fieldset className="w-group">
              <legend>Profil użytkownika</legend>
              <Field label="Ścieżka profilu:">
                <input id="up-profile" className="w-input" value={profile} onChange={(e) => setProfile(e.target.value)} placeholder="\\SERWER\profile$\%username%" autoCapitalize="off" spellCheck={false} />
              </Field>
              <Field label="Skrypt logowania:">
                <input id="up-script" className="w-input" value={script} onChange={(e) => setScript(e.target.value)} autoCapitalize="off" spellCheck={false} />
              </Field>
            </fieldset>
            <fieldset className="w-group">
              <legend>Folder macierzysty</legend>
              <label className="w-radio">
                <input type="radio" name="home" checked={homeMode === 'local'} onChange={() => setHomeMode('local')} /> Ścieżka lokalna:
              </label>
              <input id="up-homelocal" className="w-input" aria-label="Ścieżka lokalna" disabled={homeMode !== 'local'} value={homeLocal} onChange={(e) => setHomeLocal(e.target.value)} autoCapitalize="off" spellCheck={false} />
              <label className="w-radio">
                <input type="radio" name="home" checked={homeMode === 'connect'} onChange={() => setHomeMode('connect')} /> Połącz:
              </label>
              <span className="sv-fillrow">
                <select id="up-homedrive" className="w-input" aria-label="Litera dysku" disabled={homeMode !== 'connect'} value={homeLetter} onChange={(e) => setHomeLetter(e.target.value)} style={{ maxWidth: 80 }}>
                  {'DEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((l) => (
                    <option key={l}>{l}:</option>
                  ))}
                </select>
                <span>z:</span>
                <input id="up-homeunc" className="w-input" aria-label="Do" disabled={homeMode !== 'connect'} value={homeUnc} onChange={(e) => setHomeUnc(e.target.value)} placeholder="\\SERWER\home$\%username%" autoCapitalize="off" spellCheck={false} />
              </span>
            </fieldset>
          </>
        )}
        {tab !== 0 && tab !== 2 && tab !== 3 && tab !== 6 && <p className="sv-sub">Karta „{UPROPS_TABS[tab]}” nie jest dostępna w symulatorze.</p>}
      </SvModal>
      {hours === 'open' && <LogonHoursDlg full={u.full} hours={hoursStr} onClose={() => setHours(null)} onOk={setHoursVal} />}
      {logonTo === 'open' && <LogonToDlg list={logonToVal} onClose={() => setLogonTo(null)} onOk={setLogonToVal} />}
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
    if (p1 !== p2) return void show(T, 'Hasła nie są zgodne. Wpisz ponownie hasło w obu polach.', 'error')
    if (pwViolation(policy, p1, u.logon, u.full)) return void show(T, `Nie można zmienić hasła użytkownika ${u.full} z powodu następującego błędu:\n\n${PW_POLICY_MSG}`, 'error')
    onOk(p1, must, unlock)
    await show(T, `Hasło użytkownika ${u.full} zostało zmienione.`, 'info')
    onClose()
  }
  return (
    <SvModal title="Resetowanie hasła" buttons={<><Btn primary onClick={() => void ok()}>OK</Btn><Btn onClick={onClose}>Anuluj</Btn></>}>
      <Field label="Nowe hasło:">
        <input id="rp-p1" className="w-input" type="password" autoFocus value={p1} onChange={(e) => setP1(e.target.value)} />
      </Field>
      <Field label="Potwierdź hasło:">
        <input id="rp-p2" className="w-input" type="password" value={p2} onChange={(e) => setP2(e.target.value)} />
      </Field>
      <Chk on={must} onChange={setMust}>
        Użytkownik musi zmienić hasło przy następnym logowaniu
      </Chk>
      <p className="sv-sub">Aby zmiana zaczęła obowiązywać, użytkownik musi się wylogować i ponownie zalogować.</p>
      <p>Stan blokady konta na tym kontrolerze domeny: {locked ? 'Zablokowane' : 'Odblokowane'}</p>
      <label className={`w-check ${locked ? '' : 'dis'}`}>
        <input type="checkbox" disabled={!locked} checked={unlock} onChange={(e) => setUnlock(e.target.checked)} />
        <span>Odblokuj konto użytkownika</span>
      </label>
    </SvModal>
  )
}

function AddTo({ who, groups, onClose, onOk }: { who: string; groups: AdGroup[]; onClose: () => void; onOk: (g: string) => void }) {
  const [txt, setTxt] = useState('')
  const [err, setErr] = useState('')
  return (
    <SvModal
      title="Wybieranie: Grupy"
      buttons={
        <>
          <Btn
            primary
            onClick={() => {
              const f = groups.find((g) => g.name.toLowerCase() === txt.trim().toLowerCase())
              if (!f) return setErr(`Nie znaleziono grupy „${txt.trim()}”.`)
              onOk(f.name)
              onClose()
            }}
          >
            OK
          </Btn>
          <Btn onClick={onClose}>Anuluj</Btn>
        </>
      }
    >
      <p>Dodaj „{who}” do grupy — wprowadź nazwę obiektu do wybrania:</p>
      <input id="addto-name" className="w-input" autoFocus value={txt} onChange={(e) => setTxt(e.target.value)} />
      {err && <p className="sv-err">{err}</p>}
    </SvModal>
  )
}

// ---------------- DHCP ----------------
type DDlg = { k: 'scope' } | { k: 'res'; id: string }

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
      ]
    }),
    { id: 'sopt', label: 'Opcje serwera', icon: <IcFolder size={14} />, depth: 3 },
    { id: 'ipv6', label: 'IPv6', icon: <IcFolder size={14} />, depth: 2 },
  ]
  const [, sid, sub] = node.startsWith('sc:') ? node.split(':') : [0, '', '']
  const scope = dhcp.scopes.find((s) => scopeId(s) === sid)
  // leases handed out to the clients on the bench (the console reads them from the network)
  const leases = api.network.bench ? srvIps(st).flatMap((ip) => leasesOf(api.network.bench!.model, ip)) : []
  const patchScope = (id: string, f: (s: DhcpScope) => DhcpScope) => setD((d) => ({ ...d, scopes: d.scopes.map((s) => (scopeId(s) === id ? f(s) : s)) }))
  const del = async (s: DhcpScope) => {
    if ((await show('DHCP', `Czy na pewno chcesz usunąć zakres ${scopeId(s)}?\n\nZostaną usunięte wszystkie dzierżawy i zastrzeżenia.`, 'warn', ['Tak', 'Nie'])) === 'Tak') {
      setD((d) => ({ ...d, scopes: d.scopes.filter((x) => scopeId(x) !== scopeId(s)) }))
      setNode('ipv4')
    }
  }
  const scopeMenu = (s: DhcpScope): MenuItem[] => [
    { label: s.active ? 'Dezaktywuj' : 'Aktywuj', onClick: () => patchScope(scopeId(s), (x) => ({ ...x, active: !x.active })) },
    { sep: true },
    { label: 'Usuń', onClick: () => void del(s) },
  ]
  const actions = (
    <>
      {node === 'srv' && (
        <>
          <div className="mmc-act-g">{fqdn}</div>
          <Act disabled={dhcp.authorized} onClick={() => setD((d) => ({ ...d, authorized: true }))}>
            Autoryzuj
          </Act>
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
          <div className="mmc-act-g">{`Zakres [${sid}]`}</div>
          <Act onClick={() => patchScope(sid, (x) => ({ ...x, active: !x.active }))}>{scope.active ? 'Dezaktywuj' : 'Aktywuj'}</Act>
          <Act onClick={() => void del(scope)}>Usuń</Act>
        </>
      )}
      {scope && sub === 'res' && (
        <>
          <div className="mmc-act-g">Zastrzeżenia</div>
          <Act onClick={() => setDlg({ k: 'res', id: sid })}>Nowe zastrzeżenie...</Act>
          {sel && (
            <Act onClick={() => patchScope(sid, (x) => ({ ...x, reservations: x.reservations.filter((r) => r.ip !== sel) }))}>Usuń</Act>
          )}
        </>
      )}
    </>
  )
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
    >
      {node === 'root' && <ListView cols={['Nazwa', 'Stan']} rows={[{ key: 'srv', icon: <IcMgmt size={16} />, cells: [fqdn, dhcp.authorized ? 'Autoryzowany' : 'Nie autoryzowany'], menu: [] }]} sel={sel} onSel={setSel} onOpen={() => setNode('srv')} onBlankMenu={[]} />}
      {node === 'srv' && (
        <ListView
          cols={['Zawartość serwera DHCP', 'Stan']}
          rows={[
            { key: 'ipv4', icon: <IcFolder size={16} />, cells: ['IPv4', dhcp.authorized ? '** Działa **' : '** Nie autoryzowany **'], menu: [] },
            { key: 'ipv6', icon: <IcFolder size={16} />, cells: ['IPv6', '** Działa **'], menu: [] },
          ]}
          sel={sel}
          onSel={setSel}
          onOpen={(k) => setNode(k)}
          onBlankMenu={[]}
        />
      )}
      {node === 'ipv4' && (
        <ListView
          cols={['Zawartość serwera DHCP', 'Stan', 'Opis']}
          rows={[
            ...dhcp.scopes.map((s) => ({ key: `sc:${scopeId(s)}`, icon: <IcFolder size={16} />, cells: [`Zakres [${scopeId(s)}] ${s.name}`, s.active ? '** Aktywny **' : '** Nieaktywny **', s.desc], off: !s.active, menu: scopeMenu(s) })),
            { key: 'sopt', icon: <IcFolder size={16} />, cells: ['Opcje serwera', '', ''], menu: [] },
          ]}
          sel={sel}
          onSel={setSel}
          onOpen={(k) => setNode(k)}
          onBlankMenu={[{ label: 'Nowy zakres...', onClick: () => setDlg({ k: 'scope' }) }]}
        />
      )}
      {scope && !sub && (
        <ListView
          cols={['Zawartość zakresu', 'Stan']}
          rows={[
            ['pool', 'Pula adresów'],
            ['lease', 'Dzierżawy adresów'],
            ['res', 'Zastrzeżenia'],
            ['opt', 'Opcje zakresu'],
          ].map(([k, l]) => ({ key: k, icon: <IcFolder size={16} />, cells: [l, ''], menu: [] }))}
          sel={sel}
          onSel={setSel}
          onOpen={(k) => setNode(`sc:${sid}:${k}`)}
          onBlankMenu={[]}
        />
      )}
      {scope && sub === 'pool' && (
        <ListView
          cols={['Początkowy adres IP', 'Końcowy adres IP', 'Opis']}
          rows={[
            { key: 'r', icon: <IcFolder size={16} />, cells: [scope.start, scope.end, 'Zakres adresów dla dystrybucji'], menu: [] },
            ...scope.excl.map((e, i) => ({ key: `e${i}`, icon: <IcFolder size={16} />, cells: [e.start, e.end, 'Wykluczenie adresów IP'], menu: [] })),
          ]}
          sel={sel}
          onSel={setSel}
          onOpen={() => {}}
          onBlankMenu={[]}
        />
      )}
      {scope && sub === 'lease' && (
        <ListView
          cols={['Adres IP klienta', 'Nazwa', 'Wygaśnięcie dzierżawy', 'Typ', 'Identyfikator klienta']}
          rows={leases
            .filter((l) => sameSubnet(l.ip, scope.start, scope.prefix))
            .map((l) => ({ key: l.ip, icon: <IcUser size={16} />, cells: [l.ip, l.name, new Date(Date.now() + scope.leaseMin * 60000).toLocaleString('pl-PL'), 'DHCP', l.mac], menu: [] }))}
          sel={sel}
          onSel={setSel}
          onOpen={() => {}}
          onBlankMenu={[]}
        />
      )}
      {scope && sub === 'res' && (
        <ListView
          cols={['Zastrzeżenie', 'Identyfikator klienta', 'Opis']}
          rows={scope.reservations.map((r) => ({ key: r.ip, icon: <IcUser size={16} />, cells: [`[${r.ip}] ${r.name}`, r.mac, r.desc], menu: [{ label: 'Usuń', onClick: () => patchScope(sid, (x) => ({ ...x, reservations: x.reservations.filter((q) => q.ip !== r.ip) })) }] }))}
          sel={sel}
          onSel={setSel}
          onOpen={() => {}}
          onBlankMenu={[{ label: 'Nowe zastrzeżenie...', onClick: () => setDlg({ k: 'res', id: sid }) }]}
        />
      )}
      {scope && sub === 'opt' && (
        <ListView
          cols={['Nazwa opcji', 'Dostawca', 'Wartość']}
          rows={[
            ...(scope.router ? [{ key: '003', icon: <IcFolder size={16} />, cells: ['003 Router', 'Standardowy', scope.router], menu: [] as MenuItem[] }] : []),
            ...(scope.dns ? [{ key: '006', icon: <IcFolder size={16} />, cells: ['006 Serwery DNS', 'Standardowy', scope.dns], menu: [] as MenuItem[] }] : []),
            ...(scope.dnsDomain ? [{ key: '015', icon: <IcFolder size={16} />, cells: ['015 Nazwa domeny DNS', 'Standardowy', scope.dnsDomain], menu: [] as MenuItem[] }] : []),
          ]}
          sel={sel}
          onSel={setSel}
          onOpen={() => {}}
          onBlankMenu={[]}
        />
      )}
      {(node === 'sopt' || node === 'ipv6') && <p className="mmc-empty">{node === 'ipv6' ? 'Brak zakresów IPv6.' : 'Brak skonfigurowanych opcji serwera.'}</p>}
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
      {dlg?.k === 'res' && scope && <NewRes scope={scope} onClose={() => setDlg(null)} onOk={(r) => patchScope(dlg.id, (x) => ({ ...x, reservations: [...x.reservations, r] }))} />}
      {dlg?.k === 'res' && !scope && <NewRes scope={dhcp.scopes.find((s) => scopeId(s) === dlg.id)!} onClose={() => setDlg(null)} onOk={(r) => patchScope(dlg.id, (x) => ({ ...x, reservations: [...x.reservations, r] }))} />}
      {msg}
    </Mmc>
  )
}

const STEPS_SCOPE = ['Kreator nowych zakresów - Zapraszamy!', 'Nazwa zakresu', 'Zakres adresów IP', 'Dodaj wykluczenia i opóźnienie', 'Czas trwania dzierżawy', 'Konfiguruj opcje DHCP', 'Router (brama domyślna)', 'Nazwa domeny i serwery DNS', 'Serwery WINS', 'Uaktywnij zakres', 'Kończenie pracy Kreatora nowych zakresów']

function LbList({ items, sel, onSel }: { items: string[]; sel: string | null; onSel: (i: string) => void }) {
  return (
    <div className="sv-lb" style={{ height: 80 }} role="listbox">
      {items.map((i) => (
        <div key={i} role="option" aria-selected={sel === i} className={sel === i ? 'on' : ''} onClick={() => onSel(i)}>
          {i}
        </div>
      ))}
    </div>
  )
}

function NewScope({ hostDomain, existing, onClose, onOk }: { hostDomain: string; existing: DhcpScope[]; onClose: () => void; onOk: (s: DhcpScope) => void }) {
  const [step, setStep] = useState(0)
  const [name, setName] = useState('')
  const [desc, setDesc] = useState('')
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const [prefix, setPrefix] = useState(24)
  const [exs, setExs] = useState('')
  const [exe, setExe] = useState('')
  const [excl, setExcl] = useState<{ start: string; end: string }[]>([])
  const [days, setDays] = useState(8)
  const [hours, setHours] = useState(0)
  const [mins, setMins] = useState(0)
  const [opts, setOpts] = useState(true)
  const [routerIn, setRouterIn] = useState('')
  const [routers, setRouters] = useState<string[]>([])
  const [selR, setSelR] = useState<string | null>(null)
  const [domain, setDomain] = useState(hostDomain)
  const [dnsIn, setDnsIn] = useState('')
  const [dnsList, setDnsList] = useState<string[]>([])
  const [selD, setSelD] = useState<string | null>(null)
  const [active, setActive] = useState(true)
  const [err, setErr] = useState('')
  const mask = prefixToMask(prefix)
  const inRange = (ip: string) => {
    const x = ipToInt(ip)
    return x !== null && x >= (ipToInt(start) ?? 0) && x <= (ipToInt(end) ?? 0)
  }
  const build = (): DhcpScope => ({ name: name.trim(), desc, start, end, prefix, excl, leaseMin: days * 1440 + hours * 60 + mins, router: opts ? (routers[0] ?? '') : '', dnsDomain: opts ? domain : '', dns: opts ? dnsList.join(',') : '', active: opts ? active : false, reservations: [] })
  const nextStep = () => {
    setErr('')
    if (step === 1 && !name.trim()) return setErr('Wprowadź nazwę zakresu.')
    if (step === 2) {
      const e = scopeError(build(), existing)
      if (e) return setErr(e)
    }
    if (step === 4 && days * 1440 + hours * 60 + mins <= 0) return setErr('Czas trwania dzierżawy musi być dłuższy niż 0.')
    if (step === 5 && !opts) return setStep(9)
    setStep(step + 1)
  }
  const addRouter = () => {
    if (ipToInt(routerIn) === null) return setErr('Wprowadź prawidłowy adres IP routera.')
    if (networkOf(routerIn, prefix) !== networkOf(start, prefix)) return setErr('Adres routera musi być prawidłowym adresem IP z tej samej podsieci co zakres.')
    setErr('')
    setRouters([...routers.filter((x) => x !== routerIn), routerIn])
    setRouterIn('')
  }
  const addDns = () => {
    if (ipToInt(dnsIn) === null) return setErr('Wprowadź prawidłowy adres IP serwera DNS.')
    setErr('')
    setDnsList([...dnsList.filter((x) => x !== dnsIn), dnsIn])
    setDnsIn('')
  }
  const addEx = () => {
    if (ipToInt(exs) === null) return setErr('Wprowadź prawidłowy adres początkowy wykluczenia.')
    const e2 = exe || exs
    if (ipToInt(e2) === null || (ipToInt(e2) as number) < (ipToInt(exs) as number)) return setErr('Końcowy adres wykluczenia musi być większy lub równy początkowemu.')
    if (!inRange(exs) || !inRange(e2)) return setErr('Wykluczony zakres musi mieścić się w zakresie adresów IP zakresu.')
    setErr('')
    setExcl([...excl, { start: exs, end: e2 }])
    setExs('')
    setExe('')
  }
  const finish = () => {
    onOk(build())
    onClose()
  }
  const back = () => setStep(step === 9 && !opts ? 5 : step - 1)
  return (
    <SvModal
      wide
      title="Kreator nowych zakresów"
      buttons={
        <>
          <Btn onClick={back} disabled={step === 0}>
            &lt; Wstecz
          </Btn>
          <Btn primary onClick={step === 10 ? finish : nextStep}>
            {step === 10 ? 'Zakończ' : 'Dalej >'}
          </Btn>
          <Btn onClick={onClose}>Anuluj</Btn>
        </>
      }
    >
      <h3 className="sv-mh">{STEPS_SCOPE[step]}</h3>
      {step === 0 && <><p>Ten kreator pomaga w utworzeniu zakresu adresów IP przypisywanych dynamicznie do komputerów w danej sieci.</p><p>Aby kontynuować, kliknij przycisk Dalej.</p></>}
      {step === 1 && (
        <>
          <p>Wpisz nazwę i opis dla tego zakresu. Te informacje pomagają szybko określić, w jaki sposób dany zakres ma być używany w sieci.</p>
          <Field label="Nazwa:">
            <input id="sc-name" className="w-input" autoFocus value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label="Opis:">
            <input id="sc-desc" className="w-input" value={desc} onChange={(e) => setDesc(e.target.value)} />
          </Field>
        </>
      )}
      {step === 2 && (
        <>
          <p>Wprowadź zakres adresów, które mają być rozpowszechniane przez ten zakres.</p>
          <Field label="Początkowy adres IP:">
            <IpInput id="sc-start" label="Początkowy adres IP" value={start} onChange={setStart} />
          </Field>
          <Field label="Końcowy adres IP:">
            <IpInput id="sc-end" label="Końcowy adres IP" value={end} onChange={setEnd} />
          </Field>
          <Field label="Długość:">
            <input id="sc-len" className="w-input" type="number" min={8} max={30} value={prefix} onChange={(e) => setPrefix(Math.max(8, Math.min(30, Number(e.target.value) || 24)))} />
          </Field>
          <Field label="Maska podsieci:">
            <IpInput id="sc-mask" label="Maska podsieci" mask value={mask} onChange={(m) => { const p = maskToPrefix(m); if (p && p >= 8 && p <= 30) setPrefix(p) }} />
          </Field>
        </>
      )}
      {step === 3 && (
        <>
          <p>Wpisz zakres adresów IP, który chcesz wykluczyć. Jeśli chcesz wykluczyć pojedynczy adres, wpisz go tylko w polu Początkowy adres IP.</p>
          <Field label="Początkowy adres IP:">
            <IpInput id="sc-exs" label="Początkowy adres IP wykluczenia" value={exs} onChange={setExs} />
          </Field>
          <Field label="Końcowy adres IP:">
            <IpInput id="sc-exe" label="Końcowy adres IP wykluczenia" value={exe} onChange={setExe} />
          </Field>
          <div className="sv-btnrow">
            <Btn onClick={addEx}>Dodaj</Btn>
          </div>
          <div className="sv-list">
            {excl.length === 0 && <span className="sv-none">Brak wykluczeń.</span>}
            {excl.map((e, i) => (
              <button key={i} onClick={() => setExcl(excl.filter((_, k) => k !== i))} title="Kliknij, aby usunąć">
                {e.start} – {e.end}
              </button>
            ))}
          </div>
        </>
      )}
      {step === 4 && (
        <>
          <p>Czas trwania dzierżawy powinien ogólnie być równy przeciętnemu czasowi połączenia z daną siecią fizyczną. Dla sieci ruchomych, złożonych głównie z komputerów przenośnych lub klientów połączeń telefonicznych, przydatne mogą być krótsze czasy trwania dzierżaw.</p>
          <p>Ustaw czas trwania dzierżaw zakresów rozpowszechnianych przez ten serwer. Ograniczony do:</p>
          <div className="sv-lease">
            <label>
              Dni: <input id="sc-days" className="w-input" type="number" min={0} max={999} value={days} onChange={(e) => setDays(Math.max(0, Number(e.target.value) || 0))} />
            </label>
            <label>
              Godziny: <input className="w-input" type="number" min={0} max={23} value={hours} onChange={(e) => setHours(Math.max(0, Math.min(23, Number(e.target.value) || 0)))} />
            </label>
            <label>
              Minuty: <input className="w-input" type="number" min={0} max={59} value={mins} onChange={(e) => setMins(Math.max(0, Math.min(59, Number(e.target.value) || 0)))} />
            </label>
          </div>
        </>
      )}
      {step === 5 && (
        <>
          <p>Kiedy klient uzyska adres, uzyska tym samym opcje DHCP, takie jak adresy IP routerów (bram domyślnych) i serwerów DNS oraz ustawienia WINS dla danego zakresu.</p>
          <p>Określone tutaj ustawienia zastępują ustawienia skonfigurowane w folderze Opcje serwera dla tego serwera.</p>
          <p>Czy chcesz teraz skonfigurować opcje DHCP dla tego zakresu?</p>
          <label className="w-radio">
            <input type="radio" name="op" checked={opts} onChange={() => setOpts(true)} /> Tak, chcę teraz skonfigurować te opcje
          </label>
          <label className="w-radio">
            <input type="radio" name="op" checked={!opts} onChange={() => setOpts(false)} /> Nie, skonfiguruję te opcje później
          </label>
        </>
      )}
      {step === 6 && (
        <>
          <p>Aby dodać adres IP routera używanego przez klientów, wprowadź ten adres poniżej.</p>
          <Field label="Adres IP:">
            <IpInput id="sc-router" label="Adres IP routera" value={routerIn} onChange={setRouterIn} />
          </Field>
          <div className="sv-btnrow">
            <Btn onClick={addRouter}>Dodaj</Btn>
            <Btn disabled={!selR} onClick={() => (setRouters(routers.filter((x) => x !== selR)), setSelR(null))}>
              Usuń
            </Btn>
          </div>
          <LbList items={routers} sel={selR} onSel={setSelR} />
        </>
      )}
      {step === 7 && (
        <>
          <p>System DNS (Domain Name System) odwzorowuje i dokonuje translacji nazw domen używanych przez klientów w sieci.</p>
          <p>Możesz określić domenę nadrzędną, której mają używać komputery klienckie w danej sieci do rozpoznawania nazw DNS.</p>
          <Field label="Domena nadrzędna:">
            <input id="sc-domain" className="w-input" value={domain} onChange={(e) => setDomain(e.target.value)} />
          </Field>
          <p>Aby skonfigurować klientów zakresu do używania serwerów DNS w sieci, wprowadź adres IP tych serwerów.</p>
          <Field label="Adres IP:">
            <IpInput id="sc-dns" label="Adres IP serwera DNS" value={dnsIn} onChange={setDnsIn} />
          </Field>
          <div className="sv-btnrow">
            <Btn onClick={addDns}>Dodaj</Btn>
            <Btn disabled={!selD} onClick={() => (setDnsList(dnsList.filter((x) => x !== selD)), setSelD(null))}>
              Usuń
            </Btn>
          </div>
          <LbList items={dnsList} sel={selD} onSel={setSelD} />
        </>
      )}
      {step === 8 && (
        <>
          <p>Komputery działające w Twojej sieci mogą używać serwerów WINS do konwersji nazw NetBIOS na adresy IP.</p>
          <p>Jeśli w sieci nie ma serwerów WINS, możesz pominąć ten krok i kliknąć przycisk Dalej.</p>
        </>
      )}
      {step === 9 && (
        <>
          <p>Klienci mogą wydzierżawiać adresy tylko wtedy, gdy zakres jest aktywny.</p>
          <p>Czy chcesz teraz uaktywnić ten zakres?</p>
          <label className="w-radio">
            <input type="radio" name="ac" checked={active} onChange={() => setActive(true)} /> Tak, chcę uaktywnić ten zakres teraz
          </label>
          <label className="w-radio">
            <input type="radio" name="ac" checked={!active} onChange={() => setActive(false)} /> Nie, uaktywnię ten zakres później
          </label>
        </>
      )}
      {step === 10 && (
        <>
          <p>Praca Kreatora nowych zakresów została ukończona pomyślnie. Zakres „{name.trim()}” ({start} – {end}/{prefix}) zostanie utworzony.</p>
          <p>Czas dzierżawy: {fmtLease(days * 1440 + hours * 60 + mins)}</p>
          <p>Aby zamknąć kreatora, kliknij przycisk Zakończ.</p>
        </>
      )}
      {err && (
        <p className="sv-err">
          <IcWarn size={14} /> {err}
        </p>
      )}
    </SvModal>
  )
}

function NewRes({ scope, onClose, onOk }: { scope: DhcpScope; onClose: () => void; onOk: (r: DhcpScope['reservations'][number]) => void }) {
  const [name, setName] = useState('')
  const [ip, setIp] = useState('')
  const [mac, setMac] = useState('')
  const [desc, setDesc] = useState('')
  const [err, setErr] = useState('')
  const add = () => {
    const x = ipToInt(ip)
    if (!name.trim()) return setErr('Wprowadź nazwę zastrzeżenia.')
    if (x === null || x < (ipToInt(scope.start) ?? 0) || x > (ipToInt(scope.end) ?? 0)) return setErr('Adres IP zastrzeżenia musi należeć do zakresu adresów zakresu.')
    if (!/^([0-9a-f]{2}[-:]?){5}[0-9a-f]{2}$/i.test(mac.trim())) return setErr('Wprowadź prawidłowy adres MAC (12 cyfr szesnastkowych).')
    if (scope.reservations.some((r) => r.ip === ip)) return setErr('Zastrzeżenie dla tego adresu IP już istnieje.')
    onOk({ name: name.trim(), ip, mac: mac.replace(/[-:]/g, '').toUpperCase(), desc })
    onClose()
  }
  return (
    <SvModal
      title="Nowe zastrzeżenie"
      buttons={
        <>
          <Btn primary onClick={add}>
            Dodaj
          </Btn>
          <Btn onClick={onClose}>Zamknij</Btn>
        </>
      }
    >
      <Field label="Nazwa zastrzeżenia:">
        <input id="rs-name" className="w-input" autoFocus value={name} onChange={(e) => setName(e.target.value)} />
      </Field>
      <Field label="Adres IP:">
        <IpInput id="rs-ip" label="Adres IP zastrzeżenia" value={ip} onChange={setIp} />
      </Field>
      <Field label="Adres MAC:">
        <input id="rs-mac" className="w-input" value={mac} onChange={(e) => setMac(e.target.value)} placeholder="08-00-27-AA-BB-CC" />
      </Field>
      <Field label="Opis:">
        <input id="rs-desc" className="w-input" value={desc} onChange={(e) => setDesc(e.target.value)} />
      </Field>
      {err && <p className="sv-err">{err}</p>}
    </SvModal>
  )
}

// ---------------- pusta przystawka MMC ----------------
export function MmcStub({ arg }: WinProps) {
  const title = arg ?? 'Konsola'
  return (
    <Mmc title={title} nodes={[{ id: 'root', label: `${title} (lokalne)`, icon: <IcMgmt size={16} />, depth: 0 }]} cur="root" onNode={() => {}} actions={<div className="mmc-act-g">{title}</div>}>
      <p className="mmc-empty">
        <IcCheck size={14} /> {title}: w symulatorze niedostępne — patrz quiz Windows Server (<b>quiz-winserver-steps</b>: kolejność kroków dla ról i „gdzie jest ta ustawienie”).
      </p>
    </Mmc>
  )
}

export type { AdGroup }
