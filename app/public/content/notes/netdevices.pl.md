# Urządzenia sieciowe, topologie i Wi‑Fi

## Urządzenia według warstw OSI

**Prostymi słowami.** Im „mądrzejsze” urządzenie, tym wyższa warstwa OSI:
warstwa 1 — sygnał, 2 — adres MAC, 3 — adres IP.

### Dwa pojęcia potrzebne do zrozumienia tabeli

- **Domena kolizyjna** — część sieci, w której dwa urządzenia mówiące
  jednocześnie „przekrzykują” się (kolizja).
- **Domena broadcast** — część sieci, do której dociera ramka
  rozgłoszeniowa. Zatrzymuje ją tylko ruter (warstwa 3) albo podział na VLAN.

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

Warstwa 1 — „przewód i sygnał”: nie czyta adresów.

- **Repeater** — wzmacnia/odtwarza sygnał; **nie dzieli** domen.
- **Koncentrator (hub)** — rozsyła sygnał na **wszystkie** porty; wszystkie
  porty to **1 domena kolizji** → **więcej kolizji**.
- **Modem** — analog ↔ cyfra (linia telefoniczna, ADSL, kabel).
- **Konwerter mediów** — światłowód ↔ miedziana skrętka (RJ45).
- **Inżektor PoE** — zasilanie po skrętce (802.3af/at/bt).
- **Karta sieciowa (NIC)** — ramki ↔ sygnały, ma adres MAC (1 — sygnał,
  2 — MAC).

Warstwa 2 — urządzenie czyta **adres MAC**.

- **Most (bridge)** — analizuje **MAC**, przepuszcza/blokuje ramkę między
  segmentami; tryb **store and forward**; może łączyć segmenty z różnymi
  protokołami warstwy łącza; każdy segment to osobna domena kolizji.
- **Przełącznik (switch)** — przekazuje ramkę **tylko do portu odbiorcy**
  według tabeli MAC (CAM): **każdy port to osobna domena kolizji**, ale
  cały switch to 1 domena broadcast (bez VLAN).
- **Punkt dostępu (AP)** — „most” między radiem a **przewodową siecią
  LAN** → warstwa 2.

Warstwa 3 — urządzenie czyta **adres IP**.

- **Ruter** — przesyła **pakiety między sieciami** według IP, zmniejsza
  TTL; **granica domeny broadcast**.
- **Przełącznik L3** — przełączanie + routing między VLAN.
- **Zapora sieciowa (firewall)** — filtruje ruch: prosta patrzy na IP i
  porty (3–4), zaawansowana na zawartość (do 7) → „3–7”.

### Liczenie domen i inne fakty

- Serwer **nie zmienia** liczby domen kolizji; hub nie ogranicza domeny
  kolizji.
- Każdy port switcha i rutera = 1 domena kolizji; każdy interfejs rutera =
  1 domena broadcast.
- Elementy bierne: **panel krosowy**, kable, gniazda, szafa. Aktywne — to,
  co wymaga zasilania i „elektroniki”: switch, ruter, AP.
- Inne: adaptery **PowerLine** (sieć po instalacji elektrycznej), serwer
  wydruku (USB + RJ45), bramka VoIP, ochrona przeciwprzepięciowa
  (NetProtector).
- Przycisk **Reset** na ruterze — **przywrócenie ustawień fabrycznych**.
  Pierwsza czynność ochronna — **zmiana loginu i hasła administratora**.

### Przykład: liczymy domeny

Ruter z 2 interfejsami; do pierwszego switch z 3 komputerami, do drugiego —
hub z 3 komputerami.

1. Broadcast: 2 interfejsy rutera → **2 domeny**.
2. Kolizji za switchem: 3 porty do komputerów + 1 do rutera → **4**.
3. Za hubem wszystkie porty to jedna domena → **1**.
4. Razem: kolizji **5**, broadcast **2**.

**Pułapki na egzaminie**

- „Hub dzieli domeny kolizji” — nieprawda, hub tworzy jedną wspólną domenę.
- „Switch dzieli domeny broadcast” — nieprawda (bez VLAN). Dzieli je **ruter**.
- „Punkt dostępu — warstwa 3” — nie, warstwa 2: nie routuje.
- „Modem — warstwa 3” — nie, tylko przekształca sygnał.

