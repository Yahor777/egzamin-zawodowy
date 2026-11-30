# Urządzenia sieciowe, topologie i Wi‑Fi

Ten konspekt wyjaśnia, z jakich „pudełek” składa się sieć, jak są one
połączone i jak działa sieć bezprzewodowa. Prawie każde pytanie
egzaminacyjne z tego tematu sprowadza się do jednego z trzech pytań:
„na której warstwie OSI działa urządzenie”, „co ono dzieli — domeny
kolizji czy broadcast” oraz „jaki standard pasuje”.

## Urządzenia według warstw OSI

**Prostymi słowami.** Wyobraź sobie pocztę. Repeater to głośnik: tylko
wzmacnia dźwięk i nie rozumie słów. Switch to listonosz w jednym domu:
czyta numer mieszkania (adres MAC) i zanosi list tylko tam. Ruter to
sortownia między miastami: patrzy na adres miasta (adres IP) i wybiera
kierunek. Im „mądrzejsze” urządzenie, tym wyższa warstwa OSI.

### Dwa pojęcia potrzebne do zrozumienia tabeli

- **Domena kolizyjna** — część sieci, w której dwa urządzenia mówiące
  jednocześnie „przekrzykują” się (kolizja). Im mniej urządzeń w jednej
  domenie, tym mniej kolizji.
- **Domena broadcast** — część sieci, do której dociera ramka
  rozgłoszeniowa („do wszystkich”). Zatrzymuje ją tylko urządzenie
  warstwy 3 (ruter) albo podział na VLAN.

### Tabela urządzeń

| Urządzenie | Nazwa polska | Warstwa |
|---|---|---|
| Repeater | wzmacniak, regenerator (repeater) | 1 |
| Koncentrator | **koncentrator (hub)** | 1 |
| Most | **most (bridge)** | 2 |
| Przełącznik | **przełącznik (switch)** | 2 |
| Ruter | **ruter (router)** | 3 |
| Przełącznik L3 | przełącznik warstwy 3 | 3 |
| Punkt dostępu | **punkt dostępu (access point, AP)** | 2 |
| Modem | modem | 1 |
| Karta sieciowa | karta sieciowa (NIC) | 1–2 |
| Konwerter mediów | **konwerter mediów (media converter)** | 1 |
| Zapora sieciowa | **zapora sieciowa (firewall)** | 3–7 |
| Inżektor PoE | zasilacz PoE | 1 |

### Co robi każde urządzenie i dlaczego na tej warstwie

Warstwa 1 to „przewód i sygnał”: urządzenie nie czyta adresów.

- **Repeater** — wzmacnia/odtwarza sygnał. Nie widzi adresów, więc **nie
  dzieli** domen.
- **Koncentrator (hub)** — rozsyła sygnał na **wszystkie** porty. Wszystkie
  porty to **1 domena kolizji** → **więcej kolizji**. To jak wspólna
  rozmowa w jednym pokoju: im więcej osób, tym częściej sobie przerywają.
- **Modem** — analog ↔ cyfra (linia telefoniczna, ADSL, kabel). Tylko
  przekształca sygnał, dlatego działa w warstwie 1.
- **Konwerter mediów** — światłowód ↔ miedziana skrętka (RJ45). Zmienia
  rodzaj sygnału (światło ↔ elektryczność), nie czyta adresów.
- **Inżektor PoE** — zasilanie po skrętce (802.3af/at/bt). Dodaje do kabla
  prąd, ale nie zmienia danych.
- **Karta sieciowa (NIC)** — przekształca ramki w sygnały i ma adres MAC.
  Praca z sygnałem — warstwa 1, adres MAC — warstwa 2, stąd „1–2”.

Warstwa 2 — urządzenie czyta **adres MAC** w ramce.

- **Most (bridge)** — analizuje **MAC**, przepuszcza/blokuje ramkę między
  segmentami. Działa w trybie **store and forward** („zachowaj i przekaż”:
  najpierw odbiera całą ramkę). Może łączyć segmenty z różnymi protokołami
  warstwy łącza. Każdy segment to osobna domena kolizji.
- **Przełącznik (switch)** — przekazuje ramkę **tylko do portu odbiorcy**
  według tabeli MAC (CAM). Dlatego **każdy port to osobna domena kolizji**,
  ale cały switch to 1 domena broadcast (bez VLAN): ramkę „do wszystkich”
  nadal rozsyła na wszystkie porty.
