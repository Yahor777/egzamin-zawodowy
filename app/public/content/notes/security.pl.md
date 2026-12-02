# Bezpieczeństwo systemów komputerowych

## Złośliwe oprogramowanie (malware)

**Prostymi słowami.** Rodzaje różnią się tym, **jak się dostają** do
ciebie i **co robią**: wirus żyje wewnątrz pliku i czeka na uruchomienie,
robak sam pełza po sieci, koń trojański udaje użyteczny program.

| Typ | Polski | Istota |
|---|---|---|
| Wirus | **wirus** | dopisuje się do plików/programów, potrzebuje nośnika i uruchomienia; może zapełniać dysk |
| Robak | **robak (worm)** | **samodzielnie rozprzestrzenia się przez sieć**, bez nośnika |
| Koń trojański | **koń trojański (trojan)** | maskuje się pod użyteczny program; **otwiera port / backdoor** dla atakującego |
| Backdoor | backdoor | ukryte wejście do systemu |
| Rootkit | rootkit | ukrywa obecność złośliwego oprogramowania (w jądrze) |
| Keylogger | **keylogger** | **rejestruje naciśnięte klawisze** |
| Spyware | **spyware** | bez wiedzy użytkownika zbiera i wysyła dane (karty, hasła) → **antyspyware** (Spybot Search & Destroy) |
| Adware | adware | pokazuje reklamy |
| Ransomware | **ransomware** | **szyfruje dane i żąda okupu** |
| **Wabbit** | | **rezydentny**, **rozmnaża się lokalnie, nie przez sieć** (fork bomb) |
| Bot / zombie | botnet | zainfekowane urządzenia pod zdalnym sterowaniem (DDoS) |
| Dialer, scareware, hoax | | dialer, straszenie, fałszywy alarm |
| Exploit | | wykorzystuje **lukę** w oprogramowaniu |

### Jak odróżnić podobne rodzaje

- **Wirus czy robak?** Wirusowi potrzebny nośnik (plik) i uruchomienie
  przez człowieka; robak sam szuka w sieci podatnych komputerów.
- **Robak czy wabbit?** Oba rozmnażają się same, ale wabbit — tylko
  **wewnątrz jednego komputera** (fork bomb), robak — **przez sieć**.
- **Trojan czy backdoor?** Trojan — „opakowanie” (udaje użyteczny
  program), backdoor — to, co zostawia: otwarty port, ukryte wejście.
- **Spyware czy keylogger?** Keylogger — wąski rodzaj spyware: zapisuje
  naciśnięcia klawiszy; spyware — każde zbieranie danych.
- **Rootkit** — nie tyle szkodzi, ile **ukrywa** inne programy, działając
  w jądrze.
- Bot/zombie — urządzenie sterowane zdalnie; wiele takich (botnet)
  przeprowadza DDoS.
- Exploit — kod wykorzystujący **lukę** (podatność, „dziurę”) w
  oprogramowaniu.
- **Nie** malware: CAM (computer aided manufacturing — sterowanie
  maszynami w fabryce).
- Niepohamowane zapełnianie dysku — cecha **wirusa**.

**Przykład.** „Program rozprzestrzenia się samodzielnie przez sieć” →
**robak**. „Rezydentny, powiela się lokalnie, nie przez sieć” →
**wabbit**.

**Pułapki na egzaminie**

- „Trojan rozprzestrzenia się sam przez sieć” — nie, to robak. Trojan
  maskuje się i otwiera port.
- „CAM — rodzaj malware” — nie, to legalne oprogramowanie dla produkcji.
- Przeciw spyware — **antyspyware**, a nie „defragmentacja” i nie
  „firewall”.

**Sprawdź się**

1. Jakie złośliwe oprogramowanie szyfruje dane i żąda okupu?
   <details><summary>Odpowiedź</summary>Ransomware.</details>
2. Co robi keylogger?
   <details><summary>Odpowiedź</summary>Rejestruje naciśnięte klawisze.</details>
3. Czym wabbit różni się od robaka?
   <details><summary>Odpowiedź</summary>Wabbit rozmnaża się lokalnie, na jednym komputerze; robak — przez sieć.</details>

## Ataki

