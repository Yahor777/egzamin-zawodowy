# Sprzęt komputerowy

## Procesor (CPU)

### Prostymi słowami

Wykonuje po kolei rozkazy programu: pobrać, dodać, porównać, zapisać.

### Z czego składa się procesor

| Blok | Polski termin | Co robi |
|---|---|---|
| **ALU** | jednostka arytmetyczno-logiczna | arytmetyka i logika |
| **FPU** | jednostka zmiennoprzecinkowa | liczby zmiennoprzecinkowe |
| **Układ sterowania (CU)** | IU, Instruction Unit | **pobiera rozkazy z pamięci**, dekoduje, steruje |
| **Rejestry (rejestry)** | rejestry | najszybsze komórki z przerzutników (**przerzutniki typu D**, 1 bit) |
| **Rejestr flagowy (rejestr flagowy)** | rejestr stanu | flagi: znak, przeniesienie, zero, **parzystość** |
| **Pamięć podręczna (pamięć podręczna)** | cache L1/L2/L3 | bufor RAM ↔ CPU; **L1** — **najkrótszy czas dostępu** |

### Architektura i technologie

- **CISC** — dużo złożonych rozkazów (x86); **RISC** — mało prostych (ARM); `x2/4` = 2 rdzenie / 4 wątki; **TDP** (W) — ciepło.
- **Hyper-Threading** (Intel) — 1 rdzeń = **dwa wątki jednocześnie**; **Turbo Boost** (Intel) / Turbo Core / Precision Boost (AMD) — auto-częstotliwość w granicach temperatury.

### Jak czytać oznaczenie Intel

`i7-4790K`: pierwsza cyfra numeru — **4 = generacja**; przyrostek **K = odblokowany mnożnik (unlocked)** → overclocking; X/XE — ekstremalne; U/H — mobilne; T — energooszczędne.

### Gniazda procesora

To samo gniazdo ≠ działanie — potrzebna obsługa chipsetu i BIOS.

| Producent | Gniazdo | Przykład CPU |
|---|---|---|
| Intel (LGA — styki w gnieździe) | LGA 775 | Core 2 Duo, Pentium 4 |
| | LGA 1155 / 1156 | Core i 2–3 gen / 1 gen |
| | **LGA 1150** | Core i 4–5 gen (i3-4350, i7-4790), chipsety H81/B85/Z97 |
| | LGA 1151 / 1200 / 1700 | Core 6–9 / 10–11 / 12–14 gen |
| | LGA 2011-v3 (X99), **LGA 2066** (X299) | HEDT, i5-7640X — s-2066 |
| | G2 (rPGA988B) — laptopy | **Intel Core i7** mobile |
| AMD (PGA — nóżki na CPU) | AM2 → **AM2+** (wstecznie zgodne) | Athlon 64 X2 |
| | **AM3+** | FX-6300, FX-8300 |
| | AM4 (Ryzen, A320/B450), AM5 (LGA, DDR5) | Ryzen |

- **LGA**: pola pod CPU, **sprężyste styki — w gnieździe** — Intel; **PGA**: **nóżki wystają z procesora** — stare AMD (AM5 = LGA); liczba = styki. **Sprawdzić gniazdo i specyfikację płyty**.
- Montaż LGA: dźwignia → ramka → CPU wg klucza → zamknąć → **pasta termoprzewodząca** (mikro-nierówności; powietrze słabo przewodzi) → chłodzenie → CPU_FAN.

### Przykład: dobrać procesor do płyty

Płyta **B85** → gniazdo **LGA 1150** = Core i 4–5 gen; FX-8300 — AM3+; Ryzen — AM4/AM5; i5-7640X — LGA 2066. Odpowiedź: **i7-4790**.

### Pułapki na egzaminie

- Czas procesora procesom przydziela **system operacyjny**, nie BIOS i nie sam procesor.
- Litera **K** — nie „kompaktowy”, a **odblokowany mnożnik**. Pierwsza cyfra numeru — **generacja**, nie liczba rdzeni.
- Hyper-Threading **nie** dodaje fizycznych rdzeni: rdzeń 1, wątki 2.
- L1 — najmniejsza, ale **najszybsza** pamięć podręczna, nie najwolniejsza.
- AM2+ wstecznie zgodny z AM2; gniazda Intel o różnych numerach niezgodne.

### Sprawdź się

**1.** Który blok procesora pobiera rozkazy z pamięci?

<details><summary>Odpowiedź</summary>Układ sterowania (IU / CU). ALU tylko liczy.</details>

**2.** Co oznacza `i5-4690K`?

<details><summary>Odpowiedź</summary>Core i5, 4 generacja, K — odblokowany mnożnik (overclocking).</details>

**3.** Czy FX-6300 pasuje do gniazda AM3+?

<details><summary>Odpowiedź</summary>Tak — FX-6300 i FX-8300 są pod AM3+.</details>