- **Punkt dostępu (AP)** — łączy klientów bezprzewodowych z **przewodową
  siecią LAN**. To właściwie „most” między radiem i kablem, dlatego warstwa 2.

Warstwa 3 — urządzenie czyta **adres IP** w pakiecie.

- **Ruter** — przesyła **pakiety między sieciami** według IP, zmniejsza
  TTL. To **granica domeny broadcast**: rozgłoszenie nie przechodzi przez ruter.
- **Przełącznik L3** — przełączanie + routing między VLAN. Jedna obudowa
  potrafi robić jedno i drugie.
- **Zapora sieciowa (firewall)** — filtruje ruch i chroni przed atakami
  z zewnątrz. Prosty filtr patrzy na IP i porty (3–4), zaawansowany na
  zawartość (do 7), dlatego „3–7”.

### Liczenie domen i inne fakty

- Serwer **nie zmienia** liczby domen kolizji. Hub nie ogranicza domeny kolizji.
- Przykład: każdy port switcha i rutera = 1 domena kolizji; każdy
  interfejs rutera = 1 domena broadcast.
- Elementy bierne: **panel krosowy**, kable, gniazda, szafa. Aktywne:
  switch, ruter, AP. Zasada: jeśli potrzebne jest zasilanie i jest
  „elektronika” — element jest aktywny.
- Inne: adaptery **PowerLine** (sieć po instalacji elektrycznej), serwer
  wydruku (USB + RJ45), bramka VoIP, ochrona przeciwprzepięciowa
  (NetProtector).
- Przycisk **Reset** na ruterze — **przywrócenie ustawień fabrycznych**.
  Pierwsze działanie ochronne na ruterze — **zmiana loginu i hasła
  administratora** (fabryczne hasło zna każdy, kto przeczytał instrukcję).

### Przykład: liczymy domeny

Schemat: ruter z 2 interfejsami. Do pierwszego podłączono switch z 3
komputerami, do drugiego — hub z 3 komputerami.

1. Domeny broadcast: ruter ma 2 interfejsy → **2 domeny broadcast**.
2. Domeny kolizji za switchem: każdy port osobno. 3 porty do komputerów
   + 1 port do rutera → **4**.
3. Za hubem wszystkie porty to jedna domena → **1**.
4. Razem kolizji: 4 + 1 = **5**, broadcast: **2**.

**Pułapki na egzaminie**

- „Hub dzieli domeny kolizji” — nieprawda, hub tworzy jedną wspólną domenę.
- „Switch dzieli domeny broadcast” — nieprawda (bez VLAN). Dzieli je **ruter**.
- „Punkt dostępu — warstwa 3” — nie, to warstwa 2: nie routuje.
- „Modem — warstwa 3” — nie, tylko przekształca sygnał.

**Sprawdź się**

1. Na której warstwie OSI działa most i co analizuje?
   <details><summary>Odpowiedź</summary>Warstwa 2, analizuje adresy MAC; tryb store and forward.</details>
2. Które urządzenie zwiększa liczbę kolizji?
   <details><summary>Odpowiedź</summary>Koncentrator (hub): wszystkie porty w jednej domenie kolizji.</details>
3. Co najpierw zrobić, aby zabezpieczyć nowy ruter?
   <details><summary>Odpowiedź</summary>Zmienić login i hasło administratora.</details>

## Topologie

**Prostymi słowami.** Topologia to „kształt” sieci. Topologia fizyczna to
rzeczywisty przebieg kabli (to, co widać na zdjęciu). Logiczna — sposób,
w jaki poruszają się dane. To jak drogi i zasady ruchu: droga może być
okręgiem, a zasada — „jechać tylko z żetonem”.

### Fizyczne

| Topologia | Nazwa polska | Cechy |
|---|---|---|
| Magistrala | **magistrala** (bus) | jeden wspólny kabel (koncentryk), **terminatory** na końcach; przerwa kabla → awaria sieci |
| Gwiazda | **gwiazda** (star) | wszystkie do urządzenia **centralnego** (switch); sterowanie centralne |
| Rozszerzona gwiazda | **rozszerzona gwiazda** | kilka gwiazd połączonych switchami |
| Hierarchiczna / drzewo | **hierarchiczna** (drzewo) | poziomy switchy |
| Pierścień | **pierścień** (ring) | zamknięty krąg, przekazywanie **żetonu (token)** |
| Podwójny pierścień | podwójny pierścień | FDDI |
| Pełna siatka | **pełna siatka** (full mesh) | **każdy węzeł połączony z każdym** |
| Częściowa siatka | siatka częściowa | część połączeń |
| Ad-hoc / IBSS | ad-hoc | bezprzewodowa zdecentralizowana, **siatka** bez AP |

