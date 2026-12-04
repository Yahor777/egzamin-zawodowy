// Menedżer urządzeń (devmgmt.msc and the node in Zarządzanie komputerem): device tree with categories and icons,
// device properties sheet.
import { useState, type ReactNode } from 'react'
import { hwOf } from './hwcmd'
import { isWifi, nicDesc } from './model'
import { Mmc } from './mmc-frame'
import { DBtn, Dlg, Hr, Row, SheetTabs } from './mmc-dlg'
import { MiComputer, MiDevAudio, MiDevBattery, MiDevCpu, MiDevDisplay, MiDevDvd, MiDevHid, MiDevKeyboard, MiDevMonitor, MiDevMouse, MiDevNet, MiDevPort, MiDevSoftware, MiDevStorageCtl, MiDevSystem, MiDevUsb, MiDisk, MiExpander } from './icons-mmc'
import { isServer } from './server'
import { usePc, type WinProps } from './ui'
import type { PcState } from '../net'

interface Dev {
  name: string
  maker: string
  where: string
  driver?: string
}
type Cat = { name: string; icon: (s?: number) => ReactNode; devs: Dev[] }

export function devCats(st: PcState): Cat[] {
  const h = hwOf(st)
  const srvOs = isServer(st)
  const cats: Cat[] = [
    { name: 'Baterie', icon: (s) => <MiDevBattery size={s} />, devs: srvOs ? [] : [{ name: 'Bateria zgodna ze standardem ACPI firmy Microsoft', maker: 'Microsoft', where: 'na Microsoft AC Adapter' }] },
    { name: 'Karty graficzne', icon: (s) => <MiDevDisplay size={s} />, devs: [{ name: h.gpu.name, maker: h.gpu.vendor === 'AMD' ? 'Advanced Micro Devices, Inc.' : h.gpu.vendor, where: 'Magistrala PCI 1, urządzenie 0, funkcja 0', driver: h.gpu.driver }] },
    { name: 'Karty sieciowe', icon: (s) => <MiDevNet size={s} />, devs: st.adapters.map((a) => ({ name: nicDesc(a), maker: /realtek/i.test(nicDesc(a)) ? 'Realtek' : /tp-link/i.test(nicDesc(a)) ? 'TP-Link' : /qualcomm/i.test(nicDesc(a)) ? 'Qualcomm Communications Inc.' : 'Intel', where: isWifi(a) ? 'Magistrala PCI 4, urządzenie 0, funkcja 0' : 'Magistrala PCI 3, urządzenie 0, funkcja 0' })) },
    { name: 'Klawiatury', icon: (s) => <MiDevKeyboard size={s} />, devs: [{ name: 'Klawiatura HID', maker: '(Standardowe klawiatury)', where: 'na urządzeniu USB Input Device' }] },
    { name: 'Kolejki wydruku', icon: (s) => <MiDevPort size={s} />, devs: [{ name: 'Microsoft Print to PDF', maker: 'Microsoft', where: 'Nie jest dostępna' }, { name: 'Główna kolejka wydruku', maker: 'Microsoft', where: 'Nie jest dostępna' }] },
    { name: 'Komputer', icon: (s) => <MiComputer size={s} />, devs: [{ name: 'Komputer z procesorem x64 z interfejsem ACPI', maker: '(Standardowe komputery)', where: 'Nie jest dostępna' }] },
    { name: 'Kontrolery dźwięku, wideo i gier', icon: (s) => <MiDevAudio size={s} />, devs: srvOs ? [] : [{ name: 'Urządzenie High Definition Audio', maker: 'Microsoft', where: 'Wewnętrzna magistrala High Definition Audio' }] },
    { name: 'Kontrolery IDE ATA/ATAPI', icon: (s) => <MiDevStorageCtl size={s} />, devs: [{ name: 'Standardowy kontroler SATA AHCI', maker: '(Standardowe kontrolery dysków IDE ATA/ATAPI)', where: 'Magistrala PCI 0, urządzenie 31, funkcja 2' }] },
    { name: 'Kontrolery magazynu', icon: (s) => <MiDevStorageCtl size={s} />, devs: [{ name: h.disk.bus === 'NVMe' ? 'Standardowy kontroler magazynu NVM Express' : 'Kontroler miejsc do magazynowania firmy Microsoft', maker: '(Standardowe kontrolery magazynu)', where: 'Magistrala PCI 0, urządzenie 23, funkcja 0' }] },
    { name: 'Kontrolery uniwersalnej magistrali szeregowej', icon: (s) => <MiDevUsb size={s} />, devs: [{ name: 'Główny koncentrator USB (USB 3.0)', maker: '(Standardowe koncentratory USB)', where: 'Nie jest dostępna' }, { name: 'Kontroler hosta USB rozszerzalnego (xHCI) firmy Intel(R) — 1.20 (Microsoft)', maker: 'Generic USB xHCI Host Controller', where: 'Magistrala PCI 0, urządzenie 20, funkcja 0' }] },
    { name: 'Monitory', icon: (s) => <MiDevMonitor size={s} />, devs: [{ name: 'Ogólny monitor PnP', maker: '(Standardowe typy monitorów)', where: 'Nie jest dostępna' }] },
    { name: 'Mysz i inne urządzenia wskazujące', icon: (s) => <MiDevMouse size={s} />, devs: [{ name: 'Mysz zgodna z HID', maker: 'Microsoft', where: 'na urządzeniu USB Input Device' }] },
    { name: 'Procesory', icon: (s) => <MiDevCpu size={s} />, devs: Array.from({ length: h.cpu.threads }, () => ({ name: h.cpu.name, maker: h.cpu.vendor === 'Intel' ? 'Intel' : 'Advanced Micro Devices', where: 'Nie jest dostępna' })) },
    { name: 'Stacje dysków', icon: (s) => <MiDisk size={s} />, devs: [{ name: h.disk.model, maker: '(Standardowe stacje dysków)', where: h.disk.bus === 'NVMe' ? 'Magistrala 0, identyfikator docelowy 0, LUN 0' : 'Kanał 0, Obiekt docelowy 0, LUN 0' }] },
    { name: 'Stacje dysków CD-ROM/DVD', icon: (s) => <MiDevDvd size={s} />, devs: [{ name: 'Stacja dysków CD-ROM/DVD', maker: '(Standardowe stacje dysków CD-ROM)', where: 'Kanał 1, Obiekt docelowy 0, LUN 0' }] },
    { name: 'Urządzenia interfejsu HID', icon: (s) => <MiDevHid size={s} />, devs: [{ name: 'USB Input Device', maker: '(Standardowe urządzenia systemowe)', where: 'Port_#0001.Hub_#0001' }] },
    { name: 'Urządzenia programowe', icon: (s) => <MiDevSoftware size={s} />, devs: [{ name: 'Microsoft Radio Device Enumeration Bus', maker: 'Microsoft', where: 'Nie jest dostępna' }] },
    { name: 'Urządzenia systemowe', icon: (s) => <MiDevSystem size={s} />, devs: ['Magistrala PCI', 'Kontroler ACPI', 'Zegar systemowy CMOS/czasu rzeczywistego', 'Przycisk zasilania ACPI', 'Kontroler przerwań programowalnych', 'Zarządzanie woluminami', 'Moduł wyliczający magistrali urządzenia złożonego'].map((n) => ({ name: n, maker: '(Standardowe urządzenia systemowe)', where: 'Nie jest dostępna' })) },
  ]
  return cats.filter((c) => c.devs.length)
}

