# Język angielski w IT

Na INF.02 nie ma osobnego egzaminu z angielskiego, ale angielskie słowa
pojawiają się w pytaniach stale: w skrótach, komunikatach programów i
nazwach funkcji. Dobra wiadomość: prawie wszystkie terminy są
„przejrzyste” — jeśli znasz znaczenie części słowa, sens zgadnie się sam.

## Jak to wygląda na egzaminie

**Prostymi słowami.** Skrót to skompresowany opis tego, co robi
technologia. Jeśli pamiętasz pełną formę, odpowiedź często jest
„zapisana” wprost w niej: Dynamic Host Configuration Protocol —
„protokół dynamicznej konfiguracji hostów” — czyli DHCP przydziela
ustawienia automatycznie.

- W banku pytań INF.02 angielskie słowa pojawiają się jako **rozwinięcia
  skrótów** (np. „ARP (Address Resolution Protocol)”), dopiski „(ang. …)”,
  komunikaty programów i BIOS-u („PAPER JAM”, „403 Forbidden”, „Display
  switch is set incorrectly”) oraz nazwy funkcji urządzeń.
- Strategia: znać **pełną formę skrótu** — z niej często można wywnioskować
  odpowiedź (Dynamic Host **Configuration** → autokonfiguracja; Trivial
  File **Transfer** → przesyłanie plików).

**Przykład.** Pytanie: „Który protokół służy do przesyłania plików?”
Opcje: SMTP, TFTP, SNMP, ICMP. Rozwijamy: Simple Mail **Transfer** —
poczta; Trivial **File Transfer** — pliki; Simple **Network
Management** — zarządzanie; Internet **Control Message** — komunikaty
kontrolne. Odpowiedź — **TFTP**.

**Pułapki na egzaminie**

- Słowo „Transfer” występuje w SMTP, FTP i HTTP. Patrz, **co** dokładnie
  jest przesyłane: Mail, File, Hypertext.
- „Simple” w nazwie nie oznacza „niebezpieczny” ani „przestarzały”.

**Sprawdź się**

1. Jak rozwija się DHCP i co z tego wynika?
   <details><summary>Odpowiedź</summary>Dynamic Host Configuration Protocol — automatyczna konfiguracja hostów (przydzielanie adresów IP).</details>
2. Co przesyła protokół ze słowem „Mail” w nazwie?
   <details><summary>Odpowiedź</summary>Pocztę: SMTP — Simple Mail Transfer Protocol.</details>

## Rozwinięcia skrótów

**Prostymi słowami.** Poniżej skróty pogrupowane tematycznie. Czytaj
angielskie rozwinięcie słowo po słowie — ono tłumaczy sens. Przydatne
„klocki”: Protocol — protokół, Transfer — przesyłanie, Network — sieć,
Access — dostęp, Service — usługa, Control — sterowanie/zarządzanie,
Secure — zabezpieczony.

### Protokoły

| Skrót | English | Polski | Znaczenie |
|---|---|---|---|
| ARP / RARP | (Reverse) Address Resolution Protocol | protokół odwzorowania adresów | adres IP → adres MAC |
| DHCP | Dynamic Host Configuration Protocol | dynamiczna konfiguracja hostów | automatyczny przydział adresów IP |
| DNS | Domain Name System | system nazw domenowych | nazwa → adres IP |
| FTP / TFTP / FTPS | (Trivial) File Transfer Protocol (Secure) | protokół przesyłania plików | przesyłanie plików |
| HTTP(S) | Hypertext Transfer Protocol (Secure) | protokół przesyłania hipertekstu | strony WWW |
| ICMP | Internet Control Message Protocol | protokół komunikatów kontrolnych | komunikaty kontrolne, ping |
| IGMP | Internet Group Management Protocol | zarządzanie grupami multicast | grupy multicast |
| SMTP | Simple Mail Transfer Protocol | protokół przesyłania poczty | wysyłanie poczty |
| POP3 / IMAP | Post Office Protocol / Internet Message Access Protocol | odbieranie poczty | pobieranie poczty |
| SNMP | Simple Network Management Protocol | zarządzanie siecią | monitorowanie urządzeń |
| SSH | Secure Shell | bezpieczna powłoka | szyfrowany terminal |
| RDP | Remote Desktop Protocol | pulpit zdalny | zdalny pulpit |
| SIP / VoIP | Session Initiation Protocol / Voice over IP | telefonia internetowa | rozmowy przez Internet |
| TCP / UDP | Transmission Control / User Datagram Protocol | protokół sterowania transmisją / datagramów użytkownika | — |

