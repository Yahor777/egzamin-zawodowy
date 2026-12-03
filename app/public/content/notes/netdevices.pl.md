# Urządzenia sieciowe, topologie i Wi‑Fi

## Urządzenia według warstw OSI
**Prostymi słowami.** Im „mądrzejsze” urządzenie, tym wyższa warstwa: 1 — sygnał, 2 — MAC, 3 — IP.

### Dwa pojęcia potrzebne do zrozumienia tabeli
- **Domena kolizyjna** — część sieci, w której jednoczesne nadawanie dwóch urządzeń daje kolizję.
- **Domena broadcast** — dokąd dociera ramka rozgłoszeniowa; ogranicza ją tylko ruter (warstwa 3) albo VLAN.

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
Warstwa 1 — nie czyta adresów:
- **Repeater** — wzmacnia/odtwarza sygnał; **nie dzieli** domen.
- **Koncentrator (hub)** — sygnał na **wszystkie** porty; wszystkie porty to **1 domena kolizji** → **więcej kolizji**.
- **Modem** — analog ↔ cyfra (linia telefoniczna, ADSL, kabel); **konwerter mediów** — światłowód ↔ skrętka (RJ45); **inżektor PoE** — zasilanie po skrętce (802.3af/at/bt).
- **Karta sieciowa (NIC)** — ramki ↔ sygnały, ma adres MAC (1 — sygnał, 2 — MAC).

Warstwa 2 — czyta **adres MAC**:
- **Most (bridge)** — analizuje **MAC**, przepuszcza/blokuje ramkę między segmentami; **store and forward**; może łączyć segmenty z różnymi protokołami warstwy łącza; segment — osobna domena kolizji.
- **Przełącznik (switch)** — ramka **tylko do portu odbiorcy** według tabeli MAC (CAM): **każdy port to osobna domena kolizji**, cały switch — 1 domena broadcast (bez VLAN).
- **Punkt dostępu (AP)** — most między radiem a **przewodową siecią LAN**.

Warstwa 3 — czyta **adres IP**:
- **Ruter** — **pakiety między sieciami** według IP, zmniejsza TTL; **granica domeny broadcast**.
- **Przełącznik L3** — przełączanie + routing między VLAN.
- **Zapora sieciowa (firewall)** — prosta filtruje IP i porty (3–4), zaawansowana — zawartość (do 7) → „3–7”.

### Liczenie domen i inne fakty
- Serwer **nie zmienia** liczby domen kolizji; hub nie ogranicza domeny kolizji.
- Port switcha/rutera = 1 domena kolizji; interfejs rutera = 1 domena broadcast.
- Elementy bierne: **panel krosowy**, kable, gniazda, szafa; aktywne (z zasilaniem): switch, ruter, AP.
- **PowerLine** (sieć po instalacji elektrycznej), serwer wydruku (USB + RJ45), bramka VoIP, ochrona przeciwprzepięciowa (NetProtector).
- **Reset** na ruterze — **przywrócenie ustawień fabrycznych**; pierwsza czynność ochronna — **zmiana loginu i hasła administratora**.

### Przykład: liczymy domeny
Ruter z 2 interfejsami: do pierwszego switch z 3 komputerami, do drugiego hub z 3 komputerami.
1. Broadcast: 2 interfejsy → **2 domeny**.
2. Kolizji za switchem: 3 porty do komputerów + 1 do rutera → **4**; za hubem → **1**.
3. Razem: kolizji **5**, broadcast **2**.

**Pułapki na egzaminie**
- Hub nie dzieli domen kolizji — jedna wspólna.
- Switch nie dzieli domen broadcast (bez VLAN) — dzieli je **ruter**.
- Punkt dostępu — warstwa 2, nie 3.
- Modem — nie warstwa 3, tylko przekształca sygnał.

**Sprawdź się**
1. Warstwa mostu i co analizuje?
   <details><summary>Odpowiedź</summary>Warstwa 2, adresy MAC; store and forward.</details>