Jak rozpoznać na rysunku:

- **Magistrala** — jedna prosta linia, od niej odchodzą „gałęzie” do
  komputerów, na końcach zaślepki (terminatory). Terminator wygasza sygnał,
  aby nie odbił się z powrotem. Jedna przerwa psuje całą linię.
- **Gwiazda** — wszystkie linie zbiegają się w jednym punkcie (switch).
  Uszkodzony jeden kabel odłącza tylko jeden komputer; awaria centrum — całą sieć.
- **Rozszerzona gwiazda** — kilka takich „słońc”, których centra są ze sobą
  połączone. Tak działa prawie każda szkoła.
- **Drzewo (hierarchiczna)** — to samo, ale narysowane poziomami z góry na dół.
- **Pierścień** — zamknięty krąg bez centrum.
- **Pełna siatka** — od każdego węzła linia do każdego. Dla n węzłów potrzeba
  n·(n−1)/2 kabli, za to jest bardzo niezawodna.

### Logiczne

- **Rozgłoszeniowa (broadcast)** — Ethernet: wszyscy otrzymują ramkę.
  Każda karta sama decyduje, czy jest ona dla niej.
- **Przekazywanie żetonu** — Token Ring (fizycznie pierścień), FDDI. Mówić
  może tylko ten, kto ma aktualnie „żeton” — jak mikrofon przekazywany w kręgu.

### Metoda dostępu do medium

To zasada „kto i kiedy może mówić” we wspólnym medium.

- **CSMA/CD** (Ethernet, IEEE 802.3): słuchać medium → jeśli zajęte,
  czekać → przy kolizji sygnał jam i losowe opóźnienie. CD = Collision
  Detection, „wykrywanie” kolizji: po przewodzie można usłyszeć kolizję.
- **CSMA/CA** (Wi‑Fi, **IEEE 802.11**): unikanie kolizji. CA = Collision
  Avoidance. W radiu nie można jednocześnie nadawać i słuchać, dlatego
  próbuje się zapobiec kolizji wcześniej.
- Half duplex (półdupleks) — **dwukierunkowo, ale na zmianę**, jak przez
  krótkofalówkę. Full duplex — jednocześnie w obie strony, jak telefon
  (NIC działa w asynchronicznym full duplex).

**Przykład.** Pytanie: „Wszystkie węzły połączone ze wszystkimi”. Szukamy
topologii, w której każdy ma linię do każdego → **pełna siatka**. Pytanie:
„metoda dostępu w sieci 802.11” → Wi‑Fi → **CSMA/CA**.

**Pułapki na egzaminie**

- Przekazywanie żetonu to nie „gwiazda”, lecz **pierścień** (Token Ring).
- Ad-hoc to nie „gwiazda”: nie ma centrum (AP), jest **siatka**.
- CSMA/CD i CSMA/CA łatwo pomylić: D (detection) — przewód, Ethernet;
  A (avoidance) — powietrze, Wi‑Fi.

**Sprawdź się**

1. W której topologii potrzebne są terminatory na końcach kabla?
   <details><summary>Odpowiedź</summary>Magistrala na kablu koncentrycznym.</details>
2. Jaką metodę dostępu używa IEEE 802.11?
   <details><summary>Odpowiedź</summary>CSMA/CA — unikanie kolizji.</details>
3. Jak nazywa się połączenie „w obie strony, ale na zmianę”?
   <details><summary>Odpowiedź</summary>Half duplex (półdupleks).</details>

## Typy sieci według zasięgu

**Prostymi słowami.** Sieci rozróżnia się po rozmiarze, jak teren:
pokój, budynek, miasto, cały świat.

- **PAN** — personalna (Bluetooth): słuchawki, telefon, zegarek wokół ciebie.
- **LAN** — lokalna: klasa, biuro, dom.
- **MAN** — miejska: na przykład sieć uniwersytetów jednego miasta.
- **WAN** — rozległa: między miastami i krajami, Internet.
- **Intranet** — wewnętrzna sieć jednej organizacji (WWW, poczta dla swoich).
  Działa jak Internet, ale tylko dla pracowników.
- Extranet — dostęp partnerów: część intranetu jest otwarta dla „swoich
  obcych” (dostawcy, klienci).
- Skalowalność — możliwość rozszerzenia sieci bez przebudowy.

**Pułapki na egzaminie**