## Chipset i płyta główna

### Prostymi słowami

„Ulice" dla danych; chipset — dyspozytor; format — rozmiar.

### Chipset

- **Chipset** — wymiana CPU ↔ elementy płyty. **mostek północny (northbridge, MCH)**: CPU ↔ RAM ↔ karta graficzna (szybkie); **mostek południowy (southbridge, ICH)**: SATA, USB, PCI, dźwięk, LAN (wolne); teraz PCH + kontroler RAM w CPU.

### Formaty płyt

| Format | Rozmiar |
|---|---|
| **ATX** | 305×244 mm |
| **microATX** | 244×244 mm |
| **mini-ITX** | 170×170 mm |

Do obudów **SFF** (Small Form Factor) — tylko **mini-ITX**.

### Złącza i karty na płycie

- **S/PDIF** — cyfrowe audio (optyczne Toslink); **PXE** — boot przez sieć (bezdyskowe, WDS).
- Karta dźwiękowa: **DAC** — liczby → dźwięk (odtwarzanie MP3); ADC — nagrywanie; DSP — obróbka.
- Karta graficzna: GPU; VRAM (GDDR3/5/6, HBM); **RAMDAC** — cyfra → analog dla VGA; **SLI** (NVIDIA), **CrossFire(X)** (AMD) — **dwóch+ kart graficznych**.

### Przykład: wybrać płytę do obudowy

Obudowa SFF, miejsce ok. 18×18 cm: ATX (305 mm) i microATX (244 mm) > 180 mm → tylko **mini-ITX** (170×170 mm).

### Pułapki na egzaminie

- CPU ↔ RAM ↔ karta graficzna — **mostek północny**, nie południowy; USB, SATA, dźwięk — południowy.
- DAC — **odtwarzanie**, ADC — nagrywanie; „GPU w karcie dźwiękowej” — błąd.
- SLI — u NVIDIA, CrossFire — u AMD; nie mylić producentów.
- PXE — uruchamianie **przez sieć**, nie z pendrive'a/dysku.

### Sprawdź się

**1.** Który element karty dźwiękowej odtwarza MP3?

<details><summary>Odpowiedź</summary>DAC — przetwornik cyfrowo-analogowy.</details>

**2.** Jaki format płyty jest potrzebny do obudowy SFF?

<details><summary>Odpowiedź</summary>mini-ITX, 170×170 mm.</details>

**3.** Co robi RAMDAC?

<details><summary>Odpowiedź</summary>Cyfrowy sygnał karty graficznej → analogowy dla VGA.</details>

## Pamięć operacyjna (RAM)

### Prostymi słowami

RAM — biurko komputera: bez zasilania traci dane.

### Generacje pamięci

| Typ | Napięcie | Styki DIMM / SO-DIMM | Uwaga |
|---|---|---|---|
| SDR SDRAM | 3,3 V | 168 / 144 | jedno zbocze taktu |
| **DDR** | 2,5 V | 184 / 200 | **oba zbocza taktu (wznoszące i opadające zbocze)** |
| DDR2 | 1,8 V | 240 / 200 | |
| DDR3 | **1,5 V** | 240 / 204 | |
| **DDR3L** | **1,35 V** | 240 / 204 | niskonapięciowa (JEDEC) |
| **DDR4** | **1,2 V** | 288 / 260 | |
| DDR5 | 1,1 V | 288 / 262 | |

- **DDR** = Double Data Rate — **obu zboczach taktu** (SDR — jedno); **L** = Low voltage. **DIMM** — komputer, **SO-DIMM** — laptop. Generacje **mechanicznie niezgodne** (**wcięcie (klucz)**).

### Typy modułów i zasady montażu

- Laptop: **SO-DIMM**; DDR3-1066 1,5 V → można **DDR3-1333 SO-DIMM 1,5 V** (szybsza pracuje wolniej).
- **ECC** — korekcja błędów (serwery); **Registered / Load Reduced (LRDIMM)** — z buforem; płyta X99 z ECC → **DDR4-2133 ECC LRDIMM**.
- **Dual/Quad channel** — moduły **jednakowe** (pojemność, częstotliwość, timingi); ×2. Przed rozbudową: typ, max, złącza, częstotliwości.

### Obliczenie przepustowości

64 bity = **8 bajtów**: `MB/s = MT/s × 8 B`. **DDR3-1600**: 1600 × 8 = 12 800 → **PC3-12800**; **PC3-16000** = 16 000 MB/s ≈ **16 GB/s** (DDR3-2000); DDR4-2133 ≈ 17 064 → PC4-17000; dual ×2.

### Timingi

Zapis `CL-tRCD-tRP-tRAS`, np. 15-15-15-35. **CL (CAS Latency)** — **czas dostępu** w taktach; mniej = szybciej. ns = CL/(efektywna/2): DDR4-2133 CL15 → 15/1066,5 ≈ 14 ns.

