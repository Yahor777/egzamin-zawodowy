// Windows drills on Zarządzanie dyskami and Usługi:
// win-disk — the spare disk of CKE 2026-06-10 (GPT, two partitions ~40% / rest, P: Dysk2_1, R: Dysk2_2) or
//            CKE 2023-01-03 (one primary partition on the whole disk, NTFS, label Dane, letter X:);
// ws-services — Windows Server: a service set to Wyłączony and stopped, another to Automatyczny and started.
// Graded by the final state (disks / services), so the GUI, diskpart, sc, net or PowerShell all count.
// Reference solutions: solutions-srv.ts.
import { D } from './docs'
import { ck, task, type DrillDef } from './kit'
import type { LabCtx } from '../labs/labs'
import type { PcState } from '../net'
import { defaultDisks, disksOf, freeTotal, visParts, withDisks } from '../pc/disk'
import { findSvc, svcState } from '../pc/services'

/** data partitions of Dysk 1 in disk order */
export const dataParts = (pc: PcState | undefined) => {
  const d = pc ? disksOf(pc)[1] : undefined
  return d ? visParts(d).map((x) => x.p).filter((p) => !p.kind).sort((a, b) => a.start - b.start) : []
}
const disk1 = (c: LabCtx) => (c.pc ? disksOf(c.pc)[1] : undefined)
const same = (a: string | undefined, b: string) => (a ?? '').trim().toLowerCase() === b.toLowerCase()

export const SIZES = [20480, 30720, 40960]

