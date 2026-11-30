# Okablowanie i okablowanie strukturalne

Ten konspekt jest o „przewodach” sieci: jakie są kable, jak prawidłowo
zarabiać wtyk, ile metrów można pociągnąć i czym to wszystko sprawdzać.
Wiele pytań dotyczy tu liczb (90 m, 100 m, 13 mm) i kolorów żył, dlatego
ważne jest zrozumienie, skąd te liczby się biorą.

## Skrętka: kategorie

**Prostymi słowami.** Skrętka to kabel z 8 miedzianych żył skręconych
parami (4 pary). Skręcanie tłumi zakłócenia: zakłócenie działa na obie
żyły pary jednakowo i wzajemnie się odejmuje. Kategoria to „klasa
jakości” kabla: im wyższa kategoria, tym gęściejsza skrętka, lepsza
izolacja i wyższa częstotliwość (MHz), którą kabel wytrzymuje. Większa
częstotliwość → większa szybkość.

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

Nie myl **pasma** (MHz — jaką częstotliwość wytrzymuje kabel) i
**szybkości** (Mb/s — ile danych jest przesyłanych). Cat 5e przy tym
samym 100 MHz co Cat 5 daje 1 Gb/s, bo gigabit używa wszystkich 4 par
naraz, a „e” (enhanced) to zaostrzone wymagania co do zakłóceń.

- Maksymalna długość kanału skrętki (Ethernet) to **100 m**. Dalej sygnał
  zbyt słabnie.
- Złącze „RJ45” poprawnie nazywa się **8P8C** (8 Position 8 Contact):
  8 miejsc i 8 styków. Gniazda dla Cat 6 — 8P8C.
- Moduł **Keystone** — gniazdo do rozetek/paneli: „zatrzaskuje się” w
  rozetce albo panelu krosowym, żyły wbija się narzędziem uderzeniowym.
- Normy parametrów: **TIA/EIA-568-B** (B.1 — ogólne, **B.2 — komponenty
  kat. 5e**), ISO/IEC 11801, EN 50173.

**Przykład: jaką kategorię wybrać.**

- Potrzebny 1 Gb/s na 80 m → wystarczy **Cat 5e**.
- Potrzebny 10 Gb/s na 20 m → pasuje **Cat 6** (do ~55 m).
- Potrzebny 10 Gb/s na 90 m → tylko **Cat 6A** lub wyższa.

**Pułapki na egzaminie**

- „Cat 5e — 1 Gb/s i 250 MHz” — nieprawda: 250 MHz ma Cat 6, Cat 5e ma 100 MHz.
- „Cat 6 nie obsługuje 10 Gb/s” — obsługuje, ale tylko na krótkim odcinku (~55 m).
- Nazwa „RJ45” w pytaniu o dokładną nazwę złącza — poprawna odpowiedź to 8P8C.

**Sprawdź się**

1. Jakie pasmo i szybkość ma Cat 5e?
   <details><summary>Odpowiedź</summary>100 MHz, 1 Gb/s (1000BASE-T, do 100 m).</details>
2. Jaki standard opisuje komponenty kategorii 5e?
   <details><summary>Odpowiedź</summary>TIA/EIA-568-B.2.</details>
3. Czy Cat 6 wystarczy na 10 Gb/s na 20 m?
   <details><summary>Odpowiedź</summary>Tak, Cat 6 daje 10 Gb/s do ~55 m.</details>

## Oznaczenia ekranowania (ISO/IEC 11801: X/YTP)

**Prostymi słowami.** Ekran to metaliczna „odzież” kabla, która nie
wpuszcza zewnętrznych zakłóceń. Oznaczenie czyta się jako „co jest na
całym kablu / co jest na każdej parze + TP (twisted pair)”. Cała trudność
to po prostu przeczytać dwie litery przed i po ukośniku.

X — ekran wspólny całego kabla, Y — ekran każdej pary; U = brak
(unshielded), F = folia, S = oplot (siatka), SF = oplot + folia.

