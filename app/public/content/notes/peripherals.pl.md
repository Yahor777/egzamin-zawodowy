# Urządzenia peryferyjne i interfejsy

Peryferyjne — wszystko, co podłącza się do komputera z zewnątrz:
monitor, klawiatura, mysz, drukarka, dysk zewnętrzny, zasilacz
awaryjny. Interfejs — sposób podłączenia: złącze, kabel i „język”,
w którym idą dane.
W każdej sekcji: wyjaśnienie, fakty z komentarzem, przykład, pułapki i
pytania do samosprawdzenia (odpowiedź ukryta — kliknij „Odpowiedź”).

## USB (Universal Serial Bus)

### Prostymi słowami

USB — uniwersalne „gniazdko do wszystkiego”: przez jeden typ złącza
podłącza się mysz, pendrive, drukarkę, telefon, a nawet ładuje
urządzenia. Dane idą szeregowo (bit za bitem), urządzenie można
wkładać i wyjmować w trakcie pracy. Nowe wersje USB są szybsze od
starych, ale złącza często pozostają zgodne.

### Podstawowe właściwości

Szeregowy, hot-plug, do 127 urządzeń na kontroler, dostarcza zasilanie.

- **Szeregowy (szeregowy)** — bity idą jedną parą przewodów jeden za
  drugim.
- **Hot-plug** — można podłączać i odłączać przy włączonym komputerze.
- **127 urządzeń** — tyle adresów ma jeden kontroler (przez huby).
- **Dostarcza zasilanie** — dlatego mysz lub pendrive nie potrzebuje
  własnego zasilacza.

### Wersje i szybkości

| Wersja | Nazwa | Szybkość | Prąd |
|---|---|---|---|
| USB 1.0 | Low Speed | 1,5 Mb/s | 100/500 mA |
| USB 1.1 | Full Speed | 12 Mb/s | 500 mA |
| **USB 2.0** | High Speed | **480 Mb/s** | 500 mA |
| **USB 3.0 = 3.1 Gen 1 = 3.2 Gen 1** | SuperSpeed | **5 Gb/s** | 900 mA |
| **USB 3.1 Gen 2** = 3.2 Gen 2 | SuperSpeed+ | **10 Gb/s** | |
| USB 3.2 Gen 2x2 | | 20 Gb/s | |
| USB4 | | 40 Gb/s | USB PD do 100/240 W |

Dlaczego jedna szybkość ma trzy nazwy: organizacja USB-IF kilka razy
zmieniała nazwy standardów. **USB 3.0, 3.1 Gen 1 i 3.2 Gen 1 — to to
samo, 5 Gb/s.** Ważne, by patrzeć na „Gen”, a nie na numer wersji.

Szybkości w **Mb/s i Gb/s** to **bity**. W bajtach dzielimy przez 8:
USB 2.0 = 480 / 8 = 60 MB/s (teoretycznie).

### Złącza i jak je rozpoznać

- Złącza: A (płaskie prostokątne, w komputerze), B (kwadratowe, w
  drukarce), **Mini-USB** (stare skanery, aparaty), Micro-USB,
  **USB-C** (symetryczne — wchodzi dowolną stroną).
- Port USB 3.x zwykle jest **niebieski**.
- Długość kabla USB 2.0 — do 5 m: dalej sygnał zbyt słabnie
  (przedłuża się przez hub z zasilaniem).

### Przykład: policzyć porty i wybrać interfejs

Policz porty na panelu: USB 2.0 — czarne/białe, USB 3.0 — niebieskie;
plus złącza na płycie (header = zwykle 2 porty).

Zadanie: na tylnym panelu 4 czarne i 2 niebieskie porty, na płycie
jeden header USB 3.0. Ile portów USB 3.0 można uzyskać?
2 niebieskie + 2 przez header = **4 porty USB 3.0**.

Inne typowe zadania:

- Dysk zewnętrzny 3,5" 5 TB: z proponowanych interfejsów najszybszy
  **USB 3.1 Gen 2** (10 Gb/s).
- Drukarka z LPT do komputera tylko z USB → **adapter USB na LPT**.

### Pułapki na egzaminie

- USB 2.0 = **480 Mb/s** (megabity), a nie 480 MB/s.
- **USB 3.0 = 3.1 Gen 1 = 5 Gb/s**; 10 Gb/s — to **3.1 Gen 2**.
- Niebieski port — USB 3.x, a nie „port dla klawiatury”.
- USB jest szeregowy, a nie równoległy.

### Sprawdź się

**1.** Jaka szybkość ma USB 3.2 Gen 1?