2. Które urządzenie zwiększa liczbę kolizji?
   <details><summary>Odpowiedź</summary>Koncentrator (hub): wszystkie porty w jednej domenie kolizji.</details>
3. Pierwsza czynność ochronna nowego rutera?
   <details><summary>Odpowiedź</summary>Zmienić login i hasło administratora.</details>

## Topologie
**Prostymi słowami.** Topologia fizyczna — przebieg kabli, logiczna — sposób ruchu danych.

### Fizyczne
| Topologia | Nazwa polska | Cechy |
|---|---|---|
| Magistrala | **magistrala** (bus) | jeden wspólny kabel (koncentryk), **terminatory** na końcach wygaszają odbicie; przerwa → awaria sieci |
| Gwiazda | **gwiazda** (star) | wszystkie do urządzenia **centralnego** (switch); uszkodzony kabel — jeden komputer, awaria centrum — cała sieć |
| Rozszerzona gwiazda | **rozszerzona gwiazda** | kilka gwiazd połączonych switchami |
| Hierarchiczna / drzewo | **hierarchiczna** (drzewo) | poziomy switchy; na rysunku **Drzewo (hierarchiczna)** — gwiazdy poziomami |
| Pierścień | **pierścień** (ring) | zamknięty krąg, przekazywanie **żetonu (token)** |
| Podwójny pierścień | podwójny pierścień | FDDI |
| Pełna siatka | **pełna siatka** (full mesh) | **każdy węzeł połączony z każdym**: n·(n−1)/2 kabli, bardzo niezawodna |
| Częściowa siatka | siatka częściowa | część połączeń |
| Ad-hoc / IBSS | ad-hoc | bezprzewodowa zdecentralizowana, **siatka** bez AP |

### Logiczne
- **Rozgłoszeniowa (broadcast)** — Ethernet: ramkę dostają wszyscy, karta sama decyduje, czy jest dla niej.
- **Przekazywanie żetonu** — Token Ring (fizycznie pierścień), FDDI: mówi tylko posiadacz żetonu.

### Metoda dostępu do medium
- **CSMA/CD** (Ethernet, IEEE 802.3): słuchać medium → zajęte — czekać → kolizja: sygnał jam i losowe opóźnienie (Collision Detection — po przewodzie kolizję słychać).
- **CSMA/CA** (Wi‑Fi, **IEEE 802.11**): Collision Avoidance — w radiu nie można jednocześnie słuchać i nadawać.
- **Half duplex (półdupleks)** — w obie strony na zmianę; **full duplex** — jednocześnie (NIC — asynchroniczny full duplex).

**Przykład.** „Wszystkie węzły połączone ze wszystkimi” → **pełna siatka**; „Metoda dostępu w sieci 802.11” → **CSMA/CA**.

**Pułapki na egzaminie**
- Przekazywanie żetonu — **pierścień** (Token Ring), nie gwiazda.
- Ad-hoc — **siatka** bez centrum (AP), nie gwiazda.
- CSMA/CD — przewód, Ethernet; CSMA/CA — powietrze, Wi‑Fi.

**Sprawdź się**
1. Gdzie potrzebne są terminatory na końcach kabla?
   <details><summary>Odpowiedź</summary>Magistrala na kablu koncentrycznym.</details>
2. Metoda dostępu IEEE 802.11?
   <details><summary>Odpowiedź</summary>CSMA/CA — unikanie kolizji.</details>
3. „W obie strony, ale na zmianę”?
   <details><summary>Odpowiedź</summary>Half duplex (półdupleks).</details>

## Typy sieci według zasięgu
- **PAN** — personalna (Bluetooth: słuchawki, telefon, zegarek); **LAN** — klasa, biuro, dom; **MAN** — miasto (sieć uniwersytetów); **WAN** — między miastami i krajami, Internet.
- **Intranet** — wewnętrzna sieć organizacji (WWW, poczta tylko dla pracowników); **Extranet** — część intranetu dla partnerów (dostawcy, klienci).
- Skalowalność — rozszerzanie sieci bez przebudowy.

