// Drills: small Windows 11 settings from the CKE sheets (2024-06-02/05, 2025-06-01/02/06, 2026-01-01/04, 2026-06-05/07):
// win-settings — tło pulpitu, kolory, pasek zadań, mysz, kursor tekstowy, zasilanie;
// win-system — nazwa i opis komputera, grupa robocza, Opcje folderów, szyfrowanie EFS, funkcje systemu Windows.
// Checks read the final state (PcState.prefs / attrs / hostname); any correct way counts. Solutions: solutions-winset.ts.
import { D } from './docs'
import { ck, task, type DrillDef } from './kit'
import type { LabCtx } from '../labs/labs'
import type { LabSave } from '../labs/ctx'
import type { PcState } from '../net'
import { fileKey, isDir, writeFile } from '../pc/fs'
import { colorName, featureOn, isEncrypted, powerLabel, prefsOf, tzOf } from '../pc/prefs'

const pf = (c: LabCtx) => (c.pc ? prefsOf(c.pc) : null)
const X = (r: { int: (a: number, b: number) => number }) => r.int(2, 19)
/** a Windows 11 station (a drill without a server would otherwise get Windows Server 2022, see LabPage.freshState) */
const W11 = { os: 'win11' as const }
const XX = (x: number) => String(x).padStart(2, '0')

/** the medium "DOKUMENTACJA/PROGRAMY" of the exam, mounted as E: with the folder PLIKI */
export function withMedium(s: LabSave, files: string[]): LabSave {
  if (!s.pc) return s
  let pc: PcState = { ...s.pc, dirs: [...(s.pc.dirs ?? []), 'E:\\', 'E:\\PLIKI', 'E:\\DRUKARKA'] }
  for (const f of files) pc = writeFile(pc, `E:\\PLIKI\\${f}`, 'JFIF', false, 180_000 + f.length * 7919)
  return { ...s, pc }
}

const BG_NAMES: [string, string][] = [
  ['zielony', '#10893E'],
  ['czerwony', '#E81123'],
  ['niebieski', '#0078D4'],
  ['fioletowy', '#744DA9'],
]
const IMGS = ['kwiaty.jpg', 'water.jpg', 'gory.jpg', 'las.jpg']
const MIN = [15, 20, 30, 45, 60]