<details><summary>Odpowiedź</summary>5 Gb/s — to samo, co USB 3.0 i USB 3.1 Gen 1.</details>

**2.** Ile urządzeń można podłączyć do jednego kontrolera USB?

<details><summary>Odpowiedź</summary>Do 127 (przez huby).</details>

**3.** Jakim złączem zwykle podłącza się stare skanery i aparaty?

<details><summary>Odpowiedź</summary>Mini-USB.</details>

## Inne interfejsy szeregowe/równoległe

### Prostymi słowami

Przed USB komputer miał wiele różnych portów: dla drukarki, modemu,
myszy, kamery wideo. Dziś wiele z nich jest przestarzałych, ale na
egzaminie są, bo wciąż spotyka się je w kasach, maszynach i starym
sprzęcie. Najważniejsze — rozpoznać port po opisie lub zdjęciu i
zrozumieć, czy jest równoległy czy szeregowy, przewodowy czy
bezprzewodowy.

### Przegląd

| Interfejs | Nazwa | Typ |
|---|---|---|
| **IEEE 1394** | FireWire (Apple), **i.Link** (Sony) | przewodowy, szeregowy |
| **Thunderbolt** | symbol **błyskawicy** | przewodowy, szeregowy |
| **LPT / Centronics / IEEE 1284** | port równoległy | przewodowy, równoległy |
| **RS-232 / COM** | port szeregowy | przewodowy, szeregowy |
| PS/2 | mini-DIN 6 | przewodowy |
| **IrDA** | podczerwień | bezprzewodowy, optyczny |
| **Bluetooth** | | bezprzewodowy, radiowy |
| Wi-Fi | IEEE 802.11 | bezprzewodowy, radiowy |
| PCMCIA / ExpressCard | | karty rozszerzeń laptopa |

### Szczegółowo o każdym

**IEEE 1394 (FireWire, i.Link)**

- Przewodowy, 1394a 400 Mb/s, 1394b 800 Mb/s.
- Używany w cyfrowych kamerach wideo.
- Pozwala na **bezpośrednie połączenie dwóch urządzeń** bez
  komputera-hosta (kamera ↔ kamera).
- Trzy nazwy — jedna rzecz: IEEE 1394 = FireWire (Apple) =
  **i.Link** (Sony).

**Thunderbolt** (symbol **błyskawicy** przy porcie)

- **szeregowy, dwukanałowy, dwukierunkowy, przewodowy**.
- TB1 10 Gb/s, TB2 20, TB3/TB4 40 Gb/s (USB-C).
- Wewnątrz przesyła PCIe + DisplayPort, dlatego podłącza się do niego
  i monitory, i szybkie dyski.

**LPT / Centronics / IEEE 1284** — port równoległy

- **8 linii danych, 4 sterowania, 5 statusu, bez zasilania**: 8 bitów
  (cały bajt) idzie jednocześnie 8 przewodami.
- W komputerze złącze **DB-25** (25 styków, „gniazdo”), w drukarce
  Centronics-36.
- Tryby SPP, EPP, **ECP (do 2,4 MB/s, DMA magistrali ISA — skanery,
  urządzenia wielofunkcyjne)**.

**RS-232 / COM** — port szeregowy

- Złącze **DB-9 (DE-9)**, 9 styków w 2 rzędach.
- Kasa fiskalna DB-9M ↔ komputer (DB-9M) → kabel **DB-9F/F**: na obu
  urządzeniach „wtyki” (M — male), więc na obu końcach kabla potrzebne
  „gniazda” (F — female).

**PS/2** — mini-DIN 6: fioletowy — klawiatura, zielony — mysz.

**IrDA** — podczerwień: **bezprzewodowa optyczna** łączność, ~1 m,
bezpośrednia widoczność (jak pilot telewizora).

**Bluetooth**

- **Radio 2,4 GHz ISM** — wolne pasmo, to samo, co Wi-Fi.
- Klasy: 1 — 100 m, **2 — 10 m**, 3 — 1 m.
- Potrzebne **parowanie (pairing)** — urządzenia raz się „znają”,
  zwykle z kodem.

**Wi-Fi** — IEEE 802.11, 2,4 / 5 GHz.

**PCMCIA / ExpressCard** — karty rozszerzeń laptopa.

### Co nie jest interfejsem zewnętrznym

- **AGP — wewnętrzny** interfejs (nie zewnętrzny): złącze na płycie
  dla karty graficznej. PCI — magistrala równoległa.
- Projektor, monitor **nie można** podłączyć przez **SATA**: SATA —
  dla dysków.

### Przykład: dobrać kabel