**Sprawdź się**

1. Na której warstwie OSI działa most i co analizuje?
   <details><summary>Odpowiedź</summary>Warstwa 2, analizuje adresy MAC; tryb store and forward.</details>
2. Które urządzenie zwiększa liczbę kolizji?
   <details><summary>Odpowiedź</summary>Koncentrator (hub): wszystkie porty w jednej domenie kolizji.</details>
3. Co najpierw zrobić, aby zabezpieczyć nowy ruter?
   <details><summary>Odpowiedź</summary>Zmienić login i hasło administratora.</details>

## Topologie

**Prostymi słowami.** Topologia fizyczna to rzeczywisty przebieg kabli,
logiczna — sposób, w jaki poruszają się dane.

### Fizyczne

| Topologia | Nazwa polska | Cechy |
|---|---|---|
| Magistrala | **magistrala** (bus) | jeden wspólny kabel (koncentryk), **terminatory** na końcach; przerwa → awaria sieci |
| Gwiazda | **gwiazda** (star) | wszystkie do urządzenia **centralnego** (switch); sterowanie centralne |
| Rozszerzona gwiazda | **rozszerzona gwiazda** | kilka gwiazd połączonych switchami |
| Hierarchiczna / drzewo | **hierarchiczna** (drzewo) | poziomy switchy |
| Pierścień | **pierścień** (ring) | zamknięty krąg, przekazywanie **żetonu (token)** |
| Podwójny pierścień | podwójny pierścień | FDDI |
| Pełna siatka | **pełna siatka** (full mesh) | **każdy węzeł połączony z każdym** |
| Częściowa siatka | siatka częściowa | część połączeń |
| Ad-hoc / IBSS | ad-hoc | bezprzewodowa zdecentralizowana, **siatka** bez AP |

Na rysunku:

- **Magistrala** — jedna prosta z „gałęziami”; zaślepki (terminatory) na
  końcach wygaszają sygnał przed odbiciem; jedna przerwa psuje całą linię.
- **Gwiazda** — wszystkie linie w jednym punkcie; uszkodzony kabel
  odłącza jeden komputer, awaria centrum — całą sieć.
- **Drzewo (hierarchiczna)** — gwiazdy narysowane poziomami z góry na dół.
- **Pełna siatka** — dla n węzłów n·(n−1)/2 kabli; bardzo niezawodna.

### Logiczne

- **Rozgłoszeniowa (broadcast)** — Ethernet: ramkę otrzymują wszyscy,
  każda karta sama decyduje, czy jest dla niej.
- **Przekazywanie żetonu** — Token Ring (fizycznie pierścień), FDDI:
  mówi tylko posiadacz żetonu.

### Metoda dostępu do medium

- **CSMA/CD** (Ethernet, IEEE 802.3): słuchać medium → zajęte — czekać →
  kolizja: sygnał jam i losowe opóźnienie. CD = Collision Detection — po
  przewodzie kolizję można usłyszeć.
- **CSMA/CA** (Wi‑Fi, **IEEE 802.11**): Collision Avoidance — w radiu nie
  można jednocześnie nadawać i słuchać, kolizji unika się wcześniej.
- **Half duplex (półdupleks)** — dwukierunkowo, ale na zmianę (jak przez
  krótkofalówkę); **full duplex** — jednocześnie w obie strony (NIC działa
  w asynchronicznym full duplex).

**Przykład.** „Wszystkie węzły połączone ze wszystkimi” → **pełna
siatka**. „Metoda dostępu w sieci 802.11” → **CSMA/CA**.

**Pułapki na egzaminie**

- Przekazywanie żetonu to nie „gwiazda”, lecz **pierścień** (Token Ring).
- Ad-hoc to nie „gwiazda”: nie ma centrum (AP), jest **siatka**.
- CSMA/CD i CSMA/CA: D (detection) — przewód, Ethernet; A (avoidance) —
  powietrze, Wi‑Fi.

**Sprawdź się**

1. W której topologii potrzebne są terminatory na końcach kabla?
   <details><summary>Odpowiedź</summary>Magistrala na kablu koncentrycznym.</details>
2. Jaką metodę dostępu używa IEEE 802.11?
   <details><summary>Odpowiedź</summary>CSMA/CA — unikanie kolizji.</details>