### Hierarchia pamięci i ROM

- Szybkość: rejestry > **cache** > RAM > SSD > HDD.
- ROM → PROM (jednokrotny) → **EPROM (kasowanie ultrafioletem, UV)** — okienko → EEPROM (elektrycznie) → Flash (BIOS).
- 32-bit = 2³² = **4 GiB** → 8 GB **nie da przyrostu**. Min. Windows 7: 32-bit — **1 GB RAM**, 64-bit — 2 GB.

### Przykład: przeczytać naklejkę modułu

`8GB DDR4-2400 CL17 1.2V`: 288 styków; 2400 × 8 = 19 200 → PC4-19200; rzeczywista 1200 MHz; CL = 17/1200 ≈ 14 ns; dual 38 400.

### Pułapki na egzaminie

- **PC3-16000** = 16 000 **MB/s** (≈ 16 GB/s), nie 16 000 MHz.
- DDR3 = 1,5 V, **DDR3L = 1,35 V**, **DDR4 = 1,2 V** — mylą „L” i DDR4.
- „Dane na obu zboczach sygnału zegarowego” — **DDR**, nie SDR.
- **CL** = czas dostępu (opóźnienie), nie częstotliwość ani pojemność.
- Kasowanie **ultrafioletem** — EPROM; elektrycznie — EEPROM.
- Windows 32-bit + 8 GB = widać ok. 4 GB.
- Płyta serwerowa z ECC — moduł też **ECC**; zwykły nie pasuje.

### Sprawdź się

**1.** Jaka jest przepustowość modułu DDR3-1333?

<details><summary>Odpowiedź</summary>1333 × 8 B ≈ 10 664 MB/s ≈ PC3-10600.</details>

**2.** Jakie napięcie ma DDR3L?

<details><summary>Odpowiedź</summary>1,35 V (zwykła DDR3 — 1,5 V).</details>

**3.** Którą pamięć kasuje się ultrafioletem?

<details><summary>Odpowiedź</summary>EPROM.</details>

## Magistrale rozszerzeń

### Prostymi słowami

**Równoległa** — wiele bitów naraz, zakłócenia; **Szeregowa** — pojedynczo, szybko.

### Typy magistrali

| Magistrala | Typ | Parametry |
|---|---|---|
| ISA | równoległa | 16 bitów |
| **PCI 2.2** | **równoległa** | **32 bity**, 33 MHz, 133 MB/s |
| AGP | równoległa | tylko karta graficzna (przestarzała) |
| **PCI Express (PCIe)** | szeregowa, **full duplex**, x1/x4/x8/x16 | patrz niżej |

- **PCI**: 32 bity × 33 MHz ≈ 133 MB/s, dzielona. **PCI Express**: lane = 2 pary → **full duplex**; x16 = 16 linii.
- Na zdjęciu: x1 — krótkie; x16 — długie z zatrzaskiem; PCI — białe; AGP — brązowe, odsunięte.

### Szybkość PCIe

Przepustowość **na 1 linię w jedną stronę** (każda wersja ≈ ×2):

| Wersja | 1 linia |
|---|---|
| 1.0 | 250 MB/s |
| 2.0 | 500 MB/s |
| 3.0 | ≈ 1 GB/s |
| 4.0 | ≈ 2 GB/s |
| 5.0 | ≈ 4 GB/s |

**PCIe 1.0 x16** = 16 × 250 = **4 GB/s w każdą stronę** (= 2.0 x8 = 3.0 x4).

### Zastosowanie i zasilanie

- Karta graficzna → **PCIe x16**; wideo/TV tuner → PCIe/PCI; stary laptop — **PCMCIA (PC Card)**, ExpressCard.
- Zasilanie: złącze PCIe do 75 W; **6-pin PCI-E = +12 V na 3 liniach** (75 W); 8-pin = 150 W.

### Przykład: ile energii ma karta graficzna

PCIe x16 + 6-pin + 8-pin = 75 + 75 + 150 = **300 W** maks.

### Pułapki na egzaminie

- **PCI — równoległa 32 bit**, nie szeregowa.
- **PCIe — szeregowa i full duplex**, nie half duplex.
- 4 GB/s w każdą stronę — **PCIe 1.0 x16** (lub 2.0 x8, 3.0 x4).
- Szybkość w tabeli — **na jedną linię i w jedną stronę**; dla złącza × liczba linii.
- AGP — tylko karta graficzna, sieciowej nie włożysz.

### Sprawdź się

**1.** Jaka jest szybkość PCIe 2.0 x4 w jedną stronę?

<details><summary>Odpowiedź</summary>4 × 500 MB/s = 2 GB/s.</details>

**2.** Ile bitów przesyła magistrala PCI 2.2 jednocześnie?

<details><summary>Odpowiedź</summary>32 bity — magistrala równoległa.</details>

