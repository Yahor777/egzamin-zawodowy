// Windows 11 settings asked for by the INF.02 sheets, as in Polish Windows 11 23H2:
// Ustawienia → Personalizacja (Tło, Kolory, Pasek zadań), Bluetooth i urządzenia → Mysz, Ułatwienia dostępu → Kursor tekstowy,
// System → Zasilanie, Czas i język → Data i godzina; Panel sterowania → Mysz (main.cpl), Opcje folderów,
// Funkcje systemu Windows (optionalfeatures), Atrybuty zaawansowane (EFS / kompresja). Logic and defaults: prefs.ts.
import { useState, type CSSProperties, type ReactNode } from 'react'
import type { PcState } from '../net'
import { children, isDir } from './fs'
import { IcChevron, IcDrive, IcFolder, IcSettings } from './icons'
import {
  ACCENTS, BG_COLORS, DEFAULTS, FEATURES, MOUSE_SCHEMES, POWER_OPTIONS, TC_COLORS, TIMEZONES,
  applyAttrs, attrsOf, colorName, ntfsVolume, cplToSpeed, featureList, prefsOf, setPrefs, speedToCpl, tzOf, zonedNow, type BgKind, type FileAttrs, type PcPrefs,
} from './prefs'
import { Crumbs, Row } from './settings'
import { Buttons, Group, Tabs, Toggle, usePc, type WinProps } from './ui'
import './prefs.css'

const IMG = /\.(jpe?g|png|bmp|gif|tiff?|heic|webp)$/i
const up = (s: string) => s.toUpperCase()

/** a picture file shown as a gradient derived from its name (there are no real image files in the simulator) */
export function pictureCss(path: string): string {
  let h = 0
  for (const ch of path.toLowerCase()) h = (h * 31 + ch.charCodeAt(0)) % 360
  return `radial-gradient(ellipse 50% 40% at 30% 70%, hsl(${(h + 60) % 360} 70% 62% / .9), transparent 70%), linear-gradient(150deg, hsl(${h} 55% 22%), hsl(${(h + 40) % 360} 60% 42%))`
}
const DEFAULT_WALL = DEFAULTS.bg.picture

/** desktop background: Group Policy first, then Ustawienia → Personalizacja → Tło */
export function wallpaperStyle(st: PcState): CSSProperties | undefined {
  const gp = st.applied?.policies.wallpaper?.path
  if (gp) return { background: pictureCss(gp) }
  const bg = prefsOf(st).bg
  if (bg.kind === 'solid') return { background: bg.color ?? '#000' }
  if (bg.kind === 'slideshow') return { background: pictureCss(bg.folder ?? 'slides') }
  if (bg.kind === 'spotlight') return { background: pictureCss('spotlight') }
  if (bg.picture && bg.picture.toLowerCase() !== DEFAULT_WALL.toLowerCase()) return { background: pictureCss(bg.picture) }
  return undefined
}

/** classes and CSS variables of the desktop root: dark mode, accent, taskbar */
export function deskLook(st: PcState): { cls: string; style: CSSProperties } {
  const p = prefsOf(st)
  const cls = [p.winMode === 'dark' ? 'w-dark-sys' : '', p.appMode === 'dark' ? 'w-dark-app' : '', p.tbAlign === 'left' ? 'tb-left' : '', p.tbAutoHide ? 'tb-autohide' : '', p.tcIndicator ? 'tc-ind' : ''].filter(Boolean).join(' ')
  const accent = p.accent === 'auto' ? '#0078D4' : p.accent
  const style = { '--w-accent': accent === '#0078D4' ? '#005fb8' : accent, '--w-accent2': accent, '--tc-color': p.tcColor } as CSSProperties
  return { cls, style }
}

// ---------------------------------------------------------------- small controls
function Swatches({ colors, value, onPick, disabled, label, cols = 8 }: { colors: string[]; value: string | undefined; onPick: (c: string) => void; disabled?: boolean; label: string; cols?: number }) {
  return (
    <div className="pf-sw" role="radiogroup" aria-label={label} style={{ '--cols': cols } as CSSProperties}>
      {colors.map((c) => (
        <button key={c} role="radio" aria-checked={up(value ?? '') === up(c)} aria-label={`${colorName(c)} ${c}`} title={`${colorName(c)} (${c})`} disabled={disabled} className={up(value ?? '') === up(c) ? 'on' : ''} style={{ background: c }} onClick={() => onPick(c)} />
      ))}
    </div>
  )
}

function Slider({ id, min, max, value, onChange, label, left, right, disabled, show = true }: { id?: string; min: number; max: number; value: number; onChange: (v: number) => void; label: string; left?: string; right?: string; disabled?: boolean; show?: boolean }) {
  return (
    <span className="pf-slider">
      {left && <small>{left}</small>}
      <input id={id} type="range" min={min} max={max} step={1} value={value} disabled={disabled} aria-label={label} onChange={(e) => onChange(Number(e.target.value))} />
      {right && <small>{right}</small>}
      {show && <output aria-hidden="true">{value}</output>}
    </span>
  )
}

function Select<T extends string | number>({ id, value, options, onChange, label, disabled }: { id?: string; value: T; options: [T, string][]; onChange: (v: T) => void; label: string; disabled?: boolean }) {
  return (
    <select id={id} className="w11-select pf-sel" aria-label={label} value={String(value)} disabled={disabled} onChange={(e) => onChange(options.find((o) => String(o[0]) === e.target.value)![0])}>
      {options.map(([v, t]) => (
        <option key={String(v)} value={String(v)}>
          {t}
        </option>
      ))}
    </select>
  )
}

/** a settings card: title (+ description) on the left, control on the right; wraps on a phone */
function Card({ title, sub, children, icon, id }: { title: string; sub?: string; children?: ReactNode; icon?: ReactNode; id?: string }) {
  return (
    <div className="set-row pf-card" id={id}>
      {icon && <span className="set-row-ic">{icon}</span>}
      <span className="set-row-t">
        <strong>{title}</strong>
        {sub && <span>{sub}</span>}
      </span>
      {children && <span className="pf-ctl">{children}</span>}
    </div>
  )
}

