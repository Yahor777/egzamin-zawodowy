# Modele sieciowe i protokoły

## Model OSI (model ISO/OSI)

**Prostymi słowami.** Model OSI dzieli przesyłanie danych na 7 warstw; każda robi swoje, więc łatwiej zlokalizować awarię.

Została opracowana przez **ISO** (International Organization for Standardization); 7 warstw. Protokół to zbiór zasad przesyłania informacji.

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

PDU to nazwa porcji danych na warstwie. Urządzenie → warstwa, do której „czyta” dane: hub — sygnały (1), switch — MAC (2), ruter — IP (3).

### Protokoły i przykłady według warstw

- **7 Aplikacji:** HTTP(S), FTP, SMTP, POP3, IMAP, DNS, DHCP, SNMP, SSH, Telnet, RDP. To jest to, z czym pracuje program użytkownika.
- **6 Prezentacji:** kodowanie, szyfrowanie, kompresja (JPEG, ASCII, częściowo TLS).
- **5 Sesji:** zarządzanie sesją (NetBIOS, RPC).
- **4 Transportowa:** **TCP, UDP**; porty, segmenty.
- **3 Sieciowa:** **IP**, ICMP, IGMP, ARP*, IPsec, RIP/OSPF; trasa między sieciami.
- **2 Łącza danych:** Ethernet 802.3, Wi‑Fi 802.11, PPP; **MAC**, podwarstwy **LLC** i **MAC**; dostarczanie wewnątrz jednej sieci.
- **1 Fizyczna:** sygnały, złącza, kodowanie linii.

\* ARP wiąże warstwy 3 i 2 (mapuje IP → MAC).

### Enkapsulacja

- **Enkapsulacja** — dodawanie nagłówków każdej warstwy do danych podczas ruchu w dół; dekapsulacja — zdejmowanie ich przy odbiorze.
- Nagłówek ramki 802.3 zawiera **adresy MAC**; kontrola błędów ramki — **CRC** (pole FCS).
- Mnemotechnika od dołu do góry: „Please Do Not Throw Sausage Pizza Away”.
- Pierwsze litery: Physical, Data link, Network, Transport, Session, Presentation, Application.

### Rozbiór: na której warstwie działa urządzenie

```
«czyta MAC, przekazuje ramki»
→ przełącznik → warstwa 2

«wybiera trasę po IP»
→ ruter → warstwa 3

«powtarza sygnał na wszystkie porty»
→ hub → warstwa 1
```

**Pułapki na egzaminie**

- Switch (zwykły) — warstwa 2, a nie 3. Warstwa 3 — tylko „switch L3”.
- Hub — warstwa 1: nie zna MAC i wysyła wszystko na wszystkie porty.
- Pakiet — warstwa 3, ramka — warstwa 2, segment — warstwa 4. „Pakietem” na egzaminie nie nazywa się ramki.
- CRC/FCS — kontrola błędów ramki (warstwa 2), a nie szyfrowanie.

**Sprawdź się**

1. Jak nazywa się PDU warstwy łącza danych?
<details><summary>Odpowiedź</summary>

Ramka.

</details>

2. Na której warstwie OSI działa ruter?
<details><summary>Odpowiedź</summary>

3 — sieciowa.

</details>

3. Czym jest enkapsulacja?
<details><summary>Odpowiedź</summary>

Dodawanie nagłówka każdej warstwy do danych przy przekazywaniu w dół warstw.

</details>

## Model TCP/IP (DoD)

**Prostymi słowami.** TCP/IP to roboczy model Internetu (DoD) z 4 warstwami: trzy górne OSI sklejono w „aplikacji”, dwie dolne — w „dostępu do sieci”.

| TCP/IP | Odpowiada OSI | Protokoły |
|---|---|---|
| Aplikacji | 5–7 | DNS, HTTP, FTP, SMTP, DHCP, SNMP, SSH |
| Transportowa | 4 | TCP, UDP |
| Internetu (sieciowa) | 3 | **IP, ICMP, IGMP**, (także **RIP**) |
| Dostępu do sieci | 1–2 | Ethernet, Wi‑Fi, ARP |