**3.** Ile linii +12 V jest w złączu 6-pin PCI-E?

<details><summary>Odpowiedź</summary>3; złącze daje do 75 W.</details>

## Dyski i interfejsy (pamięci masowe)

### Prostymi słowami

Dysk — „szafa" na dane; interfejs decyduje o szybkości.

### Interfejsy dysków

| Interfejs | Szybkość | Uwagi |
|---|---|---|
| PATA / IDE / **UDMA** | do 133 MB/s | **równoległy**; **Molex** (4-pin, +5/+12 V); master/slave |
| SATA I / II / III | 1,5 / 3 / **6 Gb/s** (150/300/600 MB/s) | szeregowy; zasilanie SATA 15-pin (3,3/5/12 V) |
| **eSATA** | jak SATA | zewnętrzny, **bez zasilania** (eSATAp — z zasilaniem) |
| SATA Express | do 16 Gb/s | PCIe 2 linie |
| **M.2** | SATA **lub** PCIe/**NVMe** | SSD; NVMe po PCIe — najszybszy |
| **mSATA** | SATA | mały SSD w laptopie — **drugi dysk przy jednej zatoce HDD** |
| **SAS** | 6/12 Gb/s | serwery; kontroler SAS przyjmuje SATA, odwrotnie nie |
| SCSI | równoległa | magistrala z **terminatorem** na końcu |

- **IDE (PATA)**: taśma 40/80 żył; **master**/**slave** — **zworka**; **SATA**: Gb/s ÷ ~10 = MB/s; **eSATA** — **zasilania urządzeniu nie podaje**; **SCSI** — ostatnie → **terminator**.

### Tryby i funkcje

- **AHCI** — SATA z NCQ i hot-plug; przełączenie na IDE → **BSOD/ciągły restart**. **Hot plugging / hot swap** — **przy włączonym zasilaniu**. Najszybszy SSD — **PCI Express (NVMe)**.

### HDD vs SSD

**HDD** — mechaniczny (talerze + głowice); **SSD** — flash, bez części ruchomych.

- HDD: RPM (5400/7200/10k/15k), cache, czas dostępu; **MTBF** — **nie wpływa na wydajność**; stukanie → **wymienić dysk**.
- **S.M.A.R.T.** — samodiagnostyka **dysków**: błędy, przeniesione sektory, temperatura. Formatowanie niskopoziomowe — **producent**.
- SSD: NAND (SLC/MLC/TLC/QLC — bity w komórce), TRIM; **nie defragmentować**. Pliki na **niesąsiadujących klastrach** — to **fragmentacja**; **Defragmentacja** — porządkowanie.

### Klastry (jednostka alokacji)

`klastry = ⌈rozmiar / klaster⌉` (w górę). 2570 B przy 1024 B → ⌈2,51⌉ = 3 = 3072 B. 100 000 plików po 2570 B: 2048 → 2×2048 = 4096/plik; **3072 → 3072 B/plik (minimum)**; 4096 → 4096; 8192 → 8192.

### Nośniki optyczne (szybkość 1x)

„52x" = krotność bazowej 1x; DL (Dual Layer) — dwie warstwy.

| | 1x | Pojemność |
|---|---|---|
| CD | 150 kB/s | 700 MB |
| DVD | 1350 kB/s | 4,7 GB (DL 8,5) |
| **Blu-ray** | **4,5 MB/s** | 25 GB (DL 50) |

CD 52x = 52 × 150 kB/s = 7800 kB/s.

### Partycje

- **MBR**: maks. **4 partycje podstawowe** (lub 3 + 1 rozszerzona z logicznymi); maks. **2 TB**; rozszerzona tylko jedna. **GPT**: 128 partycji, **partycje > 2 TB** (8 TB = 2×4 TB → GPT), UEFI.
- Konwersja **diskpart**: `list disk` → `select disk 1` → `clean` (usuwa wszystkie partycje → kopia!) → `convert gpt` / `convert mbr`.

### Przykład: wybrać interfejs i tablicę partycji

Jedna **zatoka** 2,5" → drugi dysk **M.2 (NVMe)** lub **mSATA**; 4 TB > 2 TB → **GPT**.

### Pułapki na egzaminie

- **IDE/PATA — równoległy**, zasilanie Molex; SATA — szeregowy.
- **eSATA nie daje zasilania** urządzeniu (tylko eSATAp).
- SATA III = 6 **Gb/s** (≈ 600 MB/s) — nie mylić bitów i bajtów.
- MTBF — niezawodność, **nie szybkość**.
- SSD **nie defragmentuje się**.
- MBR: maks. 4 podstawowe, rozszerzona tylko jedna; > 2 TB → GPT.
- Formatowanie niskopoziomowe — producent, nie użytkownik.

### Sprawdź się

**1.** Ile miejsca zajmie plik 5000 B przy klastrze 4096?