| Oznaczenie | Ekran wspólny | Ekran par |
|---|---|---|
| **U/UTP** | brak | brak |
| **F/UTP** (stare „FTP”) | folia | brak |
| **U/FTP** | brak | **folia na każdej parze** |
| **F/FTP** | folia | folia na każdej parze |
| **S/FTP** (stare S-STP, PiMF) | **oplot** | **folia na każdej parze** |
| SF/UTP | oplot + folia | brak |
| S/UTP | oplot | brak |

- Podwójne ekranowanie w starych oznaczeniach to **S-STP**.
- Przy silnych zakłóceniach elektromagnetycznych — kabel ekranowany
  (FTP Cat 5e i wyżej), a najlepiej **światłowód** (niewrażliwy na
  zakłócenia elektromagnetyczne: płynie w nim światło, nie prąd).

**Przykład: czytamy S/FTP.** Przed ukośnikiem „S” — oplot na całym
kable, po ukośniku „FTP” — każda para w folii. Razem: oplot + folia na
parach. U/FTP: przed ukośnikiem „U” — ekranu wspólnego brak, na parach
folia.

**Pułapki na egzaminie**

- U/FTP ≠ F/UTP: litery te same, ale w pierwszym folia jest na parach,
  w drugim — na całym kablu.
- S to oplot (siatka), a nie „single” ani „shielded foil”.

**Sprawdź się**

1. Co oznacza S/FTP?
   <details><summary>Odpowiedź</summary>Oplot na całym kablu + folia na każdej parze.</details>
2. Jak w starych oznaczeniach nazywa się kabel z podwójnym ekranowaniem?
   <details><summary>Odpowiedź</summary>S-STP.</details>
3. Jaki kabel jest najlepszy przy silnych zakłóceniach elektromagnetycznych?
   <details><summary>Odpowiedź</summary>Światłowód — nie jest wrażliwy na zakłócenia elektromagnetyczne.</details>

## Sekwencja T568A i T568B

**Prostymi słowami.** We wtyku jest 8 styków i każda żyła musi trafić na
„swój”. Standard to po prostu kolejność kolorów od lewej do prawej (wtyk
zatrzaskiem w dół, stykami w górę, kabel do siebie — pin 1 po lewej).
Najważniejsze, żeby pary nie były rozrywane: żyły 3 i 6 to jedna para,
dlatego para niebieska stoi w centrum.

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

Jak zapamiętać T568B: „biało-pomarańczowy, pomarańczowy, biało-zielony,
niebieski, biało-niebieski, zielony, biało-brązowy, brązowy”. Żyła biała
zawsze stoi przed swoją kolorową, oprócz pary niebieskiej (tam najpierw
niebieski).

- W 10/100BASE-T: piny **1,2 — nadawanie (TX)**, **3,6 — odbiór (RX)**.
  W T568B para odbioru to **zielona i biało-zielona**. 1000BASE-T używa
  wszystkich 4 par.
- T568A i T568B różnią się **zamianą par pomarańczowej i zielonej**
  (2 i 3). Para niebieska i brązowa stoją tak samo.

**Przykład.** Na zdjęciu wtyku od lewej do prawej: biało-zielony,
zielony, biało-pomarańczowy, niebieski… Pierwszy pin biało-zielony → to
**T568A**.

**Pułapki na egzaminie**

- W T568A pin 1 — **biało-zielony**; w T568B — biało-pomarańczowy.
- Niebieski na pinie 4, biało-niebieski na pinie 5 — w obu standardach
  (nie odwrotnie).

**Sprawdź się**

1. Jaki kolor jest na pinie 1 w T568B?
   <details><summary>Odpowiedź</summary>Biało-pomarańczowy.</details>
2. Czym różnią się T568A i T568B?
   <details><summary>Odpowiedź</summary>Zamieniono miejscami parę pomarańczową i zieloną (pary 2 i 3).</details>
