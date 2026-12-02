# Аппаратное обеспечение ПК (Sprzęt komputerowy)

## Процессор (procesor, CPU)

### Простыми словами

CPU выполняет rozkazy программы; ядра = потоки.

### Из чего состоит процессор

| Блок | Польский термин | Что делает |
|---|---|---|
| **ALU** | jednostka arytmetyczno-logiczna | арифметика, логика (AND, OR, сравнение) |
| **FPU** | jednostka zmiennoprzecinkowa | дробные числа (liczby zmiennoprzecinkowe) |
| IU / CU | **Układ sterowania (CU)** (Instruction Unit) | **pobiera rozkazy z pamięci**, декодирует — не ALU! |
| **Регистры (rejestry)** | rejestry | самые быстрые ячейки; из триггеров (**przerzutniki typu D**, 1 бит) |
| **Флаговый регистр (rejestr flagowy)** | rejestr flagowy (stanu) | флаги: знак, перенос, ноль, **parzystość** |
| **Кэш (pamięć podręczna)** | **L1/L2/L3** | буфер CPU ↔ RAM; L1 — самый короткий время доступа |

### Архитектура и технологии

- **CISC** — много сложных команд (duża liczba rozkazów, x86); **RISC** — мало простых (ARM, телефоны).
- **Hyper-Threading** (Intel) — физическое ядро = два потока одновременно (2 логических); ядер не добавляет.
- **Turbo Boost** (Intel) / Turbo Core / Precision Boost (AMD) — авто-частота по t°/питанию. `x2/4` = 2 ядра / 4 потока. **TDP** (W) — тепло.
- Квота времени CPU процессам — **system operacyjny**.

### Как читать маркировку Intel

`i7 - 4 790 K` = серия − поколение − номер − суффикс.
`i7-4790K`: первая цифра после дефиса **4 = поколение (generacja)**;
**K = odblokowany mnożnik (unlocked)** → разгон (overclocking);
X/XE — экстремальные; U/H — мобильные; T — энергоэффективные.

Mnożnik = коэффициент базовой частоты; разблокирован — в **BIOS** (разгон).

### Сокеты (gniazda procesora)

CPU подходит только к своему сокету; тот же сокет ≠ гарантия — нужны чипсет и BIOS платы.

| Производитель | Сокет | Пример CPU |
|---|---|---|
| Intel (**LGA** — контакты в гнезде) | LGA 775 | Core 2 Duo, Pentium 4 |
| | LGA 1155 / 1156 | Core i 2–3 gen / 1 gen |
| | **LGA 1150** | Core i 4–5 gen (i3-4350, **i7-4790**), чипсеты **H81/B85/Z97** |
| | LGA 1151 / 1200 / 1700 | Core 6–9 / 10–11 / 12–14 gen |
| | LGA 2011-v3 (X99), **LGA 2066** (X299) | HEDT, i5-7640X — s-2066 |
| | G2 (rPGA988B) — ноутбуки | **Intel Core i7** mobile |
| AMD (PGA — ножки на CPU) | AM2 → **AM2+** (обратно совместим) | Athlon 64 X2 |
| | **AM3+** | FX-6300, FX-8300 |
| | AM4/AM5 (Ryzen; A320/B450; AM5 — LGA, DDR5) | Ryzen |

На фото: LGA (Land Grid Array) — площадки на CPU, пружинящие контакты — в гнезде; PGA (Pin Grid Array) — ножки торчат из процессора, в гнезде дырки (AM5 — LGA). Число LGA = контакты.

- Перед заменой CPU → спецификация płyty głównej (сокет, чипсет, BIOS).
- Монтаж LGA: рычаг → рамка → CPU по ключу (треугольник) → **pasta termoprzewodząca** → кулер → вентилятор в CPU_FAN.

### Пример: подобрать процессор к плате

B85 → LGA 1150 = Core i 4–5 gen. Ответ: i7-4790.

### Ловушки на экзамене

- «Kto przydziela czas procesora procesom?» — system operacyjny.
- K = odblokowany mnożnik. Первая цифра номера — поколение, не ядра.
- Hyper-Threading — 2 потока, не 2 ядра.
- L1 — самая быстрая кэш-память.
- AM2+ совместим с AM2; сокеты Intel разных номеров — нет.

### Проверь себя

Какой блок CPU забирает и декодирует команды из памяти?
<details><summary>Ответ</summary>Układ sterowania (IU / CU, Instruction Unit). ALU только считает.</details>
Что означает `i5-4690K`?
<details><summary>Ответ</summary>Core i5, 4 gen (generacja), K — odblokowany mnożnik (разгон, overclocking).</details>
Плата с сокетом AM3+. Подойдёт ли FX-6300?
<details><summary>Ответ</summary>Да, FX-6300 и FX-8300 — процессоры под AM3+.</details>

