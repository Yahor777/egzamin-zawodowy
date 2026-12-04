// Windows Server 2022 consoles: Użytkownicy i komputery usługi Active Directory, DHCP, pustą przystawkę MMC.
import { useState, type ReactNode } from 'react'
import { ipToInt, maskToPrefix, networkOf, prefixToMask, type AdGroup, type DhcpScope } from '../net'
import { Mmc } from './apps-sys'
import { SvModal } from './apps-server'
import { IcCheck, IcMgmt, IcWarn } from './icons'
import { fmtLease, scopeError } from './server'
import { IpInput, type WinProps } from './ui'


export type { Node } from './mmc-frame'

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

// ---------------- Active Directory Users and Computers: apps-aduc.tsx ----------------
export { Aduc } from './apps-aduc'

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

export function NewScope({ hostDomain, existing, onClose, onOk }: { hostDomain: string; existing: DhcpScope[]; onClose: () => void; onOk: (s: DhcpScope) => void }) {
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
