# Windows: Zarządzanie dyskami и diskpart (dysk, partycja, litera, etykieta)

На экзамене это задание звучит так: «zamontowano zapasowy dysk — utwórz tablicę partycji GPT, dwie partycje: pierwsza ok. 40%, druga pozostała przestrzeń, NTFS, litera P: i etykieta Dysk2_1…» (лист CKE 2026-06-10) или «utwórz partycję podstawową o pełnej pojemności dysku, NTFS, etykieta Dane, litera X:» (2023-01-03).
Проверяют **итог**: стиль разделов диска, размеры, файловую систему, букву и метку. Каким путём ты это сделал — неважно.

## Где открыть

| Способ | Что нажать |
|---|---|
| Меню Win+X | **Zarządzanie dyskami** (самый быстрый путь) |
| Win+R | `diskmgmt.msc` |
| Zarządzanie komputerem | `compmgmt.msc` → Magazyn → Zarządzanie dyskami |
| Командная строка | `diskpart` (свой приглашение `DISKPART>`) |

Окно делится на две части: **сверху** список томов (woluminy), **снизу** карта дисков: слева плашка диска, справа его разделы. Тёмно-синяя полоса — partycja podstawowa, чёрная — Nieprzydzielone (неразмеченное место).

## Верхний список: что значит каждая колонка

| Колонка | Значение |
|---|---|
| Wolumin | имя тома: метка и буква, например `Dysk2_1 (P:)`; без буквы — `(Dysk 0 partycja 1)` |
| Układ | раскладка: Prosty (простой том на одном диске) |
| Typ | тип диска: Podstawowy (базовый). Динамические диски на экзамене не нужны |
| System plików | NTFS, FAT32, exFAT или RAW (не отформатирован) |
| Stan | `Zdrowy (Partycja podstawowa)` — всё хорошо; у системного C: ещё «Rozruch, Plik stronicowania, Zrzut awaryjny» |
| Pojemność | размер тома |
| Wolne miejsce / % wolnego | свободное место |

## Плашка диска (снизу слева)

| Строка | Значение |
|---|---|
| Dysk 1 | номер диска (Dysk 0 — системный, Dysk 1 — новый запасной) |
| Podstawowy / Nieznany | Nieznany = диск ещё **не инициализирован** |
| 20,00 GB | ёмкость |
| Online / Nie zainicjowano / Offline | состояние |

## Шаг 1. Inicjowanie dysku (MBR или GPT)

При первом открытии Zarządzanie dyskami с новым диском само появляется окно **Inicjowanie dysku** (если закрыл — ПКМ по плашке «Dysk 1» → Inicjuj dysk).

| Поле | Значение |
|---|---|
| Wybierz dyski | галочка у Dysk 1 |
| MBR (Główny rekord rozruchowy) | старая таблица: до 4 основных разделов, диск до 2 ТБ |
| GPT (Tabela partycji GUID) | новая таблица: до 128 разделов, большие диски, нужна для UEFI |

Лист говорит «tablica partycji GPT» → выбирай **GPT**. Если лист стиль не называет — подойдёт любой.
Сменить стиль потом можно только на **пустом** диске: ПКМ по плашке → Konwertuj na dysk GPT / MBR.

## Шаг 2. Nowy wolumin prosty… (мастер)

ПКМ по чёрной области **Nieprzydzielone** → **Nowy wolumin prosty…** → откроется Kreator nowych woluminów prostych.

| Страница мастера | Поле | Что вписать |
|---|---|---|
| Określanie rozmiaru woluminu | Rozmiar woluminu prostego w MB | размер в **мегабайтах**. 40 % от 20480 MB = 8192 MB. Для «pełna pojemność» оставь максимум |
| Przypisywanie litery dysku lub ścieżki | Przypisz następującą literę dysku | буква из листа: P, R, X |
| Formatowanie partycji | System plików | NTFS (FAT32 недоступен для томов больше 32 ГБ) |
| | Rozmiar jednostki alokacji | размер кластера; оставь «Domyślne» |
| | Etykieta woluminu | метка из листа: Dysk2_1, Dane (по умолчанию стоит «Nowy wolumin» — замени!) |
| | Wykonaj szybkie formatowanie | быстрое форматирование, оставь включённым |
| Kończenie pracy… | сводка | проверь и нажми **Zakończ** |

Второй раздел «pozostała przestrzeń»: снова ПКМ по оставшейся области Nieprzydzielone → Nowy wolumin prosty… → размер оставь максимальным.

Как посчитать «около 40 %»: ёмкость диска в МБ × 0,4. Для 30 ГБ (30720 MB) это 12288 MB, для 40 ГБ (40960 MB) — 16384 MB. Допуск у экзаменатора — «ok.», то есть примерно.

## Другие действия (ПКМ по тому)

| Пункт меню | Что делает |
|---|---|
| Zmień literę dysku i ścieżki… | Dodaj… / Zmień… / Usuń — поменять или убрать букву |
| Formatuj… | заново отформатировать: метка, система файлов, кластер. **Стирает данные** |
| Rozszerz wolumin… | увеличить том за счёт неразмеченного места **сразу за ним** |
| Zmniejsz wolumin… | уменьшить том; освободившееся место станет Nieprzydzielone |
| Usuń wolumin… | удалить раздел (C: удалить нельзя) |
| Oznacz partycję jako aktywną | только для MBR: раздел, с которого BIOS грузит систему |

Новый том сразу виден в Eksplorator plików → Ten komputer как «Dysk2_1 (P:)».

## То же самое в diskpart

<!-- e2:cmd:client -->
```cmd
diskpart
list disk
select disk 1
convert gpt
create partition primary size=8192
format fs=ntfs label=Dysk2_1 quick
assign letter=P
create partition primary
format fs=ntfs label=Dysk2_2 quick
assign letter=R
list volume
exit
```

| Команда | Значение |
|---|---|
| `list disk` | список дисков; `*` в колонке GPT = диск GPT |
| `select disk 1` | выбрать диск (дальше команды работают с ним) |
| `clean` | стереть таблицу разделов — диск снова «Nie zainicjowano» |
| `convert gpt` / `convert mbr` | задать стиль разделов (только пустой диск) |
| `create partition primary size=8192` | основной раздел 8192 МБ; без `size=` — всё свободное место |
| `format fs=ntfs label=Dane quick` | быстрое форматирование NTFS с меткой |
| `assign letter=X` | назначить букву |
| `list volume` / `list partition` | проверить результат |
| `active` | пометить раздел активным (MBR) |
| `exit` | выйти из diskpart |

Если `create partition` написать на неинициализированном диске, diskpart сам сделает его **MBR**. Для GPT сначала `convert gpt`.

PowerShell для проверки: `Get-Disk` (колонка Partition Style), `Get-Volume`, `Get-Partition -DiskNumber 1`.

<details>
<summary>Частые ошибки</summary>

- Оставил метку «Nowy wolumin» — критерий «etykieta Dysk2_1» не засчитан.
- Ввёл размер в ГБ вместо МБ (8 вместо 8192) — получится раздел 8 МБ.
- Создал первый раздел на весь диск — второму не осталось места. Zmniejsz wolumin или Usuń wolumin и заново.
- Выбрал MBR, а лист требует GPT: удали тома и Konwertuj na dysk GPT.
- Буква уже занята (например, сетевым диском) — её нет в списке мастера.

</details>
