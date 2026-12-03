# Bezpieczeństwo systemów komputerowych

## Złośliwe oprogramowanie (malware)
**Prostymi słowami.** Rodzaje różnią się tym, **jak się dostają** i **co robią**: wirus czeka na uruchomienie pliku, robak sam pełza po sieci, koń trojański udaje użyteczny program.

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
- **Wirus czy robak?** Wirusowi potrzebny plik i uruchomienie przez człowieka; robak sam szuka podatnych komputerów w sieci.
- **Robak czy wabbit?** Wabbit rozmnaża się tylko **wewnątrz jednego komputera**, robak — przez sieć.
- **Trojan czy backdoor?** Trojan — „opakowanie”, backdoor — to, co zostawia (otwarty port, ukryte wejście).
- **Spyware czy keylogger?** Keylogger — wąski rodzaj spyware (naciśnięcia klawiszy). **Rootkit** nie szkodzi, lecz **ukrywa** inne programy.
- Exploit — kod wykorzystujący **lukę** (podatność); **nie** malware: CAM (computer aided manufacturing — sterowanie maszynami).
- Niepohamowane zapełnianie dysku — cecha **wirusa**.

**Przykład.** „Program rozprzestrzenia się samodzielnie przez sieć” → **robak**; „Rezydentny, powiela się lokalnie, nie przez sieć” → **wabbit**.

**Pułapki na egzaminie**
- Sam przez sieć — robak; trojan maskuje się i otwiera port.
- CAM — legalne oprogramowanie produkcyjne, nie malware.
- Przeciw spyware — **antyspyware**, nie defragmentacja ani firewall.

**Sprawdź się**
1. Szyfruje dane i żąda okupu?
   <details><summary>Odpowiedź</summary>Ransomware.</details>
2. Co robi keylogger?
   <details><summary>Odpowiedź</summary>Rejestruje naciśnięte klawisze.</details>
3. Wabbit a robak?
   <details><summary>Odpowiedź</summary>Wabbit rozmnaża się lokalnie, na jednym komputerze; robak — przez sieć.</details>

## Ataki
**Prostymi słowami.** Ataki: **zawalić** żądaniami (DoS), **podszyć się** (spoofing), **podsłuchać** (sniffing), **oszukać człowieka** (phishing), **zgadnąć hasło** (brute force).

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
| Brute force / słownikowy | wszystkie warianty / słowa ze słownika → blokada konta, złożone hasła |
| SQL injection, XSS | ataki na aplikacje WWW |
| Session hijacking | kradzież sesji |
| Zero-day | nieznana podatność |

- **DoS vs DDoS.** Jedno źródło / tysiące (botnet).
- **Smurf.** Wszystkie węzły segmentu odpowiadają na ping ofierze.
- **Phishing vs pharming.** Phishing — link z wiadomości; pharming — podmieniony DNS, poprawny adres prowadzi na podróbkę.

### Inżynieria społeczna (socjotechnika)
- Włamanie do człowieka: pretexting (wymyślony pretekst: „jestem z działu IT, podaj hasło”), baiting (pendrive-przynęta), tailgating (wejście za pracownikiem przez drzwi na kartę), **shoulder surfing** (podglądanie przez ramię).
- Ochrona: szkolenia, procedury, nie podawać haseł, sprawdzać nadawcę i adres (HTTPS, certyfikat), **nie używać przestarzałych przeglądarek**.

**Przykład.** „Atakujący podszywa się pod adres IP innego komputera” → **spoofing**; „Przechwytywanie pakietów w sieci” → **sniffing (nasłuchiwanie)**; „E-mail rzekomo z banku z prośbą o hasło” → **phishing**.

**Pułapki na egzaminie**
- Podszywanie się — spoofing; sniffing — podsłuchiwanie.
- Smurf zatrzymuje **firewall**, nie antywirus.
- DDoS — „z wielu adresów”; jedno źródło — DoS.

**Sprawdź się**
1. Atak z przechwytywaniem pakietów?
   <details><summary>Odpowiedź</summary>Sniffing (nasłuchiwanie).</details>
2. Ochrona przed Smurf?
   <details><summary>Odpowiedź</summary>Zapora sieciowa (firewall).</details>
3. Shoulder surfing?
   <details><summary>Odpowiedź</summary>Podglądanie przez ramię (np. wpisywania hasła).</details>

## Zapora sieciowa (firewall)
**Prostymi słowami.** Firewall przepuszcza tylko to, na co pozwalają reguły dla IP, portów i protokołów.

