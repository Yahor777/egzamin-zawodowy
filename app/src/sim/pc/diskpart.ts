// diskpart (interactive, prompt "DISKPART>") and the PowerShell storage cmdlets Get-Disk / Get-Volume / Get-Partition /
// Initialize-Disk. They change the same model as Zarządzanie dyskami (disk.ts). Pure.
import type { PcState } from '../net'
import { cleanDisk, convertDisk, createVolume, deleteVolume, disksOf, extendMax, extendVolume, formatVolume, freeRegions, freeTotal, initDisk, nextLetter, setActive, setLabel, setLetter, setOffline, volumes, volUsed, type DiskOp, type Fs } from './disk'
import { psParams, table, type ExecResult, type Line, type ShellCtx } from './shell'

const L = (...t: string[]): Line[] => t.map((x) => ({ t: x }))
const pad = (s: string, n: number) => (s.length >= n ? s : s + ' '.repeat(n - s.length))
const lpad = (s: string, n: number) => (s.length >= n ? s : ' '.repeat(n - s.length) + s)

/** diskpart sizes: "60 GB", "8192 MB", "0 B" */
const dpSize = (mb: number) => (mb <= 0 ? '0 B' : mb >= 10240 ? `${Math.round(mb / 1024)} GB` : mb >= 1 ? `${Math.round(mb)} MB` : `${Math.round(mb * 1024)} KB`)

export const DISKPART_BANNER = (host: string) => ['', 'Microsoft DiskPart w wersji 10.0.20348.1', '', 'Copyright (C) Microsoft Corporation.', `Na komputerze: ${host}`, '']

const UNKNOWN = ['Program DiskPart nie rozpoznaje tego polecenia. Wpisz HELP, aby wyświetlić listę poleceń.', '']
const NO_DISK = ['Nie wybrano dysku.', 'Wybierz dysk i spróbuj ponownie.', '']
const NO_PART = ['Nie wybrano woluminu ani partycji.', 'Wybierz wolumin lub partycję i spróbuj ponownie.', '']

/** parameters "size=8192 fs=ntfs label=Dane quick" */
function kv(args: string[]): Record<string, string> {
  const o: Record<string, string> = {}
  for (const a of args) {
    const m = /^([a-z]+)=(.*)$/i.exec(a)
    if (m) o[m[1].toLowerCase()] = m[2].replace(/^"|"$/g, '')
    else o[a.toLowerCase()] = 'true'
  }
  return o
}

function listDisk(st: PcState, sel?: number): string[] {
  return [
    '',
    '  Nr dysku  Stan           Rozmiar  Wolne    Dyn  GPT',
    '  --------  -------------  -------  -------  ---  ---',
    ...disksOf(st).map((d, i) => `${i === sel ? '*' : ' '} ${pad(`Dysk ${i}`, 8)}  ${pad(d.offline ? 'Offline' : 'Online', 13)}  ${lpad(dpSize(d.size), 7)}  ${lpad(dpSize(freeTotal(d)), 7)}       ${d.style === 'gpt' ? '*' : ''}`.trimEnd()),
    '',
  ]
}

function listVolume(st: PcState, sel?: { disk?: number; part?: number }): string[] {
  const rows = volumes(st)
  return [
    '',
    '  Nr woluminu  Lit  Etykieta     Fs     Typ         Rozmiar  Stan       Info',
    '  -----------  ---  -----------  -----  ----------  -------  ---------  --------',
    ...rows.map((v, n) => {
      const info = v.p.boot ? 'Rozruch' : v.p.kind === 'efi' ? 'System' : v.p.kind === 'recovery' ? 'Ukryty' : ''
      const mark = sel && sel.disk === v.d && sel.part === v.i ? '*' : ' '
      return `${mark} ${pad(`Wolumin ${n}`, 11)}  ${pad(v.p.letter ?? '', 3)}  ${pad((v.p.label ?? '').slice(0, 11), 11)}  ${pad(v.p.fs ?? 'RAW', 5)}  ${pad('Partycja', 10)}  ${lpad(dpSize(v.p.size), 7)}  ${pad('Zdrowy', 9)}  ${info}`.trimEnd()
    }),
    '',
  ]
}

