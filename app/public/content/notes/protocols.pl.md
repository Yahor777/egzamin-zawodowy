# Modele sieciowe i protokoły

## Model OSI (model ISO/OSI)
**Prostymi słowami.** OSI dzieli przesyłanie na 7 warstw — łatwiej zlokalizować awarię.

Opracowany przez **ISO** (International Organization for Standardization); 7 warstw. Protokół to zbiór zasad przesyłania informacji.

### Warstwy, PDU i urządzenia
| Nr | Warstwa | PDU (jednostka danych) | Urządzenia |
|---|---|---|---|
| 7 | Aplikacji | dane | bramka aplikacji, proxy |
| 6 | Prezentacji | dane | — |
| 5 | Sesji | dane | — |
| 4 | Transportowa | **segment** / datagram UDP | — |
| 3 | Sieciowa | **pakiet** | **ruter**, przełącznik L3 |
| 2 | Łącza danych | **ramka** | **przełącznik**, **most**, karta sieciowa, AP |
| 1 | Fizyczna | **bit** | **koncentrator (hub)**, repeater (wzmacniak/regenerator), kable, modem |

Warstwa urządzenia — do czego „czyta”: hub — sygnały (1), switch — MAC (2), ruter — IP (3).

### Protokoły i przykłady według warstw
- **7 Aplikacji:** HTTP(S), FTP, SMTP, POP3, IMAP, DNS, DHCP, SNMP, SSH, Telnet, RDP.
- **6 Prezentacji:** kodowanie, szyfrowanie, kompresja (JPEG, ASCII, częściowo TLS).
- **5 Sesji:** zarządzanie sesją (NetBIOS, RPC).
- **4 Transportowa:** **TCP, UDP**; porty, segmenty.
- **3 Sieciowa:** **IP**, ICMP, IGMP, ARP*, IPsec, RIP/OSPF; trasa między sieciami.
- **2 Łącza danych:** Ethernet 802.3, Wi‑Fi 802.11, PPP; **MAC**, podwarstwy **LLC** i **MAC**; dostarczanie wewnątrz sieci.
- **1 Fizyczna:** sygnały, złącza, kodowanie linii.

\* ARP wiąże warstwy 3 i 2 (IP → MAC).

### Enkapsulacja
- **Enkapsulacja** — dodawanie nagłówków warstw przy ruchu w dół; dekapsulacja — zdejmowanie przy odbiorze.
- Nagłówek ramki 802.3 — **adresy MAC**; kontrola błędów — **CRC** (pole FCS).
- Mnemotechnika od dołu: „Please Do Not Throw Sausage Pizza Away” (Physical, Data link, Network, Transport, Session, Presentation, Application).

### Rozbiór: na której warstwie działa urządzenie
„Czyta MAC, przekazuje ramki” → przełącznik, 2; „trasa po IP” → ruter, 3; „powtarza sygnał na wszystkie porty” → hub, 1.

**Pułapki na egzaminie**
- Zwykły switch — warstwa 2; warstwa 3 — tylko „switch L3”.
- Hub — warstwa 1: nie zna MAC, wysyła wszystko na wszystkie porty.
- Pakiet — 3, ramka — 2, segment — 4.
- CRC/FCS — kontrola błędów ramki (2), nie szyfrowanie.

**Sprawdź się**
1. PDU warstwy łącza danych?
<details><summary>Odpowiedź</summary>Ramka.</details>

2. Warstwa OSI rutera?
<details><summary>Odpowiedź</summary>3 — sieciowa.</details>

3. Czym jest enkapsulacja?
<details><summary>Odpowiedź</summary>Dodawanie nagłówka każdej warstwy do danych przy przekazywaniu w dół.</details>

## Model TCP/IP (DoD)
**Prostymi słowami.** Roboczy model Internetu (DoD) z 4 warstw: OSI 5–7 → aplikacji, 1–2 → dostępu do sieci.

| TCP/IP | Odpowiada OSI | Protokoły |
|---|---|---|
| Aplikacji | 5–7 | DNS, HTTP, FTP, SMTP, DHCP, SNMP, SSH |
| Transportowa | 4 | TCP, UDP |
| Internetu (sieciowa) | 3 | **IP, ICMP, IGMP**, (także **RIP**) |
| Dostępu do sieci | 1–2 | Ethernet, Wi‑Fi, ARP |