3. Które piny odbierają dane w 100BASE-T?
   <details><summary>Odpowiedź</summary>3 i 6 (w T568B — biało-zielony i zielony).</details>

## Typy krosówek (patchcordów)

**Prostymi słowami.** Jeśli na obu końcach kolejność żył jest taka sama —
kabel prosty. Jeśli na jednym końcu T568A, a na drugim T568B — kabel
skrosowany: „nadawanie” jednego końca trafia na „odbiór” drugiego. To
potrzebne, gdy łączymy dwa jednakowe urządzenia (komputer z komputerem):
oba nadają na 1,2 i bez przeplotu „krzyczałyby” sobie w usta.

| Typ | Nazwa | Końce | Zastosowanie |
|---|---|---|---|
| Prosty | **prosty (straight-through)** | B–B (lub A–A) | komputer ↔ switch, ruter ↔ switch |
| Skrosowany | **skrosowany, z przeplotem (crossover)** | **A–B**: zamieniają się pary **biało-pomarańczowa/pomarańczowa ↔ biało-zielona/zielona** | komputer ↔ komputer, switch ↔ switch, komputer ↔ ruter (bez Auto-MDI/X) |
| Konsolowy | rollover | 1↔8, 2↔7… | konsola Cisco |

- **Auto-MDI/MDIX** — port sam dopasowuje się do typu kabla. Dlatego w
  nowoczesnych sieciach prawie wszystko działa kablem prostym.

**Przykład: jaki kabel.** Reguła: różne „grupy” urządzeń — prosty,
jednakowe — skrosowany. Grupa 1: komputer, ruter. Grupa 2: switch, hub.

- Komputer ↔ switch — różne grupy → prosty.
- Switch ↔ switch — jedna grupa → skrosowany.
- Komputer ↔ ruter — jedna grupa → skrosowany (bez Auto-MDI/X).

**Pułapki na egzaminie**

- Komputer ↔ ruter — nie prosty, a skrosowany (jeśli nie ma Auto-MDI/X).
- Kabel skrosowany to **A na jednym końcu, B na drugim**, a nie „A–A”.
- Rollover — do konsoli, a nie do łączenia komputerów ze sobą.

**Sprawdź się**

1. Jaki kabel jest potrzebny, aby połączyć dwa przełączniki bez Auto-MDI/X?
   <details><summary>Odpowiedź</summary>Skrosowany: T568A na jednym końcu, T568B na drugim.</details>
2. Jak nazywa się kabel z końcami B–B?
   <details><summary>Odpowiedź</summary>Prosty (straight-through).</details>

## Standardy Ethernet (IEEE 802.3)

**Prostymi słowami.** Nazwa standardu sama się tłumaczy: liczba —
szybkość, BASE — sposób transmisji, litera na końcu — medium (miedź lub
szkło). Naucz się „czytać” nazwę, a tabeli prawie nie trzeba będzie
uczyć się na pamięć.

Rozszyfrowanie: liczba = szybkość Mb/s, BASE = baseband, T = skrętka,
F/S/L = światłowód (S short, L long). Przykład: 1000BASE-LX — 1000 Mb/s,
światłowód, „long” (daleki).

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

- 802.3z — Gigabit Ethernet po światłowodzie (1 Gb). 802.3ab — gigabit po miedzi.
- **PoE** (Power over Ethernet): **802.3af** (15,4 W), 802.3at PoE+ (30 W),
  802.3bt (60/90 W). Zasilanie idzie tym samym kablem co dane: tak
  zasila się kamery i punkty dostępu pod sufitem.

**Przykład: wybieramy standard po odległości.**

- Dwa budynki w odległości 1 km, potrzebny 1 Gb/s. Miedź — maksimum
  100 m, SX — do 550 m. Zostaje **1000BASE-LX** (SMF do 5 km).
- 200 m w hali z silnymi zakłóceniami, 100 Mb/s. Miedź nie dosięgnie i
  łapie zakłócenia → **100BASE-FX** (światłowód).

**Pułapki na egzaminie**