Wyjaśnienia:

- **ARP** — po znanym adresie IP poznaje MAC („Address Resolution” —
  „wyjaśnianie adresu”). RARP (Reverse) — odwrotnie.
- **TFTP** — „Trivial” = uproszczony: bez haseł, używany do ładowania
  firmware. FTPS — FTP z szyfrowaniem (Secure).
- **ICMP** — komunikaty kontrolne sieci; używa go `ping`.
- **POP3** pobiera pocztę z serwera, **IMAP** pracuje na niej bezpośrednio
  na serwerze.
- **TCP** — z potwierdzeniem dostarczenia, **UDP** — bez („datagram”).

### Sieci i przełączanie

| Skrót | English | Polski | Znaczenie |
|---|---|---|---|
| NAT | Network Address Translation | translacja adresów sieciowych | adresy prywatne → publiczne |
| VPN | Virtual Private Network | wirtualna sieć prywatna | szyfrowany tunel |
| VLAN | Virtual Local Area Network | wirtualna sieć lokalna | logiczny podział sieci |
| STP / RSTP | (Rapid) Spanning Tree Protocol | protokół drzewa rozpinającego | ochrona przed pętlami |
| QoS | Quality of Service | jakość usług | priorytetyzacja ruchu |
| CSMA/CD, CSMA/CA | Carrier Sense Multiple Access with Collision Detection / Avoidance | wielodostęp z wykrywaniem / unikaniem kolizji | Ethernet / Wi‑Fi |
| CRC | Cyclic Redundancy Check | cykliczna kontrola nadmiarowa | suma kontrolna ramki |
| MAC | Media Access Control | adres fizyczny (sprzętowy) | adres karty sieciowej |
| LLC | Logical Link Control | sterowanie łączem logicznym | podwarstwa łącza danych |
| TTL | Time To Live | czas życia pakietu | licznik przeskoków |
| SSID | Service Set Identifier | identyfikator sieci bezprzewodowej | nazwa sieci Wi‑Fi |
| IBSS | Independent Basic Service Set | sieć ad-hoc | sieć bez punktu dostępu |
| RMON | Remote Network Monitoring | zdalne monitorowanie sieci | monitoring zdalny |

Wyjaśnienia:

- **CSMA/CD**: Carrier Sense — „słucham nośnej”, Multiple Access —
  wspólny dostęp, Collision Detection — wykrywanie kolizji (Ethernet).
  CA — Avoidance, unikanie (Wi‑Fi).
- **TTL** — „czas życia”: każdy ruter zmniejsza go o 1.
- **SSID** — nazwa sieci Wi‑Fi widoczna na liście sieci.
- **MAC** w sieciach — fizyczny adres karty; w rozwinięciu to też
  podwarstwa „Media Access Control” warstwy łącza danych (razem z LLC).

### Kable i normy

