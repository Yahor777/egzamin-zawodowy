# Sprzęt komputerowy

Ten skrypt to lekcja o „sprzęcie” komputera. W każdej sekcji najpierw
jest wyjaśnienie prostymi słowami, potem fakty z komentarzem „dlaczego
tak”, przykład z obliczeniem lub doborem części, typowe pułapki
egzaminacyjne i kilka pytań do samosprawdzenia (odpowiedź ukryta —
kliknij „Odpowiedź”).

## Procesor (CPU)

### Prostymi słowami

Procesor to „mózg” komputera, który po kolei wykonuje rozkazy
programu: wziąć liczbę, dodać, porównać, zapisać wynik. Wyobraź sobie
kucharza w kuchni: przepis to program, każda linia przepisu to rozkaz.
Kucharz czyta linię, rozumie ją i wykonuje. Im szybszy kucharz i im
więcej ma rąk (jąder), tym szybciej gotowy obiad.

### Z czego składa się procesor

| Blok | Polski termin | Co robi |
|---|---|---|
| ALU | jednostka arytmetyczno-logiczna | arytmetyka i logika |
| FPU | jednostka zmiennoprzecinkowa | operacje na liczbach zmiennoprzecinkowych |
| IU / CU | układ sterowania (Instruction Unit) | **pobiera rozkazy z pamięci**, dekoduje, generuje sygnały sterowania |
| Rejestry | rejestry | szybkie komórki z przerzutników (przerzutniki typu D) |
| Rejestr flagowy | rejestr flagowy (stanu) | flagi: znak, przeniesienie, zero, **parzystość** |
| Pamięć podręczna | pamięć podręczna (cache L1/L2/L3) | bufor między wolnym RAM a szybkim CPU; L1 — **najkrótszy czas dostępu** |

Jak to się łączy:

- **Układ sterowania (CU)** — „szef”. On **pobiera rozkazy z pamięci**
  (zabiera rozkazy z pamięci), odszyfrowuje je i wydaje polecenia
  innym blokom. Jeśli w pytaniu pytają, który blok „pobiera rozkazy” —
  to układ sterowania, a nie ALU.
- **ALU** liczy liczby całkowite i wykonuje operacje logiczne (AND,
  OR, porównanie). **FPU** — osobny „kalkulator” dla liczb ułamkowych
  (liczby zmiennoprzecinkowe).
- **Rejestry (rejestry)** — kilka komórek wprost wewnątrz CPU,
  najszybsze w komputerze. Fizycznie zbudowane z przerzutników
  (**przerzutniki typu D**) — elementów przechowujących jeden bit.
- **Rejestr flagowy (rejestr flagowy)** zapamiętuje „jak poszła”
  ostatnia operacja: wynik ujemny (znak), było przeniesienie, wynik
  zero, parzystość (**parzystość**). Po flagach program decyduje, co
  dalej.
- **Pamięć podręczna (pamięć podręczna)** — mała szybka pamięć przy
  rdzeniu. RAM dla procesora jest za wolny, dlatego często potrzebne
  dane leżą w pamięci podręcznej. **L1** — najbliżej rdzenia, dlatego
  ma **najkrótszy czas dostępu**; L2 i L3 są większe, ale wolniejsze.

### Architektura i technologie

- **CISC** — dużo złożonych rozkazów (duża liczba rozkazów, x86);
  **RISC** — mało prostych rozkazów (ARM).
  Dlaczego ważne: w pytaniu „duża liczba rozkazów” — odpowiedź CISC.
  Procesory ARM w telefonach — RISC.
- **Hyper-Threading** (Intel) — jeden fizyczny rdzeń wykonuje **dwa
  wątki jednocześnie** (2 rdzenie logiczne). Rdzeń często czeka na
  dane; drugi wątek w tym czasie używa wolne bloki.
- **Turbo Boost** (Intel) / Turbo Core / Precision Boost (AMD) —
  automatyczne podnoszenie częstotliwości przy obciążeniu, jeśli
  pozwalają temperatura i zasilanie.
- Kwotę czasu procesora procesom przydziela **system (system
  operacyjny)**, nie BIOS. To planista systemu decyduje, ile czasu
  dostanie który program.
- `x2/4` w opisie CPU = 2 rdzenie / 4 wątki. **TDP** (W) —
  wydzielanie ciepła: ile ciepła ma odprowadzić chłodzenie.

### Jak czytać oznaczenie Intel

Oznaczenie Intel: `i7-4790K` → pierwsza cyfra po myślniku **4 =
generacja**; przyrostek **K = odblokowany mnożnik (unlocked)** →
podkręcanie (overclocking); X/XE — ekstremalne; U/H — mobilne; T —
energooszczędne.

```
i7 - 4 790 K
|    |  |  +- K: odblokowany mnożnik
|    |  +---- numer modelu
|    +------- 4 = generacja (4 gen.)
+------------ klasa: i3/i5/i7/i9
```

Mnożnik (mnożnik) — liczba, przez którą mnoży się bazowa częstotliwość
magistrali. „Odblokowany” znaczy, że można go podnieść w BIOS — to
właśnie jest podkręcanie.

### Gniazda procesora

Gniazdo — to złącze na płycie głównej, w które wkłada się procesor.
Procesor pasuje tylko do swojego gniazda, jak wtyczka do swojego
gniazdka. Ale nawet takie samo gniazdo nie gwarantuje działania:
potrzebna obsługa chipsetu i BIOS płyty.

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

Jak rozpoznać na zdjęciu:

- **LGA** (Land Grid Array): pod procesorem płaskie złote pola, a
  **sprężyste styki — w gnieździe** na płycie. Typowe dla Intel.
- **PGA** (Pin Grid Array): **nóżki wystają z procesora**, w gnieździe
  — dziurki. Typowe dla starych AMD (AM2, AM3+, AM4). AM5 to już LGA.
- Liczba w nazwie LGA to liczba styków: LGA 1150 = 1150.

Kolejność działań:

- Przed wymianą CPU (zwłaszcza w laptopie) **najpierw sprawdzić typ
  gniazda i specyfikację płyty głównej** (obsługa BIOS/chipset).
- Montaż LGA: otworzyć dźwignię → ramkę → włożyć CPU według klucza
  (trójkąt) → zamknąć → **pasta termoprzewodząca** → chłodzenie →
  podłączyć wentylator do CPU_FAN.
  Pasta wypełnia mikroskopijne nierówności między procesorem a
  radiatorem, inaczej zostaje tam powietrze, a ono słabo przewodzi
  ciepło.

### Przykład: dobrać procesor do płyty

Płyta na chipsecie **B85**. Który procesor pasuje: i7-4790, FX-8300,
Ryzen 5 czy i5-7640X?

1. B85 — chipset dla gniazda **LGA 1150** (patrz tabela).
2. LGA 1150 = Core i 4–5 generacji. i7-4790: pierwsza cyfra 4 — 4
   generacja.
3. FX-8300 — AMD, AM3+; Ryzen — AM4/AM5; i5-7640X — LGA 2066.

Odpowiedź: **i7-4790**.

### Pułapki na egzaminie

- „Kto przydziela czas procesora procesom?” — nie BIOS i nie sam
  procesor, a **system operacyjny**.
- Litera **K** — nie „kompaktowy” i nie „z grafiką”, a **odblokowany
  mnożnik**. Pierwsza cyfra numeru — **generacja**, a nie liczba
  rdzeni.
- Hyper-Threading **nie** dodaje fizycznych rdzeni: rdzeń jeden,
  wątki dwa.
- L1 — najmniejsza, ale **najszybsza** pamięć podręczna, a nie
  najwolniejsza.