Pary z pytań: „DNS – warstwa aplikacji”, „ICMP – warstwa Internetu”, „IGMP – warstwa Internetu”, „RIP – warstwa internetu”. Zestaw przy otwieraniu strony: **HTTP, TCP, IP**.

### Rozbiór: do której warstwy TCP/IP należy protokół

```
1) To program/usługa
   (DNS, HTTP, FTP)? → aplikacji
2) To TCP lub UDP? → transportowa
3) IP, ICMP, IGMP, RIP?
   → Internetu
4) Ethernet, Wi‑Fi, ARP?
   → dostępu do sieci
```

**Pułapki na egzaminie**

- W TCP/IP nie ma osobnych warstw prezentacji i sesji — są wewnątrz warstwy aplikacji.
- ICMP — warstwa Internetu, a nie transportowa, choć ping „wygląda jak test połączenia”.
- RIP według odpowiedzi — „warstwa internetu”.

**Sprawdź się**

1. Na której warstwie TCP/IP działa IGMP?
<details><summary>Odpowiedź</summary>

Internetu (warstwa Internetu).

</details>

2. Jakie trzy protokoły są używane przy otwieraniu strony?
<details><summary>Odpowiedź</summary>

HTTP, TCP, IP.

</details>

## TCP vs UDP

**Prostymi słowami.** TCP gwarantuje dostarczenie z potwierdzeniami; UDP jest szybszy, ale bez gwarancji.

| | TCP (Transmission Control Protocol) | UDP (User Datagram Protocol) |
|---|---|---|
| Połączenie | **z nawiązaniem połączenia (połączeniowy)** | **bez połączenia (bezpołączeniowy)** |
| Niezawodność | potwierdzenia ACK, powtórki, kolejność | brak gwarancji dostarczenia |
| Mechanizmy | **sequence number, acknowledgment number**, okno, flagi SYN/ACK/FIN/RST/PSH/URG | tylko porty, długość, **suma kontrolna** |
| Szybkość | wolniejszy, większy nagłówek (20 B) | szybszy, nagłówek 8 B |
| Przykłady | HTTP, FTP, SMTP, SSH, POP3, IMAP, RDP | zapytania DNS, DHCP, TFTP, SNMP, NTP, VoIP/RTP, streaming |

### Jak TCP zapewnia niezawodność

- Trójstronne uzgadnianie (three-way handshake): **SYN → SYN-ACK → ACK**.
- Sequence number — kolejność składania danych; acknowledgment number — „odebrałem wszystko do tego numeru”. Flaga **ACK** — potwierdzenie. Segmentacja danych — warstwa transportowa.
- Nagłówek UDP: port źródłowy, port docelowy, długość, **suma kontrolna** — tylko wykrywa uszkodzenie, powtóru nie będzie.

### Rozbiór: TCP czy UDP

```
Pobrać plik bez błędów → TCP
Wideorozmowa, VoIP    → UDP
Krótkie zapytanie DNS → UDP
Terminal SSH          → TCP
```

Pytanie do siebie: „Co jest gorsze — opóźnienie czy utrata danych?” Utrata niedopuszczalna → TCP. Opóźnienie niedopuszczalne → UDP.

**Pułapki na egzaminie**

- „Suma kontrolna” jest też w UDP — to nie cecha TCP. Cechą TCP są sequence/acknowledgment number i ACK.
- UDP to nie „nieniezawodny protokół z błędami”: po prostu nie sprawdza dostarczenia.
- Uzgadnianie składa się z trzech kroków, kolejność: SYN → SYN-ACK → ACK.

**Sprawdź się**

1. Jaki protokół warstwy transportowej używa numerów sekwencyjnych?
<details><summary>Odpowiedź</summary>

