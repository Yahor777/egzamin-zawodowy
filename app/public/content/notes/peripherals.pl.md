# Urządzenia peryferyjne i interfejsy

Peryferyjne — wszystko podłączane z zewnątrz; interfejs — złącze,
kabel i „język” danych.

## USB (Universal Serial Bus)

### Prostymi słowami

Gniazdo do wszystkiego; dane szeregowo, hot-plug.

### Podstawowe właściwości

- **Szeregowy** (para przewodów), **hot-plug**, **127 urządzeń** na kontroler (przez huby), **dostarcza zasilanie**.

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

Nazwy zmieniały się — patrz na „Gen”. **USB 3.0, 3.1 Gen 1 i 3.2 Gen 1 — to to samo, 5 Gb/s.**

- **Szeregowy (szeregowy)**, **hot-plug**; do 127 urządzeń na kontroler (przez huby); **dostarcza zasilanie**.

Szybkości w **Mb/s i Gb/s** to **bity**; /8 → bajty: USB 2.0 = 480/8 = 60 MB/s.

### Złącza i jak je rozpoznać

- A (płaskie, PC), B (kwadratowe, drukarka), **Mini-USB** (stare skanery, aparaty), Micro-USB, **USB-C** (symetryczne).
- Port USB 3.x zwykle **niebieski**; kabel 2.0 do 5 m (dalej hub z zasilaniem).

### Przykład: policzyć porty i wybrać interfejs

Czarne/białe = 2.0, niebieskie = 3.0; header na płycie = zwykle 2
porty → 2 niebieskie + header = ile portów USB 3.0 można uzyskać: **4 porty USB 3.0**.

- Dysk 3,5" 5 TB → **USB 3.1 Gen 2** (10 Gb/s).
- Drukarka LPT ↔ PC tylko z USB → **adapter USB na LPT**.

### Pułapki na egzaminie

- USB 2.0 = **480 Mb/s** (megabity), nie 480 MB/s.
- **USB 3.0 = 3.1 Gen 1 = 5 Gb/s**; 10 Gb/s = **3.1 Gen 2**.
- Niebieski port — USB 3.x, nie „dla klawiatury”.
- USB szeregowy, nie równoległy.

### Sprawdź się

**1.** Jaka szybkość ma USB 3.2 Gen 1?

<details><summary>Odpowiedź</summary>5 Gb/s — to samo, co USB 3.0 i USB 3.1 Gen 1.</details>

**2.** Ile urządzeń można podłączyć do jednego kontrolera USB?

<details><summary>Odpowiedź</summary>Do 127 (przez huby).</details>

**3.** Jakim złączem zwykle podłącza się stare skanery i aparaty?

<details><summary>Odpowiedź</summary>Mini-USB.</details>

## Inne interfejsy szeregowe/równoległe

### Prostymi słowami

Rozpoznać port: równoległy/szeregowy, przewodowy/bezprzewodowy.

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

- **IEEE 1394 (FireWire, i.Link)** — 1394a 400 Mb/s, 1394b 800 Mb/s; kamery cyfrowe; pozwala na **bezpośrednie połączenie dwóch urządzeń** bez komputera (kamera ↔ kamera); = FireWire = **i.Link**.
- **Thunderbolt** (symbol **błyskawicy**) — **szeregowy, dwukanałowy, dwukierunkowy, przewodowy**; TB1 10, TB2 20, TB3/TB4 40 Gb/s (USB-C); PCIe + DisplayPort → monitory i dyski.
- **LPT / Centronics / IEEE 1284** — **8 linii danych, 4 sterowania, 5 statusu, bez zasilania**: 8 bitów naraz; PC — **DB-25** (25 styków), drukarka — Centronics-36; tryby SPP, EPP, **ECP (do 2,4 MB/s, DMA magistrali ISA — skanery, urządzenia wielofunkcyjne)**.
- **RS-232 / COM** — **DB-9 (DE-9)**, 9 styków; kasa DB-9M ↔ PC DB-9M → kabel **DB-9F/F** (M — wtyk, F — gniazdo).
- **PS/2** — mini-DIN 6: fioletowy klawiatura, zielony mysz.
- **IrDA** — podczerwień, **bezprzewodowa optyczna**, ~1 m, bezpośrednia widoczność.
- **Bluetooth** — **radio 2,4 GHz ISM**; klasy: 1 — 100 m, **2 — 10 m**, 3 — 1 m; potrzebne **parowanie (pairing)**.
- **Wi-Fi** — IEEE 802.11, 2,4 / 5 GHz. **PCMCIA / ExpressCard** — karty rozszerzeń laptopa.