- AM2+ wstecznie zgodny z AM2, ale gniazda Intel o różnych numerach
  nie są ze sobą zgodne.

### Sprawdź się

**1.** Który blok procesora zabiera rozkazy z pamięci i dekoduje je?

<details><summary>Odpowiedź</summary>Układ sterowania (IU / CU, Instruction Unit). ALU tylko liczy.</details>

**2.** Co oznacza `i5-4690K`?

<details><summary>Odpowiedź</summary>Core i5, 4 generacja, K — odblokowany mnożnik, można podkręcać (overclocking).</details>

**3.** Płyta z gniazdem AM3+. Czy pasuje FX-6300?

<details><summary>Odpowiedź</summary>Tak, FX-6300 i FX-8300 — procesory pod AM3+.</details>

## Chipset i płyta główna

### Prostymi słowami

Płyta główna — to „ulice miasta”, po których jeżdżą dane między
procesorem, pamięcią, dyskami i kartami. Chipset — „dyspozytor
skrzyżowań”: decyduje, kto z kim i jak wymienia dane. Format — to
po prostu rozmiar płyty i rozmieszczenie otworów montażowych, od
niego zależy, do jakiej obudowy wejdzie.

### Chipset

- **Chipset** — odpowiada za wymianę danych CPU ↔ pozostałe elementy
  płyty.
- Klasycznie były dwa układy:
  - **mostek północny (northbridge, MCH)** — CPU ↔ RAM ↔ magistrala
    karty graficznej (AGP/PCIe x16). To szybkie urządzenia, dlatego
    most bliżej CPU („na północy” płyty, u góry).
  - **mostek południowy (southbridge, ICH)** — SATA, USB, PCI,
    dźwięk, LAN. To wolne urządzenia, most niżej („na południu”).
- Teraz — jeden PCH; kontroler pamięci w CPU. Mostek północny
  „przeprowadził się” do środka procesora, a resztę połączono w jeden
  układ.
- Przegrzanie chipsetu → zawieszenia i restarty. Chipset jest zwykle
  pod małym radiatorem; jeśli radiator zapchany kurzem — komputer
  działa niestabilnie.

### Formaty płyt

| Format | Rozmiar |
|---|---|
| **ATX** | 305×244 mm |
| **microATX** | 244×244 mm |
| **mini-ITX** | 170×170 mm |

Płyta **mini-ITX** jest konieczna dla małych obudów **SFF** (Small
Form Factor): ATX tam fizycznie nie wejdzie.
Łatwo zapamiętać: ATX i microATX mają wspólny bok 244 mm, a microATX —
kwadrat.

### Złącza i karty na płycie

- **S/PDIF** — cyfrowe wyjście audio (cyfrowe złącze audio). Często
  optyczne (Toslink) z czerwonym światełkiem. Dźwięk idzie w postaci
  cyfr do wzmacniacza zewnętrznego.
- **PXE** (Preboot Execution Environment) — uruchamianie przez sieć
  (stacje bezdyskowe, WDS). Karta sieciowa sama pobiera program
  rozruchowy z serwera, dysk w komputerze nie jest potrzebny.
- Karta dźwiękowa:
  - **DAC** (przetwornik cyfrowo-analogowy) — zamienia liczby na
    dźwięk dla głośników, dlatego odpowiada za odtwarzanie MP3;
  - ADC — odwrotnie, dźwięk z mikrofonu na liczby (nagrywanie);
  - DSP — procesor obróbki dźwięku (efekty).
  - GPU w karcie dźwiękowej nie ma — GPU jest tylko w karcie
    graficznej.
- Karta graficzna:
  - GPU — procesor graficzny;
  - VRAM — pamięć karty graficznej (GDDR3/5/6, HBM);
  - **RAMDAC** — cyfra → analog (dla VGA): stare monitory rozumieją
    tylko sygnał analogowy;
  - OpenGL/DirectX — API grafiki (przez nie gry „rozmawiają” z
    kartą);
  - **SLI** (NVIDIA) i **CrossFire(X)** (AMD) — połączenie **dwóch+
    kart graficznych** w jednym komputerze.

### Przykład: wybrać płytę do obudowy

Obudowa SFF, w środku miejsce ok. 18 × 18 cm. Która płyta wejdzie?
ATX (305 mm) i microATX (244 mm) są większe niż 180 mm.
Pasuje tylko **mini-ITX** (170×170 mm).

### Pułapki na egzaminie

- „Magistrala CPU ↔ RAM ↔ karta graficzna” — to **mostek północny**,
  a nie południowy. USB, SATA, dźwięk — południowy.
- DAC odpowiada za **odtwarzanie**, ADC — za nagrywanie. „GPU w
  karcie dźwiękowej” — błędna odpowiedź.
- SLI — u NVIDIA, CrossFire — u AMD; nie mylić producentów.
- PXE — uruchamianie **przez sieć**, a nie z pendrive'a lub dysku.

### Sprawdź się

**1.** Który element karty dźwiękowej jest potrzebny, by usłyszeć MP3?

<details><summary>Odpowiedź</summary>DAC — przetwornik cyfrowo-analogowy.</details>

**2.** Jaki format płyty jest potrzebny do obudowy SFF?

<details><summary>Odpowiedź</summary>mini-ITX, 170×170 mm.</details>

**3.** Co robi RAMDAC?

<details><summary>Odpowiedź</summary>Zamienia cyfrowy sygnał karty graficznej na analogowy dla monitora VGA.</details>

## Pamięć operacyjna (RAM)

### Prostymi słowami

Pamięć operacyjna — to biurko komputera. Na dysku (w szafie) pliki
leżą długo, a na biurku (RAM) — to, z czym pracujesz w tej chwili. Im
większe biurko, tym więcej programów otwartych naraz bez „zamulanego”.
Po wyłączeniu biurko się czyści: RAM traci dane bez zasilania.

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

Dlaczego tak:

- **DDR** = Double Data Rate: dane przesyłane są **na obu zboczach
  taktu** (wznoszące i opadające zbocze) — przy wzroście i przy spadku
  sygnału. Dlatego na jeden takt — dwa przesłania. SDR przesyła tylko
  na jednym zboczu.
- Z każdą generacją napięcie spada: mniej napięcia — mniej nagrzewania
  i zużycia energii. Zapamiętaj ciąg: 2,5 → 1,8 → 1,5 → 1,35 (L) →
  1,2 → 1,1 V.
- Litera **L** w DDR3L = Low voltage, 1,35 V.
- **DIMM** — długi moduł do komputera, **SO-DIMM** — krótki do
  laptopa.

Jak rozpoznać na zdjęciu: policzyć się nie da, ale można patrzeć na
**wcięcie (klucz)** między stykami. Moduły różnych generacji są
**mechanicznie niezgodne** (klucz w innym miejscu) — DDR3 po prostu
nie wejdzie do złącza DDR4.

### Typy modułów i zasady montażu

- Laptop: **SO-DIMM**. Wymiana DDR3-1066 1,5 V → można **DDR3-1333
  SO-DIMM 1,5 V** (szybsza działa na mniejszej częstotliwości).
  Szybka pamięć potrafi pracować wolniej, odwrotnie — nie.
- **ECC** — korekcja błędów (serwery): moduł sam znajduje i naprawia
  popsuty bit. **Registered / Load Reduced (LRDIMM)** — serwerowe, ze
  specjalnym buforem, pozwalają montować wiele modułów.
  Płyta X99 z ECC → moduł **DDR4-2133 ECC LRDIMM**.
- **Dual/Quad channel** — moduły w jednym banku muszą być
  **jednakowe** (pojemność, częstotliwość, timingi). Dwa kanały
  działają jak dwa pasy drogi — przepustowość się podwaja, ale tylko
  gdy „auta” są jednakowe.