**Pułapki na egzaminie**
- Intranet ≠ Internet: zamknięty dla obcych.
- Bluetooth — PAN, nie LAN.

**Sprawdź się**
1. Wewnętrzna sieć firmy z własnym WWW i pocztą?
   <details><summary>Odpowiedź</summary>Intranet.</details>
2. Co znaczy skalowalność?
   <details><summary>Odpowiedź</summary>Możliwość rozszerzenia sieci.</details>

## VLAN i 802.1Q
**Prostymi słowami.** VLAN-y to przegrody wewnątrz switcha: jedno „pudełko” działa jak kilka.

- **VLAN** (Virtual LAN, wirtualna sieć lokalna) — logiczny podział sieci na switchu, osobne domeny broadcast; komputery w **różnych VLAN-ach** nie komunikują się bez rutera nawet w jednej sieci IP.
- **IEEE 802.1Q** — tagowanie ramek (4 bajty, VLAN ID 12 bitów: 1–4094).
- Port **access** (untagged) — jeden VLAN, dla komputera. Port **trunk** (tagged) — **ramki wielu VLAN-ów jednym łączem** (switch—switch/ruter); native VLAN — bez taga.
- Routing między VLAN-ami: ruter (router-on-a-stick) albo switch L3.

Cisco CLI (`configure terminal` — tryb konfiguracji; **`show mac address-table`** — jaki MAC za którym portem):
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

Linux — przez **`ip link`**:
```
ip link add link eth0 name eth0.10 \
  type vlan id 10
```

**Przykład.** VLAN 10 — uczniowie, VLAN 20 — nauczyciele, switche w dwóch budynkach połączone jednym kablem → **trunk** (802.1Q); porty do komputerów — **access**.

**Pułapki na egzaminie**
- Różne VLAN-y z adresami jednej sieci bez rutera się nie komunikują.
- Trunk — port dla **wielu VLAN-ów**, nie „najszybszy”.
- Przed pętlami chroni STP, nie VLAN.

**Sprawdź się**
1. Standard tagowania VLAN?
   <details><summary>Odpowiedź</summary>IEEE 802.1Q.</details>
2. Port dla ramek wielu VLAN-ów jednym łączem?
   <details><summary>Odpowiedź</summary>Trunk (tagged).</details>
3. Komenda Linux dla VLAN?
   <details><summary>Odpowiedź</summary>ip link (ip link add … type vlan id 10).</details>

## STP i funkcje zarządzalnego switcha
**Prostymi słowami.** Zapasowe łącza dają pętlę i broadcast krąży bez końca (broadcast storm); STP blokuje zbędną trasę i otwiera ją przy awarii głównej.

- **STP** (Spanning Tree Protocol, IEEE 802.1D) — usuwa **pętle** i **broadcast storm**, blokując porty zapasowe; most główny (root bridge), ramki BPDU, hello = 2 s.
- **RSTP** (802.1w) — szybka (sekundy zamiast dziesiątek sekund); MSTP (802.1s) — według grup VLAN.

Funkcje zarządzalnego switcha:
- **Agregacja łączy (link aggregation, LACP 802.3ad)** — kilka łączy = jedno logiczne (2×1 Gb/s = 2 Gb/s).
- **Port mirroring** — kopia ruchu portu do analizatora (Wireshark).
- **QoS** — priorytet ruchu (VoIP pierwszy); **RMON** (Remote Network Monitoring) — monitoring i raporty.
- **Port security / filtrowanie MAC**, 802.1X — kontrola dostępu do portu.
- Diagnostyka kabla (cable diagnostics) — stan linii i **odległość do uszkodzenia**.

**Przykład.** „Zwiększyć przepustowość między przełącznikami kilkoma kablami” → **agregacja łączy (LACP)**; „Wyeliminować pętle” → **STP**.