3. Jak nazywa się połączenie „w obie strony, ale na zmianę”?
   <details><summary>Odpowiedź</summary>Half duplex (półdupleks).</details>

## Typy sieci według zasięgu

- **PAN** — personalna (Bluetooth): słuchawki, telefon, zegarek.
- **LAN** — lokalna: klasa, biuro, dom.
- **MAN** — miejska: na przykład sieć uniwersytetów jednego miasta.
- **WAN** — rozległa: między miastami i krajami, Internet.
- **Intranet** — wewnętrzna sieć organizacji (WWW, poczta dla swoich);
  działa jak Internet, ale tylko dla pracowników.
- **Extranet** — część intranetu otwarta dla partnerów (dostawcy, klienci).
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

**Prostymi słowami.** VLAN-y to przegrody wewnątrz jednego switcha: jedno
„pudełko” działa jak kilka osobnych.

- **VLAN** (Virtual LAN, wirtualna sieć lokalna) — logiczny podział sieci
  na switchu; osobne domeny broadcast. Komputery w **różnych VLAN-ach**
  nie komunikują się bez rutera, nawet z jedną siecią IP.
- Standard **IEEE 802.1Q** — tagowanie ramek (4 bajty, VLAN ID 12 bitów:
  1–4094).
- Port **access** (untagged) — jeden VLAN; podłącza się zwykły komputer.
- Port **trunk** (tagged) — **ramki wielu VLAN-ów jednym łączem** między
  switchami albo switch–ruter. Native VLAN — bez taga.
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

`configure terminal` — tryb konfiguracji; **`show mac address-table`** —
jaki MAC jest za którym portem.

Linux — przez **`ip link`**:

```
ip link add link eth0 name eth0.10 \
  type vlan id 10
```

**Przykład.** VLAN 10 — uczniowie, VLAN 20 — nauczyciele, switche w dwóch
budynkach połączone jednym kablem → idą nim ramki dwóch VLAN-ów →
**trunk** (802.1Q); porty do komputerów — **access**.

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

**Prostymi słowami.** Zapasowy krąg łączy daje pętlę: ramka broadcast
kręci się wiecznie i „dławi” sieć (broadcast storm). STP zamyka zbędną
trasę i otwiera ją, gdy główna się urwie.

- **STP** (Spanning Tree Protocol, IEEE 802.1D) — usuwa **pętle** i
  **broadcast storm**, blokując porty zapasowe. Wybierany jest most
  główny (root bridge), wymiana ramek BPDU, hello = 2 s.
- **RSTP** (802.1w) — szybka wersja (sekundy zamiast dziesiątek sekund);
  MSTP (802.1s) — według grup VLAN.

Funkcje zarządzalnego switcha:

- **Agregacja łączy (link aggregation, LACP 802.3ad)** — kilka łączy =
  jedno logiczne: 2×1 Gb/s działają jak 2 Gb/s.
- **Port mirroring** — kopia ruchu portu do analizatora (komputer z
  Wiresharkiem).
- **QoS** — priorytet ruchu (VoIP pierwszy).
- **RMON** (Remote Network Monitoring) — monitoring i raporty.
- **Port security / filtrowanie MAC**, 802.1X — kontrola dostępu do portu.
- Diagnostyka kabla (cable diagnostics) — stan linii i **odległość do
  uszkodzenia**.

**Przykład.** „Zwiększyć przepustowość między przełącznikami kilkoma
kablami” → **agregacja łączy (LACP)**. „Wyeliminować pętle” → **STP**.

**Pułapki na egzaminie**

- Przeciw pętlom i broadcast storm — **STP/RSTP**, nie VLAN i nie QoS.
- Port mirroring nie przyspiesza sieci, tylko kopiuje ruch do analizy.

**Sprawdź się**

1. Jaki protokół blokuje porty zapasowe, aby nie było pętli?
   <details><summary>Odpowiedź</summary>STP (IEEE 802.1D), szybka wersja — RSTP (802.1w).</details>
2. Jaka funkcja łączy kilka kabli w jeden kanał logiczny?
   <details><summary>Odpowiedź</summary>Agregacja łączy (LACP, 802.3ad).</details>

## Metody przełączania

