// Windows 11 user settings that the INF.02 sheets ask for (no React here): Personalizacja (tło, kolory,
// pasek zadań), mysz, kursor tekstowy, zasilanie, Opcje folderów, opis komputera, strefa czasowa,
// funkcje systemu Windows, atrybuty plików (EFS, kompresja). Stored in PcState.prefs / PcState.attrs,
// both optional: a missing value means the Windows default.
import type { PcState } from '../net'
import { isDir } from './fs'

export type BgKind = 'picture' | 'solid' | 'slideshow' | 'spotlight'
export interface PcPrefs {
  /** Personalizacja → Tło */
  bg?: { kind: BgKind; picture?: string; fit?: string; color?: string; folder?: string; interval?: string; shuffle?: boolean }
  /** Personalizacja → Kolory → Wybierz tryb */
  mode?: 'light' | 'dark' | 'custom'
  /** custom mode: apps / Windows separately */
  appMode?: 'light' | 'dark'
  winMode?: 'light' | 'dark'
  /** Kolor akcentu (hex); 'auto' = Automatycznie */
  accent?: string
  transparency?: boolean
  /** Personalizacja → Pasek zadań → Zachowania paska zadań */
  tbAlign?: 'left' | 'center'
  tbAutoHide?: boolean
  /** Mysz: Settings (1–20) and main.cpl (11 positions) */
  mouseSpeed?: number
  mousePrimary?: 'left' | 'right'
  mousePrecision?: boolean
  mouseTrails?: boolean
  /** 2 (krótkie) … 7 (długie) as in the registry MouseTrails */
  mouseTrailLen?: number
  mouseHideTyping?: boolean
  mouseCtrl?: boolean
  mouseScheme?: string
  mouseShadow?: boolean
  dblClick?: number
  scrollLines?: number
  /** Ułatwienia dostępu → Kursor tekstowy */
  tcIndicator?: boolean
  tcSize?: number
  tcColor?: string
  tcThickness?: number
  /** System → Zasilanie → Ekran i uśpienie, minutes (0 = Nigdy) */
  screenAc?: number
  screenDc?: number
  sleepAc?: number
  sleepDc?: number
  /** Opcje folderów → Widok */
  driveLetters?: boolean
  hideExt?: boolean
  showHidden?: boolean
  hideProtected?: boolean
  hideEmptyDrives?: boolean
  colorEnc?: boolean
  fullPath?: boolean
  checkboxes?: boolean
  /** sysdm.cpl → Opis komputera */
  description?: string
  /** Czas i język → Data i godzina */
  tz?: string
  autoTime?: boolean
  autoTz?: boolean
  /** Funkcje systemu Windows (optionalfeatures) turned on */
  features?: string[]
}
export interface FileAttrs {
  enc?: boolean
  comp?: boolean
  ro?: boolean
  hidden?: boolean
}

// ---------------------------------------------------------------- defaults
export const DEFAULTS = {
  bg: { kind: 'picture' as BgKind, picture: 'C:\\Windows\\Web\\Wallpaper\\Windows\\img0.jpg', fit: 'Wypełnienie' },
  mode: 'light' as const,
  accent: '#0078D4',
  transparency: true,
  tbAlign: 'center' as const,
  tbAutoHide: false,
  mouseSpeed: 10,
  mousePrimary: 'left' as const,
  mousePrecision: true,
  mouseTrails: false,
  mouseTrailLen: 7,
  mouseHideTyping: true,
  mouseCtrl: false,
  mouseScheme: 'Windows — domyślny (schemat systemowy)',
  mouseShadow: true,
  dblClick: 5,
  scrollLines: 3,
  tcIndicator: false,
  tcSize: 2,
  tcColor: '#8E00FF',
  tcThickness: 1,
  screenAc: 10,
  screenDc: 5,
  sleepAc: 30,
  sleepDc: 15,
  driveLetters: true,
  hideExt: true,
  showHidden: false,
  hideProtected: true,
  hideEmptyDrives: true,
  colorEnc: false,
  fullPath: false,
  checkboxes: false,
  description: '',
  tz: 'Central European Standard Time',
  autoTime: true,
  autoTz: false,
}
type Req = Required<Omit<PcPrefs, 'bg' | 'appMode' | 'winMode' | 'features'>> & { bg: NonNullable<PcPrefs['bg']>; appMode: 'light' | 'dark'; winMode: 'light' | 'dark'; features: string[] }

