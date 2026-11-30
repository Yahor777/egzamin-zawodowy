# Bezpieczeństwo systemów komputerowych

Ten skrypt jest o tym, co zagraża komputerowi i danym, oraz czym się przed
tym bronić. Pytania egzaminacyjne zwykle dają opis („program sam się
rozprzestrzenia przez sieć…”) i proszą nazwać zagrożenie lub środek
ochrony. Dlatego ucz się nie tylko nazw, ale i **cechy**, po której je
rozpoznasz.

## Złośliwe oprogramowanie (malware)

**Prostymi słowami.** Malware to wspólne słowo na każdy „szkodliwy”
program. Rodzaje różnią się tym, **jak się dostają** do ciebie i **co
robią**. Wirus — jak prawdziwy wirus: żyje wewnątrz „żywiciela” (pliku) i
czeka, aż go uruchomisz. Robak — sam pełza po sieci. Koń trojański — jak
drewniany koń z legendy: wygląda jak prezent, a w środku wróg.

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
| **Wabbit** | | **rezydentny**, wykonuje operację, **rozmnaża się lokalnie, nie przez sieć** (fork bomb) |
| Bot / zombie | botnet | zainfekowane urządzenia pod zdalnym sterowaniem (DDoS) |
| Dialer, scareware, hoax | | dialer, straszenie, fałszywy alarm |
| Exploit | | wykorzystuje **lukę** w oprogramowaniu |

### Jak odróżnić podobne rodzaje

- **Wirus czy robak?** Wirusowi potrzebny jest nośnik (plik) i
  uruchomienie przez człowieka. Robakowi nie trzeba niczego: sam szuka w
  sieci podatnych komputerów.
- **Robak czy wabbit?** Oba rozmnażają się same. Ale wabbit — tylko
  **wewnątrz jednego komputera** (fork bomb: proces bez końca tworzy
  kopie siebie), a robak — **przez sieć**.
- **Trojan czy backdoor?** Trojan — to „opakowanie” (udaje użyteczny
  program), backdoor — to, co często zostawia: otwarty port, ukryte
  wejście dla atakującego.
- **Spyware czy keylogger?** Keylogger — wąski rodzaj spyware: zapisuje
  właśnie naciśnięcia klawiszy. Spyware — każde zbieranie danych bez
  wiedzy użytkownika.
- **Rootkit** nie tyle szkodzi, ile **ukrywa** inne szkodliwe programy,
  działając głęboko w jądrze systemu.
- Bot/zombie — zainfekowane urządzenie sterowane zdalnie; wiele takich
  urządzeń razem (botnet) przeprowadza DDoS.
- Exploit — program lub kod, który wykorzystuje **lukę** (podatność,
  „dziurę”) w oprogramowaniu, by uzyskać dostęp.

Jeszcze dwa fakty:

- **Nie** malware: CAM (computer aided manufacturing) i inne legalne
  programy. CAM to programy do sterowania maszynami w fabryce.
- Niepohamowane zapełnianie dysku — cecha **wirusa**.

**Przykład.** „Program rozprzestrzenia się samodzielnie przez sieć, nie
potrzebuje nośnika” → „sam” + „przez sieć” → **robak**. „Rezydentny,
powiela się lokalnie, nie przez sieć” → **wabbit**.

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

**Prostymi słowami.** Atak to działanie przestępcy. Prawie wszystkie
ataki mieszczą się w kilku ideach: **zawalić** serwer żądaniami (DoS),
**podszyć się** pod kogoś (spoofing), **podsłuchać** (sniffing),
**oszukać człowieka** (phishing) albo **zgadnąć hasło** (brute force).

| Atak | Istota / ochrona |
|---|---|
| **DoS / DDoS** | przeciążenie serwera/aplikacji żądaniami; DDoS — **z wielu adresów** (botnet IoT: kamery, czujniki — atak na DNS Dyn; tysiące zapytań DNS na sekundę) |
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