- Przed rozbudową sprawdzić: typ, max pojemność, liczbę złączy,
  obsługiwane częstotliwości.

### Obliczenie przepustowości

Magistrala modułu = 64 bity = **8 bajtów**. Za jedno przesłanie moduł
oddaje 8 bajtów. Czyli mnożymy liczbę przesłań na sekundę przez 8:

```
przepustowość [MB/s]
  = częstotliwość efektywna [MT/s]
    × 8 B
```

- DDR3-1600: 1600 × 8 = 12 800 MB/s → oznaczenie **PC3-12800**.
- **PC3-16000** → 16 000 MB/s ≈ **16 GB/s** (to DDR3-2000).
- DDR4-2133: 2133 × 8 ≈ 17 064 → PC4-17000.
- Dual channel: pomnożyć przez 2.

Jak czytać oznaczenie: **DDR3-1600** — to częstotliwość (MT/s),
**PC3-12800** — przepustowość (MB/s). Cyfra po PC — generacja
(PC3 = DDR3, PC4 = DDR4).

### Timingi

Zapis `CL-tRCD-tRP-tRAS`, np. 15-15-15-35.

- **CL (CAS Latency)** — **czas dostępu**: takty od polecenia odczytu
  do wydania danych. Mniej = szybciej. To jak czas odpowiedzi
  kelnera: zamówienie złożone, a po ilu „tikach” przyniosą danie.
- Czas w ns = CL / (częstotliwość rzeczywista) → DDR4-2133 CL15:
  15 / 1066,5 MHz ≈ 14 ns.
  Częstotliwość rzeczywista = połowa efektywnej, bo DDR przesyła
  dwa razy na takt: 2133 / 2 = 1066,5 MHz.

### Hierarchia pamięci i ROM

- Szybkość: rejestry > **cache** > RAM > SSD > HDD.
  Im szybsza pamięć, tym droższa i mniejsza, dlatego jej „schodki”
  idą od małej szybkiej do dużej wolnej.
- Pamięć tylko do odczytu rozwijała się tak:
  ROM (tylko odczyt, producent) → PROM (jednokrotny zapis) →
  **EPROM (kasowanie ultrafioletem, UV)** → EEPROM (elektrycznie) →
  Flash (BIOS). EPROM ma u góry przezroczyste okienko — przez nie
  świeci się ultrafioletem.
- 32-bitowy system adresuje 2³² B = **4 GiB** → rozbudowa do 8 GB
  **nie da przyrostu** na Windows 32-bit. System po prostu nie ma
  „numerów komórek” dla pamięci powyżej 4 GiB.
- Minimum Windows 7: 32-bit — **1 GB RAM**, 64-bit — 2 GB.

### Przykład: przeczytać naklejkę modułu

Na module: `8GB DDR4-2400 CL17 1.2V`.

- 8 GB — pojemność; DDR4 — generacja, 288 styków, 1,2 V — zgadza się.
- 2400 MT/s × 8 B = 19 200 MB/s → oznaczenie PC4-19200.
- Częstotliwość rzeczywista 1200 MHz, czas CL = 17 / 1200 MHz ≈ 14
  ns.
- W dual channel para takich modułów daje 2 × 19 200 = 38 400 MB/s.

### Pułapki na egzaminie

- **PC3-16000** — to 16 000 **MB/s** (≈ 16 GB/s), a nie 16 000 MHz.
- DDR3 = 1,5 V, **DDR3L = 1,35 V**, **DDR4 = 1,2 V** — mylą „L” i
  DDR4.
- „Dane na obu zboczach sygnału zegarowego” — to **DDR**, a nie SDR.
- **CL** = czas dostępu (opóźnienie), a nie częstotliwość i nie
  pojemność.
- Kasowanie **ultrafioletem** — EPROM; elektrycznie — EEPROM.
- Windows 32-bit + 8 GB = i tak widać około 4 GB.
- Płyta serwerowa z ECC — moduł też **ECC**; zwykły moduł nie pasuje.

### Sprawdź się

**1.** Jaka jest przepustowość modułu DDR3-1333?

<details><summary>Odpowiedź</summary>1333 × 8 B ≈ 10 664 MB/s, czyli około PC3-10600.</details>

**2.** Jakie napięcie ma DDR3L?

<details><summary>Odpowiedź</summary>1,35 V (niskonapięciowa DDR3; zwykła DDR3 — 1,5 V).</details>

**3.** Którą pamięć kasuje się ultrafioletem?

<details><summary>Odpowiedź</summary>EPROM.</details>

## Magistrale rozszerzeń

### Prostymi słowami

Magistrala — to „droga”, po której karta rozszerzeń (karta graficzna,
karta sieciowa) wymienia dane z płytą. **Równoległa** magistrala —
szeroka droga, gdzie wiele bitów jedzie obok siebie jednocześnie, ale
przy wysokiej szybkości zaczynają się „popychać” (zakłócenia).
**Szeregowa** — wąska, ale bardzo szybka droga: bity jadą pojedynczo,
za to bez zakłóceń. Dlatego współczesne magistrale (PCIe, SATA, USB) —
szeregowe.

### Typy magistrali

| Magistrala | Typ | Parametry |
|---|---|---|
| ISA | równoległa | 16 bitów |
| **PCI 2.2** | **równoległa** | **32 bity**, 33 MHz, 133 MB/s |
| AGP | równoległa | tylko karta graficzna (przestarzała, na współczesnych płytach nie ma) |
| **PCI Express** | szeregowa, **full duplex**, linie (lanes) x1/x4/x8/x16 | patrz niżej |

- **PCI**: 32 bity × 33 MHz ≈ 4 bajty × 33 mln = 133 MB/s. Wszystkie
  karty dzielą tę szybkość między siebie.
- **PCI Express (PCIe)**: każda linia (lane) — dwie pary przewodów,
  jedna „tam”, druga „z powrotem”. Dlatego **full duplex** —
  przesyłanie w obie strony jednocześnie. Złącze x16 = 16 linii.
- Jak rozpoznać na zdjęciu: złącza PCIe różnej długości (x1 — krótkie,
  x16 — długie, zwykle z zatrzaskiem); stare PCI — białe; AGP —
  brązowe, odsunięte od krawędzi płyty.

### Szybkość PCIe

Przepustowość PCIe **na 1 linię w jedną stronę**:

| Wersja | 1 linia |
|---|---|
| 1.0 | 250 MB/s |
| 2.0 | 500 MB/s |
| 3.0 | ≈ 1 GB/s |
| 4.0 | ≈ 2 GB/s |
| 5.0 | ≈ 4 GB/s |

Każda nowa wersja mniej więcej podwaja szybkość.

- Przykład: **PCIe 1.0 x16** = 16 × 250 MB/s = **4 GB/s w każdą
  stronę**. To samo daje 2.0 x8 lub 3.0 x4.

```
szybkość = linie × szybkość 1 linii
1.0 x16 = 16 × 250 MB/s = 4 GB/s
2.0 x8  =  8 × 500 MB/s = 4 GB/s
3.0 x4  =  4 × 1 GB/s   = 4 GB/s
```

### Zastosowanie i zasilanie

- Karta graficzna → złącze **PCIe x16**. Karta przechwytywania
  wideo/tuner TV → PCIe/PCI.
- Zasilanie: złącze PCIe do 75 W; złącze **6-pin PCI-E = +12 V na 3
  liniach** (75 W); 8-pin = 150 W.
  Mocna karta graficzna bierze 75 W ze złącza, a resztę — kablami z
  zasilacza.