## Чипсет и материнская плата (chipset, płyta główna)

### Простыми словами

Чипсет — «диспетчер» обмена CPU ↔ плата; форм-фактор — размер.

### Чипсет

- **Chipset** — обмен данными CPU ↔ элементы платы. Классика — два чипа:
- **mostek północny (northbridge, MCH)** — CPU ↔ RAM ↔ **AGP/PCIe x16**; **mostek południowy (southbridge, ICH)** — **SATA**, USB, **PCI**, звук, LAN.
- Сейчас — один PCH; контроллер памяти — в CPU. Перегрев чипсета → зависания, рестарты.

### Форм-факторы плат

| Форм-фактор | Размер |
|---|---|
| **ATX** | 305×244 мм |
| **microATX** | 244×244 мм |
| **mini-ITX** | 170×170 мм |

Корпус **SFF** (Small Form Factor) → только mini-ITX (сторона 244 мм).

### Разъёмы и карты на плате

- **S/PDIF** — цифровой аудиовыход (cyfrowe złącze audio), часто оптика (Toslink).
- **PXE** (Preboot Execution Environment) — загрузка по сети (бездисковые станции, WDS).
- Звуковая карта: **DAC** (przetwornik cyfrowo-analogowy) — цифра → звук (воспроизведение); ADC — микрофон → цифра (запись); DSP — эффекты.
- Видеокарта: GPU; VRAM (GDDR3/5/6, HBM); **RAMDAC** — цифра → аналог VGA; OpenGL/DirectX — API; **SLI** (NVIDIA), **CrossFire(X)** (AMD) — двух+ видеокарт.

### Пример: выбрать плату под корпус

SFF ~18×18 см: ATX/microATX не влезают → mini-ITX (170×170).

### Ловушки на экзамене

- «CPU ↔ RAM ↔ видеокарта» — **mostek północny**; USB, SATA, звук — южный.
- DAC — воспроизведение, ADC — запись; GPU в звуковой карте — нет.
- SLI — NVIDIA, CrossFire — AMD.
- PXE — загрузка по сети, не с флешки.

### Проверь себя

Какой элемент звуковой карты даёт звук MP3?
<details><summary>Ответ</summary>DAC — przetwornik cyfrowo-analogowy.</details>
Какой форм-фактор платы нужен для корпуса SFF?
<details><summary>Ответ</summary>mini-ITX, 170×170 мм.</details>
Что делает RAMDAC?
<details><summary>Ответ</summary>Цифровой сигнал GPU → аналоговый для VGA-монитора.</details>

## Оперативная память (pamięć operacyjna, RAM)

### Простыми словами

RAM — рабочее пространство запущенного; без питания — пропадает.

### Поколения памяти

| Тип | Напряжение | Контакты **DIMM** / **SO-DIMM** | Примечание |
|---|---|---|---|
| SDR SDRAM | 3,3 V | 168 / 144 | один фронт такта |
| DDR | 2,5 V | 184 / 200 | **оба фронта такта (wznoszące i opadające zbocze)** |
| DDR2 | 1,8 V | 240 / 200 | |
| DDR3 | **1,5 V** | 240 / 204 | |
| **DDR3L** | **1,35 V** | 240 / 204 | низковольтная (JEDEC) |
| **DDR4** | **1,2 V** | 288 / 260 | |
| DDR5 | 1,1 V | 288 / 262 | |

- DDR = Double Data Rate: на обоих фронтах такта (wznoszące i opadające zbocze); SDR — один.
- Напряжения: 2,5 → 1,8 → 1,5 → 1,35 (L) → 1,2 → 1,1 V; L = Low voltage.
- DIMM — ПК, SO-DIMM — ноутбук.
- Ключ (вырез) между контактами. Модули разных поколений несовместимы.

### Типы модулей и правила установки

- Ноутбук: SO-DIMM. DDR3-1066 1,5 V → можно **DDR3-1333 SO-DIMM 1,5 V** (наоборот — нет).
- **ECC** — коррекция ошибок (серверы). **Registered / Load Reduced (LRDIMM)** — с буфером. X99 + ECC → **DDR4-2133 ECC LRDIMM**.
- **Dual/Quad channel** — модули банка одинаковыми (pojemność, częstotliwość, timingi); полоса ×**2.**
- Перед апгрейдом: тип, max ёмкость, слоты.

### Расчёт пропускной способности (przepustowość)

Шина = 64 бит = **8 байт**: `przepustowość [MB/s] = częstotliwość [MT/s] × 8 B`