**Pułapki na egzaminie**
- Pętle i broadcast storm — **STP/RSTP**, nie VLAN i nie QoS.
- Port mirroring nie przyspiesza, tylko kopiuje ruch.

**Sprawdź się**
1. Protokół blokujący porty zapasowe przed pętlami?
   <details><summary>Odpowiedź</summary>STP (IEEE 802.1D), szybka wersja — RSTP (802.1w).</details>
2. Funkcja łącząca kable w jeden kanał?
   <details><summary>Odpowiedź</summary>Agregacja łączy (LACP, 802.3ad).</details>

## Metody przełączania
| Metoda | Istota |
|---|---|
| **Store-and-forward** | odebrać całą ramkę, sprawdzić **CRC** (na końcu ramki), potem przekazać (tak działa most) |
| **Cut-through** | przekazywanie po odczytaniu MAC odbiorcy (minimalne opóźnienie, bez sprawdzania) |
| **Fragment-free** | odczytuje pierwsze **64 bajty** — minimalna ramka Ethernet, odrzuca odłamki kolizji |

**Pułapki na egzaminie**
- „Sprawdzenie CRC” → tylko **store-and-forward**.
- „64 bajty” → **fragment-free**, nie cut-through.

**Sprawdź się**
1. Metoda o najmniejszym opóźnieniu?
   <details><summary>Odpowiedź</summary>Cut-through.</details>
2. Tryb mostu?
   <details><summary>Odpowiedź</summary>Store-and-forward.</details>

## Standardy Wi‑Fi (IEEE 802.11)
**Prostymi słowami.** 2,4 GHz — większy zasięg przez ściany, ale tłoczno i wolniej; 5 GHz — szybsze, gorzej przechodzi przez ściany.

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

- b → g → n = 11 → 54 → 600; „a” — 5 GHz; MIMO — kilka anten jednocześnie. Karta 54 Mb/s = 802.11g (albo a).
- „Wi‑Fi” — znak towarowy certyfikowanych urządzeń 802.11.
- W Polsce w 2,4 GHz — **13 kanałów**; niepokrywające się **1, 6, 11**; sąsiednie sieci rozdzielaj o **5 kanałów** (1 i 6).
- Tryby: **infrastrukturalny** (BSS/ESS, przez AP) i **ad-hoc (IBSS)** — bez AP.
- Repeater/wzmacniacz sygnału zwiększa zasięg (słaby sygnał → przerwy); największy zasięg — antena **paraboliczna**.
- Bluetooth — **2,4 GHz ISM**, PAN; IrDA — kanał **podczerwieni** (widoczność bezpośrednia).

**Przykład.** „Karta obsługuje 2,4 i 5 GHz” → **802.11n**; „Sąsiednia sieć na kanale 3” → kanał **8** lub wyższy.

**Pułapki na egzaminie**
- 5 GHz: 802.11**a**, n, ac; tylko 2,4 GHz: b, g.
- 802.11b — 11 Mb/s, nie 54.
- Ad-hoc — bez punktu dostępu.

**Sprawdź się**
1. 54 Mb/s w 2,4 GHz?
   <details><summary>Odpowiedź</summary>802.11g.</details>
2. Antena o największym zasięgu?
   <details><summary>Odpowiedź</summary>Paraboliczna.</details>
3. Kanałów 2,4 GHz w Polsce?
   <details><summary>Odpowiedź</summary>13; niepokrywające się — 1, 6, 11.</details>

## Bezpieczeństwo Wi‑Fi
| Standard | Szyfrowanie | Ocena |
|---|---|---|
| **WEP** | RC4, klucz statyczny | złamany, nie używać |
| **WPA** | TKIP | przestarzały |
| **WPA2** | **AES-CCMP** | zalecany (w starszych pytaniach — „najlepszy”) |
| **WPA3** | AES, SAE | **najnowszy** |

