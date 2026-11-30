# Modele sieciowe i protokoły

## Model OSI (model ISO/OSI)

**Prostymi słowami.** Wysłanie danych w sieci przypomina wysyłkę paczki: ktoś pisze list, ktoś wkłada go do koperty, ktoś zapisuje adres, ktoś go wiezie. Model OSI dzieli tę pracę na 7 „pięter” (warstw). Każde piętro wykonuje swoje zadanie i nie myśli o innych. Tak łatwiej znaleźć awarię: „kabel” — piętro 1, „zły adres IP” — piętro 3.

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

PDU to „jak nazywa się porcja danych” na danej warstwie. Urządzenie przypisuje się do warstwy, do której „czyta” dane: hub widzi tylko sygnały (1), switch czyta MAC (2), ruter — IP (3).

### Protokoły i przykłady według warstw

- **7 Aplikacji:** HTTP(S), FTP, SMTP, POP3, IMAP, DNS, DHCP, SNMP, SSH, Telnet, RDP. To jest to, z czym pracuje program użytkownika.
- **6 Prezentacji:** kodowanie, szyfrowanie, kompresja (JPEG, ASCII, częściowo TLS). Odpowiada za to, „w jakiej postaci” są dane.
- **5 Sesji:** zarządzanie sesją (NetBIOS, RPC). Otwiera i zamyka „rozmowę”.
- **4 Transportowa:** **TCP, UDP**. Dostarczanie między programami (porty), dzielenie na segmenty.
- **3 Sieciowa:** **IP**, ICMP, IGMP, ARP*, IPsec, RIP/OSPF. Trasa między sieciami, adresy IP.
- **2 Łącza danych:** Ethernet 802.3, Wi‑Fi 802.11, PPP; adres **MAC**; podwarstwy **LLC** i **MAC**. Dostarczanie wewnątrz jednej sieci.
- **1 Fizyczna:** sygnały, złącza, kodowanie linii. Elektryczność, światło, fale radiowe.

\* ARP wiąże warstwy 3 i 2 (mapuje IP → MAC).

### Enkapsulacja

- **Enkapsulacja** — dodawanie nagłówków każdej warstwy do danych podczas ruchu w dół; dekapsulacja — zdejmowanie ich przy odbiorze.
- Jak matrioszka: dane są wkładane do segmentu (nagłówek TCP), segment — do pakietu (nagłówek IP), pakiet — do ramki (nagłówek MAC).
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

**Prostymi słowami.** OSI to „szkolny” model z 7 warstwami. TCP/IP to ten, po którym naprawdę działa Internet; powstał na zamówienie Departamentu Obrony USA (DoD). Ma 4 warstwy: trzy górne warstwy OSI sklejono w jedną „aplikacji”, a dwie dolne — w „dostępu do sieci”.

| TCP/IP | Odpowiada OSI | Protokoły |
|---|---|---|
| Aplikacji | 5–7 | DNS, HTTP, FTP, SMTP, DHCP, SNMP, SSH |
| Transportowa | 4 | TCP, UDP |
| Internetu (sieciowa) | 3 | **IP, ICMP, IGMP**, (także **RIP**) |
| Dostępu do sieci | 1–2 | Ethernet, Wi‑Fi, ARP |

Pary z pytań: „DNS – warstwa aplikacji”, „ICMP – warstwa Internetu”, „IGMP – warstwa Internetu”, „RIP – warstwa internetu”. Zestaw przy otwieraniu strony: **HTTP, TCP, IP**.

Dlaczego właśnie HTTP, TCP, IP: przeglądarka mówi po HTTP (aplikacji), HTTP jest przesyłany przez TCP (transportowa), a segmenty TCP jadą w pakietach IP (Internetu).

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

**Prostymi słowami.** TCP to list polecony z potwierdzeniem: najpierw się umawiamy, potem każdą część się potwierdza, a utraconą wysyłamy jeszcze raz. UDP to pocztówka: wrzucasz do skrzynki i zapominasz, ale jest szybka. Dla plików i stron ważna jest dokładność — TCP. Dla głosu i wideo ważna jest szybkość, utrata kawałka nie szkodzi — UDP.

