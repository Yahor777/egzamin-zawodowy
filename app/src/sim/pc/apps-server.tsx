// Windows Server 2022: Menedżer serwera, Kreator dodawania ról i funkcji, Kreator konfiguracji AD DS, DHCP post-install.
import { useEffect, useState, type ReactNode } from 'react'
import { IcCheck, IcInfo, IcShield, IcWarn } from './icons'
import { IcSrvMgr } from './icons-srv'
import './srv-wiz.css'
import { DOMAIN_LEVELS, dnsNameError, FEATURES, featureName, hasDynamicIp, initialAd, netbiosOf, OS_NAME, passwordError, ROLES, roleOf, srv, STATIC_IP_WARN, withSrv, type RoleDef } from './server'
import { hasRole } from './server'
import { mkdirs, readFile } from './fs'
import { IIS_START_HTM } from './iis'
import { Group, useMsg, usePc, type WinProps } from './ui'

const uniq = <T,>(a: T[]) => [...new Set(a)]
const ALWAYS = ['FS', 'FS-FileServer', 'Storage-Services']

// ---------------- shared bits ----------------
export function SvModal({ title, children, buttons, wide }: { title: string; children: ReactNode; buttons: ReactNode; wide?: boolean }) {
  return (
    <div className="w-modal-veil">
      <div className={`w-msg sv-modal ${wide ? 'wide' : ''}`} role="dialog" aria-label={title}>
        <div className="w-msg-title">
          <span>{title}</span>
        </div>
        <div className="sv-modal-body">{children}</div>
        <div className="w-msg-btns">{buttons}</div>
      </div>
    </div>
  )
}

function Wiz({ title, steps, cur, host, children, footer, enabled, onStep }: { title: string; steps: [string, string][]; cur: string; host: string; children: ReactNode; footer: ReactNode; enabled?: (id: string, i: number) => boolean; onStep?: (id: string) => void }) {
  const api = usePc()
  const ci = steps.findIndex((s) => s[0] === cur)
  return (
    <div className="sv-wiz rw">
      <div className="sv-wiz-head">
        <h2>{title}</h2>
        <div className="sv-target">
          <small>SERWER DOCELOWY</small>
          <b>{host}</b>
        </div>
      </div>
      <div className="sv-wiz-main">
        {!api.compact && (
          <ol className="sv-wiz-nav" aria-label="Kroki kreatora">
            {steps.map(([id, label], i) => {
              const en = id === cur || (enabled ? enabled(id, i) : i <= ci)
              return (
                <li key={id} className={`${id.startsWith('rs:') ? 'sub' : ''} ${id === cur ? 'on' : en ? 'done' : ''}`} aria-current={id === cur ? 'step' : undefined} aria-disabled={!en || undefined} onClick={() => en && id !== cur && onStep?.(id)}>
                  {label}
                </li>
              )
            })}
          </ol>
        )}
        <div className="sv-wiz-page">{children}</div>
      </div>
      <div className="sv-wiz-foot">{footer}</div>
    </div>
  )
}

/** the feature/tool tree as Windows shows it (Dodaj funkcje popup, confirmation, progress) */
const SEG: Record<string, string> = {
  'Narzędzia administracji serwera zdalnego': 'Narzędzia administracji zdalnej serwera',
  'Narzędzia administracji rolami': 'Narzędzia do administrowania rolami',
  'Narzędzia AD DS i AD LDS': 'Narzędzia usług AD DS i usług AD LDS',
  'Centrum administracyjne usługi Active Directory': 'Narzędzia usług AD DS\\[Narzędzia] Centrum administracyjne usługi Active Directory',
  'Przystawki i narzędzia wiersza polecenia usług AD DS': 'Narzędzia usług AD DS\\[Narzędzia] Narzędzia wiersza polecenia i przystawki usług AD DS',
  'Moduł Active Directory dla programu Windows PowerShell': 'Moduł usługi Active Directory dla środowiska PowerShell',
}
export function toolTree(paths: string[], tag: boolean): { label: string; depth: number }[] {
  type N = { label: string; kids: N[] }
  const root: N = { label: '', kids: [] }
  for (const p of paths) {
    const segs = p.split('\\').flatMap((x) => (SEG[x] ?? x).split('\\'))
    let n = root
    segs.forEach((seg0, i) => {
      const leaf = i === segs.length - 1
      const seg = leaf && !seg0.startsWith('[') && !seg0.startsWith('Moduł') ? `[Narzędzia] ${seg0}` : seg0
      let k = n.kids.find((x) => x.label === seg)
      if (!k) n.kids.push((k = { label: seg, kids: [] }))
      n = k
    })
  }
  const key = (l: string) => l.replace(/^\[Narzędzia\] /, '')
  const out: { label: string; depth: number }[] = []
  const walk = (n: N, d: number) => [...n.kids].sort((a, b) => key(a.label).localeCompare(key(b.label), 'pl')).forEach((k) => (out.push({ label: tag ? k.label : k.label.replace(/^\[Narzędzia\] /, ''), depth: d }), walk(k, d + 1)))
  walk(root, 0)
  return out
}
function TreeList({ items, bold }: { items: { label: string; depth: number }[]; bold?: boolean }) {
  return (
    <div className={`rw-tree ${bold ? 'b' : ''}`} role="tree">
      {items.map((x, i) => {
        const parent = items[i + 1]?.depth > x.depth
        return (
          <div key={`${i}-${x.label}`} role="treeitem" className="rw-tn" style={{ paddingLeft: 6 + x.depth * 22 }}>
            {!bold && <span className="rw-tw">{parent ? '\u25E2' : ''}</span>}
            {x.label}
          </div>
        )
      })}
    </div>
  )
}

const Btn = ({ children, onClick, disabled, primary }: { children: ReactNode; onClick?: () => void; disabled?: boolean; primary?: boolean }) => (
  <button className={`w-btn ${primary ? 'primary' : ''}`} onClick={onClick} disabled={disabled}>
    {children}
  </button>
)

const Warn = ({ children }: { children: ReactNode }) => (
  <div className="sv-warn" role="alert">
    <IcWarn size={16} />
    <span>{children}</span>
  </div>
)

function Check({ on, onChange, disabled, children, sub }: { on: boolean; onChange?: (v: boolean) => void; disabled?: boolean; children: ReactNode; sub?: number }) {
  return (
    <label className={`w-check ${disabled ? 'dis' : ''}`} style={sub ? { paddingLeft: sub * 18 } : undefined}>
      <input type="checkbox" checked={on} disabled={disabled} onChange={(e) => onChange?.(e.target.checked)} />
      <span>{children}</span>
    </label>
  )
}

// ---------------- Menedżer serwera (apps-server-sm.tsx) ----------------
export { ServerManager } from './apps-server-sm'