Kasę fiskalną ze złączem DB-9M trzeba podłączyć do portu COM
komputera (też DB-9M). Oba gniazda „wtyki” → potrzebny kabel z dwoma
„gniazdami”: **DB-9F/F**.

### Pułapki na egzaminie

- **i.Link = IEEE 1394 = FireWire**, a nie Bluetooth.
- **IrDA — podczerwień (optyczny)**, a Bluetooth — radio 2,4 GHz.
- Symbol **błyskawicy** = Thunderbolt (a nie „wysokie napięcie”).
- LPT — **równoległy, DB-25, bez zasilania**; COM — szeregowy, DB-9.
- Bluetooth **klasa 2 = 10 m**, a nie 100 m.
- AGP — wewnętrzny, nie ma go wśród portów zewnętrznych.

### Sprawdź się

**1.** Ile linii danych ma port LPT?

<details><summary>Odpowiedź</summary>8 linii danych (plus 4 sterowania i 5 statusu), zasilania nie ma.</details>

**2.** Który interfejs używa promieniowania podczerwonego?

<details><summary>Odpowiedź</summary>IrDA.</details>

**3.** Jaki zasięg ma Bluetooth klasy 2?

<details><summary>Odpowiedź</summary>Około 10 m.</details>

## Interfejsy wideo

### Prostymi słowami

Interfejs wideo — to przewód między kartą graficzną a monitorem. Stare
(VGA) przesyłają obraz sygnałem **analogowym** — jak „pływające”
poziomy napięcia, które psują się na długim kablu. Nowe (DVI-D, HDMI,
DisplayPort) przesyłają **liczby** — obraz albo jest i jest dokładny,
albo go nie ma. HDMI i DisplayPort dodatkowo niosą dźwięk.

### Złącza

| Złącze | Sygnał | Uwaga |
|---|---|---|
| **VGA = D-Sub = DE-15F** | **analogowy** | 15 pinów w 3 rzędach |
| **DVI-A** | tylko analog | |
| **DVI-D** | tylko cyfra | Single / **Dual Link** |
| **DVI-I** | **cyfra + analog** | przejściówka na VGA |
| **HDMI** | cyfra **wideo + audio** | bez strat, HDCP |
| **DisplayPort (DP)** | cyfra, wideo + audio | **jeden ścięty róg** |
| S-Video, kompozyt (RCA), komponent | analog | sprzęt TV |

Szczegóły:

- **VGA (D-Sub, DE-15F)** — niebieskie złącze, 15 pinów w 3 rzędach,
  zwykle ze śrubkami. Litera F — female, „gniazdo” na karcie
  graficznej.
  Telewizor/projektor/tablica interaktywna tylko z wejściem analogowym
  → podłączamy przez VGA.
- **DVI** — białe szerokie złącze. Trzy rodzaje:
  - **DVI-A** — tylko analog;
  - **DVI-D** — tylko cyfra; Single / **Dual Link** (więcej pinów,
    wyższa rozdzielczość);
  - **DVI-I** — **cyfra + analog**, dlatego można przejściówką na VGA.
  - Jak rozpoznać: w DVI-I i DVI-A obok płaskiego styku są 4
    dodatkowe szpilki — to linie analogowe.
- **HDMI** — cyfra **wideo + audio**, bez strat, HDCP (ochrona przed
  kopiowaniem). Rozmiary: A (standard), C (mini), D (micro).
  Wersje: 1.4: 4K@30, 2.0: 4K@60 (18 Gb/s), 2.1: 48 Gb/s.
- **DisplayPort (DP)** — cyfra, wideo + audio. Złącze z **jednym
  ściętym rogiem**, zatrzask; mini-DP; DP++ → pasywna przejściówka na
  HDMI/DVI.

### Karta graficzna i rozdzielczości

- **RAMDAC** na karcie graficznej zamienia sygnał cyfrowy na
  analogowy dla monitora VGA.
- Pozłacane styki HDMI według CKE — **marketing**: „stworzenie
  produktu o charakterze ekskluzywnym…” (nie wpływa na przesyłanie).
  Sygnał cyfrowy albo dochodzi, albo nie — nie ma „czystszego”
  sygnału cyfrowego.
- Błąd „brak sterownika/rozdzielczość 800×600” → **zainstalować
  sterownik karty graficznej**: bez sterownika Windows używa trybu
  podstawowego.
- Rozdzielczości:

| Nazwa | Rozdzielczość |
|---|---|
| HD | 1280×720 |
| Full HD | **1920 × 1080** |
| QHD | 2560×1440 |
| 4K UHD | 3840×2160 |

### Przykład: czym podłączyć projektor