| Skrót | English | Polski | Znaczenie |
|---|---|---|---|
| MDF / FD / BD / CD | Main Distribution Frame / Floor / Building / Campus Distributor | punkt dystrybucyjny główny / kondygnacyjny / budynkowy / kampusowy | punkty dystrybucyjne |
| NEXT | Near End Crosstalk | przenik zbliżny | przesłuch na bliższym końcu |
| PoE | Power over Ethernet | zasilanie przez Ethernet | zasilanie skrętką |
| ISO / IEEE / IETF / ANSI | International Organization for Standardization / Institute of Electrical and Electronics Engineers / Internet Engineering Task Force / American National Standards Institute | organizacje normalizacyjne | twórcy norm |
| RFC | Request For Comments | dokumenty standardów Internetu | dokumenty IETF |

Wyjaśnienia:

- **F**loor = kondygnacja, **B**uilding = budynek, **C**ampus = kampus,
  **M**ain = główny.
- **NEXT**: Near End = bliższy koniec, Crosstalk = przesłuch.
- **RFC** („prośba o komentarze”) — tak historycznie nazywają się
  dokumenty standardów Internetu; publikuje je IETF.

### Bezpieczeństwo, licencje, Windows

| Skrót | English | Polski | Znaczenie |
|---|---|---|---|
| OEM / CAL | Original Equipment Manufacturer / Client Access License | licencja OEM / dostępowa | — |
| DDoS | Distributed Denial of Service | rozproszona odmowa usługi | atak z wielu adresów |
| AES / DES | Advanced / Data Encryption Standard | szyfrowanie symetryczne | jeden klucz |
| UNC | Universal Naming Convention (`\\serwer\udział`) | ścieżka sieciowa | zapis ścieżki |
| IIS | Internet Information Services | serwer WWW Microsoft | usługi WWW |
| AD DS | Active Directory Domain Services | usługi domenowe AD | katalog domeny |
| WDS | Windows Deployment Services | usługi wdrażania systemu | instalacja przez sieć |
| SMB / NFS | Server Message Block / Network File System | udostępnianie plików | współdzielenie plików |

Wyjaśnienia:

- **DDoS**: Distributed = rozproszony (z wielu adresów), Denial of
  Service = odmowa usługi.
- **UNC** — ścieżka postaci `\\serwer\udział` w Eksploratorze lub `net use`.
- **WDS** — instalacja Windows przez sieć na wielu komputerach.

### Sprzęt

| Skrót | English | Polski | Znaczenie |
|---|---|---|---|
| MTBF | Mean Time Between Failures | średni czas między awariami | miara niezawodności |
| UPS | Uninterruptible Power Supply | zasilacz awaryjny | zasilanie podtrzymane |
| FPU / ALU | Floating Point Unit / Arithmetic Logic Unit | jednostka zmiennoprzecinkowa / arytmetyczno-logiczna | części procesora |
| SLI | Scalable Link Interface | łączenie dwóch kart graficznych | dwie karty graficzne |
| BSOD | Blue Screen of Death | niebieski ekran | błąd krytyczny Windows |

Wyjaśnienia:

- **MTBF** — im większy, tym urządzenie bardziej niezawodne (dłużej działa
  między awariami).
- **UPS**: Uninterruptible = „nieprzerywane” zasilanie.

**Pułapki na egzaminie**

- MAC w pytaniach o adresy — adres fizyczny; nie mylić z macOS.
- RFC publikuje **IETF**, a nie IEEE (IEEE — normy 802.x).
- AES i DES — symetryczne (jeden klucz).

**Sprawdź się**

1. Jak rozwija się NAT?
   <details><summary>Odpowiedź</summary>Network Address Translation — translacja adresów sieciowych.</details>
2. Co oznacza litera D w DDoS?
   <details><summary>Odpowiedź</summary>Distributed — rozproszony atak z wielu adresów.</details>
3. Który protokół po adresie IP znajduje adres MAC?
   <details><summary>Odpowiedź</summary>ARP (Address Resolution Protocol).</details>

## Słowa i zwroty

**Prostymi słowami.** To słowa występujące w pytaniach, w menu urządzeń i
w komunikatach o błędach. Pod każdą grupą — przykład zdania, w którym
słowo naprawdę się pojawia.