Pary z pytań: „DNS – warstwa aplikacji”, „ICMP – warstwa Internetu”, „IGMP – warstwa Internetu”, „RIP – warstwa internetu”. Otwarcie strony: **HTTP, TCP, IP**.

### Rozbiór: do której warstwy TCP/IP należy protokół
Usługa (DNS, HTTP, FTP) → aplikacji; TCP/UDP → transportowa; IP, ICMP, IGMP, RIP → Internetu; Ethernet, Wi‑Fi, ARP → dostępu do sieci.

**Pułapki na egzaminie**
- Warstw prezentacji i sesji nie ma — są w warstwie aplikacji.
- ICMP — warstwa Internetu, nie transportowa.
- RIP według odpowiedzi — „warstwa internetu”.

**Sprawdź się**
1. Warstwa TCP/IP dla IGMP?
<details><summary>Odpowiedź</summary>Internetu (warstwa Internetu).</details>

2. Trzy protokoły przy otwieraniu strony?
<details><summary>Odpowiedź</summary>HTTP, TCP, IP.</details>

## TCP vs UDP
**Prostymi słowami.** TCP gwarantuje dostarczenie z potwierdzeniami; UDP szybszy, ale bez gwarancji.

| | TCP (Transmission Control Protocol) | UDP (User Datagram Protocol) |
|---|---|---|
| Połączenie | **z nawiązaniem połączenia (połączeniowy)** | **bez połączenia (bezpołączeniowy)** |
| Niezawodność | potwierdzenia ACK, powtórki, kolejność | brak gwarancji dostarczenia |
| Mechanizmy | **sequence number, acknowledgment number**, okno, flagi SYN/ACK/FIN/RST/PSH/URG | tylko porty, długość, **suma kontrolna** |
| Szybkość | wolniejszy, nagłówek 20 B | szybszy, nagłówek 8 B |
| Przykłady | HTTP, FTP, SMTP, SSH, POP3, IMAP, RDP | zapytania DNS, DHCP, TFTP, SNMP, NTP, VoIP/RTP, streaming |

### Jak TCP zapewnia niezawodność
- Trójstronne uzgadnianie (three-way handshake): **SYN → SYN-ACK → ACK**.
- Sequence number — kolejność składania; acknowledgment number — „odebrałem wszystko do tego numeru”; flaga **ACK** — potwierdzenie. Segmentacja — warstwa transportowa.
- UDP: port źródłowy, port docelowy, długość, **suma kontrolna** — tylko wykrywa uszkodzenie, bez powtórki.

### Rozbiór: TCP czy UDP
Plik bez błędów, terminal SSH → TCP; wideorozmowa/VoIP, krótkie zapytanie DNS → UDP. Utrata niedopuszczalna → TCP, opóźnienie niedopuszczalne → UDP.

**Pułapki na egzaminie**
- Suma kontrolna jest też w UDP; cecha TCP — sequence/acknowledgment number i ACK.
- UDP nie jest „z błędami” — po prostu nie sprawdza dostarczenia.
- Uzgadnianie: SYN → SYN-ACK → ACK.

**Sprawdź się**
1. Który protokół transportowy używa numerów sekwencyjnych?
<details><summary>Odpowiedź</summary>TCP.</details>

2. Pola nagłówka UDP?
<details><summary>Odpowiedź</summary>Port źródłowy, port docelowy, długość, suma kontrolna.</details>

3. Drugi krok uzgadniania?
<details><summary>Odpowiedź</summary>SYN-ACK.</details>

## Porty dobrze znane (0–1023)
**Prostymi słowami.** Port wybiera program na serwerze; standardowe usługi mają stały port.