| | TCP (Transmission Control Protocol) | UDP (User Datagram Protocol) |
|---|---|---|
| Połączenie | **z nawiązaniem połączenia (połączeniowy)** | **bez połączenia (bezpołączeniowy)** |
| Niezawodność | potwierdzenia ACK, powtórki, kolejność | brak gwarancji dostarczenia |
| Mechanizmy | **sequence number, acknowledgment number**, okno, flagi SYN/ACK/FIN/RST/PSH/URG | tylko porty, długość, **suma kontrolna** |
| Szybkość | wolniejszy, większy nagłówek (20 B) | szybszy, nagłówek 8 B |
| Przykłady | HTTP, FTP, SMTP, SSH, POP3, IMAP, RDP | zapytania DNS, DHCP, TFTP, SNMP, NTP, VoIP/RTP, streaming |

### Jak TCP zapewnia niezawodność

- Trójstronne uzgadnianie (three-way handshake): **SYN → SYN-ACK → ACK**.
- To jak telefon: „Słyszysz mnie?” (SYN) — „Słyszę, a ty mnie?” (SYN-ACK) — „Słyszę” (ACK). Dopiero potem idą dane.
- Sequence number — numer „strony”, aby złożyć dane we właściwej kolejności. Acknowledgment number — „odebrałem wszystko do tej strony”.
- Flaga **ACK** — potwierdzenie odbioru danych. Segmentacja danych — warstwa transportowa.
- Nagłówek UDP: port źródłowy, port docelowy, długość, **suma kontrolna**.
- Suma kontrolna w UDP tylko wykrywa uszkodzone dane; nikt ich ponownie nie prześle.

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

**Prostymi słowami.** Adres IP to adres budynku, a port to numer pokoju. Na jednym serwerze może działać i strona, i poczta, i FTP — pakiet trafia do właściwego programu po numerze portu. Popularne usługi mają standardowe numery i o nie pytają na egzaminie.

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

Jak zapamiętywać: ucz się najpierw wytłuszczonych wierszy. Podpowiedzi: 20/21/22/23 idą pod rząd (FTP, SSH, Telnet); „S” na końcu nazwy często znaczy „wersja szyfrowana” i inny port (HTTP 80 → HTTPS 443, POP3 110 → POP3S 995, IMAP 143 → IMAPS 993).

### Port w adresie i w ustawieniach

- Port w URL: `http://www.adres_serwera.pl:22` — **port inny niż standardowy** dla usługi.
- Jeśli port nie jest podany, przeglądarka podstawia standardowy (80 dla http, 443 dla https). Numer po dwukropku pisze się tylko wtedy, gdy jest inny.
- Apache `Listen 8012` → otwórz `http://localhost:8012`.
- Aby zablokować/przepuścić FTP — porty **20 i 21**.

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

**Prostymi słowami.** DNS to książka telefoniczna Internetu. Ludziom łatwo zapamiętać nazwę `zse.rzeszow.pl`, a komputerowi potrzebny jest IP. Serwer DNS odpowiada na pytanie „jaki IP ma ta nazwa?”. Bez DNS strony otwierają się tylko po IP.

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
- Dlaczego AAAA ma cztery litery: adres IPv6 (128 bitów) jest 4 razy dłuższy niż IPv4 (32 bity).
- CNAME — „druga nazwa”: `www.firma.pl` może być aliasem dla `serwer1.firma.pl`.
- MX — Mail eXchanger: gdzie dostarczać listy dla `@firma.pl`.

### Strefy i Active Directory

- Strefa wyszukiwania do przodu: nazwa → IP; `nslookup host.domena.com` sprawdza ją.
- Strefa wsteczna odpowiada na odwrotne pytanie: „czyj to IP?” (rekordy PTR).
- Active Directory **wymaga DNS**. Klient do zalogowania się do domeny musi mieć DNS = IP kontrolera domeny.
- Dlaczego: komputer szuka kontrolera domeny przez rekordy SRV w DNS. Jeśli DNS wskazuje na ruter lub 8.8.8.8, tych rekordów tam nie ma.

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

**Prostymi słowami.** DHCP to usługa, która sama wydaje komputerom ustawienia sieciowe. Nowy komputer nie zna ani swojego adresu, ani adresu serwera, dlatego woła „do wszystkich”: „Jest tu DHCP?”. Serwer proponuje adres, klient się zgadza, serwer potwierdza.