function listPartition(st: PcState, d: number, sel?: number): string[] {
  const disk = disksOf(st)[d]
  if (!disk.style || !disk.parts.length) return ['', 'Na tym dysku nie ma partycji do pokazania.', '']
  const sorted = disk.parts.map((p, i) => ({ p, i })).sort((a, b) => a.p.start - b.p.start)
  const type = (k?: string) => (k === 'msr' ? 'Zarezerwowana' : k === 'efi' ? 'System' : k === 'recovery' ? 'Odzyskiwanie' : 'Podstawowa')
  return [
    '',
    '  Nr partycji    Typ               Rozmiar  Przesunięcie',
    '  -------------  ----------------  -------  ------------',
    ...sorted.map(({ p, i }, n) => `${i === sel ? '*' : ' '} ${pad(`Partycja ${n + 1}`, 13)}  ${pad(type(p.kind), 16)}  ${lpad(dpSize(p.size), 7)}  ${lpad(dpSize(p.start), 7)}`),
    '',
  ]
}

function detailDisk(st: PcState, d: number): string[] {
  const disk = disksOf(st)[d]
  const vols = volumes(st).filter((v) => v.d === d)
  return [
    '',
    'VBOX HARDDISK',
    `Identyfikator dysku: ${disk.style === 'gpt' ? '{3F2504E0-4F89-11D3-9A0C-03053014' + String(d).padStart(4, '0') + '}' : disk.style === 'mbr' ? '1A2B3C4' + d : '00000000'}`,
    'Typ  : SATA',
    `Stan : ${disk.offline ? 'Offline' : 'Online'}`,
    `Ścieżka   : 0`,
    `Cel       : 0`,
    `Identyfikator LUN : ${d}`,
    `Dysk tylko do odczytu : Nie`,
    `Dysk rozruchowy  : ${d === 0 ? 'Tak' : 'Nie'}`,
    '',
    ...(vols.length ? (() => {
      const lines = listVolume(st)
      const all = volumes(st)
      return [...lines.slice(0, 3), ...all.flatMap((v, n) => (v.d === d ? [lines[3 + n]] : [])), '']
    })() : ['Brak woluminów.', '']),
  ]
}

function help(): string[] {
  return [
    '',
    'Microsoft DiskPart w wersji 10.0.20348.1',
    '',
    'ACTIVE      - Oznacza wybraną partycję jako aktywną.',
    'ASSIGN      - Przypisuje literę dysku lub punkt instalacji do wybranego woluminu.',
    'CLEAN       - Czyści informacje o konfiguracji lub wszystkie informacje z dysku.',
    'CONVERT     - Konwertuje między różnymi formatami dysku (GPT, MBR).',
    'CREATE      - Tworzy wolumin, partycję lub dysk wirtualny.',
    'DELETE      - Usuwa obiekt.',
    'DETAIL      - Wyświetla szczegóły obiektu.',
    'EXIT        - Zamyka program DiskPart.',
    'EXTEND      - Rozszerza wolumin.',
    'FORMAT      - Formatuje wolumin lub partycję.',
    'HELP        - Wyświetla listę poleceń.',
    'LABEL       - (w tym symulatorze) Zmienia etykietę wybranego woluminu.',
    'LIST        - Wyświetla listę obiektów (DISK, PARTITION, VOLUME).',
    'OFFLINE     - Przełącza do trybu offline obiekt oznaczony jako online.',
    'ONLINE      - Przełącza do trybu online obiekt oznaczony jako offline.',
    'REMOVE      - Usuwa literę dysku lub punkt instalacji.',
    'SELECT      - Przenosi fokus na obiekt.',
    '',
  ]
}