export const WIN_DISK_DRILLS: DrillDef[] = [
  {
    id: 'win-disk',
    topic: 'windows',
    title_ru: 'Windows: запасной диск — инициализация, разделы, буква, метка (Zarządzanie dyskami)',
    title_pl: 'Windows: dysk zapasowy — Zarządzanie dyskami',
    goal_ru: 'Инициализировать новый диск (GPT/MBR), создать на нём разделы нужного размера, отформатировать в NTFS, дать букву и метку — в Zarządzanie dyskami (diskmgmt.msc) или в diskpart.',
    goal_pl: 'Zainicjuj nowy dysk (GPT/MBR), utwórz partycje o wymaganym rozmiarze, sformatuj je w NTFS, przypisz literę i etykietę — w Zarządzaniu dyskami (diskmgmt.msc) albo w diskpart.',
    minutes: 15,
    docs: [D.windowsDisk, D.cheatWindows],
    params: (r) => ({ X: r.int(2, 19), v: r.int(0, 1), size: r.pick(SIZES) }),
    build: (p) => {
      const size = Number(p.size)
      const gb = Math.round(size / 1024)
      const prepare = (s: Parameters<NonNullable<ReturnType<DrillDef['build']>['prepare']>>[0]) => {
        const pc = s.pc!
        const disks = defaultDisks(pc)
        disks[1] = { size, parts: [] }
        return { ...s, pc: withDisks(pc, disks) }
      }
      if (p.v === 0)
        return {
          devices: { pc: { os: 'win11', hostname: 'DESKTOP-STACJA' } },
          intro_pl: [`W stacji roboczej zamontowano zapasowy dysk twardy (Dysk 1, ${gb} GB). Dysk jest nowy — nie został zainicjowany.`],
          prepare,
          tasks: [
            task(
              'disk',
              'pc',
              'Zapasowy dysk: GPT, dwie partycje',
              [
                'Skonfiguruj na stacji roboczej w systemie Windows zapasowy dysk twardy zgodnie z następującymi zaleceniami:',
                '− tablica partycji GPT',
                '− podział na dwie partycje',
                '− pierwsza partycja: około 40% pojemności dysku, sformatowana z systemem plików NTFS, przypisana litera P: i etykieta Dysk2_1',
                '− druga partycja: pozostała przestrzeń dysku, sformatowana z systemem plików NTFS, przypisana litera R: i etykieta Dysk2_2',
              ],
              [
                ck('gpt', 'На Dysk 1 создана таблица разделов GPT', 'tablica partycji GPT', (c) => disk1(c)?.style === 'gpt'),
                ck('two', 'На Dysk 1 ровно два раздела', 'dwie partycje', (c) => dataParts(c.pc).length === 2),
                ck('p40', 'Первый раздел ≈ 40 % (35–45 %), второй — всё остальное (свободно < 2 %)', 'ok. 40% + pozostała przestrzeń', (c) => {
                  const d = disk1(c)
                  const ps = dataParts(c.pc)
                  if (!d || ps.length !== 2) return false
                  const r = ps[0].size / d.size
                  return r >= 0.35 && r <= 0.45 && freeTotal(d) <= d.size * 0.02
                }),
                ck('fs1', 'Первый раздел — NTFS', 'NTFS (1)', (c) => dataParts(c.pc)[0]?.fs === 'NTFS'),
                ck('id1', 'Первый раздел: буква P:, метка Dysk2_1', 'P: Dysk2_1', (c) => dataParts(c.pc)[0]?.letter === 'P' && same(dataParts(c.pc)[0]?.label, 'Dysk2_1')),
                ck('fs2', 'Второй раздел — NTFS', 'NTFS (2)', (c) => dataParts(c.pc)[1]?.fs === 'NTFS'),
                ck('id2', 'Второй раздел: буква R:, метка Dysk2_2', 'R: Dysk2_2', (c) => dataParts(c.pc)[1]?.letter === 'R' && same(dataParts(c.pc)[1]?.label, 'Dysk2_2')),
              ],
              `Win+X → Zarządzanie dyskami (или Win+R diskmgmt.msc). Окно «Inicjowanie dysku» → GPT → OK. ПКМ по «Nieprzydzielone» → Nowy wolumin prosty… → размер ${Math.round(size * 0.4)} MB (40 % от ${size}) → litera P → NTFS, etykieta Dysk2_1. Повтори для остатка: litera R, etykieta Dysk2_2. Через cmd: diskpart → select disk 1 → convert gpt → create partition primary size=${Math.round(size * 0.4)} → format fs=ntfs label=Dysk2_1 quick → assign letter=P → create partition primary → format fs=ntfs label=Dysk2_2 quick → assign letter=R.`,
              `Win+X → Zarządzanie dyskami (lub Win+R diskmgmt.msc). Okno „Inicjowanie dysku” → GPT → OK. PPM na „Nieprzydzielone” → Nowy wolumin prosty… → rozmiar ${Math.round(size * 0.4)} MB (40% z ${size}) → litera P → NTFS, etykieta Dysk2_1. Powtórz dla reszty: litera R, etykieta Dysk2_2. W cmd: diskpart → select disk 1 → convert gpt → create partition primary size=${Math.round(size * 0.4)} → format fs=ntfs label=Dysk2_1 quick → assign letter=P → create partition primary → format fs=ntfs label=Dysk2_2 quick → assign letter=R.`,
            ),
          ],
        }
      return {
        devices: { pc: { os: 'win11', hostname: 'DESKTOP-STACJA' } },
        intro_pl: [`W stacji roboczej zamontowano drugi dysk (Dysk 1, ${gb} GB). Dysk nie został zainicjowany.`],
        prepare,
        tasks: [
          task(
            'disk',
            'pc',
            'Drugi dysk: partycja Dane (X:)',
            ['− utwórz partycję podstawową, o pełnej pojemności dysku', '− sformatuj nową partycję z systemem plików NTFS', '− nowemu woluminowi przypisz etykietę Dane oraz literę X:'],
            [
              ck('init', 'Dysk 1 инициализирован (MBR или GPT)', 'dysk zainicjowany', (c) => !!disk1(c)?.style),
              ck('full', 'Один раздел на весь диск (свободно < 2 %)', 'partycja o pełnej pojemności', (c) => {
                const d = disk1(c)
                return !!d && dataParts(c.pc).length === 1 && freeTotal(d) <= d.size * 0.02
              }),
              ck('fs', 'Раздел отформатирован в NTFS', 'NTFS', (c) => dataParts(c.pc)[0]?.fs === 'NTFS'),
              ck('label', 'Метка тома — Dane', 'etykieta Dane', (c) => same(dataParts(c.pc)[0]?.label, 'Dane')),
              ck('letter', 'Буква диска — X:', 'litera X:', (c) => dataParts(c.pc)[0]?.letter === 'X'),
            ],
            'Zarządzanie dyskami: «Inicjowanie dysku» (MBR или GPT — лист не требует) → ПКМ «Nieprzydzielone» → Nowy wolumin prosty… → размер = максимум (по умолчанию) → litera X → NTFS → etykieta Dane → Zakończ. Или diskpart: select disk 1 → create partition primary → format fs=ntfs label=Dane quick → assign letter=X.',
            'Zarządzanie dyskami: „Inicjowanie dysku” (MBR lub GPT — arkusz nie wymaga) → PPM „Nieprzydzielone” → Nowy wolumin prosty… → rozmiar = maksimum (domyślnie) → litera X → NTFS → etykieta Dane → Zakończ. Albo diskpart: select disk 1 → create partition primary → format fs=ntfs label=Dane quick → assign letter=X.',
          ),
        ],
      }
    },
  },
  {
    id: 'ws-services',
    topic: 'winserver',
    title_ru: 'Windows Server: службы — тип запуска, остановка и запуск (services.msc, sc, PowerShell)',
    title_pl: 'Windows Server: usługi (services.msc)',
    goal_ru: 'Найти службу по польскому названию, поменять Typ uruchomienia (Wyłączony / Automatyczny) и остановить или запустить её — в «Usługi» или командами sc / net / Set-Service.',
    goal_pl: 'Znajdź usługę po nazwie wyświetlanej, zmień Typ uruchomienia (Wyłączony / Automatyczny) i zatrzymaj lub uruchom ją — w konsoli Usługi albo poleceniami sc / net / Set-Service.',
    minutes: 10,
    docs: [D.windowsServices, D.cheatWindows],
    params: (r) => ({ X: r.int(2, 19), off: r.pick(['Spooler', 'Spooler', 'LanmanServer']), on: r.pick(['SNMPTRAP', 'TapiSrv', 'Wecsvc', 'W32Time']) }),
    build: (p) => {
      const off = String(p.off)
      const on = String(p.on)
      const name = (n: string, c?: LabCtx) => (c?.server ? findSvc(c.server, n)?.display : undefined) ?? n
      const st = (c: LabCtx, n: string) => {
        const d = c.server ? findSvc(c.server, n) : undefined
        return d && c.server ? svcState(c.server, d) : undefined
      }
      const DISPLAY: Record<string, string> = { Spooler: 'Bufor wydruku', LanmanServer: 'Serwer', SNMPTRAP: 'Pułapka SNMP', TapiSrv: 'Telefonia', Wecsvc: 'Moduł zbierający zdarzenia systemu Windows', W32Time: 'Czas systemu Windows' }
      const offD = DISPLAY[off]
      const onD = DISPLAY[on]
      return {
        devices: { server: { hostname: 'WIN-SERWER' } },
        intro_pl: ['Serwer Windows Server 2022 (WIN-SERWER). Zaloguj się jako Administrator.'],
        tasks: [
          task(
            'off',
            'server',
            `Usługa ${offD}: wyłączona`,
            [`− usługę ${offD} zatrzymaj i ustaw jej typ uruchomienia na Wyłączony (usługa nie może uruchamiać się po starcie systemu)`],
            [
              ck('type', `«${offD}»: Typ uruchomienia = Wyłączony`, `${offD}: Wyłączony`, (c) => st(c, off)?.start === 'disabled'),
              ck('stop', `«${offD}» остановлена`, `${offD}: zatrzymana`, (c) => st(c, off)?.run === false),
            ],
            `services.msc (или Menedżer serwera → Narzędzia → Usługi) → двойной клик «${offD}» → Typ uruchomienia: Wyłączony → кнопка Zatrzymaj → OK. Командой: sc config ${off} start= disabled и net stop ${off} (в PowerShell: Stop-Service ${off}; Set-Service ${off} -StartupType Disabled).`,
            `services.msc (lub Menedżer serwera → Narzędzia → Usługi) → dwuklik „${offD}” → Typ uruchomienia: Wyłączony → przycisk Zatrzymaj → OK. Poleceniem: sc config ${off} start= disabled i net stop ${off} (w PowerShell: Stop-Service ${off}; Set-Service ${off} -StartupType Disabled).`,
          ),
          task(
            'on',
            'server',
            `Usługa ${onD}: automatyczna`,
            [`− usługę ${onD} ustaw tak, aby uruchamiała się automatycznie po starcie systemu, i uruchom ją`],
            [
              ck('type', `«${onD}»: Typ uruchomienia = Automatyczny`, `${onD}: Automatyczny`, (c) => st(c, on)?.start === 'auto' || st(c, on)?.start === 'delayed'),
              ck('run', `«${onD}» запущена`, `${onD}: uruchomiona`, (c) => !!st(c, on)?.run),
            ],
            `В «Usługi» найди «${name(on)}» (сортировка по Nazwa — польские названия!) → Właściwości → Typ uruchomienia: Automatyczny → Zastosuj → Uruchom. Командой: sc config ${on} start= auto и net start ${on} (PowerShell: Set-Service ${on} -StartupType Automatic; Start-Service ${on}).`,
            `W „Usługi” znajdź „${name(on)}” → Właściwości → Typ uruchomienia: Automatyczny → Zastosuj → Uruchom. Poleceniem: sc config ${on} start= auto i net start ${on} (PowerShell: Set-Service ${on} -StartupType Automatic; Start-Service ${on}).`,
          ),
        ],
      }
    },
  },
]