- **Personal (PSK)** — wspólne hasło (WPA-PSK/WPA2-PSK); **Enterprise** — 802.1X + **RADIUS**, każdy własny login.
- **SSID** — nazwa sieci, taka sama w urządzeniach; **ukrywanie SSID** i **filtrowanie MAC** — słabe środki (widać je snifferem).
- Wyłącz WPS: krótki PIN łamie się brute force.

**Pułapki na egzaminie**
- Jest WPA3 — „najnowszy” WPA3; nie ma — „najwyższy poziom” WPA2.
- Ukrywanie SSID to nie szyfrowanie.

**Sprawdź się**
1. Najsłabszy standard?
   <details><summary>Odpowiedź</summary>WEP (RC4, klucz statyczny).</details>
2. Co potrzebne w Enterprise?
   <details><summary>Odpowiedź</summary>802.1X i serwer RADIUS.</details>

## Narzędzia analizy sieci
- **Sniffer** — przechwytywanie i analiza pakietów, widzi zawartość: **Wireshark**, CommView, tcpdump.
- **nmap** — skanowanie sieci/portów (Linux); Advanced IP Scanner — aktywne urządzenia LAN (Windows, GUI).
- **MRTG** — wykresy ruchu (SNMP); Nagios, ntop — monitoring; Acrylic Wi‑Fi — kanały, siła sygnału.

**Pułapki na egzaminie**
- „Przechwytywanie i analiza pakietów” → sniffer (Wireshark), nie nmap.
- „Wykresy ruchu” → MRTG.

**Sprawdź się**
1. Program do przechwytywania pakietów?
   <details><summary>Odpowiedź</summary>Sniffer: Wireshark, CommView, tcpdump.</details>
2. Skaner otwartych portów w Linuxie?
   <details><summary>Odpowiedź</summary>nmap.</details>

## Polecenia diagnostyczne
| Polecenie | Zastosowanie |
|---|---|
| `ping` | sprawdzenie połączenia (echo **ICMP**); `-t` bez końca, `-n 5` liczba, **`-l 1000` rozmiar pakietu**, `-a` nazwa hosta; Linux `-c` |
| TTL w odpowiedzi ping | pozostały licznik przeskoków (każdy ruter −1; 0 → pakiet odrzucony) |
| `tracert` (Linux `traceroute`) | **trasa pakietu**, liczba ruterów pośrednich |
| `pathping` | tracert + statystyka strat na każdym węźle |
| `netstat` | **aktywne połączenia**, porty; `-a` wszystkie, `-n` liczbami, `-r` tabela tras, **`-e` statystyka interfejsu (bajty/pakiety)**, `-o` PID |
| `nslookup` | zapytania DNS; `nslookup -type=MX domena` — rekord MX |
| `arp -a` | tabela ARP (IP → MAC); `arp -d` usuń, `arp -s` wpis statyczny |
| `ipconfig` | `/all` pełna konfiguracja (DNS, MAC), `/release`, `/renew`, `/flushdns`, `/displaydns`, `/registerdns` |
| `route print` / `route add` | tabela routingu Windows |
| `getmac` | adresy MAC kart; `netsh` — konfiguracja sieci z CLI |
| Linux | `ip a`, `ifconfig`, `ip route`, `mtr`, `ifup/ifdown`, `ss`/`netstat` |

- Utrata połączenia — najpierw **sprawdzenie IP karty sieciowej** (`ipconfig`); 169.254.x.x — DHCP nie odpowiedział.
- TTL: wysłano 128, odebrano 125 → 3 rutery; `tracert` wysyła TTL 1, 2, 3… i patrzy, kto „odmówił”.

**Przykład.** 5 pakietów po 1000 bajtów: `ping -n 5 -l 1000 192.168.1.10`.

**Pułapki na egzaminie**
- `netstat -e` — statystyka interfejsu, `-r` — trasy.
- `ping -l` — rozmiar pakietu; „bez końca” — `-t`.
- `tracert` — trasa, `ping` — tylko „jest połączenie czy nie”.

**Sprawdź się**
1. Parametr ping dla rozmiaru pakietu?
   <details><summary>Odpowiedź</summary>-l (np. -l 1000).</details>