/** one command typed at the DISKPART> prompt */
export function diskpartCmd(ctx: ShellCtx, raw: string): ExecResult {
  const st = ctx.state
  const sess = st.diskpart ?? {}
  const ok = (out: string[], state: PcState = st): ExecResult => ({ out: L(...out), state })
  const t = raw.trim().split(/\s+/).filter(Boolean)
  if (!t.length) return ok([])
  const c = t[0].toLowerCase()
  const a1 = (t[1] ?? '').toLowerCase()
  const rest = t.slice(2)
  const withSess = (s: PcState, p: NonNullable<PcState['diskpart']>): PcState => ({ ...s, diskpart: p })
  const apply = (r: DiskOp, msg: string[], keep: NonNullable<PcState['diskpart']> = sess): ExecResult => (r.ok ? ok(msg, withSess(r.st, keep)) : ok(['', `Program DiskPart napotkał błąd: ${r.err}`, 'Zobacz plik dziennika zdarzeń systemowych, aby uzyskać więcej informacji.', '']))
  const needDisk = () => (sess.disk === undefined || !disksOf(st)[sess.disk] ? NO_DISK : null)
  const needPart = () => (sess.disk === undefined || sess.part === undefined || !disksOf(st)[sess.disk]?.parts[sess.part] ? NO_PART : null)

  switch (c) {
    case 'exit': {
      const next = { ...st }
      delete next.diskpart
      return ok(['', 'Zamykanie programu DiskPart...', ''], next)
    }
    case 'help':
    case '?':
      return ok(help())
    case 'rem':
      return ok([])
    case 'cls':
      return { out: [], state: st, clear: true }
    case 'list':
      if (a1 === 'disk') return ok(listDisk(st, sess.disk))
      if (a1 === 'volume' || a1 === 'vol') return ok(listVolume(st, sess))
      if (a1 === 'partition' || a1 === 'part') return ok(needDisk() ?? listPartition(st, sess.disk!, sess.part))
      return ok(['', 'Użycie: LIST DISK | LIST PARTITION | LIST VOLUME', ''])
    case 'select':
    case 'sel': {
      const n = t[2] ?? ''
      if (a1 === 'disk') {
        const k = Number(n)
        if (!/^\d+$/.test(n) || !disksOf(st)[k]) return ok(['', 'Określony dysk nie jest prawidłowy.', '', 'Upewnij się, że dysk jest prawidłowy.', ''])
        return ok(['', `Dysk ${k} jest teraz wybranym dyskiem.`, ''], withSess(st, { disk: k }))
      }
      if (a1 === 'partition' || a1 === 'part') {
        const e = needDisk()
        if (e) return ok(e)
        const disk = disksOf(st)[sess.disk!]
        const sorted = disk.parts.map((p, i) => ({ p, i })).sort((x, y) => x.p.start - y.p.start)
        const hit = sorted[Number(n) - 1]
        if (!hit) return ok(['', 'Określona partycja nie jest prawidłowa.', 'Wybierz prawidłową partycję.', '', 'Nie wybrano partycji.', ''])
        return ok(['', `Partycja ${n} jest teraz wybraną partycją.`, ''], withSess(st, { disk: sess.disk, part: hit.i }))
      }
      if (a1 === 'volume' || a1 === 'vol') {
        const vols = volumes(st)
        const v = /^\d+$/.test(n) ? vols[Number(n)] : vols.find((x) => x.p.letter === n.replace(':', '').toUpperCase())
        if (!v) return ok(['', 'Określony wolumin nie jest prawidłowy.', '', 'Upewnij się, że wolumin jest prawidłowy.', '', 'Nie wybrano woluminu.', ''])
        return ok(['', `Wolumin ${vols.indexOf(v)} jest teraz wybranym woluminem.`, ''], withSess(st, { disk: v.d, part: v.i }))
      }
      return ok(['', 'Użycie: SELECT DISK=n | SELECT PARTITION=n | SELECT VOLUME=n|litera', ''])
    }
    case 'detail':
      if (a1 === 'disk') return ok(needDisk() ?? detailDisk(st, sess.disk!))
      return ok(UNKNOWN)
    case 'clean': {
      const e = needDisk()
      if (e) return ok(e)
      return apply(cleanDisk(st, sess.disk!), ['', 'Program DiskPart pomyślnie oczyścił dysk.', ''], { disk: sess.disk })
    }
    case 'convert': {
      const e = needDisk()
      if (e) return ok(e)
      if (a1 !== 'gpt' && a1 !== 'mbr') return ok(['', 'Użycie: CONVERT GPT | CONVERT MBR', ''])
      const disk = disksOf(st)[sess.disk!]
      const r = disk.style ? convertDisk(st, sess.disk!, a1) : initDisk(st, sess.disk!, a1)
      return apply(r, ['', `Program DiskPart pomyślnie przekonwertował zaznaczony dysk na format ${a1.toUpperCase()}.`, ''], { disk: sess.disk })
    }
    case 'create': {
      if (a1 !== 'partition' && a1 !== 'part') return ok(['', 'W tym symulatorze: CREATE PARTITION PRIMARY [SIZE=n]', ''])
      const e = needDisk()
      if (e) return ok(e)
      if ((t[2] ?? '').toLowerCase() !== 'primary') return ok(['', 'W tym symulatorze dostępne jest tylko CREATE PARTITION PRIMARY [SIZE=n].', ''])
      let s = st
      // an uninitialised disk becomes MBR, like the real diskpart does
      if (!disksOf(s)[sess.disk!].style) {
        const r0 = initDisk(s, sess.disk!, 'mbr')
        if (r0.ok) s = r0.st
      }
      const disk = disksOf(s)[sess.disk!]
      const o = kv(rest.slice(1))
      const reg = freeRegions(disk).sort((x, y) => y.size - x.size)[0]
      if (!reg) return ok(['', 'Nie ma wystarczającej ilości wolnego miejsca na nośniku, aby ukończyć tę operację.', ''])
      const size = o.size ? Number(o.size) : reg.size
      const fit = freeRegions(disk).find((r) => r.size >= size)
      if (!fit || !(size > 0)) return ok(['', 'Nie ma wystarczającej ilości wolnego miejsca na nośniku, aby ukończyć tę operację.', ''])
      const r = createVolume(s, sess.disk!, { start: fit.start, size })
      if (!r.ok) return apply(r, [])
      const i = disksOf(r.st)[sess.disk!].parts.length - 1
      return ok(['', 'Program DiskPart pomyślnie utworzył określoną partycję.', ''], withSess(r.st, { disk: sess.disk, part: i }))
    }
    case 'format': {
      const e = needPart()
      if (e) return ok(e)
      const o = kv(t.slice(1))
      const fsMap: Record<string, Fs> = { ntfs: 'NTFS', fat32: 'FAT32', exfat: 'exFAT' }
      const fs = fsMap[(o.fs ?? 'ntfs').toLowerCase()]
      if (!fs) return ok(['', 'Określony system plików nie jest prawidłowy.', ''])
      const unit = o.unit ? (/^\d+$/.test(o.unit) ? o.unit : o.unit.toUpperCase().replace(/K$/, ' KB')) : 'Domyślne'
      return apply(formatVolume(st, sess.disk!, sess.part!, fs, o.label ?? '', unit), ['', '  100 procent ukończone', '', 'Program DiskPart pomyślnie sformatował wolumin.', ''])
    }
    case 'assign': {
      const e = needPart()
      if (e) return ok(e)
      const o = kv(t.slice(1))
      const l = (o.letter ?? nextLetter(st)).replace(':', '').toUpperCase()
      if (!/^[A-Z]$/.test(l)) return ok(['', 'Określona litera dysku jest nieprawidłowa.', ''])
      const r = setLetter(st, sess.disk!, sess.part!, l)
      if (!r.ok) return ok(['', 'Program DiskPart napotkał błąd: Określona litera dysku jest już używana lub jest nieprawidłowa.', 'Zobacz plik dziennika zdarzeń systemowych, aby uzyskać więcej informacji.', ''])
      return ok(['', 'Program DiskPart pomyślnie przypisał literę dysku lub punkt instalacji.', ''], withSess(r.st, sess))
    }
    case 'remove': {
      const e = needPart()
      if (e) return ok(e)
      return apply(setLetter(st, sess.disk!, sess.part!, ''), ['', 'Program DiskPart pomyślnie usunął literę dysku lub punkt instalacji.', ''])
    }
    case 'label': {
      const e = needPart()
      if (e) return ok(e)
      return apply(setLabel(st, sess.disk!, sess.part!, t.slice(1).join(' ').replace(/^"|"$/g, '')), ['', 'Etykieta woluminu została zmieniona.', ''])
    }
    case 'delete':
    case 'del': {
      const e = needPart()
      if (e) return ok(e)
      return apply(deleteVolume(st, sess.disk!, sess.part!), ['', a1 === 'volume' ? 'Program DiskPart pomyślnie usunął wolumin.' : 'Program DiskPart pomyślnie usunął wybraną partycję.', ''], { disk: sess.disk })
    }
    case 'active': {
      const e = needPart()
      if (e) return ok(e)
      return apply(setActive(st, sess.disk!, sess.part!), ['', 'Program DiskPart oznaczył bieżącą partycję jako aktywną.', ''])
    }
    case 'extend': {
      const e = needPart()
      if (e) return ok(e)
      const o = kv(t.slice(1))
      const disk = disksOf(st)[sess.disk!]
      const add = o.size ? Number(o.size) : extendMax(disk, sess.part!)
      return apply(extendVolume(st, sess.disk!, sess.part!, add), ['', 'Program DiskPart pomyślnie rozszerzył wolumin.', ''])
    }
    case 'online':
    case 'offline': {
      const e = needDisk()
      if (e) return ok(e)
      return apply(setOffline(st, sess.disk!, c === 'offline'), ['', c === 'online' ? 'Program DiskPart pomyślnie przełączył wybrany dysk do trybu online.' : 'Program DiskPart pomyślnie przełączył wybrany dysk do trybu offline.', ''])
    }
    case 'attributes':
      return ok(['', 'Program DiskPart pomyślnie wyczyścił atrybuty dysku.', ''])
    case 'rescan':
      return ok(['', 'Zaczekaj, aż program DiskPart przeskanuje konfigurację.', '', 'Program DiskPart zakończył skanowanie konfiguracji.', ''])
  }
  return ok(['', ...UNKNOWN])
}