- Intranet ≠ Internet: intranet jest zamknięty dla osób z zewnątrz.
- Bluetooth to PAN, a nie LAN.

**Sprawdź się**

1. Jak nazywa się wewnętrzna sieć firmy z własnym WWW i pocztą?
   <details><summary>Odpowiedź</summary>Intranet.</details>
2. Co oznacza skalowalność?
   <details><summary>Odpowiedź</summary>Możliwość rozszerzenia sieci.</details>

## VLAN i 802.1Q

**Prostymi słowami.** VLAN-y to przegrody wewnątrz jednego switcha.
Fizycznie wszyscy są podłączeni do jednego „pudełka”, ale switch udaje,
że jest kilkoma osobnymi switchami. Księgowość i uczniowie się nie widzą,
choć kable prowadzą do tego samego urządzenia.

- **VLAN** (Virtual LAN, wirtualna sieć lokalna) — logiczny podział sieci
  na switchu; osobne domeny broadcast. Komputery w **różnych VLAN-ach**
  nie komunikują się bez rutera (nawet z jedną siecią IP). Ramka z VLAN 10
  nie zostanie wypuszczona przez switch do portu VLAN 20.
- Standard **IEEE 802.1Q** — tagowanie ramek (4 bajty, VLAN ID 12 bitów:
  1–4094). Tag to „naklejka” z numerem VLAN wstawiana do ramki.
- Port **access** (untagged) — jeden VLAN; podłącza się do niego zwykły
  komputer, który nic nie wie o VLAN-ach.
- Port **trunk** (tagged) — **ramki wielu VLAN-ów jednym łączem**. Łączy
  switche ze sobą albo switch z ruterem. Po tagu drugi switch wie, do kogo
  należy ramka. Native VLAN — bez taga.
- Routing między VLAN-ami: ruter (router-on-a-stick) albo switch L3.

Cisco CLI:

```
enable
configure terminal
vlan 10
 name …
interface fa0/1
 switchport mode access
 switchport access vlan 10
show vlan
show mac address-table
```

`configure terminal` — wejście do trybu konfiguracji;
**`show mac address-table`** pokazuje, jaki MAC jest za którym portem.

Linux: VLAN tworzy się przez **`ip link`**:

```
ip link add link eth0 name eth0.10 \
  type vlan id 10
```

**Przykład.** W szkole VLAN 10 — uczniowie, VLAN 20 — nauczyciele,
switche w dwóch budynkach połączone jednym kablem. Jaki tryb ma ten
kabel? Idą nim ramki dwóch VLAN-ów → **trunk** (802.1Q). Porty do
komputerów — **access**.

**Pułapki na egzaminie**

- „Komputery w różnych VLAN-ach z adresami z jednej sieci będą się
  komunikować” — nie, potrzebny jest ruter.
- Trunk to nie „najszybszy port”, lecz port dla **wielu VLAN-ów**.
- VLAN nie chroni przed pętlami — do tego służy STP.

**Sprawdź się**

1. Jaki standard opisuje tagowanie VLAN?
   <details><summary>Odpowiedź</summary>IEEE 802.1Q.</details>
2. Jaki port przesyła ramki wielu VLAN-ów jednym łączem?
   <details><summary>Odpowiedź</summary>Trunk (tagged).</details>
3. Jaką komendą Linux tworzy się VLAN?
   <details><summary>Odpowiedź</summary>ip link (ip link add … type vlan id 10).</details>

## STP i funkcje zarządzalnego switcha

**Prostymi słowami.** Dla niezawodności switche często łączy się „w koło”,
aby był zapasowy tor. Jednak ramka broadcast w takim kole biegłaby
wiecznie i powielała się — sieć „udusiłaby się” (broadcast storm). STP
czasowo „zamyka” zbędną trasę, a gdy główna się urwie — otwiera zapasową.

- **STP** (Spanning Tree Protocol, IEEE 802.1D) — usuwa **pętle** i
  **broadcast storm**, blokując porty zapasowe. Switche wybierają most
  główny (root bridge) i wymieniają ramki BPDU, hello = 2 s.
- **RSTP** (802.1w) — szybka wersja (przełączenie w sekundy, a nie
  dziesiątki sekund); MSTP (802.1s) — według grup VLAN.

Inne funkcje zarządzalnego switcha:

- **Agregacja łączy (link aggregation, LACP 802.3ad)** — kilka fizycznych
  łączy = jedno logiczne, większa przepustowość. Dwa kable po 1 Gb/s
  działają jak 2 Gb/s.