Wyjaśnienia najczęstszych:

- **DoS vs DDoS.** DoS — jedno źródło zawala serwer żądaniami. DDoS
  (D = distributed, rozproszony) — tysiące źródeł naraz. Znany przykład —
  atak na dostawcę DNS Dyn botnetem z „inteligentnych” kamer i czujników.
- **Smurf.** Atakujący wysyła ICMP echo (ping) na adres broadcast,
  podstawiając adres ofiary jako nadawcy. Wszystkie węzły sieci
  odpowiadają ofierze — i ta „tonie”. Ochrona — firewall, który nie
  przepuszcza takich pakietów.
- **Spoofing** = fałszerstwo „adresu zwrotnego”: cudzy IP, MAC, odpowiedź
  ARP lub DNS.
- **Sniffing** = podsłuchiwanie: program łapie pakiety idące przez sieć.
- **Phishing vs pharming.** Phishing — oszustwem każą ci kliknąć link z
  wiadomości. Pharming — podmieniony DNS, i nawet poprawnie wpisany
  adres prowadzi na fałszywą stronę.
- **Brute force** — zgadywanie wszystkich wariantów; **słownikowy** —
  zgadywanie słów ze słownika. Pomagają blokada konta po kilku błędach i
  złożone hasła.

### Inżynieria społeczna (socjotechnika)

**Prostymi słowami.** Tu włamuje się nie do komputera, a do człowieka:
naciska się na zaufanie, pośpiech lub ciekawość.

- Wykorzystanie zaufania/nieuwagi:
  - pretexting (wymyślony pretekst: „jestem z działu IT, podaj hasło”);
  - baiting (pendrive-przynęta, „zapomniany” na korytarzu);
  - tailgating (wejście za pracownikiem przez drzwi na kartę);
  - **shoulder surfing** (podglądanie przez ramię).
- Ochrona: szkolenie użytkowników, procedury, nie podawać haseł,
  sprawdzać nadawcę i adres (HTTPS, certyfikat), **nie używać
  przestarzałych przeglądarek**.

**Przykład.** „Atakujący podszywa się pod adres IP innego komputera” →
podszywanie się → **spoofing**. „Przechwytywanie pakietów w sieci” →
**sniffing (nasłuchiwanie)**. „E-mail rzekomo z banku z prośbą o hasło”
→ **phishing**.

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

**Prostymi słowami.** Firewall — strażnik na wejściu do sieci. Ma listę
reguł: jakich „gości” (adresy IP), do jakich „drzwi” (porty) i w jakim
„języku” (protokół) przepuszczać. Wszystko, co niedozwolone — nie
przechodzi.

- **Podstawowa ochrona sieci przed atakami z zewnątrz**, blokuje
  nieuprawniony dostęp do LAN; filtruje po IP, portach, protokołach.