- Stary laptop: **PCMCIA (PC Card)**, ExpressCard — karty wkładane w
  szczelinę z boku laptopa.

### Przykład: ile energii ma karta graficzna

Karta graficzna w złączu PCIe x16 z jednym złączem 6-pin i jednym
8-pin. Maksimum: 75 W (złącze) + 75 W (6-pin) + 150 W (8-pin) = **300
W**.

### Pułapki na egzaminie

- **PCI — równoległa 32 bit**, a nie szeregowa.
- **PCIe — szeregowa i full duplex**, a nie half duplex.
- 4 GB/s w każdą stronę — **PCIe 1.0 x16** (lub 2.0 x8, 3.0 x4).
- Szybkość w tabeli — **na jedną linię i w jedną stronę**; dla złącza
  mnożymy przez liczbę linii.
- AGP — tylko dla karty graficznej, karty sieciowej tam nie włożysz.

### Sprawdź się

**1.** Jaka jest szybkość PCIe 2.0 x4 w jedną stronę?

<details><summary>Odpowiedź</summary>4 × 500 MB/s = 2 GB/s.</details>

**2.** Ile bitów przesyła magistrala PCI 2.2 jednocześnie?

<details><summary>Odpowiedź</summary>32 bity — to magistrala równoległa.</details>

**3.** Ile linii +12 V jest w złączu 6-pin PCI-E?

<details><summary>Odpowiedź</summary>Trzy, złącze daje do 75 W.</details>

## Dyski i interfejsy (pamięci masowe)

### Prostymi słowami

Dysk — to „szafa” komputera: wszystko, co ma się zachować po
wyłączeniu. Interfejs — to „drzwi i korytarz” między szafą a płytą:
od niego zależy, jak szybko można coś wynieść lub wnieść. Stare dyski
podłączano szeroką płaską taśmą (równolegle), współczesne — cienkim
kablem SATA albo wprost w złącze M.2.

### Interfejsy dysków

