# Okablowanie i okablowanie strukturalne

## Skrętka: kategorie
**Prostymi słowami.** Skrętka — 8 miedzianych żył w 4 skręconych parach (skręcanie tłumi zakłócenia). Wyższa kategoria → wyższa częstotliwość (MHz) → większa szybkość.

| Kategoria (klasa ISO) | Pasmo | Szybkość | Zastosowanie |
|---|---|---|---|
| Cat 3 (C) | 16 MHz | 10 Mb/s | 10BASE-T, telefonia |
| Cat 5 (D) | 100 MHz | 100 Mb/s | 100BASE-TX |
| **Cat 5e** (D) | **100 MHz** | **1 Gb/s** | 1000BASE-T, 100 m |
| **Cat 6** (E) | 250 MHz | 1 Gb/s (100 m); **10 Gb/s do ~55 m** | 1000BASE-T/TX, 10GBASE-T na krótkich |
| Cat 6A (EA) | 500 MHz | 10 Gb/s na 100 m | 10GBASE-T |
| Cat 7 (F) | 600 MHz | 10 Gb/s | S/FTP, złącza GG45/TERA |
| Cat 7A (FA) | 1000 MHz | 10+ Gb/s | — |
| Cat 8 (I/II) | 2000 MHz | 25/40 Gb/s do 30 m | centrum danych |

- **Pasmo** (MHz) ≠ **szybkość** (Mb/s): Cat 5e przy 100 MHz daje 1 Gb/s — gigabit używa wszystkich 4 par, „e” — zaostrzone wymagania co do zakłóceń.
- Maks. długość kanału skrętki (Ethernet) — **100 m**; „RJ45” poprawnie — **8P8C** (8 Position 8 Contact).
- Moduł **Keystone** — gniazdo do rozetek/paneli krosowych, żyły wbija się narzędziem uderzeniowym.
- Normy: **TIA/EIA-568-B** (B.1 — ogólne, **B.2 — komponenty kat. 5e**), ISO/IEC 11801, EN 50173.

**Przykład: jaką kategorię wybrać.** 1 Gb/s na 80 m → **Cat 5e**; 10 Gb/s na 20 m → **Cat 6** (do ~55 m); 10 Gb/s na 90 m → tylko **Cat 6A** lub wyższa.

**Pułapki na egzaminie**
- 250 MHz ma Cat 6; Cat 5e — 100 MHz.
- Cat 6 obsługuje 10 Gb/s, ale tylko do ~55 m.
- Dokładna nazwa „RJ45” — 8P8C.

**Sprawdź się**
1. Pasmo i szybkość Cat 5e?
   <details><summary>Odpowiedź</summary>100 MHz, 1 Gb/s (1000BASE-T, do 100 m).</details>
2. Standard komponentów kategorii 5e?
   <details><summary>Odpowiedź</summary>TIA/EIA-568-B.2.</details>
3. Czy Cat 6 wystarczy na 10 Gb/s na 20 m?
   <details><summary>Odpowiedź</summary>Tak, Cat 6 daje 10 Gb/s do ~55 m.</details>

## Oznaczenia ekranowania (ISO/IEC 11801: X/YTP)
X — ekran całego kabla, Y — ekran każdej pary, + TP; U = brak (unshielded), F = folia, S = oplot (siatka), SF = oplot + folia.

| Oznaczenie | Ekran wspólny | Ekran par |
|---|---|---|
| **U/UTP** | brak | brak |
| **F/UTP** (stare „FTP”) | folia | brak |
| **U/FTP** | brak | **folia na każdej parze** |
| **F/FTP** | folia | folia na każdej parze |
| **S/FTP** (stare S-STP, PiMF) | **oplot** | **folia na każdej parze** |
| SF/UTP | oplot + folia | brak |
| S/UTP | oplot | brak |

- Podwójne ekranowanie w starych oznaczeniach — **S-STP**.
- Silne zakłócenia elektromagnetyczne — kabel ekranowany (FTP Cat 5e i wyżej), najlepiej **światłowód** (światło, nie prąd).