TCP.

</details>

2. Jakie pola są w nagłówku UDP?
<details><summary>Odpowiedź</summary>

Port źródłowy, port docelowy, długość, suma kontrolna.

</details>

3. Jaki jest drugi krok trójstronnego uzgadniania?
<details><summary>Odpowiedź</summary>

SYN-ACK.

</details>

## Porty dobrze znane (0–1023)

**Prostymi słowami.** Port wybiera program na serwerze; standardowe usługi mają stałe porty.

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

Podpowiedź: „S” w nazwie często znaczy wersję szyfrowaną i inny port (HTTP 80 → HTTPS 443, POP3 110 → POP3S 995, IMAP 143 → IMAPS 993).

### Port w adresie i w ustawieniach

- Port w URL: `http://www.adres_serwera.pl:22` — **port inny niż standardowy** dla usługi.
- Bez portu w URL przeglądarka podstawia standardowy (80 http, 443 https); po dwukropku pisze się tylko niestandardowy. Apache `Listen 8012` → `http://localhost:8012`.
- Blokować/przepuszczać FTP — porty **20 i 21**.

### Rozbiór: jaki port otworzyć

```
«Pulpit zdalny» z zewnątrz
→ RDP → TCP 3389

Serwer poczty przyjmuje
listy od innych serwerów
→ SMTP → TCP 25

Przepuścić FTP przez firewall
→ TCP 20 i 21
```

**Pułapki na egzaminie**

- 21 — polecenia FTP, 20 — dane. Nie odwrotnie.
- 22 — SSH, 23 — Telnet. SSH szyfruje, Telnet nie.
- DHCP: 67 — serwer, 68 — klient; oba UDP.
- 110 — POP3, 143 — IMAP; 25 — SMTP. Odbiór i wysyłka to różne porty.

**Sprawdź się**

1. Jaki port ma HTTPS?
<details><summary>Odpowiedź</summary>

TCP 443.

</details>

2. Co znaczy `:22` w adresie `http://www.adres_serwera.pl:22`?
<details><summary>Odpowiedź</summary>

Używany jest port inny niż standardowy dla HTTP.

</details>

3. Jakie porty używa SNMP?
<details><summary>Odpowiedź</summary>

UDP 161 (zapytania) i 162 (trap).

</details>

## DNS (Domain Name System)

**Prostymi słowami.** DNS tłumaczy nazwy na adresy IP.

### Co robi DNS

- Tłumaczy nazwy (domenowe, mnemoniczne) na IP. Port 53. Serwer w Linuksie — **BIND** (named).

### Rekordy

- Rekordy:
  - **A** — nazwa → IPv4 (32 bity); **AAAA** — nazwa → IPv6.
  - **CNAME** — alias rekordu A.
  - **MX** — serwer pocztowy domeny.
  - **NS** — serwer nazw; tworzony **automatycznie** przy tworzeniu strefy wyszukiwania do przodu (Windows Server) razem z SOA.
  - **PTR** — IP → nazwa (strefa wyszukiwania wstecznego).
  - **SOA** — początek uprawnień strefy; SRV — usługi (AD).

### Strefy i Active Directory

- Strefa wyszukiwania do przodu: nazwa → IP; `nslookup host.domena.com` sprawdza ją.
- Strefa wsteczna odpowiada na odwrotne pytanie: „czyj to IP?” (rekordy PTR).
- Active Directory **wymaga DNS**. Klient do zalogowania się do domeny musi mieć DNS = IP kontrolera domeny.

### Polecenia Windows

- Windows: `ipconfig /displaydns` — pamięć podręczna DNS; `/flushdns` — wyczyść pamięć; `/registerdns` — odśwież dzierżawę DHCP i ponownie zarejestruj nazwy w DNS.

### Rozbiór: jaki rekord potrzebny