<details><summary>Odpowiedź</summary>⌈5000 / 4096⌉ = 2 klastry = 8192 B.</details>

**2.** Czy na MBR są 2 podstawowe i 2 rozszerzone partycje?

<details><summary>Odpowiedź</summary>Nie — rozszerzona tylko jedna; maks. 4 podstawowe lub 3 + 1 rozszerzona.</details>

**3.** Zmiana trybu SATA z AHCI na IDE → BSOD. Dlaczego?

<details><summary>Odpowiedź</summary>Instalowany ze sterownikiem AHCI — w IDE nie widzi dysku; wrócić do AHCI.</details>

## RAID (macierze dyskowe)

### Prostymi słowami

Kilka dysków jako jeden: szybkość (0), niezawodność (1), suma kontrolna (5, 6).

### Poziomy RAID

| Poziom | Min. dysków | Pojemność | Przetrwa awarię |
|---|---|---|---|
| **RAID 0** | 2 | n × C | **nie** — awaria 1 dysku = utrata wszystkich danych |
| **RAID 1** | 2 | C | 1 dysku |
| **RAID 5** | **3** | (n − 1) × C | 1 dysku |
| RAID 6 | 4 | (n − 2) × C | 2 dysków |
| RAID 10 (1+0) | 4 | n/2 × C | 1 w każdej parze lustrzanej |

- **RAID 0** — striping (paskowanie): plik cięty na paski; szybko, bez ochrony. **RAID 1** — **mirroring, replikacja**: dyski identyczne; szybszy odczyt.
- **RAID 5** — striping + rozproszona parzystość → odtworzenie zmarłego dysku. **RAID 6** — podwójna parzystość; **RAID 10** — lustra + striping.

### Obliczenia

C — pojemność **najmniejszego** dysku (RAID 1 z 1 TB i 2 TB → 1 TB). RAID 5 z 4 × 2 TB → **6 TB**; RAID 1 z 2 × 1 TB → **1 TB**; RAID 0 z 3 × 500 GB → **1,5 TB**; RAID 6 z 5 × 4 TB → **12 TB**.

### Wybór poziomu

- Dokładnie 3 dyski + maksimum bezpieczeństwa → **RAID 5** (nie traci danych przy awarii jednego HDD).
- RAID ≠ kopia zapasowa: nie chroni przed skasowaniem, ransomware, pożarem.

### Pułapki na egzaminie

- **RAID 0 nie daje odporności na awarie** — „RAID 0 = niezawodność” to błąd.
- RAID 1 = mirroring = **replikacja**; striping — RAID 0.
- RAID 5 wymaga **minimum 3** dysków, nie 2.
- Pojemność liczy się po **najmniejszym** dysku.
- „RAID, więc backup niepotrzebny” — błędnie.

### Sprawdź się

**1.** RAID 5 z 3 × 4 TB — ile użytecznego miejsca?

<details><summary>Odpowiedź</summary>(3 − 1) × 4 = 8 TB.</details>

**2.** Jaki RAID dla 2 dysków przy ważnej niezawodności?

<details><summary>Odpowiedź</summary>RAID 1 (mirroring) — dane na obu dyskach.</details>

**3.** RAID 0, jeden dysk padł — co z danymi?

<details><summary>Odpowiedź</summary>Wszystkie utracone — każdy plik był pocięty między dwa dyski.</details>

## BIOS / UEFI / POST

### Prostymi słowami

Program na płycie: sprawdza sprzęt (POST), przekazuje programowi rozruchowemu.

### BIOS, CMOS i UEFI

- **BIOS** — w Flash/EEPROM; ustawienia (data, kolejność bootowania) w **CMOS** zasilanym **baterią CR2032**. **UEFI** — następca: GPT, Secure Boot, interfejs graficzny.
- **POST** (Power-On Self Test) — samotest: CPU, RAM, grafika, klawiatura. `CMOS checksum error – press F1 to continue, DEL to setup` → **DEL = wejście do BIOS (Setup)**, słaba bateria → **wymienić baterię**.

### Zasilanie i zasoby

- **ACPI** — **zaawansowany interfejs zarządzania konfiguracją i energią**: S0 — praca; S3 — sleep (**stan wstrzymania**); S4 — **hibernacja** (`hiberfil.sys`); S5 — wyłączenie. **Plug and Play** — auto-przydział (IRQ, DMA).

### Programy rozruchowe

- **GRUB, LILO** (Linux), **NTLDR** (XP), BOOTMGR (Vista+). Łańcuch: POST → BIOS/UEFI → MBR/GPT → program rozruchowy → jądro.

### Sygnały i komunikaty POST

Gdy nie ma obrazu, BIOS mówi dźwiękami. **Karta diagnostyczna POST** (PCI/PCIe) — kody na wyświetlaczu.

