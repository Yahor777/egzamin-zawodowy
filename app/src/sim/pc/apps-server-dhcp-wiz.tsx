// DHCP: Kreator nowych zakresów (IPv4 → Nowy zakres...) — every page as in Windows Server 2022 (Wizard 97 layout).
import { useState } from 'react'
import { ipToInt, maskToPrefix, networkOf, prefixToMask, type DhcpScope } from '../net'
import { scopeError } from './server'
import { IpInput, type useMsg } from './ui'
import { Radio } from './sv-common'
import { WsListBox, WsRow, WsSpin, WsWizard } from './ws-ui'

type Show = ReturnType<typeof useMsg>[1]
const T = 'Kreator nowych zakresów'
/** classful default prefix, like the wizard fills "Długość" after the start address */
const classPrefix = (ip: string) => {
  const a = Number(ip.split('.')[0])
  return a < 128 ? 8 : a < 192 ? 16 : 24
}
const exclLabel = (e: { start: string; end: string }) => (e.start === e.end ? `Adres ${e.start}` : `${e.start} do ${e.end}`)

function IpList({ items, setItems, sel, setSel, height = 90, label }: { items: string[]; setItems: (v: string[]) => void; sel: string | null; setSel: (v: string | null) => void; height?: number; label: string }) {
  const move = (d: -1 | 1) => {
    if (!sel) return
    const i = items.indexOf(sel)
    const j = i + d
    if (j < 0 || j >= items.length) return
    const n = [...items]
    ;[n[i], n[j]] = [n[j], n[i]]
    setItems(n)
  }
  return (
    <div className="wsd-lbrow">
      <WsListBox items={items} sel={sel} onSel={setSel} height={height} label={label} />
      <div className="wsd-btncol">
        <button className="w-btn" disabled={!sel} onClick={() => (setItems(items.filter((x) => x !== sel)), setSel(null))}>
          Usuń
        </button>
        <button className="w-btn" disabled={!sel || items.indexOf(sel) === 0} onClick={() => move(-1)}>
          W górę
        </button>
        <button className="w-btn" disabled={!sel || items.indexOf(sel) === items.length - 1} onClick={() => move(1)}>
          W dół
        </button>
      </div>
    </div>
  )
}