| Port | Protokół | Transport | Przeznaczenie |
|---|---|---|---|
| **20** | FTP-data | TCP | przesyłanie danych FTP |
| **21** | FTP | TCP | **polecenia (sterowanie)** FTP |
| **22** | SSH / SFTP / SCP | TCP | szyfrowany terminal |
| **23** | Telnet | TCP | nieszyfrowany terminal |
| **25** | SMTP | TCP | wysyłanie poczty (587 submission, 465 SMTPS) |
| **53** | DNS | UDP/TCP | nazwy → IP |
| **67/68** | DHCP (serwer/klient) | UDP | autokonfiguracja |
| 69 | TFTP | UDP | proste przesyłanie plików |
| **80** | HTTP | TCP | WWW |
| **110** | POP3 | TCP | odbieranie poczty (995 POP3S) |
| 123 | NTP | UDP | synchronizacja czasu |
| 137–139 | NetBIOS | UDP/TCP | nazwy Windows |
| **143** | IMAP | TCP | odbieranie poczty (993 IMAPS) |
| **161/162** | SNMP / SNMP trap | UDP | zarządzanie urządzeniami |
| 389 / 636 | LDAP / LDAPS | TCP | katalog |
| **443** | HTTPS | TCP | WWW szyfrowane (TLS) |
| 445 | SMB/CIFS | TCP | udostępnione pliki Windows |
| 1194 | OpenVPN | UDP | VPN |
| 1723 | PPTP | TCP | VPN |
| 1812/1813 | RADIUS | UDP | uwierzytelnianie |
| 3306 | MySQL | TCP | baza danych |
| **3389** | **RDP** | TCP | zdalny pulpit Windows |
| 5060 | SIP | UDP/TCP | sygnalizacja VoIP |
| 5900 | VNC | TCP | zdalny ekran |
| 8080 | HTTP-alt | TCP | proxy/alternatywne WWW |

„S” — wersja szyfrowana z innym portem: HTTP 80 → HTTPS 443, POP3 110 → POP3S 995, IMAP 143 → IMAPS 993.

### Port w adresie i w ustawieniach
- `http://www.adres_serwera.pl:22` — **port inny niż standardowy** dla usługi. Bez portu przeglądarka bierze 80 (http) / 443 (https); Apache `Listen 8012` → `http://localhost:8012`.
- Blokować/przepuszczać FTP — porty **20 i 21**.

### Rozbiór: jaki port otworzyć
„Pulpit zdalny” z zewnątrz → RDP, TCP 3389; serwer poczty przyjmuje listy od serwerów → SMTP, TCP 25; FTP przez firewall → TCP 20 i 21.

**Pułapki na egzaminie**
- 21 — polecenia FTP, 20 — dane.
- 22 — SSH (szyfruje), 23 — Telnet (nie).
- DHCP: 67 — serwer, 68 — klient, oba UDP.
- 110 — POP3, 143 — IMAP, 25 — SMTP.

**Sprawdź się**
1. Port HTTPS?
<details><summary>Odpowiedź</summary>TCP 443.</details>

2. Co znaczy `:22` w `http://www.adres_serwera.pl:22`?
<details><summary>Odpowiedź</summary>Port inny niż standardowy dla HTTP.</details>

3. Porty SNMP?
<details><summary>Odpowiedź</summary>UDP 161 (zapytania) i 162 (trap).</details>

## DNS (Domain Name System)
**Prostymi słowami.** DNS tłumaczy nazwy na adresy IP.

### Co robi DNS
- Nazwy (domenowe, mnemoniczne) → IP; port 53; serwer w Linuksie — **BIND** (named).

### Rekordy
| Rekord | Przeznaczenie |
|---|---|
| **A** / **AAAA** | nazwa → IPv4 (32 bity) / IPv6 |
| **CNAME** | alias rekordu A |
| **MX** | serwer pocztowy domeny |
| **NS** | serwer nazw; tworzony **automatycznie** ze strefą wyszukiwania do przodu (Windows Server) razem z SOA |
| **PTR** | IP → nazwa (strefa wyszukiwania wstecznego) |
| **SOA** / SRV | początek uprawnień strefy / usługi (AD) |

### Strefy i Active Directory
- Strefa wyszukiwania do przodu: nazwa → IP, test `nslookup host.domena.com`; wsteczna — „czyj to IP?” (PTR).
- Active Directory **wymaga DNS**: klient domeny ma DNS = IP kontrolera domeny.