Karta graficzna: DVI-I i HDMI. Projektor w klasie: tylko wejście VGA.
HDMI jest cyfrowe, projektor go nie rozumie. DVI-I niesie jeszcze
analog → **przejściówka DVI-I → VGA** rozwiązuje zadanie.

### Pułapki na egzaminie

- **DVI-I** = cyfra **i** analog; **DVI-A** — tylko analog; DVI-D —
  tylko cyfra.
- **DE-15F = D-Sub = VGA** — analogowy, a nie cyfrowy.
- HDMI przesyła **i dźwięk**; DVI — tylko obraz.
- Ścięty jeden róg — **DisplayPort**, a w HDMI ścięte są dwa rogi.
- Pozłacany HDMI nie daje „lepszego obrazu” — to marketing.

### Sprawdź się

**1.** Które złącze DVI można przejściówką podłączyć do VGA?

<details><summary>Odpowiedź</summary>DVI-I (i DVI-A): ma linie analogowe. DVI-D — nie można.</details>

**2.** Który interfejs niesie cyfrowe wideo i audio bez strat: VGA, DVI-D czy HDMI?

<details><summary>Odpowiedź</summary>HDMI.</details>

**3.** Po instalacji Windows ekran ma tylko 800×600. Co zrobić?

<details><summary>Odpowiedź</summary>Zainstalować sterownik karty graficznej.</details>

## Monitory

### Prostymi słowami

Ekran składa się z milionów punktów — pikseli. Każdy piksel to trzy
małe kolorowe „lampki” (subpiksele): czerwona, zielona i niebieska.
Matryca LCD sama nie świeci, tylko przepuszcza lub zamyka światło
podświetlenia, jak żaluzje w oknie. Typy matryc różnią się tym, jak
dokładnie „obracają się żaluzje” — stąd różnica w kolorze, kątach
widzenia i szybkości.

### Typy matryc LCD

| Matryca | Zalety | Wady |
|---|---|---|
| **TN** | szybka, tania | **najwęższe kąty widzenia**, gorsze kolory |
| **IPS** (S-IPS) | **najlepsze kolory i najszersze kąty** — do grafiki | droższa, dłuższy czas reakcji |
| VA (MVA, PVA) | wysoki kontrast | |
| OLED | prawdziwa czerń, bez podświetlenia | wypalenie |

- Grafika, zdjęcia → **IPS**. Tani szybki monitor do gier → TN.
- OLED — każdy piksel świeci sam, dlatego czerń to po prostu
  wyłączony piksel, a podświetlenie nie jest potrzebne.
- Podświetlenie: CCFL (lampy + **inwerter**) lub LED. Inwerter jest
  potrzebny lampom CCFL do wysokiego napięcia; w LED go nie ma.
- **Plazma**: komórki z gazem; elektrody — adresujące i
  wyświetlające.
- CRT — lampa elektronowa; z nią działało **pióro świetlne** (light
  pen, światłoczuła końcówka): pióro „widziało” moment, gdy wiązka
  przechodziła pod nim, i tak określało punkt na ekranie.

### Parametry

- **Plamka (dot pitch)** = **odległość od początku jednego piksela do
  początku następnego** (mm). Im mniejsza, tym ostrzejszy obraz przy
  tym samym rozmiarze.
- **Częstotliwość odświeżania** — ile razy na sekundę odświeża się
  obraz: 85 razy na sekundę = 85 Hz = **0,085 kHz** (1 kHz = 1000 Hz).
- Czas reakcji (ms) — jak szybko piksel zmienia kolor; kontrast;
  jasność (cd/m²); kąty widzenia; rozdzielczość natywna — „rodzima”
  rozdzielczość matrycy, na której obraz jest najostrzejszy;
  proporcje 16:9.
- **ISO 13406-2 — klasy wad pikseli** (na 1 mln pikseli), klasa II:
  - typ 1 (zawsze świeci) — 2;
  - typ 2 (zawsze ciemny) — 2;
  - **typ 3 (subpiksel) — 5**.
  - Obliczenie: `dopuszczalne = limit × (liczba pikseli / 1 000 000)`,
    zaokrąglić w dół.
  - Przykład 1400×1050 = 1 470 000 px → 5 × 1,47 = 7,35 → **7
    pikseli** typu 3.

Po co to: jeśli wadliwych pikseli nie ma więcej niż norma klasy,
sklep ma prawo nie przyjąć monitora na gwarancję.

### Obliczenia dla monitorów

- Liczba pikseli: Full HD 1920 × 1080 = **2 073 600 px** (≈ 2,07
  Mpx).