/** the effective settings (defaults filled in) */
export function prefsOf(st: PcState): Req {
  const p = st.prefs ?? {}
  const d = DEFAULTS
  const mode = p.mode ?? d.mode
  return {
    ...d,
    ...Object.fromEntries(Object.entries(p).filter(([, v]) => v !== undefined)),
    bg: { ...d.bg, ...(p.bg ?? {}) },
    mode,
    appMode: mode === 'custom' ? (p.appMode ?? 'light') : mode,
    winMode: mode === 'custom' ? (p.winMode ?? 'dark') : mode,
    features: p.features ?? [],
  } as Req
}
export const setPrefs = (st: PcState, patch: Partial<PcPrefs>): PcState => ({ ...st, prefs: { ...(st.prefs ?? {}), ...patch } })

// ---------------------------------------------------------------- colours
/** "Kolory systemu Windows" (Kolor akcentu) — the 48 swatches of Settings, in rows of 8 */
export const ACCENTS = [
  '#FFB900', '#FF8C00', '#F7630C', '#CA5010', '#DA3B01', '#EF6950', '#D13438', '#FF4343',
  '#E74856', '#E81123', '#EA005E', '#C30052', '#E3008C', '#BF0077', '#C239B3', '#9A0089',
  '#0078D4', '#0063B1', '#8E8CD8', '#6B69D6', '#8764B8', '#744DA9', '#B146C2', '#881798',
  '#0099BC', '#2D7D9A', '#00B7C3', '#038387', '#00B294', '#018574', '#00CC6A', '#10893E',
  '#7A7574', '#5D5A58', '#68768A', '#515C6B', '#567C73', '#486860', '#498205', '#107C10',
  '#767676', '#4C4A48', '#69797E', '#4A5459', '#647C64', '#525E54', '#847545', '#7E735F',
]
/** "Wybierz kolor tła" (Jednolity kolor) — the 24 swatches of Settings */
export const BG_COLORS = [
  '#FFB900', '#FF8C00', '#F7630C', '#CA5010', '#DA3B01', '#EF6950',
  '#D13438', '#E81123', '#EA005E', '#C30052', '#E3008C', '#C239B3',
  '#0078D4', '#0063B1', '#8764B8', '#744DA9', '#0099BC', '#00B7C3',
  '#00B294', '#00CC6A', '#10893E', '#107C10', '#767676', '#000000',
]
/** Kursor tekstowy → "Zalecane kolory" */
export const TC_COLORS = ['#8E00FF', '#00FF00', '#FFFF00', '#FF00FF', '#00FFFF']

/** Polish name of a colour (accessible label of a swatch; also what the checks accept) */
export function colorName(hex: string): string {
  const { h, s, l } = hsl(hex)
  if (l < 0.12) return 'czarny'
  if (s < 0.15) return l > 0.85 ? 'biały' : 'szary'
  if (h < 15 || h >= 345) return l < 0.35 ? 'bordowy' : 'czerwony'
  if (h < 40) return l < 0.45 ? 'brązowy' : 'pomarańczowy'
  if (h < 65) return 'żółty'
  if (h < 160) return 'zielony'
  if (h < 200) return 'turkusowy'
  if (h < 250) return 'niebieski'
  if (h < 290) return 'fioletowy'
  return 'różowy'
}
export function hsl(hex: string): { h: number; s: number; l: number } {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim())
  if (!m) return { h: 0, s: 0, l: 0 }
  const n = parseInt(m[1], 16)
  const r = ((n >> 16) & 255) / 255
  const g = ((n >> 8) & 255) / 255
  const b = (n & 255) / 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  const d = max - min
  if (!d) return { h: 0, s: 0, l }
  const s = d / (1 - Math.abs(2 * l - 1))
  let h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  h *= 60
  if (h < 0) h += 360
  return { h, s, l }
}
/** "zielony" also covers lime/olive greens and "zielony" swatches of every palette */
export const isColor = (hex: string | undefined, name: string) => !!hex && colorName(hex) === name