| Metoda | Istota |
|---|---|
| **Store-and-forward** | odebrać całą ramkę, sprawdzić **CRC**, potem przekazać (tak działa też most) |
| **Cut-through** | przekazywanie po odczytaniu MAC odbiorcy (minimalne opóźnienie, bez sprawdzania) |
| **Fragment-free** | odczytuje pierwsze **64 bajty** (odrzuca fragmenty kolizji) |

64 bajty — minimalny rozmiar ramki Ethernet; odłamki po kolizji są
krótsze. CRC — suma kontrolna na końcu ramki, sprawdzana dopiero po
odebraniu całości.

**Pułapki na egzaminie**

- „Sprawdzenie CRC” → tylko **store-and-forward**.
- „64 bajty” → **fragment-free**, nie cut-through.

**Sprawdź się**

1. Która metoda daje najmniejsze opóźnienie?
   <details><summary>Odpowiedź</summary>Cut-through.</details>
2. W jakim trybie działa most?
   <details><summary>Odpowiedź</summary>Store-and-forward.</details>

## Standardy Wi‑Fi (IEEE 802.11)

**Prostymi słowami.** 2,4 GHz ma większy zasięg przez ściany, ale jest
tłoczno i wolniej; 5 GHz jest szybsze, lecz słabiej przechodzi przez
ściany.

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

Zapamiętać: b → g → n = 11 → 54 → 600; „a” działa na 5 GHz. MIMO —
kilka anten jednocześnie.

- „Wi‑Fi” to znak towarowy certyfikowanych urządzeń 802.11.
- W Polsce w paśmie 2,4 GHz jest **13 kanałów**; niepokrywające się —
  **1, 6, 11**; sąsiednie sieci rozdzielaj o **5 kanałów** (1 i 6).
- Karta 54 Mb/s = 802.11g (albo a).
- Tryby: **infrastrukturalny** (BSS/ESS, przez AP) i **ad-hoc (IBSS)** —
  bez AP, bezpośrednio.
- Repeater/wzmacniacz sygnału — zwiększa obszar zasięgu; słaby sygnał →
  przerwy w połączeniu.
- Największy zysk i zasięg — antena **paraboliczna** („talerz”).
- Bluetooth — **2,4 GHz ISM**, PAN; IrDA — kanał **podczerwieni**
  (widoczność bezpośrednia).

**Przykład.** „Karta obsługuje 2,4 i 5 GHz” → **802.11n**. „Sąsiednia
sieć jest na kanale 3” → rozdzielić o 5: kanał **8** lub wyższy.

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

| Standard | Szyfrowanie | Ocena |
|---|---|---|
| **WEP** | RC4, klucz statyczny | złamany, nie używać |
| **WPA** | TKIP | przestarzały |
| **WPA2** | **AES-CCMP** | zalecany (w starszych pytaniach — „najlepszy”) |
| **WPA3** | AES, SAE | **najnowszy** |

- **Personal (PSK)** — wspólne hasło dla wszystkich (WPA-PSK/WPA2-PSK).
- **Enterprise** — 802.1X + **RADIUS**: każdy ma swój login, sprawdza go
  serwer RADIUS.
- **SSID** — nazwa sieci, musi być taka sama w urządzeniach.
- **Ukrywanie SSID** i **filtrowanie MAC** — słabe środki: nazwę i MAC
  widać snifferem.
- Wyłącz WPS: krótki PIN można odgadnąć metodą brute force.

**Pułapki na egzaminie**

- Jeśli jest wariant WPA3, „najnowszy” — WPA3; bez niego „najwyższy
  poziom” — WPA2.
- Ukrywanie SSID nie jest szyfrowaniem.

**Sprawdź się**

1. Który standard ochrony jest najsłabszy?
   <details><summary>Odpowiedź</summary>WEP (RC4, klucz statyczny).</details>
2. Co jest potrzebne w trybie Enterprise?
   <details><summary>Odpowiedź</summary>802.1X i serwer RADIUS.</details>

## Narzędzia analizy sieci

- **Sniffer** — przechwytywanie i analiza pakietów: **Wireshark**,
  CommView, tcpdump; widzi zawartość ruchu.
- **nmap** — skanowanie sieci/portów (Linux).
- Advanced IP Scanner — lista aktywnych urządzeń LAN (Windows, GUI).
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

