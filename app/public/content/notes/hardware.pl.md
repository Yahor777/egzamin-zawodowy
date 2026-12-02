# Sprzęt komputerowy

## Procesor (CPU)

### Prostymi słowami

Procesor wykonuje po kolei rozkazy programu: pobrać liczbę, dodać,
porównać, zapisać wynik.

### Z czego składa się procesor

| Blok | Polski termin | Co robi |
|---|---|---|
| **ALU** | jednostka arytmetyczno-logiczna | arytmetyka i logika |
| **FPU** | jednostka zmiennoprzecinkowa | liczby zmiennoprzecinkowe |
| IU / CU | układ sterowania (Instruction Unit) | **pobiera rozkazy z pamięci**, dekoduje, generuje sygnały sterowania |
| **Rejestry (rejestry)** | rejestry | najszybsze komórki z przerzutników (**przerzutniki typu D**, 1 bit) |
| **Rejestr flagowy (rejestr flagowy)** | rejestr stanu | flagi: znak, przeniesienie, zero, **parzystość** — po nich program decyduje, co dalej |
| **Pamięć podręczna (pamięć podręczna)** | cache L1/L2/L3 | bufor między wolnym RAM a szybkim CPU; L1 — **najkrótszy czas dostępu** |

### Architektura i technologie

- **CISC** — duża liczba złożonych rozkazów (x86); **RISC** — mało prostych (ARM, telefony).
- **Hyper-Threading** (Intel) — 1 fizyczny rdzeń = **dwa wątki jednocześnie** (2 rdzenie logiczne); nie dodaje fizycznych rdzeni.
- **Turbo Boost** (Intel) / Turbo Core / Precision Boost (AMD) — automatyczny wzrost częstotliwości, gdy pozwalają temperatura i zasilanie.
- Czas procesora procesom przydziela **system (system operacyjny)**, nie BIOS.
- `x2/4` = 2 rdzenie / 4 wątki; **TDP** (W) — ciepło do odprowadzenia.

### Jak czytać oznaczenie Intel

`i7-4790K`: pierwsza cyfra po myślniku **4 = generacja**; **K = odblokowany mnożnik (unlocked)** → overclocking; X/XE — ekstremalne; U/H — mobilne; T — energooszczędne.

```
i7 - 4 790 K
|    |  |  +- K: odblokowany
|    |  |     mnożnik
|    |  +---- numer modelu
|    +------- generacja
+------------ klasa i3/i5/i7/i9
```

**Mnożnik** × bazowa częstotliwość magistrali; „odblokowany" = można podnieść w BIOS (podkręcanie).

### Gniazda procesora

To samo gniazdo nie gwarantuje działania: potrzebna obsługa chipsetu
i BIOS płyty.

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

- **LGA** (Land Grid Array): płaskie pola pod CPU, **sprężyste styki — w gnieździe**; Intel. **PGA** (Pin Grid Array): **nóżki wystają z procesora** — stare AMD (AM5 to już LGA). Liczba w nazwie = liczba styków (LGA 1150 = 1150).
- Przed wymianą CPU (zwłaszcza w laptopie) **najpierw sprawdzić typ
  gniazda i specyfikację płyty głównej** (BIOS/chipset).
- Montaż LGA: dźwignia → ramka → CPU według klucza (trójkąt) →
  zamknąć → **pasta termoprzewodząca** → chłodzenie → wentylator do
  CPU_FAN. Pasta wypełnia mikro-nierówności; powietrze słabo przewodzi
  ciepło.

### Przykład: dobrać procesor do płyty

Płyta na chipsecie **B85**. Który CPU: i7-4790, FX-8300, Ryzen 5,
i5-7640X? B85 → gniazdo **LGA 1150** = Core i 4–5 gen (i7-4790: cyfra 4 = 4 gen); FX-8300 — AM3+; Ryzen — AM4/AM5; i5-7640X — LGA 2066. Odpowiedź: **i7-4790**.

### Pułapki na egzaminie

- Czas procesora procesom przydziela **system operacyjny**, nie BIOS.
- **K** = odblokowany mnożnik; pierwsza cyfra = **generacja**, nie
  liczba rdzeni.
- Hyper-Threading **nie** dodaje fizycznych rdzeni: 1 rdzeń, 2 wątki.
- L1 — najmniejsza, ale **najszybsza** cache, nie najwolniejsza.
- AM2+ wstecznie zgodny z AM2; gniazda Intel o różnych numerach
  niezgodne.

### Sprawdź się

**1.** Który blok procesora zabiera rozkazy z pamięci i dekoduje je?

<details><summary>Odpowiedź</summary>Układ sterowania (IU / CU, Instruction Unit). ALU tylko liczy.</details>

**2.** Co oznacza `i5-4690K`?

<details><summary>Odpowiedź</summary>Core i5, 4 generacja, K — odblokowany mnożnik, można podkręcać (overclocking).</details>

**3.** Płyta z gniazdem AM3+. Czy pasuje FX-6300?

<details><summary>Odpowiedź</summary>Tak, FX-6300 i FX-8300 — procesory pod AM3+.</details>

## Chipset i płyta główna

### Prostymi słowami