// ---------------- PowerShell storage cmdlets ----------------
const gb = (mb: number) => (mb >= 1024 ? `${(mb / 1024).toFixed(2)} GB` : `${Math.round(mb)} MB`)

export function storageCmd(ctx: ShellCtx, t: string[], ps: boolean): ExecResult | null {
  const st = ctx.state
  const c = t[0].toLowerCase().replace(/\.exe$/, '')
  if (c === 'diskpart') return { out: L(...DISKPART_BANNER(st.hostname)), state: { ...st, diskpart: {} } }
  if (!ps) return null
  const ok = (out: string[], state: PcState = st): ExecResult => ({ out: L(...out), state })
  const { pos, p } = psParams(t)
  const num = Number(p.number ?? p.disknumber ?? pos[0])
  switch (c) {
    case 'get-disk':
      return ok(
        table(
          [['Number', 6], ['Friendly Name', 14], ['Serial Number', 13], ['HealthStatus', 12], ['OperationalStatus', 17], ['Total Size', 10], ['Partition Style', 15]],
          disksOf(st).map((d, i) => [String(i), 'VBOX HARDDISK', `VB${(0x5a3c11 + i * 977).toString(16)}`, 'Healthy', d.offline ? 'Offline' : 'Online', gb(d.size), d.style ? d.style.toUpperCase() : 'RAW']),
        ),
      )
    case 'get-volume':
      return ok(
        table(
          [['DriveLetter', 11], ['FriendlyName', 12], ['FileSystemType', 14], ['DriveType', 9], ['HealthStatus', 12], ['OperationalStatus', 17], ['SizeRemaining', 13], ['Size', 9]],
          volumes(st).map((v) => [v.p.letter ?? '', v.p.label ?? (v.p.kind === 'recovery' ? 'Recovery' : ''), v.p.fs ?? 'Unknown', 'Fixed', 'Healthy', 'OK', gb(v.p.size - volUsed(st, v.p)), gb(v.p.size)]),
        ),
      )
    case 'get-partition': {
      const disks = Number.isFinite(num) && (p.disknumber || pos[0]) ? [num] : disksOf(st).map((_, i) => i)
      const out: string[] = []
      for (const d of disks) {
        const disk = disksOf(st)[d]
        if (!disk) continue
        out.push('', `   DiskPath: \\\\?\\scsi#disk&ven_vbox&prod_harddisk#${d}`)
        const type = (k?: string) => (k === 'msr' ? 'Reserved' : k === 'efi' ? 'System' : k === 'recovery' ? 'Recovery' : disk.style === 'mbr' ? 'IFS' : 'Basic')
        out.push(...table([['PartitionNumber', 15], ['DriveLetter', 11], ['Offset', 12], ['Size', 9], ['Type', 8]], [...disk.parts].sort((a, b) => a.start - b.start).map((x, n) => [String(n + 1), x.letter ?? '', String(x.start * 1048576), gb(x.size), type(x.kind)])))
      }
      return ok(out)
    }
    case 'initialize-disk': {
      if (!Number.isFinite(num) || !disksOf(st)[num]) return ok([`Initialize-Disk : Nie znaleziono obiektów MSFT_Disk z właściwością „Number” równą „${p.number ?? pos[0] ?? ''}”.`, ''])
      const style = (p.partitionstyle ?? 'GPT').toLowerCase() === 'mbr' ? 'mbr' : 'gpt'
      const r = initDisk(st, num, style)
      return r.ok ? ok([], r.st) : ok([`Initialize-Disk : ${r.err}`, ''])
    }
  }
  return null
}