- 802.3ab — miedź, 802.3z — światłowód. Nie odwrotnie.
- 100BASE-TX używa tylko 2 par, 1000BASE-T — wszystkich 4.
- 10BASE2 — 185 m, a nie 200 m (choć „2” w nazwie sugeruje ~200).

**Sprawdź się**

1. Jaki standard opisuje Gigabit Ethernet po skrętce?
   <details><summary>Odpowiedź</summary>IEEE 802.3ab (1000BASE-T).</details>
2. Jaką moc daje PoE 802.3af?
   <details><summary>Odpowiedź</summary>15,4 W.</details>
3. Co oznacza litera L w 1000BASE-LX?
   <details><summary>Odpowiedź</summary>Long — światłowód dalekiego zasięgu (1310 nm, do 5 km po SMF).</details>

## Światłowód

**Prostymi słowami.** W światłowodzie płynie światło wewnątrz cienkiej
szklanej nitki. Światło nie boi się zakłóceń elektrycznych i tłumi się
bardzo wolno, dlatego światłowód bije na kilometry. W włóknie
jednomodowym rdzeń jest tak cienki, że wiązka idzie prawie prosto —
osiąga się największy zasięg. W wielomodowym wiązki „skaczą” różnymi
drogami i dochodzą nierównocześnie — dlatego odległość jest mniejsza.

| | Jednomodowy (SMF) | Wielomodowy (MMF) |
|---|---|---|
| Rdzeń | **9 µm** (9/125) | **50 lub 62,5 µm** |
| Źródło | laser (1310/1550 nm) | LED / VCSEL (850 nm) |
| Zasięg | dziesiątki km | setki m – 2 km |
| Kolor otoczki | żółty | pomarańczowy (OM1/2), turkusowy (OM3/4) |

- Plusy: **pełna odporność na zakłócenia elektromagnetyczne**, duże
  odległości i szybkość. Minus: **drogie elementy aktywne** — dlatego
  rzadko w LAN do stanowisk roboczych.
- Złącza: **SC** (kwadratowe), **LC** (małe), **ST** (bajonet: włożyć i
  obrócić), FC, MT-RJ.
- **Pigtail** — krótki kabel ze złączem, przyspawany do włókna
  **spawarką światłowodową** łukiem elektrycznym.
- Przecinarka (cleaver) — **cięcie włókna**: daje idealnie równy czołek
  przed spawaniem.
- Testowanie — **reflektometr optyczny (OTDR)**, miernik mocy.
- Miedź ↔ światłowód: **konwerter mediów** lub moduł SFP.

**Przykład.** Na zdjęciu żółty kabel z małymi zdwojonymi złączami →
światłowód jednomodowy, złącza LC.

**Pułapki na egzaminie**

- 9 µm — jednomodowy, 50/62,5 µm — wielomodowy (cieńszy = dalej).
- SC — złącze światłowodowe, a nie „złącze do koncentryka” (tam BNC).

**Sprawdź się**

1. Jaka średnica rdzenia ma włókno jednomodowe?
   <details><summary>Odpowiedź</summary>9 µm (9/125).</details>
2. Czym przyspawuje się pigtail do włókna?
   <details><summary>Odpowiedź</summary>Spawarką światłowodową — łukiem elektrycznym.</details>
3. Dlaczego światłowód rzadko prowadzi się do stanowisk roboczych?
   <details><summary>Odpowiedź</summary>Drogie elementy aktywne (karty, moduły, przełączniki).</details>

## Kabel koncentryczny

**Prostymi słowami.** Koncentryk — jedna żyła w centrum, wokół izolacja i
ekran-oplot, jak w kablu antenowym telewizora. Kiedyś budowano nim
sieci-magistrale, teraz został w TV i telewizyjnym Internecie.

- **RG-58** (50 Ω) — 10BASE2, złącza **BNC**, T-konnektor, **terminator BNC
  50 Ω** (zaślepka na końcach magistrali). Wyszedł z użycia przez
  **maks. 10 Mb/s**.