- **Port mirroring** — kopia ruchu portu do analizatora (np. komputera z
  Wiresharkiem).
- **QoS** — priorytet ruchu (VoIP): głos przechodzi pierwszy, aby nie „jąkał się”.
- **RMON** (Remote Network Monitoring) — rozszerzone monitorowanie i raporty.
- **Port security / filtrowanie MAC**, 802.1X — kontrola dostępu: obcy
  komputer w gnieździe nie dostanie sieci.
- Diagnostyka kabla w switchu (cable diagnostics) — stan linii i
  **odległość do uszkodzenia**.

**Przykład.** „Administrator chce zwiększyć przepustowość między dwoma
przełącznikami, używając kilku kabli” → **agregacja łączy (LACP)**.
„Chce wyeliminować pętle” → **STP**.

**Pułapki na egzaminie**

- Przeciw pętlom i broadcast storm — **STP/RSTP**, nie VLAN i nie QoS.
- Port mirroring nie przyspiesza sieci, tylko kopiuje ruch do analizy.

**Sprawdź się**

1. Jaki protokół blokuje porty zapasowe, aby nie było pętli?
   <details><summary>Odpowiedź</summary>STP (IEEE 802.1D), szybka wersja — RSTP (802.1w).</details>
2. Jaka funkcja łączy kilka kabli w jeden kanał logiczny?
   <details><summary>Odpowiedź</summary>Agregacja łączy (LACP, 802.3ad).</details>

## Metody przełączania

**Prostymi słowami.** Switch otrzymuje ramkę i musi zdecydować, kiedy
zacząć ją przekazywać: po odczytaniu całości (pewnie, ale wolniej) albo
zaraz po zobaczeniu adresu (szybko, ale bez sprawdzenia błędów).

| Metoda | Istota |
|---|---|
| **Store-and-forward** | odebrać całą ramkę, sprawdzić **CRC**, potem przekazać (tak działa też most) |
| **Cut-through** | przekazywanie po odczytaniu MAC odbiorcy (minimalne opóźnienie, bez sprawdzania) |
| **Fragment-free** | odczytuje pierwsze **64 bajty** (odrzuca fragmenty kolizji) |

Dlaczego 64 bajty: to minimalny rozmiar ramki Ethernet. Odłamki po
kolizji są krótsze, więc po odczytaniu 64 bajtów switch wie, że to nie
„śmieci”. CRC to suma kontrolna na końcu ramki; można ją sprawdzić dopiero
po odebraniu całej ramki.

**Pułapki na egzaminie**

- „Sprawdzenie CRC” → tylko **store-and-forward**.
- „64 bajty” → **fragment-free**, nie cut-through.

**Sprawdź się**

1. Która metoda daje najmniejsze opóźnienie?
   <details><summary>Odpowiedź</summary>Cut-through.</details>
2. W jakim trybie działa most?
   <details><summary>Odpowiedź</summary>Store-and-forward.</details>

## Standardy Wi‑Fi (IEEE 802.11)

**Prostymi słowami.** Każda nowa litera standardu Wi‑Fi to nowe
„pokolenie”: szybciej i często w nowych częstotliwościach. 2,4 GHz ma
większy zasięg przez ściany, ale jest tłoczno i wolniej; 5 GHz jest
szybsze, lecz słabiej przechodzi przez ściany.

| Standard | Nazwa | Pasmo | Maks. szybkość |
|---|---|---|---|
| 802.11 | — | 2,4 GHz | 2 Mb/s |
| **802.11a** | — | **5 GHz** | 54 Mb/s |
| **802.11b** | — | 2,4 GHz | **11 Mb/s** |
| **802.11g** | — | 2,4 GHz | **54 Mb/s** |
| **802.11n** | Wi‑Fi 4 | **2,4 i 5 GHz** | 600 Mb/s (MIMO) |
| **802.11ac** | Wi‑Fi 5 | 5 GHz | ~6,9 Gb/s |
| **802.11ax** | Wi‑Fi 6 / 6E | 2,4 / 5 / (6) GHz | ~9,6 Gb/s |
| 802.11be | Wi‑Fi 7 | 2,4/5/6 GHz | ~46 Gb/s |

Jak zapamiętać: b → g → n pod względem szybkości 11 → 54 → 600. „a”,
choć pierwsze alfabetycznie, działa na 5 GHz. MIMO to kilka anten
jednocześnie, stąd duży skok szybkości w 802.11n.