**Prostymi słowami.** Prawie wszystkie ataki: **zawalić** serwer
żądaniami (DoS), **podszyć się** pod kogoś (spoofing), **podsłuchać**
(sniffing), **oszukać człowieka** (phishing), **zgadnąć hasło**
(brute force).

| Atak | Istota / ochrona |
|---|---|
| **DoS / DDoS** | przeciążenie serwera żądaniami; DDoS — **z wielu adresów** (botnet IoT: kamery, czujniki — atak na DNS Dyn; tysiące zapytań DNS na sekundę) |
| **Smurf** | ICMP echo na broadcast ze sfałszowanym adresem ofiary → **zapora sieciowa (firewall)** |
| SYN flood, ping of death, flood ping | przepełnienie zasobów |
| **Spoofing** | **podszywanie się** pod IP, MAC, ARP, DNS |
| **Sniffing** (**nasłuchiwanie**) | **przechwytywanie pakietów** w sieci (sniffer, Wireshark) |
| Man-in-the-Middle | pośrednik między stronami |
| **Phishing** | **wyłudzanie danych osobowych** fałszywymi wiadomościami „od banku/instytucji” |
| Pharming | podmiana DNS → fałszywa strona |
| Vishing / smishing | przez telefon / SMS |
| Brute force / słownikowy | zgadywanie haseł → blokada konta, złożone hasła |
| SQL injection, XSS | ataki na aplikacje WWW |
| Session hijacking | kradzież sesji |
| Zero-day | nieznana podatność |

- **DoS vs DDoS.** DoS — jedno źródło; DDoS (distributed) — tysiące.
  Przykład: atak na dostawcę DNS Dyn botnetem z kamer i czujników IoT.
- **Smurf.** ICMP echo (ping) na adres broadcast z adresem ofiary jako
  nadawcy → wszystkie węzły odpowiadają ofierze. Ochrona — firewall.
- **Spoofing** = fałszerstwo „adresu zwrotnego”: cudzy IP, MAC,
  odpowiedź ARP lub DNS.
- **Sniffing** = podsłuchiwanie pakietów w sieci.
- **Phishing vs pharming.** Phishing — każą kliknąć link z wiadomości;
  pharming — podmieniony DNS, i poprawny adres prowadzi na podróbkę.
- **Brute force** — wszystkie warianty; **słownikowy** — słowa ze
  słownika. Pomagają blokada po kilku błędach i złożone hasła.

### Inżynieria społeczna (socjotechnika)

Tu włamuje się nie do komputera, a do człowieka.

- Wykorzystanie zaufania/nieuwagi:
  - pretexting (wymyślony pretekst: „jestem z działu IT, podaj hasło”);
  - baiting (pendrive-przynęta na korytarzu);
  - tailgating (wejście za pracownikiem przez drzwi na kartę);
  - **shoulder surfing** (podglądanie przez ramię).
- Ochrona: szkolenie użytkowników, procedury, nie podawać haseł,
  sprawdzać nadawcę i adres (HTTPS, certyfikat), **nie używać
  przestarzałych przeglądarek**.

**Przykład.** „Atakujący podszywa się pod adres IP innego komputera” →
**spoofing**. „Przechwytywanie pakietów w sieci” → **sniffing
(nasłuchiwanie)**. „E-mail rzekomo z banku z prośbą o hasło” →
**phishing**.

**Pułapki na egzaminie**

- Podszywanie się — to spoofing, a nie sniffing. Sniffing —
  podsłuchiwanie.
- Smurf zatrzymuje **firewall**, a nie antywirus.
- DDoS — cecha „z wielu adresów”; pojedyncze źródło — zwykły DoS.

**Sprawdź się**

1. Jak nazywa się atak polegający na przechwytywaniu pakietów?
   <details><summary>Odpowiedź</summary>Sniffing (nasłuchiwanie).</details>
2. Co chroni przed atakiem Smurf?
   <details><summary>Odpowiedź</summary>Zapora sieciowa (firewall).</details>
3. Co to jest shoulder surfing?
   <details><summary>Odpowiedź</summary>Podglądanie przez ramię (np. wpisywania hasła).</details>

## Zapora sieciowa (firewall)

**Prostymi słowami.** Firewall — strażnik z listą reguł: jakich „gości”
(IP), do jakich „drzwi” (porty), w jakim „języku” (protokół)
przepuszczać. Niedozwolone — nie przechodzi.

