// Disks of a Windows machine (Zarządzanie dyskami / diskmgmt.msc, diskpart, Get-Disk): pure model, no React.
// Sizes are in MB. A missing PcState.disks = Dysk 0 with the system (GPT: EFI, MSR, C:, recovery) and an empty,
// uninitialised Dysk 1 of 20 GB — the "zapasowy dysk" of the exam sheets. Volumes with a letter are drives of the
// file system (PcState.dirs holds "X:\" for each), so they show up in Eksplorator plików and in cmd.
import type { PcDisk, PcPart, PcState } from '../net'
import { cSizeGiB } from '../hw'
import { hwOf } from './hwcmd'

export type Fs = NonNullable<PcPart['fs']>
export const FS_LIST: Fs[] = ['NTFS', 'FAT32', 'exFAT']
export const ALLOC_UNITS = ['Domyślne', '512', '1024', '2048', '4096', '8192', '16 KB', '32 KB', '64 KB']
export const DISK1_MB = 20480
/** FAT32 volumes larger than 32 GB cannot be formatted by Windows */
export const FAT32_MAX = 32768

export function defaultDisks(st: PcState): PcDisk[] {
  const h = hwOf(st)
  const size = Math.floor(h.disk.bytes / 1048576)
  const c = cSizeGiB(h) * 1024
  const cStart = 1 + 100 + 16
  const rec = Math.max(500, size - 1 - cStart - c)
  return [
    {
      size,
      style: 'gpt',
      parts: [
        { start: 1, size: 100, kind: 'efi', fs: 'FAT32' },
        { start: 101, size: 16, kind: 'msr' },
        { start: cStart, size: Math.min(c, size - 1 - cStart - rec), letter: 'C', fs: 'NTFS', boot: true },
        { start: size - 1 - rec, size: rec, kind: 'recovery', fs: 'NTFS' },
      ],
    },
    { size: DISK1_MB, parts: [] },
  ]
}

export const disksOf = (st: PcState): PcDisk[] => st.disks ?? defaultDisks(st)
export const withDisks = (st: PcState, disks: PcDisk[]): PcState => ({ ...st, disks })

const fixed = (x: number, d = 2) => x.toFixed(d).replace('.', ',')
/** "100 MB", "19,98 GB" as Zarządzanie dyskami prints sizes */
export const fmtMB = (mb: number) => (mb < 1024 ? `${Math.round(mb)} MB` : `${fixed(mb / 1024)} GB`)

/** usable area of a disk: [first, end) */
export function usable(d: PcDisk): [number, number] {
  return [1, d.size - 1]
}

/** visible partitions (the MSR is hidden like in the real console) */
export const visParts = (d: PcDisk) => d.parts.map((p, i) => ({ p, i })).filter(({ p }) => p.kind !== 'msr')

/** the disk as Zarządzanie dyskami draws it: partitions and unallocated gaps (≥ 2 MB) in order */
export type Seg = { kind: 'part'; i: number; p: PcPart } | { kind: 'free'; start: number; size: number }
export function segments(d: PcDisk): Seg[] {
  if (!d.style) return [{ kind: 'free', start: 0, size: d.size }]
  const [a, b] = usable(d)
  const sorted = d.parts.map((p, i) => ({ p, i })).sort((x, y) => x.p.start - y.p.start)
  const out: Seg[] = []
  let cur = a
  for (const { p, i } of sorted) {
    if (p.start - cur >= 2) out.push({ kind: 'free', start: cur, size: p.start - cur })
    if (p.kind !== 'msr') out.push({ kind: 'part', i, p })
    cur = Math.max(cur, p.start + p.size)
  }
  if (b - cur >= 2) out.push({ kind: 'free', start: cur, size: b - cur })
  return out
}
export const freeRegions = (d: PcDisk) => segments(d).filter((s): s is Extract<Seg, { kind: 'free' }> => s.kind === 'free')
export const freeTotal = (d: PcDisk) => (d.style ? freeRegions(d).reduce((n, r) => n + r.size, 0) : d.size)

/** used space of a volume: system volumes as the hardware says, fresh volumes only the file system metadata */
export function volUsed(st: PcState, p: PcPart): number {
  if (p.boot) {
    const h = hwOf(st)
    return Math.max(0, p.size - Math.round((h.disk.freeGB / 1.073741824) * 1024))
  }
  if (p.kind === 'efi') return 32
  if (p.kind === 'recovery') return Math.round(p.size * 0.82)
  if (!p.fs) return 0
  return p.fs === 'NTFS' ? Math.min(p.size, Math.round(16 + p.size * 0.0045)) : Math.min(p.size, Math.round(1 + p.size * 0.0005))
}