export const WINSET_DRILLS: DrillDef[] = [
  {
    id: 'win-settings',
    topic: 'windows',
    title_ru: 'Windows 11: tło, pasek zadań, mysz, kursor, zasilanie',
    title_pl: 'Windows 11: tło, pasek zadań, mysz, kursor, zasilanie',
    goal_ru: 'Найти в «Ustawienia» и Panelu sterowania настройки из листов CKE: обои (картинка или цвет), тёмный режим, автоскрытие панели задач, скорость указателя, индикатор текстового курсора, отключение экрана.',
    goal_pl: 'Znajdź w Ustawieniach i Panelu sterowania ustawienia z arkuszy CKE: tło (obraz lub kolor), tryb ciemny, ukrywanie paska zadań, szybkość wskaźnika, wskaźnik kursora tekstowego, wyłączanie ekranu.',
    minutes: 12,
    docs: [D.windowsSettings, D.cheatWindows],
    params: (r) => {
      const [cname, chex] = r.pick(BG_NAMES)
      return { X: X(r), v: r.int(0, 2), img: r.pick(IMGS), min: r.pick(MIN), sleep: r.pick([45, 60, 120]), speed: r.pick([4, 6, 8, 14, 16]), cname, chex, tc: r.pick(['zielony', 'żółty']), thick: r.int(3, 6) }
    },
    build: (p) => {
      const intro = ['Konfigurację wykonaj na stacji roboczej z systemem Windows (Ustawienia, Panel sterowania lub polecenia systemowe).']
      if (p.v === 0)
        return {
          devices: { pc: W11 },
          intro_pl: [...intro, 'Nośnik opisany DOKUMENTACJA/PROGRAMY jest podłączony jako dysk E:.'],
          prepare: (s) => withMedium(s, [...IMGS, 'tapeta.jpg']),
          tasks: [
            task('bg', 'pc', 'Tło pulpitu z pliku', [`ustaw jako tło pulpitu plik ${p.img} znajdujący się na nośniku opisanym DOKUMENTACJA/PROGRAMY w folderze PLIKI`], [
              ck('pic', `Tło = Obraz, plik ${p.img}`, `tło: ${p.img}`, (c) => pf(c)?.bg.kind === 'picture' && (pf(c)?.bg.picture ?? '').toLowerCase().endsWith(`\\${String(p.img)}`)),
            ], 'Ustawienia → Personalizacja → Tło → «Personalizuj tło: Obraz» → «Przeglądaj zdjęcia» → E:\\PLIKI → «Wybierz obraz». Или в Eksploratorze: ПКМ (долгое нажатие) на файле → «Ustaw jako tło pulpitu».', 'Ustawienia → Personalizacja → Tło → „Personalizuj tło: Obraz” → „Przeglądaj zdjęcia” → E:\\PLIKI → „Wybierz obraz”. Albo w Eksploratorze: PPM na pliku → „Ustaw jako tło pulpitu”.'),
            task('power', 'pc', 'Wyłączanie ekranu', [`ustaw wyłączanie ekranu po ${p.min} minutach bezczynności`], [
              ck('screen', `Экран выключается через ${powerLabel(Number(p.min))} (от сети)`, `ekran: ${p.min} min`, (c) => pf(c)?.screenAc === p.min),
            ], `Ustawienia → System → Zasilanie → «Ekran i uśpienie» → «Po podłączeniu do zasilania wyłącz mój ekran po: ${powerLabel(Number(p.min))}». Или команда: powercfg /change monitor-timeout-ac ${p.min}.`, `Ustawienia → System → Zasilanie → „Ekran i uśpienie” → „Po podłączeniu do zasilania wyłącz mój ekran po: ${powerLabel(Number(p.min))}”. Albo: powercfg /change monitor-timeout-ac ${p.min}.`),
            task('taskbar', 'pc', 'Pasek zadań', ['włącz automatyczne ukrywanie paska zadań'], [
              ck('hide', 'Включено «Automatycznie ukrywaj pasek zadań»', 'ukrywanie paska zadań', (c) => !!pf(c)?.tbAutoHide),
            ], 'Ustawienia → Personalizacja → Pasek zadań → раскрыть «Zachowania paska zadań» → флажок «Automatycznie ukrywaj pasek zadań». Панель уедет вниз; чтобы её вернуть — подведи указатель (на телефоне — коснись) к нижнему краю экрана.', 'Ustawienia → Personalizacja → Pasek zadań → rozwiń „Zachowania paska zadań” → zaznacz „Automatycznie ukrywaj pasek zadań”. Pasek wróci, gdy wskaźnik dotknie dolnej krawędzi ekranu.'),
          ],
        }
      if (p.v === 1)
        return {
          devices: { pc: W11 },
          intro_pl: intro,
          tasks: [
            task('bg', 'pc', 'Tło i kolory', [`ustaw tło pulpitu: jednolity kolor ${p.cname}`, 'włącz tryb ciemny systemu Windows i aplikacji'], [
              ck('solid', `Tło = Jednolity kolor, ${p.cname}`, `jednolity kolor ${p.cname}`, (c) => pf(c)?.bg.kind === 'solid' && colorName(pf(c)?.bg.color ?? '') === p.cname),
              ck('dark', 'Режим «Ciemny» (Windows и приложения)', 'tryb ciemny', (c) => pf(c)?.winMode === 'dark' && pf(c)?.appMode === 'dark'),
            ], 'Ustawienia → Personalizacja → Tło → «Personalizuj tło: Jednolity kolor» → выбрать цвет в сетке (подсказка с названием — при наведении). Kolory → «Wybierz tryb: Ciemny».', 'Ustawienia → Personalizacja → Tło → „Personalizuj tło: Jednolity kolor” → wybierz kolor. Kolory → „Wybierz tryb: Ciemny”.'),
            task('mouse', 'pc', 'Mysz', [`ustaw szybkość wskaźnika myszy na ${p.speed} (skala 1–20)`, 'włącz wyświetlanie śladów wskaźnika myszy'], [
              ck('speed', `Скорость указателя ${p.speed}`, `szybkość ${p.speed}`, (c) => pf(c)?.mouseSpeed === p.speed),
              ck('trails', '«Pokaż ślady wskaźnika myszy»', 'ślady wskaźnika', (c) => !!pf(c)?.mouseTrails),
            ], `Ustawienia → Bluetooth i urządzenia → Mysz → «Szybkość wskaźnika myszy» = ${p.speed}. Следы — только в Panelu sterowania: «Dodatkowe ustawienia myszy» (main.cpl) → Opcje wskaźnika → «Pokaż ślady wskaźnika myszy» → OK. В main.cpl ползунок имеет 11 позиций: позиция k = скорость 2k.`, `Ustawienia → Bluetooth i urządzenia → Mysz → „Szybkość wskaźnika myszy” = ${p.speed}. Ślady: „Dodatkowe ustawienia myszy” (main.cpl) → Opcje wskaźnika → „Pokaż ślady wskaźnika myszy” → OK.`),
            task('taskbar', 'pc', 'Pasek zadań', ['ustaw wyrównanie paska zadań do lewej'], [
              ck('left', 'Wyrównanie paska zadań: Do lewej', 'pasek do lewej', (c) => pf(c)?.tbAlign === 'left'),
            ], 'Ustawienia → Personalizacja → Pasek zadań → Zachowania paska zadań → «Wyrównanie paska zadań: Do lewej».', 'Ustawienia → Personalizacja → Pasek zadań → Zachowania paska zadań → „Wyrównanie paska zadań: Do lewej”.'),
          ],
        }
      return {
        devices: { pc: W11 },
        intro_pl: intro,
        tasks: [
          task('cursor', 'pc', 'Kursor tekstowy', [`w systemie włącz wskaźnik kursora tekstu i zmień jego kolor na ${p.tc}`, `ustaw grubość kursora tekstowego na ${p.thick}`], [
            ck('ind', 'Включён «Wskaźnik kursora tekstowego»', 'wskaźnik kursora', (c) => !!pf(c)?.tcIndicator),
            ck('color', `Цвет индикатора — ${p.tc}`, `kolor ${p.tc}`, (c) => !!pf(c)?.tcIndicator && colorName(pf(c)?.tcColor ?? '') === p.tc),
            ck('thick', `Толщина курсора ${p.thick}`, `grubość ${p.thick}`, (c) => pf(c)?.tcThickness === p.thick),
          ], 'Ustawienia → Ułatwienia dostępu → Kursor tekstowy → «Wskaźnik kursora tekstowego: Włączone» → «Zalecane kolory» (наведи на квадрат — увидишь название цвета) → ползунок «Grubość kursora tekstowego».', 'Ustawienia → Ułatwienia dostępu → Kursor tekstowy → „Wskaźnik kursora tekstowego: Włączone” → „Zalecane kolory” → suwak „Grubość kursora tekstowego”.'),
          task('mouse', 'pc', 'Przyciski myszy', ['zamień przyciski myszy: przyciskiem podstawowym ma być prawy przycisk'], [
            ck('primary', 'Podstawowy przycisk myszy: Prawy', 'prawy przycisk', (c) => pf(c)?.mousePrimary === 'right'),
          ], 'Ustawienia → Bluetooth i urządzenia → Mysz → «Podstawowy przycisk myszy: Prawy». Или main.cpl → Przyciski → «Przełącz przycisk podstawowy i pomocniczy».', 'Ustawienia → Bluetooth i urządzenia → Mysz → „Podstawowy przycisk myszy: Prawy”. Albo main.cpl → Przyciski → „Przełącz przycisk podstawowy i pomocniczy”.'),
          task('power', 'pc', 'Uśpienie', [`ustaw przejście komputera w stan uśpienia po ${powerLabel(Number(p.sleep))} bezczynności (zasilanie sieciowe)`], [
            ck('sleep', `Сон через ${powerLabel(Number(p.sleep))}`, `uśpienie: ${p.sleep} min`, (c) => pf(c)?.sleepAc === p.sleep),
          ], `Ustawienia → System → Zasilanie → Ekran i uśpienie → «Po podłączeniu do zasilania przełącz moje urządzenie w stan uśpienia po». Или: powercfg /change standby-timeout-ac ${p.sleep}.`, `Ustawienia → System → Zasilanie → Ekran i uśpienie → „Po podłączeniu do zasilania przełącz moje urządzenie w stan uśpienia po”. Albo: powercfg /change standby-timeout-ac ${p.sleep}.`),
        ],
      }
    },
  },
  {
    id: 'win-system',
    topic: 'windows',
    title_ru: 'Windows 11: nazwa i opis komputera, Eksplorator, szyfrowanie EFS',
    title_pl: 'Windows 11: nazwa i opis komputera, Eksplorator, szyfrowanie EFS',
    goal_ru: 'Переименовать компьютер, задать описание и рабочую группу, скрыть буквы дисков и показать расширения в Opcje folderów, зашифровать файл атрибутом EFS, включить компонент Windows.',
    goal_pl: 'Zmień nazwę komputera, ustaw opis i grupę roboczą, ukryj litery dysków i pokaż rozszerzenia w Opcjach folderów, zaszyfruj plik atrybutem EFS, włącz funkcję systemu Windows.',
    minutes: 15,
    docs: [D.windowsSettings, D.cheatWindows],
    params: (r) => ({ X: X(r), v: r.int(0, 2), dir: r.pick(['PLIKI', 'DANE', 'PROJEKT']), file: r.pick(['tapeta.jpg', 'logo.png', 'raport.docx']), tz: r.pick(['GMT Standard Time', 'FLE Standard Time', 'Romance Standard Time']) }),
    build: (p) => {
      const x = XX(p.X)
      const intro = ['Konfigurację wykonaj na stacji roboczej z systemem Windows.']
      if (p.v === 0)
        return {
          devices: { pc: W11 },
          intro_pl: intro,
          tasks: [
            task('name', 'pc', 'Identyfikacja komputera', [`nazwa komputera: stacja_${x}`, `opis komputera: stacja_${x}_robocza`, 'grupa robocza: INF02'], [
              ck('host', `Имя компьютера stacja_${x}`, `nazwa stacja_${x}`, (c) => c.pc?.hostname.toLowerCase() === `stacja_${x}`),
              ck('desc', `Описание stacja_${x}_robocza`, 'opis komputera', (c) => pf(c)?.description.toLowerCase() === `stacja_${x}_robocza`),
              ck('wg', 'Рабочая группа INF02', 'grupa robocza', (c) => (c.pc?.workgroup ?? '').toUpperCase() === 'INF02'),
            ], 'sysdm.cpl → «Opis komputera:» → Zastosuj; затем «Zmień…» → имя и «Grupy roboczej: INF02» → OK (на «_» Windows предупредит — ответь «Tak») → перезагрузка. Описание можно и командой: net config server /srvcomment:"…".', 'sysdm.cpl → „Opis komputera:” → Zastosuj; potem „Zmień…” → nazwa i „Grupy roboczej: INF02” → OK (na znak „_” Windows ostrzeże — „Tak”) → ponowne uruchomienie. Opis także: net config server /srvcomment:"…".'),
            task('explorer', 'pc', 'Eksplorator plików', ['ukryj litery dysków w Eksploratorze plików'], [
              ck('letters', 'Снят флажок «Pokaż litery dysków»', 'litery dysków ukryte', (c) => pf(c)?.driveLetters === false),
            ], 'Eksplorator plików → «⋯» (Zobacz więcej) → Opcje → вкладка Widok → снять «Pokaż litery dysków» → OK. Проверка: «Ten komputer» показывает «Dysk lokalny» без «(C:)».', 'Eksplorator plików → „⋯” → Opcje → karta Widok → odznacz „Pokaż litery dysków” → OK.'),
          ],
        }
      if (p.v === 1) {
        const f = String(p.file)
        return {
          devices: { pc: W11 },
          intro_pl: [...intro, 'Nośnik opisany DOKUMENTACJA/PROGRAMY jest podłączony jako dysk E:.'],
          prepare: (s) => withMedium(s, ['tapeta.jpg', 'logo.png', 'raport.docx', 'kwiaty.jpg']),
          tasks: [
            task('name', 'pc', 'Nazwa komputera', ['zmień nazwę komputera na SERWIS'], [ck('host', 'Имя компьютера SERWIS', 'nazwa SERWIS', (c) => c.pc?.hostname.toUpperCase() === 'SERWIS')], 'Ustawienia → System → Informacje → «Zmień nazwę tego komputera» → SERWIS → Dalej → Uruchom ponownie (или sysdm.cpl → Zmień…).', 'Ustawienia → System → Informacje → „Zmień nazwę tego komputera” → SERWIS → Dalej → Uruchom ponownie.'),
            task('efs', 'pc', 'Plik zaszyfrowany', [`utwórz na dysku C:\\ folder o nazwie ${p.dir}`, `skopiuj do folderu C:\\${p.dir} plik ${f} z folderu PLIKI z nośnika opisanego DOKUMENTACJA/PROGRAMY`, `zaszyfruj plik ${f} za pomocą atrybutów pliku`], [
              ck('dir', `Папка C:\\${p.dir}`, 'folder', (c) => !!c.pc && isDir(c.pc, `C:\\${p.dir}`)),
              ck('copy', `Файл C:\\${p.dir}\\${f} скопирован`, 'plik skopiowany', (c) => !!c.pc && fileKey(c.pc, `C:\\${p.dir}\\${f}`) !== undefined),
              ck('enc', `Файл ${f} зашифрован (EFS)`, 'szyfrowanie EFS', (c) => !!c.pc && fileKey(c.pc, `C:\\${p.dir}\\${f}`) !== undefined && isEncrypted(c.pc, `C:\\${p.dir}\\${f}`)),
            ], `Eksplorator → E: → PLIKI → Kopiuj → C:\\${p.dir} → Wklej. ПКМ на файле → Właściwości → Ogólne → «Zaawansowane...» → «Szyfruj zawartość, aby zabezpieczyć dane» → OK → «Szyfruj tylko plik» или «…i jego folder nadrzędny» → OK. На значке появится замок. Командой: cipher /e C:\\${p.dir}\\${f}; проверка: cipher C:\\${p.dir} (буква E перед именем).`, `Eksplorator → E: → PLIKI → Kopiuj → C:\\${p.dir} → Wklej. PPM na pliku → Właściwości → Ogólne → „Zaawansowane...” → „Szyfruj zawartość, aby zabezpieczyć dane” → OK. Poleceniem: cipher /e C:\\${p.dir}\\${f}; sprawdzenie: cipher C:\\${p.dir}.`),
            task('ext', 'pc', 'Rozszerzenia plików', ['w Eksploratorze plików włącz wyświetlanie rozszerzeń znanych typów plików'], [
              ck('ext', 'Снят флажок «Ukryj rozszerzenia znanych typów plików»', 'rozszerzenia widoczne', (c) => pf(c)?.hideExt === false),
            ], 'Eksplorator → «Wyświetl» → Pokaż → «Rozszerzenia nazw plików», или Opcje folderów → Widok → снять «Ukryj rozszerzenia znanych typów plików».', 'Eksplorator → „Wyświetl” → Pokaż → „Rozszerzenia nazw plików” albo Opcje folderów → Widok → odznacz „Ukryj rozszerzenia znanych typów plików”.'),
          ],
        }
      }
      const tzl = tzOf({ prefs: { tz: String(p.tz) } } as PcState).label
      return {
        devices: { pc: W11 },
        intro_pl: intro,
        prepare: (s) => {
          if (!s.pc) return s
          let pc: PcState = { ...s.pc, dirs: [...(s.pc.dirs ?? []), `C:\\${p.dir}`] }
          pc = writeFile(pc, `C:\\${p.dir}\\umowa.txt`, 'Umowa nr 1/2027\r\n')
          pc = writeFile(pc, `C:\\${p.dir}\\cennik.txt`, 'Cennik\r\n')
          return { ...s, pc }
        },
        tasks: [
          task('feat', 'pc', 'Funkcje systemu Windows', ['włącz funkcję systemu Windows: Podsystem Windows dla systemu Linux'], [
            ck('wsl', '«Podsystem Windows dla systemu Linux» включён', 'WSL', (c) => !!c.pc && featureOn(c.pc, 'Microsoft-Windows-Subsystem-Linux')),
          ], 'Win+R → optionalfeatures (или Panel sterowania → Programy → «Włącz lub wyłącz funkcje systemu Windows») → флажок «Podsystem Windows dla systemu Linux» → OK → перезагрузка.', 'Win+R → optionalfeatures (albo Panel sterowania → Programy → „Włącz lub wyłącz funkcje systemu Windows”) → zaznacz „Podsystem Windows dla systemu Linux” → OK.'),
          task('tz', 'pc', 'Strefa czasowa', [`ustaw strefę czasową: ${tzl}`], [
            ck('tz', `Часовой пояс ${tzl}`, 'strefa czasowa', (c) => !!c.pc && tzOf(c.pc).id === p.tz),
          ], `Ustawienia → Czas i język → Data i godzina → «Ustaw strefę czasową automatycznie: Wyłączone» → «Strefa czasowa». Или: tzutil /s "${p.tz}".`, `Ustawienia → Czas i język → Data i godzina → „Strefa czasowa”. Albo: tzutil /s "${p.tz}".`),
          task('efs', 'pc', 'Folder zaszyfrowany i ukryte pliki', [`zaszyfruj folder C:\\${p.dir} razem z jego zawartością (EFS)`, 'w Eksploratorze plików pokaż ukryte pliki, foldery i dyski'], [
            ck('dir', `Папка C:\\${p.dir} зашифрована`, 'folder zaszyfrowany', (c) => !!c.pc && isEncrypted(c.pc, `C:\\${p.dir}`)),
            ck('files', 'Файлы внутри тоже зашифрованы', 'pliki zaszyfrowane', (c) => !!c.pc && ['umowa.txt', 'cennik.txt'].every((n) => isEncrypted(c.pc!, `C:\\${p.dir}\\${n}`))),
            ck('hidden', '«Pokaż ukryte pliki, foldery i dyski»', 'ukryte elementy', (c) => !!pf(c)?.showHidden),
          ], `Właściwości folderu → Ogólne → Zaawansowane... → «Szyfruj zawartość…» → OK → «Zastosuj zmiany do tego folderu, podfolderów i plików». Или: cipher /e /s:C:\\${p.dir}. Скрытые файлы: Opcje folderów → Widok → «Pokaż ukryte pliki, foldery i dyski».`, `Właściwości folderu → Ogólne → Zaawansowane... → „Szyfruj zawartość…” → OK → „Zastosuj zmiany do tego folderu, podfolderów i plików”. Albo: cipher /e /s:C:\\${p.dir}. Ukryte: Opcje folderów → Widok → „Pokaż ukryte pliki, foldery i dyski”.`),
        ],
      }
    },
  },
]