- **DDR3-1600**: 1600 × 8 = **12 800 MB/s** → **PC3-12800**; **PC3-16000** → 16 000 MB/s ≈ **16 GB/s** (DDR3-2000); DDR4-2133: 2133 × 8 ≈ 17 064 → PC4-17000.
- Dual channel: × 2. DDR3-1600 — частота (MT/s), PC3-12800 — MB/s; PC3 = DDR3, PC4 = DDR4.

### Тайминги (timingi)

`CL-tRCD-tRP-tRAS` (напр. 15-15-15-35). **CL (CAS Latency)** — **czas dostępu**, такты до данных. t [нс] = **CL** / частота_реальная → DDR4-2133 CL15: 15 / 1066,5 MHz ≈ 14 нс (реальная = 2133 / 2 = 1066,5 MHz).

### Иерархия памяти и ROM

- Скорость: rejestry > **cache** > RAM > **SSD** > **HDD**.
- ROM (производитель) → PROM (1 запись) → **EPROM (стирание ультрафиолетом, UV)** → **EEPROM** (электрически) → Flash (BIOS).
- 32-битная ОС адресует 2³² B = **4 GiB** → апгрейд до 8 GB не даст прироста.
- Минимум Windows 7: 32-bit — **1 GB RAM**, 64-bit — 2 GB.

### Пример: прочитать наклейку модуля

`8GB DDR4-2400 CL17 1.2V`: 8 GB; 288 контактов, 1,2 V; 2400 MT/s × 8 B = 19 200 MB/s → PC4-19200; 1200 MHz, CL = 17 / 1200 MHz ≈ 14 нс; dual = 2 × 19 200 = 38 400 MB/s.

### Ловушки на экзамене

- PC3-16000 = 16 000 MB/s (≈16 GB/s), не 16000 MHz (16 000 MHz).
- **DDR4 = 1,2 V, DDR3L = 1,35 V, DDR3 = 1,5 V**.
- «Dane na obu zboczach sygnału zegarowego» — DDR.
- CL = czas dostępu, не частота/ёмкость.
- Ультрафиолет — EPROM; электрически — EEPROM.
- Windows 32-bit + 8 GB → видно 4 GB.
- Серверная плата с ECC → модуль ECC.

### Проверь себя

Пропускная способность DDR3-1333?
<details><summary>Ответ</summary>1333 × 8 B ≈ 10 664 MB/s, то есть около PC3-10600.</details>
Напряжение DDR3L?
<details><summary>Ответ</summary>1,35 V (низковольтная DDR3; обычная DDR3 — 1,5 V).</details>
Какую память стирают ультрафиолетом?
<details><summary>Ответ</summary>EPROM.</details>

## Шины расширения (magistrale)

### Простыми словами

Параллельная — биты рядом (помехи); Последовательная — по одному, быстрее: PCIe, SATA, USB.

### Типы шин

| Шина | Тип | Параметры |
|---|---|---|
| ISA | параллельная | 16 бит |
| **PCI 2.2** | параллельная | **32 бита**, 33 MHz, 133 MB/s |
| AGP | параллельная | только видеокарта (устарела) |
| **PCI Express (PCIe)** | **последовательная full duplex**, lanes x1/x4/x8/x16 | |

- PCI: 4 Б × 33 млн = 133 MB/s, общая для карт.
- PCIe: lane = 2 пары проводов → **full duplex**; x16 = 16 линий.
- На фото: x1 короткий, x16 длинный с защёлкой; PCI — белый; AGP — коричневый.

### Скорость PCIe

Скорость **на 1 линию в одну сторону** (× число линий):

| Версия | 1 линия |
|---|---|
| **1.**0 | 250 MB/s |
| 2.0 | 500 MB/s |
| **3.**0 | ≈ 1 GB/s |
| 4.0 | ≈ 2 GB/s |
| 5.0 | ≈ 4 GB/s |

1.0 x16 = 16 × 250 MB/s = 4 GB/s = 2.0 x8 (8 × 500) = 3.0 x4 (4 × 1000).

### Применение и питание

- Видеокарта → PCIe x16; ТВ-тюнер/карта захвата → PCIe/PCI.
- Слот PCIe до 75 W; **6-pin PCI-E = +12 V на 3 линиях** (75 W); 8-pin = 150 W.
- Старый ноутбук: **PCMCIA (PC Card)**, ExpressCard.

### Пример: сколько энергии доступно видеокарте

Слот x16 + 6-pin + 8-pin = 75 + 75 + 150 = **300 W**.

### Ловушки на экзамене