/** label of a volume in the list: "Dysk2_1 (P:)", "(C:)", "(Dysk 0 partycja 1)" */
export function volName(d: number, disk: PcDisk, i: number): string {
  const p = disk.parts[i]
  if (p.letter) return `${p.label ? p.label + ' ' : ''}(${p.letter}:)`
  if (p.label) return p.label
  const n = [...disk.parts].sort((a, b) => a.start - b.start).indexOf(p) + 1
  return `(Dysk ${d} partycja ${n})`
}

/** "Zdrowy (…)" of the Stan column */
export function volStatus(disk: PcDisk, p: PcPart): string {
  if (p.kind === 'efi') return 'Zdrowy (Partycja systemu EFI)'
  if (p.kind === 'recovery') return 'Zdrowy (Partycja odzyskiwania)'
  const f: string[] = []
  if (p.boot) f.push('Rozruch', 'Plik stronicowania', 'Zrzut awaryjny')
  if (disk.style === 'mbr' && p.active) f.push(p.boot ? 'System' : 'Aktywny')
  f.push('Partycja podstawowa')
  return `Zdrowy (${f.join(', ')})`
}

export interface VolRow {
  d: number
  i: number
  disk: PcDisk
  p: PcPart
}
/** every volume (partition except the MSR), disk by disk */
export const volumes = (st: PcState): VolRow[] => disksOf(st).flatMap((disk, d) => visParts(disk).map(({ p, i }) => ({ d, i, disk, p })))
export const volByLetter = (st: PcState, letter: string) => volumes(st).find((v) => v.p.letter === letter.toUpperCase())

/** letters in use: volumes, network drives, C: */
export function usedLetters(st: PcState): Set<string> {
  const s = new Set<string>(['C'])
  for (const v of volumes(st)) if (v.p.letter) s.add(v.p.letter)
  for (const l of Object.keys(st.mapped ?? {})) s.add(l.toUpperCase())
  // a legacy drive made only as a folder ("D:\\" in dirs) of a save without disks
  if (!st.disks) for (const d of st.dirs ?? []) if (/^[a-z]:\\$/i.test(d)) s.add(d[0].toUpperCase())
  return s
}
export const freeLetters = (st: PcState) => 'ABDEFGHIJKLMNOPQRSTUVWXYZ'.split('').filter((l) => !usedLetters(st).has(l))
/** the letter Windows proposes: the first free one from D: */
export const nextLetter = (st: PcState) => freeLetters(st).find((l) => l >= 'D') ?? ''