### Co nie jest interfejsem zewnętrznym

**AGP — wewnętrzny** (złącze na płycie dla GPU); PCI — magistrala
równoległa; monitor **nie można** przez **SATA** (dla dysków).

### Przykład: dobrać kabel

Kasa DB-9M → PC DB-9M: oba wtyki → kabel **DB-9F/F**.

### Pułapki na egzaminie

- **i.Link = IEEE 1394 = FireWire**, nie Bluetooth.
- **IrDA — podczerwień (optyczny)**; Bluetooth — radio 2,4 GHz.
- Symbol **błyskawicy** = Thunderbolt (nie „wysokie napięcie”).
- LPT — **równoległy, DB-25, bez zasilania**; COM — szeregowy, DB-9.
- Bluetooth **klasa 2 = 10 m**, nie 100 m.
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

Stare (VGA) — sygnałem **analogowym**; nowe (DVI-D, HDMI, DP) — **liczby** (cyfra). HDMI i DP niosą dźwięk.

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

- **VGA (D-Sub, DE-15F)** — niebieskie, 15 pinów w 3 rzędach, śrubki; F = female na karcie; wejścia analogowe → VGA.
- **DVI** — białe szerokie; Dual Link — więcej pinów, wyższa rozdzielczość; w DVI-I/A obok płaskiego styku 4 szpilki — linie analogowe.
- **HDMI** — rozmiary A, C (mini), D (micro); 1.4: 4K@30; 2.0: 4K@60 (18 Gb/s); 2.1: 48 Gb/s.
- **DP** — z **jednym ściętym rogiem**, zatrzask; mini-DP; DP++ → pasywna przejściówka na HDMI/DVI.

### Karta graficzna i rozdzielczości

- **RAMDAC** — cyfra → analog dla VGA.
- Pozłacane HDMI wg CKE — **marketing** („produkt ekskluzywny”): cyfra dochodzi albo nie.
- 800×600 po instalacji → **zainstalować sterownik karty graficznej**.

| Nazwa | Rozdzielczość |
|---|---|
| HD | 1280×720 |
| Full HD | **1920 × 1080** |
| QHD | 2560×1440 |
| 4K UHD | 3840×2160 |

### Przykład: czym podłączyć projektor

Karta DVI-I + HDMI, projektor VGA → **przejściówka DVI-I → VGA**.

### Pułapki na egzaminie

- **DVI-I** = cyfra **i** analog; **DVI-A** — tylko analog; DVI-D — tylko cyfra.
- **DE-15F = D-Sub = VGA** — analogowy.
- HDMI — **i dźwięk**; DVI — tylko obraz.
- Jeden ścięty róg — **DisplayPort**; HDMI — dwa ścięte rogi.
- Pozłacany HDMI nie daje „lepszego obrazu” — marketing.

### Sprawdź się

**1.** Które złącze DVI można przejściówką podłączyć do VGA?

<details><summary>Odpowiedź</summary>DVI-I (i DVI-A): ma linie analogowe. DVI-D — nie można.</details>

**2.** Który interfejs niesie cyfrowe wideo i audio bez strat: VGA, DVI-D czy HDMI?

<details><summary>Odpowiedź</summary>HDMI.</details>

**3.** Po instalacji Windows ekran ma tylko 800×600. Co zrobić?

<details><summary>Odpowiedź</summary>Zainstalować sterownik karty graficznej.</details>

## Monitory

### Prostymi słowami

Piksel = 3 subpiksele RGB; LCD nie świeci samo — przepuszcza
podświetlenie.

### Typy matryc LCD

| Matryca | Zalety | Wady |
|---|---|---|
| **TN** | szybka, tania | **najwęższe kąty widzenia**, gorsze kolory |
| **IPS** (S-IPS) | **najlepsze kolory i najszersze kąty** — do grafiki | droższa, dłuższy czas reakcji |
| VA (MVA, PVA) | wysoki kontrast | |
| OLED | prawdziwa czerń, bez podświetlenia | wypalenie |

- Grafika → **IPS**; tani szybki → TN. OLED — piksel świeci sam.
- Podświetlenie: CCFL (lampy + **inwerter**) lub LED (bez inwertera).
- **Plazma** — komórki z gazem; elektrody adresujące i wyświetlające. CRT — lampa elektronowa; **pióro świetlne** (light pen) wykrywało przejście wiązki.

### Parametry