### Sieć

| English | Polski | Znaczenie |
|---|---|---|
| access point | punkt dostępu | urządzenie Wi‑Fi |
| acknowledgment (ACK) | potwierdzenie | potwierdzenie odbioru |
| bandwidth / throughput | pasmo / przepustowość | teoretyczna / rzeczywista |
| bridge | most | łączy segmenty sieci |
| broadcast storm | burza rozgłoszeniowa | zalew ramek rozgłoszeniowych |
| collision domain | domena kolizyjna | obszar kolizji |
| default gateway | brama domyślna | adres rutera |
| hub | koncentrator | powiela sygnał na wszystkie porty |
| router | ruter | łączy sieci |
| switch | przełącznik | kieruje ramki do portu |
| store and forward | zapamiętaj i prześlij | tryb przełącznika |
| subnet mask | maska podsieci | dzieli adres na sieć i hosta |
| token | żeton | Token Ring |
| trunk | łącze trunkowe | port z wieloma VLAN |
| wireless | bezprzewodowy | bez kabla |
| loopback | pętla zwrotna | 127.0.0.1 |
| sniffer | analizator pakietów | podsłuchuje ruch |
| trap (SNMP) | pułapka, powiadomienie | komunikat agenta do zarządcy |

Przykłady użycia:

- „Configure the **default gateway** on the client.” — skonfiguruj bramę
  domyślną (adres rutera) na kliencie.
- „**Bandwidth**” — teoretyczne pasmo łącza, „**throughput**” — rzeczywista
  przepustowość, jaka wyszła.
- „**Loopback**” — adres 127.0.0.1, „pętla” z powrotem do własnego
  komputera.
- „SNMP **trap**” — komunikat, który agent sam wysyła do zarządcy.

### Kable i montaż

| English | Polski | Znaczenie |
|---|---|---|
| crimping tool | zaciskarka | zaciska wtyk RJ45 |
| punch-down tool | narzędzie uderzeniowe | wbija żyły w panel |
| crosstalk | przesłuch, przenik | zakłócenie między żyłami |
| patch panel | panel krosowy | punkt zakończenia kabli |
| twisted pair | skrętka | kabel z parami skręconymi |
| cable tester | tester okablowania | sprawdza połączenia |
| fiber optic | światłowód | kabel światłowodowy |
| crossover cable | kabel skrosowany | kabel skrosowany |
| straight-through cable | kabel prosty | kabel nieskrosowany |
| outlet / socket | gniazdo | gniazdo |

Przykłady użycia:

- „Use a **crimping tool** to attach the RJ45 plug.” — zacisnąć wtyk.
- „Use a **punch-down tool** to terminate wires in the **patch panel**.” —
  wbić żyły w panel krosowy narzędziem uderzeniowym.

### Bezpieczeństwo

| English | Polski | Znaczenie |
|---|---|---|
| firewall | zapora sieciowa | filtruje ruch |
| keylogger | rejestrator klawiszy | podsłuchuje klawiaturę |
| malicious software (malware) | złośliwe oprogramowanie | szkodliwe programy |
| phishing | wyłudzanie danych | fałszywe strony |
| authentication | uwierzytelnianie | sprawdzenie tożsamości |
| encryption | szyfrowanie | utajnianie danych |
| permission | uprawnienie | prawo dostępu |
| Forbidden (403) | zabroniony, brak uprawnień | odmowa dostępu |

Przykłady użycia:

- „**Access denied**: you do not have **permission**.” — brak prawa
  dostępu.
- „**403 Forbidden**” w przeglądarce — serwer zrozumiał żądanie, ale
  dostęp zabroniony.

### System i usługi

