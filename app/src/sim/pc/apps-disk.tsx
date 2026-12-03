// Zarządzanie dyskami (diskmgmt.msc, Zarządzanie komputerem → Magazyn → Zarządzanie dyskami): the volume list on top,
// the graphical disk map below, and the real dialogs: Inicjowanie dysku, Kreator nowych woluminów prostych,
// Zmień literę dysku i ścieżki, Formatuj, Rozszerz / Zmniejsz wolumin, Usuń wolumin, Oznacz partycję jako aktywną.
import { useState, type ReactNode } from 'react'
import type { PcState } from '../net'
import {
  ALLOC_UNITS,
  FAT32_MAX,
  FS_LIST,
  convertDisk,
  createVolume,
  deleteVolume,
  diskState,
  diskType,
  disksOf,
  extendMax,
  extendVolume,
  fmtMB,
  formatVolume,
  freeLetters,
  freeRegions,
  initDisk,
  labelError,
  nextLetter,
  segments,
  setActive,
  setLetter,
  setOffline,
  shrinkMax,
  shrinkVolume,
  visParts,
  volName,
  volStatus,
  volUsed,
  volumes,
  type DiskOp,
  type Fs,
  type Seg,
} from './disk'
import { Act, Mmc } from './apps-sys'
import { SvModal } from './apps-server'
import { IcDrive } from './icons'
import { Group, useLongPress, useMsg, usePc, type MenuItem, type WinProps } from './ui'
import './disk-svc.css'

type Sel = { d: number; i: number } | { d: number; free: number } | { d: number; disk: true } | null
type Dlg =
  | { k: 'init' }
  | { k: 'wiz'; d: number; start: number }
  | { k: 'letter'; d: number; i: number }
  | { k: 'format'; d: number; i: number }
  | { k: 'extend'; d: number; i: number }
  | { k: 'shrink'; d: number; i: number }
  | null

const TITLE = 'Zarządzanie dyskami'