- **Plamka (dot pitch)** — **odległość od początku jednego piksela do początku następnego** (mm); mniejsza = ostrzej.
- **Częstotliwość odświeżania** — 85×/s = 85 Hz = **0,085 kHz** (1 kHz = 1000 Hz).
- Czas reakcji (ms), kontrast, jasność (cd/m²), kąty, rozdzielczość natywna, 16:9.
- **ISO 13406-2 — klasy wad pikseli** (na 1 mln), klasa II: typ 1 (zawsze świeci) — 2; typ 2 (zawsze ciemny) — 2; **typ 3 (subpiksel) — 5**. `dopuszczalne = limit × (liczba pikseli / 1 000 000)`, w dół. Np. 1400×1050 = 1 470 000 px → 5 × 1,47 = 7,35 → **7 pikseli**; norma = granica gwarancji.

### Obliczenia dla monitorów

- 1920 × 1080 = **2 073 600 px** (≈ 2,07 Mpx).
- Klatka: 1920 × 1080 × 24 bit / 8 = 6 220 800 B ≈ **5,93 MiB** (1 MiB = 1 048 576 B).
- PPI: `√(szer² + wys²) / przekątna`; 23" Full HD: √(1920² + 1080²) ≈ 2203 px → 2203 / 23 ≈ 96 → **96 PPI**; plamka ≈ 25,4 mm / 96 ≈ **0,265 mm**.
- Proporcje: 1920/1080 = 16:9; 1280/1024 = 5:4; 1680/1050 = 16:10.
- T = 1/f: 60 Hz ≈ 16,7 ms; 85 Hz ≈ 11,8 ms.

### Przykład: dopuszczalne wadliwe subpiksele

1920×1080, klasa II, typ 3: 2,0736 mln → 5 × 2,0736 = 10,37 →
**10 subpikseli**.

### Pułapki na egzaminie

- **TN** — **najwęższe** kąty; **IPS** — najlepsze kolory.
- **85 Hz = 0,085 kHz** (nie 8,5 kHz).
- Plamka — od **początku** do **początku** piksela.
- ISO 13406-2: zaokrąglenie **w dół**.
- Pióro świetlne — z **CRT**, nie LCD.

### Sprawdź się

**1.** Która matryca lepsza do grafiki: TN czy IPS?

<details><summary>Odpowiedź</summary>IPS — najlepsze kolory i najszersze kąty widzenia.</details>

**2.** Ile bajtów zajmuje klatka 1280×720 przy 24 bitach?

<details><summary>Odpowiedź</summary>1280 × 720 × 3 B = 2 764 800 B (około 2,64 MiB).</details>

**3.** 75 Hz — ile to kHz?

<details><summary>Odpowiedź</summary>0,075 kHz.</details>

## Projektory

### Prostymi słowami

Lampa świeci przez matrycę/lustra; parametr — jasność.

### Technologie i parametry

- **LCD** — 3 matryce (po jednej na kolor); **DLP** — mikrolusterka **DMD** + koło barw; LCoS — hybryda odbiciowa.
- Jasność — **ANSI lumen**; materiał eksploatacyjny — **lampa projekcyjna**.
- **korekcja trapezowa (keystone)** — przyciski korygują obraz trapezowy (świecenie pod kątem).
- Podłączenie: VGA (DE-15F), HDMI, DP; **nie SATA**.

### Przykład: obraz szerszy u góry niż u dołu

Projektor świeci w górę → trapez → **keystone** przyciskami (lub
wypoziomować).

### Pułapki na egzaminie

- Trapez → keystone, nie „rozdzielczość”.
- Materiał eksploatacyjny — **lampa**, nie toner/filtr.
- Nie podłączać przez SATA.

### Sprawdź się

**1.** W czym mierzy się jasność projektora?

<details><summary>Odpowiedź</summary>W ANSI lumen.</details>

**2.** Co to jest DMD w projektorze DLP?

<details><summary>Odpowiedź</summary>Matryca mikrolusterek; razem z kołem barw daje obraz.</details>

## Urządzenia wejściowe

### Prostymi słowami

Każde „czuje” inaczej: styk, powierzchnia, pojemność.

### Klawiatura

**Klawiatura** — membranowa lub mechaniczna.

- Membranowa (**przełącznik membranowy** — częsta awaria) / mechaniczna (własny przełącznik na klawisz).
- Kontroler: **make code** (naciśnięcie), **break code (zwolnienie klawisza)**.
- Zalana słodkim → odłączyć, **przemyć alkoholem izopropylowym**, suszyć 24 h.

### Mysz i urządzenia wskazujące