- Objętość klatki: px × głębia kolorów.
  1920 × 1080 × 24 bit / 8 = 6 220 800 B ≈ **5,93 MiB**.
  Dzielimy przez 8, by zamienić bity na bajty; 1 MiB = 1 048 576 B.
- Gęstość (PPI): `√(szer² + wys²) / przekątna` — najpierw z
  twierdzenia Pitagorasa wiemy, ile pikseli jest na przekątnej, potem
  dzielimy przez przekątną w calach.
  23" Full HD: √(1920² + 1080²) ≈ 2203 px → 2203 / 23 ≈ **96 PPI**;
  plamka ≈ 25,4 mm / 96 ≈ **0,265 mm**.
- Proporcje: 1920/1080 = 16:9; 1280/1024 = 5:4; 1680/1050 = 16:10.
- Okres odświeżania: T = 1 / f → 60 Hz ≈ 16,7 ms; 85 Hz ≈ 11,8 ms.

```
PPI = √(1920² + 1080²) / 23
    = 2203 / 23 ≈ 96
plamka = 25,4 mm / 96
       ≈ 0,265 mm
```

### Przykład: dopuszczalne wadliwe subpiksele

Monitor 1920×1080, klasa II. Ile wad typu 3 jest dopuszczalne?
1920 × 1080 = 2 073 600 px → 2,0736 mln → 5 × 2,0736 = 10,37 →
zaokrąglamy w dół: **10 subpikseli**.

### Pułapki na egzaminie

- **TN** — **najwęższe** kąty widzenia; **IPS** — najlepsze kolory i
  szerokie kąty.
- **85 Hz = 0,085 kHz** (a nie 8,5 kHz).
- Plamka — od **początku** piksela do **początku** następnego, a nie
  od krawędzi do krawędzi i nie „rozmiar piksela”.
- ISO 13406-2: wynik zaokrągla się **w dół**.
- Pióro świetlne działało z **CRT**, a nie z LCD.

### Sprawdź się

**1.** Która matryca lepsza do grafiki: TN czy IPS?

<details><summary>Odpowiedź</summary>IPS — najlepsze kolory i najszersze kąty widzenia.</details>

**2.** Ile bajtów zajmuje klatka 1280×720 przy 24 bitach?

<details><summary>Odpowiedź</summary>1280 × 720 × 3 B = 2 764 800 B (około 2,64 MiB).</details>

**3.** 75 Hz — ile to kHz?

<details><summary>Odpowiedź</summary>0,075 kHz.</details>

## Projektory

### Prostymi słowami

Projektor — to „monitor bez ekranu”: świeci mocną lampą przez małą
matrycę lub lustra, a obraz otrzymujemy na ścianie lub ekranie.
Główny parametr — jasność: w jasnej sali słabego projektora nie
widać. Lampa z czasem przygasa i wymienia się ją jak materiał
eksploatacyjny.

### Technologie i parametry

- Technologie:
  - **LCD** (3 matryce) — światło dzieli się na trzy kolory, każdy
    przechodzi przez swoją matrycę;
  - **DLP** (mikrolusterka DMD + koło barw) — miliony malutkich
    lusterek odchylają się, a koło po kolei daje kolory;
  - LCoS — hybryda, matryca odbiciowa.
- Jasność — **ANSI lumen**; materiał eksploatacyjny — **lampa
  projekcyjna**.
- **Korekcja trapezowa (keystone)** — przyciski na obudowie do
  korygowania zniekształconego (trapezowego) obrazu. Trapez powstaje,
  gdy projektor stoi niżej lub wyżej ekranu i świeci pod kątem.
- Podłączenie: VGA (DE-15F), HDMI, DP; **nie SATA**.

### Przykład: obraz szerszy u góry niż u dołu

Projektor stoi na ławce i świeci w górę na ekran → obraz — trapez.
Rozwiązanie: **korekcja trapezowa (keystone)** przyciskami na
obudowie (lub wypoziomować projektor).

### Pułapki na egzaminie

- Trapez → keystone, a nie „zmiana rozdzielczości”.
- Materiał eksploatacyjny projektora — **lampa**, a nie toner lub
  filtr.
- Projektora nie podłącza się przez SATA.

### Sprawdź się

**1.** W czym mierzy się jasność projektora?

<details><summary>Odpowiedź</summary>W ANSI lumen.</details>

**2.** Co to jest DMD w projektorze DLP?

<details><summary>Odpowiedź</summary>Matryca mikrolusterek; razem z kołem barw daje obraz.</details>

## Urządzenia wejściowe

### Prostymi słowami