function CustomColor({ value, onPick, label }: { value: string; onPick: (c: string) => void; label: string }) {
  const [open, setOpen] = useState(false)
  const [v, setV] = useState(value)
  const ok = /^#[0-9a-f]{6}$/i.test(v.trim())
  return (
    <>
      <button className="w11-btn" onClick={() => (setV(value), setOpen(true))}>
        Wyświetl kolory
      </button>
      {open && (
        <div className="w11-veil">
          <div className="w11-dlg" role="dialog" aria-label={label}>
            <h2>{label}</h2>
            <div className="pf-preview-sw" style={{ background: ok ? v : '#fff' }} />
            <label className="w11-field">
              Szesnastkowo (#RRGGBB)
              <input className="w11-input" value={v} onChange={(e) => setV(e.target.value)} autoCapitalize="off" autoCorrect="off" spellCheck={false} aria-label="Kolor szesnastkowo" />
            </label>
            <div className="w11-btns">
              <button className="w11-btn accent" disabled={!ok} onClick={() => (onPick(up(v.trim())), setOpen(false))}>
                Gotowe
              </button>
              <button className="w11-btn" onClick={() => setOpen(false)}>
                Anuluj
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

/** "Otwieranie" — choose a picture (or a folder for a slideshow) on the local disks */
export function PicturePicker({ folder, onPick, onClose }: { folder?: boolean; onPick: (p: string) => void; onClose: () => void }) {
  const api = usePc()
  const st = api.state
  const drives = ['C', 'D', 'E', 'F'].filter((l) => isDir(st, `${l}:\\`))
  const start = isDir(st, 'E:\\') ? 'E:\\' : 'C:\\Users\\Administrator\\Pictures'
  const [dir, setDir] = useState<string>(start)
  const [sel, setSel] = useState<string | null>(null)
  const list = dir === '' ? [] : children(st, dir).filter((c) => c.dir || (!folder && IMG.test(c.name)))
  const join = (n: string) => (dir.endsWith('\\') ? dir + n : `${dir}\\${n}`)
  const upDir = () => (/^[a-z]:\\$/i.test(dir) ? setDir('') : setDir(dir.slice(0, dir.lastIndexOf('\\')) || dir.slice(0, 3)))
  return (
    <div className="w-modal-veil">
      <div className="w-msg sv-modal wide pf-pick" role="dialog" aria-label={folder ? 'Wybieranie folderu' : 'Otwieranie'}>
        <div className="w-msg-title">
          <span>{folder ? 'Wybieranie folderu' : 'Otwieranie'}</span>
        </div>
        <div className="sv-modal-body">
          <div className="pf-pick-bar">
            <button className="w-btn" aria-label="W górę" disabled={dir === ''} onClick={upDir}>
              <IcChevron dir="up" size={12} />
            </button>
            <input className="w-input" aria-label="Ścieżka" value={dir || 'Ten komputer'} onChange={(e) => setDir(e.target.value)} spellCheck={false} autoCapitalize="off" autoCorrect="off" />
          </div>
          <div className="pf-pick-list" role="listbox" aria-label="Elementy">
            {dir === '' &&
              drives.map((l) => (
                <button key={l} role="option" aria-selected={false} onClick={() => setDir(`${l}:\\`)}>
                  <IcDrive size={18} /> {l === 'E' ? `DOKUMENTACJA (${l}:)` : `Dysk lokalny (${l}:)`}
                </button>
              ))}
            {dir !== '' && !isDir(st, dir) && <p className="sv-sub">Ścieżka „{dir}” nie istnieje.</p>}
            {list.map((c) => (
              <button key={c.name} role="option" aria-selected={sel === c.name} className={sel === c.name ? 'on' : ''} data-name={c.name} onClick={() => (c.dir ? (setDir(join(c.name)), setSel(null)) : setSel(c.name))}>
                {c.dir ? <IcFolder size={18} /> : <span className="pf-thumb" style={{ background: pictureCss(join(c.name)) }} />} {c.name}
              </button>
            ))}
            {dir !== '' && isDir(st, dir) && !list.length && <p className="sv-sub">Żaden element nie pasuje do kryteriów wyszukiwania.</p>}
          </div>
          {!folder && <p className="sv-sub">Nazwa pliku: {sel ?? ''} — Pliki obrazów (*.jpg;*.jpeg;*.bmp;*.dib;*.png;*.jfif;*.jpe;*.gif;*.tif;*.tiff;*.wdp;*.heic;*.heif;*.heics;*.heifs;*.hif;*.avci;*.avcs;*.avif;*.avifs;*.jxr;*.jxl)</p>}
        </div>
        <div className="w-msg-btns">
          <button className="w-btn primary" id="pick-ok" disabled={folder ? !dir || !isDir(st, dir) : !sel} onClick={() => onPick(folder ? dir : join(sel!))}>
            {folder ? 'Wybierz ten folder' : 'Wybierz obraz'}
          </button>
          <button className="w-btn" onClick={onClose}>
            Anuluj
          </button>
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- Personalizacja
function managed(st: PcState) {
  const ap = st.applied
  return { wall: !!ap?.policies.wallpaper, locked: !!ap && 'nochgbg' in ap.policies }
}

function Preview({ st }: { st: PcState }) {
  const p = prefsOf(st)
  const look = wallpaperStyle(st)
  return (
    <div className={`pf-prev ${p.winMode === 'dark' ? 'dark' : ''}`} aria-hidden="true">
      <div className="pf-prev-wall" style={look ?? {}} />
      <div className="pf-prev-win" style={{ borderTopColor: p.accent === 'auto' ? '#0078D4' : p.accent }} />
      <div className={`pf-prev-tb ${p.tbAlign === 'left' ? 'left' : ''}`}>
        <i />
        <i />
        <i />
      </div>
    </div>
  )
}

export function PersonPage({ go }: { go: (a: string) => void }) {
  const api = usePc()
  const st = api.state
  const p = prefsOf(st)
  const m = managed(st)
  return (
    <>
      <h1 className="set-h">Personalizacja</h1>
      {(m.wall || m.locked) && (
        <p className="set-muted" role="status">
          Niektóre ustawienia są zarządzane przez Twoją organizację.
        </p>
      )}
      <div className="pf-top">
        <Preview st={st} />
      </div>
      <Row icon={<IcSettings size={20} />} title="Tło" sub="Obraz tła, kolor, pokaz slajdów" onClick={() => go('bg')} />
      <Row icon={<IcSettings size={20} />} title="Kolory" sub="Kolor akcentu, efekty przezroczystości, motyw kolorów" onClick={() => go('colors')} />
      <Row icon={<IcSettings size={20} />} title="Motywy" sub="Instalowanie, tworzenie, zarządzanie" />
      <Row icon={<IcSettings size={20} />} title="Ekran blokady" sub="Obrazy ekranu blokady, aplikacje, animacje" />
      <Row icon={<IcSettings size={20} />} title="Start" sub="Ostatnio używane aplikacje i elementy, foldery" />
      <Row icon={<IcSettings size={20} />} title="Pasek zadań" sub="Zachowania paska zadań, przypięcia systemowe" onClick={() => go('taskbar')} />
      <p className="set-muted pf-note">Tryb: {p.mode === 'dark' ? 'ciemny' : p.mode === 'light' ? 'jasny' : 'niestandardowy'}</p>
    </>
  )
}

const BG_KINDS: [BgKind, string][] = [
  ['picture', 'Obraz'],
  ['solid', 'Jednolity kolor'],
  ['slideshow', 'Pokaz slajdów'],
  ['spotlight', 'Windows: Spotlight'],
]
const FITS = ['Wypełnienie', 'Dopasuj', 'Rozciągnij', 'Sąsiadująco', 'Wyśrodkuj', 'Rozpiętość']
const INTERVALS = ['1 minuta', '10 minut', '30 minut', '1 godzina', '6 godzin', '1 dzień']
const RECENT = [DEFAULT_WALL, 'C:\\Windows\\Web\\Wallpaper\\Windows\\img19.jpg', 'C:\\Windows\\Web\\Wallpaper\\ThemeA\\img20.jpg', 'C:\\Windows\\Web\\Wallpaper\\ThemeB\\img24.jpg', 'C:\\Windows\\Web\\Wallpaper\\ThemeC\\img28.jpg']

export function BgPage({ go }: { go: (a: string) => void }) {
  const api = usePc()
  const st = api.state
  const p = prefsOf(st)
  const bg = p.bg
  const m = managed(st)
  const dis = m.wall || m.locked
  const [pick, setPick] = useState<null | 'file' | 'folder'>(null)
  const set = (patch: Partial<NonNullable<PcPrefs['bg']>>) => api.update((s) => setPrefs(s, { bg: { ...prefsOf(s).bg, ...patch } }))
  const recent = [...new Set([...(bg.picture ? [bg.picture] : []), ...RECENT].map((x) => x))].slice(0, 5)
  return (
    <>
      <Crumbs items={[['Personalizacja', 'person'], ['Tło']]} go={go} />
      {dis && (
        <p className="set-muted" role="status">
          Niektóre ustawienia są zarządzane przez Twoją organizację.
        </p>
      )}
      <div className="pf-top">
        <Preview st={st} />
      </div>
      <Card title="Personalizuj tło" sub="Obraz tła jest wyświetlany na pulpicie; możesz wybrać obraz, jednolity kolor lub pokaz slajdów.">
        <Select id="bg-kind" label="Personalizuj tło" value={bg.kind} options={BG_KINDS} disabled={dis} onChange={(k) => set({ kind: k, ...(k === 'solid' && !bg.color ? { color: '#0078D4' } : {}) })} />
      </Card>
      {bg.kind === 'picture' && (
        <>
          <div className="set-card">
            <strong className="pf-lbl">Ostatnie obrazy</strong>
            <div className="pf-recent">
              {recent.map((r) => (
                <button key={r} disabled={dis} aria-label={r.split('\\').pop()} title={r} className={r.toLowerCase() === (bg.picture ?? '').toLowerCase() ? 'on' : ''} style={{ background: r === DEFAULT_WALL ? undefined : pictureCss(r) }} onClick={() => set({ picture: r })} />
              ))}
            </div>
          </div>
          <Card title="Wybierz zdjęcie">
            <button className="w11-btn" id="bg-browse" disabled={dis} onClick={() => setPick('file')}>
              Przeglądaj zdjęcia
            </button>
          </Card>
          <Card title="Wybierz dopasowanie dla obrazu pulpitu">
            <Select label="Wybierz dopasowanie dla obrazu pulpitu" value={bg.fit ?? 'Wypełnienie'} options={FITS.map((f) => [f, f] as [string, string])} disabled={dis} onChange={(f) => set({ fit: f })} />
          </Card>
          {bg.picture && <p className="set-muted" id="bg-current">Bieżący obraz: {bg.picture}</p>}
        </>
      )}
      {bg.kind === 'solid' && (
        <>
          <div className="set-card">
            <strong className="pf-lbl">Wybierz kolor tła</strong>
            <Swatches colors={BG_COLORS} cols={6} value={bg.color} disabled={dis} label="Wybierz kolor tła" onPick={(c) => set({ color: c })} />
          </div>
          <Card title="Kolory niestandardowe">
            <CustomColor value={bg.color ?? '#000000'} label="Wybierz kolor tła niestandardowego" onPick={(c) => set({ color: c })} />
          </Card>
          <p className="set-muted" id="bg-color">
            Wybrany kolor: {colorName(bg.color ?? '')} ({bg.color})
          </p>
        </>
      )}
      {bg.kind === 'slideshow' && (
        <>
          <Card title="Wybierz album zdjęć dla pokazu slajdów" sub={bg.folder ?? 'C:\\Users\\Administrator\\Pictures'}>
            <button className="w11-btn" disabled={dis} onClick={() => setPick('folder')}>
              Przeglądaj
            </button>
          </Card>
          <Card title="Zmieniaj obraz co">
            <Select label="Zmieniaj obraz co" value={bg.interval ?? '30 minut'} options={INTERVALS.map((f) => [f, f] as [string, string])} disabled={dis} onChange={(f) => set({ interval: f })} />
          </Card>
          <Card title="Losowa kolejność obrazów">
            <Toggle on={!!bg.shuffle} disabled={dis} label="Losowa kolejność obrazów" onChange={(v) => set({ shuffle: v })} />
          </Card>
          <Card title="Wybierz dopasowanie dla obrazu pulpitu">
            <Select label="Wybierz dopasowanie dla obrazu pulpitu" value={bg.fit ?? 'Wypełnienie'} options={FITS.map((f) => [f, f] as [string, string])} disabled={dis} onChange={(f) => set({ fit: f })} />
          </Card>
        </>
      )}
      {pick && <PicturePicker folder={pick === 'folder'} onClose={() => setPick(null)} onPick={(x) => (set(pick === 'folder' ? { folder: x } : { picture: x }), setPick(null))} />}
    </>
  )
}

export function ColorsPage({ go }: { go: (a: string) => void }) {
  const api = usePc()
  const p = prefsOf(api.state)
  const set = (patch: Partial<PcPrefs>) => api.update((s) => setPrefs(s, patch))
  const auto = p.accent === 'auto'
  return (
    <>
      <Crumbs items={[['Personalizacja', 'person'], ['Kolory']]} go={go} />
      <div className="pf-top">
        <Preview st={api.state} />
      </div>
      <Card title="Wybierz tryb" sub="Zmień kolory wyświetlane w systemie Windows i aplikacjach">
        <Select id="color-mode" label="Wybierz tryb" value={p.mode} options={[['light', 'Jasny'], ['dark', 'Ciemny'], ['custom', 'Niestandardowy']]} onChange={(v) => set({ mode: v })} />
      </Card>
      {p.mode === 'custom' && (
        <>
          <Card title="Wybierz domyślny tryb systemu Windows">
            <Select label="Wybierz domyślny tryb systemu Windows" value={p.winMode} options={[['light', 'Jasny'], ['dark', 'Ciemny']]} onChange={(v) => set({ winMode: v })} />
          </Card>
          <Card title="Wybierz domyślny tryb aplikacji">
            <Select label="Wybierz domyślny tryb aplikacji" value={p.appMode} options={[['light', 'Jasny'], ['dark', 'Ciemny']]} onChange={(v) => set({ appMode: v })} />
          </Card>
        </>
      )}
      <Card title="Efekty przezroczystości" sub="Okna i powierzchnie wyglądają na przezroczyste">
        <Toggle on={p.transparency} label="Efekty przezroczystości" onChange={(v) => set({ transparency: v })} />
      </Card>
      <Card title="Kolor akcentu">
        <Select id="accent-mode" label="Kolor akcentu" value={auto ? 'auto' : 'manual'} options={[['manual', 'Ręcznie'], ['auto', 'Automatycznie']]} onChange={(v) => set({ accent: v === 'auto' ? 'auto' : '#0078D4' })} />
      </Card>
      <div className="set-card">
        <strong className="pf-lbl">Ostatnie kolory</strong>
        <Swatches colors={['#0078D4', '#10893E', '#E81123', '#FF8C00', '#744DA9']} cols={5} value={auto ? undefined : p.accent} disabled={auto} label="Ostatnie kolory" onPick={(c) => set({ accent: c })} />
        <strong className="pf-lbl">Kolory systemu Windows</strong>
        <Swatches colors={ACCENTS} value={auto ? undefined : p.accent} disabled={auto} label="Kolory systemu Windows" onPick={(c) => set({ accent: c })} />
      </div>
      <Card title="Kolory niestandardowe">
        <CustomColor value={auto ? '#0078D4' : p.accent} label="Wybierz niestandardowy kolor akcentu" onPick={(c) => set({ accent: c })} />
      </Card>
      <p className="set-muted" id="accent-cur">
        Kolor akcentu: {auto ? 'automatycznie' : `${colorName(p.accent)} (${p.accent})`}
      </p>
    </>
  )
}

export function TaskbarPage({ go }: { go: (a: string) => void }) {
  const api = usePc()
  const p = prefsOf(api.state)
  const [open, setOpen] = useState(true)
  const set = (patch: Partial<PcPrefs>) => api.update((s) => setPrefs(s, patch))
  return (
    <>
      <Crumbs items={[['Personalizacja', 'person'], ['Pasek zadań']]} go={go} />
      <h2 className="set-h2">Elementy paska zadań</h2>
      <Card title="Wyszukaj">
        <span className="set-muted">Pole wyszukiwania</span>
      </Card>
      <Card title="Widok zadań">
        <Toggle on disabled label="Widok zadań" onChange={() => {}} />
      </Card>
      <Card title="Widżety">
        <Toggle on={false} disabled label="Widżety" onChange={() => {}} />
      </Card>
      <Row title="Ikony w rogu paska zadań" sub="Pokaż lub ukryj ikony w rogu paska zadań" />
      <Row title="Przepełnienie rogu paska zadań" sub="Wybierz, które ikony mogą być wyświetlane w rogu paska zadań" />
      <button className="set-row click pf-exp" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="set-row-t">
          <strong>Zachowania paska zadań</strong>
          <span>Wyrównanie paska zadań, znaczek, automatyczne ukrywanie i wiele ekranów</span>
        </span>
        <IcChevron dir={open ? 'up' : 'down'} size={12} />
      </button>
      {open && (
        <div className="pf-sub">
          <Card title="Wyrównanie paska zadań">
            <Select id="tb-align" label="Wyrównanie paska zadań" value={p.tbAlign} options={[['left', 'Do lewej'], ['center', 'Środek']]} onChange={(v) => set({ tbAlign: v })} />
          </Card>
          <label className="pf-chk">
            <input type="checkbox" id="tb-autohide" checked={p.tbAutoHide} onChange={(e) => set({ tbAutoHide: e.target.checked })} />
            <span>Automatycznie ukrywaj pasek zadań</span>
          </label>
          <label className="pf-chk">
            <input type="checkbox" defaultChecked disabled />
            <span>Pokaż znaczki na aplikacjach paska zadań</span>
          </label>
          <label className="pf-chk">
            <input type="checkbox" defaultChecked disabled />
            <span>Zaznacz dalszy róg paska zadań, aby wyświetlić pulpit</span>
          </label>
        </div>
      )}
    </>
  )
}

// ---------------------------------------------------------------- Bluetooth i urządzenia → Mysz
export function MousePage({ go }: { go: (a: string) => void }) {
  const api = usePc()
  const p = prefsOf(api.state)
  const set = (patch: Partial<PcPrefs>) => api.update((s) => setPrefs(s, patch))
  return (
    <>
      <Crumbs items={[['Bluetooth i urządzenia', 'bt'], ['Mysz']]} go={go} />
      <Card title="Podstawowy przycisk myszy">
        <Select id="mouse-primary" label="Podstawowy przycisk myszy" value={p.mousePrimary} options={[['left', 'Lewy'], ['right', 'Prawy']]} onChange={(v) => set({ mousePrimary: v })} />
      </Card>
      <Card title="Szybkość wskaźnika myszy">
        <Slider id="mouse-speed" min={1} max={20} value={p.mouseSpeed} label="Szybkość wskaźnika myszy" onChange={(v) => set({ mouseSpeed: v })} />
      </Card>
      <h2 className="set-h2">Przewijanie</h2>
      <Card title="Przewiń za pomocą kółka myszy">
        <Select label="Przewiń za pomocą kółka myszy" value={p.scrollLines < 0 ? 'screen' : 'lines'} options={[['lines', 'Wiele wierszy jednocześnie'], ['screen', 'Jeden ekran jednocześnie']]} onChange={(v) => set({ scrollLines: v === 'screen' ? -1 : 3 })} />
      </Card>
      <Card title="Wierszy do przewinięcia jednocześnie">
        <Slider min={1} max={100} value={Math.max(1, p.scrollLines)} disabled={p.scrollLines < 0} label="Wierszy do przewinięcia jednocześnie" onChange={(v) => set({ scrollLines: v })} />
      </Card>
      <h2 className="set-h2">Ustawienia pokrewne</h2>
      <Row title="Dodatkowe ustawienia myszy" sub="Ikony i widoczność wskaźnika" onClick={() => api.open('mousecpl')} />
      <Row title="Wskaźnik myszy" sub="Rozmiar wskaźnika, kolor" onClick={() => go('access')} />
    </>
  )
}

// ---------------------------------------------------------------- Ułatwienia dostępu → Kursor tekstowy
export function AccessPage({ go }: { go: (a: string) => void }) {
  return (
    <>
      <h1 className="set-h">Ułatwienia dostępu</h1>
      <h2 className="set-h2">Wizja</h2>
      <Row title="Rozmiar tekstu" sub="Rozmiar tekstu wyświetlanego w systemie Windows i aplikacjach" />
      <Row title="Efekty wizualne" sub="Paski przewijania, przezroczystość, animacje, limit czasu powiadomień" />
      <Row title="Wskaźnik myszy i dotyk" sub="Kolor i rozmiar wskaźnika myszy" />
      <Row title="Kursor tekstowy" sub="Wygląd i grubość wskaźnika kursora tekstowego" onClick={() => go('tcursor')} />
      <Row title="Lupa" sub="Powiększenie, śledzenie lupy" />
      <Row title="Filtry kolorów" sub="Filtry dla daltonizmu, skala szarości, odwrócone" />
      <Row title="Motywy kontrastu" sub="Motywy kolorów dla osób niedowidzących, światłoczułość" />
      <Row title="Narrator" sub="Głos, szczegółowość, klawiatura, alfabet Braille'a" />
    </>
  )
}

export function TextCursorPage({ go }: { go: (a: string) => void }) {
  const api = usePc()
  const p = prefsOf(api.state)
  const set = (patch: Partial<PcPrefs>) => api.update((s) => setPrefs(s, patch))
  const off = !p.tcIndicator
  return (
    <>
      <Crumbs items={[['Ułatwienia dostępu', 'access'], ['Kursor tekstowy']]} go={go} />
      <div className="set-card pf-tc-prev" aria-hidden="true">
        <span>
          Abc
          {p.tcIndicator && <i className="pf-tc-ind" style={{ background: p.tcColor, width: 6 + p.tcSize * 4, height: 6 + p.tcSize * 4 }} />}
          <b style={{ width: p.tcThickness }} />
          def
        </span>
      </div>
      <Card title="Wskaźnik kursora tekstowego" sub="Ułatwia odnajdywanie kursora tekstowego">
        <Toggle on={p.tcIndicator} label="Wskaźnik kursora tekstowego" onChange={(v) => set({ tcIndicator: v })} />
      </Card>
      <div className={`set-card ${off ? 'pf-dim' : ''}`}>
        <strong className="pf-lbl">Rozmiar</strong>
        <Slider id="tc-size" min={1} max={5} value={p.tcSize} disabled={off} label="Rozmiar wskaźnika kursora tekstowego" onChange={(v) => set({ tcSize: v })} />
        <strong className="pf-lbl">Zalecane kolory</strong>
        <Swatches colors={TC_COLORS} cols={5} value={p.tcColor} disabled={off} label="Zalecane kolory" onPick={(c) => set({ tcColor: c })} />
        <div className="pf-row">
          <span>Wybierz inny kolor</span>
          {off ? (
            <button className="w11-btn" disabled>
              Wyświetl kolory
            </button>
          ) : (
            <CustomColor value={p.tcColor} label="Wybierz inny kolor" onPick={(c) => set({ tcColor: c })} />
          )}
        </div>
        <p className="set-muted" id="tc-color">
          Kolor wskaźnika: {colorName(p.tcColor)} ({p.tcColor})
        </p>
      </div>
      <Card title="Grubość kursora tekstowego">
        <Slider id="tc-thick" min={1} max={20} value={p.tcThickness} label="Grubość kursora tekstowego" onChange={(v) => set({ tcThickness: v })} />
      </Card>
    </>
  )
}

// ---------------------------------------------------------------- System → Zasilanie
export function PowerPage({ go }: { go: (a: string) => void }) {
  const api = usePc()
  const p = prefsOf(api.state)
  const set = (patch: Partial<PcPrefs>) => api.update((s) => setPrefs(s, patch))
  const opts = POWER_OPTIONS.map(([v, t]) => [v, t] as [number, string])
  const withCur = (v: number) => (opts.some((o) => o[0] === v) ? opts : [...opts, [v, `${v} min`] as [number, string]])
  return (
    <>
      <Crumbs items={[['System', 'system'], ['Zasilanie']]} go={go} />
      <h2 className="set-h2">Zasilanie</h2>
      <div className="set-card pf-power">
        <strong>Ekran i uśpienie</strong>
        <Card title="Po podłączeniu do zasilania wyłącz mój ekran po">
          <Select id="screen-ac" label="Po podłączeniu do zasilania wyłącz mój ekran po" value={p.screenAc} options={withCur(p.screenAc)} onChange={(v) => set({ screenAc: v })} />
        </Card>
        <Card title="Po podłączeniu do zasilania przełącz moje urządzenie w stan uśpienia po">
          <Select id="sleep-ac" label="Po podłączeniu do zasilania przełącz moje urządzenie w stan uśpienia po" value={p.sleepAc} options={withCur(p.sleepAc)} onChange={(v) => set({ sleepAc: v })} />
        </Card>
      </div>
      <Card title="Tryb zasilania" sub="Optymalizuj urządzenie pod kątem zużycia energii i wydajności">
        <span className="set-muted">Zrównoważony</span>
      </Card>
      <Row title="Zalecenia dotyczące energii" sub="Zastosuj zalecane ustawienia, aby zmniejszyć zużycie energii" />
    </>
  )
}

// ---------------------------------------------------------------- Czas i język
export function TimePage({ go }: { go: (a: string) => void }) {
  const api = usePc()
  const d = zonedNow(api.state)
  return (
    <>
      <h1 className="set-h">Czas i język</h1>
      <div className="set-card set-hero">
        <div>
          <strong>
            {d.getHours()}:{String(d.getMinutes()).padStart(2, '0')}
          </strong>
          <span>{tzOf(api.state).label}</span>
        </div>
      </div>
      <Row title="Data i godzina" sub="Strefy czasowe, ustawienia czasu automatycznego, wyświetlanie kalendarza" onClick={() => go('datetime')} />
      <Row title="Język i region" sub="Język wyświetlania systemu Windows, preferowane języki, format regionalny" />
      <Row title="Pisanie" sub="Sprawdzanie pisowni, autokorekta, sugestie tekstowe" />
      <Row title="Mowa" sub="Język mowy, rozpoznawanie mowy" />
    </>
  )
}

export function DateTimePage({ go }: { go: (a: string) => void }) {
  const api = usePc()
  const p = prefsOf(api.state)
  const set = (patch: Partial<PcPrefs>) => api.update((s) => setPrefs(s, patch))
  const d = zonedNow(api.state)
  const pad = (x: number) => String(x).padStart(2, '0')
  return (
    <>
      <Crumbs items={[['Czas i język', 'time'], ['Data i godzina']]} go={go} />
      <div className="set-card set-hero">
        <div>
          <strong id="dt-now">
            {d.getHours()}:{pad(d.getMinutes())}
          </strong>
          <span>
            {pad(d.getDate())}.{pad(d.getMonth() + 1)}.{d.getFullYear()}
          </span>
        </div>
      </div>
      <Card title="Ustaw czas automatycznie">
        <Toggle on={p.autoTime} label="Ustaw czas automatycznie" onChange={(v) => set({ autoTime: v })} />
      </Card>
      <Card title="Ustaw strefę czasową automatycznie">
        <Toggle on={p.autoTz} label="Ustaw strefę czasową automatycznie" onChange={(v) => set({ autoTz: v })} />
      </Card>
      <Card title="Strefa czasowa">
        <Select id="dt-tz" label="Strefa czasowa" value={p.tz} disabled={p.autoTz} options={TIMEZONES.map((t) => [t.id, t.label] as [string, string])} onChange={(v) => set({ tz: v })} />
      </Card>
      <Card title="Synchronizuj teraz" sub="Ostatnia pomyślna synchronizacja czasu: dzisiaj; Serwer czasu: time.windows.com">
        <button className="w11-btn" disabled={!p.autoTime}>
          Synchronizuj teraz
        </button>
      </Card>
    </>
  )
}

// ---------------------------------------------------------------- Panel sterowania → Mysz (main.cpl)
const POINTERS = ['Wybór normalny', 'Wybór pomocy', 'Praca w tle', 'Zajęty', 'Wybór precyzyjny', 'Wybór tekstu', 'Pismo ręczne', 'Niedostępny', 'Zmiana rozmiaru w pionie', 'Zmiana rozmiaru w poziomie', 'Przesuwanie', 'Wybór łącza']

export function MouseCpl({ close }: WinProps) {
  const api = usePc()
  const cur = prefsOf(api.state)
  const [tab, setTab] = useState(0)
  const [d, setD] = useState<Partial<PcPrefs>>({})
  const v = { ...cur, ...d }
  const ch = (patch: Partial<PcPrefs>) => setD((x) => ({ ...x, ...patch }))
  const apply = () => {
    if (Object.keys(d).length) api.update((s) => setPrefs(s, d))
    setD({})
  }
  return (
    <div className="dlg pf-mouse">
      <Tabs tabs={['Przyciski', 'Wskaźniki', 'Opcje wskaźnika', 'Kółko', 'Sprzęt']} cur={tab} onChange={setTab} />
      <div className="dlg-page">
        {tab === 0 && (
          <>
            <Group title="Konfiguracja przycisków">
              <label className="w-check">
                <input type="checkbox" id="m-swap" checked={v.mousePrimary === 'right'} onChange={(e) => ch({ mousePrimary: e.target.checked ? 'right' : 'left' })} />
                <span>Przełącz przycisk podstawowy i pomocniczy</span>
              </label>
              <p className="sv-sub">Zaznacz to pole wyboru, aby prawy przycisk był przyciskiem używanym do funkcji podstawowych, takich jak zaznaczanie i przeciąganie.</p>
            </Group>
            <Group title="Szybkość dwukrotnego kliknięcia">
              <p className="sv-sub">Kliknij dwukrotnie folder, aby przetestować ustawienie. Jeśli folder nie otwiera się ani nie zamyka, spróbuj użyć wolniejszego ustawienia.</p>
              <div className="pf-row">
                <span>Szybkość:</span>
                <Slider min={0} max={10} value={v.dblClick} label="Szybkość dwukrotnego kliknięcia" left="Wolno" right="Szybko" show={false} onChange={(x) => ch({ dblClick: x })} />
              </div>
            </Group>
          </>
        )}
        {tab === 1 && (
          <>
            <Group title="Schemat">
              <select className="w-input" aria-label="Schemat" value={v.mouseScheme} onChange={(e) => ch({ mouseScheme: e.target.value })}>
                {MOUSE_SCHEMES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </Group>
            <p>Dostosuj:</p>
            <div className="sv-lb pf-ptr" role="listbox" aria-label="Dostosuj">
              {POINTERS.map((x) => (
                <div key={x} role="option" aria-selected={false}>
                  {x}
                </div>
              ))}
            </div>
            <label className="w-check">
              <input type="checkbox" checked={v.mouseShadow} onChange={(e) => ch({ mouseShadow: e.target.checked })} />
              <span>Włącz cień wskaźnika</span>
            </label>
          </>
        )}
        {tab === 2 && (
          <>
            <Group title="Ruch">
              <p>Wybierz szybkość wskaźnika:</p>
              <Slider id="m-speed" min={0} max={10} value={speedToCpl(v.mouseSpeed)} label="Wybierz szybkość wskaźnika" left="Wolno" right="Szybko" show={false} onChange={(x) => ch({ mouseSpeed: cplToSpeed(x) })} />
              <label className="w-check">
                <input type="checkbox" checked={v.mousePrecision} onChange={(e) => ch({ mousePrecision: e.target.checked })} />
                <span>Zwiększ precyzję wskaźnika</span>
              </label>
            </Group>
            <Group title="Widoczność">
              <label className="w-check">
                <input type="checkbox" id="m-trails" checked={v.mouseTrails} onChange={(e) => ch({ mouseTrails: e.target.checked })} />
                <span>Pokaż ślady wskaźnika myszy</span>
              </label>
              <Slider min={2} max={7} value={v.mouseTrailLen} disabled={!v.mouseTrails} label="Długość śladów wskaźnika" left="Krótkie" right="Długie" show={false} onChange={(x) => ch({ mouseTrailLen: x })} />
              <label className="w-check">
                <input type="checkbox" checked={v.mouseHideTyping} onChange={(e) => ch({ mouseHideTyping: e.target.checked })} />
                <span>Ukryj wskaźnik podczas pisania</span>
              </label>
              <label className="w-check">
                <input type="checkbox" checked={v.mouseCtrl} onChange={(e) => ch({ mouseCtrl: e.target.checked })} />
                <span>Pokaż lokalizację wskaźnika po naciśnięciu klawisza CTRL</span>
              </label>
            </Group>
          </>
        )}
        {tab === 3 && (
          <Group title="Przewijanie w pionie">
            <p>Obróć kółko o jeden ząbek, aby przewinąć:</p>
            <label className="w-radio">
              <input type="radio" name="m-scroll" checked={v.scrollLines >= 0} onChange={() => ch({ scrollLines: 3 })} />
              <span>Następującą liczbę wierszy naraz:</span>
            </label>
            <input className="w-input pf-num" type="number" inputMode="numeric" min={1} max={100} aria-label="Liczba wierszy" disabled={v.scrollLines < 0} value={Math.max(1, v.scrollLines)} onChange={(e) => ch({ scrollLines: Math.max(1, Math.min(100, Number(e.target.value) || 1)) })} />
            <label className="w-radio">
              <input type="radio" name="m-scroll" checked={v.scrollLines < 0} onChange={() => ch({ scrollLines: -1 })} />
              <span>Jeden ekran naraz</span>
            </label>
          </Group>
        )}
        {tab === 4 && (
          <>
            <p>Urządzenia:</p>
            <div className="sv-lb" role="listbox" style={{ height: 60 }}>
              <div role="option" aria-selected className="on">
                Mysz zgodna z HID — Mysz
              </div>
            </div>
            <Group title="Właściwości urządzenia">
              <p>Producent: Microsoft</p>
              <p>Lokalizacja: na urządzeniu wejściowym USB</p>
              <p>Stan urządzenia: To urządzenie działa poprawnie.</p>
            </Group>
          </>
        )}
      </div>
      <Buttons>
        <button className="w-btn primary" onClick={() => (apply(), close())}>
          OK
        </button>
        <button className="w-btn" onClick={close}>
          Anuluj
        </button>
        <button className="w-btn" disabled={!Object.keys(d).length} onClick={apply}>
          Zastosuj
        </button>
      </Buttons>
    </div>
  )
}

// ---------------------------------------------------------------- Opcje folderów
type FoKey = 'driveLetters' | 'hideExt' | 'hideProtected' | 'hideEmptyDrives' | 'colorEnc' | 'fullPath' | 'checkboxes'
const FO_CHECKS: [FoKey, string][] = [
  ['hideEmptyDrives', 'Ukryj puste dyski'],
  ['hideExt', 'Ukryj rozszerzenia znanych typów plików'],
  ['hideProtected', 'Ukryj chronione pliki systemu operacyjnego (zalecane)'],
  ['driveLetters', 'Pokaż litery dysków'],
  ['colorEnc', 'Pokaż zaszyfrowane lub skompresowane pliki NTFS w kolorze'],
  ['checkboxes', 'Użyj pól wyboru do zaznaczania elementów'],
  ['fullPath', 'Wyświetl pełną ścieżkę na pasku tytułu'],
]

export function FolderOptions({ close }: WinProps) {
  const api = usePc()
  const cur = prefsOf(api.state)
  const [tab, setTab] = useState(1)
  const [d, setD] = useState<Partial<PcPrefs>>({})
  const v = { ...cur, ...d }
  const ch = (patch: Partial<PcPrefs>) => setD((x) => ({ ...x, ...patch }))
  const apply = () => {
    if (Object.keys(d).length) api.update((s) => setPrefs(s, d))
    setD({})
  }
  const defaults = () => ch({ driveLetters: true, hideExt: true, showHidden: false, hideProtected: true, hideEmptyDrives: true, colorEnc: false, fullPath: false, checkboxes: false })
  return (
    <div className="dlg pf-fo">
      <Tabs tabs={['Ogólne', 'Widok', 'Wyszukiwanie']} cur={tab} onChange={setTab} />
      <div className="dlg-page">
        {tab === 0 && (
          <>
            <Group title="Otwórz Eksplorator plików w:">
              <select className="w-input" aria-label="Otwórz Eksplorator plików w" defaultValue="Ten komputer">
                <option>Narzędzia główne</option>
                <option>Ten komputer</option>
              </select>
            </Group>
            <Group title="Przeglądaj foldery">
              <label className="w-radio">
                <input type="radio" name="fo-win" defaultChecked /> <span>Otwórz każdy folder w tym samym oknie</span>
              </label>
              <label className="w-radio">
                <input type="radio" name="fo-win" /> <span>Otwórz każdy folder w osobnym oknie</span>
              </label>
            </Group>
            <Group title="Kliknij elementy w następujący sposób">
              <label className="w-radio">
                <input type="radio" name="fo-click" /> <span>Pojedyncze kliknięcie otwiera element (wskaż, aby zaznaczyć)</span>
              </label>
              <label className="w-radio">
                <input type="radio" name="fo-click" defaultChecked /> <span>Dwukrotne kliknięcie otwiera element (pojedyncze kliknięcie zaznacza)</span>
              </label>
            </Group>
          </>
        )}
        {tab === 1 && (
          <>
            <Group title="Widoki folderów">
              <p className="sv-sub">Możesz zastosować widok (na przykład Szczegóły lub Ikony) dla wszystkich folderów tego typu.</p>
              <div className="sv-btnrow">
                <button className="w-btn">Zastosuj do folderów</button>
                <button className="w-btn">Resetuj foldery</button>
              </div>
            </Group>
            <p>Ustawienia zaawansowane:</p>
            <div className="pf-adv" role="group" aria-label="Ustawienia zaawansowane">
              <div className="pf-adv-h">
                <IcFolder size={14} /> Pliki i foldery
              </div>
              <label className="w-check">
                <input type="checkbox" checked disabled />
                <span>Zawsze pokazuj ikony, nigdy miniatury</span>
              </label>
              <label className="w-check">
                <input type="checkbox" checked disabled />
                <span>Wyświetl ikonę pliku na miniaturach</span>
              </label>
              {FO_CHECKS.slice(0, 1).map(([k, t]) => (
                <label key={k} className="w-check">
                  <input type="checkbox" checked={v[k]} onChange={(e) => ch({ [k]: e.target.checked })} />
                  <span>{t}</span>
                </label>
              ))}
              <label className="w-check">
                <input type="checkbox" id="fo-hideext" checked={v.hideExt} onChange={(e) => ch({ hideExt: e.target.checked })} />
                <span>Ukryj rozszerzenia znanych typów plików</span>
              </label>
              <label className="w-check">
                <input type="checkbox" checked={v.hideProtected} onChange={(e) => ch({ hideProtected: e.target.checked })} />
                <span>Ukryj chronione pliki systemu operacyjnego (zalecane)</span>
              </label>
              <div className="pf-adv-h sub">
                <IcFolder size={14} /> Ukryte pliki i foldery
              </div>
              <label className="w-radio pf-in">
                <input type="radio" name="fo-hidden" checked={!v.showHidden} onChange={() => ch({ showHidden: false })} />
                <span>Nie pokazuj ukrytych plików, folderów ani dysków</span>
              </label>
              <label className="w-radio pf-in">
                <input type="radio" name="fo-hidden" id="fo-showhidden" checked={v.showHidden} onChange={() => ch({ showHidden: true })} />
                <span>Pokaż ukryte pliki, foldery i dyski</span>
              </label>
              {FO_CHECKS.slice(3).map(([k, t]) => (
                <label key={k} className="w-check">
                  <input type="checkbox" id={k === 'driveLetters' ? 'fo-letters' : undefined} checked={v[k]} onChange={(e) => ch({ [k]: e.target.checked })} />
                  <span>{t}</span>
                </label>
              ))}
              <label className="w-check">
                <input type="checkbox" checked disabled />
                <span>Użyj Kreatora udostępniania (zalecane)</span>
              </label>
            </div>
            <div className="pr-right">
              <button className="w-btn" onClick={defaults}>
                Przywróć domyślne
              </button>
            </div>
          </>
        )}
        {tab === 2 && (
          <Group title="Jak wyszukiwać">
            <label className="w-check">
              <input type="checkbox" disabled /> <span>Nie używaj indeksu podczas wyszukiwania plików systemowych w folderach plików</span>
            </label>
          </Group>
        )}
      </div>
      <Buttons>
        <button className="w-btn primary" onClick={() => (apply(), close())}>
          OK
        </button>
        <button className="w-btn" onClick={close}>
          Anuluj
        </button>
        <button className="w-btn" disabled={!Object.keys(d).length} onClick={apply}>
          Zastosuj
        </button>
      </Buttons>
    </div>
  )
}

// ---------------------------------------------------------------- Funkcje systemu Windows
export function OptionalFeatures({ close }: WinProps) {
  const api = usePc()
  const [sel, setSel] = useState<string[]>(() => featureList(api.state))
  const [phase, setPhase] = useState<'pick' | 'busy' | 'done'>('pick')
  const changed = JSON.stringify([...sel].sort()) !== JSON.stringify([...featureList(api.state)].sort())
  const ok = () => {
    if (!changed) return close()
    setPhase('busy')
    setTimeout(() => {
      api.update((s) => setPrefs(s, { features: FEATURES.map((f) => f.id).filter((id) => sel.includes(id)) }))
      setPhase('done')
    }, 700)
  }
  if (phase !== 'pick')
    return (
      <div className="dlg pf-feat">
        <div className="dlg-page">
          {phase === 'busy' ? (
            <>
              <p className="dlg-lead">Wyszukiwanie wymaganych plików</p>
              <div className="pf-progress" role="progressbar" aria-label="Postęp" />
            </>
          ) : (
            <>
              <p className="dlg-lead">
                <strong>System Windows ukończył żądane zmiany.</strong>
              </p>
              <p>System Windows musi ponownie uruchomić komputer, aby ukończyć instalowanie żądanych zmian.</p>
            </>
          )}
        </div>
        {phase === 'done' && (
          <Buttons>
            <button className="w-btn primary" onClick={() => api.restart()}>
              Uruchom ponownie teraz
            </button>
            <button className="w-btn" onClick={close}>
              Nie uruchamiaj ponownie
            </button>
          </Buttons>
        )}
      </div>
    )
  return (
    <div className="dlg pf-feat">
      <div className="dlg-page">
        <p className="dlg-lead">
          <strong>Włącz lub wyłącz funkcje systemu Windows</strong>
        </p>
        <p className="sv-sub">Aby włączyć funkcję, zaznacz jej pole wyboru. Aby wyłączyć funkcję, wyczyść jej pole wyboru. Wypełnione pole oznacza, że jest włączona tylko część funkcji.</p>
        <div className="pf-adv" role="group" aria-label="Funkcje systemu Windows">
          {FEATURES.map((f) => (
            <label key={f.id} className="w-check" title={f.desc}>
              <input type="checkbox" data-feature={f.id} checked={sel.includes(f.id)} onChange={(e) => setSel((x) => (e.target.checked ? [...x, f.id] : x.filter((y) => y !== f.id)))} />
              <span>{f.label}</span>
            </label>
          ))}
        </div>
      </div>
      <Buttons>
        <button className="w-btn primary" onClick={ok}>
          OK
        </button>
        <button className="w-btn" onClick={close}>
          Anuluj
        </button>
      </Buttons>
    </div>
  )
}

// ---------------------------------------------------------------- Właściwości → Atrybuty zaawansowane
/** "Atrybuty zaawansowane" modal of a file or folder; returns the staged attributes */
export function AdvAttrsDlg({ dir, value, onOk, onClose }: { dir: boolean; value: FileAttrs; onOk: (a: FileAttrs) => void; onClose: () => void }) {
  const [a, setA] = useState<FileAttrs>(value)
  const [arch, setArch] = useState(true)
  const [idx, setIdx] = useState(true)
  return (
    <div className="w-modal-veil">
      <div className="w-msg sv-modal wide" role="dialog" aria-label="Atrybuty zaawansowane">
        <div className="w-msg-title">
          <span>Atrybuty zaawansowane</span>
        </div>
        <div className="sv-modal-body">
          <p>{dir ? 'Wybierz ustawienia, które mają być stosowane dla tego folderu.' : 'Wybierz ustawienia, które mają być stosowane dla tego pliku.'}</p>
          {dir && <p className="sv-sub">Po zastosowaniu zmian zostanie wyświetlony monit o zastosowanie zmian również do wszystkich podfolderów i plików.</p>}
          <Group title="Atrybuty archiwizacji i indeksowania">
            <label className="w-check">
              <input type="checkbox" checked={arch} onChange={(e) => setArch(e.target.checked)} />
              <span>{dir ? 'Folder gotowy do archiwizacji' : 'Plik gotowy do archiwizacji'}</span>
            </label>
            <label className="w-check">
              <input type="checkbox" checked={idx} onChange={(e) => setIdx(e.target.checked)} />
              <span>{dir ? 'Zezwalaj na indeksowanie zawartości plików w tym folderze oprócz właściwości pliku' : 'Zezwalaj na indeksowanie zawartości tego pliku oprócz właściwości pliku'}</span>
            </label>
          </Group>
          <Group title="Atrybuty kompresji lub szyfrowania">
            <label className="w-check">
              <input type="checkbox" id="attr-comp" checked={!!a.comp} onChange={(e) => setA({ ...a, comp: e.target.checked, enc: e.target.checked ? false : a.enc })} />
              <span>Kompresuj zawartość, aby zaoszczędzić miejsce na dysku</span>
            </label>
            <div className="pf-row">
              <label className="w-check">
                <input type="checkbox" id="attr-enc" checked={!!a.enc} onChange={(e) => setA({ ...a, enc: e.target.checked, comp: e.target.checked ? false : a.comp })} />
                <span>Szyfruj zawartość, aby zabezpieczyć dane</span>
              </label>
              <button className="w-btn" disabled={!value.enc}>
                Szczegóły
              </button>
            </div>
          </Group>
        </div>
        <div className="w-msg-btns">
          <button className="w-btn primary" id="attr-ok" onClick={() => onOk(a)}>
            OK
          </button>
          <button className="w-btn" onClick={onClose}>
            Anuluj
          </button>
        </div>
      </div>
    </div>
  )
}

/** the "Atrybuty:" block of the Ogólne tab with its follow-up questions (Ostrzeżenie dotyczące szyfrowania / Potwierdzanie zmian atrybutów) */
export function AttrsBlock({ path, dir }: { path: string; dir: boolean }) {
  const api = usePc()
  const st = api.state
  const cur = attrsOf(st, path)
  const [adv, setAdv] = useState(false)
  const [ask, setAsk] = useState<null | FileAttrs>(null)
  const [scope, setScope] = useState<'a' | 'b'>(dir ? 'b' : 'a')
  const parent = path.slice(0, path.lastIndexOf('\\')) || path
  const set = (patch: FileAttrs) => api.update((s) => applyAttrs(s, path, patch))
  const staged = (a: FileAttrs) => {
    setAdv(false)
    const encNow = !!a.enc && !cur.enc
    const changed = !!a.enc !== !!cur.enc || !!a.comp !== !!cur.comp
    if (!changed) return
    if (dir || (encNow && !attrsOf(st, parent).enc)) return setAsk(a)
    set({ enc: !!a.enc, comp: !!a.comp })
  }
  const confirm = () => {
    const a = ask!
    setAsk(null)
    if (dir) return api.update((s) => applyAttrs(s, path, { enc: !!a.enc, comp: !!a.comp }, scope === 'b' ? 'all' : 'one'))
    api.update((s) => {
      let n = applyAttrs(s, path, { enc: !!a.enc, comp: !!a.comp })
      if (scope === 'b') n = applyAttrs(n, parent, { enc: true })
      return n
    })
  }
  return (
    <div className="pf-attrs">
      <span>Atrybuty:</span>
      <label className="w-check">
        <input type="checkbox" checked={!!cur.ro} onChange={(e) => set({ ro: e.target.checked })} />
        <span>{dir ? 'Tylko do odczytu (dotyczy tylko plików w folderze)' : 'Tylko do odczytu'}</span>
      </label>
      <label className="w-check">
        <input type="checkbox" checked={!!cur.hidden} onChange={(e) => set({ hidden: e.target.checked })} />
        <span>Ukryty</span>
      </label>
      {ntfsVolume(path) ? (
        <button className="w-btn" id="props-adv" onClick={() => setAdv(true)}>
          Zaawansowane...
        </button>
      ) : (
        <label className="w-check">
          <input type="checkbox" defaultChecked />
          <span>Archiwum</span>
        </label>
      )}
      {adv && <AdvAttrsDlg dir={dir} value={cur} onClose={() => setAdv(false)} onOk={staged} />}
      {ask && (
        <div className="w-modal-veil">
          <div className="w-msg sv-modal wide" role="dialog" aria-label={dir ? 'Potwierdzanie zmian atrybutów' : 'Ostrzeżenie dotyczące szyfrowania'}>
            <div className="w-msg-title">
              <span>{dir ? 'Potwierdzanie zmian atrybutów' : 'Ostrzeżenie dotyczące szyfrowania'}</span>
            </div>
            <div className="sv-modal-body">
              {dir ? (
                <>
                  <p>Wybrano wprowadzenie następujących zmian atrybutów:</p>
                  <p className="sv-sub">{ask.enc ? 'szyfrowanie' : ask.comp ? 'kompresowanie' : cur.enc ? 'odszyfrowanie' : 'dekompresowanie'}</p>
                  <p>Czy chcesz zastosować tę zmianę tylko do tego folderu, czy również do wszystkich podfolderów i plików?</p>
                  <label className="w-radio">
                    <input type="radio" name="attr-scope" checked={scope === 'a'} onChange={() => setScope('a')} /> <span>Zastosuj zmiany tylko do tego folderu</span>
                  </label>
                  <label className="w-radio">
                    <input type="radio" name="attr-scope" checked={scope === 'b'} onChange={() => setScope('b')} /> <span>Zastosuj zmiany do tego folderu, podfolderów i plików</span>
                  </label>
                </>
              ) : (
                <>
                  <p>Szyfrujesz plik, który nie znajduje się w zaszyfrowanym folderze. Jeśli ten plik zostanie zmodyfikowany, aplikacja edytująca może zapisać plik w postaci niezaszyfrowanej. Zalecane jest zaszyfrowanie folderu nadrzędnego.</p>
                  <p>Co chcesz zaszyfrować?</p>
                  <label className="w-radio">
                    <input type="radio" name="attr-scope" checked={scope === 'b'} onChange={() => setScope('b')} /> <span>Szyfruj plik i jego folder nadrzędny (zalecane)</span>
                  </label>
                  <label className="w-radio">
                    <input type="radio" name="attr-scope" checked={scope === 'a'} onChange={() => setScope('a')} /> <span>Szyfruj tylko plik</span>
                  </label>
                </>
              )}
            </div>
            <div className="w-msg-btns">
              <button className="w-btn primary" id="attr-confirm" onClick={confirm}>
                OK
              </button>
              <button className="w-btn" onClick={() => setAsk(null)}>
                Anuluj
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/** the padlock overlay Windows draws on an EFS-encrypted file or folder */
export const LockBadge = () => (
  <svg className="pf-lock" width="16" height="16" viewBox="0 0 16 16" aria-label="Zaszyfrowany">
    <rect x="3" y="7" width="10" height="7.5" rx="1.2" fill="#f2c94c" stroke="#9a7417" />
    <path d="M5.2 7V5.2a2.8 2.8 0 0 1 5.6 0V7" fill="none" stroke="#6b6b6b" strokeWidth="1.6" />
    <circle cx="8" cy="10.6" r="1" fill="#6b4f0e" />
  </svg>
)