// ---------------- Kreator dodawania ról i funkcji ----------------
const TITLES: Record<string, string> = {
  start: 'Zanim rozpoczniesz',
  type: 'Wybieranie typu instalacji',
  server: 'Wybieranie serwera docelowego',
  roles: 'Wybieranie ról serwera',
  features: 'Wybieranie funkcji',
  confirm: 'Potwierdzanie opcji instalacji',
  results: 'Postęp instalacji',
}

export function AddRoles({ close }: WinProps) {
  const api = usePc()
  const st = api.state
  const v = srv(st)
  const host = st.hostname
  const [step, setStep] = useState('start')
  const [selRoles, setSelRoles] = useState<string[]>([])
  const [selFeat, setSelFeat] = useState<string[]>([])
  const [restart, setRestart] = useState(false)
  const [ask, setAsk] = useState<RoleDef | null>(null)
  const [askSvc, setAskSvc] = useState<{ role: RoleDef; svc: string } | null>(null)
  const [autoAsk, setAutoAsk] = useState(false)
  const [tools, setTools] = useState(true)
  const [info, setInfo] = useState('Wybierz rolę, aby wyświetlić jej opis.')
  const [pct, setPct] = useState(0)
  const [started, setStarted] = useState(false)
  const [done, setDone] = useState<string[]>([])
  const [skipStart, setSkipStart] = useState(false)
  const [openRoles, setOpenRoles] = useState<Record<string, boolean>>({})
  const [maxIdx, setMaxIdx] = useState(0)

  const installed = (id: string) => ALWAYS.includes(id) || v.roles.includes(id)
  const sortedRoles = [...ROLES].sort((a, b) => a.name.localeCompare(b.name, 'pl'))
  const introRoles = sortedRoles.filter((r) => selRoles.includes(r.id) && (r.intro || r.svc))
  const pages: [string, string][] = [
    ['start', 'Zanim rozpoczniesz'],
    ['type', 'Typ instalacji'],
    ['server', 'Wybieranie serwera'],
    ['roles', 'Role serwera'],
    ['features', 'Funkcje'],
    ...introRoles.flatMap((r): [string, string][] => [...(r.intro ? [[`r:${r.id}`, r.introTitle ?? r.name] as [string, string]] : []), ...(r.svc ? [[`rs:${r.id}`, 'Usługi ról'] as [string, string]] : [])]),
    ['confirm', 'Potwierdzenie'],
    ['results', 'Wyniki'],
  ]
  const idx = pages.findIndex((p) => p[0] === step)
  const go = (id: string) => {
    const i = pages.findIndex((p) => p[0] === id)
    setMaxIdx((m) => Math.max(m, i))
    setStep(id)
  }
  const needIp = selRoles.some((r) => ['DHCP', 'DNS', 'ADDS'].includes(r)) && hasDynamicIp(st)
  const allSelRoleNames = sortedRoles.flatMap((r) => (selRoles.includes(r.id) ? [r.name, ...(r.sub ?? []).filter((q) => selRoles.includes(q.id)).map((q) => q.name)] : (r.sub ?? []).filter((q) => selRoles.includes(q.id)).map((q) => q.name)))

  useEffect(() => {
    if (!started || pct >= 100) return
    const t = window.setInterval(() => setPct((p) => Math.min(100, p + 8)), 170)
    return () => window.clearInterval(t)
  }, [started, pct])

  /** a role (with the default services of the role when it has a "Usługi ról" page) */
  const addRole = (r: RoleDef, tools: boolean) => {
    const defs = r.svc ? (r.sub ?? []).filter((x) => x.def && !installed(x.id)).map((x) => x.id) : []
    setSelRoles((cur) => uniq([...cur, r.id, ...defs]))
    if (tools) setSelFeat((cur) => uniq([...cur, ...(r.req ?? []).map((q) => q.id)]))
  }
  const toggleRole = (id: string) => {
    if (installed(id) || id === 'FS-FileServer-grp') return
    const r = roleOf(id)
    if (selRoles.includes(id)) return setSelRoles(selRoles.filter((x) => x !== id && !(r?.svc && r.sub?.some((q) => q.id === x))))
    if (r?.req && id !== 'RAS' && !r.req.every((q) => v.features.includes(q.id))) return setAsk(r)
    if (r?.svc) return addRole(r, false)
    setSelRoles([...selRoles, id])
  }
  /** the services of a role on its "Wybieranie usług ról" page; a group header carries the entries below it */
  const subtree = (r: RoleDef, id: string) => {
    const list = r.sub ?? []
    const i = list.findIndex((x) => x.id === id)
    const out = [id]
    for (let k = i + 1; k < list.length && list[k].indent > list[i].indent; k++) out.push(list[k].id)
    return list[i]?.group ? out : [id]
  }
  const toggleSvc = (r: RoleDef, id: string) => {
    if (installed(id)) return
    const tree = subtree(r, id)
    if (selRoles.includes(id)) {
      const gone = new Set([...tree, ...(r.sub ?? []).filter((q) => q.needs?.includes(id)).map((q) => q.id)])
      return setSelRoles(selRoles.filter((x) => !gone.has(x)))
    }
    const sub = r.sub!.find((q) => q.id === id)!
    if (sub.needs?.some((n) => n === 'IIS') && !installed('IIS') && !selRoles.includes('IIS')) return setAskSvc({ role: r, svc: id })
    const need = (sub.needs ?? []).filter((n) => n !== 'IIS')
    setSelRoles((cur) => uniq([...cur, r.id, ...tree, ...need]))
  }
  const acceptSvc = () => {
    if (!askSvc) return
    const { role, svc } = askSvc
    const sub = role.sub!.find((q) => q.id === svc)!
    const iis = roleOf('IIS')!
    const defs = (iis.sub ?? []).filter((x) => x.def).map((x) => x.id)
    setSelRoles((cur) => uniq([...cur, role.id, svc, ...(sub.needs ?? []).filter((n) => n !== 'IIS'), ...(sub.needs?.includes('IIS') && !installed('IIS') ? ['IIS', ...defs] : [])]))
    if (tools) setSelFeat((cur) => uniq([...cur, 'RSAT-RemoteAccess', ...(sub.needs?.includes('IIS') ? ['Web-Mgmt-Console'] : [])]))
    setAskSvc(null)
  }
  const install = () => {
    const toInstall = selRoles
    api.update((s0) => {
      // IIS creates C:\inetpub\wwwroot with the welcome page
      const s = toInstall.includes('IIS') && !hasRole(s0, 'IIS') ? { ...mkdirs(s0, 'C:\\inetpub\\wwwroot'), files: { ...(s0.files ?? {}), ...(readFile(s0, 'C:\\inetpub\\wwwroot\\iisstart.htm') === null ? { 'C:\\inetpub\\wwwroot\\iisstart.htm': IIS_START_HTM } : {}) } } : s0
      return withSrv(s, (x) => ({
        ...x,
        roles: uniq([...x.roles, ...toInstall]),
        features: uniq([...x.features, ...selFeat]),
        pending: uniq([...x.pending, ...(toInstall.includes('ADDS') && !x.domain ? ['ADDS'] : []), ...(toInstall.includes('DHCP') && !x.dhcp?.authorized ? ['DHCP'] : []), ...(toInstall.includes('RAS') && !x.rras?.configured ? ['RAS'] : [])]),
      }))
    })
    setDone([...allSelRoleNames, ...selFeat.map(featureName).map((n) => n.split('\\').pop() as string)])
    setStarted(true)
    setStep('results')
    if (toInstall.includes('HYPERV') && restart) window.setTimeout(() => api.restart(), 3600)
  }

  const next = () => go(pages[Math.min(pages.length - 1, idx + 1)][0])
  const back = () => go(pages[Math.max(0, idx - 1)][0])
  const finished = started && pct >= 100
  const pendingNow = [...(selRoles.includes('ADDS') && !v.domain ? ['ADDS'] : []), ...(selRoles.includes('DHCP') ? ['DHCP'] : []), ...(selRoles.includes('RAS') ? ['RAS'] : [])]
  const footer = (
    <>
      <Btn onClick={back} disabled={idx === 0 || step === 'results'}>
        &lt; Wstecz
      </Btn>
      <Btn onClick={next} disabled={step === 'confirm' || step === 'results'} primary={step !== 'confirm' && step !== 'results'}>
        Dalej &gt;
      </Btn>
      <Btn primary={step === 'confirm'} onClick={install} disabled={step !== 'confirm' || (!selRoles.length && !selFeat.length)}>
        Zainstaluj
      </Btn>
      <Btn onClick={close}>{step === 'results' ? 'Zamknij' : 'Anuluj'}</Btn>
    </>
  )
  const title = step.startsWith('rs:') ? 'Wybieranie usług ról' : step.startsWith('r:') ? (roleOf(step.slice(2))?.introTitle ?? roleOf(step.slice(2))?.name ?? '') : TITLES[step]
  // what will be installed, as the tree on the confirmation / progress pages
  const summary = (() => {
    const feat = toolTree(selFeat.map(featureName), false)
    const roleRows = sortedRoles.flatMap((r) => {
      const subs = (r.sub ?? []).filter((q) => selRoles.includes(q.id) && !q.group)
      if (!selRoles.includes(r.id) && !subs.length) return []
      return [{ label: r.name, depth: 0 }, ...subs.map((q) => ({ label: q.name, depth: Math.max(1, q.indent) }))]
    })
    // top-level entries sorted like Windows does: tools tree, roles and features by name
    const blocks: { label: string; depth: number }[][] = []
    for (const x of [...feat, ...roleRows]) {
      if (x.depth === 0) blocks.push([x])
      else blocks[blocks.length - 1]?.push(x)
    }
    return blocks.sort((a, b) => a[0].label.localeCompare(b[0].label, 'pl')).flat()
  })()
  const roleRow = (r: { id: string; name: string; desc: string; indent: number }, kids: boolean, open: boolean, toggle: () => void, onTick: () => void, shown: string) => {
    const inst = installed(r.id) || r.id === 'FS-FileServer-grp'
    const part = r.id === 'FS' && !selRoles.includes('FS')
    const on = inst || selRoles.includes(r.id)
    return (
      <div key={r.id} role="treeitem" aria-expanded={kids ? open : undefined} aria-selected={info === r.desc} className={`rw-row ${info === r.desc ? 'sel' : ''}`} style={{ paddingLeft: 4 + r.indent * 18 }} onMouseDown={() => setInfo(r.desc)}>
        <span className="rw-exp" onClick={kids ? toggle : undefined}>
          {kids ? (open ? '◢' : '▷') : ''}
        </span>
        <span className={`rw-cb ${part ? 'part' : on ? 'on' : ''} ${installed(r.id) || r.id === 'FS-FileServer-grp' ? 'dis' : ''}`} role="checkbox" aria-checked={part ? 'mixed' : on} aria-label={shown} tabIndex={0} onClick={onTick} onKeyDown={(e) => (e.key === ' ' || e.key === 'Enter') && (e.preventDefault(), onTick())} />
        <span className="rw-lbl" onClick={api.compact ? onTick : undefined} onDoubleClick={onTick}>
          {shown}
        </span>
      </div>
    )
  }

  return (
    <>
      <Wiz
        title={title}
        steps={pages.map(([id, l]): [string, string] => [id, id === 'r:ADDS' ? 'Usługi AD DS' : l])}
        cur={step}
        host={host}
        footer={footer}
        onStep={go}
        enabled={(id, i) => (step === 'results' ? false : id !== 'results' && (i <= maxIdx || i <= (idx < 2 ? 2 : idx === 2 ? 4 : Math.max(4, idx + 1)) ) && (id !== 'confirm' || maxIdx >= pages.findIndex((p) => p[0] === 'features')))}
      >
        {step === 'start' && (
          <div className="sv-text rw-p">
            <p>Ten kreator pomaga zainstalować role, usługi ról lub funkcje. Użytkownik określa role, usługi ról lub funkcje do zainstalowania w zależności od potrzeb organizacji w zakresie przetwarzania danych, takich jak udostępnianie dokumentów lub hostowanie witryny sieci Web.</p>
            <p className="rw-tight">Aby usunąć role, usługi ról lub funkcje:</p>
            <p>
              <span className="sv-link-static rw-link">Uruchom Kreatora usuwania ról i funkcji</span>
            </p>
            <p className="rw-tight">Przed kontynuowaniem sprawdź, czy ukończono wykonywanie następujących zadań:</p>
            <ul>
              <li>Konto administratora ma silne hasło</li>
              <li>Ustawienia sieciowe (np. statyczny adres IP) są skonfigurowane</li>
              <li>Zainstalowane są najnowsze aktualizacje zabezpieczeń z witryny Windows Update</li>
            </ul>
            <p>Jeśli musisz sprawdzić, czy dowolne z poprzednich wymagań wstępnych zostało spełnione, zamknij kreatora, wykonaj odpowiednie czynności, i ponownie uruchom kreatora.</p>
            <p>Aby kontynuować, kliknij przycisk Dalej.</p>
            <div className="rw-bottom">
              <Check on={skipStart} onChange={setSkipStart}>
                Pomiń tę stronę domyślnie
              </Check>
            </div>
          </div>
        )}
        {step === 'type' && (
          <div className="sv-text rw-p">
            <p>Wybierz typ instalacji. Role i funkcje mogą zostać zainstalowane na działającym komputerze fizycznym, na maszynie wirtualnej lub na wirtualnym dysku twardym (VHD) w trybie offline.</p>
            <label className="w-radio rw-radio">
              <input type="radio" name="it" checked readOnly /> <b>Instalacja oparta na rolach lub oparta na funkcjach</b>
            </label>
            <p className="rw-under">Skonfiguruj pojedynczy serwer, dodając do niego role, usługi ról i funkcje.</p>
            <label className="w-radio rw-radio">
              <input type="radio" name="it" disabled /> <b>Instalacja usług pulpitu zdalnego</b>
            </label>
            <p className="rw-under">Zainstaluj wymagane usługi roli Infrastruktura pulpitu wirtualnego, aby utworzyć wdrożenie pulpitów oparte na maszynach wirtualnych lub sesjach.</p>
          </div>
        )}
        {step === 'server' && (
          <div className="sv-text rw-p">
            <p>Wybierz serwer lub wirtualny dysk twardy, na którym mają zostać zainstalowane role i funkcje.</p>
            <label className="w-radio rw-radio">
              <input type="radio" name="sv" checked readOnly /> Wybierz serwer z puli serwerów
            </label>
            <label className="w-radio rw-radio">
              <input type="radio" name="sv" disabled /> Wybierz wirtualny dysk twardy
            </label>
            <b className="rw-h">Pula serwerów</b>
            <div className="rw-pool">
              <div className="rw-filter">
                <span>Filtr:</span>
                <input aria-label="Filtr" />
              </div>
              <table className="rw-tbl">
                <thead>
                  <tr>
                    <th>Nazwa</th>
                    <th>Adres IP</th>
                    <th>System operacyjny</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="sel">
                    <td>{host.toUpperCase()}</td>
                    <td>{st.adapters.map((a) => a.lease?.ip || a.ip).filter(Boolean).join(',') || '169.254.0.10'}</td>
                    <td>{OS_NAME}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="rw-small">Liczba znalezionych komputerów: 1</p>
            <p className="rw-small">Na tej stronie są wyświetlane serwery z systemem Windows Server 2012 lub nowszą wersją systemu Windows Server, które zostały dodane przy użyciu polecenia Dodaj serwery w Menedżerze serwera. Obiekty wirtualne klastra, serwery w trybie offline i nowo dodane serwery, dla których zbieranie danych nie zostało jeszcze ukończone, nie są wyświetlane.</p>
          </div>
        )}
        {step === 'roles' && (
          <div className="rw-split">
            <div className="rw-col">
              <p>Wybierz jedną lub więcej ról do zainstalowania na wybranym serwerze.</p>
              <b className="rw-h">Role</b>
              <div className="rw-box" role="tree" aria-label="Role">
                {sortedRoles.map((r) => {
                  const kids = !r.svc && !!r.sub?.length
                  const open = !!openRoles[r.id]
                  const cnt = 2 + (r.sub ?? []).filter((s) => !s.def && installed(s.id)).length
                  const shown = r.id === 'FS' ? `${r.name} (Zainstalowano ${cnt} z 12)` : installed(r.id) ? `${r.name} (Zainstalowano)` : r.name
                  return (
                    <div key={r.id}>
                      {roleRow({ id: r.id, name: r.name, desc: r.desc, indent: 0 }, kids, open, () => setOpenRoles((o) => ({ ...o, [r.id]: !open })), () => toggleRole(r.id), shown)}
                      {kids &&
                        open &&
                        (r.sub ?? []).map((q) => {
                          const qk = (r.sub ?? []).some((x, i, arr) => arr[i - 1]?.id === q.id && x.indent > q.indent)
                          const qo = openRoles[q.id] !== false
                          const parent = [...(r.sub ?? [])].slice(0, (r.sub ?? []).indexOf(q)).reverse().find((x) => x.indent < q.indent)
                          if (parent && openRoles[parent.id] === false) return null
                          return roleRow(q, qk, qo, () => setOpenRoles((o) => ({ ...o, [q.id]: !qo })), () => toggleRole(q.id), installed(q.id) || q.id === 'FS-FileServer-grp' ? `${q.name.replace(' (zainstalowane)', '')} (Zainstalowano)` : q.name)
                        })}
                    </div>
                  )
                })}
              </div>
            </div>
            <aside className="rw-desc">
              <b className="rw-h">Opis</b>
              <p>{info}</p>
            </aside>
          </div>
        )}
        {step === 'features' && (
          <div className="rw-split">
            <div className="rw-col">
              <p>Wybierz jedną lub więcej funkcji do zainstalowania na wybranym serwerze.</p>
              <b className="rw-h">Funkcje</b>
              <div className="rw-box" role="tree" aria-label="Funkcje">
                {FEATURES.map((f, i) => {
                  const inst = v.features.includes(f.id)
                  const kids = FEATURES[i + 1]?.indent ? (FEATURES[i + 1].indent ?? 0) > (f.indent ?? 0) : false
                  const on = inst || selFeat.includes(f.id)
                  const tick = () => !inst && setSelFeat(on ? selFeat.filter((x) => x !== f.id) : [...selFeat, f.id])
                  return (
                    <div key={f.id} role="treeitem" className={`rw-row ${info === f.desc ? 'sel' : ''}`} style={{ paddingLeft: 4 + (f.indent ?? 0) * 18 }} onMouseDown={() => setInfo(f.desc)}>
                      <span className="rw-exp">{kids || f.id.startsWith('NET-Framework-45') ? '▷' : ''}</span>
                      <span className={`rw-cb ${f.id === 'NET-Framework-45' && !on ? 'part' : on ? 'on' : ''} ${inst ? 'dis' : ''}`} role="checkbox" aria-checked={on} aria-label={f.name} tabIndex={0} onClick={tick} onKeyDown={(e) => (e.key === ' ' || e.key === 'Enter') && (e.preventDefault(), tick())} />
                      <span className="rw-lbl" onClick={api.compact ? tick : undefined} onDoubleClick={tick}>
                        {f.name}
                        {inst ? ' (Zainstalowano)' : ''}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
            <aside className="rw-desc">
              <b className="rw-h">Opis</b>
              <p>{info}</p>
            </aside>
          </div>
        )}
        {step.startsWith('rs:') &&
          (() => {
            const r = roleOf(step.slice(3))!
            return (
              <div className="rw-split">
                <div className="rw-col">
                  <p>Wybierz usługi ról do zainstalowania dla roli {r.name}.</p>
                  <b className="rw-h">Usługi ról</b>
                  <div className="rw-box" role="tree" aria-label="Usługi ról">
                    {(r.sub ?? []).map((q, i, arr) => {
                      const on = installed(q.id) || selRoles.includes(q.id)
                      const kids = (arr[i + 1]?.indent ?? 0) > q.indent
                      const tick = () => toggleSvc(r, q.id)
                      return (
                        <div key={q.id} role="treeitem" className={`rw-row ${info === q.desc ? 'sel' : ''}`} style={{ paddingLeft: 4 + q.indent * 18 }} onMouseDown={() => setInfo(q.desc)}>
                          <span className="rw-exp">{kids ? '◢' : ''}</span>
                          <span className={`rw-cb ${on ? 'on' : ''} ${installed(q.id) ? 'dis' : ''}`} role="checkbox" aria-checked={on} aria-label={q.name} tabIndex={0} onClick={tick} onKeyDown={(e) => (e.key === ' ' || e.key === 'Enter') && (e.preventDefault(), tick())} />
                          <span className="rw-lbl" onClick={api.compact ? tick : undefined} onDoubleClick={tick}>
                            {q.name}
                            {installed(q.id) ? ' (Zainstalowano)' : ''}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                </div>
                <aside className="rw-desc">
                  <b className="rw-h">Opis</b>
                  <p>{info}</p>
                </aside>
              </div>
            )
          })()}
        {step.startsWith('r:') && (
          <div className="sv-text rw-p">
            {roleOf(step.slice(2))?.intro?.map((p, i) => <p key={i}>{p}</p>)}
            {['DHCP', 'DNS', 'ADDS'].includes(step.slice(2)) && hasDynamicIp(st) && <Warn>{STATIC_IP_WARN}</Warn>}
            {['DHCP', 'DNS', 'ADDS'].includes(step.slice(2)) && hasDynamicIp(st) && (
              <button className="sv-link" onClick={() => api.open('control', 'ncpa')}>
                Otwórz Połączenia sieciowe, aby ustawić statyczny adres IP
              </button>
            )}
          </div>
        )}
        {step === 'confirm' && (
          <div className="sv-text rw-p rw-flex">
            <p>Aby zainstalować następujące role, usługi ról lub funkcje na wybranym serwerze, kliknij przycisk Zainstaluj.</p>
            <Check on={restart} onChange={(x) => (x ? setAutoAsk(true) : setRestart(false))}>
              Automatycznie uruchom ponownie serwer docelowy, jeśli będzie to potrzebne
            </Check>
            <p className="rw-small">Funkcje opcjonalne (np. narzędzia administracyjne) mogą być wyświetlane na tej stronie, ponieważ zostały wybrane automatycznie. Jeśli nie chcesz instalować tych funkcji opcjonalnych, kliknij polecenie Wstecz, aby wyczyścić ich pola wyboru.</p>
            <div className="rw-sum">{summary.length ? <TreeList items={summary} bold /> : <p className="rw-none">Nie wybrano żadnych ról ani funkcji.</p>}</div>
            {pendingNow.length > 0 && (
              <p className="rw-small">
                <IcWarn size={14} /> Po instalacji wymagana będzie konfiguracja ({pendingNow.includes('ADDS') ? 'AD DS' : pendingNow.includes('DHCP') ? 'DHCP' : 'RAS'}) — zobacz Powiadomienia w Menedżerze serwera.
              </p>
            )}
            {needIp && <Warn>{STATIC_IP_WARN}</Warn>}
            <p className="rw-links">
              <span className="sv-link-static rw-link">Eksportuj ustawienia konfiguracji</span>
              <span className="sv-link-static rw-link">Określanie alternatywnej ścieżki źródłowej</span>
            </p>
          </div>
        )}
        {step === 'results' && (
          <div className="sv-text rw-p rw-flex">
            <p>Wyświetlanie postępu instalacji</p>
            <div className="rw-prog">
              <IcInfo size={18} />
              <div>
                <span>{finished ? (pendingNow.length ? `Instalacja funkcji` : 'Instalacja funkcji') : 'Rozpoczynanie instalacji'}</span>
                <div className="sv-bar rw-bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                  <i style={{ width: `${pct}%` }} />
                </div>
                {finished && <span className="rw-small">{pendingNow.length ? `Wymagana konfiguracja. Instalacja na serwerze ${host} powiodła się.` : `Instalacja na serwerze ${host} powiodła się.`}</span>}
              </div>
            </div>
            <div className="rw-sum">
              {finished || started ? <TreeList items={summary.length ? summary : done.map((n) => ({ label: n, depth: 0 }))} bold /> : null}
              {finished && pendingNow.length > 0 && (
                <div className="rw-post">
                  {pendingNow.includes('ADDS') && (
                    <button
                      className="sv-link"
                      onClick={() => {
                        api.open('srvpromote')
                        close()
                      }}
                    >
                      Podnieś poziom tego serwera do poziomu kontrolera domeny
                    </button>
                  )}
                  {pendingNow.includes('DHCP') && (
                    <button
                      className="sv-link"
                      onClick={() => {
                        api.open('srvdhcpcfg')
                        close()
                      }}
                    >
                      Dokończ konfigurację serwera DHCP
                    </button>
                  )}
                  {pendingNow.includes('RAS') && (
                    <button
                      className="sv-link"
                      onClick={() => {
                        api.open('rrasgs')
                        close()
                      }}
                    >
                      Otwórz Kreatora wprowadzenia
                    </button>
                  )}
                </div>
              )}
            </div>
            <p className="rw-small">Ten kreator może zostać zamknięty bez przerywania uruchomionych zadań. Aby wyświetlić postęp zadania lub ponownie otworzyć tę stronę, kliknij przycisk Powiadomienia na pasku poleceń, a następnie kliknij pozycję Szczegóły zadania.</p>
            <p className="rw-links">
              <span className="sv-link-static rw-link">Eksportuj ustawienia konfiguracji</span>
            </p>
          </div>
        )}
      </Wiz>
      {autoAsk && (
        <SvModal
          title="Kreator dodawania ról i funkcji"
          buttons={
            <>
              <Btn primary onClick={() => (setRestart(true), setAutoAsk(false))}>
                Tak
              </Btn>
              <Btn onClick={() => setAutoAsk(false)}>Nie</Btn>
            </>
          }
        >
          <div className="rw-ask">
            <IcWarn size={32} />
            <p>Jeśli jest wymagane ponowne uruchomienie, ten serwer zostanie automatycznie ponownie uruchomiony bez dodatkowych powiadomień. Czy chcesz zezwolić na automatyczne ponowne uruchamianie?</p>
          </div>
        </SvModal>
      )}
      {askSvc && (
        <AddFeaturesDlg
          title={`Czy dodać funkcje wymagane przez funkcję ${askSvc.role.sub!.find((q) => q.id === askSvc.svc)!.name}?`}
          text={`Nie można zainstalować funkcji ${askSvc.role.sub!.find((q) => q.id === askSvc.svc)!.name}, jeśli nie zostaną zainstalowane również następujące usługi ról lub funkcje.`}
          items={[
            { label: 'Narzędzia administracji zdalnej serwera', depth: 0 },
            { label: 'Narzędzia do administrowania rolami', depth: 1 },
            { label: 'Narzędzia do zarządzania dostępem zdalnym', depth: 2 },
            { label: '[Narzędzia] Graficzny interfejs i narzędzia wiersza polecenia dostępu zdalnego', depth: 3 },
            { label: '[Narzędzia] Moduł dostępu zdalnego dla programu Windows PowerShell', depth: 3 },
            { label: askSvc.role.name, depth: 0 },
            { label: 'DirectAccess i VPN (RAS)', depth: 1 },
            { label: 'Serwer sieci Web (IIS)', depth: 0 },
            { label: 'Narzędzia zarządzania', depth: 1 },
            { label: '[Narzędzia] Konsola zarządzania usługami IIS', depth: 2 },
          ]}
          tools={tools}
          setTools={setTools}
          onOk={acceptSvc}
          onCancel={() => setAskSvc(null)}
        />
      )}
      {ask && (
        <AddFeaturesDlg
          title={`Czy dodać funkcje wymagane przez funkcję ${ask.name}?`}
          text={ask.id === 'ADDS' ? `Nie można zainstalować funkcji ${ask.name}, jeśli nie zostaną zainstalowane również następujące usługi ról lub funkcje.` : 'Do zarządzania tą funkcją są potrzebne poniżej wymienione narzędzia, które nie są zainstalowane na tym samym serwerze.'}
          items={toolTree((ask.req ?? []).map((q) => q.name), true)}
          tools={tools}
          setTools={setTools}
          onOk={() => {
            addRole(ask, tools)
            setAsk(null)
          }}
          onCancel={() => setAsk(null)}
        />
      )}
    </>
  )
}

/** "Czy dodać funkcje wymagane przez…" — the small window of the roles wizard */
function AddFeaturesDlg({ title, text, items, tools, setTools, onOk, onCancel }: { title: string; text: string; items: { label: string; depth: number }[]; tools: boolean; setTools: (v: boolean) => void; onOk: () => void; onCancel: () => void }) {
  return (
    <div className="w-modal-veil">
      <div className="w-msg rw-add" role="dialog" aria-label="Kreator dodawania ról i funkcji" onKeyDown={(e) => (e.key === 'Escape' ? onCancel() : undefined)}>
        <div className="w-msg-title">
          <span className="rw-add-t">
            <IcSrvMgr size={16} /> Kreator dodawania ról i funkcji
          </span>
          <button className="w-cap close" aria-label="Zamknij" onClick={onCancel}>
            <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
              <path d="M.5.5l9 9M9.5.5l-9 9" stroke="currentColor" strokeWidth="1.1" />
            </svg>
          </button>
        </div>
        <div className="rw-add-b">
          <h3>{title}</h3>
          <p>{text}</p>
          <TreeList items={items} />
          <Check on={tools} onChange={setTools}>
            Dołącz narzędzia do zarządzania (jeśli dotyczy)
          </Check>
        </div>
        <div className="w-msg-btns">
          <Btn primary onClick={onOk}>
            Dodaj funkcje
          </Btn>
          <Btn onClick={onCancel}>Anuluj</Btn>
        </div>
      </div>
    </div>
  )
}

// ---------------- Kreator konfiguracji usług domenowych Active Directory ----------------
const PROMOTE_STEPS: [string, string][] = [
  ['dep', 'Konfiguracja wdrożenia'],
  ['dc', 'Opcje kontrolera domeny'],
  ['dns', 'Opcje DNS'],
  ['extra', 'Opcje dodatkowe'],
  ['paths', 'Ścieżki'],
  ['review', 'Przeglądanie opcji'],
  ['prereq', 'Sprawdzanie wymagań wstępnych'],
  ['install', 'Instalacja'],
  ['results', 'Wyniki'],
]
const PROMOTE_TITLES: Record<string, string> = {
  dep: 'Konfiguracja wdrożenia',
  dc: 'Opcje kontrolera domeny',
  dns: 'Opcje DNS',
  extra: 'Opcje dodatkowe',
  paths: 'Ścieżki',
  review: 'Przeglądanie opcji',
  prereq: 'Sprawdzanie wymagań wstępnych',
  install: 'Instalacja',
}

export function Promote({ close }: WinProps) {
  const api = usePc()
  const st = api.state
  const v = srv(st)
  const host = st.hostname
  const [step, setStep] = useState('dep')
  const [name, setName] = useState('')
  const [level, setLevel] = useState(DOMAIN_LEVELS[4])
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [bios, setBios] = useState('')
  const [showErr, setShowErr] = useState(false)
  const [script, setScript] = useState(false)
  const [pct, setPct] = useState(0)
  const [prereq, setPrereq] = useState(false)
  const [msg, show] = useMsg()

  const nameErr = dnsNameError(name)
  const pwErr = !pw ? 'Wprowadź hasło trybu przywracania usług katalogowych (DSRM).' : pw !== pw2 ? 'Hasła nie są zgodne.' : passwordError(pw)
  const idx = PROMOTE_STEPS.findIndex((s) => s[0] === step)
  const nb = bios || netbiosOf(name)
  const dnsWarn = `Nie można utworzyć delegowania dla tego serwera DNS, ponieważ nie można odnaleźć autorytatywnej strefy nadrzędnej lub nie działa ona z serwerem DNS systemu Windows. Jeśli integrujesz się z istniejącą infrastrukturą DNS, powinieneś ręcznie utworzyć delegowanie do tego serwera DNS w strefie nadrzędnej, aby zapewnić niezawodne rozpoznawanie nazw spoza domeny „${name.trim()}”. W przeciwnym razie nie jest wymagane wykonywanie żadnych czynności.`

  useEffect(() => {
    if (step !== 'prereq') return
    setPrereq(false)
    const t = window.setTimeout(() => setPrereq(true), 1200)
    return () => window.clearTimeout(t)
  }, [step])
  useEffect(() => {
    if (step !== 'install') return
    if (pct >= 100) {
      const domainName = name.trim().toLowerCase()
      api.update((s) =>
        withSrv(s, (x) => ({
          ...x,
          roles: uniq([...x.roles, 'ADDS', 'DNS']),
          features: uniq([...x.features, 'RSAT-DNS-Server']),
          pending: x.pending.filter((p) => p !== 'ADDS'),
          domain: { name: domainName, netbios: nb, level },
          ad: initialAd(s.hostname),
        })),
      )
      setStep('results')
      return
    }
    const t = window.setInterval(() => setPct((p) => Math.min(100, p + 5)), 150)
    return () => window.clearInterval(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, pct])

  useEffect(() => {
    if (step !== 'results') return
    const t = window.setTimeout(() => api.restart(), 2600)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step])

  if (!v.roles.includes('ADDS'))
    return (
      <div className="sv-text pad">
        <Warn>Rola Usługi domenowe Active Directory nie jest zainstalowana na tym serwerze. Najpierw użyj Kreatora dodawania ról i funkcji.</Warn>
        <Btn onClick={close}>Zamknij</Btn>
      </div>
    )
  if (v.domain && step !== 'results' && step !== 'install')
    return (
      <div className="sv-text pad">
        <Warn>Ten serwer jest już kontrolerem domeny {v.domain.name}.</Warn>
        <Btn onClick={close}>Zamknij</Btn>
      </div>
    )

  const go = (to: string) => setStep(to)
  const nextStep = () => {
    if (step === 'dep' && nameErr) return setShowErr(true), void show('Kreator konfiguracji usług domenowych Active Directory', nameErr, 'error')
    if (step === 'dc' && pwErr) return setShowErr(true)
    setShowErr(false)
    if (step === 'dep') setBios(netbiosOf(name))
    go(PROMOTE_STEPS[idx + 1][0])
  }
  const ps = `#\n# Skrypt Windows PowerShell dla wdrożenia usług AD DS\n#\nImport-Module ADDSDeployment\nInstall-ADDSForest \`\n-CreateDnsDelegation:$false \`\n-DatabasePath "C:\\Windows\\NTDS" \`\n-DomainMode "WinThreshold" \`\n-DomainName "${name.trim()}" \`\n-DomainNetbiosName "${nb}" \`\n-ForestMode "WinThreshold" \`\n-InstallDns:$true \`\n-LogPath "C:\\Windows\\NTDS" \`\n-NoRebootOnCompletion:$false \`\n-SysvolPath "C:\\Windows\\SYSVOL" \`\n-Force:$true`
  const footer =
    step === 'install' || step === 'results' ? (
      <Btn onClick={close} disabled={step === 'install'}>
        Zamknij
      </Btn>
    ) : (
      <>
        <Btn onClick={() => go(PROMOTE_STEPS[Math.max(0, idx - 1)][0])} disabled={idx === 0}>
          &lt; Wstecz
        </Btn>
        <Btn onClick={nextStep} disabled={step === 'prereq'}>
          Dalej &gt;
        </Btn>
        <Btn
          primary
          disabled={step !== 'prereq' || !prereq}
          onClick={() => {
            setPct(0)
            go('install')
          }}
        >
          Zainstaluj
        </Btn>
        <Btn onClick={close}>Anuluj</Btn>
      </>
    )
  const pwField = (label: string, val: string, set: (s: string) => void, id: string) => (
    <label className="w-field row">
      {label}
      <input id={id} className="w-input" type="password" autoComplete="new-password" value={val} onChange={(e) => set(e.target.value)} />
    </label>
  )

  return (
    <>
      <Wiz title={PROMOTE_TITLES[step] ?? 'Wyniki'} steps={PROMOTE_STEPS} cur={step} host={host} footer={footer}>
        {step === 'dep' && (
          <div className="sv-text">
            <b className="sv-h">Wybierz operację wdrażania</b>
            <label className="w-radio sv-radio dis">
              <input type="radio" name="dep" disabled /> Dodaj kontroler domeny do istniejącej domeny
            </label>
            <label className="w-radio sv-radio dis">
              <input type="radio" name="dep" disabled /> Dodaj nową domenę do istniejącego lasu
            </label>
            <label className="w-radio sv-radio">
              <input type="radio" name="dep" checked readOnly /> Dodaj nowy las
            </label>
            <b className="sv-h">Określ informacje o domenie dla tej operacji</b>
            <label className="w-field row">
              Nazwa domeny głównej:
              <input id="promote-domain" className="w-input" value={name} onChange={(e) => setName(e.target.value)} autoCapitalize="off" spellCheck={false} placeholder="np. firma.local" />
            </label>
            {showErr && nameErr && <p className="sv-err">{nameErr}</p>}
          </div>
        )}
        {step === 'dc' && (
          <div className="sv-text">
            <b className="sv-h">Wybierz funkcjonalny poziom nowego lasu i domeny głównej</b>
            <label className="w-field row">
              Poziom funkcjonalności lasu:
              <select className="w-input" value={level} onChange={(e) => setLevel(e.target.value)}>
                {DOMAIN_LEVELS.map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </label>
            <label className="w-field row">
              Poziom funkcjonalności domeny:
              <select className="w-input" value={level} onChange={(e) => setLevel(e.target.value)}>
                {DOMAIN_LEVELS.map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </label>
            <b className="sv-h">Określ możliwości kontrolera domeny</b>
            <Check on disabled>
              Serwer DNS (Domain Name System)
            </Check>
            <Check on disabled>
              Wykaz globalny (GC)
            </Check>
            <Check on={false} disabled>
              Kontroler domeny tylko do odczytu (RODC)
            </Check>
            <b className="sv-h">Wpisz hasło trybu przywracania usług katalogowych (DSRM)</b>
            {pwField('Hasło:', pw, setPw, 'promote-pw')}
            {pwField('Potwierdź hasło:', pw2, setPw2, 'promote-pw2')}
            {showErr && pwErr && <p className="sv-err">{pwErr}</p>}
          </div>
        )}
        {step === 'dns' && (
          <div className="sv-text">
            <Warn>{dnsWarn}</Warn>
            <Check on={false} disabled>
              Utwórz delegowanie DNS
            </Check>
          </div>
        )}
        {step === 'extra' && (
          <div className="sv-text">
            <b className="sv-h">Sprawdź przypisaną nazwę domeny NetBIOS i w razie potrzeby zmień ją</b>
            <label className="w-field row">
              Nazwa domeny NetBIOS:
              <input id="promote-netbios" className="w-input" value={bios} maxLength={15} onChange={(e) => setBios(e.target.value.toUpperCase())} />
            </label>
          </div>
        )}
        {step === 'paths' && (
          <div className="sv-text">
            <b className="sv-h">Określ lokalizację bazy danych AD DS, plików dziennika i folderu SYSVOL</b>
            {[
              ['Folder bazy danych:', 'C:\\Windows\\NTDS'],
              ['Folder plików dziennika:', 'C:\\Windows\\NTDS'],
              ['Folder SYSVOL:', 'C:\\Windows\\SYSVOL'],
            ].map(([l, val]) => (
              <label key={l} className="w-field row">
                {l}
                <input className="w-input" defaultValue={val} />
              </label>
            ))}
          </div>
        )}
        {step === 'review' && (
          <div className="sv-text">
            <p>Przejrzyj wybrane opcje:</p>
            <div className="sv-review">
              <p>Skonfiguruj ten serwer jako pierwszy kontroler domeny Active Directory w nowym lesie.</p>
              <p>Nowa nazwa domeny to „{name.trim()}”. Jest to także nazwa nowego lasu.</p>
              <p>Nazwa NetBIOS domeny: {nb}</p>
              <p>Poziom funkcjonalności lasu: {level}</p>
              <p>Poziom funkcjonalności domeny: {level}</p>
              <p>Dodatkowe opcje:</p>
              <p>Wykaz globalny: Tak</p>
              <p>Serwer DNS: Tak</p>
              <p>Utwórz delegowanie DNS: Nie</p>
              <p>Lokalizacja bazy danych: C:\Windows\NTDS</p>
              <p>Lokalizacja plików dziennika: C:\Windows\NTDS</p>
              <p>Lokalizacja SYSVOL: C:\Windows\SYSVOL</p>
              <p>Serwer DNS będzie skonfigurowany do przekazywania zapytań.</p>
            </div>
            <Btn onClick={() => setScript((s) => !s)}>Wyświetl skrypt</Btn>
            {script && <textarea className="w-input sv-script" readOnly value={ps} aria-label="Skrypt PowerShell" />}
          </div>
        )}
        {step === 'prereq' && (
          <div className="sv-text">
            {!prereq ? (
              <p>Trwa sprawdzanie wymagań wstępnych…</p>
            ) : (
              <>
                <p>
                  <IcCheck size={14} /> Wszystkie testy wymagań wstępnych zakończyły się pomyślnie. Kliknij przycisk Zainstaluj, aby rozpocząć instalację.
                </p>
                <p className="sv-sub">Wyświetl wyniki</p>
                {hasDynamicIp(st) && <Warn>{STATIC_IP_WARN}</Warn>}
                <Warn>Nie można utworzyć delegowania dla tego serwera DNS, ponieważ nie można odnaleźć autorytatywnej strefy nadrzędnej.</Warn>
                <Warn>Lokalne konto Administrator stanie się kontem administratora domeny. Hasło tego konta nie zostanie zmienione.</Warn>
                <Warn>Kontrolery domeny z systemem Windows Server 2022 domyślnie wymagają bezpieczniejszych algorytmów kryptograficznych niż w starszych wersjach.</Warn>
              </>
            )}
          </div>
        )}
        {(step === 'install' || step === 'results') && (
          <div className="sv-text">
            <p>Postęp konfiguracji usług AD DS:</p>
            <div className="sv-bar" role="progressbar" aria-valuenow={pct}>
              <i style={{ width: `${pct}%` }} />
            </div>
            <p className="sv-sub">{pct < 35 ? 'Trwa sprawdzanie konfiguracji…' : pct < 70 ? 'Tworzenie i konfigurowanie bazy danych katalogu…' : pct < 100 ? 'Konfigurowanie serwera DNS…' : 'Operacja zakończona.'}</p>
            {step === 'results' && (
              <Warn>
                Za chwilę zostaniesz wylogowany. Serwer {host} zostanie automatycznie uruchomiony ponownie, a domena „{name.trim().toLowerCase()}” będzie gotowa. Zaloguj się jako {nb}\Administrator.
              </Warn>
            )}
          </div>
        )}
      </Wiz>
      {msg}
    </>
  )
}

// ---------------- DHCP: konfiguracja po instalacji ----------------
export function DhcpPostInstall({ close }: WinProps) {
  const api = usePc()
  const st = api.state
  const host = st.hostname
  const [step, setStep] = useState(0)
  const [skip, setSkip] = useState(false)
  const steps: [string, string][] = [
    ['0', 'Opis'],
    ['1', 'Autoryzacja'],
    ['2', 'Podsumowanie'],
  ]
  const commit = () => {
    api.update((s) => withSrv(s, (x) => ({ ...x, dhcp: { authorized: !skip, scopes: x.dhcp?.scopes ?? [] }, pending: x.pending.filter((p) => p !== 'DHCP'), roles: uniq([...x.roles, 'DHCP']) })))
    setStep(2)
  }
  const dom = srv(st).domain
  return (
    <Wiz
      title={['Opis', 'Autoryzacja', 'Podsumowanie'][step]}
      steps={steps}
      cur={String(step)}
      host={host}
      footer={
        step === 2 ? (
          <Btn primary onClick={close}>
            Zamknij
          </Btn>
        ) : (
          <>
            <Btn onClick={() => setStep(0)} disabled={step === 0}>
              &lt; Wstecz
            </Btn>
            <Btn onClick={() => setStep(1)} disabled={step === 1}>
              Dalej &gt;
            </Btn>
            <Btn primary onClick={commit} disabled={step !== 1}>
              Zatwierdź
            </Btn>
            <Btn onClick={close}>Anuluj</Btn>
          </>
        )
      }
    >
      {step === 0 && (
        <div className="sv-text">
          <p>Poniższe kroki zostaną wykonane w celu ukończenia konfiguracji serwera DHCP:</p>
          <ul>
            <li>Utworzenie następujących grup zabezpieczeń do delegowania administrowania serwerem DHCP: Administratorzy DHCP, Użytkownicy DHCP.</li>
            <li>Autoryzowanie serwera DHCP na komputerze docelowym (jeśli dotyczy).</li>
          </ul>
        </div>
      )}
      {step === 1 && (
        <div className="sv-text">
          <p>Określ poświadczenia, które mają zostać użyte do autoryzowania tego serwera DHCP w usłudze Active Directory.</p>
          <label className="w-radio sv-radio">
            <input type="radio" name="au" checked={!skip} onChange={() => setSkip(false)} /> Użyj poświadczeń użytkownika: <b>{dom ? `${dom.netbios}\\Administrator` : `${host}\\Administrator`}</b>
          </label>
          <label className="w-radio sv-radio">
            <input type="radio" name="au" checked={skip} onChange={() => setSkip(true)} /> Pomiń autoryzację w usłudze AD
          </label>
          {!dom && <Warn>Ten serwer nie jest członkiem domeny Active Directory — autoryzacja nie jest wymagana (serwer DHCP działa jako samodzielny).</Warn>}
        </div>
      )}
      {step === 2 && (
        <div className="sv-text">
          <p>
            <IcCheck size={14} /> Utworzono grupy zabezpieczeń „Administratorzy DHCP” i „Użytkownicy DHCP”.
          </p>
          <p>{skip || !dom ? <IcInfo size={14} /> : <IcShield size={14} ok />} {skip ? 'Pominięto autoryzację serwera DHCP w usłudze AD.' : dom ? `Serwer DHCP ${host} został autoryzowany w usłudze Active Directory.` : 'Autoryzacja nie była wymagana.'}</p>
          <p className="sv-sub">Konfiguracja po wdrożeniu została ukończona.</p>
        </div>
      )}
    </Wiz>
  )
}

export { Group }