| Sygnał / komunikat | Znaczenie |
|---|---|
| AWARD: **1 długi, 2 krótkie** | **błąd karty graficznej** |
| AWARD: długi ciągły | błąd RAM |
| AMI: 1 krótki | błąd odświeżania DRAM |
| AMI: 8 krótkich | błąd pamięci karty graficznej |
| `Primary/Secondary master/slave hard disk fail` | **dysk twardy** |
| `KB/Interface error` (AMI) | **kontroler klawiatury** |
| `Display switch is set incorrectly` | błędny tryb wyświetlania |
| `Non-system disk or disk error` | **dyskietka/nośnik bez systemu** (błędna kolejność bootowania) |
| `NIC ERROR` | **karta sieciowa** |

### Przykład: diagnostyka po komunikacie

`CMOS checksum error` + zegar resetuje się do 2010 → wymienić baterię CR2032 → **DEL** → data i kolejność bootowania → zapisać.

### Pułapki na egzaminie

- AWARD **1 długi + 2 krótkie = karta graficzna**, nie RAM.
- `CMOS checksum error` — bateria, nie dysk; **DEL** — Setup, F1 — kontynuuj.
- Hibernacja (S4) — RAM **na dysk** (`hiberfil.sys`); sleep (S3) — dane w RAM.
- ACPI — zarządzanie energią i konfiguracją, nie „interfejs dysków".
- GRUB i LILO — programy rozruchowe **Linuksa**; NTLDR — Windows XP.

### Sprawdź się

**1.** Co znaczy `KB/Interface error`?

<details><summary>Odpowiedź</summary>Błąd kontrolera klawiatury.</details>

**2.** W jakim stanie ACPI RAM zapisuje się na dysk?

<details><summary>Odpowiedź</summary>S4 — hibernacja, plik hiberfil.sys.</details>

**3.** Co oznacza `Non-system disk or disk error`?

<details><summary>Odpowiedź</summary>Nośnik bez systemu (dyskietka/pendrive); wyjąć go lub poprawić kolejność bootowania.</details>

## Zasilacz

### Prostymi słowami

230 V AC → 12, 5 i 3,3 V; słaby/wadliwy → zawieszenia i restarty.

### Złącza

| Złącze | Przeznaczenie |
|---|---|
| ATX 20+4 pin | płyta główna |
| **4/8-pin ATX12V (EPS)** | **zasilanie procesora** |
| PCI-E 6/8 pin | karta graficzna (+12 V) |
| SATA 15-pin | dyski SATA, napędy |
| **Molex** 4-pin | **dyski IDE**, stare napędy, wentylatory |
| **Berg** | stacja dyskietek FDD |

**ATX 24-pin** — najszersze; **EPS 4/8-pin** — kwadratowe przy CPU; **PCI-E 6/8-pin** podobne (nie mylić); SATA — płaskie „L"; Molex — 4 styki.

### Napięcia i kolory przewodów

- **+3,3 V (pomarańcz.), +5 V (czerw.), +12 V (żółty), −12 V (niebieski), +5 VSB (fiolet., standby), PS_ON (zielony), PWR_OK (szary), GND (czarny)**.
- **+5 VSB** — przy wyłączonym komputerze: przycisk, Wake-on-LAN; **PS_ON** zwarty z masą włącza zasilacz bez płyty; **PWR_OK** — „zasilanie w normie".

### Zabezpieczenia i sprawność

- OVP (przepięcie), UVP (zbyt niskie), OCP (prądowe), OPP (moc), SCP (zwarcie), **OTP — przegrzanie (Over Temperature Protection)**; U — Under, V — Voltage, C — Current, P — Power.
- 80 PLUS — sprawność ≥ 80 %. Liniowy: transformator → prostownik → filtr → **stabilizator (regulator) napięcia DC**; w komputerach — impulsowy.

### Obliczenie mocy

`P = U × I`; 1 W = 1 J / 1 s; **450 W = 0,45 kW**. Moc znamionowa = suma linii z combined.

- +12 V 30 A → 360 W; +5 V 20 A i +3,3 V 20 A combined 120 W; +5VSB 2,5 A → 12,5 W → ≈ 360+120+12,5 = **492,5 W** (nie 538,5: linie dzielą część).
- Dobór: pobór + zapas ~20–30%; mocna karta graficzna → często **trzeba wymienić zasilacz**; bez zasilacza i wentylatora CPU zestaw niekompletny.

### Przykład: czy zasilacz wystarczy

95 + 220 + 50 + 35 = 400 W; zapas 25 % → 400 × 1,25 = 500 → potrzebny **500 W**; 450 W (0,45 kW) — za mało.

### Pułapki na egzaminie

- Procesor zasilany z **ATX12V 4/8-pin (EPS)**, nie Molex i nie PCI-E.
- Dysk IDE — **Molex**, dysk SATA — SATA 15-pin, stacja dyskietek — Berg.
- Żółty = +12 V, czerwony = +5 V, pomarańczowy = +3,3 V.
- **OTP — przegrzanie**, OCP — prąd, OVP — napięcie.
- 450 W = **0,45 kW**, nie 4,5 kW.
- Moc zasilacza — nie prosta suma wierszy: uwzględniaj combined.