- **Podstawowa ochrona sieci przed atakami z zewnątrz**.
- Rodzaje: filtr pakietów (każdy pakiet osobno); **stateful inspection** (pamięta połączenia, przepuszcza odpowiedzi na swoje zapytania); proxy/aplikacyjny (rozumie zawartość HTTP); NGFW/**UTM** („wszystko w jednym”).
- **Programowa** (Zapora Windows, `wf.msc`, iptables/ufw); **Sprzętowa** — osobne urządzenie, dodatkowo szyfrowanie VPN, autoaktualizacje.
- **Pakiety Internet Security** = antywirus **+ zapora sieciowa** (+ antyspam, kontrola rodzicielska).
- **DMZ** — strefa serwerów publicznych (WWW, poczta), oddzielona od sieci wewnętrznej; **NAT** ukrywa sieć wewnętrzną.
- **IDS/IPS** — wykrywanie/zapobieganie włamaniom: IDS sygnalizuje, IPS blokuje.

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

**Przykład.** „Zablokuj FTP na zaporze” → zamknąć **20 i 21** (21 — polecenia, 20 — dane).

**Pułapki na egzaminie**
- Internet Security różni się od antywirusa **zaporą sieciową**.
- SFTP — port 22 (SSH), nie 21.
- RDP — 3389, nie 389 (LDAP).

**Sprawdź się**
1. Porty do zablokowania FTP?
   <details><summary>Odpowiedź</summary>20 i 21.</details>
2. Strefa dla serwerów publicznych?
   <details><summary>Odpowiedź</summary>DMZ.</details>
3. Port RDP?
   <details><summary>Odpowiedź</summary>3389.</details>

## Szyfrowanie
**Prostymi słowami.** Symetryczne — jeden klucz; asymetryczne — publicznym szyfruje każdy, prywatnym odszyfrowuje tylko właściciel. Skrót — nieodwracalny „odcisk”: podmianę widać.

| Rodzaj | Algorytmy | Cecha |
|---|---|---|
| **Symetryczne** | **AES**, DES, 3DES, Blowfish, RC4 | jeden klucz; szybkie |
| Asymetryczne | **RSA**, ECC, Diffie-Hellman | klucz publiczny + prywatny; podpis, wymiana kluczy |
| Skrót | MD5, SHA-1, **SHA-256** | integralność, przechowywanie haseł (nieodwracalny) |

- **Podpis cyfrowy** — autor i integralność; **Certyfikat** wiąże klucz publiczny z właścicielem, wydaje urząd certyfikacji (PKI, CA).
- Komunikat przeglądarki o niebezpiecznym połączeniu → **problem weryfikacji certyfikatu** (przeterminowany, nie ta strona, nieznany CA).
- Z szyfrowaniem: **SSH**, **HTTPS** (TLS, 443), **SFTP**, **FTPS** („S” = szyfrowanie SSL/TLS), IMAPS, SMTPS; bez: **Telnet**, HTTP, FTP — hasło jawnym tekstem.
- **VPN** — **tunelowanie** przez Internet (PPTP, L2TP/IPsec, SSTP, OpenVPN, IKEv2); site-to-site / remote access.
- Windows: **EFS** (pliki na NTFS, polecenie **`cipher`**), **BitLocker** (cały dysk, TPM), BitLocker To Go (pendrive'y).

**Przykład.** „Bezpieczny zdalny dostęp do konsoli serwera” → **SSH**; „Zaszyfrować pojedynczy folder na NTFS” → **EFS** (`cipher`); „Zaszyfrować cały dysk” → **BitLocker**.

**Pułapki na egzaminie**
- **AES — symetryczny**, RSA — asymetryczny.
- Skrót to nie szyfrowanie — nie da się odszyfrować.
- „S” na końcu (HTTPS, FTPS, IMAPS) = szyfrowanie.

**Sprawdź się**
1. Rodzaj szyfrowania AES?
   <details><summary>Odpowiedź</summary>Symetryczne (jeden klucz).</details>
2. Polecenie EFS?
   <details><summary>Odpowiedź</summary>cipher.</details>
3. Szyfrowany zamiennik Telnetu?
   <details><summary>Odpowiedź</summary>SSH (port 22).</details>

## Sieci bezprzewodowe (Wi-Fi)
| Standard | Szyfrowanie | Ocena |
|---|---|---|
| **WEP** | RC4 | **najsłabszy**, łatwo złamać |
| WPA | TKIP | przestarzały |
| **WPA2** | **AES-CCMP** | niezawodny (do 2018 najlepszy) |
| **WPA3** | SAE | **najnowszy** |

- Personal (**PSK**, wspólne hasło) vs **Enterprise** (802.1X + **RADIUS** — własny login każdego).
- Środki dodatkowe: **filtrowanie adresów MAC**, **wyłączenie rozgłaszania SSID**, zmiana loginu/hasła administratora (**w pierwszej kolejności**), wyłączenie WPS, aktualizacja oprogramowania, zmniejszenie mocy.
- Sieć bez szyfrowania w skanerze (Acrylic Wi-Fi) — „Open”.

**Pułapki na egzaminie**
- „Najwyższy poziom zabezpieczeń” bez WPA3 w wariantach — **WPA2**.
- Filtrowanie MAC — środek dodatkowy, nie szyfrowanie.

**Sprawdź się**
1. Pierwsza czynność z nowym ruterem?
   <details><summary>Odpowiedź</summary>Zmienić login i hasło administratora.</details>
2. Najnowszy standard?
   <details><summary>Odpowiedź</summary>WPA3 (SAE).</details>

## Uwierzytelnianie
**Prostymi słowami.** „To ja” udowadnia się tym, co **wiesz**, co **masz** i kim **jesteś**; dwa różne sposoby — 2FA.

- Czynniki: **co wiesz** (hasło, PIN); **co masz** (token, karta, telefon); **kim jesteś** (biometria: odcisk palca, tęczówka, rysy twarzy).
- **MFA / 2FA** — minimum dwa **różne** czynniki; hasło + PIN — jeden czynnik („wiem”).
- **Kerberos** (AD), NTLM, **RADIUS**, TACACS+, LDAP.
- Hasła: długość ≥ 12, różne klasy znaków, bez słów ze słownika i powtórek; menedżer haseł.
- Windows: `net accounts`, GPO (złożoność — min. 6 znaków, historia, blokada); Linux: `passwd`, `usermod -L`, `chage`.
- **UAC**, minimalne uprawnienia (konto z ograniczeniami) — wirus ma mało uprawnień.

**Przykład.** Hasło + kod z SMS (wiem + mam) → **2FA**; hasło + pytanie pomocnicze (oba „wiem”) → nie 2FA.

**Pułapki na egzaminie**
- Dwa hasła — nie 2FA.
- W domenie AD uwierzytelnia **Kerberos**.

**Sprawdź się**
1. Czynnik odcisku palca?
   <details><summary>Odpowiedź</summary>„Kim jesteś” — biometria.</details>
2. Blokada konta w Linuksie?
   <details><summary>Odpowiedź</summary>usermod -L.</details>

## Tworzenie kopii zapasowych
**Prostymi słowami.** Bit archiwalny — znacznik „plik zmieniony”. Przyrostowa kopiuje zmiany **od ostatniej dowolnej kopii**, różnicowa — **od ostatniej pełnej**.

| Typ | Co kopiuje | Bit archiwalny | Odtwarzanie |
|---|---|---|---|
| **Pełna (full)** | **wszystkie wybrane dane** niezależnie od poprzednich kopii | **zeruje** | 1 kopia |
| **Przyrostowa (incremental)** | zmiany **od ostatniej dowolnej kopii** (pełnej lub przyrostowej) | **zeruje** | pełna + **wszystkie** przyrostowe po kolei |
| **Różnicowa (differential)** | zmiany **od ostatniej pełnej** | **nie zeruje** | pełna + **ostatnia** różnicowa |
| Kopiująca (copy) | wszystko, jak pełna | nie zeruje | |

Pełna w pon., po 10 GB zmian dziennie, awaria w czw. przed kopią:
- przyrostowe: wt. 10 GB, śr. 10 GB → pełna(pon.) + wt. + śr.; mniej miejsca, dłuższe odtwarzanie.
- różnicowe: wt. 10 GB, śr. 20 GB → pełna(pon.) + śr.; więcej miejsca, szybsze odtwarzanie.

### Schematy rotacji
- **Dziadek–Ojciec–Syn (GFS)**: Syn — codziennie, Ojciec — co tydzień, **Dziadek — na koniec miesiąca**.
- **Wieża Hanoi** — rotacja nośników (A co 2 dni, B co 4, C co 8…).
- **3-2-1**: 3 kopie, 2 różne nośniki, 1 poza firmą; oddziały w odległych miastach → **kopia w chmurze firmowej**.
- Nośniki: dyski, taśmy (LTO), NAS, chmura; **DVD-ROM nie można** (tylko odczyt).
- **RAID — to nie kopia zapasowa**: skasowanie od razu na wszystkich dyskach; obraz dysku (Acronis True Image, `dd`) — ochrona przed poważną awarią.
- Bezpowrotne usunięcie — **zerowanie / nadpisywanie**; szybkie formatowanie — dane do odzyskania.

**Pułapki na egzaminie**
- „Wszystkie dane niezależnie od poprzednich kopii” → **pełna**.
- Dziadek — **miesiąc**, ojciec — tydzień, syn — dzień.
- Szybkie formatowanie nie kasuje danych.

**Sprawdź się**
1. Kopia zmian od ostatniej pełnej?
   <details><summary>Odpowiedź</summary>Różnicowa (differential).</details>
2. Odtwarzanie przy przyrostowych?
   <details><summary>Odpowiedź</summary>Kopia pełna i wszystkie przyrostowe po kolei.</details>
3. Dlaczego RAID nie zastępuje kopii?
   <details><summary>Odpowiedź</summary>Skasowanie lub uszkodzenie pliku od razu powtarza się na wszystkich dyskach macierzy.</details>

## Ochrona zasilania
- **UPS** — praca bez zasilania sieciowego; offline / line-interactive / **online (VFI)** dla serwerów (stale z falownika, bez przełączania).
- **Listwa / ochronnik przeciwprzepięciowy** — przed przepięciami (burza); dla LAN — ochronnik na linię sieciową.
- **CE** — zgodność z wymaganiami UE dotyczącymi bezpieczeństwa, zdrowia, środowiska (obowiązkowy w Polsce/UE).

**Pułapki na egzaminie**
- Zwykła listwa bez ochrony nie ratuje — potrzebna przeciwprzepięciowa.
- Dla serwera — UPS **online (VFI)**.

**Sprawdź się**
1. UPS dla serwerów?
   <details><summary>Odpowiedź</summary>Online (VFI).</details>
2. Znak CE?
   <details><summary>Odpowiedź</summary>Zgodność z wymaganiami UE dotyczącymi bezpieczeństwa, zdrowia i środowiska.</details>

## Antywirus i aktualizacje
- Instalować **od razu po instalacji systemu**, potem **regularnie aktualizować program i bazy sygnatur** oraz **skanować system**.
- Metody: sygnatury, heurystyka, piaskownica; **skanowanie w czasie rzeczywistym (rezydentne)**, kwarantanna.
- Komputer w Internecie: **antywirus + aktualizacja baz + firewall + aktualizacja systemu**.
- **Ochrona przed ransomware** — przed zagrożeniami **szyfrującymi dane i żądającymi okupu** (Kontrolowany dostęp do folderów).
- Windows: **Windows Defender**, **SmartScreen** (nieznane aplikacje z sieci), Zapora, Windows Update.
- **Aktualizacje systemu** przede wszystkim **łatają luki (podatności)**.
- Po usunięciu spyware — zainstalować **antyspyware**.
- Defragmentacja **nie** chroni, tylko przyspiesza dysk.

**Pułapki na egzaminie**
- Antywirus — **od razu po systemie**, nie „po wszystkich programach”.
- Aktualizacje systemu — zamknąć **luki**, nie „nowe funkcje”.

**Sprawdź się**
1. Kiedy instalować antywirusa?
   <details><summary>Odpowiedź</summary>Od razu po instalacji systemu, potem aktualizować bazy i skanować.</details>
2. Co blokuje SmartScreen?
   <details><summary>Odpowiedź</summary>Nieznane aplikacje pobrane z sieci.</details>

## Sieciowe urządzenia bezpieczeństwa
- **Firewall sprzętowy/UTM** — ochrona przed atakami + VPN, filtrowanie treści.
- Mostek (bridge, L2) — segmentacja i filtrowanie ramek; przełącznik — dzieli domeny kolizyjne; ruter — domeny rozgłoszeniowe.
- SNMP — monitorowanie urządzeń; RMON — rozszerzony monitoring w przełączniku.

**Pułapki na egzaminie**
- Domeny rozgłoszeniowe dzieli ruter, nie przełącznik.

**Sprawdź się**
1. Urządzenie: firewall + VPN + filtrowanie treści?
   <details><summary>Odpowiedź</summary>UTM (sprzętowy firewall).</details>

## Częste pułapki na egzaminie
- **Robak** — sam przez sieć; **trojan** otwiera port; **wabbit** — lokalnie.
- **Podszywanie się** = **spoofing**; **przechwytywanie pakietów** = **nasłuchiwanie (sniffing)**; wyłudzanie danych wiadomościami = **phishing**.
- **Smurf** — **firewall**; DDoS — wiele adresów (botnet IoT).
- **AES — symetryczny**; RSA — asymetryczny; SSH szyfruje, **Telnet — bez szyfrowania**.
- **WEP** — najsłabszy; **WPA3** — najnowszy; bez niego „najwyższy poziom” — **WPA2**.
- Wszystkie dane niezależnie od poprzednich kopii → **pełna**; dziadek = **miesiąc**.
- FTP — **20 i 21**; RDP = **3389**; HTTPS = **443**.
- Internet Security różni się od antywirusa obecnością **zapory sieciowej**.
- Antywirus — **od razu po systemie**; aktualizacje systemu — **przeciw lukom**.

**Sprawdź się**
1. Spoofing po polsku?
   <details><summary>Odpowiedź</summary>Podszywanie się.</details>
2. Port HTTPS?
   <details><summary>Odpowiedź</summary>443.</details>