/** the console content (center + actions + dialogs) — used by diskmgmt.msc and by Zarządzanie komputerem */
export function useDiskMgmt() {
  const api = usePc()
  const st = api.state
  const disks = disksOf(st)
  const [sel, setSel] = useState<Sel>(null)
  const uninit = disks.some((d) => !d.style && !d.offline)
  const [dlg, setDlg] = useState<Dlg>(uninit ? { k: 'init' } : null)
  const [msg, show] = useMsg()

  const run = (r: DiskOp) => {
    if (!r.ok) {
      void show(TITLE, r.err, 'error')
      return false
    }
    api.update(() => r.st)
    return true
  }
  const ask = async (text: string) => (await show(TITLE, text, 'warn', ['Tak', 'Nie'])) === 'Tak'

  const del = async (d: number, i: number) => {
    if (await ask('Usunięcie tego woluminu spowoduje wymazanie wszystkich znajdujących się na nim danych. Przed usunięciem utwórz kopię zapasową wszystkich danych, które chcesz zachować. Czy chcesz kontynuować?')) {
      if (run(deleteVolume(api.state, d, i))) setSel(null)
    }
  }
  const active = async (d: number, i: number) => {
    if (await ask('Partycja zostanie oznaczona jako aktywna. Jeśli partycja nie zawiera prawidłowego systemu operacyjnego, komputer może nie uruchomić się z tego dysku. Czy chcesz kontynuować?')) run(setActive(api.state, d, i))
  }
  const props = (d: number, i?: number) => {
    const disk = disks[d]
    if (i === undefined) return void show(`Właściwości: Dysk ${d}`, `Dysk ${d}\nTyp: ${diskType(disk)}\nStan: ${diskState(disk)}\nStyl partycji: ${disk.style === 'gpt' ? 'Tabela partycji GUID (GPT)' : disk.style === 'mbr' ? 'Główny rekord rozruchowy (MBR)' : 'Nie zainicjowano'}\nPojemność: ${fmtMB(disk.size)}\nNieprzydzielone miejsce: ${fmtMB(freeRegions(disk).reduce((n, r) => n + r.size, 0))}`, 'info')
    const p = disk.parts[i]
    void show(`Właściwości: ${volName(d, disk, i)}`, `Typ: Dysk lokalny\nSystem plików: ${p.fs ?? 'RAW'}\nUżywane miejsce: ${fmtMB(volUsed(st, p))}\nWolne miejsce: ${fmtMB(p.size - volUsed(st, p))}\nPojemność: ${fmtMB(p.size)}${p.label !== undefined ? `\nEtykieta: ${p.label || '(brak)'}` : ''}`, 'info')
  }

  const partMenu = (d: number, i: number): MenuItem[] => {
    const disk = disks[d]
    const p = disk.parts[i]
    const sys = !!p.boot || !!p.kind
    const browse = !!p.letter && !!p.fs
    return [
      { label: 'Otwórz', disabled: !browse, onClick: () => api.open('explorer', `${p.letter}:\\`) },
      { label: 'Eksploruj', disabled: !browse, onClick: () => api.open('explorer', `${p.letter}:\\`) },
      { sep: true },
      { label: 'Oznacz partycję jako aktywną', disabled: disk.style !== 'mbr' || !!p.active || !!p.kind, onClick: () => void active(d, i) },
      { label: 'Zmień literę dysku i ścieżki...', disabled: !!p.kind, onClick: () => setDlg({ k: 'letter', d, i }) },
      { label: 'Formatuj...', disabled: sys, onClick: () => setDlg({ k: 'format', d, i }) },
      { sep: true },
      { label: 'Rozszerz wolumin...', disabled: !!p.kind || !extendMax(disk, i), onClick: () => setDlg({ k: 'extend', d, i }) },
      { label: 'Zmniejsz wolumin...', disabled: !shrinkMax(st, p), onClick: () => setDlg({ k: 'shrink', d, i }) },
      { label: 'Dodaj dublowanie...', disabled: true },
      { label: 'Usuń wolumin...', disabled: sys, onClick: () => void del(d, i) },
      { sep: true },
      { label: 'Właściwości', onClick: () => props(d, i) },
      { label: 'Pomoc', disabled: true },
    ]
  }
  const freeMenu = (d: number, start: number): MenuItem[] => {
    const ok = !!disks[d].style && !disks[d].offline
    return [
      { label: 'Nowy wolumin prosty...', disabled: !ok, bold: true, onClick: () => setDlg({ k: 'wiz', d, start }) },
      { label: 'Nowy wolumin łączony...', disabled: true },
      { label: 'Nowy wolumin rozłożony...', disabled: true },
      { label: 'Nowy wolumin dublowany...', disabled: true },
      { label: 'Nowy wolumin RAID-5...', disabled: true },
      { sep: true },
      { label: 'Właściwości', onClick: () => props(d) },
      { label: 'Pomoc', disabled: true },
    ]
  }
  const diskMenu = (d: number): MenuItem[] => {
    const disk = disks[d]
    const empty = !visParts(disk).length
    if (disk.offline) return [{ label: 'Online', onClick: () => run(setOffline(api.state, d, false)) }, { sep: true }, { label: 'Właściwości', onClick: () => props(d) }, { label: 'Pomoc', disabled: true }]
    if (!disk.style) return [{ label: 'Inicjuj dysk', bold: true, onClick: () => setDlg({ k: 'init' }) }, { label: 'Offline', onClick: () => run(setOffline(api.state, d, true)) }, { sep: true }, { label: 'Właściwości', onClick: () => props(d) }, { label: 'Pomoc', disabled: true }]
    return [
      { label: 'Nowy wolumin łączony...', disabled: true },
      { label: 'Nowy wolumin rozłożony...', disabled: true },
      { label: 'Nowy wolumin dublowany...', disabled: true },
      { label: 'Nowy wolumin RAID-5...', disabled: true },
      { sep: true },
      { label: 'Konwertuj na dysk dynamiczny...', disabled: true },
      disk.style === 'gpt' ? { label: 'Konwertuj na dysk MBR', disabled: !empty, onClick: () => run(convertDisk(api.state, d, 'mbr')) } : { label: 'Konwertuj na dysk GPT', disabled: !empty, onClick: () => run(convertDisk(api.state, d, 'gpt')) },
      { sep: true },
      { label: 'Offline', disabled: d === 0, onClick: () => run(setOffline(api.state, d, true)) },
      { sep: true },
      { label: 'Właściwości', onClick: () => props(d) },
      { label: 'Pomoc', disabled: true },
    ]
  }

  const selMenu: MenuItem[] = !sel ? [] : 'i' in sel ? partMenu(sel.d, sel.i) : 'free' in sel ? freeMenu(sel.d, sel.free) : diskMenu(sel.d)
  const selLabel = !sel ? '' : 'i' in sel ? volName(sel.d, disks[sel.d], sel.i) : 'free' in sel ? 'Nieprzydzielone' : `Dysk ${sel.d}`
  const actions = (
    <>
      <div className="mmc-act-g">{TITLE}</div>
      <Act onClick={() => api.update((s) => ({ ...s }))}>Odśwież</Act>
      <Act onClick={() => setDlg({ k: 'init' })} disabled={!disks.some((d) => !d.style)}>
        Inicjuj dysk
      </Act>
      {sel && (
        <>
          <div className="mmc-act-g sel">{selLabel}</div>
          {selMenu
            .filter((m) => !m.sep && !m.disabled && m.label !== 'Pomoc')
            .map((m) => (
              <Act key={m.label} onClick={m.onClick}>
                {m.label}
              </Act>
            ))}
        </>
      )}
    </>
  )

  const vols = volumes(st)
  const center = (
    <div className="dm">
      <div className="dm-top lv">
        <table className="fw-table dm-vols">
          <thead>
            <tr>
              {['Wolumin', 'Układ', 'Typ', 'System plików', 'Stan', 'Pojemność', 'Wolne miejsce', '% wolnego'].map((c, k) => (
                <th key={c} className={`c${k}`}>
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {vols.map((v) => {
              const free = v.p.size - volUsed(st, v.p)
              const on = !!sel && 'i' in sel && sel.d === v.d && sel.i === v.i
              return (
                <VolRow key={`${v.d}-${v.i}`} on={on} onSel={() => setSel({ d: v.d, i: v.i })} menu={partMenu(v.d, v.i)}>
                  {[volName(v.d, v.disk, v.i), 'Prosty', 'Podstawowy', v.p.fs ?? 'RAW', volStatus(v.disk, v.p), fmtMB(v.p.size), fmtMB(free), `${Math.round((100 * free) / v.p.size)} %`]}
                </VolRow>
              )
            })}
          </tbody>
        </table>
      </div>
      <div className="dm-map" aria-label="Mapa dysków">
        {disks.map((disk, d) => (
          <div key={d} className="dm-disk">
            <DiskHead d={d} on={!!sel && 'disk' in sel && sel.d === d} onSel={() => setSel({ d, disk: true })} menu={diskMenu(d)}>
              <b>
                <IcDrive size={14} /> Dysk {d}
              </b>
              <span>{diskType(disk)}</span>
              <span>{fmtMB(disk.size)}</span>
              <span>{diskState(disk)}</span>
            </DiskHead>
            <div className="dm-segs">
              {segments(disk).map((s) => (
                <SegBox key={s.kind === 'part' ? `p${s.i}` : `f${s.start}`} seg={s} disk={disk} d={d} sel={sel} onSel={setSel} menu={s.kind === 'part' ? partMenu(d, s.i) : freeMenu(d, s.start)} onOpen={() => s.kind === 'free' && disk.style && !disk.offline && setDlg({ k: 'wiz', d, start: s.start })} />
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="dm-legend">
        <span>
          <i className="dm-sw free" /> Nieprzydzielone
        </span>
        <span>
          <i className="dm-sw prim" /> Partycja podstawowa
        </span>
      </div>
    </div>
  )

  const close = () => setDlg(null)
  const dialogs = (
    <>
      {dlg?.k === 'init' && <InitDlg st={st} onCancel={close} onOk={(list, style) => {
        let s = api.state
        for (const d of list) {
          const r = initDisk(s, d, style)
          if (r.ok) s = r.st
        }
        api.update(() => s)
        close()
      }} />}
      {dlg?.k === 'wiz' && <NewVolWizard st={st} d={dlg.d} start={dlg.start} onCancel={close} onDone={(r) => run(r) && close()} />}
      {dlg?.k === 'letter' && <LetterDlg st={st} d={dlg.d} i={dlg.i} onCancel={close} onOk={async (l) => {
        if (!(await ask('Niektóre programy, które polegają na literach dysków, mogą nie działać poprawnie. Czy chcesz kontynuować?'))) return
        if (run(setLetter(api.state, dlg.d, dlg.i, l))) close()
      }} />}
      {dlg?.k === 'format' && <FormatDlg st={st} d={dlg.d} i={dlg.i} onCancel={close} onOk={async (fs, label, alloc) => {
        if (!(await ask('Formatowanie tego woluminu spowoduje wymazanie wszystkich znajdujących się na nim danych. Przed formatowaniem utwórz kopię zapasową wszystkich danych, które chcesz zachować. Czy chcesz kontynuować?'))) return
        if (run(formatVolume(api.state, dlg.d, dlg.i, fs, label, alloc))) close()
      }} />}
      {dlg?.k === 'extend' && <SizeDlg title="Kreator rozszerzania woluminów" kind="extend" st={st} d={dlg.d} i={dlg.i} onCancel={close} onOk={(n) => run(extendVolume(api.state, dlg.d, dlg.i, n)) && close()} />}
      {dlg?.k === 'shrink' && <SizeDlg title={`Zmniejszanie ${disks[dlg.d].parts[dlg.i]?.letter ? disks[dlg.d].parts[dlg.i].letter + ':' : 'woluminu'}`} kind="shrink" st={st} d={dlg.d} i={dlg.i} onCancel={close} onOk={(n) => run(shrinkVolume(api.state, dlg.d, dlg.i, n)) && close()} />}
      {msg}
    </>
  )
  return { center, actions, dialogs }
}

function VolRow({ on, onSel, menu, children }: { on: boolean; onSel: () => void; menu: MenuItem[]; children: string[] }) {
  const api = usePc()
  const lp = useLongPress((x, y) => (onSel(), api.menuAt(x, y, menu)))
  return (
    <tr className={on ? 'sel' : ''} onClick={onSel} {...lp}>
      {children.map((c, k) => (
        <td key={k} className={`c${k}`}>
          {k === 0 && <IcDrive size={14} />} {c}
        </td>
      ))}
    </tr>
  )
}

function DiskHead({ on, onSel, menu, children, d }: { on: boolean; onSel: () => void; menu: MenuItem[]; children: ReactNode; d: number }) {
  const api = usePc()
  const lp = useLongPress((x, y) => (onSel(), api.menuAt(x, y, menu)))
  return (
    <button className={`dm-head ${on ? 'on' : ''}`} data-disk={d} onClick={onSel} {...lp}>
      {children}
    </button>
  )
}

function SegBox({ seg, disk, d, sel, onSel, menu, onOpen }: { seg: Seg; disk: ReturnType<typeof disksOf>[number]; d: number; sel: Sel; onSel: (s: Sel) => void; menu: MenuItem[]; onOpen: () => void }) {
  const api = usePc()
  const me: Sel = seg.kind === 'part' ? { d, i: seg.i } : { d, free: seg.start }
  const on = !!sel && sel.d === d && (seg.kind === 'part' ? 'i' in sel && sel.i === seg.i : 'free' in sel && sel.free === seg.start)
  const lp = useLongPress((x, y) => (onSel(me), api.menuAt(x, y, menu)))
  const size = seg.kind === 'part' ? seg.p.size : seg.size
  const grow = Math.max(1, Math.round((size / disk.size) * 100))
  return (
    <button
      className={`dm-seg ${seg.kind === 'free' ? 'free' : 'prim'} ${on ? 'on' : ''}`}
      style={{ flexGrow: grow }}
      data-seg={seg.kind === 'part' ? (seg.p.letter ?? `p${seg.i}`) : 'free'}
      onClick={() => onSel(me)}
      onDoubleClick={() => !api.compact && onOpen()}
      {...lp}
    >
      <i className="dm-bar" />
      {seg.kind === 'part' ? (
        <>
          <b>{seg.p.letter ? volName(d, disk, seg.i) : seg.p.label || ''}</b>
          <span>
            {fmtMB(seg.p.size)} {seg.p.fs ?? 'RAW'}
          </span>
          <span>{volStatus(disk, seg.p)}</span>
        </>
      ) : (
        <>
          <b>{fmtMB(seg.size)}</b>
          <span>Nieprzydzielone</span>
        </>
      )}
    </button>
  )
}

// ---------------- Inicjowanie dysku ----------------
function InitDlg({ st, onOk, onCancel }: { st: PcState; onOk: (disks: number[], style: 'mbr' | 'gpt') => void; onCancel: () => void }) {
  const list = disksOf(st)
    .map((d, i) => ({ d, i }))
    .filter((x) => !x.d.style && !x.d.offline)
  const [chk, setChk] = useState<number[]>(list.map((x) => x.i))
  const [style, setStyle] = useState<'mbr' | 'gpt'>('gpt')
  return (
    <SvModal
      title="Inicjowanie dysku"
      buttons={
        <>
          <button className="w-btn primary" disabled={!chk.length} onClick={() => onOk(chk, style)}>
            OK
          </button>
          <button className="w-btn" onClick={onCancel}>
            Anuluj
          </button>
        </>
      }
    >
      <p>Aby Menedżer dysków logicznych mógł uzyskać dostęp do dysku, należy go zainicjować.</p>
      <p>Wybierz dyski:</p>
      <div className="sv-list" role="listbox" aria-label="Wybierz dyski">
        {list.length ? (
          list.map((x) => (
            <label key={x.i} className="w-check">
              <input type="checkbox" checked={chk.includes(x.i)} onChange={(e) => setChk((c) => (e.target.checked ? [...c, x.i] : c.filter((y) => y !== x.i)))} /> Dysk {x.i}
            </label>
          ))
        ) : (
          <span className="dm-note">Wszystkie dyski są już zainicjowane.</span>
        )}
      </div>
      <p>Użyj następującego stylu partycji dla wybranych dysków:</p>
      <label className="w-radio">
        <input type="radio" name="dm-style" checked={style === 'mbr'} onChange={() => setStyle('mbr')} /> MBR (Główny rekord rozruchowy)
      </label>
      <label className="w-radio">
        <input type="radio" name="dm-style" checked={style === 'gpt'} onChange={() => setStyle('gpt')} /> GPT (Tabela partycji GUID)
      </label>
      <p className="dm-note">Uwaga: Styl partycji GPT nie jest rozpoznawany przez wszystkie poprzednie wersje systemu Windows.</p>
    </SvModal>
  )
}

// ---------------- Kreator nowych woluminów prostych ----------------
const WIZ_HEAD: [string, string][] = [
  ['', ''],
  ['Określanie rozmiaru woluminu', 'Wybierz rozmiar woluminu mieszczący się między rozmiarem maksymalnym a minimalnym.'],
  ['Przypisywanie litery dysku lub ścieżki', 'Aby ułatwić dostęp do partycji, można przypisać jej literę dysku lub ścieżkę.'],
  ['Formatowanie partycji', 'Aby zapisywać dane na tej partycji, należy ją najpierw sformatować.'],
  ['', ''],
]

function NewVolWizard({ st, d, start, onDone, onCancel }: { st: PcState; d: number; start: number; onDone: (r: DiskOp) => void; onCancel: () => void }) {
  const disk = disksOf(st)[d]
  const reg = freeRegions(disk).find((r) => r.start === start) ?? freeRegions(disk)[0]
  const max = reg?.size ?? 0
  const [page, setPage] = useState(0)
  const [size, setSize] = useState(String(max))
  const [lm, setLm] = useState<'letter' | 'folder' | 'none'>('letter')
  const [letter, setLetterV] = useState(nextLetter(st))
  const [fmt, setFmt] = useState(true)
  const [fs, setFs] = useState<Fs>('NTFS')
  const [alloc, setAlloc] = useState('Domyślne')
  const [label, setLabel] = useState('Nowy wolumin')
  const [quick, setQuick] = useState(true)
  const [msg, show] = useMsg()
  const n = Number(size)
  const fsOpts = FS_LIST.filter((f) => f !== 'FAT32' || n <= FAT32_MAX)
  const next = () => {
    if (page === 1 && !(Number.isInteger(n) && n >= 8 && n <= max)) return void show('Kreator nowych woluminów prostych', `Rozmiar woluminu musi mieścić się między 8 MB a ${max} MB.`, 'error')
    if (page === 2 && lm === 'folder') return void show('Kreator nowych woluminów prostych', 'Montowanie w folderze NTFS nie jest dostępne w symulatorze. Przypisz literę dysku.', 'info')
    if (page === 3 && fmt) {
      const e = labelError(fs, label)
      if (e) return void show('Kreator nowych woluminów prostych', e, 'error')
      if (!fsOpts.includes(fs)) setFs('NTFS')
    }
    setPage(page + 1)
  }
  const finish = () => onDone(createVolume(st, d, { start: reg?.start, size: n, letter: lm === 'letter' ? letter : undefined, ...(fmt ? { fs, label, alloc } : {}) }))
  const [h, sub] = WIZ_HEAD[page]
  return (
    <SvModal
      title="Kreator nowych woluminów prostych"
      wide
      buttons={
        <>
          <button className="w-btn" disabled={page === 0} onClick={() => setPage(page - 1)}>
            &lt; Wstecz
          </button>
          {page < 4 ? (
            <button className="w-btn primary" onClick={next}>
              Dalej &gt;
            </button>
          ) : (
            <button className="w-btn primary" onClick={finish}>
              Zakończ
            </button>
          )}
          <button className="w-btn" onClick={onCancel}>
            Anuluj
          </button>
        </>
      }
    >
      {h && (
        <div className="dm-wizhead">
          <b>{h}</b>
          <span>{sub}</span>
        </div>
      )}
      {page === 0 && (
        <div className="dm-welcome">
          <h3>Kreator nowych woluminów prostych — Zapraszamy!</h3>
          <p>Ten kreator pomaga w utworzeniu woluminu prostego na dysku.</p>
          <p>Wolumin prosty może znajdować się tylko na jednym dysku.</p>
          <p>Aby kontynuować, kliknij przycisk Dalej.</p>
        </div>
      )}
      {page === 1 && (
        <div className="dm-form">
          <span>Maksymalne miejsce na dysku w MB:</span>
          <b>{max}</b>
          <span>Minimalne miejsce na dysku w MB:</span>
          <b>8</b>
          <label htmlFor="dm-size">Rozmiar woluminu prostego w MB:</label>
          <input id="dm-size" className="w-input" inputMode="numeric" value={size} onChange={(e) => setSize(e.target.value.replace(/\D/g, ''))} />
        </div>
      )}
      {page === 2 && (
        <>
          <label className="w-radio">
            <input type="radio" name="dm-lm" checked={lm === 'letter'} onChange={() => setLm('letter')} /> Przypisz następującą literę dysku:
          </label>
          <select className="w-input dm-letter" id="dm-letter" aria-label="Litera dysku" disabled={lm !== 'letter'} value={letter} onChange={(e) => setLetterV(e.target.value)}>
            {freeLetters(st).map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
          <label className="w-radio">
            <input type="radio" name="dm-lm" checked={lm === 'folder'} onChange={() => setLm('folder')} /> Zamontuj w następującym pustym folderze NTFS:
          </label>
          <label className="w-radio">
            <input type="radio" name="dm-lm" checked={lm === 'none'} onChange={() => setLm('none')} /> Nie przypisuj litery dysku ani ścieżki dysku
          </label>
        </>
      )}
      {page === 3 && (
        <>
          <p>Wybierz, czy chcesz sformatować ten wolumin, a jeśli tak, to jakich ustawień chcesz użyć.</p>
          <label className="w-radio">
            <input type="radio" name="dm-fmt" checked={!fmt} onChange={() => setFmt(false)} /> Nie formatuj tego woluminu
          </label>
          <label className="w-radio">
            <input type="radio" name="dm-fmt" checked={fmt} onChange={() => setFmt(true)} /> Formatuj ten wolumin z następującymi ustawieniami:
          </label>
          <FmtFields disabled={!fmt} fs={fs} setFs={setFs} fsOpts={fsOpts} alloc={alloc} setAlloc={setAlloc} label={label} setLabel={setLabel} quick={quick} setQuick={setQuick} />
        </>
      )}
      {page === 4 && (
        <div className="dm-welcome">
          <h3>Kończenie pracy Kreatora nowych woluminów prostych</h3>
          <p>Kreator nowych woluminów prostych został pomyślnie ukończony.</p>
          <p>Wybrano następujące ustawienia:</p>
          <pre className="dm-summary">
            {[
              'Typ woluminu: Wolumin prosty',
              `Wybrany dysk: Dysk ${d}`,
              `Rozmiar woluminu: ${n} MB`,
              `Litera dysku lub ścieżka: ${lm === 'letter' ? letter + ':' : 'Brak'}`,
              `System plików: ${fmt ? fs : 'Brak'}`,
              `Rozmiar jednostki alokacji: ${fmt ? alloc : 'Brak'}`,
              `Etykieta woluminu: ${fmt ? label : 'Brak'}`,
              `Szybkie formatowanie: ${fmt && quick ? 'Tak' : 'Nie'}`,
            ].join('\n')}
          </pre>
          <p>Aby zamknąć tego kreatora, kliknij przycisk Zakończ.</p>
        </div>
      )}
      {msg}
    </SvModal>
  )
}

function FmtFields(p: { disabled?: boolean; fs: Fs; setFs: (f: Fs) => void; fsOpts: Fs[]; alloc: string; setAlloc: (a: string) => void; label: string; setLabel: (l: string) => void; quick: boolean; setQuick: (q: boolean) => void }) {
  return (
    <div className="dm-form">
      <label htmlFor="dm-fs">System plików:</label>
      <select id="dm-fs" className="w-input" disabled={p.disabled} value={p.fs} onChange={(e) => p.setFs(e.target.value as Fs)}>
        {p.fsOpts.map((f) => (
          <option key={f}>{f}</option>
        ))}
      </select>
      <label htmlFor="dm-alloc">Rozmiar jednostki alokacji:</label>
      <select id="dm-alloc" className="w-input" disabled={p.disabled} value={p.alloc} onChange={(e) => p.setAlloc(e.target.value)}>
        {ALLOC_UNITS.map((f) => (
          <option key={f}>{f}</option>
        ))}
      </select>
      <label htmlFor="dm-label">Etykieta woluminu:</label>
      <input id="dm-label" className="w-input" disabled={p.disabled} value={p.label} onChange={(e) => p.setLabel(e.target.value)} autoCapitalize="off" autoCorrect="off" spellCheck={false} />
      <span />
      <label className="w-check">
        <input type="checkbox" disabled={p.disabled} checked={p.quick} onChange={(e) => p.setQuick(e.target.checked)} /> Wykonaj szybkie formatowanie
      </label>
      <span />
      <label className="w-check">
        <input type="checkbox" disabled={p.disabled || p.fs !== 'NTFS'} /> Włącz kompresję plików i folderów
      </label>
    </div>
  )
}

// ---------------- Zmień literę dysku i ścieżki ----------------
function LetterDlg({ st, d, i, onOk, onCancel }: { st: PcState; d: number; i: number; onOk: (l: string) => void; onCancel: () => void }) {
  const disk = disksOf(st)[d]
  const p = disk.parts[i]
  const [edit, setEdit] = useState<null | 'add' | 'change'>(null)
  const [l, setL] = useState(p.letter ?? nextLetter(st))
  const opts = [...(p.letter ? [p.letter] : []), ...freeLetters(st)].sort()
  return (
    <SvModal
      title={`Zmienianie litery dysku i ścieżek dla ${volName(d, disk, i)}`}
      buttons={
        edit ? (
          <>
            <button className="w-btn primary" onClick={() => onOk(l)}>
              OK
            </button>
            <button className="w-btn" onClick={() => setEdit(null)}>
              Anuluj
            </button>
          </>
        ) : (
          <button className="w-btn" onClick={onCancel}>
            Anuluj
          </button>
        )
      }
    >
      {!edit ? (
        <>
          <p>Zezwalaj na dostęp do tego woluminu przy użyciu następujących liter dysków i ścieżek:</p>
          <div className="sv-list" role="listbox" aria-label="Litery dysków">
            {p.letter && <div className="on">{p.letter}:</div>}
          </div>
          <div className="dm-btns">
            <button className="w-btn" disabled={!!p.letter} onClick={() => setEdit('add')}>
              Dodaj...
            </button>
            <button className="w-btn" disabled={!p.letter} onClick={() => setEdit('change')}>
              Zmień...
            </button>
            <button className="w-btn" disabled={!p.letter} onClick={() => onOk('')}>
              Usuń
            </button>
          </div>
        </>
      ) : (
        <>
          <p>{edit === 'add' ? 'Dodawanie litery dysku lub ścieżki' : 'Zmienianie litery dysku lub ścieżki'}</p>
          <label className="w-radio">
            <input type="radio" checked readOnly /> Przypisz następującą literę dysku:
          </label>
          <select className="w-input dm-letter" id="dm-newletter" aria-label="Nowa litera dysku" value={l} onChange={(e) => setL(e.target.value)}>
            {opts.map((x) => (
              <option key={x} value={x}>
                {x}
              </option>
            ))}
          </select>
        </>
      )}
    </SvModal>
  )
}

// ---------------- Formatuj ----------------
function FormatDlg({ st, d, i, onOk, onCancel }: { st: PcState; d: number; i: number; onOk: (fs: Fs, label: string, alloc: string) => void; onCancel: () => void }) {
  const p = disksOf(st)[d].parts[i]
  const [fs, setFs] = useState<Fs>(p.fs ?? 'NTFS')
  const [alloc, setAlloc] = useState(p.alloc ?? 'Domyślne')
  const [label, setLabel] = useState(p.label ?? '')
  const [quick, setQuick] = useState(true)
  const [msg, show] = useMsg()
  const fsOpts = FS_LIST.filter((f) => f !== 'FAT32' || p.size <= FAT32_MAX)
  return (
    <SvModal
      title={`Formatuj ${p.letter ? p.letter + ':' : volName(d, disksOf(st)[d], i)}`}
      buttons={
        <>
          <button
            className="w-btn primary"
            onClick={() => {
              const e = labelError(fs, label)
              if (e) return void show('Formatuj', e, 'error')
              onOk(fs, label, alloc)
            }}
          >
            OK
          </button>
          <button className="w-btn" onClick={onCancel}>
            Anuluj
          </button>
        </>
      }
    >
      <FmtFields fs={fs} setFs={setFs} fsOpts={fsOpts} alloc={alloc} setAlloc={setAlloc} label={label} setLabel={setLabel} quick={quick} setQuick={setQuick} />
      {msg}
    </SvModal>
  )
}

// ---------------- Rozszerz / Zmniejsz ----------------
function SizeDlg({ title, kind, st, d, i, onOk, onCancel }: { title: string; kind: 'extend' | 'shrink'; st: PcState; d: number; i: number; onOk: (n: number) => void; onCancel: () => void }) {
  const disk = disksOf(st)[d]
  const p = disk.parts[i]
  const max = kind === 'extend' ? extendMax(disk, i) : shrinkMax(st, p)
  const [v, setV] = useState(String(max))
  const n = Number(v) || 0
  return (
    <SvModal
      title={title}
      buttons={
        <>
          <button className="w-btn primary" onClick={() => onOk(n)}>
            {kind === 'extend' ? 'Zakończ' : 'Zmniejsz'}
          </button>
          <button className="w-btn" onClick={onCancel}>
            Anuluj
          </button>
        </>
      }
    >
      <Group>
        <div className="dm-form">
          {kind === 'extend' ? (
            <>
              <span>Całkowity rozmiar woluminu w megabajtach (MB):</span>
              <b>{p.size}</b>
              <span>Maksymalne dostępne miejsce w MB:</span>
              <b>{max}</b>
              <label htmlFor="dm-n">Wybierz ilość miejsca w MB:</label>
              <input id="dm-n" className="w-input" inputMode="numeric" value={v} onChange={(e) => setV(e.target.value.replace(/\D/g, ''))} />
            </>
          ) : (
            <>
              <span>Całkowity rozmiar przed zmniejszeniem w MB:</span>
              <b>{p.size}</b>
              <span>Rozmiar dostępnego miejsca do zmniejszenia w MB:</span>
              <b>{max}</b>
              <label htmlFor="dm-n">Wprowadź ilość miejsca do zmniejszenia w MB:</label>
              <input id="dm-n" className="w-input" inputMode="numeric" value={v} onChange={(e) => setV(e.target.value.replace(/\D/g, ''))} />
              <span>Całkowity rozmiar po zmniejszeniu w MB:</span>
              <b>{p.size - n}</b>
            </>
          )}
        </div>
      </Group>
    </SvModal>
  )
}

// ---------------- diskmgmt.msc ----------------
export function DiskMgmt(_p: WinProps) {
  const dm = useDiskMgmt()
  return (
    <Mmc title={TITLE} nodes={[{ id: 'disk', label: TITLE, icon: <IcDrive size={14} />, depth: 0 }]} cur="disk" onNode={() => {}} actions={dm.actions}>
      {dm.center}
      {dm.dialogs}
    </Mmc>
  )
}