- „Wi‑Fi” to znak towarowy certyfikowanych urządzeń 802.11.
- W Polsce w paśmie 2,4 GHz są **13 kanałów**. Kanały nachodzą na siebie,
  niepokrywające się to 1, 6, 11 → sąsiednie sieci rozdzielaj o **5 kanałów**
  (np. 1 i 6).
- Karta sieciowa 54 Mb/s = 802.11g (albo a).
- Tryby: **infrastrukturalny** (BSS/ESS, przez AP) i **ad-hoc (IBSS)** —
  bez AP, urządzenia łączą się bezpośrednio.
- Repeater/wzmacniacz sygnału — zwiększa obszar zasięgu.
- Słaby sygnał → przerwy w połączeniu.
- Antena o największym zysku i zasięgu — **paraboliczna** („talerz”, skupia
  sygnał w wąskiej wiązce).
- Bluetooth — **2,4 GHz ISM**, PAN; IrDA — kanał **podczerwieni** (potrzebna
  widoczność, jak w pilocie telewizora).

**Przykład.** „Karta obsługuje 2,4 i 5 GHz. Który standard?” Z wariantów
b, g, a, n obie częstotliwości ma tylko **802.11n**. „Sąsiednia sieć
jest na kanale 3, jaki kanał wybrać?” → rozdzielić o 5: kanał **8** lub wyższy.

**Pułapki na egzaminie**

- 5 GHz: 802.11**a**, n, ac; tylko 2,4 GHz: b, g.
- 802.11b to 11 Mb/s, a nie 54.
- Ad-hoc nie wymaga punktu dostępu.

**Sprawdź się**

1. Który standard daje 54 Mb/s w paśmie 2,4 GHz?
   <details><summary>Odpowiedź</summary>802.11g.</details>
2. Która antena daje największy zasięg?
   <details><summary>Odpowiedź</summary>Paraboliczna.</details>
3. Ile kanałów 2,4 GHz jest dostępnych w Polsce?
   <details><summary>Odpowiedź</summary>13; niepokrywające się — 1, 6, 11.</details>

## Bezpieczeństwo Wi‑Fi

**Prostymi słowami.** Fale radiowe słyszy każdy sąsiad. Dlatego wszystko,
co jest przesyłane przez Wi‑Fi, szyfruje się. Im nowszy standard, tym
pewniejszy zamek: WEP to zamek z kartonu, WPA3 — współczesny sejf.

| Standard | Szyfrowanie | Ocena |
|---|---|---|
| **WEP** | RC4, klucz statyczny | złamany, nie używać |
| **WPA** | TKIP | przestarzały |
| **WPA2** | **AES-CCMP** | zalecany (w starszych pytaniach — „najlepszy”) |
| **WPA3** | AES, SAE | **najnowszy** |

- **Personal (PSK)** — wspólne hasło dla wszystkich (dom: WPA-PSK/WPA2-PSK).
- **Enterprise** — 802.1X + **RADIUS**: każdy loguje się własnym loginem,
  a sprawdza go serwer RADIUS. Tak działają sieci firm i szkół.
- **SSID** — nazwa sieci, musi być taka sama w urządzeniach.
- **Ukrywanie SSID** i **filtrowanie MAC** — dodatkowe (słabe) środki:
  nazwę i MAC łatwo podejrzeć snifferem.
- Wyłącz WPS: krótki PIN WPS można odgadnąć metodą brute force.

**Pułapki na egzaminie**

- Jeśli wśród odpowiedzi jest WPA3, „najnowszy” — WPA3. W starszych
  pytaniach bez WPA3 „najwyższy poziom” — WPA2.
- Ukrywanie SSID nie jest szyfrowaniem.

**Sprawdź się**

1. Który standard ochrony jest najsłabszy?
   <details><summary>Odpowiedź</summary>WEP (RC4, klucz statyczny).</details>
2. Co jest potrzebne w trybie Enterprise?
   <details><summary>Odpowiedź</summary>802.1X i serwer RADIUS.</details>

## Narzędzia analizy sieci

**Prostymi słowami.** To „stetoskopy” administratora: jedne nasłuchują
każdego pakietu, inne szukają, kto w ogóle jest w sieci, a kolejne rysują
wykresy obciążenia.

- **Sniffer** — przechwytywanie i analiza pakietów: **Wireshark**,
  CommView, tcpdump. Widzi zawartość ruchu.
- **nmap** — skanowanie sieci/portów (Linux): które hosty działają, które
  porty są otwarte.