- **PCI — параллельная 32 bit**, а не последовательная.
- **PCIe — последовательная и full duplex**, а не half duplex.
- **4 GB/s в каждую сторону** — **PCIe 1.0 x16** (или 2.0 x8, 3.0 x4).
- Скорость таблицы — на одну линию и в одну сторону.
- AGP — только видеокарта.

### Проверь себя

Какова скорость PCIe 2.0 x4 в одну сторону?
<details><summary>Ответ</summary>4 × 500 MB/s = 2 GB/s.</details>
Сколько бит передаёт шина PCI 2.2 одновременно?
<details><summary>Ответ</summary>32 бита — это параллельная шина.</details>
Сколько линий +12 V в разъёме 6-pin PCI-E?
<details><summary>Ответ</summary>Три, разъём даёт до 75 W.</details>

## Диски и интерфейсы (pamięci masowe)

### Простыми словами

Диск хранит данные без питания; интерфейс — скорость обмена.

### Интерфейсы дисков

| Интерфейс | Скорость | Примечания |
|---|---|---|
| **IDE (PATA)** / **UDMA** | до 133 MB/s | параллельный; питание **Molex** (4-pin, +5/+12 V); **master**/**slave**, шлейф 40/80 жил |
| SATA I / II / III | 1,5 / 3 / **6 Gb/s** (150/300/600 MB/s) | последовательный; SATA 15-pin (3,3/5/12 V) |
| **eSATA** | как SATA | внешний, без питания (eSATAp — с питанием) |
| SATA Express | до **16 Gb/s** | PCIe 2 линии |
| **M.2** | SATA или PCIe/**NVMe** | форма разъёма; NVMe по PCIe — самый быстрый |
| **mSATA** | SATA | малый SSD — **второй диск при одной zatoce HDD** (**zatoka**) |
| **SAS** | 6/12 Gb/s | серверы; контроллер SAS принимает SATA, наоборот — нет |
| **SCSI** | параллельная | шина с **terminatorem** на конце |

Пересчёт: Gb/s ÷ ~10 = MB/s (6 Gb/s ≈ 600 MB/s, служебные биты).

### Режимы и функции

- **AHCI** — режим SATA с NCQ и hot-plug; AHCI → IDE после установки Windows → **BSOD/постоянный рестарт**. **Hot plugging / hot swap** — при включённом питании (rack).
- Самый быстрый SSD — **PCI Express (NVMe)**.

### HDD vs SSD

- HDD — механика: talerze, głowice, RPM (5400/7200/10k/15k), cache, czas dostępu. **MTBF не влияет на wydajność**. Стук → копия и заменить диск.
- **S.M.A.R.T.** — самодиагностика HDD/SSD. Низкоуровневое форматирование — производитель.
- SSD — NAND (SLC/MLC/TLC/QLC — бит/ячейку), TRIM, не дефрагментировать.
- **Fragmentacja** — файлы на несмежных кластерах (запись/удаление, FAT32) → прыжки головки. **Defragmentacja** → ускорение.

### Кластеры (jednostka alokacji)

Файл занимает целые кластеры: `klastry = ⌈rozmiar / klaster⌉`.

- 2570 B при 1024 B → ⌈2,51⌉ = 3 кластера = 3072 B.
- Для 100 000 файлов по 2570 B: 2048 → 2×2048 = 4096 B/файл; **3072 → 3072 B/файл (минимум)**; 4096→4096; 8192→8192.

### Оптические носители (prędkość 1x)

| | 1x | Ёмкость |
|---|---|---|
| CD | 150 kB/s | 700 MB |
| DVD | 1350 kB/s | 4,7 GB (DL 8,5) |
| **Blu-ray** | **4,5 MB/s** | 25 GB (DL 50) |

DL (Dual Layer) — два слоя. CD 52x = 52 × 150 kB/s = 7800 kB/s.

### Разделы (partycje)

- **MBR**: макс. **4 partycje podstawowe** (или 3 + 1 rozszerzona с логическими); макс. **2 TB**.
- **GPT** (GUID): до 128 разделов, **разделы > 2 TB** (диск 3 TB / 8 TB = 2×4 TB → GPT), **UEFI**.
- Конвертация: **diskpart** `convert gpt`/`convert mbr` после `clean` (всё стирается).

```
diskpart
list disk
select disk 1
clean
convert gpt
```

### Пример: выбрать интерфейс и таблицу разделов

Один отсек 2,5" + второй диск 4 TB:
1. Второй диск → **M.2 (NVMe)** или mSATA (быстрее).
2. 4 TB > 2 TB → GPT.

### Ловушки на экзамене

- **IDE/PATA — параллельный**, Molex; SATA — последовательный.
- **eSATA не даёт питания** (только eSATAp).
- SATA III = 6 Gb/s ≈ 600 MB/s.
- **MTBF** — надёжность, не скорость.
- SSD не дефрагментируют.
- MBR: **4 первичных**, расширенный один; >2 TB → GPT.
- Low-level format — производитель.

### Проверь себя

Место файла 5000 B при кластере 4096 B?
<details><summary>Ответ</summary>⌈5000 / 4096⌉ = 2 кластера = 8192 B.</details>
Можно ли в MBR 2 первичных + 2 расширенных раздела?
<details><summary>Ответ</summary>Нет: расширенный один; макс. 4 первичных или 3 + 1 расширенный.</details>
После смены SATA AHCI → IDE Windows падает с BSOD. Почему?
<details><summary>Ответ</summary>Windows ставилась с драйвером AHCI; в IDE диска нет. Вернуть AHCI.</details>

## RAID (macierze dyskowe)

### Простыми словами

RAID — диски как один: скорость (0), копия (1), чётность (5, 6).

### Уровни RAID

| Уровень | Мин. дисков | Ёмкость | Переживёт отказ |
|---|---|---|---|
| **RAID 0** | 2 | n × C | нет |
| **RAID 1** | 2 | C (n/2 при 2) | 1 диск |
| **RAID 5** | 3 | (n − 1) × C | 1 диск |
| **RAID 6** | 4 | (n − 2) × C | 2 диска |
| **RAID 10** (1+0) | 4 | n/2 × C | 1 в каждой паре |

- RAID 0 — striping (paskowanie): файл полосами на все диски; скорость, без защиты.
- RAID 1 — **mirroring, replikacja**. RAID 5 — striping + rozproszona parzystość (1 отказ). RAID 6 — 2 чётности (2 отказа). RAID 10 — зеркала + striping.

### Расчёты

C — ёмкость наименьшего диска (лишнее не используется; RAID 1 из **1 TB** + 2 TB = 1 TB).

- RAID 5, 4×2 TB: (4−1)×2 = **6 TB**; RAID 1, 2×1 TB: 1 TB; RAID 0, 3×500 GB: **1,5 TB**; RAID 6, 5×4 TB: (5−2)×4 = **12 TB**.

### Выбор уровня

- 3 диска + максимальная безопасность → RAID 5 (отказ 1 HDD без потери данных).
- RAID ≠ kopia zapasowa: не защищает от удаления, шифровальщика, пожара.

### Ловушки на экзамене

- **RAID 0 не даёт отказоустойчивости**.
- RAID 1 = mirroring = **replikacja**; striping — RAID 0.
- RAID 5 — **минимум 3** диска.
- Ёмкость — по наименьшему диску.
- «RAID — значит бэкап не нужен» — неверно.

### Проверь себя

Полезное место RAID 5 из 3 дисков по 4 TB?
<details><summary>Ответ</summary>(3 − 1) × 4 = 8 TB.</details>
Какой RAID для 2 дисков, если важна надёжность?
<details><summary>Ответ</summary>RAID 1 (mirroring) — данные на обоих дисках.</details>
RAID 0 из 2 дисков, один сломался — что с данными?
<details><summary>Ответ</summary>Все данные потеряны: файлы разрезаны между дисками.</details>

## BIOS / UEFI / POST

### Простыми словами

BIOS — программа платы: проверяет железо (POST) и вызывает загрузчик.

### BIOS, CMOS и UEFI

- BIOS — во Flash/EEPROM; настройки (дата, порядок загрузки) — в CMOS, батарейка CR2032.
- UEFI — преемник: GPT, Secure Boot, GUI, мышь.
- POST (Power-On Self Test): CPU, память, видеокарта, клавиатура.
- `CMOS checksum error – press F1 to continue, DEL to setup` → **DEL = вход в BIOS (Setup)**; причина — севшая батарейка → заменить батарейку.

### Питание и ресурсы

- **ACPI** (Advanced Configuration and Power Interface — **zaawansowany interfejs zarządzania konfiguracją i energią**): S0 работа; S3 sleep (Suspend to RAM, **stan wstrzymania**); S4 **hibernacja** (`hiberfil.sys`) — RAM → диск; S5 off.
- **Plug and Play** — авто-обнаружение устройства и ресурсов (IRQ, DMA, I/O).

### Загрузчики

Programy rozruchowe: **GRUB, LILO** (**Linux**), **NTLDR** (XP), BOOTMGR (Vista+). Bootstrap loader находит MBR, грузит ОС с активного раздела.

Цепочка: Zasilanie → POST → BIOS/UEFI → MBR/GPT → загрузчик → ядро.

### Сигналы и сообщения POST

Без изображения — sygnały dźwiękowe, сообщения:

| Сигнал / сообщение | Значение |
|---|---|
| AWARD: **1 długi, 2 krótkie** | ошибка видеокарты |
| AWARD: długi ciągły | ошибка RAM |
| AMI: 1 krótki | ошибка odświeżania DRAM |
| AMI: 8 krótkich | ошибка памяти видеокарты |
| `Primary/Secondary master/slave hard disk fail` | **dysk twardy** |
| `KB/Interface error` (AMI) | **kontroler klawiatury** |
| `Display switch is set incorrectly` | неверный режим отображения |
| `Non-system disk or disk error` | дискета/носитель без системы (порядок загрузки) |
| `NIC ERROR` | **karta sieciowa** (NIC — Network Interface Card) |

- **Karta diagnostyczna POST** (PCI/PCIe) — коды POST на дисплее, когда нет изображения.

### Пример: диагностика по сообщению

`CMOS checksum error` + часы на 2010 → батарейка. Заменить CR2032 → **DEL** → дата и порядок загрузки.

### Ловушки на экзамене

- AWARD **1 длинный + 2 коротких = видеокарта**, не RAM.
- `CMOS checksum error` — батарейка; DEL — Setup, F1 — продолжить.
- Hibernacja (S4) — RAM → диск (`hiberfil.sys`); sleep (S3) — в RAM.
- ACPI — управление энергией/конфигурацией.
- GRUB/LILO — Linux; NTLDR — Windows XP.

### Проверь себя

Что значит сообщение `KB/Interface error`?
<details><summary>Ответ</summary>Ошибка kontroler klawiatury.</details>
В каком состоянии ACPI RAM пишется на диск?
<details><summary>Ответ</summary>S4 — hibernacja, файл hiberfil.sys.</details>
Что значит `Non-system disk or disk error`?
<details><summary>Ответ</summary>Носитель без системы; убрать его или исправить порядок загрузки.</details>

## Блок питания (zasilacz)

### Простыми словами

БП: 230 V~ → 12/5/3,3 V=. Неисправный → ребуты.

### Разъёмы

| Разъём | Назначение |
|---|---|
| ATX 20+4 pin | материнская плата |
| **4/8-pin ATX12V (EPS)** | питание процессора |
| **PCI-E 6/8-pin** | видеокарта (+12 V) |
| SATA 15-pin | SATA-диски, приводы |
| Molex 4-pin | **IDE-диски**, старые приводы, вентиляторы |
| **Berg** | дисковод FDD |

На фото: **ATX 24-pin** — на плату; EPS — квадратный у сокета; SATA — Г-образный; Molex — 4 круглых; Berg — малый.

### Напряжения и цвета проводов

- +3,3 V (оранж.), +5 V (красн.), +12 V (жёлт.), −12 V (синий), **+5 VSB** (фиолет.), **PS_ON** (зелёный), **PWR_OK** (серый), GND (чёрн.).
- +5 VSB — дежурное: есть при выключенном ПК (кнопка, Wake-on-LAN).
- PS_ON — зелёный: замыкание на землю включает БП без платы.
- PWR_OK — серый: «питание в норме», сигнал плате.

### Защиты и эффективность

- Защиты: OVP (Over Voltage), UVP (Under Voltage), OCP (Current), OPP (Power), SCP (Short Circuit), **OTP — перегрев (Over Temperature Protection)**.
- 80 PLUS — КПД (sprawność) ≥ 80 %.
- Линейный БП: transformator → prostownik → filtr → **stabilizator (regulator) napięcia DC**.
- Импульсный БП (impulsowy, transformator impulsowy) — легче, эффективнее.

### Расчёт мощности

`P = U × I`; 1 W = 1 J / 1 s; **450 W = 0,45 kW**.

С учётом combined:

```
+12 V : 12 V × 30 A   = 360 W
+5 V  :  5 V × 20 A   = 100 W \
+3,3 V: 3,3V×20A = 66 W / comb. 120 W
+5VSB :  5 V × 2,5 A  = 12,5 W
Razem : 360+120+12,5 = 492,5 W
```

Линии +5 V и +3,3 V делят схему: combined 120 W, не сумма строк (538,5 W).

- Подбор: сумма + запас ~20–30 %; мощная GPU → **нужна замена zasilacza**. Без БП и CPU-кулера комплект неполный.

### Пример: хватит ли блока питания

CPU 95 W + GPU 220 W + плата/RAM 50 W + диски 35 W = 400 W; **400 × 1,25 = 500 W** (запас 25 %); 450 W — мало.

### Ловушки на экзамене

- Процессор — **ATX12V 4/8-pin (EPS)**, не Molex и не PCI-E.
- IDE-диск — **Molex**, SATA-диск — SATA 15-pin, дисковод — Berg.
- Жёлтый = +12 V, красный = +5 V, оранжевый = +3,3 V.
- **OTP — перегрев**, OCP — ток, OVP — напряжение.
- 450 W = **0,45 kW**, а не 4,5 kW.
- Мощность — не сумма всех строк: учитывай combined.

### Проверь себя

Цвет провода +12 V?
<details><summary>Ответ</summary>Жёлтый.</details>
Защита БП от перегрева?
<details><summary>Ответ</summary>OTP — Over Temperature Protection.</details>
Линия +12 V 25 A — мощность?
<details><summary>Ответ</summary>P = U × I = 12 × 25 = 300 W.</details>

## Охлаждение (chłodzenie)

### Простыми словами

Кулер уносит тепло чипа; пыль изолирует → зависания.

### Виды и детали

- **Pasywne** — radiator, heatpipe, без вентилятора. Heatpipe — медная трубка с жидкостью.
- **Aktywne** — radiator + wentylator.
- **Wodne** — жидкость через блок на CPU и радиатор.
- Вентиляторы: 3-pin (напряжение), **4-pin PWM** — сигнал без смены напряжения.
- Радиаторы на память GPU → **taśma termoprzewodząca** (лента-скотч: тепло + держит радиатор).

### Симптомы перегрева

- Перегрев CPU → **самопроизвольный жёсткий reset**.
- Перегрев GPU → вентилятор, пыль (артефакты, падение игр).

### Пример: что сделать

Ребут через 10 мин игры, пыль: выключить, отключить сеть → продуть воздухом → проверить CPU_FAN → при снятии кулера заменить pasta termoprzewodząca → температура (HWMonitor).

### Ловушки на экзамене

- Жёсткий reset — признак **перегрева CPU**, не вируса.
- На память видеокарты — taśma termoprzewodząca, не паста.
- Пассивное — без вентилятора.

### Проверь себя

Отличие вентилятора 4-pin от 3-pin?
<details><summary>Ответ</summary>У 4-pin провод PWM — обороты сигналом, у 3-pin — напряжением.</details>
Чем крепят радиаторы на память GPU?
<details><summary>Ответ</summary>Taśma termoprzewodząca (теплопроводящая лента).</details>

## Ноутбуки (laptopy)

### Простыми словами

То же железо компактно и припаяно; апгрейд — SO-DIMM, M.2, mSATA.

### Неисправности и обслуживание

- Искажение цветов при движении крышки → **taśma matrycy** (шлейф в шарнире).
- Вздутые конденсаторы LCD → повреждение **inwertera i podświetlenia** (CCFL): экран тёмный, видно с фонариком.
- Новый ноутбук: bateria → zasilanie sieciowe → włączenie → instalacja systemu.
- Внутренний второй диск при одной zatoce → **mSATA / M.2**.
- Замена RAM: **mata antystatyczna (uziemiona) + opaska na nadgarstek** (ESD).

### Пример: по симптому найти деталь

Нет красного, картинка мигает при движении крышки → в гнущемся: taśma matrycy.

### Ловушки на экзамене

- Полосы/цвет при движении крышки — шлейф матрицы, не драйвер.
- Тёмный экран при видимом изображении — подсветка/инвертор.
- Порядок: сначала батарея, потом сеть.
- Без браслета и коврика RAM не меняют.

### Проверь себя

Второй диск при одном отсеке 2,5" — куда?
<details><summary>Ответ</summary>В слот mSATA или M.2.</details>
Вздутые конденсаторы цепи LCD — что повреждено?
<details><summary>Ответ</summary>Inwerter i podświetlenie (лампы CCFL).</details>

## Диагностика и инструменты (narzędzia)

### Простыми словами

Для каждого измерения — свой инструмент.

### Инструменты

| Инструмент | Для чего |
|---|---|
| **multimetr / woltomierz** | напряжения БП; диоды, транзисторы, резисторы |
| **Watomierz** | **moc czynna** ПК |
| tester zasilacza ATX | проверка БП |
| **oscyloskop** | форма сигналов (przebiegi) — график |
| **sonda logiczna** | состояние выхода цифровой схемы (слушает 0/1) |
| **impulsator** | подаёт высокий уровень/импульсы на вход |
| karta POST | коды POST |
| lutownica + cyna + kalafonia | замена конденсаторов |
| **stacja lutownicza Hot Air** | выпайка элементов **SMD** |
| pęseta | zworki, мелкие элементы |
| wkrętak **Philips** (krzyżak), Torx | винты |
| sprężone powietrze, izopropanol | чистка пыли / оптики |

**Multimetr** — число (12,1 V); Kalafonia (канифоль) — место пайки под cyna; **Hot Air** — SMD.

### Электронные компоненты и ESD

- **czynne** (aktywne) — **tranzystor**, dioda; **bierne** — **kondensator (gromadzi ładunek, farad F)**, rezystor (Ω), cewka (H), fotodioda.
- Упаковка в **metalizowaną folię** — от **ładunków elektrostatycznych**.
- Неверные напряжения → **puchnięcie kondensatorów** (выпуклая «крышка»), зависания, рестарты.

### Программы диагностики

| Программа | Назначение |
|---|---|
| **MemTest86** | ошибки RAM |
| CPU-Z, **HWiNFO** | сведения о CPU (HWiNFO — максимум данных) |
| GPU-Z | видеокарта |
| Everest / AIDA64, HWMonitor | температуры, сведения |
| **SuperPi** | производительность (разогнанных) CPU — π до миллионов знаков |
| HD Tune, CrystalDiskInfo, **Acronis Drive Monitor** | S.M.A.R.T. дисков |
| **Acronis True Image**, Clonezilla, `dd` | **obraz dysku** |
| **Recuva** | восстановление удалённых файлов |
| chkdsk (Win) / **fsck** (Linux) | логическая структура ФС, bad-сектора |

Linux:

| Команда | Что показывает |
|---|---|
| `lshw` | всё оборудование |
| `lscpu` | процессор |
| `dmidecode` | данные BIOS |
| `hdparm -T /dev/sda` | скорость диска |
| `smartctl` | S.M.A.R.T. |
| `cat /proc/meminfo` | память |

- Восстановление данных: сразу прекратить запись на диск, к другому ПК с recovery-программой.
- **Formatowanie** при повреждённой ФС и **zerowanie** — необратимы.

### Пример: какой инструмент взять

1. Проверить +12 V БП — **multimetr** (или tester zasilacza ATX).
2. Потребление компьютера — **watomierz**.
3. Выпаять SMD — stacja lutownicza Hot Air.
4. Подозрение на RAM — MemTest86.
5. Удалили фото — прекратить запись, Recuva с другого ПК.

### Ловушки на экзамене

- Форму сигнала — oscyloskop, не multimetr.
- Мощность — watomierz, не woltomierz.
- Kondensator — **bierny**, tranzystor — **czynny**.
- chkdsk/fsck проверяют логическую структуру ФС.
- Восстановление: не форматировать, программу — не на тот же диск.

### Проверь себя

Прибор для состояния выхода цифровой схемы?
<details><summary>Ответ</summary>**Sonda logiczna**.</details>
Программа для ошибок RAM?
<details><summary>Ответ</summary>MemTest86.</details>
Единица ёмкости конденсатора?
<details><summary>Ответ</summary>Фарад (F); конденсатор gromadzi ładunek.</details>

## Частые ловушки на экзамене

### Простыми словами

Сводка частых ошибок перед тестом.

### Сводка

- **PC3-16000** = 16 000 MB/s = **16 GB/s**, а не 16000 MHz.
- Стирание **ультрафиолетом** — **EPROM**, электрически — EEPROM.
- Файлы на несмежных кластерах — **fragmentacja**; defragmentacja — лечение.
- **DDR4 = 1,2 V, DDR3L = 1,35 V, DDR3 = 1,5 V**; DDR — данные на обоих фронтах.
- **CL** — «czas dostępu»; **MTBF не влияет на wydajność**.
- **RAID 0** — нет отказоустойчивости; RAID 1 — replikacja; для 3 дисков — **RAID 5**.
- PCIe — **последовательная full duplex**; **PCI — параллельная 32 bit**; 4 GB/s = **PCIe 1.0 x16**.
- eSATA/SATA — данные **без питания** устройства; IDE — от **Molex**.
- MBR — макс. **4 первичных** раздела и 2 TB; раздел 3 TB → **GPT**.
- AWARD **1 длинный + 2 коротких = видеокарта**; CMOS checksum → батарейка, DEL → BIOS.

### Проверь себя

Сколько полезного места у RAID 6 из 5 дисков по 4 TB?
<details><summary>Ответ</summary>(5 − 2) × 4 = 12 TB.</details>
Какая шина передаёт 4 GB/s в каждую сторону: PCI, AGP или PCIe 1.0 x16?
<details><summary>Ответ</summary>PCIe 1.0 x16: 16 × 250 MB/s.</details>
Как называется расположение файла на несмежных кластерах?
<details><summary>Ответ</summary>Fragmentacja; лечится дефрагментацией (не на SSD).</details>