export function DhcpScopeWizard({ hostDomain, dnsIps, resolve, existing, show, onClose, onOk }: { hostDomain: string; dnsIps: string[]; resolve: (name: string) => string | null; existing: DhcpScope[]; show: Show; onClose: () => void; onOk: (s: DhcpScope) => void }) {
  const [step, setStep] = useState(0)
  const [name, setName] = useState('')
  const [desc, setDesc] = useState('')
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const [prefix, setPrefix] = useState(0)
  const [exs, setExs] = useState('')
  const [exe, setExe] = useState('')
  const [excl, setExcl] = useState<{ start: string; end: string }[]>([])
  const [selEx, setSelEx] = useState<string | null>(null)
  const [delay, setDelay] = useState(0)
  const [days, setDays] = useState(8)
  const [hours, setHours] = useState(0)
  const [mins, setMins] = useState(0)
  const [opts, setOpts] = useState(true)
  const [routerIn, setRouterIn] = useState('')
  const [routers, setRouters] = useState<string[]>([])
  const [selR, setSelR] = useState<string | null>(null)
  const [domain, setDomain] = useState(hostDomain)
  const [dnsName, setDnsName] = useState('')
  const [dnsIn, setDnsIn] = useState('')
  const [dnsList, setDnsList] = useState<string[]>(dnsIps)
  const [selD, setSelD] = useState<string | null>(null)
  const [winsName, setWinsName] = useState('')
  const [active, setActive] = useState(true)
  const err = (m: string) => void show('DHCP', m, 'error')
  const len = prefix || (ipToInt(start) !== null ? classPrefix(start) : 0)
  const inRange = (ip: string) => {
    const x = ipToInt(ip)
    return x !== null && x >= (ipToInt(start) ?? 0) && x <= (ipToInt(end) ?? 0)
  }
  const build = (): DhcpScope => ({
    name: name.trim(),
    desc,
    start,
    end,
    prefix: len || 24,
    excl,
    leaseMin: days * 1440 + hours * 60 + mins,
    router: opts ? routers.join(',') : '',
    dnsDomain: opts ? domain.trim() : '',
    dns: opts ? dnsList.join(',') : '',
    active: opts ? active : false,
    reservations: [],
  })
  const next = () => {
    if (step === 1 && !name.trim()) return err('Musisz podać nazwę zakresu.')
    if (step === 2) {
      if (!len) return err('Wprowadź prawidłowy początkowy adres IP.')
      const e = scopeError(build(), existing)
      if (e) return err(e)
    }
    if (step === 4 && days * 1440 + hours * 60 + mins <= 0) return err('Czas trwania dzierżawy musi być dłuższy niż 0.')
    if (step === 5 && !opts) return setStep(10)
    setStep(step + 1)
  }
  const back = () => setStep(step === 10 && !opts ? 5 : step - 1)
  const addRouter = () => {
    if (ipToInt(routerIn) === null) return err('Wprowadź prawidłowy adres IP.')
    if (networkOf(routerIn, len || 24) !== networkOf(start, len || 24)) return err('Adres routera musi być prawidłowym adresem IP z tej samej podsieci co zakres.')
    setRouters([...routers.filter((x) => x !== routerIn), routerIn])
    setRouterIn('')
  }
  const addDns = () => {
    if (ipToInt(dnsIn) === null) return err('Wprowadź prawidłowy adres IP.')
    setDnsList([...dnsList.filter((x) => x !== dnsIn), dnsIn])
    setDnsIn('')
  }
  const resolveDns = () => {
    const ip = resolve(dnsName.trim())
    if (!ip) return err(`Nie można rozpoznać nazwy ${dnsName.trim()}. Upewnij się, że nazwa jest poprawna, i spróbuj ponownie.`)
    setDnsIn(ip)
  }
  const addEx = () => {
    if (ipToInt(exs) === null) return err('Wprowadź prawidłowy początkowy adres IP.')
    const e2 = exe || exs
    if (ipToInt(e2) === null || (ipToInt(e2) as number) < (ipToInt(exs) as number)) return err('Końcowy adres IP musi być większy lub równy początkowemu adresowi IP.')
    if (!inRange(exs) || !inRange(e2)) return err('Adresy wykluczenia muszą mieścić się w zakresie adresów IP zakresu.')
    setExcl([...excl, { start: exs, end: e2 }])
    setExs('')
    setExe('')
  }
  const finish = () => {
    onOk(build())
    onClose()
  }
  const P = { title: T, art: 'dhcp' as const, onCancel: onClose, onBack: step > 0 ? back : undefined, onNext: next }

  if (step === 0)
    return (
      <WsWizard {...P} outer heading="Kreator nowych zakresów - Zapraszamy!">
        <p>Ten kreator pomaga w utworzeniu zakresu dla rozpowszechniania adresów IP w komputerach w danej sieci.</p>
        <p>Aby kontynuować, kliknij przycisk Dalej.</p>
      </WsWizard>
    )
  if (step === 1)
    return (
      <WsWizard {...P} heading="Nazwa zakresu" sub="Musisz podać nazwę identyfikującą zakres. Dostępna jest także opcja wprowadzenia opisu.">
        <p>Wpisz nazwę i opis dla tego zakresu. Te informacje pomagają szybko określić, w jaki sposób dany zakres ma być używany w sieci.</p>
        <WsRow label="Nazwa:" htmlFor="sc-name" w={70}>
          <input id="sc-name" className="w-input" autoFocus value={name} onChange={(e) => setName(e.target.value)} />
        </WsRow>
        <WsRow label="Opis:" htmlFor="sc-desc" w={70}>
          <input id="sc-desc" className="w-input" value={desc} onChange={(e) => setDesc(e.target.value)} />
        </WsRow>
      </WsWizard>
    )
  if (step === 2)
    return (
      <WsWizard {...P} heading="Zakres adresów IP" sub="Definiujesz przedział adresów zakresu identyfikując zbiór kolejnych adresów IP.">
        <fieldset className="wsd-group">
          <legend>Ustawienia konfiguracji dla serwera DHCP</legend>
          <p>Wprowadź zakres adresów rozpowszechnianych przez dany zakres.</p>
          <WsRow label="Początkowy adres IP:" w={120}>
            <IpInput id="sc-start" label="Początkowy adres IP" value={start} onChange={setStart} />
          </WsRow>
          <WsRow label="Końcowy adres IP:" w={120}>
            <IpInput id="sc-end" label="Końcowy adres IP" value={end} onChange={setEnd} />
          </WsRow>
        </fieldset>
        <fieldset className="wsd-group">
          <legend>Ustawienia konfiguracji propagowane do klienta DHCP</legend>
          <WsRow label="Długość:" w={120}>
            <WsSpin id="sc-len" label="Długość" value={len} min={len ? 8 : 0} max={30} disabled={!len} onChange={(v) => setPrefix(Math.max(8, v))} />
          </WsRow>
          <WsRow label="Maska podsieci:" w={120}>
            <IpInput
              id="sc-mask"
              label="Maska podsieci"
              mask
              disabled={!len}
              value={len ? prefixToMask(len) : ''}
              onChange={(m) => {
                const p = maskToPrefix(m)
                if (p && p >= 8 && p <= 30) setPrefix(p)
              }}
            />
          </WsRow>
        </fieldset>
      </WsWizard>
    )
  if (step === 3)
    return (
      <WsWizard {...P} heading="Dodaj wykluczenia i opóźnienie" sub="Wykluczenia to adresy lub zakresy adresów, które nie są rozpowszechniane przez serwer. Opóźnienie jest czasem, o który serwer opóźnia transmisję wiadomości DHCPOFFER.">
        <p>Wpisz zakres adresów IP, które chcesz wykluczyć. Jeśli chcesz wykluczyć pojedynczy adres, wpisz go tylko w polu Początkowy adres IP.</p>
        <div className="dhw-ex">
          <label>
            Początkowy adres IP:
            <IpInput id="sc-exs" label="Początkowy adres IP wykluczenia" value={exs} onChange={setExs} />
          </label>
          <label>
            Końcowy adres IP:
            <IpInput id="sc-exe" label="Końcowy adres IP wykluczenia" value={exe} onChange={setExe} />
          </label>
          <button className="w-btn" disabled={!exs} onClick={addEx}>
            Dodaj
          </button>
        </div>
        <p className="dhw-lbl">Zakres wykluczonych adresów:</p>
        <div className="dhw-exl">
          <WsListBox items={excl.map(exclLabel)} sel={selEx} onSel={setSelEx} height={96} label="Zakres wykluczonych adresów" />
          <div className="wsd-btncol">
            <button className="w-btn" disabled={!selEx} onClick={() => (setExcl(excl.filter((e) => exclLabel(e) !== selEx)), setSelEx(null))}>
              Usuń
            </button>
            <span className="dhw-delay">Opóźnienie podsieci w milisekundach:</span>
            <WsSpin label="Opóźnienie podsieci w milisekundach" value={delay} max={1000} onChange={setDelay} />
          </div>
        </div>
      </WsWizard>
    )
  if (step === 4)
    return (
      <WsWizard {...P} heading="Czas trwania dzierżawy" sub="Czas trwania dzierżawy określa, jak długo klient może używać adresu IP z tego zakresu.">
        <p>Czas trwania dzierżawy powinien na ogół równać się przeciętnemu czasowi połączenia komputera z daną siecią fizyczną. Dla sieci ruchomych, złożonych głównie z komputerów przenośnych lub klientów połączeń telefonicznych, przydatne mogą być krótsze czasy trwania dzierżawy.</p>
        <p>Podobnie dla sieci stabilnych, złożonych głównie z komputerów stacjonarnych o stałej lokalizacji, bardziej stosowne będą dłuższe czasy trwania dzierżawy.</p>
        <p>Ustaw czas trwania dzierżaw zakresów rozpowszechnianych przez ten serwer.</p>
        <p>Ograniczony do:</p>
        <div className="wsd-spins">
          <label>
            Dni:
            <WsSpin id="sc-days" label="Dni" value={days} max={999} onChange={setDays} />
          </label>
          <label>
            Godziny:
            <WsSpin id="sc-hours" label="Godziny" value={hours} max={23} onChange={setHours} />
          </label>
          <label>
            Minuty:
            <WsSpin id="sc-mins" label="Minuty" value={mins} max={59} onChange={setMins} />
          </label>
        </div>
      </WsWizard>
    )
  if (step === 5)
    return (
      <WsWizard {...P} heading="Konfiguruj opcje DHCP" sub="Aby klienci będą mogli korzystać z zakresu, musisz najpierw skonfigurować najczęściej spotykane opcje DHCP.">
        <p>Kiedy klient uzyskuje adres, uzyskuje tym samym opcje DHCP, takie jak adresy IP routerów (bram domyślnych) i serwerów DNS oraz ustawienia WINS dla danego zakresu.</p>
        <p>Określone tutaj ustawienia dotyczą tego zakresu i zastępują ustawienia skonfigurowane w folderze Opcje serwera dla tego serwera.</p>
        <p>Czy chcesz teraz skonfigurować opcje DHCP dla tego zakresu?</p>
        <Radio name="sc-op" on={opts} onChange={() => setOpts(true)}>
          Tak, chcę teraz skonfigurować te opcje
        </Radio>
        <Radio name="sc-op" on={!opts} onChange={() => setOpts(false)}>
          Nie, skonfiguruję te opcje później
        </Radio>
      </WsWizard>
    )
  if (step === 6)
    return (
      <WsWizard {...P} heading="Router (brama domyślna)" sub="Możesz określić routery oraz domyślne bramy, które będą rozpowszechniane w tym zakresie.">
        <p>Aby dodać adres IP dla routera używanego przez klientów, wprowadź ten adres poniżej.</p>
        <p className="dhw-lbl">Adres IP:</p>
        <div className="dhw-iprow">
          <IpInput id="sc-router" label="Adres IP routera" value={routerIn} onChange={setRouterIn} />
          <button className="w-btn" disabled={!routerIn} onClick={addRouter}>
            Dodaj
          </button>
        </div>
        <IpList items={routers} setItems={setRouters} sel={selR} setSel={setSelR} label="Routery" />
      </WsWizard>
    )
  if (step === 7)
    return (
      <WsWizard {...P} heading="Nazwa domeny i serwery DNS" sub="System DNS (Domain Name System) odwzorowuje i dokonuje translacji nazw domen używanych przez klientów w sieci.">
        <p>Możesz określić domenę nadrzędną, której mają używać komputery klienckie w danej sieci do rozpoznawania nazw DNS.</p>
        <WsRow label="Domena nadrzędna:" htmlFor="sc-domain" w={120}>
          <input id="sc-domain" className="w-input" autoCapitalize="off" spellCheck={false} value={domain} onChange={(e) => setDomain(e.target.value)} />
        </WsRow>
        <p>Aby skonfigurować klientów zakresu do używania serwerów DNS w danej sieci, wprowadź adresy IP dla tych serwerów.</p>
        <div className="dhw-dns">
          <div>
            <p className="dhw-lbl">Nazwa serwera:</p>
            <input className="w-input" aria-label="Nazwa serwera" autoCapitalize="off" value={dnsName} onChange={(e) => setDnsName(e.target.value)} />
            <div className="dhw-right">
              <button className="w-btn" disabled={!dnsName.trim()} onClick={resolveDns}>
                Rozpoznaj
              </button>
            </div>
          </div>
          <div>
            <p className="dhw-lbl">Adres IP:</p>
            <div className="dhw-iprow">
              <IpInput id="sc-dns" label="Adres IP serwera DNS" value={dnsIn} onChange={setDnsIn} />
              <button className="w-btn" disabled={!dnsIn} onClick={addDns}>
                Dodaj
              </button>
            </div>
            <IpList items={dnsList} setItems={setDnsList} sel={selD} setSel={setSelD} height={70} label="Serwery DNS" />
          </div>
        </div>
      </WsWizard>
    )
  if (step === 8)
    return (
      <WsWizard {...P} heading="Serwery WINS" sub="Komputery z systemem Windows mogą używać serwerów WINS do konwersji nazw NetBIOS, stosowanych dla komputerów, na adresy IP.">
        <p>Wprowadzenie tutaj adresów IP serwera umożliwia klientom systemu Windows wystosowanie zapytań do WINS przed użyciem emisji do rejestrowania i rozpoznawania nazw NetBIOS.</p>
        <div className="dhw-dns">
          <div>
            <p className="dhw-lbl">Nazwa serwera:</p>
            <input className="w-input" aria-label="Nazwa serwera WINS" value={winsName} onChange={(e) => setWinsName(e.target.value)} />
            <div className="dhw-right">
              <button className="w-btn" disabled>
                Rozpoznaj
              </button>
            </div>
          </div>
          <div>
            <p className="dhw-lbl">Adres IP:</p>
            <div className="dhw-iprow">
              <IpInput id="sc-wins" label="Adres IP serwera WINS" value="" onChange={() => {}} />
              <button className="w-btn" disabled>
                Dodaj
              </button>
            </div>
            <IpList items={[]} setItems={() => {}} sel={null} setSel={() => {}} height={70} label="Serwery WINS" />
          </div>
        </div>
        <p>Aby zmienić to zachowanie dla klientów DHCP systemu Windows, zmodyfikuj w Opcjach zakresu opcję 046, Typ węzła WINS/NBT.</p>
      </WsWizard>
    )
  if (step === 9)
    return (
      <WsWizard {...P} heading="Uaktywnij zakres" sub="Klienci mogą wydzierżawić adresy tylko wtedy, gdy zakres jest aktywny.">
        <p>Czy chcesz teraz uaktywnić ten zakres?</p>
        <Radio name="sc-ac" on={active} onChange={() => setActive(true)}>
          Tak, chcę uaktywnić ten zakres teraz
        </Radio>
        <Radio name="sc-ac" on={!active} onChange={() => setActive(false)}>
          Nie, uaktywnię ten zakres później
        </Radio>
      </WsWizard>
    )
  return (
    <WsWizard {...P} outer heading="Kończenie pracy Kreatora nowych zakresów" onFinish={finish}>
      <p>Praca Kreatora nowych zakresów została ukończona pomyślnie.</p>
      <p className="dhw-gap">Aby zapewnić wysoką dostępność dla tego zakresu, skonfiguruj tryb failover dla nowo dodanego zakresu, klikając zakres prawym przyciskiem myszy, a następnie klikając opcję Konfigurowanie trybu failover.</p>
      <p>Aby zamknąć kreatora, kliknij przycisk Zakończ.</p>
    </WsWizard>
  )
}