Płyta główna — „ulice" dla danych między CPU, RAM, dyskami i kartami; chipset — dyspozytor wymiany; format — rozmiar płyty.

### Chipset

- **Chipset** — wymiana danych CPU ↔ pozostałe elementy płyty. Klasycznie: **mostek północny (northbridge, MCH)** — CPU ↔ RAM ↔ magistrala karty graficznej (AGP/PCIe x16, szybkie); **mostek południowy (southbridge, ICH)** — SATA, USB, PCI, dźwięk, LAN (wolne). Teraz jeden PCH; kontroler pamięci w CPU.
- Przegrzanie chipsetu (kurz w radiatorze) → zawieszenia, restarty.

### Formaty płyt

| Format | Rozmiar |
|---|---|
| **ATX** | 305×244 mm |
| **microATX** | 244×244 mm |
| **mini-ITX** | 170×170 mm |

Do obudów **SFF** (Small Form Factor) — tylko **mini-ITX**.

### Złącza i karty na płycie

- **S/PDIF** — cyfrowe wyjście audio (optyczne Toslink).
- **PXE** (Preboot Execution Environment) — uruchamianie przez sieć (stacje bezdyskowe, WDS).
- Karta dźwiękowa: **DAC** (przetwornik cyfrowo-analogowy) — liczby → dźwięk, odtwarzanie MP3; ADC — odwrotnie (nagrywanie); DSP — obróbka dźwięku; GPU w karcie dźwiękowej nie ma.
- Karta graficzna: GPU — procesor graficzny; VRAM — pamięć (GDDR3/5/6, HBM); **RAMDAC** — cyfra → analog dla VGA; OpenGL/DirectX — API; **SLI** (NVIDIA) i **CrossFire(X)** (AMD) — połączenie **dwóch+ kart graficznych**.

### Przykład: wybrać płytę do obudowy

Obudowa SFF, miejsce ok. 18×18 cm: ATX (305) i microATX (244) > 180 mm → tylko **mini-ITX** (170×170 mm).

### Pułapki na egzaminie

- „CPU ↔ RAM ↔ karta graficzna" — **mostek północny**; USB, SATA,
  dźwięk — południowy.
- DAC — **odtwarzanie**, ADC — nagrywanie; „GPU w karcie dźwiękowej"
  — błąd.
- SLI — NVIDIA, CrossFire — AMD.
- PXE — uruchamianie **przez sieć**.

### Sprawdź się

**1.** Który element karty dźwiękowej jest potrzebny, by usłyszeć MP3?

<details><summary>Odpowiedź</summary>DAC — przetwornik cyfrowo-analogowy.</details>

**2.** Jaki format płyty jest potrzebny do obudowy SFF?

<details><summary>Odpowiedź</summary>mini-ITX, 170×170 mm.</details>

**3.** Co robi RAMDAC?

<details><summary>Odpowiedź</summary>Zamienia cyfrowy sygnał karty graficznej na analogowy dla monitora VGA.</details>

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

- **DDR** = Double Data Rate — dane na **obu zboczach taktu** (SDR — na jednym). Napięcie spada: 2,5 → 1,8 → 1,5 → 1,35 (**L** = Low voltage) → 1,2 → 1,1 V.
- **DIMM** — do komputera, **SO-DIMM** — krótki, do laptopa. Generacje **mechanicznie niezgodne** (**wcięcie (klucz)** w innym miejscu).

### Typy modułów i zasady montażu

- Laptop: **SO-DIMM**; wymiana DDR3-1066 1,5 V → można **DDR3-1333 SO-DIMM 1,5 V** (szybsza pracuje wolniej; odwrotnie — nie).
- **ECC** — korekcja błędów (serwery); **Registered / Load Reduced (LRDIMM)** — serwerowe z buforem. Płyta X99 z ECC → **DDR4-2133 ECC LRDIMM**.
- **Dual/Quad channel** — moduły w banku muszą być **jednakowe** (pojemność, częstotliwość, timingi); przepustowość ×2.
- Przed rozbudową: typ, max pojemność, liczba złączy, częstotliwości.

### Obliczenie przepustowości

Magistrala modułu = 64 bity = **8 bajtów** na przesłanie: `MB/s = MT/s × 8 B`.

- DDR3-1600: 1600 × 8 = 12 800 MB/s → **PC3-12800**.
- **PC3-16000** → 16 000 MB/s ≈ **16 GB/s** (DDR3-2000).
- DDR4-2133: 2133 × 8 ≈ 17 064 → PC4-17000. Dual channel: ×2.

Oznaczenie: **DDR3-1600** — częstotliwość (MT/s), **PC3-12800** — przepustowość (MB/s); PC3 = DDR3, PC4 = DDR4.

### Timingi

Zapis `CL-tRCD-tRP-tRAS`, np. 15-15-15-35.

- **CL (CAS Latency)** — **czas dostępu**: takty od polecenia odczytu do danych; mniej = szybciej.
- ns = CL / częstotliwość rzeczywista (= efektywna / 2): DDR4-2133 CL15 → 15 / 1066,5 MHz ≈ 14 ns.

### Hierarchia pamięci i ROM