### Polecenia Windows
- `ipconfig /displaydns` — pamięć podręczna DNS; `/flushdns` — wyczyść; `/registerdns` — odśwież dzierżawę DHCP i ponownie zarejestruj nazwy w DNS.

### Rozbiór: jaki rekord potrzebny
www → ten sam serwer, co firma.pl → CNAME; poczta @firma.pl → MX; nazwa → 2001:db8::10 → AAAA; 192.168.1.10 → nazwa → PTR (strefa wsteczna).

**Pułapki na egzaminie**
- A — IPv4, AAAA — IPv6.
- PTR — w strefie **wstecznej**.
- NS (i SOA) powstają ze strefą; A i MX — ręcznie.
- DNS klienta domeny — kontroler domeny, nie publiczny DNS.

**Sprawdź się**
1. Rekord serwera pocztowego?
<details><summary>Odpowiedź</summary>MX.</details>

2. Rekord tworzony automatycznie ze strefą do przodu?
<details><summary>Odpowiedź</summary>NS (razem z SOA).</details>

3. Wyczyścić pamięć DNS w Windows?
<details><summary>Odpowiedź</summary>ipconfig /flushdns.</details>

## DHCP (Dynamic Host Configuration Protocol)
**Prostymi słowami.** DHCP automatycznie wydaje ustawienia sieciowe.

- UDP 67 (serwer) / 68 (klient); IP, maska, brama, DNS, czas dzierżawy.
- **DORA**: **D**iscover (klient, broadcast) → **O**ffer (serwer) → **R**equest (klient) → **A**cknowledge (serwer, DHCPACK).
- Zakres (scope), wykluczenia, **rezerwacja po MAC (zastrzeżenie)**, dzierżawa, opcje (brama, DNS).

### Windows Server i Linux
- Windows Server: rola „Serwer DHCP”; czerwona strzałka na zakresie — **zakres nieaktywny**, adresy nie są wydawane, dopóki go nie uaktywnisz.
- Linux: `sudo apt-get install isc-dhcp-server`, konfiguracja `dhcpd.conf` (`range 176.16.20.50 176.16.20.250;`).
- Sprawdzenie: `ipconfig /release` + `ipconfig /renew`.

### Rozbiór: kolejność DORA
1 Discover (klient, broadcast) → 2 Offer (serwer proponuje) → 3 Request (klient prosi) → 4 Ack (serwer potwierdza).

**Pułapki na egzaminie**
- DHCP — UDP, nie TCP.
- Ostatni krok — DHCPACK od serwera.
- Czerwona strzałka w dół — zakres nieaktywny, a nie „serwer wyłączony”.

**Sprawdź się**
1. Pierwsza wiadomość klienta?
<details><summary>Odpowiedź</summary>Discover (broadcast).</details>

2. Porty DHCP?
<details><summary>Odpowiedź</summary>UDP 67 (serwer) i 68 (klient).</details>

## HTTP / HTTPS
**Prostymi słowami.** HTTP przesyła strony; HTTPS to ten sam HTTP w TLS.

- HTTP (Hypertext Transfer Protocol) — hipertekst, port 80; serwer WWW (Apache, IIS, nginx).
- HTTPS — HTTP przez **TLS/SSL**, port **443**, szyfrowanie.
- Kody: 200 OK, 301/302 przekierowanie, 400 Bad Request, 401 Unauthorized, **403 Forbidden — brak uprawnień do zasobu**, 404 Not Found, 500 błąd serwera. 2xx — sukces, 3xx — „idź gdzie indziej”, 4xx — błąd klienta, 5xx — serwera.

### Rozbiór: co znaczy kod
Strona się przeniosła → 301; brak pliku → 404; plik jest, brak dostępu → 403; zepsuty skrypt na serwerze → 500.

**Pułapki na egzaminie**
- 401 — „nie zalogowałeś się”, 403 — „zalogowany, ale nie wolno”.
- HTTPS — HTTP wewnątrz TLS, nie inny protokół.

**Sprawdź się**
1. Kod „brak uprawnień do zasobu”?
<details><summary>Odpowiedź</summary>403 Forbidden.</details>

2. Domyślny port HTTPS?
<details><summary>Odpowiedź</summary>443.</details>