Urządzenia wejściowe przekazują komputerowi to, co robi człowiek:
naciskanie klawiszy, ruchy ręki, dotyki ekranu. Każde urządzenie
„czuje” po swojemu: klawiatura — zwarcie styku, mysz optyczna —
obraz powierzchni, touchpad — zmianę pojemności od palca. Znając
zasadę, łatwo znaleźć przyczynę awarii.

### Klawiatura

- **Klawiatura**: membranowa (**przełącznik membranowy** — częsta
  przyczyna awarii), mechaniczna (każdy klawisz ma swój
  przełącznik).
- Kontroler wysyła **make code** (naciśnięcie) i **break code
  (zwolnienie klawisza)** — zwolnienie. Tak komputer wie, że klawisz
  jest trzymany (np. Shift).
- Zalana słodkim napojem → odłączyć, **przemyć alkoholem
  izopropylowym**, suszyć 24 h. Cukier po wyschnięciu skleja
  membrany, a alkohol go rozpuszcza i szybko odparowuje.

### Mysz i urządzenia wskazujące

- **Mysz optyczna**: LED → powierzchnia → czujnik CMOS → DSP.
  Dioda podświetla blat, czujnik wiele razy na sekundę fotografuje
  powierzchnię, a procesor DSP porównuje zdjęcia i oblicza ruch.
  Laserowa — dioda laserowa.
- Bezprzewodowa „skacze” → **słaba bateria** (wymiana baterii —
  eksploatacja myszy bezprzewodowej).
- Przewodowa reaguje tylko w określonym położeniu → **kabel**
  (przerwany przewód w środku).
- **Touchpad** — **wykrywanie zmiany pojemności (pojemność
  elektryczna)**: palec przewodzi prąd i zmienia pojemność pod sobą.
- **Trackpoint** — reaguje na **siłę i kierunek nacisku** (mały
  „grzybek” między klawiszami G-H-B).
- **Ekran dotykowy** — urządzenie wskazujące; rezystancyjny (nacisk) /
  pojemnościowy (palec).
- Tablet graficzny: pióro nie pozycjonuje kursora → **błędny
  sterownik**.
- Ctrl + kółko myszy — skala ikon na pulpicie.

### Inne urządzenia

- Skaner biometryczny: odcisk palca, tęczówka, **rysy twarzy**.
- **Karta telewizyjna (TV tuner)** — odbiór, przetwarzanie i
  odtwarzanie sygnału TV.

### Przykład: znaleźć przyczynę

1. Mysz bezprzewodowa — kursor „skacze” i zwalnia → bateria.
2. Mysz przewodowa działa tylko, gdy zegnie się przewód → kabel.
3. Na klawiaturę wylano colę, klawisze się kleją → odłączyć,
   przemyć izopropanolem, suszyć 24 h.

### Pułapki na egzaminie

- **BREAK code = zwolnienie klawisza**, make code — naciśnięcie.
- Touchpad działa na **zmianie pojemności**, a nie na nacisku lub
  cieple.
- Trackpoint — **siła i kierunek nacisku**.
- Pióro tabletu graficznego nie działa → najpierw **sterownik**.
- Klawiaturę myje się izopropanolem, a nie wodą z mydłem.

### Sprawdź się

**1.** Co wysyła kontroler klawiatury przy zwolnieniu klawisza?

<details><summary>Odpowiedź</summary>Break code.</details>

**2.** Na jakiej zasadzie działa touchpad?

<details><summary>Odpowiedź</summary>Wykrywanie zmiany pojemności (pojemność elektryczna).</details>

**3.** Co zwykle trzeba zrobić, gdy mysz bezprzewodowa „skacze”?

<details><summary>Odpowiedź</summary>Wymienić baterię.</details>

## Dźwięk

### Prostymi słowami

Dźwięk w komputerze przechowuje się jako liczby. Karta dźwiękowa
zamienia liczby na sygnał elektryczny dla głośników (i odwrotnie dla
mikrofonu), a głośniki zamieniają sygnał na drgania powietrza.
Człowiek słyszy mniej więcej od 20 Hz (niski pomruk) do 20 kHz
(cienki pisk).

### Parametry i urządzenia

- Głośniki:
  - **moc (W)** („10 W”) — jak głośno mogą grać;
  - pasmo przenoszenia **20 Hz – 20 kHz** — zakres częstotliwości,
    który odtwarzają (jak słuch człowieka);
  - **skuteczność (efektywność) w dB** — jak głośno przy tej samej
    mocy.
- Karta dźwiękowa: DAC (odtwarzanie), ADC (nagrywanie), **S/PDIF** —
  cyfrowe wyjście audio.