- **Mysz optyczna**: LED → powierzchnia → CMOS → DSP; laserowa — dioda laserowa.
- Bezprzewodowa „skacze” → **słaba bateria** (wymiana = eksploatacja); przewodowa przy zgięciu → **kabel** (przerwa).
- **Touchpad** — działa na **wykrywanie zmiany pojemności (pojemność elektryczna)**. **Trackpoint** — reaguje na **siłę i kierunek nacisku** (między G-H-B). **Ekran dotykowy** — rezystancyjny (nacisk) / pojemnościowy (palec).
- Pióro tabletu nie pozycjonuje → **błędny sterownik** (najpierw **sterownik**). Ctrl + kółko — skala ikon.

### Inne urządzenia

Biometria: odcisk palca, tęczówka, **rysy twarzy**. **karta telewizyjna (TV tuner)** — odbiór, przetwarzanie, odtwarzanie sygnału TV.

### Przykład: znaleźć przyczynę

1. Bezprzewodowa „skacze” → bateria. 2. Przewodowa przy zgięciu → kabel. 3. Zalana colą → alkohol izopropylowy, 24 h.

### Pułapki na egzaminie

- **BREAK code = zwolnienie**, make code — naciśnięcie.
- Touchpad — **zmianie pojemności**, nie nacisk/ciepło.
- Trackpoint — **siła i kierunek nacisku**; **BREAK code = zwolnienie klawisza**.
- Pióro tabletu → **błędny sterownik**.
- Klawiatura — alkohol izopropylowy, nie woda z mydłem.

### Sprawdź się

**1.** Co wysyła kontroler klawiatury przy zwolnieniu klawisza?

<details><summary>Odpowiedź</summary>Break code.</details>

**2.** Na jakiej zasadzie działa touchpad?

<details><summary>Odpowiedź</summary>Wykrywanie zmiany pojemności (pojemność elektryczna).</details>

**3.** Co zwykle trzeba zrobić, gdy mysz bezprzewodowa „skacze”?

<details><summary>Odpowiedź</summary>Wymienić baterię.</details>

## Dźwięk

### Prostymi słowami

Dźwięk = liczby; karta → sygnał dla głośników/od mikrofonu. Słuch:
~20 Hz – 20 kHz.

### Parametry i urządzenia

- Głośniki: **moc (W)** („10 W”), pasmo **20 Hz – 20 kHz**, **skuteczność (efektywność) w dB** — głośność przy tej samej mocy.
- Karta: DAC (odtwarzanie), ADC (nagrywanie), **S/PDIF** — cyfrowe wyjście.

### Pułapki na egzaminie

- Skuteczność w **dB**, moc w **W** — nie mylić.
- Odtwarzanie — DAC, nagrywanie — ADC.
- S/PDIF — **cyfrowe** wyjście, nie wejście mikrofonu.

### Sprawdź się

**1.** Jaki zakres częstotliwości zwykle podaje się dla głośników?

<details><summary>Odpowiedź</summary>20 Hz – 20 kHz (pasmo przenoszenia).</details>

**2.** Jak nazywa się cyfrowe wyjście audio?

<details><summary>Odpowiedź</summary>S/PDIF.</details>

## Zasilacz awaryjny (UPS)

### Prostymi słowami

Akumulator między gniazdkiem a PC — kilka minut na zapis.

### Typy zasilaczy awaryjnych

| Typ | Działanie | IEC 62040-3 |
|---|---|---|
| **Offline / Standby** | przy awarii przełącza na baterię (czas przełączenia) | VFD |
| **Line-interactive** | + **AVR** (stabilizacja autotransformatorem) | VI |
| **Online (podwójna konwersja)** | falownik stale, zero przełączenia — serwery | VFI |

- **Offline** — normalnie z sieci; przekaźnik na baterię w kilka ms.
- **Line-interactive** — + **AVR** wyrównuje odchylenia bez baterii.
- **Online (podwójna konwersja)** — AC→DC→falownik→AC: PC zawsze z falownika → zero przełączania; najdroższy, do serwerów.
- Klasy IEC 62040-3: VFD — zależy od napięcia i częstotliwości sieci; VI — tylko od częstotliwości; VFI — nie zależy.

### Moc: VA i W

- `P[W] = S[VA] × cos φ (PF)`; 1000 VA przy PF 0,6 → 600 W (W < VA).
- Dobór: suma mocy + zapas; czas — pojemność (Ah) i obciążenie.

### Przykład: dobrać zasilacz i oszacować czas

- Obciążenie 400 W, PF 0,7 → S = P / PF = 400 / 0,7 ≈ 572 VA → 572 × 1,25 ≈ 715 → **750 VA** (zapas ~25%).
- E = 12 V × 9 Ah = 108 Wh; t = 108 Wh / 216 W = 108 / 216 = **0,5 h** (bez sprawności).