- Porty UDP 67 (serwer) / 68 (klient). Wydaje IP, maskę, bramę, DNS, czas dzierżawy.
- Proces **DORA**: **D**iscover (klient, broadcast) → **O**ffer (serwer) → **R**equest (klient) → **A**cknowledge (serwer, DHCPACK).
- Dlaczego Discover to broadcast: klient nie ma jeszcze IP i nie zna adresu serwera.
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

**Prostymi słowami.** HTTP to język, w którym przeglądarka prosi serwer o stronę, a serwer odpowiada. HTTPS to ta sama rozmowa, ale w „zaklejonej kopercie” (TLS): osoba postronna nie przeczyta hasła ani numeru karty.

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

**Prostymi słowami.** FTP to stary protokół do przesyłania plików. Używa dwóch „kanałów”: jednym idą polecenia („daj plik”), drugim — sam plik. Stąd dwa porty. Podobne nazwy (TFTP, FTPS, SFTP) to uproszczony albo szyfrowany FTP.

- FTP (File Transfer Protocol) — przesyłanie plików klient-serwer, porty **21 (polecenia)** i **20 (dane)**; tryby **aktywny i pasywny**. Adres: `ftp://ftp.nazwa.pl/`.
- Tryby różnią się tym, kto otwiera kanał danych: w aktywnym — serwer, w pasywnym — klient (łatwiej wtedy przejść przez NAT i firewall).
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

**Prostymi słowami.** Poczta działa jak zwykła: SMTP to listonosz, który **znosi** listy (od ciebie na serwer i między serwerami). POP3 i IMAP to sposoby **odebrania** listów ze skrzynki. POP3 zabiera listy do domu, IMAP zostawia je na serwerze i pokazuje ci.

- **SMTP** (Simple Mail Transfer Protocol, 25) — **wysyłanie** i przekazywanie poczty między serwerami.
- **POP3** (Post Office Protocol, 110) — **odbieranie**: pobiera listy na komputer (zwykle kasuje je z serwera).
- **IMAP** (143) — odbieranie z synchronizacją; najpierw pobiera **tylko nagłówki**, treść i załączniki — po otwarciu listu.
- Dlatego IMAP jest wygodny na kilku urządzeniach: przeczytałeś na telefonie — na komputerze list też jest oznaczony jako przeczytany.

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

**Prostymi słowami.** Czasem trzeba zarządzać komputerem, nie siedząc przy nim. SSH i Telnet dają zdalną „konsolę”, RDP i VNC — zdalny „pulpit” z myszką i oknami. Główna różnica SSH od Telnetu: SSH szyfruje wszystko, łącznie z hasłem.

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

**Prostymi słowami.** To „niewidzialni pomocnicy” sieci. Użytkownik ich nie uruchamia, ale bez nich nic nie działa: ARP znajduje MAC sąsiada, ICMP zgłasza błędy, NTP wyrównuje zegary, SNMP czuwa nad urządzeniami.

### ARP, ICMP, IGMP

- **ARP** (Address Resolution Protocol) — **IP → MAC** (48 bitów); `arp -a` — tabela ARP. **RARP** — MAC → IP.
- Po co ARP: IP wie „gdzie w sieci”, ale ramka na kablu dociera po MAC. ARP pyta całą sieć: „kto ma IP 192.168.1.1? Podaj MAC”.
- **ICMP** (Internet Control Message Protocol) — kontrola i komunikaty o błędach IP, używany przez **ping** i tracert. TTL = 0 → ruter odrzuca pakiet i wysyła ICMP Time Exceeded.
- TTL to „czas życia” pakietu: każdy ruter zmniejsza go o 1. Chroni przed nieskończonymi pętlami. tracert wykorzystuje to, aby poznać każdy ruter po drodze.
- **IGMP** — hosty zgłaszają ruterowi dołączenie do/wyjście z **grupy multicast**.

### Zarządzanie i czas

- **SNMP** (Simple Network Management Protocol, UDP 161/162) — monitoring i konfiguracja urządzeń sieciowych; menedżer ↔ agent, baza **MIB**; **trap** — agent sam zgłasza menedżerowi zdarzenie. SNMPv3 — z szyfrowaniem. MRTG — wykresy ruchu po SNMP.
- Zwykle menedżer sam odpytuje agenta. Trap — odwrotnie: agent sam „dzwoni” do menedżera, gdy coś się stało.
- **NTP** (123) — **synchronizacja czasu**. Dokładny czas jest ważny dla logów i logowania do domeny.

### Katalogi i uwierzytelnianie