### Pułapki na egzaminie

- Skuteczność mierzy się w **dB**, moc — w **W**: nie mylić.
- Odtwarzanie — DAC, nagrywanie — ADC.
- S/PDIF — **cyfrowe** wyjście, a nie analogowe wejście mikrofonu.

### Sprawdź się

**1.** Jaki zakres częstotliwości zwykle podaje się dla głośników?

<details><summary>Odpowiedź</summary>20 Hz – 20 kHz (pasmo przenoszenia).</details>

**2.** Jak nazywa się cyfrowe wyjście audio?

<details><summary>Odpowiedź</summary>S/PDIF.</details>

## Zasilacz awaryjny (UPS)

### Prostymi słowami

Zasilacz awaryjny — to duży akumulator między gniazdkiem a
komputerem. Jeśli prąd zniknie, komputer działa dalej z baterii kilka
minut — wystarczy, by zapisać pracę i poprawnie się wyłączyć. Droższe
modele jeszcze „czyszczą” napięcie, by skoki w sieci nie szkodziły
sprzętowi.

### Typy zasilaczy awaryjnych

| Typ | Działanie | IEC 62040-3 |
|---|---|---|
| **Offline / Standby** | przy awarii przełącza się na baterię (czas przełączenia) | VFD |
| **Line-interactive** | + **AVR** (stabilizacja napięcia autotransformatorem) | VI |
| **Online (podwójna konwersja)** | falownik pracuje stale, zerowy czas przełączenia — serwery | VFI |

- **Offline** — w normie komputer zasilany jest prosto z sieci; przy
  awarii przekaźnik przełącza na baterię, na to idzie kilka
  milisekund.
- **Line-interactive** — to samo, plus **AVR**: przy małym obniżeniu
  lub podwyższeniu napięcia autotransformator je wyrównuje, nie
  ruszając baterii.
- **Online (podwójna konwersja)** — prąd zmienny zawsze zamienia się
  w stały (ładuje baterię), a falownik znów robi zmienny. Komputer
  zawsze zasilany jest z falownika, dlatego przełączania nie ma
  wcale. Najdroższy, do serwerów.
- Klasy wg IEC 62040-3: VFD — wyjście zależy od napięcia i
  częstotliwości sieci; VI — zależy tylko od częstotliwości; VFI —
  od sieci nie zależy.

### Moc: VA i W

- Moc: VA (pozorna) i W (czynna);
  `P[W] = S[VA] × cos φ (PF)`. UPS 1000 VA przy PF 0,6 → 600 W.
- PF (współczynnik mocy) — jaka część mocy „pozornej” naprawdę
  pracuje. Dlatego w watach zawsze mniej niż w VA.
- Dobór: sumaryczna moc odbiorników + zapas; czas pracy zależy od
  pojemności akumulatora (Ah) i obciążenia.

### Przykład: dobrać zasilacz i oszacować czas

- Przykład: obciążenie 400 W, PF 0,7 → potrzebne ≥ 400 / 0,7 ≈ 572 VA
  → z zapasem ~25% ≈ **750 VA**.
- Oszacowanie czasu: energia baterii 12 V × 9 Ah = 108 Wh; przy
  obciążeniu 216 W (bez uwzględnienia sprawności) → 108 / 216 = **0,5
  h**.

```
S = P / PF = 400 / 0,7 ≈ 572 VA
572 × 1,25 ≈ 715 → bierzemy 750 VA

E = 12 V × 9 Ah = 108 Wh
t = 108 Wh / 216 W = 0,5 h
```

### Eksploatacja i ochrona

- UPS przeszedł w **tryb awaryjny (bateryjny)** → **awaria zasilania**
  (zniknęło lub mocno spadło napięcie w sieci).
- Listwa przeciwprzepięciowa — ochrona przed przepięciami; dla LAN —
  **ochronnik przepięciowy / urządzenie przeciwprzepięciowe** na
  kabel (piorun może przyjść i po kablu sieciowym).
- Materiał eksploatacyjny UPS — akumulator (wymiana co ~3–5 lat).

### Pułapki na egzaminie

- VA ≠ W: 1000 VA przy PF 0,6 — to tylko 600 W.
- Zerowy czas przełączenia — **online (podwójna konwersja)**, a nie
  offline.
- AVR — cecha **line-interactive**.
- UPS w trybie awaryjnym = problem **zasilania**, a nie sieci LAN.

### Sprawdź się

**1.** Ile watów da zasilacz 1500 VA przy PF 0,6?

<details><summary>Odpowiedź</summary>1500 × 0,6 = 900 W.</details>