```
www → ten sam serwer, co firma.pl
→ CNAME

Poczta dla @firma.pl
→ MX

Nazwa → 2001:db8::10
→ AAAA

192.168.1.10 → nazwa
→ PTR (strefa wsteczna)
```

**Pułapki na egzaminie**

- A — IPv4, AAAA — IPv6. Nie odwrotnie.
- PTR żyje w strefie **wstecznej**, a nie do przodu.
- NS (i SOA) tworzy się sam — przy tworzeniu strefy; A i MX dodaje się ręcznie.
- Klientowi domeny jako DNS wskazuje się kontroler domeny, a nie publiczny DNS.

**Sprawdź się**

1. Jaki rekord wskazuje serwer pocztowy domeny?
<details><summary>Odpowiedź</summary>

MX.

</details>

2. Jaki rekord tworzy się automatycznie razem z nową strefą do przodu?
<details><summary>Odpowiedź</summary>

NS (razem z SOA).

</details>

3. Jak wyczyścić pamięć podręczną DNS w Windows?
<details><summary>Odpowiedź</summary>

`ipconfig /flushdns`.

</details>

## DHCP (Dynamic Host Configuration Protocol)

**Prostymi słowami.** DHCP automatycznie wydaje komputerom ustawienia sieciowe.

- Porty UDP 67 (serwer) / 68 (klient). Wydaje IP, maskę, bramę, DNS, czas dzierżawy.
- Proces **DORA**: **D**iscover (klient, broadcast) → **O**ffer (serwer) → **R**equest (klient) → **A**cknowledge (serwer, DHCPACK).
- Pojęcia: zakres (scope), wykluczenia, **rezerwacja po MAC (zastrzeżenie)**, dzierżawa, opcje (brama, DNS).

### Windows Server i Linux

- Windows Server: rola „Serwer DHCP”; czerwona strzałka/ikona na zakresie — **zakres nieaktywny**. Trzeba go uaktywnić, inaczej adresy nie są wydawane.
- Linux: `sudo apt-get install isc-dhcp-server`, konfiguracja `dhcpd.conf` (`range 176.16.20.50 176.16.20.250;`).
- Sprawdzenie działania DHCP: `ipconfig /release` + `ipconfig /renew`.

### Rozbiór: kolejność DORA

```
1 Discover → klient, broadcast
2 Offer    → serwer proponuje
3 Request  → klient prosi
4 Ack      → serwer potwierdza
```

**Pułapki na egzaminie**

- DHCP działa po UDP, a nie po TCP.
- Ostatni krok — Acknowledge (DHCPACK) od serwera, a nie od klienta.
- Czerwona strzałka w dół na zakresie — zakres nieaktywny, a nie „serwer wyłączony”.

**Sprawdź się**

1. Jaką wiadomość DHCP klient wysyła pierwszą?
<details><summary>Odpowiedź</summary>

Discover (broadcast).

</details>

2. Jakie porty używa DHCP?
<details><summary>Odpowiedź</summary>

UDP 67 (serwer) i 68 (klient).

</details>

## HTTP / HTTPS

**Prostymi słowami.** HTTP przesyła strony; HTTPS to ten sam HTTP w zaszyfrowanym TLS.

- HTTP (Hypertext Transfer Protocol) — przesyłanie hipertekstu, port 80; serwer WWW (Apache, IIS, nginx).
- HTTPS — HTTP przez **TLS/SSL**, port **443**, szyfrowanie (bank, prywatność).
- Kody odpowiedzi: 200 OK, 301/302 przekierowanie, 400 Bad Request, 401 Unauthorized, **403 Forbidden — brak uprawnień do zasobu**, 404 Not Found, 500 błąd serwera.
- Pierwsza cyfra kodu podpowiada sens: 2xx — sukces, 3xx — „idź gdzie indziej”, 4xx — błąd klienta (żądanie lub uprawnienia), 5xx — błąd serwera.

### Rozbiór: co znaczy kod