// ---------------- validation ----------------
export function labelError(fs: Fs | undefined, label: string): string | null {
  if (!fs) return null
  if (fs === 'NTFS' && label.length > 32) return 'Etykieta woluminu NTFS może mieć maksymalnie 32 znaki.'
  if (fs !== 'NTFS' && label.length > 11) return `Etykieta woluminu ${fs} może mieć maksymalnie 11 znaków.`
  if (fs !== 'NTFS' && /[*?.,;:/\\|+=<>[\]"]/.test(label)) return 'Etykieta woluminu zawiera nieprawidłowe znaki.'
  return null
}
export function fsError(fs: Fs, size: number): string | null {
  if (fs === 'FAT32' && size > FAT32_MAX) return 'Wolumin jest za duży dla systemu plików FAT32. Wybierz system plików NTFS lub exFAT.'
  return null
}

// ---------------- file system integration (dirs/files under X:\) ----------------
const under = (path: string, l: string) => path.toUpperCase().startsWith(`${l}:`)
function dropDrive(st: PcState, l: string): PcState {
  const files = st.files ? Object.fromEntries(Object.entries(st.files).filter(([k]) => !under(k, l))) : st.files
  const sizes = st.sizes ? Object.fromEntries(Object.entries(st.sizes).filter(([k]) => !under(k, l))) : st.sizes
  return { ...st, dirs: (st.dirs ?? []).filter((d) => !under(d, l)), ...(st.files ? { files } : {}), ...(st.sizes ? { sizes } : {}) }
}
function addRoot(st: PcState, l: string): PcState {
  const root = `${l}:\\`
  return (st.dirs ?? []).some((d) => d.toUpperCase() === root) ? st : { ...st, dirs: [...(st.dirs ?? []), root] }
}
function moveDrive(st: PcState, from: string, to: string): PcState {
  const mv = (k: string) => (under(k, from) ? to + k.slice(1) : k)
  const files = st.files ? Object.fromEntries(Object.entries(st.files).map(([k, v]) => [mv(k), v])) : st.files
  const sizes = st.sizes ? Object.fromEntries(Object.entries(st.sizes).map(([k, v]) => [mv(k), v])) : st.sizes
  return { ...st, dirs: (st.dirs ?? []).map(mv), ...(st.files ? { files } : {}), ...(st.sizes ? { sizes } : {}) }
}
/** keep "X:\" in dirs for every formatted volume with a letter */
function syncRoots(st: PcState, before?: PcPart, after?: PcPart): PcState {
  let s = st
  if (before?.letter && (!after?.letter || after.letter !== before.letter || !after.fs)) s = after?.letter && after.fs && before.fs ? moveDrive(s, before.letter, after.letter) : dropDrive(s, before.letter)
  if (after?.letter && after.fs) s = addRoot(s, after.letter)
  return s
}

// ---------------- operations (each returns the new state or an error text) ----------------
export type DiskOp = { ok: true; st: PcState } | { ok: false; err: string }
const fail = (err: string): DiskOp => ({ ok: false, err })
const setDisk = (st: PcState, d: number, f: (x: PcDisk) => PcDisk): PcState => withDisks(st, disksOf(st).map((x, i) => (i === d ? f(x) : x)))
const MSR: PcPart = { start: 1, size: 16, kind: 'msr' }

export function initDisk(st: PcState, d: number, style: 'mbr' | 'gpt'): DiskOp {
  const disk = disksOf(st)[d]
  if (!disk) return fail('Nie ma takiego dysku.')
  if (disk.style) return fail('Dysk jest już zainicjowany.')
  return { ok: true, st: setDisk(st, d, (x) => ({ ...x, style, parts: style === 'gpt' ? [{ ...MSR }] : [] })) }
}

/** Konwertuj na dysk GPT/MBR — only an empty disk (no volumes) */
export function convertDisk(st: PcState, d: number, style: 'mbr' | 'gpt'): DiskOp {
  const disk = disksOf(st)[d]
  if (!disk) return fail('Nie ma takiego dysku.')
  if (visParts(disk).length) return fail('Wybrany dysk nie jest pusty. Aby przekonwertować dysk, usuń najpierw wszystkie partycje i woluminy.')
  if (disk.style === style) return fail(style === 'gpt' ? 'Wybrany dysk już ma format GPT.' : 'Wybrany dysk już ma format MBR.')
  return { ok: true, st: setDisk(st, d, (x) => ({ ...x, style, parts: style === 'gpt' ? [{ ...MSR }] : [] })) }
}

/** diskpart clean: no partition table any more (the disk is "Nie zainicjowano" again) */
export function cleanDisk(st: PcState, d: number): DiskOp {
  const disk = disksOf(st)[d]
  if (!disk) return fail('Nie ma takiego dysku.')
  if (disk.parts.some((p) => p.boot || p.kind === 'efi')) return fail('Odmowa dostępu: nie można oczyścić dysku systemowego.')
  let s = st
  for (const p of disk.parts) if (p.letter) s = dropDrive(s, p.letter)
  return { ok: true, st: setDisk(s, d, (x) => ({ ...x, style: undefined, parts: [] })) }
}

export interface NewVol {
  /** start of the unallocated region; missing = the first region large enough */
  start?: number
  size: number
  letter?: string
  fs?: Fs
  label?: string
  alloc?: string
}
export function createVolume(st: PcState, d: number, v: NewVol): DiskOp {
  const disk = disksOf(st)[d]
  if (!disk) return fail('Nie ma takiego dysku.')
  if (!disk.style) return fail('Dysk nie jest zainicjowany. Zainicjuj dysk, zanim utworzysz na nim wolumin.')
  if (disk.offline) return fail('Dysk jest w trybie offline.')
  const size = Math.floor(v.size)
  if (!(size >= 8)) return fail('Rozmiar woluminu musi wynosić co najmniej 8 MB.')
  const reg = freeRegions(disk).find((r) => (v.start === undefined ? r.size >= size : r.start === v.start))
  if (!reg) return fail('Na dysku nie ma wystarczającej ilości nieprzydzielonego miejsca.')
  if (size > reg.size) return fail(`Rozmiar woluminu musi mieścić się między 8 MB a ${reg.size} MB.`)
  if (disk.style === 'mbr' && disk.parts.length >= 4) return fail('Na dysku MBR można utworzyć najwyżej cztery partycje podstawowe.')
  const letter = v.letter?.toUpperCase()
  if (letter && usedLetters(st).has(letter)) return fail(`Litera dysku ${letter}: jest już używana.`)
  if (v.fs) {
    const e = fsError(v.fs, size) ?? labelError(v.fs, v.label ?? '')
    if (e) return fail(e)
  }
  const p: PcPart = { start: reg.start, size, ...(letter ? { letter } : {}), ...(v.fs ? { fs: v.fs, label: v.label ?? '' } : {}), ...(v.alloc && v.alloc !== 'Domyślne' ? { alloc: v.alloc } : {}) }
  return { ok: true, st: syncRoots(setDisk(st, d, (x) => ({ ...x, parts: [...x.parts, p] })), undefined, p) }
}

const sysPart = (p: PcPart) => !!p.boot || p.kind === 'efi' || p.kind === 'recovery' || p.kind === 'msr'

export function deleteVolume(st: PcState, d: number, i: number): DiskOp {
  const p = disksOf(st)[d]?.parts[i]
  if (!p) return fail('Nie wybrano partycji.')
  if (sysPart(p)) return fail('Nie można usunąć partycji systemowej, rozruchowej ani chronionej bez wymuszenia.')
  return { ok: true, st: syncRoots(setDisk(st, d, (x) => ({ ...x, parts: x.parts.filter((_, k) => k !== i) })), p, undefined) }
}

function patchPart(st: PcState, d: number, i: number, f: (p: PcPart) => PcPart): PcState {
  const before = disksOf(st)[d].parts[i]
  const after = f(before)
  return syncRoots(setDisk(st, d, (x) => ({ ...x, parts: x.parts.map((p, k) => (k === i ? after : p)) })), before, after)
}

/** letter: '' = remove the letter */
export function setLetter(st: PcState, d: number, i: number, letter: string): DiskOp {
  const p = disksOf(st)[d]?.parts[i]
  if (!p) return fail('Nie wybrano woluminu.')
  if (p.boot) return fail('System Windows nie może zmodyfikować litery dysku woluminu systemowego lub rozruchowego.')
  const l = letter.toUpperCase()
  if (l && l !== p.letter && usedLetters(st).has(l)) return fail(`Litera dysku ${l}: jest już używana.`)
  return { ok: true, st: patchPart(st, d, i, (x) => {
    const n = { ...x }
    if (l) n.letter = l
    else delete n.letter
    return n
  }) }
}

export function formatVolume(st: PcState, d: number, i: number, fs: Fs, label: string, alloc = 'Domyślne'): DiskOp {
  const p = disksOf(st)[d]?.parts[i]
  if (!p) return fail('Nie wybrano woluminu.')
  if (sysPart(p)) return fail('Nie można sformatować tego woluminu. Ten wolumin zawiera wersję systemu Windows, której używasz. Formatowanie tego woluminu mogłoby spowodować, że komputer przestanie działać.')
  const e = fsError(fs, p.size) ?? labelError(fs, label)
  if (e) return fail(e)
  // formatting wipes the data: drop the folders/files of the drive, then the root comes back
  const wiped = p.letter ? dropDrive(st, p.letter) : st
  return { ok: true, st: patchPart(wiped, d, i, (x) => {
    const n: PcPart = { ...x, fs, label }
    if (alloc && alloc !== 'Domyślne') n.alloc = alloc
    else delete n.alloc
    return n
  }) }
}

export function setLabel(st: PcState, d: number, i: number, label: string): DiskOp {
  const p = disksOf(st)[d]?.parts[i]
  if (!p || !p.fs) return fail('Nie wybrano woluminu.')
  const e = labelError(p.fs, label)
  if (e) return fail(e)
  return { ok: true, st: patchPart(st, d, i, (x) => ({ ...x, label })) }
}

/** unallocated space right after the partition (what Rozszerz wolumin can take) */
export function extendMax(disk: PcDisk, i: number): number {
  const p = disk.parts[i]
  const r = freeRegions(disk).find((x) => x.start === p.start + p.size || (x.start > p.start + p.size && x.start - (p.start + p.size) < 2))
  return r ? r.start + r.size - (p.start + p.size) : 0
}
export function extendVolume(st: PcState, d: number, i: number, add: number): DiskOp {
  const disk = disksOf(st)[d]
  const p = disk?.parts[i]
  if (!p) return fail('Nie wybrano woluminu.')
  if (p.kind) return fail('Tego woluminu nie można rozszerzyć.')
  const max = extendMax(disk, i)
  if (!max) return fail('Za woluminem nie ma nieprzydzielonego miejsca. Wolumin można rozszerzyć tylko o miejsce bezpośrednio za nim.')
  if (!(add >= 1 && add <= max)) return fail(`Wprowadź wartość od 1 do ${max} MB.`)
  return { ok: true, st: patchPart(st, d, i, (x) => ({ ...x, size: x.size + Math.floor(add) })) }
}

/** how much Zmniejsz wolumin can take (the used space and ~10% reserve stay) */
export function shrinkMax(st: PcState, p: PcPart): number {
  if (p.kind || !p.fs) return 0
  return Math.max(0, Math.floor(p.size - volUsed(st, p) - Math.max(64, p.size * 0.1)))
}
export function shrinkVolume(st: PcState, d: number, i: number, by: number): DiskOp {
  const p = disksOf(st)[d]?.parts[i]
  if (!p) return fail('Nie wybrano woluminu.')
  const max = shrinkMax(st, p)
  if (!(by >= 1 && by <= max)) return fail(`Ilość miejsca do zmniejszenia musi wynosić od 1 do ${max} MB.`)
  return { ok: true, st: patchPart(st, d, i, (x) => ({ ...x, size: x.size - Math.floor(by) })) }
}

/** Oznacz partycję jako aktywną (MBR only) */
export function setActive(st: PcState, d: number, i: number): DiskOp {
  const disk = disksOf(st)[d]
  const p = disk?.parts[i]
  if (!p) return fail('Nie wybrano partycji.')
  if (disk.style !== 'mbr') return fail('Wybrany dysk nie jest dyskiem MBR stałym. Polecenie ACTIVE może być używane tylko na dyskach MBR stałych.')
  return { ok: true, st: setDisk(st, d, (x) => ({ ...x, parts: x.parts.map((q, k) => ({ ...q, active: k === i })) })) }
}

export function setOffline(st: PcState, d: number, offline: boolean): DiskOp {
  const disk = disksOf(st)[d]
  if (!disk) return fail('Nie ma takiego dysku.')
  if (disk.parts.some((p) => p.boot)) return fail('Nie można przełączyć dysku systemowego w tryb offline.')
  return { ok: true, st: setDisk(st, d, (x) => ({ ...x, offline })) }
}

/** status line of a disk header: Online / Nie zainicjowano / Offline */
export const diskState = (disk: PcDisk) => (disk.offline ? 'Offline' : !disk.style ? 'Nie zainicjowano' : 'Online')
export const diskType = (disk: PcDisk) => (disk.style ? 'Podstawowy' : 'Nieznany')

/** local drives other than C: that Eksplorator plików shows (formatted volumes with a letter; legacy "D:\" folder too) */
export function localDrives(st: PcState): { letter: string; name: string; size: number; free: number; raw: boolean }[] {
  const out = volumes(st)
    .filter((v) => v.p.letter && v.p.letter !== 'C' && !v.disk.offline)
    .map((v) => ({ letter: v.p.letter!, name: `${v.p.label || 'Dysk lokalny'} (${v.p.letter}:)`, size: v.p.size, free: v.p.size - volUsed(st, v.p), raw: !v.p.fs }))
  if (!out.some((x) => x.letter === 'D') && (st.dirs ?? []).some((d) => d.toUpperCase() === 'D:\\') && !st.disks) out.push({ letter: 'D', name: 'Dysk lokalny (D:)', size: 20480, free: 20070, raw: false })
  // the exam medium E: (DOKUMENTACJA, FAT32) of some tasks is a folder-based drive, not a modelled disk
  if (!out.some((x) => x.letter === 'E') && (st.dirs ?? []).some((d) => d.toUpperCase() === 'E:\\')) out.push({ letter: 'E', name: 'DOKUMENTACJA (E:)', size: 14746, free: 14540, raw: false })
  return out.sort((a, b) => a.letter.localeCompare(b.letter))
}