// ---------------------------------------------------------------- power
export const POWER_OPTIONS: [number, string][] = [
  [1, '1 minuta'], [2, '2 minuty'], [3, '3 minuty'], [5, '5 minut'], [10, '10 minut'], [15, '15 minut'], [20, '20 minut'], [25, '25 minut'],
  [30, '30 minut'], [45, '45 minut'], [60, '1 godzina'], [120, '2 godziny'], [180, '3 godziny'], [240, '4 godziny'], [300, '5 godzin'], [0, 'Nigdy'],
]
export const powerLabel = (m: number) => POWER_OPTIONS.find((o) => o[0] === m)?.[1] ?? (m >= 60 && m % 60 === 0 ? `${m / 60} godz.` : `${m} min`)

// ---------------------------------------------------------------- mouse
/** main.cpl "Wybierz szybkość wskaźnika" has 11 positions; Settings shows 1–20 */
export const cplToSpeed = (pos: number) => (pos <= 0 ? 1 : Math.min(20, pos * 2))
export const speedToCpl = (s: number) => Math.max(0, Math.min(10, Math.round(s / 2)))
export const MOUSE_SCHEMES = ['(Brak)', 'Windows — czarny (schemat systemowy)', 'Windows — domyślny (schemat systemowy)', 'Windows — duży (schemat systemowy)', 'Windows — odwrócony (schemat systemowy)', 'Windows — standardowy (schemat systemowy)']