### Sprawdź się

**1.** Jakiego koloru jest przewód +12 V?

<details><summary>Odpowiedź</summary>Żółty.</details>

**2.** Zabezpieczenie zasilacza przed przegrzaniem?

<details><summary>Odpowiedź</summary>OTP — Over Temperature Protection.</details>

**3.** Linia +12 V 25 A. Jaka moc?

<details><summary>Odpowiedź</summary>P = U × I = 12 × 25 = 300 W.</details>

## Chłodzenie

### Prostymi słowami

Radiator zabiera ciepło, wentylator zdmuchuje; kurz — jak koc.

### Rodzaje i części

- **Pasywne** — radiator, heatpipe, bez wentylatora. **Aktywne** — radiator + wentylator; **Wodne** — ciecz przez blok na CPU i radiator.
- Wentylatory: 3-pin (obroty napięciem), **4-pin PWM** — 4. przewód = sygnał. Na pamięci karty → **taśma termoprzewodząca** (termotaśma): przewodzi i przykleja.

### Objawy przegrzania

- Przegrzanie CPU → **samowolny twardy reset**; karty graficznej → wentylator i kurz (artefakty, wywalenie gier).

### Przykład: co zrobić

Restart po 10 min gry, kurz, wolny wentylator: odłączyć od sieci → sprężone powietrze → CPU_FAN → nowa pasta → temperatura (HWMonitor).

### Pułapki na egzaminie

- Samowolny twardy reset — objaw **przegrzania CPU**, nie wirus.
- Na pamięci karty graficznej — **taśmą termoprzewodzącą**, nie pastą (pasta nie trzyma radiatora).
- Chłodzenie pasywne — **bez wentylatora**.

### Sprawdź się

**1.** Wentylator 4-pin vs 3-pin — różnica?

<details><summary>Odpowiedź</summary>4-pin ma przewód PWM (sygnał); 3-pin — obroty napięciem.</details>

**2.** Czym mocuje się radiatory na pamięci karty?

<details><summary>Odpowiedź</summary>Taśma termoprzewodząca.</details>

## Laptopy

### Prostymi słowami

To samo, ale ciasno i przylutowane; formaty: SO-DIMM, M.2, mSATA.

### Usterki i obsługa

- Kolory zniekształcone/brak koloru, paski → **taśma matrycy** (przeciera się w zawiasie pokrywy).
- Spuchnięte kondensatory w zasilaniu LCD → **inwerter i podświetlenie** (CCFL); bez inwertera ciemny ekran — obraz przy latarce.
- Nowy laptop: **bateria → zasilanie sieciowe → włączenie → instalacja systemu/sterowników**; drugi dysk → **mSATA / M.2**; RAM: **mata antystatyczna + opaska** (ESD).

### Przykład: po objawie znaleźć część

Brak czerwonego, obraz miga przy ruszaniu pokrywą → to, co się zgina: **taśma matrycy**.

### Pułapki na egzaminie

- Paski i znikający kolor — taśma matrycy, nie sterownik/karta graficzna (gdy zależy od położenia pokrywy).
- Ciemny ekran przy widocznym obrazie — podświetlenie/inwerter.
- Kolejność przygotowania: **najpierw bateria**, potem zasilanie sieciowe.
- Bez opaski i maty antystatycznej RAM się nie wymienia.

### Sprawdź się

**1.** Drugi dysk w laptopie z jedną zatoką 2,5"?

<details><summary>Odpowiedź</summary>W złącze mSATA lub M.2.</details>

**2.** Spuchnięte kondensatory w zasilaniu LCD — co uszkodzone?

<details><summary>Odpowiedź</summary>Inwerter i podświetlenie (lampy CCFL).</details>

## Diagnostyka i narzędzia

### Prostymi słowami

Dla każdego pomiaru swoje narzędzie.

### Narzędzia

| Narzędzie | Do czego |
|---|---|
| **multimetr / woltomierz** | napięcia zasilacza, diody, tranzystory, rezystory |
| **Watomierz** | **moc czynna** pobierana przez komputer |
| tester zasilacza ATX | sprawdzenie zasilacza |
| **oscyloskop** | kształt sygnałów (**wykres**) i napięcia |
| **Sonda logiczna** | stan wyjścia układu cyfrowego (słucha 0/1) |
| **impulsator** | podaje na wejście wysoki poziom/impulsy |
| karta POST | kody POST |
| lutownica + cyna + kalafonia | wymiana kondensatorów |
| **stacja lutownicza Hot Air** | wylut elementów **SMD** |
| pęseta | zworki, drobne elementy |
| wkrętak **Philips** (krzyżak), Torx (gwiazda) | śruby |
| sprężone powietrze, izopropanol | czyszczenie kurzu / optyki |