| English | Polski | Znaczenie |
|---|---|---|
| device driver | sterownik urządzenia | obsługuje sprzęt |
| plug-in | wtyczka, dodatek | rozszerzenie przeglądarki |
| update / upgrade | aktualizacja / uaktualnienie | poprawka / nowa wersja |
| troubleshooting | rozwiązywanie problemów | diagnostyka usterek |
| backup | kopia zapasowa | zapas danych |
| restore point | punkt przywracania | punkt odzyskiwania |
| safe mode | tryb awaryjny | uruchomienie diagnostyczne |
| settings | ustawienia | konfiguracja |
| shortcut | skrót | odnośnik do pliku |
| share | udział, udostępniać | zasób sieciowy |
| user account | konto użytkownika | profil użytkownika |
| disk partition | partycja dysku | część dysku |
| file system | system plików | organizacja plików |
| lease | dzierżawa (DHCP) | czasowy przydział adresu |
| lease time | czas dzierżawy | czas ważności adresu |
| reservation | zastrzeżenie (rezerwacja) | stały adres dla MAC |
| forward lookup zone | strefa wyszukiwania do przodu | nazwa → adres IP |
| domain controller | kontroler domeny | serwer domeny |
| group policy | zasady grupy | polityka GPO |

Przykłady użycia:

- „**Update**” — aktualizacja tej samej wersji (poprawki), „**upgrade**” —
  przejście na nową wersję lub mocniejszy sprzęt.
- „DHCP **lease**” — adres przydzielany „w dzierżawę” na **lease time**;
  „**reservation**” — ten sam adres zawsze dla konkretnego MAC.
- „Start Windows in **Safe Mode**” — uruchomienie z minimum sterowników,
  by znaleźć usterkę.

### Sprzęt i drukarki

| English | Polski | Znaczenie |
|---|---|---|
| power supply | zasilacz | zasila komputer |
| motherboard | płyta główna | główna płytka komputera |
| heatsink / fan | radiator / wentylator | chłodzenie |
| hard drive | dysk twardy | dysk HDD/SSD |
| overclocking | podkręcanie | praca powyżej nominalu |
| unlocked multiplier | odblokowany mnożnik | pozwala podkręcać |
| hot-plug / hot-swap | podłączanie „na gorąco” | bez wyłączania |
| ink cartridge | pojemnik z tuszem | drukarka atramentowa |
| toner | toner | proszek drukarki laserowej |
| drum | bęben | element laserowej |
| fuser | zespół utrwalający | wypieka toner |
| feed / tray | podajnik / zasobnik | podawanie papieru |
| paper jam | zacięcie papieru | blokada papieru |

Przykłady użycia:

- „**PAPER JAM** in **tray** 2” — zacięcie papieru w zasobniku 2.
- „Replace the **toner** cartridge”, „the **drum** is worn” — toner się
  skończył, bęben jest zużyty (drukarka laserowa).
- „**Unlocked multiplier**” — procesor można podkręcać (u Intel — modele
  z literą K).

### Dokumenty

| English | Polski | Znaczenie |
|---|---|---|
| warranty | gwarancja | ochrona kupującego |
| license agreement | umowa licencyjna | EULA |

- „By installing, you accept the **license agreement** (EULA).” —
  instalując, akceptujesz umowę licencyjną.

**Pułapki na egzaminie**

- „Trap” — nie „pułapka-atak”, tylko powiadomienie SNMP.
- „Share” w Windows — zasób sieciowy (udział), a nie „udostępnij w mediach
  społecznościowych”.
- „Token” w sieciach — żeton Token Ring, a nie „token logowania”.

**Sprawdź się**

1. Jak po polsku „subnet mask”?
   <details><summary>Odpowiedź</summary>Maska podsieci.</details>
2. Co oznacza „hot-swap”?
   <details><summary>Odpowiedź</summary>Podłączanie lub wymiana „na gorąco” — bez wyłączania urządzenia.</details>
3. Czym różnią się update i upgrade?
   <details><summary>Odpowiedź</summary>Update — aktualizacja, upgrade — uaktualnienie, przejście na nową wersję.</details>