| Interfejs | Szybkość | Uwagi |
|---|---|---|
| PATA / IDE / **UDMA** | do 133 MB/s | **równoległy**, zastąpiony przez SATA; zasilanie **Molex** (4-pin, +5/+12 V); master/slave |
| SATA I / II / III | 1,5 / 3 / **6 Gb/s** (150/300/600 MB/s) | szeregowy; zasilanie SATA 15-pin (3,3/5/12 V) |
| **eSATA** | jak SATA | zewnętrzny, **bez zasilania** urządzenia (eSATAp — z zasilaniem) |
| SATA Express | do 16 Gb/s | PCIe 2 linie |
| **M.2** | SATA **lub** PCIe/**NVMe** | SSD; NVMe po PCIe — najszybszy |
| **mSATA** | SATA | mały SSD w laptopie — **drugi dysk przy jednej zatoce HDD** |
| **SAS** | 6/12 Gb/s | serwery; dysk SAS ↔ kontroler SAS (kontroler SAS przyjmuje i SATA) |
| SCSI | równoległa | magistrala z **terminatorem** na końcu |

Wyjaśnienia:

- **IDE (PATA)**: szeroka płaska taśma 40/80 żył, na jednej taśmie dwa
  dyski — jeden **master**, drugi **slave** (wybiera się zworką).
  Zasilanie — 4-stykowy **Molex**.
- **SATA**: Gb/s → MB/s dzielimy mniej więcej na 10 (przez bity
  kodowania): 6 Gb/s ≈ 600 MB/s.
- **eSATA** — zewnętrzny wariant SATA: przesyła tylko dane,
  **zasilania urządzeniu nie podaje**. Wariant eSATAp (powered) — z
  zasilaniem.
- **M.2** — mała płytka na płycie. Uwaga: M.2 — to forma złącza, a w
  środku może pracować albo wolny SATA, albo szybki **NVMe** po PCIe.
- **mSATA** — mały SSD, który montuje się w laptopie, gdy zatoka
  (**zatoka**) na dysk 2,5" jest tylko jedna.
- **SAS** — interfejs serwerowy. Kontroler SAS przyjmuje i dyski SATA,
  ale dysku SAS do kontrolera SATA nie podłączysz.
- **SCSI** — stara magistrala równoległa; na ostatnim urządzeniu
  łańcucha stawia się **terminator** (zaślepkę), by sygnał się nie
  odbijał.

### Tryby i funkcje

- **AHCI** — tryb SATA z NCQ i hot-plug; daje sterownikom systemu
  dostęp do SATA. Zmiana AHCI → IDE po instalacji Windows →
  **BSOD/ciągły restart** przy uruchamianiu: Windows instalował
  sterownik pod AHCI i nie widzi dysku w innym trybie.
- **Hot plugging / hot swap** — podłączanie/wymiana dysku **przy
  włączonym zasilaniu** (serwery rack: dysk wymienia się bez zdejmowania
  obudowy).
- Najszybszy SSD w komputerze: **PCI Express (NVMe)**.

### HDD vs SSD

**HDD** — dysk mechaniczny: w środku obracają się talerze magnetyczne,
nad nimi poruszają się głowice, jak igła gramofonu nad płytą.
**SSD** — bez części ruchomych, dane w układach pamięci flash, jak w
dużym pendrive.

- HDD: talerze, głowice, RPM (5400/7200/10k/15k — szybkość obrotów),
  cache, czas dostępu.
  **MTBF** (średni czas między awariami) **nie wpływa na
  wydajność** — to parametr niezawodności, a nie szybkości.
- Uszkodzenia mechaniczne i uszkodzenia powierzchni — typowe dla
  **HDD** (przegrzanie, uderzenia). Stukanie + wolna praca → zrobić
  kopię i **wymienić dysk**.
- **S.M.A.R.T.** — samodiagnostyka **dysków** (HDD/SSD): dysk sam
  liczy błędy, przeniesione sektory, temperaturę.
- Formatowanie niskopoziomowe robi **producent** (rozmieszczenie ścieżek
  w fabryce); użytkownik robi tylko zwykłe formatowanie.
- SSD: NAND (SLC/MLC/TLC/QLC — ile bitów w jednej komórce), TRIM,
  **nie defragmentować**: w SSD nie ma głowicy, kolejność bloków nie
  wpływa na szybkość, a zbędny zapis zużywa komórki.
- **Fragmentacja** — pliki na **niesąsiadujących klastrach** (częste
  kasowanie/zapis, zwłaszcza FAT32). Głowica HDD musi skakać po dysku.
  **Defragmentacja** — uporządkowanie → przyspieszenie.

### Klastry (jednostka alokacji)

Dysk dzieli się na klastry — „pudełka” tego samego rozmiaru. Plik
można włożyć tylko do całych pudełek, nawet jeśli ostatnie jest
wypełnione odrobinę.

Plik zajmuje całkowitą liczbę klastrów: `klastry = ⌈rozmiar /
klaster⌉` (zaokrąglenie w górę).

- 2570 B przy klastrze 1024 B → ⌈2,51⌉ = 3 klastry = 3072 B.
- Porównanie dla 100 000 plików po 2570 B:
  - klaster 2048 → 2×2048 = 4096 B/plik;
  - **3072 → 3072 B/plik (minimum)**;
  - 4096 → 4096;
  - 8192 → 8192.

Wniosek: najlepszy klaster — taki, przy którym „puste miejsce” w
ostatnim pudełku jest minimalne. Dla plików po 2570 B — 3072 B.

### Nośniki optyczne (szybkość 1x)

Szybkość napędu zapisuje się jako „52x” — to krotność bazowej
szybkości 1x.

| | 1x | Pojemność |
|---|---|---|
| CD | 150 kB/s | 700 MB |
| DVD | 1350 kB/s | 4,7 GB (DL 8,5) |
| **Blu-ray** | **4,5 MB/s** | 25 GB (DL 50) |

DL (Dual Layer) — dwie warstwy na jednej stronie, prawie dwa razy
więcej miejsca.
Przykład: CD 52x = 52 × 150 kB/s = 7800 kB/s.

### Partycje

Partycja — to „pokój” na dysku; tablica partycji — „plan
mieszkania”.

- **MBR**: maks. **4 partycje podstawowe** (lub 3 podstawowe +
  1 rozszerzona z logicznymi); maks. partycja/dysk **2 TB**.
  Nie można: 1 podstawowa + 2 rozszerzone (rozszerzona tylko jedna).
  Partycja rozszerzona — „korytarz”, w którym można zrobić dowolnie
  wiele partycji logicznych.
- **GPT** (GUID): do 128 partycji, **partycje > 2 TB** (dysk 3 TB,
  8 TB = 2×4 TB → GPT), UEFI.
- Konwersja GPT ↔ MBR: **diskpart** (`convert gpt` / `convert mbr`,
  po `clean`). Polecenie `clean` usuwa wszystkie partycje, dlatego
  najpierw potrzebna kopia danych.

```
diskpart
list disk
select disk 1
clean
convert gpt
```

### Przykład: wybrać interfejs i tablicę partycji

Zadanie: w laptopie jedna zatoka 2,5", potrzebny drugi szybki dysk 4
TB na dane.

1. Zatoka zajęta → drugi dysk tylko **M.2 (NVMe)** lub **mSATA**.
   Szybciej — M.2 NVMe po PCIe.
2. 4 TB więcej niż 2 TB → tablica **GPT**, MBR nie pozwoli wykorzystać
   całej pojemności.

### Pułapki na egzaminie

- **IDE/PATA — równoległy**, zasilanie Molex; SATA — szeregowy.
- **eSATA nie daje zasilania** urządzeniu (tylko eSATAp).
- SATA III = 6 **Gb/s** (≈ 600 MB/s) — nie mylić bitów i bajtów.
- MTBF — niezawodność, **nie szybkość**.
- SSD **nie defragmentuje się**.
- MBR: maksymalnie 4 podstawowe, rozszerzona tylko jedna; dysk
  większy niż 2 TB → GPT.
- Formatowanie niskopoziomowe robi producent, a nie użytkownik.

### Sprawdź się

**1.** Ile miejsca zajmie plik 5000 B przy klastrze 4096 B?

<details><summary>Odpowiedź</summary>⌈5000 / 4096⌉ = 2 klastry = 8192 B.</details>

**2.** Czy na MBR można utworzyć 2 podstawowe i 2 rozszerzone partycje?

<details><summary>Odpowiedź</summary>Nie. Partycja rozszerzona może być tylko jedna; maksymalnie 4 podstawowe lub 3 podstawowe + 1 rozszerzona.</details>

**3.** Po zmianie trybu SATA z AHCI na IDE Windows pada z BSOD. Dlaczego?

<details><summary>Odpowiedź</summary>Windows był instalowany ze sterownikiem AHCI i w trybie IDE nie widzi dysku rozruchowego. Trzeba wrócić do AHCI.</details>

## RAID (macierze dyskowe)

### Prostymi słowami

RAID — to kilka dysków, które system widzi jako jeden. Można
„skleić” je dla szybkości (RAID 0), zrobić dokładną kopię dla
niezawodności (RAID 1) albo przechowywać informację kontrolną, po
której można odtworzyć dane znikniętego dysku (RAID 5, 6). Wyobraź
sobie, że przepisujesz zeszyt: RAID 0 — dzielisz strony między dwóch
kolegów (szybko, ale jeśli jeden zachoruje — zeszytu nie ma), RAID 1 —
obaj piszą to samo w całości.

### Poziomy RAID

| Poziom | Min. dysków | Pojemność | Przetrwa awarię |
|---|---|---|---|
| **RAID 0** | 2 | n × C | **nie** — awaria 1 dysku = utrata wszystkich danych |
| **RAID 1** | 2 | C (n/2 przy 2) | 1 dysku |
| **RAID 5** | **3** | (n − 1) × C | 1 dysku |
| RAID 6 | 4 | (n − 2) × C | 2 dysków |
| RAID 10 (1+0) | 4 | n/2 × C | 1 w każdej parze lustrzanej |

Istota każdego poziomu:

- **RAID 0** — striping (paskowanie), szybkość: plik tnie się na
  paski, które zapisują się na wszystkie dyski po kolei. Szybko, ale
  bez ochrony.
- **RAID 1** — **mirroring, replikacja**; niezawodność + szybszy
  odczyt: wszystkie dyski przechowują to samo. Czytać można z obu
  naraz.
- **RAID 5** — striping + rozproszona parzystość: dane pocięte na
  paski, a do każdego rzędu dodana suma kontrolna (parzystość),
  rozłożona po wszystkich dyskach. Po niej można wyliczyć dane jednego
  zmarłego dysku.
- **RAID 6** — podwójna parzystość: znosi awarię dwóch dysków.
- **RAID 10** — lustra + striping: najpierw pary luster, potem między
  parami striping.

### Obliczenia

Obliczenia (C — pojemność najmniejszego dysku):

- RAID 5 z 4 × 2 TB: (4 − 1) × 2 = **6 TB** użytecznie, 2 TB na
  parzystość.
- RAID 1 z 2 × 1 TB: **1 TB**.
- RAID 0 z 3 × 500 GB: 3 × 500 = **1,5 TB**, bez ochrony.
- RAID 6 z 5 × 4 TB: (5 − 2) × 4 = **12 TB**.

Dlaczego bierzemy najmniejszy dysk: macierz tnie wszystkie dyski na
jednakowe kawałki, nadmiar miejsca na dużym dysku się nie używa.
Przykład: RAID 1 z 1 TB i 2 TB da tylko 1 TB.

### Wybór poziomu

- Dokładnie 3 dyski + maksymalne bezpieczeństwo → **RAID 5**.
  RAID 5 nie powoduje utraty danych przy awarii jednego HDD.
- RAID ≠ kopia zapasowa. RAID chroni przed awarią dysku, ale nie przed
  skasowaniem pliku, wirusem szyfrującym lub pożarem: błąd natychmiast
  trafia na wszystkie dyski macierzy.

### Pułapki na egzaminie

- **RAID 0 nie daje odporności na awarie** — częsta błędna odpowiedź
  „RAID 0 = niezawodność”.
- RAID 1 = mirroring = **replikacja**; striping — to RAID 0.
- RAID 5 wymaga **minimum 3** dysków, a nie 2.
- Pojemność liczy się po **najmniejszym** dysku.
- „Zrobiliśmy RAID, więc backup niepotrzebny” — błędnie.

### Sprawdź się

**1.** Ile użytecznego miejsca da RAID 5 z 3 dysków po 4 TB?

<details><summary>Odpowiedź</summary>(3 − 1) × 4 = 8 TB.</details>

**2.** Jaki RAID wybrać dla 2 dysków, gdy ważna jest niezawodność?

<details><summary>Odpowiedź</summary>RAID 1 (mirroring) — dane na obu dyskach.</details>

**3.** RAID 0 z 2 dysków, jeden się zepsuł. Co z danymi?

<details><summary>Odpowiedź</summary>Utracone wszystkie dane: każdy plik był pocięty między dwa dyski.</details>

## BIOS / UEFI / POST

### Prostymi słowami

BIOS — to mały program zapisany wprost na płycie głównej. Budzi się
pierwszy przy włączeniu, sprawdza, czy wszystko jest na miejscu
(POST), i przekazuje sterowanie programowi rozruchowemu systemu.
Podobnie jak dyżurny, który rano otwiera szkołę: sprawdza światło i
drzwi, a potem wpuszcza uczniów.

### BIOS, CMOS i UEFI

- **BIOS** (Flash/EEPROM) + ustawienia w **CMOS** (zasilanie —
  bateria CR2032). Sam BIOS przechowywany jest w pamięci flash i nie
  kasuje się, a ustawienia (data, kolejność bootowania) leżą w małej
  pamięci CMOS, której potrzebna jest bateria.
- **UEFI** — następca: GPT, Secure Boot, interfejs graficzny, mysz.
- **POST** (Power-On Self Test) — samotest przy włączeniu: procesor,
  pamięć, karta graficzna, klawiatura.
- `CMOS checksum error – press F1 to continue, DEL to setup` →
  **DEL = wejście do BIOS (Setup)**; przyczyna — słaba bateria.
  Błąd odczytu/zapisu CMOS → **wymienić baterię** (lub płytę).
  Bateria padła → ustawienia się resetują → suma kontrolna się nie
  zgadza.

### Zasilanie i zasoby

- **ACPI** (Advanced Configuration and Power Interface) —
  **zaawansowany interfejs zarządzania konfiguracją i energią**.
  Stany:
  - S0 — praca;
  - S3 — sleep (Suspend to RAM, **stan wstrzymania**): wszystko
    wyłączone, poza RAM;
  - S4 — **hibernacja** (`hiberfil.sys`): zawartość RAM zapisuje się
    na dysk, można całkiem wyłączyć zasilanie;
  - S5 — wyłączenie.
- **Plug and Play** — wykrycie nowego urządzenia i automatyczny
  przydział zasobów (IRQ, DMA, I/O). Podłączyłeś — działa, bez
  ręcznego ustawiania zworkami.

### Programy rozruchowe

- Programy rozruchowe: **GRUB, LILO** (Linux), **NTLDR** (XP),
  BOOTMGR (Vista+).
- Bootstrap loader znajduje MBR i ładuje system z aktywnej partycji.

Łańcuch uruchamiania:

```
Zasilanie -> POST -> BIOS/UEFI
  -> MBR/GPT -> program rozruchowy
  -> jądro systemu
```

### Sygnały i komunikaty POST

Gdy obrazu jeszcze nie ma, BIOS „mówi” dźwiękami (sygnały
dźwiękowe): kombinacja długich i krótkich sygnałów wskazuje zepsutą
część.

| Sygnał / komunikat | Znaczenie |
|---|---|
| AWARD: **1 długi, 2 krótkie** | **błąd karty graficznej** |
| AWARD: długi ciągły | błąd RAM |
| AMI: 1 krótki | błąd odświeżania DRAM |
| AMI: 8 krótkich | błąd pamięci karty graficznej |
| `Primary/Secondary master/slave hard disk fail` | **dysk twardy** |
| `KB/Interface error` (AMI) | **kontroler klawiatury** |
| `Display switch is set incorrectly` | błędny tryb wyświetlania |
| `Non-system disk or disk error` | w napędzie **dyskietka/nośnik bez systemu** (błędna kolejność bootowania) |
| `NIC ERROR` | **karta sieciowa** |

- Jak czytać komunikaty: szukaj słowa kluczowego. „hard disk” — dysk,
  „KB” — keyboard (klawiatura), „NIC” — Network Interface Card
  (karta sieciowa), „Non-system disk” — nie ma systemu na nośniku.
- **Karta diagnostyczna POST** (na PCI/PCIe) — pokazuje kody POST na
  wyświetlaczu (gdy nie ma obrazu).

### Przykład: diagnostyka po komunikacie

Przy włączeniu: `CMOS checksum error – press F1 to continue,
DEL to setup`, zegar za każdym razem resetuje się do 2010 roku.

1. Ustawienia CMOS gubią się przy wyłączeniu → zasilanie CMOS
   (bateria).
2. Działanie: wymienić baterię CR2032, nacisnąć **DEL**, ustawić
   datę i kolejność bootowania, zapisać.

### Pułapki na egzaminie

- AWARD **1 długi + 2 krótkie = karta graficzna**, a nie RAM.
- `CMOS checksum error` — to bateria, a nie dysk twardy. **DEL** —
  wejście do Setup, F1 — kontynuuj.
- Hibernacja (S4) zapisuje RAM **na dysk** (`hiberfil.sys`); sleep
  (S3) trzyma dane w RAM.
- ACPI — zarządzanie energią i konfiguracją, a nie „interfejs
  dysków”.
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

Zasilacz zamienia 230 V prądu zmiennego z gniazdka na niskie napięcia
stałe, których potrzebuje komputer: 12, 5 i 3,3 V. To jak ładowarka
telefonu, tylko mocniejsza i z kilkoma „wyjściami” naraz. Jeśli
zasilacz jest słaby lub wadliwy, komputer zawiesza się i restartuje.

### Złącza

| Złącze | Przeznaczenie |
|---|---|
| ATX 20+4 pin | płyta główna |
| **ATX12V 4/8-pin (EPS)** | **zasilanie procesora** |
| PCI-E 6/8 pin | karta graficzna (+12 V) |
| SATA 15-pin | dyski SATA, napędy |
| **Molex** 4-pin | **dyski IDE**, stare napędy, wentylatory |
| Berg | stacja dyskietek FDD |

Jak rozpoznać na zdjęciu:

- **ATX 24-pin** — najszersze złącze, dwa rzędy, idzie na płytę.
- **4/8-pin ATX12V (EPS)** — kwadratowe złącze przy gnieździe
  procesora.
- **PCI-E 6/8-pin** podobne do EPS, ale zatrzask i kształt styków
  inne — nie wolno ich mylić.
- **SATA** — płaskie złącze w kształcie litery L.
- **Molex** — duże białe złącze z 4 okrągłymi stykami.
- **Berg** — małe 4-stykowe złącze do stacji dyskietek.

### Napięcia i kolory przewodów

- Napięcia: **+3,3 V (pomarańcz.), +5 V (czerw.), +12 V (żółty),
  −12 V (niebieski), +5 VSB (fiolet., standby), PS_ON (zielony),
  PWR_OK (szary), GND (czarny)**.
- **+5 VSB** (standby) jest nawet przy wyłączonym komputerze —
  dzięki niemu działa przycisk włączania i Wake-on-LAN.
- **PS_ON** — zielony przewód: jeśli zewrzeć go z masą, zasilacz się
  włącza. Tak testuje się zasilacz bez płyty.
- **PWR_OK** — szary: „zasilanie w normie”, sygnał dla płyty, że
  można startować.

### Zabezpieczenia i sprawność

- Zabezpieczenia: OVP (przepięcie), UVP (zbyt niskie napięcie),
  OCP (przeciążenie prądowe), OPP (moc), SCP (zwarcie),
  **OTP — przegrzanie (Over Temperature Protection)**.
  Zapamiętaj po literach: O — Over, U — Under, V — Voltage, C —
  Current, P — Power, T — Temperature, SC — Short Circuit.
- 80 PLUS — sprawność: jaka część energii z gniazdka dociera do
  komputera, a nie ucieka w ciepło (nie mniej niż 80 %).
- Schemat blokowy liniowego zasilacza: transformator → prostownik →
  filtr → **stabilizator (regulator) napięcia DC**.
  Transformator obniża napięcie, prostownik robi ze zmiennego
  pulsujący stały, filtr wygładza, stabilizator trzyma dokładną
  wartość.
- Zasilacz impulsowy — z transformatorem impulsowym. Właśnie takie
  stoją w komputerach: są lżejsze i bardziej sprawne.

### Obliczenie mocy

- `P = U × I`; 1 W = 1 J / 1 s; **450 W = 0,45 kW**.
- Moc znamionowa z tabeli: zsumować moce linii z uwzględnieniem
  wspólnych ograniczeń (np. +3,3 V i +5 V combined), a nie po
  prostu U×I wszystkich wierszy.
- Przykład: +12 V 30 A → 360 W; +5 V 20 A i +3,3 V 20 A, combined
  120 W; +5VSB 2,5 A → 12,5 W → razem ≈ 360 + 120 + 12,5 = 492,5 W.

```
+12 V : 12 × 30   = 360 W
+5 V  : 5 × 20    = 100 W \ combined
+3,3 V: 3,3 × 20  =  66 W / = 120 W
+5VSB : 5 × 2,5   = 12,5 W
Razem : 360+120+12,5 = 492,5 W
```

Dlaczego nie 538,5 W: linie +5 V i +3,3 V dzielą wspólną część
układu, producent pisze, że razem (combined) dają nie więcej niż 120
W.

- Dobór zasilacza: zsumować pobór komponentów + zapas ~20–30%; mocna
  nowa karta graficzna → często **trzeba wymienić zasilacz**.
- Bez zasilacza, wentylatora CPU — zestaw niekompletny.

### Przykład: czy zasilacz wystarczy

Procesor 95 W, karta graficzna 220 W, płyta i pamięć 50 W, dyski i
wentylatory 35 W. Suma 400 W. Zapas 25 % → 400 × 1,25 = 500 W.
Potrzebny zasilacz nie słabszy niż **500 W**; zasilacz 450 W (0,45
kW) — za mało.

### Pułapki na egzaminie

- Procesor zasilany jest z **ATX12V 4/8-pin (EPS)**, a nie z Molexa i
  nie z PCI-E.
- Dysk IDE — **Molex**, dysk SATA — SATA 15-pin, stacja dyskietek —
  Berg.
- Żółty = +12 V, czerwony = +5 V, pomarańczowy = +3,3 V.
- **OTP — przegrzanie**, OCP — prąd, OVP — napięcie.
- 450 W = **0,45 kW**, a nie 4,5 kW.
- Moc zasilacza — to nie prosta suma wszystkich wierszy tabeli:
  uwzględniaj combined.

### Sprawdź się

**1.** Jakiego koloru jest przewód +12 V?

<details><summary>Odpowiedź</summary>Żółty.</details>

**2.** Jak nazywa się zabezpieczenie zasilacza przed przegrzaniem?

<details><summary>Odpowiedź</summary>OTP — Over Temperature Protection.</details>

**3.** Linia +12 V 25 A. Jaka moc?

<details><summary>Odpowiedź</summary>P = U × I = 12 × 25 = 300 W.</details>

## Chłodzenie

### Prostymi słowami

Każdy układ scalony się grzeje, a gorąca elektronika pracuje z
błędami i szybciej się psuje. Chłodzenie odprowadza ciepło: radiator
zabiera je od układu i oddaje powietrzu, a wentylator zdmuchuje
gorące powietrze. Kurz działa jak koc — dlatego czyszczenie często
„leczy” zawieszenia.

### Rodzaje i części

- **Pasywne** — radiator, heatpipe, bez wentylatora: bezgłośne, ale
  dla słabych układów. Heatpipe — miedziana rurka z cieczą w środku,
  szybko przenosi ciepło.
- **Aktywne** — radiator + wentylator.
- **Wodne** — ciecz przepompowywana przez blok na procesorze i
  radiator.
- Wentylatory: 3-pin (częstotliwość przez napięcie), **4-pin PWM** —
  czwarty przewód przekazuje sygnał PWM, płyta precyzyjnie reguluje
  obroty, nie zmieniając napięcia.
- Radiatory na układy pamięci karty graficznej → **taśma
  termoprzewodząca** (termotaśma): jednocześnie przewodzi ciepło i
  przykleja radiator.

### Objawy przegrzania

- Przegrzanie CPU → **samowolny twardy reset**: procesor chroni się i
  wyłącza.
- Przegrzanie karty graficznej → sprawdzić wentylator i kurz
  (artefakty na ekranie, wywalenie gier).

### Przykład: co zrobić

Komputer sam restartuje się po 10 minutach gry, w środku dużo kurzu,
wentylator procesora kręci się wolno.
Kolejność: wyłączyć i odłączyć od sieci → przedmuchać kurz sprężonym
powietrzem → sprawdzić złącze wentylatora CPU_FAN → przy zdejmowaniu
chłodzenia wymienić pasta termoprzewodząca → sprawdzić temperaturę
(HWMonitor).

### Pułapki na egzaminie

- Samowolny twardy reset — częsty objaw **przegrzania CPU**, a nie
  wirusa.
- Na układy pamięci karty graficznej klei się **taśmą
  termoprzewodzącą**, a nie zwykłą pastą (pasta nie trzyma
  radiatora).
- Chłodzenie pasywne — **bez wentylatora**.

### Sprawdź się

**1.** Czym różni się wentylator 4-pin od 3-pin?

<details><summary>Odpowiedź</summary>W 4-pin jest przewód PWM — obroty reguluje się sygnałem, a w 3-pin — zmianą napięcia.</details>

**2.** Czym mocuje się radiatory na pamięci karty graficznej?

<details><summary>Odpowiedź</summary>Taśma termoprzewodząca.</details>

## Laptopy

### Prostymi słowami

W laptopie jest wszystko to samo, co w komputerze, ale ciasno
upakowane i często przylutowane. Dlatego część części jest
unikalna (matryca, taśmy, inwerter podświetlenia), a do rozbudowy
używa się małych formatów: SO-DIMM, M.2, mSATA.

### Usterki i obsługa

- Kolory zniekształcone/brak jednego koloru, paski → **taśma
  matrycy** (taśma matryca ↔ płyta). Taśma przechodzi przez zawias
  pokrywy i przeciera się od otwierania.
- Spuchnięte kondensatory w zasilaniu LCD → uszkodzenie **inwertera i
  podświetlenia** (CCFL). Inwerter robi wysokie napięcie dla lamp
  podświetlenia; bez niego ekran jest ciemny, ale obraz widać przy
  latarce.
- Przygotowanie nowego laptopa: **bateria → zasilanie sieciowe →
  włączenie → instalacja systemu/sterowników**. Najpierw wkłada się
  akumulator, potem podłącza zasilanie sieciowe.
- Wewnętrzny drugi dysk przy jednej zatoce → **mSATA / M.2**.
- Wymiana RAM: **mata antystatyczna (uziemiona) + opaska na
  nadgarstek** (ESD). Wyładowanie elektrostatyczne z ręki jest dla
  człowieka niezauważalne, ale może zabić układ scalony.

### Przykład: po objawie znaleźć część

Obraz jest, ale brak w nim koloru czerwonego, przy ruszaniu pokrywą
obraz miga. Zmienia się przy ruchu pokrywy → problem w tym, co się
zgina: **taśma matrycy**.

### Pułapki na egzaminie

- Paski i znikający kolor — taśma matrycy, a nie sterownik i nie
  karta graficzna (zwłaszcza gdy zależy od położenia pokrywy).
- Ciemny ekran przy widocznym obrazie — podświetlenie/inwerter.
- Kolejność przygotowania: **najpierw bateria**, potem zasilanie
  sieciowe.
- Bez opaski i maty antystatycznej RAM się nie wymienia.

### Sprawdź się

**1.** Gdzie wstawić drugi dysk w laptopie z jedną zatoką 2,5"?

<details><summary>Odpowiedź</summary>W złącze mSATA lub M.2.</details>

**2.** Spuchnięte kondensatory w obwodzie zasilania LCD — co jest uszkodzone?

<details><summary>Odpowiedź</summary>Inwerter i podświetlenie (lampy CCFL).</details>

## Diagnostyka i narzędzia

### Prostymi słowami

Technik jak lekarz: najpierw mierzy i słucha, potem leczy. Multimetr —
„termometr” dla napięć, oscyloskop — „kardiogram” sygnału, lutownica —
„skalpel”. Dla każdego pomiaru jest swoje narzędzie, a egzamin
sprawdza, czy wiesz które.

### Narzędzia

| Narzędzie | Do czego |
|---|---|
| **multimetr / woltomierz** | napięcia zasilacza, sprawdzanie diod, tranzystorów, rezystorów |
| **watomierz** | **moc czynna** pobierana przez komputer |
| tester zasilacza ATX | sprawdzenie zasilacza |
| **oscyloskop** | kształt sygnałów (przebiegi) i napięcia |
| **sonda logiczna** | stan wyjścia układu cyfrowego |
| **impulsator** | podaje na wejście układu wysoki poziom/impulsy |
| karta POST | kody POST |
| lutownica + cyna + kalafonia | wymiana kondensatorów |
| **stacja lutownicza Hot Air** | nagrzewanie/wylut elementów **SMD** |
| pęseta | zworki, drobne elementy |
| wkrętak **Philips** (krzyżak), Torx (gwiazda) | śruby |
| sprężone powietrze, izopropanol | czyszczenie kurzu / optyki |

Jak rozróżnić podobne:

- **Multimetr** pokazuje **liczbę** (12,1 V), **oscyloskop** —
  **wykres** sygnału w czasie.
- **Sonda logiczna** tylko słucha (0 lub 1 na wyjściu), **impulsator**
  sam podaje sygnał na wejście. Para „słuchać — mówić”.
- **Watomierz** mierzy moc, którą komputer bierze z gniazdka (moc
  czynna).
- **Hot Air** dmucha gorącym powietrzem — nim wylutowuje się
  malutkie elementy SMD bez wyprowadzeń; zwykła lutownica — do dużych
  elementów (kondensatorów).
- Kalafonia czyści miejsce lutowania, by cyna dobrze się rozlewała.

### Elementy elektroniczne i ESD

- Elektronika: **czynne** — **tranzystor**, dioda;
  **bierne** — **kondensator (gromadzi ładunek, farad F)**,
  rezystor (Ω), cewka (H, indukcyjność); fotodioda.
  Elementy czynne mogą wzmacniać lub przełączać sygnał; bierne tylko
  magazynują lub ograniczają energię.
- Opakowanie w **metalizowaną folię** — ochrona przed **ładunkami
  elektrostatycznymi**: metalizowana torebka działa jak ekran.
- Nieprawidłowe napięcia → **puchnięcie kondensatorów**, zawieszenia,
  restarty. Spuchnięty kondensator widać na zdjęciu: wypukła lub
  pęknięta „pokrywka”.

### Programy diagnostyczne

| Program | Przeznaczenie |
|---|---|
| **MemTest86** | błędy RAM |
| CPU-Z, **HWiNFO** | szczegóły o CPU (HWiNFO — najwięcej danych) |
| GPU-Z | karta graficzna |
| Everest / AIDA64, HWMonitor | temperatury, dane |
| **SuperPi** | wydajność (podkręconych) CPU |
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

- SuperPi liczy liczbę π do milionów miejsc — to obciążenie, po
  czasie którego porównuje się (podkręcone) procesory.
- Odzyskiwanie skasowanych danych: **natychmiast przerwać zapis na
  dysk**, podłączyć dysk do innego komputera z programem recovery.
  Skasowany plik fizycznie jeszcze leży na dysku, dopóki jego miejsce
  nie zostanie zajęte nowym zapisem.
- **Formatowanie** przy uszkodzonym systemie plików a zwłaszcza
  **zerowanie** — nieodwracalne.

### Przykład: jakie narzędzie wziąć

1. Sprawdzić, czy zasilacz daje +12 V — **multimetr** (lub tester
   zasilacza ATX).
2. Sprawdzić, ile energii pobiera komputer — **watomierz**.
3. Wylutować układ SMD — **stacja lutownicza Hot Air**.
4. Komputer zawiesza się, podejrzenie pamięci — **MemTest86**.
5. Przypadkiem skasowano zdjęcia — przerwać zapis, **Recuva** z
   innego komputera.

### Pułapki na egzaminie

- Kształt sygnału widzi **oscyloskop**, a nie multimetr.
- Moc — **watomierz**, a nie woltomierz (różnią się jedną literą).
- Kondensator — element **bierny**, tranzystor — **czynny**.
- chkdsk/fsck sprawdzają **strukturę logiczną** systemu plików, a nie
  „czyszczą wirusy”.
- Odzyskiwanie plików: **nie** formatować i **nie** instalować
  programu na tym samym dysku.

### Sprawdź się

**1.** Który przyrząd pokazuje stan wyjścia układu cyfrowego?

<details><summary>Odpowiedź</summary>Sonda logiczna.</details>

**2.** Którym programem sprawdzić błędy pamięci operacyjnej?

<details><summary>Odpowiedź</summary>MemTest86.</details>

**3.** Jednostka pojemności kondensatora?

<details><summary>Odpowiedź</summary>Farad (F); kondensator gromadzi ładunek.</details>

## Częste pułapki na egzaminie

### Prostymi słowami

To podsumowanie najczęstszych błędów z całego skryptu. Przed testem
przeczytaj je i sprawdź, czy potrafisz wyjaśnić każdy punkt słowami
„ponieważ…”. Jeśli nie — wróć do sekcji wyżej.

### Podsumowanie

- **PC3-16000** = 16 000 MB/s = **16 GB/s**, a nie 16000 MHz.
- Kasowanie **ultrafioletem** — **EPROM**, elektrycznie — EEPROM.
- Pliki na niesąsiadujących klastrach — to **fragmentacja**;
  defragmentacja — leczenie.
- **DDR4 = 1,2 V, DDR3L = 1,35 V, DDR3 = 1,5 V**; DDR przesyła dane na
  obu zboczach.
- **CL** — to „czas dostępu”; **MTBF nie wpływa na wydajność**.
- **RAID 0** — brak odporności na awarie; RAID 1 — replikacja; dla
  dokładnie 3 dysków — **RAID 5**.
- PCIe — **szeregowa full duplex**; **PCI — równoległa 32 bit**;
  4 GB/s w każdą stronę = **PCIe 1.0 x16**.
- eSATA/SATA — przesyłanie danych **bez zasilania** urządzenia
  zewnętrznego; IDE zasilane z **Molex**.
- MBR — maks. **4 podstawowe** partycje i 2 TB; partycja 3 TB →
  **GPT**.
- AWARD **1 długi + 2 krótkie = karta graficzna**; CMOS checksum →
  bateria, DEL → BIOS.

### Sprawdź się

**1.** Ile użytecznego miejsca ma RAID 6 z 5 dysków po 4 TB?

<details><summary>Odpowiedź</summary>(5 − 2) × 4 = 12 TB.</details>

**2.** Która magistrala przesyła 4 GB/s w każdą stronę: PCI, AGP czy PCIe 1.0 x16?

<details><summary>Odpowiedź</summary>PCIe 1.0 x16: 16 × 250 MB/s.</details>

**3.** Jak nazywa się rozmieszczenie pliku na niesąsiadujących klastrach?

<details><summary>Odpowiedź</summary>Fragmentacja; leczy się defragmentacją (nie na SSD).</details>