- **Multimetr** — **liczbę** (12,1 V), **oscyloskop** — **wykres**; **sonda logiczna** słucha, impulsator mówi; **Hot Air** — małe SMD.

### Elementy elektroniczne i ESD

- Elementy **czynne** — **tranzystor**, dioda; **bierne** — **kondensator (gromadzi ładunek, farad F)**, rezystor (Ω), cewka (H); fotodioda.
- Opakowanie w **metalizowaną folię** — ochrona przed **ładunkami elektrostatycznymi**. Złe napięcia → **puchnięcie kondensatorów**, restarty.

### Programy diagnostyczne

| Program | Przeznaczenie |
|---|---|
| **MemTest86** | błędy RAM |
| CPU-Z, **HWiNFO** | szczegóły o CPU (HWiNFO — najwięcej danych) |
| GPU-Z | karta graficzna |
| Everest / AIDA64, HWMonitor | temperatury, dane |
| **SuperPi** | wydajność (podkręconych) CPU — liczy π |
| HD Tune, CrystalDiskInfo, **Acronis Drive Monitor** | stan dysków (S.M.A.R.T.) |
| **Acronis True Image**, Clonezilla, `dd` | **obraz dysku** |
| **Recuva** | odzyskiwanie skasowanych plików |
| chkdsk (Win) / **fsck** (Linux) | **struktura logiczna** systemu plików, bad-sektory |

Linux: `lshw` — sprzęt; `lscpu` — CPU; `dmidecode` — BIOS; `hdparm -T /dev/sda` — szybkość dysku; `smartctl` — S.M.A.R.T.; `cat /proc/meminfo` — pamięć.

- Odzyskiwanie: **natychmiast przerwać zapis**, podłączyć do innego komputera; plik leży, dopóki nie nadpisany; **Formatowanie** i **zerowanie** — nieodwracalne.

### Przykład: jakie narzędzie wziąć

+12 V — **multimetr** (tester ATX); pobór — **watomierz**; wylut SMD — **stacja Hot Air**; pamięć — **MemTest86**; skasowane pliki — **Recuva**.

### Pułapki na egzaminie

- Kształt sygnału — **oscyloskop**, nie multimetr.
- Moc — **watomierz**, nie woltomierz (różnią się jedną literą).
- Kondensator — element **bierny**, tranzystor — **czynny**.
- chkdsk/fsck — **strukturę logiczną** systemu plików, nie „czyszczą wirusy”.
- Odzyskiwanie: **nie** formatować i **nie** instalować na tym samym dysku.

### Sprawdź się

**1.** Przyrząd na stan wyjścia układu cyfrowego?

<details><summary>Odpowiedź</summary>Sonda logiczna.</details>

**2.** Program do sprawdzenia błędów RAM?

<details><summary>Odpowiedź</summary>MemTest86.</details>

**3.** Jednostka pojemności kondensatora?

<details><summary>Odpowiedź</summary>Farad (F).</details>

## Częste pułapki na egzaminie

### Prostymi słowami

### Podsumowanie

- **PC3-16000** = 16 000 MB/s = **16 GB/s**, nie 16000 MHz.
- Kasowanie **ultrafioletem** — **EPROM**; elektrycznie — EEPROM.
- **Fragmentacja** — pliki na niesąsiadujących klastrach; defragmentacja — leczenie.
- **DDR4 = 1,2 V, DDR3L = 1,35 V, DDR3 = 1,5 V**; DDR — na obu zboczach.
- **CL** — czas dostępu; **MTBF nie wpływa na wydajność**.
- **RAID 0** — brak odporności; RAID 1 — replikacja; 3 dyski — **RAID 5**.
- PCIe — **szeregowa full duplex**; **PCI — równoległa 32 bit**; 4 GB/s w każdą stronę = **PCIe 1.0 x16**.
- eSATA/SATA — **bez zasilania** urządzenia zewnętrznego; IDE — z **Molex**.
- MBR — maks. **4 podstawowe** i 2 TB; 3 TB → **GPT**.
- AWARD **1 długi + 2 krótkie = karta graficzna**; CMOS checksum → bateria, DEL → BIOS.

### Sprawdź się

**1.** RAID 6 z 5 × 4 TB — użyteczne miejsce?

<details><summary>Odpowiedź</summary>(5 − 2) × 4 = 12 TB.</details>

**2.** Która magistrala przesyła 4 GB/s w każdą stronę: PCI, AGP czy PCIe 1.0 x16?

<details><summary>Odpowiedź</summary>PCIe 1.0 x16: 16 × 250 MB/s.</details>

**3.** Plik na niesąsiadujących klastrach — nazwa?

<details><summary>Odpowiedź</summary>Fragmentacja; leczy się defragmentacją (nie na SSD).</details>