- **Podstawowa ochrona sieci przed atakami z zewnątrz**; filtruje po IP,
  portach, protokołach.
- Rodzaje:
  - filtr pakietów — każdy pakiet osobno;
  - **stateful inspection** — pamięta połączenia, przepuszcza odpowiedzi
    na „swoje” zapytania;
  - proxy/aplikacyjny — rozumie zawartość (HTTP);
  - NGFW/**UTM** — „wszystko w jednym”.
- **Programowa** (Zapora Windows, `wf.msc`, iptables/ufw) — program.
  **Sprzętowa** — osobne urządzenie; dodatkowe funkcje: szyfrowanie VPN,
  autoaktualizacje.
- **Pakiety Internet Security** = antywirus **+ zapora sieciowa** (+
  antyspam, kontrola rodzicielska).
- **DMZ** — strefa serwerów publicznych (WWW, poczta): dostępne z
  Internetu, oddzielone od sieci wewnętrznej.
- **NAT** — translacja adresów (ukrywa sieć wewnętrzną).
- **IDS/IPS** — wykrywanie/zapobieganie włamaniom: IDS sygnalizuje, IPS
  blokuje.

### Porty, które się blokuje/otwiera

| Port | Usługa |
|---|---|
| **20, 21** | **FTP** (dane, sterowanie) |
| 22 | **SSH**, SFTP |
| 23 | **Telnet** (bez szyfrowania) |
| 25 | SMTP |
| 53 | DNS (UDP/TCP) |
| 67/68 | DHCP |
| 80 / **443** | HTTP / **HTTPS** |
| 110 / 995 | POP3 / POP3S |
| 143 / 993 | IMAP / IMAPS |
| 161/162 | SNMP (162 — trap) |
| 445 | SMB |
| **3389** | **RDP** |

**Przykład.** „Zablokuj FTP na zaporze” → zamknąć **20 i 21** (21 —
polecenia, 20 — dane).

**Pułapki na egzaminie**

- Internet Security różni się od zwykłego antywirusa właśnie **zaporą
  sieciową**.
- SFTP — port 22 (to SSH), a nie 21.
- RDP — 3389, a nie 389 (389 — LDAP).

**Sprawdź się**

1. Jakie porty blokuje się, by zamknąć FTP?
   <details><summary>Odpowiedź</summary>20 i 21.</details>
2. Jak nazywa się strefa dla serwerów publicznych?
   <details><summary>Odpowiedź</summary>DMZ.</details>
3. Jaki port ma RDP?
   <details><summary>Odpowiedź</summary>3389.</details>

## Szyfrowanie

**Prostymi słowami.** Symetryczne — jeden klucz do zamknięcia i
otwarcia. Asymetryczne — para kluczy: zaszyfrować publicznym może każdy,
odszyfrować prywatnym — tylko właściciel. Skrót — „odcisk” danych:
odtworzyć nie można, podmianę widać.

| Rodzaj | Algorytmy | Cecha |
|---|---|---|
| **Symetryczne** | **AES**, DES, 3DES, Blowfish, RC4 | jeden klucz; szybkie |
| Asymetryczne | **RSA**, ECC, Diffie-Hellman | klucz publiczny + prywatny; podpis, wymiana kluczy |
| Skrót | MD5, SHA-1, **SHA-256** | integralność, przechowywanie haseł (nieodwracalny) |

- **Podpis cyfrowy** — potwierdza autora i integralność. **Certyfikat**
  wiąże klucz publiczny z właścicielem; wydaje urząd certyfikacji
  (PKI, CA).
- Komunikat przeglądarki o niebezpiecznym połączeniu → **problem
  weryfikacji certyfikatu** (przeterminowany, nie ta strona, nieznany CA).
- Protokoły z szyfrowaniem: **SSH**, **HTTPS** (TLS, 443), **SFTP**,
  **FTPS** („S” = szyfrowanie SSL/TLS), IMAPS, SMTPS.
- Bez szyfrowania: **Telnet**, HTTP, FTP — hasło idzie jawnym tekstem.
- **VPN** — **tunelowanie**: szyfrowane połączenie przez Internet (PPTP,
  L2TP/IPsec, SSTP, OpenVPN, IKEv2); site-to-site / remote access.
- Windows: **EFS** (pliki na NTFS, polecenie **`cipher`**),
  **BitLocker** (cały dysk, TPM), BitLocker To Go (pendrive'y).

**Przykład.** „Bezpieczny zdalny dostęp do konsoli serwera” → **SSH**.
„Zaszyfrować pojedynczy folder na NTFS” → **EFS** (`cipher`).
„Zaszyfrować cały dysk” → **BitLocker**.

**Pułapki na egzaminie**

- **AES — symetryczny**, RSA — asymetryczny. Nie odwrotnie.
- Skrót — to nie szyfrowanie: „odszyfrować” go nie można.
- „S” na końcu (HTTPS, FTPS, IMAPS) = jest szyfrowanie.

**Sprawdź się**

1. Do jakiego rodzaju szyfrowania należy AES?
   <details><summary>Odpowiedź</summary>Symetryczne (jeden klucz).</details>
2. Jakie polecenie zarządza EFS?
   <details><summary>Odpowiedź</summary>cipher.</details>
3. Czym zastąpić Telnet, by ruch był szyfrowany?
   <details><summary>Odpowiedź</summary>SSH (port 22).</details>

## Sieci bezprzewodowe (Wi-Fi)

| Standard | Szyfrowanie | Ocena |
|---|---|---|
| **WEP** | RC4 | **najsłabszy**, łatwo złamać |
| WPA | TKIP | przestarzały |
| **WPA2** | **AES-CCMP** | niezawodny (do 2018 najlepszy) |
| **WPA3** | SAE | **najnowszy** |

- Personal (**PSK**, wspólne hasło) vs **Enterprise** (802.1X +
  **RADIUS** — własny login każdego).
- Środki dodatkowe: **filtrowanie adresów MAC**, **wyłączenie
  rozgłaszania SSID**, zmiana loginu/hasła administratora (**w pierwszej
  kolejności**), wyłączenie WPS, aktualizacja oprogramowania,
  zmniejszenie mocy.
- Sieć bez szyfrowania widać w skanerze (Acrylic Wi-Fi) jako „Open”.

**Pułapki na egzaminie**

- „Najwyższy poziom zabezpieczeń” w starym pytaniu bez WPA3 — **WPA2**.
- Filtrowanie MAC — środek dodatkowy, a nie szyfrowanie.

**Sprawdź się**

1. Co trzeba zrobić z nowym ruterem w pierwszej kolejności?
   <details><summary>Odpowiedź</summary>Zmienić login i hasło administratora.</details>
2. Który standard jest najnowszy?
   <details><summary>Odpowiedź</summary>WPA3 (SAE).</details>

## Uwierzytelnianie

**Prostymi słowami.** Udowodnić „to ja” można tym, co **wiesz**, tym, co
**masz**, i tym, kim **jesteś**. Dwa różne sposoby razem — 2FA.

- Czynniki:
  - **co wiesz** (hasło, PIN);
  - **co masz** (token, karta, telefon);
  - **kim jesteś** (biometria: odcisk palca, tęczówka, rysy twarzy).
- **MFA / 2FA** — minimum dwa **różne** czynniki. Hasło + PIN — nadal
  jeden czynnik („wiem”).
- Protokoły/usługi: **Kerberos** (AD), NTLM, **RADIUS**, TACACS+, LDAP.
- Dobre hasła: długość ≥ 12, różne klasy znaków, bez słów ze słownika,
  bez ponownego użycia; menedżer haseł.
- Polityki Windows: `net accounts`, GPO (złożoność — min. 6 znaków,
  historia, blokada). Linux: `passwd`, `usermod -L`, `chage`.
- **UAC**, zasada minimalnych uprawnień (konto z ograniczeniami): wirus
  będzie miał mało uprawnień.

**Przykład.** Hasło + kod z SMS → „wiem” + „mam” → **2FA**. Hasło +
pytanie pomocnicze → oba „wiem” → nie 2FA.

**Pułapki na egzaminie**

- Dwa hasła — to nie uwierzytelnianie dwuskładnikowe.
- W domenie AD uwierzytelnianie wykonuje **Kerberos**.

**Sprawdź się**

1. Do jakiego czynnika należy odcisk palca?
   <details><summary>Odpowiedź</summary>„Kim jesteś” — biometria.</details>
2. Jakim poleceniem w Linuksie zablokować konto?
   <details><summary>Odpowiedź</summary>usermod -L.</details>

## Tworzenie kopii zapasowych

**Prostymi słowami.** „Bit archiwalny” — znacznik pliku „zmieniono
mnie”. Przyrostowa kopiuje zmiany **od ostatniej dowolnej kopii**,
różnicowa — **od ostatniej pełnej**.

| Typ | Co kopiuje | Bit archiwalny | Odtwarzanie |
|---|---|---|---|
| **Pełna (full)** | **wszystkie wybrane dane** niezależnie od poprzednich kopii | **zeruje** | 1 kopia |
| **Przyrostowa (incremental)** | zmiany **od ostatniej dowolnej kopii** (pełnej lub przyrostowej) | **zeruje** | pełna + **wszystkie** przyrostowe po kolei |
| **Różnicowa (differential)** | zmiany **od ostatniej pełnej** | **nie zeruje** | pełna + **ostatnia** różnicowa |
| Kopiująca (copy) | wszystko, jak pełna | nie zeruje | |

Przyrostowa zeruje znacznik → jutro tylko nowe z doby. Różnicowa nie
rusza → codziennie wszystko od kopii pełnej: kopie rosną, za to
odtworzenie jedną ostatnią.

Przykład (pełna w pon., zmiany po 10 GB dziennie, awaria w czw. przed
kopią):
- przyrostowe: wt. 10 GB, śr. 10 GB → odtwarzanie = pełna(pon.) + wt. +
  śr.; mniej miejsca, dłuższe odtwarzanie.
- różnicowe: wt. 10 GB, śr. 20 GB → odtwarzanie = pełna(pon.) + śr.;
  więcej miejsca, szybsze odtwarzanie.

### Schematy rotacji

- **Dziadek–Ojciec–Syn (GFS)**: Syn — codziennie, Ojciec — co tydzień,
  **Dziadek — na koniec miesiąca**.
- **Wieża Hanoi** — rotacja nośników według schematu łamigłówki (A co
  2 dni, B co 4, C co 8…).
- **3-2-1**: 3 kopie, 2 różne nośniki, 1 poza firmą.
- Oddziały w odległych miastach → **kopia w chmurze firmowej**.
- Nośniki: dyski, taśmy (LTO), NAS, chmura; **DVD-ROM nie można** (tylko
  odczyt).
- **RAID — to nie kopia zapasowa**: skasowany plik znika od razu na
  wszystkich dyskach. Obraz dysku (Acronis True Image, `dd`) — ochrona
  przed poważną awarią.
- Usunięcie danych bezpowrotnie — **zerowanie / nadpisywanie**; szybkie
  formatowanie — dane można odzyskać.

**Pułapki na egzaminie**

- „Wszystkie dane niezależnie od poprzednich kopii” → **pełna**, a nie
  różnicowa.
- Dziadek — **miesiąc**, ojciec — tydzień, syn — dzień.
- Szybkie formatowanie nie kasuje danych.

**Sprawdź się**

1. Która kopia zapisuje zmiany od ostatniej pełnej kopii?
   <details><summary>Odpowiedź</summary>Różnicowa (differential).</details>
2. Co jest potrzebne do odtworzenia przy kopiach przyrostowych?
   <details><summary>Odpowiedź</summary>Kopia pełna i wszystkie przyrostowe po kolei.</details>
3. Dlaczego RAID nie zastępuje kopii zapasowej?
   <details><summary>Odpowiedź</summary>Skasowanie lub uszkodzenie pliku od razu powtarza się na wszystkich dyskach macierzy.</details>

## Ochrona zasilania

- **UPS** — praca przy zaniku zasilania; offline / line-interactive /
  **online (VFI)** dla serwerów (stale z falownika → przełączania nie
  ma).
- **Listwa / ochronnik przeciwprzepięciowy** — ochrona przed
  przepięciami (burza); dla LAN — ochronnik na linię sieciową.
- Znak **CE** — zgodność z wymaganiami UE dotyczącymi bezpieczeństwa,
  zdrowia, środowiska (obowiązkowy w Polsce/UE).

**Pułapki na egzaminie**

- Zwykła listwa (przedłużacz) bez ochrony nie ratuje przed skokami —
  potrzebna właśnie przeciwprzepięciowa.
- Dla serwera — UPS **online (VFI)**.

**Sprawdź się**

1. Jaki typ UPS zaleca się dla serwerów?
   <details><summary>Odpowiedź</summary>Online (VFI).</details>
2. Co oznacza znak CE?
   <details><summary>Odpowiedź</summary>Zgodność z wymaganiami UE dotyczącymi bezpieczeństwa, zdrowia i środowiska.</details>

## Antywirus i aktualizacje

- Instalować **od razu po instalacji systemu**, potem **regularnie
  aktualizować program i bazy sygnatur** oraz **skanować system**.
- Metody: sygnatury, heurystyka (podejrzane zachowanie), piaskownica;
  **skanowanie w czasie rzeczywistym (rezydentne)**, kwarantanna.
- Kolejność ochrony komputera podłączonego do Internetu: **antywirus +
  aktualizacja baz + firewall + aktualizacja systemu**.
- **Ochrona przed ransomware** — przed zagrożeniami, **szyfrującymi
  dane i żądającymi okupu** (foldery chronione, Kontrolowany dostęp do
  folderów).
- Windows: **Windows Defender**, **SmartScreen** (nieznane aplikacje z
  sieci), Zapora, Windows Update.
- **Aktualizacje systemu** — przede wszystkim **łatają luki
  (podatności)**.
- Wykryto spyware → po oczyszczeniu zainstalować **antyspyware**.
- Fragmentacja dysku — **nie** jest mechanizmem bezpieczeństwa
  (defragmentacja tylko przyspiesza dysk).

**Pułapki na egzaminie**

- Antywirus instaluje się **od razu po systemie**, a nie „po wszystkich
  programach”.
- Główny cel aktualizacji systemu — zamknąć **luki**, a nie „nowe
  funkcje”.

**Sprawdź się**

1. Kiedy instalować antywirusa?
   <details><summary>Odpowiedź</summary>Od razu po instalacji systemu, potem aktualizować bazy i skanować.</details>
2. Co blokuje SmartScreen?
   <details><summary>Odpowiedź</summary>Nieznane aplikacje pobrane z sieci.</details>

## Sieciowe urządzenia bezpieczeństwa

- **Firewall sprzętowy/UTM** — ochrona przed atakami + VPN, filtrowanie
  treści.
- Mostek (bridge, L2) — segmentacja i filtrowanie ramek; przełącznik —
  dzieli domeny kolizyjne; ruter — domeny rozgłoszeniowe.
- SNMP — monitorowanie urządzeń; RMON — rozszerzony monitoring w
  przełączniku.

**Pułapki na egzaminie**

- Domeny rozgłoszeniowe dzieli ruter, a nie przełącznik.

**Sprawdź się**

1. Jakie urządzenie łączy firewall, VPN i filtrowanie treści?
   <details><summary>Odpowiedź</summary>UTM (sprzętowy firewall).</details>

## Częste pułapki na egzaminie

- **Robak** rozprzestrzenia się przez sieć sam; **trojan** otwiera port;
  **wabbit** rozmnaża się lokalnie, nie przez sieć.
- **Podszywanie się** = **spoofing**; **przechwytywanie pakietów** =
  **nasłuchiwanie (sniffing)**; wyłudzanie danych wiadomościami =
  **phishing**.
- **Smurf** — chroni **firewall**; DDoS — wiele adresów (botnet IoT).
- **AES — symetryczny**; RSA — asymetryczny; SSH — szyfrowany terminal,
  **Telnet — bez szyfrowania**.
- **WEP** — najsłabszy; **WPA3** — najnowszy; w starych pytaniach
  „najwyższy poziom” — **WPA2**.
- Archiwizacja wszystkich danych niezależnie od poprzednich kopii →
  **pełna**; dziadek = **miesiąc**.
- FTP blokuje się portami **20 i 21**; RDP = **3389**; HTTPS = **443**.
- Internet Security różni się od antywirusa obecnością **zapory
  sieciowej**.
- Antywirus — **od razu po systemie**, potem aktualizacje baz;
  aktualizacje systemu — **przeciw lukom**.

**Sprawdź się**

1. Jak po polsku nazywa się spoofing?
   <details><summary>Odpowiedź</summary>Podszywanie się.</details>
2. Jaki port ma HTTPS?
   <details><summary>Odpowiedź</summary>443.</details>