export function DevTree() {
  const api = usePc()
  const st = api.state
  const cats = devCats(st)
  const [open, setOpen] = useState<Record<string, boolean>>({ __root: true })
  const [sel, setSel] = useState<string>('__root')
  const [props, setProps] = useState<{ d: Dev; cat: Cat } | null>(null)
  const row = (key: string, depth: number, icon: ReactNode, label: string, kids: boolean, onOpen?: () => void) => (
    <button
      key={key}
      role="treeitem"
      aria-selected={sel === key}
      aria-expanded={kids ? !!open[key] : undefined}
      className={`mt-row ${sel === key ? 'on' : ''}`}
      style={{ paddingLeft: 2 + depth * 19 }}
      onClick={() => setSel(key)}
      onDoubleClick={() => (kids ? setOpen({ ...open, [key]: !open[key] }) : onOpen?.())}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && onOpen) onOpen()
        if (e.key === 'ArrowRight' && kids) setOpen({ ...open, [key]: true })
        if (e.key === 'ArrowLeft' && kids) setOpen({ ...open, [key]: false })
      }}
    >
      <span
        className="mt-exp"
        onClick={(e) => {
          e.stopPropagation()
          if (kids) setOpen({ ...open, [key]: !open[key] })
        }}
      >
        {kids && <MiExpander open={!!open[key]} />}
      </span>
      {icon}
      <span className="mt-lbl">{label}</span>
    </button>
  )
  return (
    <div className="dv-tree mmc-tree" role="tree" aria-label="Menedżer urządzeń">
      {row('__root', 0, <MiComputer />, st.hostname, true)}
      {open.__root &&
        cats.map((c) => (
          <div key={c.name} role="group">
            {row(c.name, 1, c.icon(), c.name, true)}
            {open[c.name] && c.devs.map((d, i) => row(`${c.name}#${i}`, 2, c.icon(), d.name, false, () => setProps({ d, cat: c })))}
          </div>
        ))}
      {props && <DevProps d={props.d} cat={props.cat} onClose={() => setProps(null)} />}
    </div>
  )
}