## FTP, TFTP, FTPS, SFTP
**Prostymi słowami.** FTP przesyła pliki dwoma kanałami: polecenia (21) i dane (20).

- FTP (File Transfer Protocol) — klient-serwer, porty **21 (polecenia)** i **20 (dane)**; tryby **aktywny i pasywny** (kanał danych otwiera serwer / klient). Adres `ftp://ftp.nazwa.pl/`.
- Anonimowo nie, z loginem tak → **wyłączono uwierzytelnianie anonimowe**.
- Windows Server: FTP — w roli **Serwer sieci Web (IIS)**.
- **TFTP** — bez połączenia (UDP 69), bez uwierzytelniania (np. firmware przełącznika).
- **FTPS** — FTP + SSL/TLS; **SFTP** — przesyłanie plików przez SSH (port 22).

### Rozbiór: który protokół wybrać
Przez SSH (22) → SFTP; FTP + certyfikat TLS → FTPS; bez logowania, po UDP → TFTP.

**Pułapki na egzaminie**
- SFTP — przez SSH; „FTP + SSL/TLS” — FTPS.
- FTP na Windows Server — w roli IIS, nie „Serwer plików”.
- TFTP — UDP, FTP — TCP.

**Sprawdź się**
1. Anonimowo na FTP nie można, z loginem można. Dlaczego?
<details><summary>Odpowiedź</summary>Wyłączono uwierzytelnianie anonimowe.</details>

2. Przesyłanie plików przez SSH?
<details><summary>Odpowiedź</summary>SFTP.</details>

## Poczta: SMTP, POP3, IMAP
**Prostymi słowami.** SMTP wysyła pocztę; POP3 i IMAP odbierają (IMAP zostawia listy na serwerze).

- **SMTP** (Simple Mail Transfer Protocol, 25) — **wysyłanie** i przekazywanie między serwerami.
- **POP3** (Post Office Protocol, 110) — **odbieranie**: pobiera listy (zwykle kasuje z serwera).
- **IMAP** (143) — odbieranie z synchronizacją (tak samo na telefonie i komputerze); najpierw **tylko nagłówki**, treść i załączniki — po otwarciu.

### Rozbiór: który protokół
Wysłać → SMTP; pobrać i usunąć z serwera → POP3; synchronicznie na urządzeniach, najpierw nagłówki → IMAP.

**Pułapki na egzaminie**
- SMTP tylko wysyła i przekazuje.
- „Najpierw nagłówki” — IMAP.

**Sprawdź się**
1. Protokół wysyłania poczty?
<details><summary>Odpowiedź</summary>SMTP (port 25).</details>

2. Port POP3?
<details><summary>Odpowiedź</summary>110.</details>

## Dostęp zdalny: SSH, Telnet, RDP, VNC
**Prostymi słowami.** SSH/Telnet — zdalny terminal, RDP/VNC — zdalny pulpit; SSH szyfruje, Telnet nie.

- **SSH** (Secure Shell, 22) — **szyfrowany** terminal; rodzina SSH, SCP, SFTP.
- **Telnet** (23) — terminal **bez szyfrowania**, hasło otwartym tekstem.
- **RDP** (Remote Desktop Protocol, 3389) — Pulpit zdalny Windows.
- **VNC** (RealVNC, TightVNC) — dowolny OS; potrzebny **adres IP** i port (5900).

### Rozbiór: co wybrać
Bezpiecznie skonfigurować serwer Linux → SSH; pulpit Windows → RDP; pulpit dowolnego OS → VNC.

**Pułapki na egzaminie**
- „Bezpieczny” dostęp — SSH, nie Telnet.
- RDP — 3389, nie 3306 (MySQL).

**Sprawdź się**
1. Szyfrujący protokół zdalnego terminala?
<details><summary>Odpowiedź</summary>SSH (port 22).</details>

2. Co potrzebne do połączenia VNC?
<details><summary>Odpowiedź</summary>Adres IP komputera (i port, zwykle 5900).</details>

## Protokoły usługowe
**Prostymi słowami.** Podtrzymują działanie sieci: ARP, ICMP, NTP, SNMP.