**Przykład: czytamy S/FTP.** S — oplot na całym kablu, FTP — folia na każdej parze; U/FTP — bez ekranu wspólnego, folia na parach.

**Pułapki na egzaminie**
- U/FTP — folia na parach, F/UTP — na całym kablu.
- S to oplot (siatka), nie „single” ani „shielded foil”.

**Sprawdź się**
1. Co oznacza S/FTP?
   <details><summary>Odpowiedź</summary>Oplot na całym kablu + folia na każdej parze.</details>
2. Podwójne ekranowanie w starych oznaczeniach?
   <details><summary>Odpowiedź</summary>S-STP.</details>
3. Najlepszy kabel przy silnych zakłóceniach elektromagnetycznych?
   <details><summary>Odpowiedź</summary>Światłowód — niewrażliwy na zakłócenia elektromagnetyczne.</details>

## Sekwencja T568A i T568B
Kolory od lewej: wtyk zatrzaskiem w dół, stykami w górę, pin 1 po lewej. Żyły 3 i 6 to jedna para, dlatego para niebieska jest w centrum.

| Pin | T568A | T568B |
|---|---|---|
| 1 | **biało-zielony** | **biało-pomarańczowy** |
| 2 | zielony | pomarańczowy |
| 3 | biało-pomarańczowy | biało-zielony |
| 4 | niebieski | niebieski |
| 5 | biało-niebieski | biało-niebieski |
| 6 | pomarańczowy | zielony |
| 7 | biało-brązowy | biało-brązowy |
| 8 | brązowy | brązowy |

- 10/100BASE-T: piny **1,2 — nadawanie (TX)**, **3,6 — odbiór (RX)**; w T568B odbiór — **zielona i biało-zielona**; 1000BASE-T — wszystkie 4 pary.
- T568A i T568B różnią się **zamianą par pomarańczowej i zielonej** (2 i 3); niebieska i brązowa — tak samo.

**Przykład.** Od lewej: biało-zielony, zielony, biało-pomarańczowy, niebieski… → **T568A**.

**Pułapki na egzaminie**
- Pin 1: T568A — **biało-zielony**, T568B — biało-pomarańczowy.
- Niebieski — pin 4, biało-niebieski — pin 5 w obu standardach.

**Sprawdź się**
1. Kolor pinu 1 w T568B?
   <details><summary>Odpowiedź</summary>Biało-pomarańczowy.</details>
2. Różnica T568A i T568B?
   <details><summary>Odpowiedź</summary>Zamieniona para pomarańczowa i zielona (pary 2 i 3).</details>
3. Piny odbioru w 100BASE-T?
   <details><summary>Odpowiedź</summary>3 i 6 (w T568B — biało-zielony i zielony).</details>

## Typy krosówek (patchcordów)
**Prostymi słowami.** Ta sama kolejność na końcach — kabel prosty; A i B — skrosowany: nadawanie jednego końca trafia na odbiór drugiego (dla dwóch jednakowych urządzeń).

| Typ | Nazwa | Końce | Zastosowanie |
|---|---|---|---|
| Prosty | **prosty (straight-through)** | B–B (lub A–A) | komputer ↔ switch, ruter ↔ switch |
| Skrosowany | **skrosowany, z przeplotem (crossover)** | **A–B**: zamieniają się pary **biało-pomarańczowa/pomarańczowa ↔ biało-zielona/zielona** | komputer ↔ komputer, switch ↔ switch, komputer ↔ ruter (bez Auto-MDI/X) |
| Konsolowy | rollover | 1↔8, 2↔7… | konsola Cisco |

- **Auto-MDI/MDIX** — port sam się dopasowuje, więc dziś prawie wszystko działa kablem prostym.

**Przykład: jaki kabel.** Grupa 1: komputer, ruter; grupa 2: switch, hub. Różne grupy — prosty (komputer ↔ switch), jednakowe — skrosowany (switch ↔ switch; komputer ↔ ruter bez Auto-MDI/X).