## 10 przykładowych zdań

**Prostymi słowami.** Typowe zwroty z instrukcji i komunikatów. Przeczytaj
wersję angielską na głos, potem sprawdź się w tłumaczeniu. Wyróżnione
słowa pochodzą ze słownika powyżej.

1. **The router forwards packets between different networks.** — Ruter
   przekazuje pakiety między różnymi sieciami.
2. **A switch creates a separate collision domain on each port.** —
   Przełącznik tworzy osobną domenę kolizyjną na każdym porcie.
3. **DHCP automatically assigns IP addresses to client computers.** — DHCP
   automatycznie przydziela adresy IP komputerom klienckim.
4. **Disable SSID broadcast and enable WPA2 encryption.** — Wyłącz
   rozgłaszanie SSID i włącz szyfrowanie WPA2.
5. **The user does not have permission to access the requested resource.** —
   Użytkownik nie ma uprawnień do żądanego zasobu (błąd 403).
6. **Remove the jammed paper before restarting the printer.** — Usuń zacięty
   papier przed ponownym uruchomieniem drukarki.
7. **Wear an antistatic wrist strap when installing memory modules.** — Załóż
   opaskę antystatyczną podczas montażu modułów pamięci.
8. **Back up your data regularly to an external drive or the cloud.** —
   Regularnie wykonuj kopię zapasową danych na dysk zewnętrzny lub w chmurze.
9. **Update the device driver to fix the display problem.** — Zaktualizuj
   sterownik urządzenia, aby usunąć problem z wyświetlaniem.
10. **The ping command uses ICMP to test connectivity between two hosts.** —
    Polecenie ping używa ICMP do testowania łączności między dwoma hostami.

Zwróć uwagę na gramatykę instrukcji: zaczynają się od czasownika w trybie
rozkazującym — Disable, Enable, Remove, Wear, Update. To pomaga szybko
zrozumieć, **co zrobić**.

**Sprawdź się**

1. Przetłumacz: „Disable SSID broadcast”.
   <details><summary>Odpowiedź</summary>Wyłącz rozgłaszanie SSID — wyłącz widoczność nazwy sieci.</details>
2. Które słowo w zdaniu 7 oznacza „opaska”?
   <details><summary>Odpowiedź</summary>Wrist strap (antistatic wrist strap — opaska antystatyczna).</details>

## Częste pułapki na egzaminie

**Prostymi słowami.** Tu zebrano słowa, które na egzaminie często są
rozumiane błędnie, bo mają też znaczenie „codzienne”.

- „Store and forward” — tryb pracy **mostu/przełącznika**, a nie
  koncentratora: urządzenie najpierw przyjmuje ramkę w całości, potem
  przesyła.
- „Trap” w SNMP — **powiadomienie agenta do zarządcy**, a nie atak.
- „Forbidden 403” — brak uprawnień; „Not Found 404” — nie ma zasobu.
- „Malware” obejmuje keylogger, exploit, scumware, ale **nie CAM (computer
  aided manufacturing)**.
- „Plug-ins” — rozszerzenia przeglądarki (np. VPN, obsługa dokumentów
  nie-HTML).
- „Hot-plug” — urządzenie działa **od razu po podłączeniu, bez
  restartu**.
- „Token” — żeton w topologii **pierścienia**; „overclocking” u Intel —
  procesory z literą **K**.
- „Display switch is set incorrectly” (Award BIOS) — **błędny tryb
  wyświetlania**.

**Sprawdź się**

1. Co oznacza błąd 404 Not Found?
   <details><summary>Odpowiedź</summary>Żądanego zasobu nie ma na serwerze (403 — zasób jest, ale brak uprawnień).</details>
2. Czy CAM to złośliwe oprogramowanie?
   <details><summary>Odpowiedź</summary>Nie, to legalne programy do sterowania produkcją.</details>