### ARP, ICMP, IGMP
- **ARP** (Address Resolution Protocol) — **IP → MAC** (48 bitów); `arp -a` — tabela ARP. **RARP** — MAC → IP.
- **ICMP** (Internet Control Message Protocol) — kontrola i błędy IP; **ping**, tracert. TTL zmniejszany przez ruter o 1; TTL = 0 → pakiet odrzucony + ICMP Time Exceeded (tak działa tracert).
- **IGMP** — hosty zgłaszają ruterowi dołączenie do/wyjście z **grupy multicast**.

### Zarządzanie i czas
- **SNMP** (Simple Network Management Protocol, UDP 161/162) — monitoring i konfiguracja; menedżer ↔ agent, baza **MIB**; **trap** — agent sam zgłasza zdarzenie; SNMPv3 — z szyfrowaniem; MRTG — wykresy ruchu.
- **NTP** (123) — **synchronizacja czasu** (logi, logowanie do domeny).

### Katalogi i uwierzytelnianie
- **LDAP** (389) — usługi katalogowe (AD, OpenLDAP): `cn`, **`sn` — nazwisko**, `givenName` — imię, `ou`, `dc` — składnik domeny, `uid`.
- **RADIUS** — scentralizowane uwierzytelnianie (WPA2-Enterprise, 802.1X): każdy własnym loginem.

### Pliki, głos i inne
- **SMB** (Server Message Block) — udostępnianie plików/drukarek; w Linuksie — **Samba** (smbd, smb.conf). NFS — Unix. **NetBEUI** — tylko sieci Microsoft.
- **SIP** (Session Initiation Protocol) — nawiązywanie sesji **VoIP**; RTP — głos; telefon PSTN → **bramka VoIP**.
- **QoS** (Quality of Service) — priorytetyzacja ruchu (VoIP wyżej).
- IRC — czat; BitTorrent — P2P; X.25 — stara sieć pakietowa ≤ 2 Mb/s; **IETF** publikuje **RFC**.

### Rozbiór: który protokół
MAC po IP → ARP; ping, tracert → ICMP; dołączyć do grupy multicast → IGMP; urządzenie samo wysyła alarm → SNMP trap; wyrównać zegary → NTP.

**Pułapki na egzaminie**
- ARP: IP → MAC; RARP: MAC → IP.
- ping — ICMP, nie TCP/UDP.
- IGMP — multicast, nie DNS/nslookup.
- LDAP `sn` — nazwisko, nie „serial number”.

**Sprawdź się**
1. Polecenie tabeli ARP?
<details><summary>Odpowiedź</summary>arp -a.</details>

2. Co robi ruter z pakietem przy TTL = 0?
<details><summary>Odpowiedź</summary>Odrzuca i wysyła nadawcy ICMP Time Exceeded.</details>

3. Baza danych SNMP?
<details><summary>Odpowiedź</summary>MIB.</details>

## VPN (Virtual Private Network)
**Prostymi słowami.** Szyfrowany tunel przez sieć publiczną.

- Chroniony **tunel (tunelowanie)** przez sieć publiczną; węzły są dla pakietów przezroczyste.
- **site-to-site** (sieć–sieć, dwa biura na stałe), **remote access / client-to-site** (pracownik z laptopa).
- **PPTP** (uwierzytelnianie po niezabezpieczonym kanale, potem szyfrowanie; enkapsulacja IP), L2TP/IPsec, SSTP, IKEv2, OpenVPN, WireGuard. **SNMP — nie jest protokołem VPN**.

### Rozbiór: jaki rodzaj VPN
Dwa biura na stałe → site-to-site; pracownik z domu → remote access (client-to-site).

**Pułapki na egzaminie**
- SNMP na liście „protokoły VPN” — nadmiarowy (zarządzanie urządzeniami).
- PPTP uwierzytelnia po niezabezpieczonym kanale — słaby.

**Sprawdź się**
1. VPN łączący dwie sieci?
<details><summary>Odpowiedź</summary>Site-to-site.</details>

2. Nie VPN: PPTP, L2TP, SNMP, OpenVPN?
<details><summary>Odpowiedź</summary>SNMP.</details>

## Routing (trasowanie)
**Prostymi słowami.** Wybór trasy pakietu; trasy statyczne albo dynamiczne.