- Advanced IP Scanner — lista aktywnych urządzeń LAN (Windows, z oknem graficznym).
- **MRTG** — wykresy ruchu interfejsów (SNMP).
- Nagios, ntop — monitoring.
- Acrylic Wi‑Fi — analiza sieci bezprzewodowych (kanały, siła sygnału).

**Pułapki na egzaminie**

- „Przechwytywanie i analiza pakietów” → sniffer (Wireshark), nie nmap.
- „Wykresy ruchu” → MRTG.

**Sprawdź się**

1. Jakim programem przechwytuje się pakiety?
   <details><summary>Odpowiedź</summary>Snifferem: Wireshark, CommView, tcpdump.</details>
2. Czym skanuje się otwarte porty w Linuxie?
   <details><summary>Odpowiedź</summary>nmap.</details>

## Polecenia diagnostyczne

**Prostymi słowami.** Gdy „Internet nie działa”, idziemy krokami: czy
karta ma adres (`ipconfig`), czy odpowiada sąsiedni węzeł (`ping`), gdzie
urwie się trasa (`tracert`), czy działają nazwy (`nslookup`).

| Polecenie | Zastosowanie |
|---|---|
| `ping` | sprawdzenie połączenia (echo **ICMP**); `-t` bez końca, `-n 5` liczba, **`-l 1000` rozmiar pakietu**, `-a` nazwa hosta; Linux `-c` |
| TTL w odpowiedzi ping | pozostały licznik przeskoków (zmniejsza się przy każdym ruterze; 0 → pakiet odrzucony) |
| `tracert` (Linux `traceroute`) | **trasa pakietu**, liczba ruterów pośrednich |
| `pathping` | tracert + statystyka strat na każdym węźle |
| `netstat` | **aktywne połączenia**, porty; `-a` wszystkie, `-n` liczbami, `-r` tabela tras, **`-e` statystyka interfejsu (bajty/pakiety)**, `-o` PID |
| `nslookup` | zapytania DNS; `nslookup -type=MX domena` — rekord MX |
| `arp -a` | tabela ARP (IP → MAC); `arp -d` usuń, `arp -s` wpis statyczny |
| `ipconfig` | `/all` pełna konfiguracja (DNS, MAC), `/release`, `/renew`, `/flushdns`, `/displaydns`, `/registerdns` |
| `route print` / `route add` | tabela routingu Windows |
| `getmac` | adresy MAC kart; `netsh` — konfiguracja sieci z CLI |
| Linux | `ip a`, `ifconfig`, `ip route`, `mtr`, `ifup/ifdown`, `ss`/`netstat` |

Pierwszy krok przy utracie połączenia — **sprawdzenie IP przydzielonego
karcie sieciowej** (`ipconfig`). Jeśli adres ma postać 169.254.x.x — DHCP
nie odpowiedział.

Dlaczego TTL jest przydatny: każdy ruter zmniejsza go o 1. Jeśli komputer
wysłał 128, a otrzymał 125, pakiet przeszedł przez 3 rutery. Tak działa
też `tracert`: wysyła pakiety z TTL 1, 2, 3… i patrzy, który ruter „odmówił”.

**Przykład.** Sprawdzenie połączenia z serwerem 5 razy pakietem 1000 bajtów:

```
ping -n 5 -l 1000 192.168.1.10
```

**Pułapki na egzaminie**

- `netstat -e` — statystyka interfejsu, `-r` — trasy; nie myl.
- `ping -l` — rozmiar pakietu, nie „bez końca” (to `-t`).
- `tracert` pokazuje trasę, `ping` — tylko „jest połączenie czy nie”.

**Sprawdź się**

1. Jaki parametr ping ustawia rozmiar pakietu?
   <details><summary>Odpowiedź</summary>-l (np. -l 1000).</details>
2. Jakie polecenie pokazuje statystykę interfejsu (bajty, pakiety)?
   <details><summary>Odpowiedź</summary>netstat -e.</details>
3. Jak sprawdzić rekord MX domeny?
   <details><summary>Odpowiedź</summary>nslookup -type=MX domena.</details>

## Cisco CLI: tryby i przydatne polecenia

**Prostymi słowami.** Wiersz poleceń Cisco to „piętra”. Z pierwszego
można tylko patrzeć, na drugim można wszystko oglądać i zapisywać, na
trzecim zmieniać konfigurację urządzenia, a na czwartym konfigurację
jednego portu. Po znaku zachęty (znak po nazwie) widać, gdzie jesteś.