- Rodzaje:
  - filtr pakietów — patrzy na każdy pakiet osobno;
  - **stateful inspection** — pamięta połączenia i przepuszcza odpowiedzi
    na „swoje” zapytania;
  - proxy/aplikacyjny — rozumie zawartość (np. HTTP);
  - NGFW/**UTM** — „wszystko w jednym”.
- **Programowa** (Zapora Windows, `wf.msc`, iptables/ufw) — program na
  komputerze. **Sprzętowa** — osobne urządzenie; dodatkowe funkcje —
  szyfrowanie VPN, autoaktualizacje.
- **Pakiety Internet Security** = antywirus **+ zapora sieciowa** (+
  antyspam, kontrola rodzicielska).
- **DMZ** — strefa dla serwerów publicznych (WWW, poczta): są dostępne z
  Internetu, ale oddzielone od sieci wewnętrznej.
- **NAT** — translacja adresów (ukrywa sieć wewnętrzną za jednym
  publicznym adresem).
- **IDS/IPS** — wykrywanie/zapobieganie włamaniom: IDS tylko sygnalizuje,
  IPS też blokuje.

### Porty, które się blokuje/otwiera

Port — „numer drzwi” usługi na serwerze. Żeby zablokować usługę, w
firewallu zamyka się jej port.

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

**Przykład.** „Zablokuj FTP na zaporze” → zamknąć **20 i 21**. FTP używa
dwóch portów: 21 — polecenia (sterowanie), 20 — przesyłanie danych.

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

**Prostymi słowami.** Szyfrowanie symetryczne — jeden klucz, jak w zwykłym
zamku: kto zamknął, ten sam klucz otwiera. Asymetryczne — para kluczy,
jak skrzynka pocztowa: wrzucić list (zaszyfrować kluczem publicznym) może
każdy, a wyjąć (odszyfrować kluczem prywatnym) — tylko właściciel. Skrót
(hash) to „odcisk palca” danych: po nim nie da się odtworzyć danych, ale
łatwo zauważyć podmianę.

| Rodzaj | Algorytmy | Cecha |
|---|---|---|
| **Symetryczne** | **AES**, DES, 3DES, Blowfish, RC4 | jeden klucz do szyfrowania i deszyfrowania; szybkie |
| Asymetryczne | **RSA**, ECC, Diffie-Hellman | klucz publiczny + prywatny; podpis, wymiana kluczy |
| Skrót | MD5, SHA-1, **SHA-256** | integralność, przechowywanie haseł (nieodwracalny) |

- **Podpis cyfrowy** potwierdza autora i integralność. **Certyfikat**
  wiąże klucz publiczny z właścicielem; wydaje go urząd certyfikacji
  (PKI, CA).
- Komunikat przeglądarki o niebezpiecznym połączeniu → **problem
  weryfikacji certyfikatu** (przeterminowany, wydany nie tej stronie,
  nieznany CA).
- Protokoły z szyfrowaniem: **SSH** (szyfrowany terminal), **HTTPS**
  (TLS, 443), **SFTP**, **FTPS** („S” = szyfrowanie SSL/TLS), IMAPS,
  SMTPS.
- Bez szyfrowania: **Telnet**, HTTP, FTP — hasło idzie jawnym tekstem i
  widać je snifferem.
- **VPN** — **tunelowanie**: szyfrowane połączenie przez Internet (PPTP,
  L2TP/IPsec, SSTP, OpenVPN, IKEv2); site-to-site (oddział ↔ centrala) /
  remote access (pracownik z domu ↔ firma).
- Windows: **EFS** (szyfrowanie plików na NTFS, polecenie **`cipher`**),
  **BitLocker** (cały dysk, TPM), BitLocker To Go (pendrive'y).

**Przykład.** „Bezpieczny zdalny dostęp do konsoli serwera” → **SSH** (nie
Telnet). „Zaszyfrować pojedynczy folder na NTFS” → **EFS** (`cipher`).
„Zaszyfrować cały dysk laptopa” → **BitLocker**.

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

**Prostymi słowami.** Wi‑Fi słyszą wszyscy wokół, dlatego ochrona trzyma
się na szyfrowaniu. Pozostałe środki (ukrycie nazwy sieci, filtrowanie
MAC) to jak tabliczka „wstęp wzbroniony”: uczciwych zatrzyma, włamywacza
— nie.

| Standard | Szyfrowanie | Ocena |
|---|---|---|
| **WEP** | RC4 | **najsłabszy**, łatwo złamać |
| WPA | TKIP | przestarzały |
| **WPA2** | **AES-CCMP** | niezawodny (do 2018 najlepszy) |
| **WPA3** | SAE | **najnowszy** |

- Personal (**PSK**, wspólne hasło — w domu) vs **Enterprise** (802.1X +
  **RADIUS** — zdalne uwierzytelnianie użytkowników: każdy ma własny
  login).
- Środki dodatkowe:
  - **filtrowanie adresów MAC** (tylko wybrane urządzenia);
  - **wyłączenie rozgłaszania SSID** (sieci nie widać na liście);
  - zmiana loginu/hasła administratora rutera (**w pierwszej
    kolejności**);
  - wyłączenie WPS, aktualizacja oprogramowania, zmniejszenie mocy.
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

**Prostymi słowami.** Uwierzytelnianie — dowód „to ja”. Udowodnić można
na trzy sposoby: tym, co **wiesz**, tym, co **masz**, i tym, kim
**jesteś**. Dwa różne sposoby razem — jak klucz i kod od klatki: ukraść
oba naraz trudniej.

- Czynniki:
  - **co wiesz** (hasło, PIN);
  - **co masz** (token, karta, telefon);
  - **kim jesteś** (biometria: odcisk palca, tęczówka, rysy twarzy).
- **MFA / 2FA** — minimum dwa **różne** czynniki. Hasło + PIN — to nadal
  jeden czynnik („wiem”).
- Protokoły/usługi: **Kerberos** (AD), NTLM, **RADIUS**, TACACS+, LDAP.
- Dobre hasła: długość ≥ 12, różne klasy znaków, bez słów ze słownika,
  bez ponownego użycia; menedżer haseł.
- Polityki Windows: `net accounts`, GPO (złożoność — min. 6 znaków,
  historia, blokada). Linux: `passwd`, `usermod -L`, `chage`.
- **UAC**, zasada minimalnych uprawnień (pracować na koncie z
  ograniczeniami): nawet jeśli wirus się uruchomi, będzie miał mało
  uprawnień.

**Przykład.** Logowanie: hasło + kod z SMS na telefon. Czynniki „wiem” +
„mam” → to **2FA**. Logowanie: hasło + pytanie pomocnicze → oba „wiem” →
nie 2FA.

**Pułapki na egzaminie**

- Dwa hasła — to nie uwierzytelnianie dwuskładnikowe.
- W domenie AD uwierzytelnianie wykonuje **Kerberos**.

**Sprawdź się**

1. Do jakiego czynnika należy odcisk palca?
   <details><summary>Odpowiedź</summary>„Kim jesteś” — biometria.</details>
2. Jakim poleceniem w Linuksie zablokować konto?
   <details><summary>Odpowiedź</summary>usermod -L.</details>

## Tworzenie kopii zapasowych

**Prostymi słowami.** Kopia pełna — sfotografować wszystko. Potem można
codziennie fotografować tylko to, co zmieniło się **od wczorajszej
fotografii** (przyrostowa), albo to, co zmieniło się **od ostatniej
pełnej** (różnicowa). Różnicę widać po „bicie archiwalnym” — znaczniku
pliku „zmieniono mnie, skopiuj mnie”.

| Typ | Co kopiuje | Bit archiwalny | Odtwarzanie |
|---|---|---|---|
| **Pełna (full)** | **wszystkie wybrane dane** niezależnie od poprzednich kopii | **zeruje** | 1 kopia |
| **Przyrostowa (incremental)** | zmiany **od ostatniej dowolnej kopii** (pełnej lub przyrostowej) | **zeruje** | pełna + **wszystkie** przyrostowe po kolei |
| **Różnicowa (differential)** | zmiany **od ostatniej pełnej** | **nie zeruje** | pełna + **ostatnia** różnicowa |
| Kopiująca (copy) | wszystko, jak pełna | nie zeruje | |

Dlaczego tak: przyrostowa zeruje znacznik, więc jutro skopiuje tylko
nowe z doby. Różnicowa znacznika nie rusza, więc codziennie kopiuje
wszystko nagromadzone od kopii pełnej — kopie rosną, za to do
odtworzenia wystarczy jedna ostatnia.

Przykład (pełna w pon., zmiany po 10 GB dziennie, awaria w czw. przed
kopią):
- przyrostowe: wt. 10 GB, śr. 10 GB → odtwarzanie = pełna(pon.) + wt. +
  śr.; mniej miejsca, dłuższe odtwarzanie.
- różnicowe: wt. 10 GB, śr. 20 GB → odtwarzanie = pełna(pon.) + śr.;
  więcej miejsca, szybsze odtwarzanie.

### Schematy rotacji

Rotacja — kolejność, w jakiej nośniki są używane ponownie, by były i
świeże, i stare kopie.

- **Dziadek–Ojciec–Syn (GFS)**: Syn — codziennie, Ojciec — co tydzień,
  **Dziadek — na koniec miesiąca**. Jak pokolenia: dziadek —
  naj„starszy”, raz w miesiącu.
- **Wieża Hanoi** — rotacja nośników według schematu łamigłówki (nośnik A
  co 2 dni, B co 4, C co 8…).
- **3-2-1**: 3 kopie, 2 różne nośniki, 1 poza firmą (na wypadek pożaru).
- Oddziały w odległych miastach → **kopia w chmurze firmowej**.
- Nośniki: dyski, taśmy (LTO), NAS, chmura; **DVD-ROM nie można**
  (tylko odczyt — niczego na nim nie zapiszesz).
- **RAID — to nie kopia zapasowa**: po skasowaniu plik znika od razu na
  wszystkich dyskach macierzy. Obraz dysku (Acronis True Image, `dd`) —
  ochrona przed poważną awarią.
- Usunięcie danych bezpowrotnie — **zerowanie / nadpisywanie**;
  szybkie formatowanie — dane można odzyskać.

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

**Prostymi słowami.** Prąd może zniknąć (potrzebny UPS — akumulator) albo
„uderzyć” skokiem, np. przy burzy (potrzebna ochrona przeciwprzepięciowa).

- **UPS** — praca przy zaniku zasilania; offline / line-interactive /
  **online (VFI)** dla serwerów. Online stale zasila odbiorniki z
  falownika, więc przełączania nie ma w ogóle.
- **Listwa / ochronnik przeciwprzepięciowy** — ochrona przed
  przepięciami (burza); dla LAN — ochronnik na linię sieciową.
- Znak **CE** — wyrób zgodny z wymaganiami UE dotyczącymi
  bezpieczeństwa, zdrowia, środowiska (obowiązkowy w Polsce/UE).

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

**Prostymi słowami.** Antywirus rozpoznaje szkodliwe programy po
„portretach pamięciowych” (sygnaturach). Nowe wirusy pojawiają się
codziennie, dlatego „portrety” trzeba stale aktualizować. Aktualizacje
systemu zamykają „dziury”, przez które wirusy w ogóle się dostają.

- Instalować **od razu po instalacji systemu**, potem **regularnie
  aktualizować program i bazy sygnatur** oraz **skanować system**.
- Metody: sygnatury, heurystyka (szukanie podejrzanego zachowania),
  piaskownica; **skanowanie w czasie rzeczywistym (rezydentne)**,
  kwarantanna (izolacja podejrzanego pliku).
- Kolejność ochrony komputera podłączonego do Internetu: **antywirus +
  aktualizacja baz + firewall + aktualizacja systemu**.
- **Ochrona przed ransomware** — ochrona przed zagrożeniami,
  **szyfrującymi dane i żądającymi okupu** (foldery chronione,
  Kontrolowany dostęp do folderów).
- Windows: **Windows Defender**, **SmartScreen** (nieznane aplikacje z
  sieci), Zapora, Windows Update.
- **Aktualizacje systemu** — przede wszystkim **łatają luki
  (podatności)**, zwiększające ryzyko; ważne aktualizacje:
  bezpieczeństwo, prywatność, niezawodność.
- Dobrze: wykryto spyware → po oczyszczeniu zainstalować **antyspyware**.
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

**Prostymi słowami.** Bezpieczeństwo sieci trzyma się też na sprzęcie:
osobna sprzętowa zapora, przełączniki dzielące sieć i narzędzia
monitorowania.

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

**Prostymi słowami.** Krótkie streszczenie. Jeśli punkt jest
niezrozumiały — wróć do sekcji wyżej.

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