- Szybkość: rejestry > **cache** > RAM > SSD > HDD.
- ROM → PROM (jednokrotny zapis) → **EPROM (kasowanie ultrafioletem, UV)** — przezroczyste okienko → EEPROM (elektrycznie) → Flash (BIOS).
- System 32-bit adresuje 2³² B = **4 GiB** → 8 GB **nie da przyrostu** na Windows 32-bit.
- Minimum Windows 7: 32-bit — **1 GB RAM**, 64-bit — 2 GB.

### Przykład: przeczytać naklejkę modułu

`8GB DDR4-2400 CL17 1.2V`: DDR4 — 288 styków, 1,2 V; 2400 MT/s × 8 B = 19 200 MB/s → PC4-19200; rzeczywista 1200 MHz; CL = 17/1200 ≈ 14 ns; dual channel 2 × 19 200 = 38 400 MB/s.

### Pułapki na egzaminie

- **PC3-16000** = 16 000 **MB/s** (≈ 16 GB/s), nie 16 000 MHz.
- DDR3 = 1,5 V, **DDR3L = 1,35 V**, **DDR4 = 1,2 V**.
- „Oba zbocza sygnału zegarowego" — **DDR**, nie SDR.
- **CL** = czas dostępu, nie częstotliwość ani pojemność.
- Kasowanie **ultrafioletem** — EPROM; elektrycznie — EEPROM.
- Windows 32-bit + 8 GB = widać ok. 4 GB.
- Płyta z ECC — moduł też **ECC**.

### Sprawdź się

**1.** Jaka jest przepustowość modułu DDR3-1333?

<details><summary>Odpowiedź</summary>1333 × 8 B ≈ 10 664 MB/s, czyli około PC3-10600.</details>

**2.** Jakie napięcie ma DDR3L?

<details><summary>Odpowiedź</summary>1,35 V (niskonapięciowa DDR3; zwykła DDR3 — 1,5 V).</details>

**3.** Którą pamięć kasuje się ultrafioletem?

<details><summary>Odpowiedź</summary>EPROM.</details>

## Magistrale rozszerzeń

### Prostymi słowami

**Równoległa** — wiele bitów naraz, ale zakłócenia; **Szeregowa** — bity pojedynczo, szybko i bez zakłóceń (PCIe, SATA, USB).

### Typy magistrali

| Magistrala | Typ | Parametry |
|---|---|---|
| ISA | równoległa | 16 bitów |
| **PCI 2.2** | **równoległa** | **32 bity**, 33 MHz, 133 MB/s |
| AGP | równoległa | tylko karta graficzna (przestarzała) |
| **PCI Express (PCIe)** | szeregowa, **full duplex**, x1/x4/x8/x16 | patrz niżej |

- **PCI**: 32 bity × 33 MHz ≈ 4 B × 33 mln = 133 MB/s, dzielona między karty.
- **PCI Express (PCIe)**: linia (lane) = dwie pary przewodów → **full duplex**; x16 = 16 linii.
- Na zdjęciu: x1 — krótkie, x16 — długie z zatrzaskiem; PCI — białe; AGP — brązowe, odsunięte od krawędzi.

### Szybkość PCIe

Przepustowość **na 1 linię w jedną stronę** (każda wersja ≈ ×2):

| Wersja | 1 linia |
|---|---|
| 1.0 | 250 MB/s |
| 2.0 | 500 MB/s |
| 3.0 | ≈ 1 GB/s |
| 4.0 | ≈ 2 GB/s |
| 5.0 | ≈ 4 GB/s |

**PCIe 1.0 x16** = 16 × 250 MB/s = **4 GB/s w każdą stronę** (= 2.0 x8
= 3.0 x4).

### Zastosowanie i zasilanie

- Karta graficzna → **PCIe x16**; karta przechwytywania wideo/tuner TV → PCIe/PCI.
- Zasilanie: złącze PCIe do 75 W; **6-pin PCI-E = +12 V na 3 liniach** (75 W); 8-pin = 150 W.
- Stary laptop: **PCMCIA (PC Card)**, ExpressCard.

### Przykład: ile energii ma karta graficzna

PCIe x16 + 6-pin + 8-pin = 75 + 75 + 150 = **300 W** maks.

### Pułapki na egzaminie

- **PCI — równoległa 32 bit**, nie szeregowa.
- **PCIe — szeregowa i full duplex**, nie half duplex.
- 4 GB/s w każdą stronę — **PCIe 1.0 x16** (lub 2.0 x8, 3.0 x4).
- Szybkość w tabeli — **na jedną linię i w jedną stronę**.
- AGP — tylko karta graficzna.

### Sprawdź się

**1.** Jaka jest szybkość PCIe 2.0 x4 w jedną stronę?

<details><summary>Odpowiedź</summary>4 × 500 MB/s = 2 GB/s.</details>

**2.** Ile bitów przesyła magistrala PCI 2.2 jednocześnie?

<details><summary>Odpowiedź</summary>32 bity — to magistrala równoległa.</details>

**3.** Ile linii +12 V jest w złączu 6-pin PCI-E?

<details><summary>Odpowiedź</summary>Trzy, złącze daje do 75 W.</details>

## Dyski i interfejsy (pamięci masowe)

### Prostymi słowami

Dysk — „szafa" na dane po wyłączeniu; interfejs decyduje o
szybkości.