```
Strona się przeniosła → 301
Nie ma takiego pliku  → 404
Plik jest, ale
brak dostępu         → 403
Skrypt na serwerze
się zepsuł           → 500
```

**Pułapki na egzaminie**

- 401 — „nie zalogowałeś się” (potrzebne uwierzytelnianie), 403 — „zalogowałeś się, ale nie wolno” (brak uprawnień).
- HTTPS to nie inny protokół zamiast HTTP, lecz HTTP wewnątrz TLS.

**Sprawdź się**

1. Jaki kod znaczy „brak uprawnień do zasobu”?
<details><summary>Odpowiedź</summary>

403 Forbidden.

</details>

2. Na jakim porcie domyślnie działa HTTPS?
<details><summary>Odpowiedź</summary>

443.

</details>

## FTP, TFTP, FTPS, SFTP

**Prostymi słowami.** FTP przesyła pliki dwoma kanałami: polecenia (21) i dane (20).

- FTP (File Transfer Protocol) — przesyłanie plików klient-serwer, porty **21 (polecenia)** i **20 (dane)**; tryby **aktywny i pasywny**. Adres: `ftp://ftp.nazwa.pl/`.
- Tryby różnią się tym, kto otwiera kanał danych: aktywny — serwer, pasywny — klient.
- Wejście anonimowe nie działa, a z loginem działa → **wyłączono uwierzytelnianie anonimowe**.
- Windows Server: FTP należy do roli **Serwer sieci Web (IIS)**.
- **TFTP** — bez połączenia (UDP 69), bez uwierzytelniania. Potrzebny np. do załadowania firmware'u na switch.
- **FTPS** — FTP + SSL/TLS („S” = szyfrowanie). **SFTP** — przesyłanie plików przez SSH.

### Rozbiór: który protokół wybrać

```
Pliki szyfrowanym
kanałem SSH (port 22) → SFTP
FTP + certyfikat TLS  → FTPS
Bez logowania, po UDP → TFTP
```

**Pułapki na egzaminie**

- SFTP to nie „FTP + SSL”, lecz przesyłanie plików przez SSH. „FTP + SSL/TLS” to FTPS.
- FTP na Windows Server instaluje się w roli IIS, a nie osobną rolą „Serwer plików”.
- TFTP — UDP, FTP — TCP.

**Sprawdź się**

1. Na FTP anonimowo nie można się zalogować, z loginem można. Dlaczego?
<details><summary>Odpowiedź</summary>

Na serwerze wyłączono uwierzytelnianie anonimowe.

</details>

2. Jaki protokół przesyła pliki przez SSH?
<details><summary>Odpowiedź</summary>

SFTP.

</details>

## Poczta: SMTP, POP3, IMAP

**Prostymi słowami.** SMTP wysyła pocztę; POP3 i IMAP — jej odbiór (IMAP zostawia listy na serwerze).

- **SMTP** (Simple Mail Transfer Protocol, 25) — **wysyłanie** i przekazywanie poczty między serwerami.
- **POP3** (Post Office Protocol, 110) — **odbieranie**: pobiera listy na komputer (zwykle kasuje je z serwera).
- **IMAP** (143) — odbieranie z synchronizacją; najpierw pobiera **tylko nagłówki**, treść i załączniki — po otwarciu listu.

### Rozbiór: który protokół

```
Wysłać list           → SMTP
Pobrać i usunąć
z serwera             → POP3
Widzieć tak samo na
telefonie i komputerze → IMAP
Najpierw tylko nagłówki → IMAP
```

**Pułapki na egzaminie**

- SMTP nie przyjmuje poczty do programu pocztowego — tylko wysyła i przekazuje.
- „Najpierw nagłówki” — IMAP, a nie POP3.

**Sprawdź się**

1. Jaki protokół odpowiada za wysyłanie poczty?
<details><summary>Odpowiedź</summary>

SMTP (port 25).

</details>

2. Jaki port ma POP3?
<details><summary>Odpowiedź</summary>

110.

</details>