**Pułapki na egzaminie**
- Komputer ↔ ruter — skrosowany (bez Auto-MDI/X).
- Skrosowany — **A na jednym końcu, B na drugim**, nie „A–A”.
- Rollover — do konsoli.

**Sprawdź się**
1. Kabel do dwóch przełączników bez Auto-MDI/X?
   <details><summary>Odpowiedź</summary>Skrosowany: T568A na jednym końcu, T568B na drugim.</details>
2. Kabel z końcami B–B?
   <details><summary>Odpowiedź</summary>Prosty (straight-through).</details>

## Standardy Ethernet (IEEE 802.3)
Liczba = szybkość Mb/s, BASE = baseband, T = skrętka, F/S/L = światłowód (S short, L long): 1000BASE-LX — 1000 Mb/s, światłowód, „long”.

| Standard | Medium | Szybkość | Długość |
|---|---|---|---|
| 10BASE5 | gruby koncentryk | 10 Mb/s | 500 m |
| 10BASE2 | cienki koncentryk **RG-58** | 10 Mb/s | 185 m |
| 10BASE-T (802.3i) | UTP Cat 3 | 10 Mb/s | 100 m |
| **100BASE-TX** (802.3u) | **UTP Cat 5** (2 pary) | **100 Mb/s** | 100 m |
| **100BASE-FX** | światłowód wielomod. | 100 Mb/s | do 2 km (dupleks) — na **200 m przy zakłóceniach** |
| **1000BASE-T** (**802.3ab**) | UTP Cat 5e, 4 pary | **1 Gb/s** | 100 m |
| 1000BASE-TX (TIA-854) | UTP Cat 6 | 1 Gb/s | 100 m |
| **1000BASE-SX** (802.3z) | MMF, 850 nm | 1 Gb/s | do 550 m |
| **1000BASE-LX** (802.3z) | MMF/**SMF**, 1310 nm | 1 Gb/s | **550 m (MMF) / 5 km (SMF)** |
| 10GBASE-T (802.3an) | Cat 6A | 10 Gb/s | 100 m |
| **10GBASE-SR** | MMF | 10 Gb/s | **do 400 m** (OM4) |
| 10GBASE-LR / ER | SMF | 10 Gb/s | 10 km / 40 km |

- 802.3z — Gigabit Ethernet po światłowodzie (1 Gb); 802.3ab — po miedzi.
- **PoE** (Power over Ethernet): **802.3af** (15,4 W), 802.3at PoE+ (30 W), 802.3bt (60/90 W) — zasilanie kamer i AP kablem danych.

**Przykład: wybieramy standard po odległości.** 1 km między budynkami, 1 Gb/s: miedź 100 m, SX 550 m → **1000BASE-LX** (SMF do 5 km). 200 m w hali z zakłóceniami, 100 Mb/s → **100BASE-FX** (światłowód).

**Pułapki na egzaminie**
- 802.3ab — miedź, 802.3z — światłowód.
- 100BASE-TX — 2 pary, 1000BASE-T — 4.
- 10BASE2 — 185 m, nie 200 m.

**Sprawdź się**
1. Gigabit Ethernet po skrętce?
   <details><summary>Odpowiedź</summary>IEEE 802.3ab (1000BASE-T).</details>
2. Moc PoE 802.3af?
   <details><summary>Odpowiedź</summary>15,4 W.</details>
3. Litera L w 1000BASE-LX?
   <details><summary>Odpowiedź</summary>Long — światłowód dalekiego zasięgu (1310 nm, do 5 km po SMF).</details>

## Światłowód
**Prostymi słowami.** Światło w szklanej nitce: nie boi się zakłóceń elektrycznych i sięga kilometrów. W jednomodzie wiązka idzie prawie prosto (najdalej), w wielomodzie — różnymi drogami.

| | Jednomodowy (SMF) | Wielomodowy (MMF) |
|---|---|---|
| Rdzeń | **9 µm** (9/125) | **50 lub 62,5 µm** |
| Źródło | laser (1310/1550 nm) | LED / VCSEL (850 nm) |
| Zasięg | dziesiątki km | setki m – 2 km |
| Kolor otoczki | żółty | pomarańczowy (OM1/2), turkusowy (OM3/4) |

- Plusy: **pełna odporność na zakłócenia elektromagnetyczne**, zasięg, szybkość; minus: **drogie elementy aktywne** — rzadko do stanowisk.
- Złącza: **SC** (kwadratowe), **LC** (małe), **ST** (bajonet), FC, MT-RJ.
- **Pigtail** — krótki kabel ze złączem, przyspawany **spawarką światłowodową** łukiem elektrycznym; przecinarka (cleaver) — **cięcie włókna**, równy czołek przed spawaniem.
- Test — **reflektometr optyczny (OTDR)**, miernik mocy; miedź ↔ światłowód — **konwerter mediów** lub SFP.

**Przykład.** Żółty kabel z małymi zdwojonymi złączami → jednomod, LC.

**Pułapki na egzaminie**
- 9 µm — jednomodowy, 50/62,5 µm — wielomodowy (cieńszy = dalej).
- SC — złącze światłowodowe (koncentryczne — BNC).

**Sprawdź się**
1. Rdzeń jednomodu?
   <details><summary>Odpowiedź</summary>9 µm (9/125).</details>
2. Czym przyspawuje się pigtail?
   <details><summary>Odpowiedź</summary>Spawarką światłowodową — łukiem elektrycznym.</details>
3. Dlaczego światłowód rzadko idzie do stanowisk?
   <details><summary>Odpowiedź</summary>Drogie elementy aktywne (karty, moduły, przełączniki).</details>

## Kabel koncentryczny
- **RG-58** (50 Ω) — 10BASE2, złącza **BNC**, T-konnektor, **terminator BNC 50 Ω** na końcach magistrali; wyszedł z użycia przez **maks. 10 Mb/s**.
- RG-6 (75 Ω) — TV/telewizyjny Internet, złącze F.
- **HFC** — hybryda światłowodu i koncentryka (telewizja kablowa + Internet): do osiedla światłowód, do mieszkania koncentryk.

**Pułapki na egzaminie**
- RG-58 nie jest używany przez **10 Mb/s**, nie przez cenę.
- 50 Ω — sieć (RG-58), 75 Ω — TV (RG-6).

**Sprawdź się**
1. Złącze RG-58?
   <details><summary>Odpowiedź</summary>BNC (z T-konnektorem i terminatorem 50 Ω).</details>
2. Czym jest HFC?
   <details><summary>Odpowiedź</summary>Hybrydą światłowodu i koncentryka (telewizja kablowa + Internet).</details>

## Okablowanie strukturalne
**Prostymi słowami.** Magistrala — od głównej szafy do kondygnacyjnych, okablowanie poziome — od szafy kondygnacyjnej do rozetek.

Normy: **PN-EN 50173** (projektowanie, parametry, testowanie), **PN-EN 50174** (montaż), PN-EN 50346 (badania), **TIA/EIA-568**, ISO/IEC 11801; EN 50167 — kabel **poziomy**.

| Element | Nazwa | Opis |
|---|---|---|
| Główny punkt dystrybucyjny | **MDF**, CD (Campus Distributor) / BD (Building Distributor) | zakończenie kabli magistralnych budynku |
| Kondygnacyjny punkt dystrybucyjny | **FD (Floor Distributor)**, IDF | **obsługuje całą kondygnację** |
| Gniazdo teleinformatyczne | **punkt abonencki (TO)** | koniec okablowania poziomego u użytkownika |
| Okablowanie poziome | **okablowanie poziome** | FD (panel) ↔ gniazdo |
| Pionowe/szkieletowe | **okablowanie pionowe (szkieletowe)** | MDF ↔ FD kondygnacji |

### Kluczowe liczby i skąd się biorą
- Kabel poziomy (panel ↔ gniazdo) — **maks. 90 m**; przewody (patchcord + krosowy, A+C) — **≤ 10 m**; kanał — **100 m** (90 + 10).
- **1 punkt (podwójne gniazdo 2×RJ45) na 10 m²**: 8×5 m = 40 m² → **4 podwójne gniazda**.
- **1 FD na kondygnację** (do ~1000 m²): 3 kondygnacje po 800 m² → **3 punkty**.
- **Rozplot pary ≤ 13 mm** — dalej rośnie NEXT.
- Promień zgięcia UTP ≥ 4 średnice (przy montażu 8).
- Szafa 19" (rack), wysokość w **U** (1U = 44,45 mm); panel 1U, **organizator kabli**, półki, PDU.
- Dokumentacja powykonawcza zawiera **wyniki testów sieci**.

### Przykład: liczymy gniazda i punkty
Sala 6 m × 7 m: 6 · 7 = 42 m² → 42 / 10 = 4,2 → w górę → **5** gniazd. 2 kondygnacje po 600 m² (< 1000 m²) → po jednym FD → **2**.

**Pułapki na egzaminie**
- 90 m — kabel poziomy, 100 m — kanał z przewodami.
- FD (floor) — kondygnacyjny, MDF — główny.
- PN-EN 50174 — montaż, PN-EN 50173 — projektowanie.

**Sprawdź się**
1. Maks. długość kabla poziomego?
   <details><summary>Odpowiedź</summary>90 m; z przewodami (≤ 10 m) — 100 m.</details>
2. Podwójnych gniazd w biurze 8×5 m?
   <details><summary>Odpowiedź</summary>4 (40 m², jedno na 10 m²).</details>
3. Dopuszczalny rozplot pary?
   <details><summary>Odpowiedź</summary>Nie więcej niż 13 mm.</details>

## Parametry i testy kabla
- **Tłumienie (attenuation)** — **spadek mocy sygnału** w parze, rośnie z długością.
- **NEXT** (Near End Crosstalk, **przenik zbliżny**) — przesłuch między parami **na tym samym końcu**; więcej dB → lepiej. FEXT — przenik zdalny (dalszy koniec); PS-NEXT — sumaryczny; ACR — tłumienie/przejściowe; return loss — tłumienie odbiciowe.
- **Przesłuch (przenik)** — przenikanie sygnału między sąsiednimi parami.
- **Mapa połączeń (wire map)** — sprawdza się **testerem okablowania**: przerwy, zwarcia, zamienione/rozdzielone pary; testy statyczne wykrywają **przerwy**.
- Dwie LED świecą razem na bloku głównym i nie świecą na zdalnym → **zwarcie**.
- Miejsce uszkodzenia: miedź — **reflektometr (TDR)**, światłowód — **OTDR** (po czasie echa).

**Przykład.** LED 3 i 6 razem na głównym, na zdalnym nie → żyły 3 i 6 zwarte; LED 4 nie świeci nigdzie → przerwa żyły 4.

**Pułapki na egzaminie**
- NEXT — bliższy (zbliżny), FEXT — dalszy (zdalny).
- Tester — mapa połączeń; kategorię mierzy certyfikator.

**Sprawdź się**
1. Przesłuch na bliższym końcu?
   <details><summary>Odpowiedź</summary>Przenik zbliżny (NEXT).</details>
2. Czym szuka się przerwy w światłowodzie?
   <details><summary>Odpowiedź</summary>Reflektometrem optycznym (OTDR).</details>

## Narzędzia
**Prostymi słowami.** Wtyk RJ45 **zaciska się** (zaciskarka), żyły do rozetki i panelu **wbija się** narzędziem uderzeniowym.

| Narzędzie | Nazwa | Przeznaczenie |
|---|---|---|
| Zaciskarka | **zaciskarka** (crimper) | zaciskanie wtyków RJ45 (8P8C) |
| Narzędzie uderzeniowe | **narzędzie uderzeniowe** (punch-down, LSA/110, Krone) | zarabianie żył w **rozetkach, Keystone, panelach krosowych** |
| Ściągacz izolacji | ściągacz izolacji | zdejmowanie izolacji |
| Tester | tester okablowania | **mapa połączeń** |
| Certyfikator | certyfikator | pomiar parametrów kategorii |
| Reflektometr | reflektometr (TDR/OTDR) | odległość do uszkodzenia |
| Lokalizator przewodów | lokalizator przewodów (toner) | szukanie kabla |
| Spawarka | spawarka światłowodowa | spawanie włókna łukiem |

**Przykład.** „Którym narzędziem zarabia się przewody w module Keystone?” → **narzędzie uderzeniowe**.

**Pułapki na egzaminie**
- Uderzeniowe — Keystone/LSA, zaciskarka — wtyki RJ45.
- Tester (mapa połączeń) ≠ certyfikator (parametry kategorii).

**Sprawdź się**
1. Narzędzie do zaciskania 8P8C?
   <details><summary>Odpowiedź</summary>Zaciskarka (crimper).</details>
2. Czym znaleźć kabel w pęczku?
   <details><summary>Odpowiedź</summary>Lokalizatorem przewodów (toner).</details>

## Kosztorys
- 20 krosówek po 1,5 m, 1 zł/m, wtyk 0,50 zł: kabel 20·1,5 = 30 zł + wtyki 40·0,5 = 20 zł → **50 zł** (dwa końce — wtyków dwa razy więcej).
- Katalog KNR (Katalog Nakładów Rzeczowych) — do **kosztorysu prac**: czas (r-g, roboczogodziny) × stawka.
- Brutto = netto × 1,23 (VAT 23 %).

**Przykład.** 10 krosówek po 2 m, 1,20 zł/m, wtyk 0,40 zł: kabel 20 m · 1,20 = 24 zł; wtyki 20 szt · 0,40 = 8 zł; netto 32 zł; brutto 32 · 1,23 = 39,36 zł.

**Pułapki na egzaminie**
- Wtyki ×2 — najczęstszy błąd.
- Netto czy brutto — czytaj pytanie.

**Sprawdź się**
1. Wtyków na 15 krosówek?
   <details><summary>Odpowiedź</summary>30 — po dwie na kabel.</details>
2. Brutto z netto?
   <details><summary>Odpowiedź</summary>Pomnożyć przez 1,23 (VAT 23 %).</details>

## Częste pułapki na egzaminie
- Poziom **90 m**, przewody **10 m**, kanał **100 m**; rozplot **13 mm**.
- 1 podwójne gniazdo na **10 m²**; FD — kondygnacyjny, MDF — główny.
- Cat 5e = **1 Gb/s, 100 MHz**; Cat 6 na 20 m → **10 Gb/s**.
- S/FTP = oplot + folia na parach; U/FTP = folia na parach bez wspólnego; F/FTP = folia + folia.
- Skrosowany = T568A + T568B; pin 1: T568A **biało-zielony**, T568B biało-pomarańczowy.
- 1 km na 1 Gb/s → **1000BASE-LX**; 200 m w zakłóceniach → **100BASE-FX**/światłowód.
- Uderzeniowe — Keystone/LSA, zaciskarka — RJ45.
- Światłowód — **reflektometrem optycznym**; SC — złącze światłowodowe.
- RG-58 wyszedł z użycia przez **10 Mb/s**.

**Sprawdź się**
1. Standard dla 1 Gb/s na 1 km?
   <details><summary>Odpowiedź</summary>1000BASE-LX (po jednomodzie do 5 km).</details>
2. U/FTP a F/FTP?
   <details><summary>Odpowiedź</summary>U/FTP nie ma ekranu wspólnego, F/FTP ma wspólną folię; folię na parach mają oba.</details>