- RG-6 (75 Ω) — TV/telewizyjny Internet, złącze F.
- **HFC** — hybryda światłowodu i koncentryka (telewizja kablowa +
  Internet): do osiedla idzie światłowód, do mieszkania — koncentryk.

**Pułapki na egzaminie**

- Dlaczego RG-58 nie jest już używany? Nie „przez cenę”, a przez **10 Mb/s**.
- 50 Ω — sieć (RG-58), 75 Ω — telewizor (RG-6).

**Sprawdź się**

1. Jakie złącze ma RG-58?
   <details><summary>Odpowiedź</summary>BNC (z T-konnektorem i terminatorem 50 Ω).</details>
2. Czym jest HFC?
   <details><summary>Odpowiedź</summary>Hybrydą światłowodu i koncentryka (telewizja kablowa + Internet).</details>

## Okablowanie strukturalne

**Prostymi słowami.** To kable budynku ułożone „po regułach”, jak
wodociąg: główny pion (magistrala) idzie od głównej szafy do szaf na
kondygnacjach, a od szafy kondygnacyjnej do każdej rozetki w pokojach
idzie okablowanie poziome. Normy określają, ile metrów można ciągnąć i
ile rozetek stawiać, aby sieć działała na pewno.

Normy: **PN-EN 50173** (projektowanie, reguły budowy, parametry,
testowanie), **PN-EN 50174** (montaż), PN-EN 50346 (badania),
**TIA/EIA-568**, ISO/IEC 11801. EN 50167 — kabel **poziomy**.

| Element | Nazwa | Opis |
|---|---|---|
| Główny punkt dystrybucyjny | **MDF**, CD (Campus Distributor) / BD (Building Distributor) | zakończenie kabli magistralnych budynku |
| Kondygnacyjny punkt dystrybucyjny | **FD (Floor Distributor)**, IDF | **obsługuje całą kondygnację** |
| Gniazdo teleinformatyczne | **punkt abonencki (TO)** | koniec okablowania poziomego u użytkownika |
| Okablowanie poziome | **okablowanie poziome** | FD (panel) ↔ gniazdo |
| Pionowe/szkieletowe | **okablowanie pionowe (szkieletowe)** | MDF ↔ FD kondygnacji |

### Kluczowe liczby i skąd się biorą

- Kabel poziomy (panel ↔ gniazdo) — **maks. 90 m**.
- Przewody (patchcord przy komputerze + przewód krosowy w szafie, A+C) —
  **≤ 10 m** łącznie; cały kanał — **100 m**. Logika: 90 + 10 = 100 m —
  granica Ethernetu.
- **1 punkt (podwójne gniazdo 2×RJ45) na 10 m²** biura. Przykład:
  8×5 m = 40 m² → **4 podwójne gniazda**.
- **1 FD na kondygnację** (do ~1000 m²): 3 kondygnacje po 800 m² →
  **3 punkty**.
- **Rozplot pary ≤ 13 mm** — dalej skręcenie przestaje tłumić zakłócenia
  (rośnie NEXT).
- Promień zgięcia UTP ≥ 4 średnice (przy montażu 8) — ostry zgień
  zagniata pary.
- Szafa 19" (rack), wysokość w **U** (1U = 44,45 mm); panel krosowy 1U,
  **organizator kabli**, półki, PDU.
- Dokumentacja powykonawcza zawiera **wyniki testów sieci**.

### Przykład: liczymy gniazda i punkty

Zadanie: sala 6 m × 7 m. Ile podwójnych gniazd?

1. Powierzchnia: 6 · 7 = 42 m².
2. 1 podwójne gniazdo na 10 m²: 42 / 10 = 4,2.
3. Zaokrąglamy w górę (część powierzchni też trzeba obsłużyć) → **5** gniazd.

Zadanie: budynek 2 kondygnacje po 600 m². Ile FD? Każda kondygnacja
mniejsza niż 1000 m² → po jednym na kondygnację → **2**.