## Dostęp zdalny: SSH, Telnet, RDP, VNC

**Prostymi słowami.** SSH/Telnet — zdalny terminal, RDP/VNC — zdalny pulpit; SSH szyfruje, Telnet nie.

- **SSH** (Secure Shell, 22) — **szyfrowany** terminal, bezpieczna praca zdalna; rodzina ze wspólnym szyfrowaniem (SSH, SCP, SFTP).
- **Telnet** (23) — zdalny terminal, **bez szyfrowania**, tylko tekst. Hasło idzie otwartym tekstem — można je przechwycić.
- **RDP** (Remote Desktop Protocol, 3389) — Pulpit zdalny Windows.
- **VNC** (RealVNC, TightVNC) — potrzebny **adres IP** i port (5900).

### Rozbiór: co wybrać

```
Bezpiecznie skonfigurować
serwer Linux         → SSH
Pulpit Windows       → RDP
Pulpit na dowolnym OS
(RealVNC, TightVNC) → VNC
```

**Pułapki na egzaminie**

- Telnet nie szyfruje — w pytaniu o „bezpieczny” dostęp odpowiedzią jest SSH.
- RDP — 3389, a nie 3306 (to MySQL).

**Sprawdź się**

1. Jaki protokół zdalnego terminala szyfruje dane?
<details><summary>Odpowiedź</summary>

SSH (port 22).

</details>

2. Co trzeba wiedzieć, żeby połączyć się przez VNC?
<details><summary>Odpowiedź</summary>

Adres IP komputera (i port, zwykle 5900).

</details>

## Protokoły usługowe

**Prostymi słowami.** Protokoły usługowe podtrzymują sieć: ARP, ICMP, NTP, SNMP.

### ARP, ICMP, IGMP

- **ARP** (Address Resolution Protocol) — **IP → MAC** (48 bitów); `arp -a` — tabela ARP. **RARP** — MAC → IP.
- **ICMP** (Internet Control Message Protocol) — kontrola i błędy IP, używany przez **ping** i tracert. TTL to „czas życia” pakietu, ruter zmniejsza o 1; TTL = 0 → odrzucić pakiet i wysłać ICMP Time Exceeded (tak działa tracert).
- **IGMP** — hosty zgłaszają ruterowi dołączenie do/wyjście z **grupy multicast**.

### Zarządzanie i czas

- **SNMP** (Simple Network Management Protocol, UDP 161/162) — monitoring i konfiguracja urządzeń; menedżer ↔ agent, baza **MIB**; **trap** — agent sam zgłasza zdarzenie. SNMPv3 — z szyfrowaniem. MRTG — wykresy ruchu po SNMP.
- **NTP** (123) — **synchronizacja czasu**. Dokładny czas jest ważny dla logów i logowania do domeny.

### Katalogi i uwierzytelnianie

- **LDAP** (389) — dostęp do usług katalogowych (AD, OpenLDAP). Atrybuty: `cn`, **`sn` — nazwisko**, `givenName` — imię, `ou`, `dc` — składnik domeny, `uid`.
- **RADIUS** — scentralizowane uwierzytelnianie (Wi‑Fi WPA2-Enterprise, 802.1X): każdy loguje się własnym loginem, a nie wspólnym hasłem.

### Pliki, głos i inne

- **SMB** (Server Message Block) — udostępnianie plików/drukarek; w Linuksie — **Samba** (smbd, smb.conf). NFS — Unix. **NetBEUI** — tylko sieci Microsoft.
- **SIP** (Session Initiation Protocol) — sygnalizacja/nawiązywanie sesji **VoIP**; RTP — strumień głosowy. Telefon PSTN → **bramka VoIP**.
- **QoS** (Quality of Service) — priorytetyzacja ruchu (VoIP wyżej).
- Inne: IRC — czat; BitTorrent — przesyłanie plików P2P; X.25 — stara sieć pakietowa ≤ 2 Mb/s; **IETF** publikuje **RFC**.