Pierwszy krok przy utracie połączenia — **sprawdzenie IP karty
sieciowej** (`ipconfig`); adres 169.254.x.x — DHCP nie odpowiedział.
TTL: każdy ruter −1; wysłano 128, odebrano 125 → 3 rutery; `tracert`
wysyła TTL 1, 2, 3… i patrzy, kto „odmówił”.

**Przykład.** Połączenie z serwerem 5 razy pakietem 1000 bajtów:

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

| Tryb | Znak zachęty | Wejście |
|---|---|---|
| Użytkownika (EXEC) | `Switch>` | po zalogowaniu; `ping`, podstawowe `show` (np. ARP) |
| Uprzywilejowany | `Switch#` | `enable` |
| Konfiguracji globalnej | `Switch(config)#` | `configure terminal` |
| Konfiguracji interfejsu | `Switch(config-if)#` | `interface g0/1` |

- `show running-config` — bieżąca konfiguracja (RAM).
- `show ip interface brief` — interfejsy z IP i statusem.
- `show vlan`, `show mac address-table`.
- `copy running-config startup-config` — zapis, inaczej po restarcie
  ustawienia znikną.

Zabezpieczenie i dostęp zdalny (Telnet/SSH):

```
hostname S1
enable secret Haslo1
line vty 0 4
 password Zdalne1
 login
```

**Pułapki na egzaminie**

- `>` — tryb użytkownika, `#` — uprzywilejowany. Nie odwrotnie.
- Bez `copy running-config startup-config` konfiguracja nie przetrwa
  restartu.

**Sprawdź się**

1. Jak wygląda znak zachęty trybu konfiguracji globalnej?
   <details><summary>Odpowiedź</summary>Switch(config)#, wejście przez configure terminal.</details>
2. Jakie polecenia ustawiają hasło dostępu zdalnego?
   <details><summary>Odpowiedź</summary>line vty 0 4, następnie password i login.</details>

## Symbole na schematach

- **Ruter** — koło z czterema strzałkami (krzyż).
- **Switch** — prostokąt/kwadrat ze strzałkami w obie strony.
- **Koncentrator** — prostokąt ze strzałkami w jednej linii.
- **Most** — prostokąt z zakrzywioną strzałką.
- **Zapora sieciowa** — mur z cegieł.
- **Punkt dostępu** — prostokąt z anteną/falami.
- Przerywana linia/błyskawica — łącze szeregowe (WAN); linia łamana —
  kabel skrosowany (w Packet Tracerze).

**Pułapki na egzaminie**

- Koło to ruter, prostokąt ze strzałkami — switch, nie odwrotnie.

**Sprawdź się**

1. Jakie urządzenie oznacza się murem z cegieł?
   <details><summary>Odpowiedź</summary>Zapora sieciowa (firewall).</details>
2. Jak wygląda symbol rutera?
   <details><summary>Odpowiedź</summary>Koło z czterema strzałkami (krzyż).</details>

## Częste pułapki na egzaminie

- Hub **zwiększa** kolizje; switch dzieli domeny **kolizji**; ruter dzieli
  domeny **broadcast**.
- Most — warstwa 2, **store and forward**, analizuje MAC.
- Trunk = ramki **wielu VLAN-ów** jednym łączem (802.1Q).
- Przeciw broadcast storm/pętlom — **STP/RSTP**, nie VLAN i nie QoS.
- 5 GHz: 802.11**a**, n, ac; tylko 2,4 GHz: b, g; 2,4 + 5 GHz z wariantów
  zwykle **802.11n**.
- CSMA/CD — Ethernet; CSMA/CA — Wi‑Fi 802.11.
- Token passing → topologia **pierścienia**; wszyscy ze wszystkimi →
  **pełna siatka**.
- Najnowszy standard ochrony — **WPA3**; WEP — najsłabszy.
- `netstat -e` — statystyka interfejsu; `tracert` — trasa; `ping -l` —
  rozmiar pakietu.
- AP — łączy klientów bezprzewodowych z siecią przewodową; modem —
  analog ↔ cyfra.

**Sprawdź się**

1. Jakie urządzenie dzieli domeny broadcast?
   <details><summary>Odpowiedź</summary>Ruter (router).</details>
2. Jaki standard Wi‑Fi zwykle działa zarówno w 2,4, jak i 5 GHz?
   <details><summary>Odpowiedź</summary>802.11n (Wi‑Fi 4).</details>