2. Statystyka interfejsu (bajty, pakiety)?
   <details><summary>Odpowiedź</summary>netstat -e.</details>
3. Rekord MX domeny?
   <details><summary>Odpowiedź</summary>nslookup -type=MX domena.</details>

## Cisco CLI: tryby i przydatne polecenia
| Tryb | Znak zachęty | Wejście |
|---|---|---|
| Użytkownika (EXEC) | `Switch>` | po zalogowaniu; `ping`, podstawowe `show` (np. ARP) |
| Uprzywilejowany | `Switch#` | `enable` |
| Konfiguracji globalnej | `Switch(config)#` | `configure terminal` |
| Konfiguracji interfejsu | `Switch(config-if)#` | `interface g0/1` |

- `show running-config` — bieżąca konfiguracja (RAM); `show ip interface brief` — interfejsy z IP i statusem; `show vlan`, `show mac address-table`.
- `copy running-config startup-config` — zapis, inaczej po restarcie ustawienia znikną.

Zabezpieczenie i dostęp zdalny (Telnet/SSH):
```
hostname S1
enable secret Haslo1
line vty 0 4
 password Zdalne1
 login
```

**Pułapki na egzaminie**
- `>` — tryb użytkownika, `#` — uprzywilejowany.
- Bez `copy running-config startup-config` konfiguracja nie przetrwa restartu.

**Sprawdź się**
1. Znak zachęty konfiguracji globalnej?
   <details><summary>Odpowiedź</summary>Switch(config)#, wejście przez configure terminal.</details>
2. Hasło dostępu zdalnego?
   <details><summary>Odpowiedź</summary>line vty 0 4, następnie password i login.</details>

## Symbole na schematach
- **Ruter** — koło z czterema strzałkami (krzyż); **switch** — prostokąt/kwadrat ze strzałkami w obie strony; **koncentrator** — prostokąt ze strzałkami w jednej linii; **most** — prostokąt z zakrzywioną strzałką.
- **Zapora sieciowa** — mur z cegieł; **punkt dostępu** — prostokąt z anteną/falami.
- Przerywana linia/błyskawica — łącze szeregowe (WAN); linia łamana — kabel skrosowany (Packet Tracer).

**Pułapki na egzaminie**
- Koło — ruter, prostokąt ze strzałkami — switch.

**Sprawdź się**
1. Mur z cegieł to?
   <details><summary>Odpowiedź</summary>Zapora sieciowa (firewall).</details>
2. Symbol rutera?
   <details><summary>Odpowiedź</summary>Koło z czterema strzałkami (krzyż).</details>

## Częste pułapki na egzaminie
- Hub **zwiększa** kolizje; switch dzieli domeny **kolizji**; ruter — domeny **broadcast**.
- Most — warstwa 2, **store and forward**, MAC.
- Trunk = ramki **wielu VLAN-ów** jednym łączem (802.1Q).
- Pętle/broadcast storm — **STP/RSTP**.
- 5 GHz: 802.11**a**, n, ac; tylko 2,4 GHz: b, g; 2,4 + 5 GHz zwykle **802.11n**.
- CSMA/CD — Ethernet; CSMA/CA — Wi‑Fi 802.11.
- Token passing → topologia **pierścienia**; wszyscy ze wszystkimi → **pełna siatka**.
- Najnowszy — **WPA3**; WEP — najsłabszy.
- `netstat -e` — statystyka interfejsu; `tracert` — trasa; `ping -l` — rozmiar pakietu.
- AP — klienci bezprzewodowi ↔ sieć przewodowa; modem — analog ↔ cyfra.

**Sprawdź się**
1. Urządzenie dzielące domeny broadcast?
   <details><summary>Odpowiedź</summary>Ruter (router).</details>
2. Standard Wi‑Fi dla 2,4 i 5 GHz?
   <details><summary>Odpowiedź</summary>802.11n (Wi‑Fi 4).</details>