### Rozbiór: który protokół

```
Poznać MAC po IP      → ARP
ping, tracert         → ICMP
Dołączyć do grupy
multicast             → IGMP
Urządzenie samo wysyła
alarm do menedżera    → SNMP trap
Wyrównać zegary       → NTP
```

**Pułapki na egzaminie**

- ARP: IP → MAC; RARP: MAC → IP.
- ping — ICMP, a nie TCP ani UDP.
- IGMP — dotyczy multicast, nie ma związku z DNS i nslookup.
- W LDAP `sn` — nazwisko, a nie „serial number”.

**Sprawdź się**

1. Jakie polecenie pokazuje tabelę ARP?
<details><summary>Odpowiedź</summary>

`arp -a`.

</details>

2. Co robi ruter z pakietem, którego TTL stał się 0?
<details><summary>Odpowiedź</summary>

Odrzuca go i wysyła nadawcy ICMP Time Exceeded.

</details>

3. Jak nazywa się baza danych, którą czyta SNMP?
<details><summary>Odpowiedź</summary>

MIB.

</details>

## VPN (Virtual Private Network)

**Prostymi słowami.** VPN — szyfrowany tunel przez sieć publiczną.

- Chroniony **tunel (tunelowanie)** przez sieć publiczną; węzły sieci są dla pakietów przezroczyste.
- Rodzaje: **site-to-site** (sieć–sieć), **remote access / client-to-site** (klient–sieć).
- Protokoły: **PPTP** (uwierzytelnianie po niezabezpieczonym kanale, potem szyfrowanie; enkapsulacja IP), L2TP/IPsec, SSTP, IKEv2, OpenVPN, WireGuard. **SNMP — nie jest protokołem VPN**.

### Rozbiór: jaki rodzaj VPN

```
Dwa biura połączone
na stałe → site-to-site
Pracownik z laptopa
z domu    → remote access
           (client-to-site)
```

**Pułapki na egzaminie**

- SNMP na liście „protokoły VPN” to nadmiarowa odpowiedź: to zarządzanie urządzeniami.
- PPTP najpierw uwierzytelnia po niezabezpieczonym kanale — dlatego jest uznawany za słaby.

**Sprawdź się**

1. Jaki rodzaj VPN łączy dwie sieci?
<details><summary>Odpowiedź</summary>

Site-to-site.

</details>

2. Który z protokołów nie dotyczy VPN: PPTP, L2TP, SNMP, OpenVPN?
<details><summary>Odpowiedź</summary>

SNMP.

</details>

## Routing (trasowanie)

**Prostymi słowami.** Routing wybiera trasę pakietu; trasy są statyczne albo dynamiczne.

- Statyczna (ręczne trasy) — prostsza i bezpieczniejsza w małej sieci; dynamiczna (protokoły) sama przebudowuje trasy przy awarii.
- IGP — wewnątrz systemu autonomicznego; EGP — między AS. AS — sieć pod jednym zarządem (sieć dostawcy).

| Protokół | Typ | Metryka | Uwaga |
|---|---|---|---|
| **RIP** (Routing Information Protocol) | IGP, **wektor odległości (distance vector)** | liczba przeskoków (hop count), maks. 15 | rozsyła całą tabelę sąsiadom co 30 s, UDP 520 |
| **OSPF** (Open Shortest Path First) | IGP, **stan łącza (link-state)** | koszt (cost) | algorytm Dijkstry, obszary (area 0) |
| **EIGRP** | IGP, hybrydowy (Cisco) | przepustowość+opóźnienie | szybka zbieżność |
| **BGP** (Border Gateway Protocol) | **EGP**, wektor ścieżek | atrybuty ścieżki | łączy **dostawców/systemy autonomiczne** w Internecie |

- Kody w tabeli routingu Cisco: **C** — connected, **S** — static, **R — RIP**, **O — OSPF**, **D — EIGRP**, **B — BGP**.