### Interfejsy dysków

| Interfejs | Szybkość | Uwagi |
|---|---|---|
| PATA / IDE / **UDMA** | do 133 MB/s | **równoległy**; zasilanie **Molex** (4-pin, +5/+12 V); master/slave |
| SATA I / II / III | 1,5 / 3 / **6 Gb/s** (150/300/600 MB/s) | szeregowy; zasilanie SATA 15-pin (3,3/5/12 V) |
| **eSATA** | jak SATA | zewnętrzny, **bez zasilania** (eSATAp — z zasilaniem) |
| SATA Express | do 16 Gb/s | PCIe 2 linie |
| **M.2** | SATA **lub** PCIe/**NVMe** | SSD; NVMe po PCIe — najszybszy |
| **mSATA** | SATA | mały SSD w laptopie — **drugi dysk przy jednej zatoce HDD** |
| **SAS** | 6/12 Gb/s | serwery; kontroler SAS przyjmuje SATA, odwrotnie nie |
| SCSI | równoległa | magistrala z **terminatorem** na końcu |

- **IDE (PATA)**: taśma 40/80 żył, dwa dyski — **master** i **slave** (zworka).
- **SATA**: Gb/s → MB/s ÷ ~10: 6 Gb/s ≈ 600 MB/s.
- **eSATA** — tylko dane, **zasilania urządzeniu nie podaje**.
- **M.2** — forma złącza: w środku SATA albo NVMe po PCIe; **mSATA** — gdy **zatoka** 2,5" tylko jedna.

### Tryby i funkcje

- **AHCI** — tryb SATA z NCQ i hot-plug; zmiana AHCI → IDE po instalacji Windows → **BSOD/ciągły restart** (sterownik pod AHCI).
- **Hot plugging / hot swap** — wymiana dysku **przy włączonym zasilaniu**.
- Najszybszy SSD: **PCI Express (NVMe)**.

### HDD vs SSD

**HDD** — mechaniczny (talerze + głowice); **SSD** — flash, bez części
ruchomych.

- HDD: talerze, głowice, RPM (5400/7200/10k/15k), cache, czas dostępu. **MTBF** — niezawodność, **nie wpływa na wydajność**.
- Uszkodzenia mechaniczne/powierzchni — typowe dla **HDD**; stukanie + wolna praca → kopia i **wymienić dysk**.
- **S.M.A.R.T.** — samodiagnostyka **dysków**: błędy, przeniesione sektory, temperatura. Formatowanie niskopoziomowe robi **producent**.
- SSD: NAND (SLC/MLC/TLC/QLC — bity w komórce), TRIM; **nie defragmentować**.
- **Fragmentacja** — pliki na **niesąsiadujących klastrach**; **defragmentacja** — uporządkowanie → przyspieszenie.

### Klastry (jednostka alokacji)

`klastry = ⌈rozmiar / klaster⌉` (zaokrąglenie w górę).

- 2570 B przy 1024 B → ⌈2,51⌉ = 3 klastry = 3072 B.
- Dla 100 000 plików po 2570 B: klaster 2048 → 2×2048 = 4096 B/plik; **3072 → 3072 B/plik (minimum)**; 4096 → 4096; 8192 → 8192. Najlepszy klaster — minimalne „puste miejsce".

### Nośniki optyczne (szybkość 1x)

„52x" = krotność bazowej 1x.

| | 1x | Pojemność |
|---|---|---|
| CD | 150 kB/s | 700 MB |
| DVD | 1350 kB/s | 4,7 GB (DL 8,5) |
| **Blu-ray** | **4,5 MB/s** | 25 GB (DL 50) |

DL (Dual Layer) — dwie warstwy. CD 52x = 52 × 150 kB/s = 7800 kB/s.

### Partycje

- **MBR**: maks. **4 partycje podstawowe** (lub 3 podstawowe + 1 rozszerzona z logicznymi); maks. partycja/dysk **2 TB**; rozszerzona tylko jedna.
- **GPT** (GUID): do 128 partycji, **partycje > 2 TB** (dysk 3 TB, 8 TB = 2×4 TB → GPT), UEFI.
- Konwersja GPT ↔ MBR: **diskpart** (`convert gpt`/`convert mbr` po `clean`); `clean` usuwa wszystkie partycje → najpierw kopia danych.

```
diskpart
list disk
select disk 1
clean
convert gpt
```

### Przykład: wybrać interfejs i tablicę partycji

Laptop: jedna zatoka 2,5", drugi szybki dysk 4 TB.

1. Zatoka zajęta → **M.2 (NVMe)** lub **mSATA**; szybciej M.2 NVMe.
2. 4 TB > 2 TB → **GPT**.

### Pułapki na egzaminie

- **IDE/PATA — równoległy**, Molex; SATA — szeregowy.
- **eSATA nie daje zasilania** (tylko eSATAp).
- SATA III = 6 **Gb/s** (≈ 600 MB/s) — bity vs bajty.
- MTBF — niezawodność, **nie szybkość**.
- SSD **nie defragmentuje się**.
- MBR: maks. 4 podstawowe, rozszerzona tylko jedna; > 2 TB → GPT.
- Formatowanie niskopoziomowe — producent, nie użytkownik.

### Sprawdź się

**1.** Ile miejsca zajmie plik 5000 B przy klastrze 4096 B?

<details><summary>Odpowiedź</summary>⌈5000 / 4096⌉ = 2 klastry = 8192 B.</details>

**2.** Czy na MBR można utworzyć 2 podstawowe i 2 rozszerzone partycje?

<details><summary>Odpowiedź</summary>Nie. Partycja rozszerzona może być tylko jedna; maksymalnie 4 podstawowe lub 3 podstawowe + 1 rozszerzona.</details>

**3.** Po zmianie trybu SATA z AHCI na IDE Windows pada z BSOD. Dlaczego?

<details><summary>Odpowiedź</summary>Windows był instalowany ze sterownikiem AHCI i w trybie IDE nie widzi dysku rozruchowego. Trzeba wrócić do AHCI.</details>

## RAID (macierze dyskowe)

### Prostymi słowami

RAID — kilka dysków jako jeden: dla szybkości (RAID 0), niezawodności
(RAID 1) lub z informacją kontrolną do odtworzenia danych (RAID 5, 6).

### Poziomy RAID

| Poziom | Min. dysków | Pojemność | Przetrwa awarię |
|---|---|---|---|
| **RAID 0** | 2 | n × C | **nie** — awaria 1 dysku = utrata wszystkich danych |
| **RAID 1** | 2 | C (n/2 przy 2) | 1 dysku |
| **RAID 5** | **3** | (n − 1) × C | 1 dysku |
| RAID 6 | 4 | (n − 2) × C | 2 dysków |
| RAID 10 (1+0) | 4 | n/2 × C | 1 w każdej parze lustrzanej |

- **RAID 0** — striping (paskowanie): plik cięty na paski na wszystkie dyski; szybko, bez ochrony.
- **RAID 1** — **mirroring, replikacja**: wszystkie dyski to samo; niezawodność + szybszy odczyt (z obu naraz).
- **RAID 5** — striping + rozproszona parzystość: suma kontrolna → odtworzenie danych jednego zmarłego dysku.
- **RAID 6** — podwójna parzystość → znosi awarię dwóch dysków; **RAID 10** — lustra + striping.

### Obliczenia

C — pojemność najmniejszego dysku (nadmiar na dużym się nie używa;
RAID 1 z 1 TB i 2 TB → 1 TB).

- RAID 5 z 4 × 2 TB: (4 − 1) × 2 = **6 TB**.
- RAID 1 z 2 × 1 TB: **1 TB**.
- RAID 0 z 3 × 500 GB: **1,5 TB**, bez ochrony.
- RAID 6 z 5 × 4 TB: (5 − 2) × 4 = **12 TB**.

### Wybór poziomu

- Dokładnie 3 dyski + maksimum bezpieczeństwa → **RAID 5** (nie traci danych przy awarii jednego HDD).
- RAID ≠ kopia zapasowa: nie chroni przed skasowaniem, wirusem szyfrującym, pożarem.

### Pułapki na egzaminie

- **RAID 0 nie daje odporności na awarie**.
- RAID 1 = mirroring = **replikacja**; striping — RAID 0.
- RAID 5 — **minimum 3** dyski.
- Pojemność po **najmniejszym** dysku.
- „RAID = backup niepotrzebny" — błędnie.

### Sprawdź się

**1.** Ile użytecznego miejsca da RAID 5 z 3 dysków po 4 TB?

<details><summary>Odpowiedź</summary>(3 − 1) × 4 = 8 TB.</details>

**2.** Jaki RAID wybrać dla 2 dysków, gdy ważna jest niezawodność?

<details><summary>Odpowiedź</summary>RAID 1 (mirroring) — dane na obu dyskach.</details>

**3.** RAID 0 z 2 dysków, jeden się zepsuł. Co z danymi?

<details><summary>Odpowiedź</summary>Utracone wszystkie dane: każdy plik był pocięty między dwa dyski.</details>

## BIOS / UEFI / POST

### Prostymi słowami

BIOS — program na płycie głównej: budzi się pierwszy, sprawdza sprzęt
(POST), przekazuje sterowanie programowi rozruchowemu systemu.

### BIOS, CMOS i UEFI

- **BIOS** — w pamięci Flash/EEPROM; ustawienia (data, kolejność bootowania) w **CMOS** zasilanym **baterią CR2032**.
- **UEFI** — następca: GPT, Secure Boot, interfejs graficzny, mysz.
- **POST** (Power-On Self Test) — samotest: procesor, pamięć, karta
  graficzna, klawiatura.
- `CMOS checksum error – press F1 to continue, DEL to setup` →
  **DEL = wejście do BIOS (Setup)**; przyczyna — słaba bateria →
  **wymienić baterię** (lub płytę).

### Zasilanie i zasoby

- **ACPI** (Advanced Configuration and Power Interface) — **zaawansowany interfejs zarządzania konfiguracją i energią**: S0 — praca; S3 — sleep (Suspend to RAM, **stan wstrzymania**); S4 — **hibernacja** (`hiberfil.sys`) — RAM na dysk; S5 — wyłączenie.
- **Plug and Play** — wykrycie urządzenia + automatyczny przydział zasobów (IRQ, DMA, I/O).

### Programy rozruchowe

- **GRUB, LILO** (Linux), **NTLDR** (XP), BOOTMGR (Vista+).
- Bootstrap loader znajduje MBR i ładuje system z aktywnej partycji.

```
Zasilanie -> POST -> BIOS/UEFI
  -> MBR/GPT -> program rozruchowy
  -> jądro systemu
```

### Sygnały i komunikaty POST

Gdy nie ma obrazu, BIOS mówi dźwiękami (sygnały dźwiękowe).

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

**Karta diagnostyczna POST** (PCI/PCIe) — kody POST na wyświetlaczu.

### Przykład: diagnostyka po komunikacie

`CMOS checksum error` + zegar resetuje się do 2010 roku → ustawienia gubią się przy wyłączeniu = zasilanie CMOS: wymienić baterię CR2032 → **DEL** → data i kolejność bootowania → zapisać.

### Pułapki na egzaminie

- AWARD **1 długi + 2 krótkie = karta graficzna**, nie RAM.
- `CMOS checksum error` — bateria, nie dysk; **DEL** — Setup,
  F1 — kontynuuj.
- Hibernacja (S4) — RAM **na dysk** (`hiberfil.sys`); sleep (S3) —
  dane w RAM.
- ACPI — zarządzanie energią i konfiguracją.
- GRUB i LILO — programy rozruchowe **Linuksa**; NTLDR — Windows XP.

### Sprawdź się

**1.** Co znaczy komunikat `KB/Interface error`?

<details><summary>Odpowiedź</summary>Błąd kontrolera klawiatury.</details>

**2.** W jakim stanie ACPI zawartość RAM zapisuje się na dysk?

<details><summary>Odpowiedź</summary>S4 — hibernacja, plik hiberfil.sys.</details>

**3.** Co oznacza `Non-system disk or disk error`?

<details><summary>Odpowiedź</summary>Uruchamianie idzie z nośnika bez systemu (np. dyskietka lub pendrive); trzeba wyjąć nośnik lub poprawić kolejność bootowania.</details>

## Zasilacz

### Prostymi słowami

Zasilacz zamienia 230 V AC na stałe 12, 5 i 3,3 V; słaby lub wadliwy
→ zawieszenia i restarty.

### Złącza

| Złącze | Przeznaczenie |
|---|---|
| ATX 20+4 pin | płyta główna |
| **ATX12V 4/8-pin (EPS)** | **zasilanie procesora** |
| PCI-E 6/8 pin | karta graficzna (+12 V) |
| SATA 15-pin | dyski SATA, napędy |
| **Molex** 4-pin | **dyski IDE**, stare napędy, wentylatory |
| **Berg** | stacja dyskietek FDD |

**ATX 24-pin** — najszersze, na płytę; **4/8-pin ATX12V (EPS)** — kwadratowe przy gnieździe CPU; **PCI-E 6/8-pin** podobne do EPS, ale inne (nie mylić); SATA — płaskie „L"; Molex — 4 okrągłe styki.

### Napięcia i kolory przewodów

- **+3,3 V (pomarańcz.), +5 V (czerw.), +12 V (żółty), −12 V
  (niebieski), +5 VSB (fiolet., standby), PS_ON (zielony), PWR_OK
  (szary), GND (czarny)**.
- **+5 VSB** — jest przy wyłączonym komputerze: przycisk, Wake-on-LAN. **PS_ON** (zielony) — zwarty z masą włącza zasilacz bez płyty. **PWR_OK** (szary) — „zasilanie w normie".

### Zabezpieczenia i sprawność

- OVP (przepięcie), UVP (zbyt niskie napięcie), OCP (przeciążenie prądowe), OPP (moc), SCP (zwarcie), **OTP — przegrzanie (Over Temperature Protection)**. O — Over, U — Under, V — Voltage, C — Current, P — Power, T — Temperature, SC — Short Circuit.
- 80 PLUS — sprawność ≥ 80 %.
- Liniowy zasilacz: transformator → prostownik → filtr → **stabilizator (regulator) napięcia DC**; w komputerach — zasilacz impulsowy.

### Obliczenie mocy

- `P = U × I`; 1 W = 1 J / 1 s; **450 W = 0,45 kW**.
- Moc znamionowa: suma linii z uwzględnieniem combined, nie proste U×I wszystkich wierszy.

```
+12 V : 12 × 30   = 360 W
+5 V  : 5 × 20    = 100 W \ combined
+3,3 V: 3,3 × 20  =  66 W / = 120 W
+5VSB : 5 × 2,5   = 12,5 W
Razem : 360+120+12,5 = 492,5 W
```

Dlaczego nie 538,5 W: +5 V i +3,3 V dzielą wspólną część (combined ≤ 120 W).

- Dobór: suma poboru + zapas ~20–30%; mocna nowa karta graficzna → często **trzeba wymienić zasilacz**. Bez zasilacza i wentylatora CPU zestaw niekompletny.

### Przykład: czy zasilacz wystarczy

95 W + 220 W + 50 W + 35 W = 400 W; zapas 25 % → 400 × 1,25 = 500 W → potrzebny **500 W**; 450 W (0,45 kW) — za mało.

### Pułapki na egzaminie

- Procesor — **ATX12V 4/8-pin (EPS)**, nie Molex i nie PCI-E.
- Dysk IDE — **Molex**, SATA — SATA 15-pin, FDD — Berg.
- Żółty = +12 V, czerwony = +5 V, pomarańczowy = +3,3 V.
- **OTP — przegrzanie**, OCP — prąd, OVP — napięcie.
- 450 W = **0,45 kW**, nie 4,5 kW.
- Moc zasilacza ≠ prosta suma wierszy tabeli — combined.

### Sprawdź się

**1.** Jakiego koloru jest przewód +12 V?

<details><summary>Odpowiedź</summary>Żółty.</details>

**2.** Jak nazywa się zabezpieczenie zasilacza przed przegrzaniem?

<details><summary>Odpowiedź</summary>OTP — Over Temperature Protection.</details>

**3.** Linia +12 V 25 A. Jaka moc?

<details><summary>Odpowiedź</summary>P = U × I = 12 × 25 = 300 W.</details>

## Chłodzenie

### Prostymi słowami

Radiator zabiera ciepło, wentylator je zdmuchuje; kurz działa jak koc.

### Rodzaje i części

- **Pasywne** — radiator, heatpipe (rurka z cieczą), bez
  wentylatora.
- **Aktywne** — radiator + wentylator; **Wodne** — ciecz przez blok
  na CPU i radiator.
- Wentylatory: 3-pin (obroty przez napięcie), **4-pin PWM** — czwarty przewód = sygnał PWM.
- Radiatory na pamięci karty graficznej → **taśma termoprzewodząca** (termotaśma): przewodzi ciepło i przykleja.

### Objawy przegrzania

- Przegrzanie CPU → **samowolny twardy reset**.
- Przegrzanie karty graficznej → wentylator i kurz (artefakty, wywalenie gier).

### Przykład: co zrobić

Restart po 10 min gry, kurz, wentylator CPU wolny: wyłączyć i odłączyć od sieci → przedmuchać sprężonym powietrzem → sprawdzić złącze CPU_FAN → wymienić pastę → temperatura (HWMonitor).

### Pułapki na egzaminie

- Samowolny twardy reset — **przegrzania CPU**, nie wirus.
- Na pamięci karty graficznej — **taśmą termoprzewodzącą**, nie
  pastą.
- Chłodzenie pasywne — **bez wentylatora**.

### Sprawdź się

**1.** Czym różni się wentylator 4-pin od 3-pin?

<details><summary>Odpowiedź</summary>W 4-pin jest przewód PWM — obroty reguluje się sygnałem, a w 3-pin — zmianą napięcia.</details>

**2.** Czym mocuje się radiatory na pamięci karty graficznej?

<details><summary>Odpowiedź</summary>Taśma termoprzewodząca.</details>

## Laptopy

### Prostymi słowami

To samo co w komputerze, ale ciasno i często przylutowane; do
rozbudowy małe formaty: SO-DIMM, M.2, mSATA.

### Usterki i obsługa

- Kolory zniekształcone/brak koloru, paski → **taśma matrycy** (przeciera się w zawiasie pokrywy).
- Spuchnięte kondensatory w zasilaniu LCD → uszkodzenie **inwertera i podświetlenia** (CCFL); bez inwertera ekran ciemny, obraz widać przy latarce.
- Przygotowanie nowego laptopa: **bateria → zasilanie sieciowe → włączenie → instalacja systemu/sterowników**.
- Drugi dysk przy jednej zatoce → **mSATA / M.2**.
- Wymiana RAM: **mata antystatyczna (uziemiona) + opaska na nadgarstek** (ESD).

### Przykład: po objawie znaleźć część

Brak czerwonego, obraz miga przy ruszaniu pokrywą → problem w tym, co
się zgina: **taśma matrycy**.

### Pułapki na egzaminie

- Paski i znikający kolor — taśma matrycy, nie sterownik/karta
  graficzna (gdy zależy od położenia pokrywy).
- Ciemny ekran przy widocznym obrazie — podświetlenie/inwerter.
- Kolejność: **najpierw bateria**, potem zasilanie sieciowe.
- Bez opaski i maty antystatycznej RAM się nie wymienia.

### Sprawdź się

**1.** Gdzie wstawić drugi dysk w laptopie z jedną zatoką 2,5"?

<details><summary>Odpowiedź</summary>W złącze mSATA lub M.2.</details>

**2.** Spuchnięte kondensatory w obwodzie zasilania LCD — co jest uszkodzone?

<details><summary>Odpowiedź</summary>Inwerter i podświetlenie (lampy CCFL).</details>

## Diagnostyka i narzędzia

### Prostymi słowami

Dla każdego pomiaru swoje narzędzie — egzamin sprawdza, czy wiesz
które.

### Narzędzia

| Narzędzie | Do czego |
|---|---|
| **multimetr / woltomierz** | napięcia zasilacza, diody, tranzystory, rezystory |
| **Watomierz** | **moc czynna** pobierana przez komputer |
| tester zasilacza ATX | sprawdzenie zasilacza |
| **oscyloskop** | kształt sygnałów (**wykres**) i napięcia |
| **Sonda logiczna** | stan wyjścia układu cyfrowego (słucha 0/1) |
| **impulsator** | podaje na wejście układu wysoki poziom/impulsy |
| karta POST | kody POST |
| lutownica + cyna + kalafonia | wymiana kondensatorów |
| **stacja lutownicza Hot Air** | wylut elementów **SMD** |
| pęseta | zworki, drobne elementy |
| wkrętak **Philips** (krzyżak), Torx (gwiazda) | śruby |
| sprężone powietrze, izopropanol | czyszczenie kurzu / optyki |

- **Multimetr** — **liczbę** (12,1 V), **oscyloskop** — **wykres** w czasie; **sonda logiczna** słucha, impulsator mówi. **Hot Air** — małe SMD; kalafonia czyści miejsce lutowania.

### Elementy elektroniczne i ESD

- Elementy **czynne** — **tranzystor**, dioda (wzmacniają/przełączają); **bierne** — **kondensator (gromadzi ładunek, farad F)**, rezystor (Ω), cewka (H, indukcyjność); fotodioda.
- Opakowanie w **metalizowaną folię** — ochrona przed **ładunkami elektrostatycznymi**.
- Nieprawidłowe napięcia → **puchnięcie kondensatorów** (wypukła/pęknięta „pokrywka"), zawieszenia, restarty.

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

Linux:

| Polecenie | Co pokazuje |
|---|---|
| `lshw` | cały sprzęt |
| `lscpu` | procesor |
| `dmidecode` | dane BIOS |
| `hdparm -T /dev/sda` | szybkość dysku |
| `smartctl` | S.M.A.R.T. |
| `cat /proc/meminfo` | pamięć |

- Odzyskiwanie skasowanych danych: **natychmiast przerwać zapis na dysk**, podłączyć dysk do innego komputera; plik leży, dopóki miejsce nie zostanie nadpisane.
- **Formatowanie** przy uszkodzonym systemie plików, zwłaszcza **zerowanie** — nieodwracalne.

### Przykład: jakie narzędzie wziąć

1. +12 V z zasilacza — **multimetr** (lub tester ATX).
2. Pobór energii — **watomierz**.
3. Wylut SMD — **stacja Hot Air**.
4. Zawieszenia, podejrzenie pamięci — **MemTest86**.
5. Skasowane zdjęcia — przerwać zapis, **Recuva** z innego komputera.

### Pułapki na egzaminie

- Kształt sygnału — **oscyloskop**, nie multimetr.
- Moc — **watomierz**, nie woltomierz.
- Kondensator — **bierny**, tranzystor — **czynny**.
- chkdsk/fsck — **strukturę logiczną** systemu plików.
- Odzyskiwanie: **nie** formatować i **nie** instalować na tym samym
  dysku.

### Sprawdź się

**1.** Który przyrząd pokazuje stan wyjścia układu cyfrowego?

<details><summary>Odpowiedź</summary>Sonda logiczna.</details>

**2.** Którym programem sprawdzić błędy pamięci operacyjnej?

<details><summary>Odpowiedź</summary>MemTest86.</details>

**3.** Jednostka pojemności kondensatora?

<details><summary>Odpowiedź</summary>Farad (F); kondensator gromadzi ładunek.</details>

## Częste pułapki na egzaminie

### Prostymi słowami

Podsumowanie najczęstszych błędów — sprawdź, czy umiesz wyjaśnić
każdy punkt słowami „ponieważ…".

### Podsumowanie

- **PC3-16000** = 16 000 MB/s = **16 GB/s**, a nie 16000 MHz.
- Kasowanie **ultrafioletem** — **EPROM**, elektrycznie — EEPROM.
- Pliki na niesąsiadujących klastrach — **fragmentacja**;
  **defragmentacja** — leczenie.
- **DDR4 = 1,2 V, DDR3L = 1,35 V, DDR3 = 1,5 V**; DDR — oba zbocza.
- **CL** — czas dostępu; **MTBF nie wpływa na wydajność**.
- **RAID 0** — brak odporności; RAID 1 — replikacja; 3 dyski —
  **RAID 5**.
- PCIe — **szeregowa full duplex**; **PCI — równoległa 32 bit**;
  4 GB/s w każdą stronę = **PCIe 1.0 x16**.
- eSATA/SATA — dane **bez zasilania**; IDE zasilane z **Molex**.
- MBR — maks. **4 podstawowe** i 2 TB; partycja 3 TB → **GPT**.
- AWARD **1 długi + 2 krótkie = karta graficzna**; CMOS checksum →
  bateria, DEL → BIOS.

### Sprawdź się

**1.** Ile użytecznego miejsca ma RAID 6 z 5 dysków po 4 TB?

<details><summary>Odpowiedź</summary>(5 − 2) × 4 = 12 TB.</details>

**2.** Która magistrala przesyła 4 GB/s w każdą stronę: PCI, AGP czy PCIe 1.0 x16?

<details><summary>Odpowiedź</summary>PCIe 1.0 x16: 16 × 250 MB/s.</details>

**3.** Jak nazywa się rozmieszczenie pliku na niesąsiadujących klastrach?

<details><summary>Odpowiedź</summary>Fragmentacja; leczy się defragmentacją (nie na SSD).</details>