**Pułapki na egzaminie**

- 90 m — tylko kabel poziomy, 100 m — cały kanał z przewodami.
- FD — punkt kondygnacyjny, MDF — główny. „F” = floor (kondygnacja).
- PN-EN 50174 — montaż, PN-EN 50173 — projektowanie (nie odwrotnie).

**Sprawdź się**

1. Jaka jest maksymalna długość kabla poziomego?
   <details><summary>Odpowiedź</summary>90 m; razem z przewodami (≤ 10 m) — 100 m.</details>
2. Ile podwójnych gniazd potrzeba w biurze 8×5 m?
   <details><summary>Odpowiedź</summary>4 (40 m², jedno na 10 m²).</details>
3. Na ile można rozpleść parę przy zarabianiu?
   <details><summary>Odpowiedź</summary>Nie więcej niż 13 mm.</details>

## Parametry i testy kabla

**Prostymi słowami.** Gotową linię sprawdza się jak wodociąg: czy nie ma
przerwy, czy nie złączono rur, które nie powinny (zwarcie), czy nie
traci się „ciśnienie” (tłumienie) i czy nie „słychać” sąsiedniej
rozmowy (przesłuchy).

- **Tłumienie (attenuation)** — **spadek mocy sygnału** w parze. Im
  dłuższy kabel, tym większe tłumienie.
- **NEXT** (Near End Crosstalk, **przenik zbliżny**) — przesłuch z jednej
  pary na sąsiednią **na tym samym końcu**; w dB — różnica mocy w parze
  źródłowej i wywołanej. Większa liczba dB → lepiej (przesłuch słabszy).
- FEXT — przenik zdalny (na dalszym końcu); PS-NEXT — sumaryczny; ACR —
  tłumienie/przejściowe; return loss — tłumienie odbiciowe.
- **Przesłuch (przenik)** — przenikanie sygnału między sąsiednimi parami.
- **Mapa połączeń (wire map)** — sprawdza się **testerem okablowania**:
  przerwy, zwarcia, zamienione/rozdzielone pary.
- Testy statyczne wykrywają **przerwy**.
- Dwie LED świecą jednocześnie na bloku głównym i nie świecą na zdalnym →
  **zwarcie**: prąd „skraca” drogę, nie docierając do drugiego końca.
- Miejsce uszkodzenia kabla miedzianego — **reflektometr (TDR)**;
  światłowodu — **OTDR**. Reflektometr wysyła impuls i po czasie powrotu
  echa liczy odległość.

**Przykład.** Tester: na bloku głównym LED 3 i 6 świecą razem, na zdalnym
nie świecą → żyły 3 i 6 zwarte. Jeśli LED 4 nie świeci ani tu, ani tam →
przerwa żyły 4.

**Pułapki na egzaminie**

- NEXT — „bliższy” (zbliżny), FEXT — „dalszy” (zdalny).
- Tester pokazuje mapę połączeń, ale nie mierzy kategorii — to robi
  certyfikator.

**Sprawdź się**

1. Jak nazywa się przesłuch na bliższym końcu?
   <details><summary>Odpowiedź</summary>Przenik zbliżny (NEXT).</details>
2. Czym znajduje się miejsce przerwy w światłowodzie?
   <details><summary>Odpowiedź</summary>Reflektometrem optycznym (OTDR).</details>

## Narzędzia

**Prostymi słowami.** Do każdego złącza — swoje narzędzie. Wtyk RJ45 na
końcu kabla **zaciska się** (zaciskarka). Żyły do rozetki i panelu
krosowego **wbija się** narzędziem uderzeniowym w styki nożowe. Jeśli na
zdjęciu szczypce z gniazdem pod wtyk — to zaciskarka; rączka z ostrzem na
końcu — narzędzie uderzeniowe.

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

**Przykład.** „Którym narzędziem zarabia się przewody w module
Keystone?” → Keystone — gniazdo, żyły wbija się → **narzędzie
uderzeniowe**.