**2.** Jaki typ zasilacza dla serwera, gdy potrzebny jest zerowy czas przełączenia?

<details><summary>Odpowiedź</summary>Online (podwójna konwersja), klasa VFI.</details>

**3.** Bateria 12 V 7 Ah, obciążenie 84 W. Ile mniej więcej popracuje?

<details><summary>Odpowiedź</summary>12 × 7 = 84 Wh; 84 / 84 = 1 h (bez sprawności).</details>

## Pozostałe

### Prostymi słowami

Tu zebrano urządzenia, które nie trafiły do innych sekcji, a często
są w testach: zasilanie po kablu sieciowym, przełącznik na kilka
komputerów i sposoby podłączenia urządzeń zewnętrznych.

### Fakty z wyjaśnieniami

- **PoE** (Power over Ethernet): IEEE **802.3af** (15,4 W),
  802.3at (30 W); **injektor PoE** podaje zasilanie po U/UTP.
  Wygodne dla kamer i punktów dostępu pod sufitem — nie trzeba
  gniazdka obok.
- **Przełącznik KVM** — jeden zestaw klawiatura/monitor/mysz na kilka
  komputerów (K — keyboard, V — video, M — mouse).
- Dysk zewnętrzny do laptopa — **USB** (eSATA, Thunderbolt).
- Skaner do komputera — USB (często **Mini USB**); standard skaner ↔
  program — **TWAIN** (patrz printers.pl.md).

### Przykład: kamera pod sufitem

Trzeba powiesić kamerę IP tam, gdzie nie ma gniazdka, a przełącznik
nie ma PoE. Rozwiązanie: **injektor PoE** między przełącznikiem a
kamerą — zasilanie pójdzie tym samym kablem U/UTP. Kamerze do 15,4 W
wystarczy 802.3af.

### Pułapki na egzaminie

- 802.3**af** = 15,4 W, 802.3**at** = 30 W — nie mylić liter.
- KVM — to nie „maszyna wirtualna”, tylko przełącznik klawiatury,
  monitora i myszy.
- TWAIN — standard połączenia skanera z programem, a nie format
  pliku.

### Sprawdź się

**1.** Ile watów daje PoE wg standardu 802.3af?

<details><summary>Odpowiedź</summary>15,4 W.</details>

**2.** Jak pracować na dwóch komputerach jedną klawiaturą, myszą i monitorem?

<details><summary>Odpowiedź</summary>Przez przełącznik KVM.</details>

## Częste pułapki na egzaminie

### Prostymi słowami

Krótkie podsumowanie najczęstszych błędów dotyczących peryferii. Dla
każdego punktu spróbuj powiedzieć „dlaczego”; jeśli nie wychodzi —
wróć do sekcji.

### Podsumowanie

- **DVI-I** = cyfra **i** analog; **DVI-A** — tylko analog; DVI-D —
  tylko cyfra.
- **DE-15F = D-Sub = VGA** (analog); HDMI — cyfrowe audio+wideo bez
  strat.
- Symbol **błyskawicy** = **Thunderbolt**: szeregowy, dwukanałowy,
  dwukierunkowy, przewodowy.
- **i.Link = IEEE 1394 = FireWire**; IrDA — **podczerwień
  (optyczny)**, Bluetooth — radio 2,4 GHz.
- Bluetooth **klasa 2 = 10 m**; LPT = **DB-25**, równoległy, 8 linii
  danych, bez zasilania; ECP — do 2,4 MB/s.
- **TN** — najwęższe kąty widzenia; **IPS** — najlepsze kolory i
  szerokie kąty.
- **85 Hz = 0,085 kHz**; plamka — odległość od **początku** piksela
  do **początku** następnego.
- **BREAK code = zwolnienie klawisza**; touchpad — zmiana
  pojemności.
- UPS w trybie awaryjnym = problem **zasilania**, a nie sieci.
- USB 3.0 = 3.1 Gen 1 = **5 Gb/s**; USB 3.1 Gen 2 = **10 Gb/s**;
  USB 2.0 = 480 Mb/s.

### Sprawdź się

**1.** Co oznacza symbol błyskawicy przy porcie laptopa?

<details><summary>Odpowiedź</summary>Thunderbolt — szeregowy, dwukanałowy, dwukierunkowy, przewodowy interfejs.</details>

**2.** Jak jeszcze nazywa się IEEE 1394?

<details><summary>Odpowiedź</summary>FireWire (Apple) i i.Link (Sony).</details>

**3.** Które złącze wideo — tylko analogowe: DVI-A, DVI-D czy HDMI?

<details><summary>Odpowiedź</summary>DVI-A.</details>