### Rozbiór: który protokół po opisie

```
«metryka — liczba przeskoków,
 maksimum 15»         → RIP
«algorytm Dijkstry,
 area 0»              → OSPF
«między dostawcami»  → BGP
Kod «D» w tabeli     → EIGRP
```

**Pułapki na egzaminie**

- RIP — wektor odległości, OSPF — stan łącza. Nie odwrotnie.
- BGP — zewnętrzny (EGP), a nie wewnętrzny protokół.
- Kod D — EIGRP, a nie „default” i nie „DHCP”.

**Sprawdź się**

1. Jaka metryka ma RIP?
<details><summary>Odpowiedź</summary>

Liczba przeskoków (hop count), maksimum 15.

</details>

2. Jaki protokół łączy systemy autonomiczne w Internecie?
<details><summary>Odpowiedź</summary>

BGP.

</details>

3. Co oznacza litera O w tabeli routingu Cisco?
<details><summary>Odpowiedź</summary>

Trasa uzyskana przez OSPF.

</details>

## Obliczenia transmisji

**Prostymi słowami.** Szybkość — w bitach, pliki — w bajtach: bajty × 8 = bity.

- 1 bajt = 8 bitów. Czas = rozmiar (w bitach) / szybkość.
- 2 MB przy 4 Mb/s: 2·8 = 16 Mb → 16/4 = **4 s**.
- 8 Mb/s × 6 s = 48 Mb = **6 MB**.

### Rozbiór krok po kroku

```
Dane: plik 2 MB, 4 Mb/s
1) MB → Mb: 2 · 8 = 16 Mb
2) czas = 16 / 4 = 4 s
```

```
Dane: 8 Mb/s, 6 s
1) objętość = 8 · 6 = 48 Mb
2) Mb → MB: 48 / 8 = 6 MB
```

**Pułapki na egzaminie**

- Zapomniano pomnożyć ×8 — wynik wychodzi 8 razy mniejszy (0,5 s zamiast 4 s).
- b (bit) i B (bajt) to różne jednostki: 4 Mb/s ≠ 4 MB/s.

**Sprawdź się**

1. Ile sekund przesyła się 10 MB przy 20 Mb/s?
<details><summary>Odpowiedź</summary>

10 · 8 = 80 Mb; 80 / 20 = **4 s**.

</details>

2. Ile MB przejdzie w 10 s przy 16 Mb/s?
<details><summary>Odpowiedź</summary>

160 Mb / 8 = **20 MB**.

</details>

## Częste pułapki na egzaminie

**Prostymi słowami.** Pary, które mylą się najczęściej.

- FTP: **21 = polecenia**, **20 = dane**; blokować trzeba oba.
- POP3 i IMAP — **odbiór**; SMTP — **wysyłka**. „Najpierw nagłówki” = **IMAP**.
- TCP — z połączeniem i potwierdzeniami; UDP — bez połączenia i bez kontroli dostarczenia.
- Warstwa sieciowa → **pakiet**, łącza → **ramka**, transportowa → **segment**.
- ping używa **ICMP**, a nie TCP/UDP.
- CNAME = alias; A = IPv4; AAAA = IPv6; MX = poczta; NS tworzy się automatycznie.
- SSH szyfruje, Telnet — nie; RDP = 3389.
- RIP = wektor odległości, OSPF = stan łącza, BGP = między dostawcami.
- VPN — to nie SNMP; IGMP — dla grup multicast, nie nslookup.
- ARP: IP → MAC; RARP: MAC → IP.

**Sprawdź się**

1. Jakie porty zamknąć, aby zablokować FTP?
<details><summary>Odpowiedź</summary>

20 i 21.

</details>

2. Jakiego protokołu używa ping?
<details><summary>Odpowiedź</summary>

ICMP.

</details>

3. Jak nazywa się PDU warstwy transportowej?
<details><summary>Odpowiedź</summary>

Segment.

</details>