// ---------------------------------------------------------------- time zones
export const TIMEZONES: { id: string; label: string; iana: string }[] = [
  { id: 'GMT Standard Time', label: '(UTC+00:00) Dublin, Edynburg, Lizbona, Londyn', iana: 'Europe/London' },
  { id: 'Central European Standard Time', label: '(UTC+01:00) Sarajewo, Skopie, Warszawa, Zagrzeb', iana: 'Europe/Warsaw' },
  { id: 'W. Europe Standard Time', label: '(UTC+01:00) Amsterdam, Berlin, Berno, Rzym, Sztokholm, Wiedeń', iana: 'Europe/Berlin' },
  { id: 'Central Europe Standard Time', label: '(UTC+01:00) Belgrad, Bratysława, Budapeszt, Lublana, Praga', iana: 'Europe/Prague' },
  { id: 'Romance Standard Time', label: '(UTC+01:00) Bruksela, Kopenhaga, Madryt, Paryż', iana: 'Europe/Paris' },
  { id: 'GTB Standard Time', label: '(UTC+02:00) Ateny, Bukareszt', iana: 'Europe/Athens' },
  { id: 'FLE Standard Time', label: '(UTC+02:00) Helsinki, Kijów, Ryga, Sofia, Tallin, Wilno', iana: 'Europe/Kiev' },
  { id: 'Kaliningrad Standard Time', label: '(UTC+02:00) Kaliningrad', iana: 'Europe/Kaliningrad' },
  { id: 'Russian Standard Time', label: '(UTC+03:00) Moskwa, Sankt Petersburg', iana: 'Europe/Moscow' },
  { id: 'Eastern Standard Time', label: '(UTC-05:00) Czas wschodni (USA i Kanada)', iana: 'America/New_York' },
  { id: 'Pacific Standard Time', label: '(UTC-08:00) Czas pacyficzny (USA i Kanada)', iana: 'America/Los_Angeles' },
  { id: 'Tokyo Standard Time', label: '(UTC+09:00) Osaka, Sapporo, Tokio', iana: 'Asia/Tokyo' },
  { id: 'UTC', label: '(UTC) Uniwersalny czas koordynowany', iana: 'UTC' },
]
export const tzOf = (st: PcState) => TIMEZONES.find((t) => t.id === prefsOf(st).tz) ?? TIMEZONES[1]
/** the wall clock of the machine in its time zone (the browser's clock is the reference) */
export function zonedNow(st: PcState, now = new Date()): Date {
  const tz = tzOf(st)
  if (tz.iana === 'Europe/Warsaw') return now
  try {
    const f = new Intl.DateTimeFormat('en-US', { timeZone: tz.iana, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric', hour12: false })
    const v = Object.fromEntries(f.formatToParts(now).map((x) => [x.type, x.value]))
    return new Date(Number(v.year), Number(v.month) - 1, Number(v.day), Number(v.hour) % 24, Number(v.minute), Number(v.second))
  } catch {
    return now
  }
}

// ---------------------------------------------------------------- optional features
export const FEATURES: { id: string; label: string; desc: string; on?: boolean }[] = [
  { id: 'NetFx3', label: '.NET Framework 3.5 (zawiera platformy .NET 2.0 i 3.0)', desc: 'Platforma .NET Framework 3.5 (zawiera platformy .NET 2.0 i 3.0)' },
  { id: 'NetFx4', label: '.NET Framework 4.8 Advanced Services', desc: 'Usługi zaawansowane platformy .NET Framework 4.8', on: true },
  { id: 'Microsoft-Hyper-V-All', label: 'Funkcja Hyper-V', desc: 'Usługi i narzędzia zarządzania funkcji Hyper-V.' },
  { id: 'IIS-WebServerRole', label: 'Internetowe usługi informacyjne', desc: 'Usługi IIS zapewniają obsługę serwera sieci Web i serwera FTP.' },
  { id: 'TelnetClient', label: 'Klient Telnet', desc: 'Umożliwia zdalne łączenie z innymi komputerami za pomocą protokołu Telnet.' },
  { id: 'TFTP', label: 'Klient TFTP', desc: 'Przesyłanie plików za pomocą protokołu Trivial File Transfer Protocol.' },
  { id: 'Printing-PrintToPDFServices-Features', label: 'Microsoft Print to PDF', desc: 'Pliki umożliwiające drukowanie do pliku PDF.', on: true },
  { id: 'SMB1Protocol', label: 'Obsługa udostępniania plików SMB 1.0/CIFS', desc: 'Obsługa protokołu udostępniania plików SMB 1.0/CIFS.' },
  { id: 'Containers-DisposableClientVM', label: 'Piaskownica systemu Windows', desc: 'Umożliwia uruchamianie aplikacji w odizolowanym, tymczasowym środowisku.' },
  { id: 'VirtualMachinePlatform', label: 'Platforma maszyny wirtualnej', desc: 'Włącza obsługę platformy maszyny wirtualnej.' },
  { id: 'Microsoft-Windows-Subsystem-Linux', label: 'Podsystem Windows dla systemu Linux', desc: 'Zapewnia usługi i środowiska do uruchamiania natywnych narzędzi i powłok systemu Linux w trybie użytkownika w systemie Windows.' },
  { id: 'Printing-Foundation-Features', label: 'Usługi drukowania i zarządzania dokumentami', desc: 'Włącza lub wyłącza zadania faksowania i skanowania, drukowania internetowego oraz serwera wydruku.', on: true },
]
export const featureOn = (st: PcState, id: string) => {
  const p = st.prefs?.features
  const f = FEATURES.find((x) => x.id.toLowerCase() === id.toLowerCase())
  if (!f) return false
  return p ? p.includes(f.id) : !!f.on
}
export const featureList = (st: PcState) => FEATURES.filter((f) => featureOn(st, f.id)).map((f) => f.id)

// ---------------------------------------------------------------- file attributes (EFS, compression)
const low = (s: string) => s.toLowerCase()
export const attrsOf = (st: PcState, path: string): FileAttrs => st.attrs?.[low(path)] ?? {}
export const isEncrypted = (st: PcState, path: string) => !!attrsOf(st, path).enc
/** E: is the exam USB medium (FAT32): no EFS / NTFS compression there */
export const ntfsVolume = (path: string) => !/^e:/i.test(path)
export const isCompressed = (st: PcState, path: string) => !!attrsOf(st, path).comp
/** set attributes of one path; encryption and compression exclude each other (as in NTFS) */
export function setAttrs(st: PcState, path: string, patch: FileAttrs): PcState {
  const cur = attrsOf(st, path)
  const next: FileAttrs = { ...cur, ...patch }
  if (patch.enc) next.comp = false
  if (patch.comp) next.enc = false
  const attrs = { ...(st.attrs ?? {}) }
  const clean = Object.fromEntries(Object.entries(next).filter(([, v]) => v)) as FileAttrs
  if (Object.keys(clean).length) attrs[low(path)] = clean
  else delete attrs[low(path)]
  return { ...st, attrs }
}
/** everything under a folder (files and sub-folders), lower-case keys as stored */
export function under(st: PcState, dir: string): string[] {
  const pre = low(dir.replace(/\\$/, '')) + '\\'
  return [...Object.keys(st.files ?? {}), ...(st.dirs ?? [])].filter((k) => low(k).startsWith(pre))
}
/** Atrybuty zaawansowane → OK (scope 'one' = only this folder) */
export function applyAttrs(st: PcState, path: string, patch: FileAttrs, scope: 'one' | 'all' = 'one'): PcState {
  let s = setAttrs(st, path, patch)
  if (scope === 'all' && isDir(st, path)) for (const k of under(st, path)) s = setAttrs(s, k, patch)
  return s
}
/** new files in an encrypted folder become encrypted (called when a file is created) */
export function inheritAttrs(st: PcState, file: string): PcState {
  const parent = file.slice(0, file.lastIndexOf('\\')) || file
  const a = attrsOf(st, /^[a-z]:$/i.test(parent) ? parent + '\\' : parent)
  if (!a.enc && !a.comp) return st
  return setAttrs(st, file, { enc: a.enc, comp: a.comp })
}

// ---------------------------------------------------------------- shell: cipher, compact, powercfg, tzutil
const ok = (lines: string[]) => lines

export function cipherCmd(st: PcState, cwd: string, args: string[], resolve: (p: string) => string, exists: (p: string) => boolean, list: (dir: string) => { name: string; dir: boolean }[]): { out: string[]; state: PcState } {
  const flags = args.filter((a) => /^\/[a-z]/i.test(a)).map((a) => a.toLowerCase())
  const names = args.filter((a) => !/^\/[a-z]/i.test(a))
  if (flags.includes('/?')) return { out: ok(['Wyświetla lub zmienia szyfrowanie katalogów [plików] w partycjach NTFS.', '', '  CIPHER [/E | /D] [/S:katalog] [nazwa_ścieżki [...]]', '', '    /E        Szyfruje określone katalogi. Katalogi zostaną oznaczone tak,', '              aby pliki dodawane później były szyfrowane.', '    /D        Odszyfrowuje określone katalogi.', '    /S        Wykonuje określoną operację na katalogach w danym katalogu', '              i wszystkich podkatalogach.']), state: st }
  const enc = flags.includes('/e')
  const dec = flags.includes('/d')
  const sub = flags.find((f) => f.startsWith('/s:'))
  if (!enc && !dec) {
    // list
    const dir = names[0] ? resolve(names[0]) : cwd
    const one = names[0] && exists(dir) && !isDir(st, dir)
    const base = one ? dir.slice(0, dir.lastIndexOf('\\')) || dir : dir
    if (!exists(dir) && !isDir(st, dir)) return { out: ['Nie można odnaleźć określonego pliku.'], state: st }
    const out = ['', ` Lista ${base.endsWith('\\') ? base : base + '\\'}`, isEncrypted(st, base) ? 'Nowe pliki dodane do tego katalogu zostaną zaszyfrowane.' : 'Nowe pliki dodane do tego katalogu nie zostaną zaszyfrowane.', '']
    const items = one ? [{ name: dir.slice(dir.lastIndexOf('\\') + 1), dir: false }] : list(dir)
    for (const it of items) out.push(`${isEncrypted(st, (base.endsWith('\\') ? base : base + '\\') + it.name) ? 'E' : 'U'} ${it.name}`)
    out.push('')
    return { out, state: st }
  }
  const targets = (sub ? [sub.slice(3)] : names).map(resolve)
  if (!targets.length) return { out: ['Nieprawidłowa składnia polecenia.'], state: st }
  let s = st
  const out: string[] = []
  let nFiles = 0
  const dirs = new Set<string>()
  for (const t of targets) {
    if (!exists(t) && !isDir(st, t)) {
      out.push(`${t}: Nie można odnaleźć określonego pliku.`)
      continue
    }
    const folder = isDir(st, t) ? t : t.slice(0, t.lastIndexOf('\\'))
    dirs.add(low(folder))
    if (!out.length || !out[out.length - 1].startsWith(' ')) out.push('', ` ${enc ? 'Szyfrowanie' : 'Odszyfrowywanie'} plików w ${folder.endsWith('\\') ? folder : folder + '\\'}`, '')
    const all = sub && isDir(st, t) ? [t, ...under(st, t)] : [t]
    for (const p of all) {
      const name = p.slice(p.lastIndexOf('\\') + 1).padEnd(24)
      if (!ntfsVolume(p)) {
        out.push(`${name}Żądanie nie jest obsługiwane.`)
        continue
      }
      s = setAttrs(s, p, { enc })
      out.push(`${name}[OK]`)
      nFiles++
    }
  }
  if (nFiles) out.push('', `${enc ? 'Zaszyfrowano' : 'Odszyfrowano'} ${nFiles} plik(ów) [lub katalog(ów)] w ${dirs.size} katalogu(ach).`, '')
  return { out, state: s }
}

export function compactCmd(st: PcState, cwd: string, args: string[], resolve: (p: string) => string, exists: (p: string) => boolean): { out: string[]; state: PcState } {
  const flags = args.filter((a) => /^\/[a-z]/i.test(a)).map((a) => a.toLowerCase())
  const names = args.filter((a) => !/^\/[a-z]/i.test(a)).map(resolve)
  const c = flags.includes('/c')
  const u = flags.includes('/u')
  if (!c && !u) {
    const list = names.length ? names : [cwd]
    return { out: ['', ...list.map((p) => `${isCompressed(st, p) ? 'C' : ' '} ${p.slice(p.lastIndexOf('\\') + 1) || p}`), ''], state: st }
  }
  let s = st
  const out: string[] = ['']
  for (const p of names) {
    if (!exists(p) && !isDir(st, p)) {
      out.push(`${p}: Nie można odnaleźć określonego pliku.`)
      continue
    }
    if (!ntfsVolume(p)) {
      out.push(`${p.slice(p.lastIndexOf('\\') + 1)}: Żądanie nie jest obsługiwane.`)
      continue
    }
    s = setAttrs(s, p, { comp: c })
    out.push(`${c ? 'Kompresowanie' : 'Dekompresowanie'} ${p.slice(p.lastIndexOf('\\') + 1)} [OK]`)
  }
  return { out: [...out, ''], state: s }
}

/** powercfg /change monitor-timeout-ac 15 · /x · /q (short) */
export function powercfgCmd(st: PcState, args: string[]): { out: string[]; state: PcState } {
  const a = args.map((x) => x.toLowerCase())
  if (!a.length || a[0] === '/?' || a[0] === '-?') return { out: ['POWERCFG /COMMAND [ARGUMENTY]', '', '  /CHANGE, /X   Modyfikuje wartość ustawienia w bieżącym schemacie zasilania.', '                Użycie: POWERCFG /CHANGE <USTAWIENIE> <WARTOŚĆ>', '                <USTAWIENIE>: monitor-timeout-ac, monitor-timeout-dc,', '                              standby-timeout-ac, standby-timeout-dc', '  /LIST, /L     Wyświetla listę wszystkich schematów zasilania.', '  /GETACTIVESCHEME  Pobiera aktywny schemat zasilania.'], state: st }
  if (a[0] === '/list' || a[0] === '/l' || a[0] === '-list' || a[0] === '/getactivescheme') {
    const g = 'GUID schematu zasilania: 381b4222-f694-41f0-9685-ff5bb260df2e  (Zrównoważony)'
    return { out: a[0] === '/getactivescheme' ? [g] : ['', 'Istniejące schematy zasilania (* Aktywny)', '-----------------------------------', g + ' *', ''], state: st }
  }
  if (a[0] === '/change' || a[0] === '/x' || a[0] === '-change' || a[0] === '-x') {
    const key: Record<string, keyof PcPrefs> = { 'monitor-timeout-ac': 'screenAc', 'monitor-timeout-dc': 'screenDc', 'standby-timeout-ac': 'sleepAc', 'standby-timeout-dc': 'sleepDc' }
    const k = key[a[1] ?? '']
    const v = Number(a[2])
    if (!k || !Number.isFinite(v) || v < 0) return { out: ['Nieprawidłowe parametry.', 'Aby uzyskać pomoc, wpisz "/?".'], state: st }
    return { out: [], state: setPrefs(st, { [k]: Math.round(v) }) }
  }
  if (a[0] === '/q' || a[0] === '/query') {
    const p = prefsOf(st)
    const sec = (m: number) => `0x${(m * 60).toString(16).padStart(8, '0')}`
    return {
      out: [
        'GUID schematu zasilania: 381b4222-f694-41f0-9685-ff5bb260df2e  (Zrównoważony)',
        '  GUID podgrupy: 7516b95f-f776-4464-8c53-06167f40cc99  (Ekran)',
        '    GUID ustawienia zasilania: 3c0bc021-c8a8-4e07-a973-6b14cbcb2b7e  (Wyłącz ekran po)',
        `    Bieżący indeks ustawienia zasilania prądem przemiennym: ${sec(p.screenAc)}`,
        `    Bieżący indeks ustawienia zasilania prądem stałym: ${sec(p.screenDc)}`,
        '  GUID podgrupy: 238c9fa8-0aad-41ed-83f4-97be242c8f20  (Uśpienie)',
        '    GUID ustawienia zasilania: 29f6c1db-86da-48c5-9fdb-f2b67b1f44da  (Uśpij po)',
        `    Bieżący indeks ustawienia zasilania prądem przemiennym: ${sec(p.sleepAc)}`,
        `    Bieżący indeks ustawienia zasilania prądem stałym: ${sec(p.sleepDc)}`,
      ],
      state: st,
    }
  }
  return { out: ['Nieprawidłowe parametry.', 'Aby uzyskać pomoc, wpisz "/?".'], state: st }
}

export function tzutilCmd(st: PcState, args: string[]): { out: string[]; state: PcState } {
  const a0 = (args[0] ?? '').toLowerCase()
  if (a0 === '/g') return { out: [tzOf(st).id], state: st }
  if (a0 === '/l') return { out: TIMEZONES.flatMap((t) => [t.label, t.id, '']), state: st }
  if (a0 === '/s') {
    const id = args.slice(1).join(' ').replace(/^"|"$/g, '').replace(/_dstoff$/i, '')
    const t = TIMEZONES.find((x) => x.id.toLowerCase() === id.toLowerCase())
    if (!t) return { out: [`Błąd: Nieprawidłowy identyfikator strefy czasowej „${id}”.`], state: st }
    return { out: [], state: setPrefs(st, { tz: t.id }) }
  }
  return { out: ['Narzędzie strefy czasowej systemu Windows', '', 'Składnia', 'TZUTIL <</? | /g | /s TimeZoneID[_dstoff] | /l>>', '', '/g  Wyświetla bieżący identyfikator strefy czasowej.', '/l  Wyświetla wszystkie prawidłowe identyfikatory strefy czasowej i nazwy wyświetlane.', '/s  Ustawia bieżącą strefę czasową przy użyciu określonego identyfikatora strefy czasowej.'], state: st }
}

// ---------------------------------------------------------------- what changed (full solution, hint level 3)
export function prefsDiff(a: PcState, b: PcState): string[] {
  const x = prefsOf(a)
  const y = prefsOf(b)
  const out: string[] = []
  if (JSON.stringify(x.bg) !== JSON.stringify(y.bg)) {
    if (y.bg.kind === 'solid') out.push(`Ustawienia → Personalizacja → Tło → Personalizuj tło: Jednolity kolor → kolor ${colorName(y.bg.color ?? '')} (${y.bg.color})`)
    else if (y.bg.kind === 'picture') out.push(`Ustawienia → Personalizacja → Tło → Personalizuj tło: Obraz → Przeglądaj zdjęcia → ${y.bg.picture} → Wybierz obraz (lub PPM na pliku → Ustaw jako tło pulpitu)`)
    else if (y.bg.kind === 'slideshow') out.push(`Ustawienia → Personalizacja → Tło → Pokaz slajdów → album ${y.bg.folder ?? ''}, zmieniaj obraz co: ${y.bg.interval ?? '30 minut'}`)
  }
  if (x.mode !== y.mode) out.push(`Ustawienia → Personalizacja → Kolory → Wybierz tryb: ${y.mode === 'dark' ? 'Ciemny' : y.mode === 'light' ? 'Jasny' : 'Niestandardowy'}`)
  if (x.accent !== y.accent) out.push(`Ustawienia → Personalizacja → Kolory → Kolor akcentu: Ręcznie → ${colorName(y.accent)} (${y.accent})`)
  if (x.tbAlign !== y.tbAlign) out.push(`Ustawienia → Personalizacja → Pasek zadań → Zachowania paska zadań → Wyrównanie paska zadań: ${y.tbAlign === 'left' ? 'Do lewej' : 'Środek'}`)
  if (x.tbAutoHide !== y.tbAutoHide) out.push(`Ustawienia → Personalizacja → Pasek zadań → Zachowania paska zadań → «Automatycznie ukrywaj pasek zadań»: ${y.tbAutoHide ? 'zaznaczyć' : 'odznaczyć'}`)
  if (x.mouseSpeed !== y.mouseSpeed) out.push(`Ustawienia → Bluetooth i urządzenia → Mysz → Szybkość wskaźnika myszy: ${y.mouseSpeed}`)
  if (x.mousePrimary !== y.mousePrimary) out.push(`Ustawienia → Bluetooth i urządzenia → Mysz → Podstawowy przycisk myszy: ${y.mousePrimary === 'right' ? 'Prawy' : 'Lewy'}`)
  if (x.mouseTrails !== y.mouseTrails) out.push(`Panel sterowania → Mysz (main.cpl) → Opcje wskaźnika → «Pokaż ślady wskaźnika myszy»: ${y.mouseTrails ? 'zaznaczyć' : 'odznaczyć'}`)
  if (x.mousePrecision !== y.mousePrecision) out.push(`main.cpl → Opcje wskaźnika → «Zwiększ precyzję wskaźnika»: ${y.mousePrecision ? 'zaznaczyć' : 'odznaczyć'}`)
  if (x.tcIndicator !== y.tcIndicator) out.push(`Ustawienia → Ułatwienia dostępu → Kursor tekstowy → Wskaźnik kursora tekstowego: ${y.tcIndicator ? 'Włączone' : 'Wyłączone'}`)
  if (x.tcColor !== y.tcColor) out.push(`Ustawienia → Ułatwienia dostępu → Kursor tekstowy → Zalecane kolory: ${colorName(y.tcColor)} (${y.tcColor})`)
  if (x.tcSize !== y.tcSize) out.push(`Ustawienia → Ułatwienia dostępu → Kursor tekstowy → Rozmiar wskaźnika: ${y.tcSize}`)
  if (x.tcThickness !== y.tcThickness) out.push(`Ustawienia → Ułatwienia dostępu → Kursor tekstowy → Grubość kursora tekstowego: ${y.tcThickness}`)
  if (x.screenAc !== y.screenAc) out.push(`Ustawienia → System → Zasilanie → Ekran i uśpienie → «Po podłączeniu do zasilania wyłącz mój ekran po»: ${powerLabel(y.screenAc)} (lub powercfg /change monitor-timeout-ac ${y.screenAc})`)
  if (x.screenDc !== y.screenDc) out.push(`powercfg /change monitor-timeout-dc ${y.screenDc}`)
  if (x.sleepAc !== y.sleepAc) out.push(`Ustawienia → System → Zasilanie → Ekran i uśpienie → «Po podłączeniu do zasilania przełącz moje urządzenie w stan uśpienia po»: ${powerLabel(y.sleepAc)} (lub powercfg /change standby-timeout-ac ${y.sleepAc})`)
  if (x.sleepDc !== y.sleepDc) out.push(`powercfg /change standby-timeout-dc ${y.sleepDc}`)
  const fo = (k: 'driveLetters' | 'hideExt' | 'showHidden', on: string, off: string) => x[k] !== y[k] && out.push(`Eksplorator plików → ⋯ → Opcje → Opcje folderów → Widok → ${y[k] ? on : off}`)
  fo('driveLetters', 'zaznaczyć «Pokaż litery dysków»', 'odznaczyć «Pokaż litery dysków»')
  fo('hideExt', 'zaznaczyć «Ukryj rozszerzenia znanych typów plików»', 'odznaczyć «Ukryj rozszerzenia znanych typów plików»')
  fo('showHidden', '«Pokaż ukryte pliki, foldery i dyski»', '«Nie pokazuj ukrytych plików, folderów ani dysków»')
  if (x.description !== y.description) out.push(`sysdm.cpl → Nazwa komputera → Opis komputera: ${y.description} → Zastosuj`)
  if (x.tz !== y.tz) out.push(`Ustawienia → Czas i język → Data i godzina → Strefa czasowa: ${tzOf(b).label}`)
  const fa = featureList(a)
  for (const f of featureList(b)) if (!fa.includes(f)) out.push(`optionalfeatures → Funkcje systemu Windows → zaznaczyć «${FEATURES.find((z) => z.id === f)?.label}» → OK → Uruchom ponownie teraz`)
  for (const [k, v] of Object.entries(b.attrs ?? {})) {
    const o = a.attrs?.[k] ?? {}
    if (v.enc && !o.enc) out.push(`${k}: Właściwości → Ogólne → Zaawansowane… → «Szyfruj zawartość, aby zabezpieczyć dane» → OK → Zastosuj (lub cipher /e "${k}")`)
    if (v.comp && !o.comp) out.push(`${k}: Właściwości → Ogólne → Zaawansowane… → «Kompresuj zawartość, aby zaoszczędzić miejsce na dysku» → OK`)
  }
  return out
}