function DevProps({ d, cat, onClose }: { d: Dev; cat: Cat; onClose: () => void }) {
  const [tab, setTab] = useState('Ogólne')
  return (
    <Dlg title={`Właściwości: ${d.name}`} width={410} onEsc={onClose} onEnter={onClose} buttons={<><DBtn def onClick={onClose}>OK</DBtn><DBtn onClick={onClose}>Anuluj</DBtn></>}>
      <SheetTabs rows={[['Ogólne', 'Sterownik', 'Szczegóły', 'Zdarzenia']]} cur={tab} onChange={setTab} />
      <div className="mm-page">
        {tab === 'Ogólne' && (
          <>
            <div className="mm-objhead">
              {cat.icon(32)}
              <span>{d.name}</span>
            </div>
            <div className="dv-info">
              <span>Typ urządzenia:</span>
              <span>{cat.name}</span>
              <span>Producent:</span>
              <span>{d.maker}</span>
              <span>Lokalizacja:</span>
              <span>{d.where}</span>
            </div>
            <fieldset className="mm-box">
              <legend>Stan urządzenia</legend>
              <textarea className="w-input mm-notes" readOnly value="To urządzenie działa poprawnie." aria-label="Stan urządzenia" style={{ height: 120 }} />
            </fieldset>
          </>
        )}
        {tab === 'Sterownik' && (
          <>
            <div className="mm-objhead">
              {cat.icon(32)}
              <span>{d.name}</span>
            </div>
            <Hr />
            <Row label="Dostawca sterownika:">
              <span>{d.maker.startsWith('(') ? 'Microsoft' : d.maker}</span>
            </Row>
            <Row label="Data sterownika:">
              <span>21.06.2006</span>
            </Row>
            <Row label="Wersja sterownika:">
              <span>{d.driver ?? '10.0.20348.1'}</span>
            </Row>
            <Row label="Podpisujący cyfrowo:">
              <span>Microsoft Windows</span>
            </Row>
            <div className="dv-btns">
              {['Szczegóły sterownika', 'Aktualizuj sterownik', 'Przywróć sterownik', 'Wyłącz urządzenie', 'Odinstaluj urządzenie'].map((b) => (
                <DBtn key={b} disabled={b === 'Przywróć sterownik'}>
                  {b}
                </DBtn>
              ))}
            </div>
          </>
        )}
        {tab === 'Szczegóły' && (
          <>
            <Row label="Właściwość:">
              <select className="w-input" defaultValue="Opis urządzenia">
                <option>Opis urządzenia</option>
                <option>Identyfikatory sprzętu</option>
                <option>Klasa</option>
              </select>
            </Row>
            <label className="mm-lbl">Wartość:</label>
            <div className="mm-lb tall">
              <div>
                <span>{d.name}</span>
              </div>
            </div>
          </>
        )}
        {tab === 'Zdarzenia' && (
          <div className="mm-lb tall">
            <div className="mm-lb-h">
              <span>Sygnatura czasowa</span>
              <span>Opis</span>
            </div>
            <div>
              <span>04.12.2026 08:00:12</span>
              <span>Urządzenie skonfigurowane</span>
            </div>
          </div>
        )}
      </div>
    </Dlg>
  )
}

/** devmgmt.msc: console without a tree pane, only the device tree in the result pane */
export function DevmgmtApp(_p: WinProps) {
  return (
    <Mmc title="Menedżer urządzeń" nodes={[{ id: 'dev', label: 'Menedżer urządzeń', depth: 0 }]} cur="dev" onNode={() => {}} actions={null} tree={false} actionsPane={false} onProps={() => {}}>
      <DevTree />
    </Mmc>
  )
}