| Tryb | Znak zachęty | Wejście |
|---|---|---|
| Użytkownika (EXEC) | `Switch>` | po zalogowaniu; dostępne `ping`, podstawowe `show` (np. ARP) |
| Uprzywilejowany | `Switch#` | `enable` |
| Konfiguracji globalnej | `Switch(config)#` | `configure terminal` |
| Konfiguracji interfejsu | `Switch(config-if)#` | `interface g0/1` |

Przydatne polecenia wyświetlania i zapisu:

- `show running-config` — bieżąca konfiguracja (w pamięci RAM).
- `show ip interface brief` — krótka lista interfejsów z IP i statusem.
- `show vlan`, `show mac address-table`.
- `copy running-config startup-config` — zapis, inaczej po restarcie
  ustawienia znikną.

Podstawowe zabezpieczenie i dostęp zdalny (Telnet/SSH):

```
hostname S1
enable secret Haslo1
line vty 0 4
 password Zdalne1
 login
```

**Pułapki na egzaminie**

- `>` — tryb użytkownika, `#` — uprzywilejowany. Nie odwrotnie.
- Bez `copy running-config startup-config` konfiguracja nie przetrwa restartu.

**Sprawdź się**

1. Jak wygląda znak zachęty trybu konfiguracji globalnej?
   <details><summary>Odpowiedź</summary>Switch(config)#, wejście przez configure terminal.</details>
2. Jakie polecenia ustawiają hasło dostępu zdalnego?
   <details><summary>Odpowiedź</summary>line vty 0 4, następnie password i login.</details>

## Symbole na schematach

**Prostymi słowami.** Na schematach w pytaniach urządzenia rysuje się
symbolami. Symbol podpowiada, co robi urządzenie: ruter „rozprowadza” ruch
we wszystkich kierunkach, switch przenosi ramki tam i z powrotem, a mur chroni.

- **Ruter** — koło z czterema strzałkami (krzyż).
- **Switch** — prostokąt/kwadrat ze strzałkami w obie strony.
- **Koncentrator** — prostokąt ze strzałkami w jednej linii.
- **Most** — prostokąt z zakrzywioną strzałką.
- **Zapora sieciowa** — mur z cegieł.
- **Punkt dostępu** — prostokąt z anteną/falami.
- Przerywana linia/błyskawica między urządzeniami — łącze szeregowe
  (WAN); linia łamana — kabel skrosowany (w Packet Tracerze).

**Pułapki na egzaminie**

- Koło to ruter, prostokąt ze strzałkami — switch, nie odwrotnie.

**Sprawdź się**

1. Jakie urządzenie oznacza się murem z cegieł?
   <details><summary>Odpowiedź</summary>Zapora sieciowa (firewall).</details>
2. Jak wygląda symbol rutera?
   <details><summary>Odpowiedź</summary>Koło z czterema strzałkami (krzyż).</details>

## Częste pułapki na egzaminie

**Prostymi słowami.** To skrócona wyciągawka z całego konspektu. Jeśli
jakiś punkt jest niejasny — wróć do wyższej sekcji.

- Hub **zwiększa** kolizje; switch dzieli domeny **kolizji**; ruter dzieli
domeny **broadcast**.
- Most — warstwa 2, działa w trybie **store and forward**, analizuje MAC.
- Trunk = ramki **wielu VLAN-ów** jednym łączem (802.1Q).
- Przeciw broadcast storm/pętlom — **STP/RSTP**, nie VLAN i nie QoS.
- 5 GHz: 802.11**a**, n, ac; tylko 2,4 GHz: b, g. 2,4 + 5 GHz z wariantów
zwykle **802.11n**.
- CSMA/CD — Ethernet; CSMA/CA — Wi‑Fi 802.11.
- Token passing → topologia **pierścienia**; wszyscy połączeni ze wszystkimi
  → **pełna siatka**.
- Najnowszy standard ochrony — **WPA3**; WEP — najsłabszy.
- `netstat -e` — statystyka interfejsu; `tracert` — trasa; `ping -l` —
  rozmiar pakietu.
- AP — łączy klientów bezprzewodowych z siecią przewodową; modem — analog ↔
  cyfra.

**Sprawdź się**

1. Jakie urządzenie dzieli domeny broadcast?
   <details><summary>Odpowiedź</summary>Ruter (router).</details>
2. Jaki standard Wi‑Fi zwykle działa zarówno w 2,4, jak i 5 GHz?
   <details><summary>Odpowiedź</summary>802.11n (Wi‑Fi 4).</details>