### Eksploatacja i ochrona

- UPS przeszedł w **tryb awaryjny (bateryjny)** → **awaria zasilania**.
- Listwa przeciwprzepięciowa; LAN — **ochronnik przepięciowy / urządzenie przeciwprzepięciowe** na kabel.
- Materiał eksploatacyjny — akumulator (~3–5 lat).

### Pułapki na egzaminie

- VA ≠ W: 1000 VA przy PF 0,6 = 600 W.
- Zero przełączenia — **online (podwójna konwersja)**.
- AVR — **line-interactive**.
- UPS awaryjny = problem **zasilania**, nie LAN.

### Sprawdź się

**1.** Ile watów da zasilacz 1500 VA przy PF 0,6?

<details><summary>Odpowiedź</summary>1500 × 0,6 = 900 W.</details>

**2.** Jaki typ zasilacza dla serwera, gdy potrzebny jest zerowy czas przełączenia?

<details><summary>Odpowiedź</summary>Online (podwójna konwersja), klasa VFI.</details>

**3.** Bateria 12 V 7 Ah, obciążenie 84 W. Ile mniej więcej popracuje?

<details><summary>Odpowiedź</summary>12 × 7 = 84 Wh; 84 / 84 = 1 h (bez sprawności).</details>

## Pozostałe

### Prostymi słowami

PoE, KVM, podłączanie peryferii.

### Fakty z wyjaśnieniami

- **PoE**: IEEE **802.3af** (15,4 W), 802.3at (30 W); **injektor PoE** — zasilanie po U/UTP (kamery, AP bez gniazdka).
- **Przełącznik KVM** — jedna klawiatura/monitor/mysz na kilka PC (K — keyboard, V — video, M — mouse).
- Dysk zewnętrzny — **USB** (eSATA, Thunderbolt).
- Skaner — USB (często **Mini USB**); standard skaner ↔ program — **TWAIN** (patrz printers.pl.md).

### Przykład: kamera pod sufitem

Brak gniazdka i PoE → **injektor PoE** między przełącznik a kamerę
(do 15,4 W wystarczy 802.3af).

### Pułapki na egzaminie

- 802.3**af** = 15,4 W, 802.3**at** = 30 W — nie mylić liter.
- Przełącznik KVM — nie „maszyna wirtualna”.
- TWAIN — standard skaner ↔ program, nie format pliku.

### Sprawdź się

**1.** Ile watów daje PoE wg standardu 802.3af?

<details><summary>Odpowiedź</summary>15,4 W.</details>

**2.** Jak pracować na dwóch komputerach jedną klawiaturą, myszą i monitorem?

<details><summary>Odpowiedź</summary>Przez przełącznik KVM.</details>

## Częste pułapki na egzaminie

### Prostymi słowami

Najczęstsze błędy.

### Podsumowanie

- **DVI-I** = cyfra **i** analog; **DVI-A** — tylko analog; DVI-D — tylko cyfra.
- **DE-15F = D-Sub = VGA** (analog); HDMI — cyfrowe audio+wideo bez strat.
- **błyskawicy** = **Thunderbolt**: szeregowy, dwukanałowy, dwukierunkowy, przewodowy.
- **i.Link = IEEE 1394 = FireWire**; IrDA — **podczerwień (optyczny)**, Bluetooth — radio 2,4 GHz.
- Bluetooth **klasa 2 = 10 m**; LPT = **DB-25**, równoległy, 8 linii danych, bez zasilania; ECP — do 2,4 MB/s.
- **TN** — najwęższe kąty; **IPS** — najlepsze kolory.
- **85 Hz = 0,085 kHz**; plamka — od **początku** do **początku** piksela.
- **BREAK code = zwolnienie klawisza**; touchpad — **zmianie pojemności**.
- UPS awaryjny = problem **zasilania**, nie sieci.
- USB 3.0 = 3.1 Gen 1 = **5 Gb/s**; USB 3.1 Gen 2 = **10 Gb/s**; USB 2.0 = 480 Mb/s.

### Sprawdź się

**1.** Co oznacza symbol błyskawicy przy porcie laptopa?

<details><summary>Odpowiedź</summary>Thunderbolt — szeregowy, dwukanałowy, dwukierunkowy, przewodowy interfejs.</details>

**2.** Jak jeszcze nazywa się IEEE 1394?

<details><summary>Odpowiedź</summary>FireWire (Apple) i i.Link (Sony).</details>

**3.** Które złącze wideo — tylko analogowe: DVI-A, DVI-D czy HDMI?

<details><summary>Odpowiedź</summary>DVI-A.</details>