**Pułapki na egzaminie**

- Narzędzie uderzeniowe — do Keystone/LSA, zaciskarka — do wtyków RJ45.
- Tester (mapa połączeń) ≠ certyfikator (parametry kategorii).

**Sprawdź się**

1. Jakim narzędziem zaciska się wtyk 8P8C?
   <details><summary>Odpowiedź</summary>Zaciskarką (crimper).</details>
2. Czym szuka się potrzebnego kabla w pęczku?
   <details><summary>Odpowiedź</summary>Lokalizatorem przewodów (toner).</details>

## Kosztorys

**Prostymi słowami.** Kosztorys to suma materiałów i robocizny. Licz
częściami: ile kabla, ile wtyków, ile godzin — i dopiero na końcu dodaj
VAT.

- 20 krosówek po 1,5 m przy 1 zł/m i wtyku 0,50 zł: kabel 20·1,5 =
  30 zł + wtyki 40·0,5 = 20 zł → **50 zł**. Uwaga: wtyków dwa razy więcej
  niż krosówek — każda ma dwa końce.
- Katalog KNR (Katalog Nakładów Rzeczowych) — do **kosztorysu prac**:
  czas (r-g, roboczogodziny) × stawka.
- Brutto = netto × 1,23 (VAT 23 %).

**Przykład.** 10 krosówek po 2 m, kabel 1,20 zł/m, wtyk 0,40 zł, netto:

1. Kabel: 10 · 2 = 20 m · 1,20 = 24 zł.
2. Wtyki: 10 · 2 = 20 szt · 0,40 = 8 zł.
3. Netto: 32 zł; brutto: 32 · 1,23 = 39,36 zł.

**Pułapki na egzaminie**

- Zapomniano pomnożyć wtyki ×2 — najczęstszy błąd.
- Pytają o netto, a dodałeś VAT (albo odwrotnie) — czytaj pytanie.

**Sprawdź się**

1. Ile wtyków potrzeba na 15 krosówek?
   <details><summary>Odpowiedź</summary>30 — po dwie na kabel.</details>
2. Jak uzyskać brutto z netto?
   <details><summary>Odpowiedź</summary>Pomnożyć przez 1,23 (VAT 23 %).</details>

## Częste pułapki na egzaminie

**Prostymi słowami.** Krótka ściąga. Jeśli punkt jest niejasny — wróć do
sekcji wyżej, tam wyjaśniono „dlaczego”.

- Poziom **90 m**, przewody **10 m**, cały kanał **100 m**; rozplot
  **13 mm**.
- 1 podwójne gniazdo na **10 m²**; FD = punkt kondygnacyjny, MDF =
  główny.
- Cat 5e = **1 Gb/s, 100 MHz**; Cat 6 na 20 m → **10 Gb/s**.
- S/FTP = oplot na całym + folia na każdej parze; U/FTP = bez ekranu
  wspólnego, folia na parach; F/FTP = folia + folia.
- Kabel skrosowany = jeden koniec T568A, drugi T568B.
- W T568A pin 1 — **biało-zielony**; w T568B pin 1 — biało-pomarańczowy.
- 1 km między urządzeniami na 1 Gb/s → **1000BASE-LX**; 200 m w
  zakłóceniach → **100BASE-FX**/światłowód.
- Narzędzie uderzeniowe — do Keystone/LSA, zaciskarka — do wtyków RJ45.
- Światłowód testuje się **reflektometrem optycznym**; SC — złącze
  światłowodowe.
- RG-58 wyszedł z użycia przez **10 Mb/s**.

**Sprawdź się**

1. Jaki standard wybrać dla 1 Gb/s na 1 km?
   <details><summary>Odpowiedź</summary>1000BASE-LX (po włóknie jednomodowym do 5 km).</details>
2. Czym U/FTP różni się od F/FTP?
   <details><summary>Odpowiedź</summary>U/FTP nie ma ekranu wspólnego, F/FTP ma wspólną folię; folię na parach mają oba.</details>