- **LDAP** (389) — dostęp do usług katalogowych (AD, OpenLDAP). Atrybuty: `cn` — nazwa pospolita, **`sn` — nazwisko**, `givenName` — imię, `ou` — jednostka organizacyjna, `dc` — składnik domeny, `uid`.
- `sn` — od „surname” (nazwisko). `givenName` — „dane imię”.
- **RADIUS** — scentralizowane uwierzytelnianie (Wi‑Fi WPA2-Enterprise, 802.1X). Każdy użytkownik loguje się do Wi‑Fi własnym loginem, a nie wspólnym hasłem.

### Pliki, głos i inne

- **SMB** (Server Message Block, IBM/Microsoft) — udostępnianie plików/drukarek; w Linuksie — **Samba** (smbd, smb.conf). NFS — Unix. **NetBEUI** — tylko w sieciach Microsoft.
- **SIP** (Session Initiation Protocol) — sygnalizacja/nawiązywanie sesji **VoIP**; RTP — strumień głosowy. Telefon PSTN → **bramka VoIP**.
- SIP — „wybierz numer i odłóż słuchawkę”, RTP — sam głos.
- **QoS** (Quality of Service) — priorytetyzacja ruchu (VoIP wyżej).
- Inne: IRC — czat tekstowy; BitTorrent — rozproszone przesyłanie plików P2P; X.25 — stara sieć pakietowa ≤ 2 Mb/s; **IETF** publikuje dokumenty **RFC**.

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

**Prostymi słowami.** VPN to „chroniony tunel” przez wspólny Internet. Pracownik w domu łączy się z siecią firmy tak, jakby siedział w biurze. Pakiety po drodze przechodzą przez cudze rutery, ale nie da się ich przeczytać — są zaszyfrowane wewnątrz tunelu.

- Chroniony **tunel (tunelowanie)** przez sieć publiczną; węzły sieci są dla pakietów przezroczyste.
- „Przezroczyste” znaczy: rutery po drodze widzą tylko zewnętrzny pakiet tunelu i nie wiedzą, co jest w środku.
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

**Prostymi słowami.** Routing to praca nawigatora: ruter patrzy na adres docelowy i wybiera, na który interfejs wysłać pakiet. Trasy można wpisać ręcznie (statyczne) albo dać ruterom samodzielną wymianę „map” (protokoły dynamiczne).

- Routing to wybór optymalnej trasy. Statyczna (ręczne trasy) vs dynamiczna (protokoły).
- Statyczna — prostsza i bezpieczniejsza w małej sieci. Dynamiczna sama przebudowuje trasy przy awarii łącza.
- IGP — wewnątrz systemu autonomicznego; EGP — między AS.
- System autonomiczny (AS) — sieć pod jednym zarządem, np. sieć jednego dostawcy.

| Protokół | Typ | Metryka | Uwaga |
|---|---|---|---|
| **RIP** (Routing Information Protocol) | IGP, **wektor odległości (distance vector)** | liczba przeskoków (hop count), maks. 15 | rozsyła całą tabelę sąsiadom co 30 s, UDP 520 |
| **OSPF** (Open Shortest Path First) | IGP, **stan łącza (link-state)** | koszt (cost) | algorytm Dijkstry, obszary (area 0) |
| **EIGRP** | IGP, hybrydowy (Cisco) | przepustowość+opóźnienie | szybka zbieżność |
| **BGP** (Border Gateway Protocol) | **EGP**, wektor ścieżek | atrybuty ścieżki | łączy **dostawców/systemy autonomiczne** w Internecie |

Różnica po ludzku. Wektor odległości (RIP): „sąsiedzi opowiadają, jak daleko do celu” — jak pytanie przechodniów o drogę. Stan łącza (OSPF): każdy ruter zna całą mapę sieci i sam liczy najkrótszą trasę.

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

**Prostymi słowami.** Szybkość sieci mierzy się w **bitach** na sekundę, a pliki — w **bajtach**. Dlatego prawie każde zadanie zaczyna się od przeliczenia: bajty × 8 = bity. Dalej zwykły wzór „droga = szybkość × czas”.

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

**Prostymi słowami.** Tu są pary, które najczęściej się mylą. Prawie zawsze pomaga pytanie „po co ten protokół jest potrzebny?”: wysłać czy odebrać, szyfruje czy nie, wewnątrz sieci czy między sieciami.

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