- Statyczna (ręcznie) — prostsza i bezpieczniejsza w małej sieci; dynamiczna sama przebudowuje trasy.
- IGP — wewnątrz systemu autonomicznego (AS, sieć pod jednym zarządem); EGP — między AS.

| Protokół | Typ | Metryka | Uwaga |
|---|---|---|---|
| **RIP** (Routing Information Protocol) | IGP, **wektor odległości (distance vector)** | liczba przeskoków (hop count), maks. 15 | cała tabela do sąsiadów co 30 s, UDP 520 |
| **OSPF** (Open Shortest Path First) | IGP, **stan łącza (link-state)** | koszt (cost) | algorytm Dijkstry, obszary (area 0) |
| **EIGRP** | IGP, hybrydowy (Cisco) | przepustowość+opóźnienie | szybka zbieżność |
| **BGP** (Border Gateway Protocol) | **EGP**, wektor ścieżek | atrybuty ścieżki | łączy **dostawców/systemy autonomiczne** w Internecie |

- Kody Cisco: **C** — connected, **S** — static, **R — RIP**, **O — OSPF**, **D — EIGRP**, **B — BGP**.

### Rozbiór: który protokół po opisie
„Liczba przeskoków, maksimum 15” → RIP; „Dijkstra, area 0” → OSPF; „między dostawcami” → BGP; kod „D” → EIGRP.

**Pułapki na egzaminie**
- RIP — wektor odległości, OSPF — stan łącza.
- BGP — zewnętrzny (EGP).
- D — EIGRP, nie „default” ani „DHCP”.

**Sprawdź się**
1. Metryka RIP?
<details><summary>Odpowiedź</summary>Liczba przeskoków (hop count), maksimum 15.</details>

2. Protokół między systemami autonomicznymi?
<details><summary>Odpowiedź</summary>BGP.</details>

3. Litera O w tabeli Cisco?
<details><summary>Odpowiedź</summary>Trasa z OSPF.</details>

## Obliczenia transmisji
**Prostymi słowami.** Szybkość — w bitach, pliki — w bajtach: bajty × 8 = bity.

- 1 bajt = 8 bitów; czas = rozmiar w bitach / szybkość.

### Rozbiór krok po kroku
- 2 MB przy 4 Mb/s: 2·8 = 16 Mb → 16/4 = **4 s**.
- 8 Mb/s × 6 s = 48 Mb → 48 / 8 = **6 MB**.

**Pułapki na egzaminie**
- Bez ×8 wynik 8 razy mniejszy (0,5 s zamiast 4 s).
- 4 Mb/s ≠ 4 MB/s.

**Sprawdź się**
1. 10 MB przy 20 Mb/s — ile sekund?
<details><summary>Odpowiedź</summary>10 · 8 = 80 Mb; 80 / 20 = 4 s.</details>

2. Ile MB w 10 s przy 16 Mb/s?
<details><summary>Odpowiedź</summary>160 Mb / 8 = 20 MB.</details>

## Częste pułapki na egzaminie
**Prostymi słowami.** Pary, które mylą się najczęściej.

- FTP: **21 = polecenia**, **20 = dane**; blokować oba.
- POP3, IMAP — **odbiór**; SMTP — **wysyłka**; „najpierw nagłówki” = **IMAP**.
- TCP — połączenie i potwierdzenia; UDP — bez nich.
- Sieciowa → **pakiet**, łącza → **ramka**, transportowa → **segment**.
- ping — **ICMP**.
- CNAME = alias; A = IPv4; AAAA = IPv6; MX = poczta; NS — automatycznie.
- SSH szyfruje, Telnet nie; RDP = 3389.
- RIP = wektor odległości, OSPF = stan łącza, BGP = między dostawcami.
- SNMP — nie VPN; IGMP — multicast, nie nslookup.
- ARP: IP → MAC; RARP: MAC → IP.

**Sprawdź się**
1. Porty do zablokowania FTP?
<details><summary>Odpowiedź</summary>20 i 21.</details>

2. Protokół ping?
<details><summary>Odpowiedź</summary>ICMP.</details>

3. PDU warstwy transportowej?
<details><summary>Odpowiedź</summary>Segment.</details>
