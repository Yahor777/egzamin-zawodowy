# DrayTek Vigor2927: Ruter laboratoryjny dla szkoły ZSE

To ruter, na którym prowadzone są zajęcia PSK w **ZSE Rzeszów**: **DrayTek Vigor2927ac**. Interfejs nie przypomina TP-Link WR840N: po lewej stronie znajduje się szare drzewo menu, formularze w ramkach, na dole przyciski **OK / Cancel / Back**. Przełącznik z tego samego laboratorium opisany jest w `switch-t2500g`.

Wybór sprzętu: **Ustawienia → Sprzęt w symulatorach** → **„Jak u mnie w szkole: DrayTek + TP-Link T2500G”**. Para domowa — **„TP-Link: WR840N + SG108E”**. Przełączenie wpływa tylko na nowe próby; rozpoczęte zadanie musi zostać zresetowane.

## 1. Najpierw zapoznaj się ze schematem i terminami

```
                 Internet / sieć zewnętrzna
                            │
                     172.16.110.2
                            │
              WAN1 172.16.110.201/24
                  ┌────────────────┐
                  │ DrayTek Vigor  │ LAN1 172.16.111.10/24
                  └────────────────┘
                       P1  P2(trunk)
                        │   │ VLAN 11,222,333 tagged
                        │ ┌───────────────┐
                        └─│ T2500G-10TS   │
                          └───────────────┘
                             │        │
                         access    access
                         VLAN 11   VLAN 222
                             │        │
                            PC1      PC2
```

- **WAN** – interfejs zewnętrzny. Główny port DrayTek nazywa się **WAN1**.
- **NAT** - ruter zastępuje adresy LAN zewnętrznym adresem WAN, dzięki czemu cała sieć lokalna może wyjść przez jeden adres.
- **LAN1…LAN8** - oddzielne wewnętrzne podsieci DrayTek. Każdy może mieć swój własny adres rutera i DHCP.
- **DHCP pool** — zakres automatycznie nadanych adresów. W DrayTek jest to ustawiane poprzez **Start IP Address + IP Pool Counts**, czyli początek i **ilość**, a nie koniec.
- **VLAN** — sieć logiczna. W DrayTek ciąg VLAN grupuje porty/identyfikatory SSID i prowadzi je do wybranej podsieci LANx.
- **Tagged/VID** — ramki ze znacznikiem VLAN. **VID** w DrayTek musi odpowiadać **VLAN ID** w T2500G.
- **Untagged** — zwykła ramka bez tagu; tak działa port docelowego komputera.
- **PVID** — ustawienie przełącznika: do której sieci VLAN należy nieoznaczona ramka. DrayTek nie posiada osobnego pola PVID.
- **Trasa statyczna** — „szukaj sieci X przez bramę Y.”
- **SSID** — nazwa Wi-Fi; **WPA2/PSK** — zabezpieczenie wspólnym hasłem.
- **Management IP** — adres panelu WWW rutera, czyli jego adres IP LAN1.

Fabrycznie: `192.168.1.1`, login i hasło `admin` / `admin`, włączone DHCP. Porty: **WAN1**, porty LAN **P1–P5**. Port **WAN2 / P6** staje się portem LAN **P6** tylko wtedy, gdy WAN2 jest wyłączony.

Zajęcia DrayTek często rozpoczynają się od resetu: **System Maintenance → Reboot System → Using factory default configuration → Reboot Now**.

## 2. Logowanie i strona główna

1. Podłącz komputer do portu **P1–P5** (nie WAN1).
2. Otwórz `http://192.168.1.1`.
3. Wprowadź `admin` / `admin`.
4. Na stronie logowania możesz wybrać **Language**: Angielski lub Polski. Pola w tym dokumencie nazywane są tak, jak w angielskim interfejsie symulatora.

Błąd logowania pokazuje: `Username or Password error. Please try again.`

**Dashboard** pokazuje mapę portów, adresy LAN/WAN i status. Kliknięcie **WAN1** otwiera ustawienia adresu zewnętrznego.

## 3. WAN → Internet Access – adres zewnętrzny

Ścieżka: **WAN → Internet Access → Details Page dla WAN1** lub kliknij **WAN1** na pulpicie nawigacyjnym. Na stronie znajdują się zakładki **PPPoE**, **Static or Dynamic IP** oraz PPTP/L2TP i IPv6, które nie są dostępne w symulatorze.

### 3.1. Lewa strona formularza

| Pole | Co robi | Co robić |
|---|---|---|
| **Enable / Disable** | czy WAN1 jest włączony | zwykle **Enable** |
| **Enable PING to keep alive** | utrzymywanie połączenia ping | niedostępne w symulatorze |
| **Mode** w **WAN Connection Detection** | sposób na sprawdzenie WAN | opuść `ARP Detect` |
| **MTU** | rozmiar ramki | opuść `1500` |
| **Enable Bridge Mode** | tryb mostu | niedostępne w symulatorze; zwykle nie jest potrzebne na egzaminie |

### 3.2. Zakładka Statyczny lub dynamiczny adres IP

| Pole | Co robi | Co wpisać w typowym zadaniu | Częsty błąd |
|---|---|---|---|
| **Obtain an IP address automatically** | adres od dostawcy poprzez DHCP | wybierz w „konfiguracji automatycznej” | wybierz, chociaż określono adres statyczny |
| **Router Name** | nazwa rutera dla dostawcy | zwykle zostaw `Vigor` | pomylenie z SSID |
| **Domain Name** | domena dostawcy | niedostępne w symulatorze | szukaj tutaj DNS |
| **Specify an IP address** | adres statyczny | wybierz, czy lista zawiera adres IP/maskę/bramę | niewybranie opcji i wpisywanie wartości na ślepo |
| **IP Address** | Adres WAN1 | na przykład `172.16.110.201` | wprowadź adres LAN |
| **Subnet Mask** | Maska WAN | na przykład `255.255.255.0` | nieprzeliczenie prefiksu |
| **Gateway IP Address** | brama dostawcy | na przykład `172.16.110.2` | wprowadź bramę LAN |
| **Primary IP Address** na **DNS Server IP Address** | pierwszy DNS | na przykład `8.8.8.8` | mylony z bramą |
| **Secondary IP Address** | rezerwowy DNS | na przykład `8.8.4.4` | pozostawienie pustego mimo wymaganego drugiego DNS |

### 3.3. Zakładka PPPoE

| Pole | Co robi |
|---|---|
| **Username** | logowanie dostawcy |
| **Password** | hasło dostawcy |
| **PPP Authentication** | metoda uwierzytelniania; w symulatorze dostępne jest `PAP or CHAP` |

Po **OK** ruter zapyta: `The ruter will restart to apply the WAN settings. Continue?` Naciśnij **OK** i poczekaj na ponowne uruchomienie. Jeśli nic się nie zmieniło, pojawi się komunikat `No change.`

## 4. WAN → General Setup – jak zdobyć port P6

Ścieżka: **WAN → General Setup**.

Tabela zawiera wiersze WAN1/WAN2. Kolumny:

| Kolumna | Co robi |
|---|---|
| **Index** | Nazwa sieci WAN |
| **Enable** | czy interfejs jest włączony |
| **Physical Mode/Type** | typ portu |
| **Bandwidth(Kbps) DownLink/UpLink**, **Latency**, **Jitter**, **Pkt.Loss** | parametry linii, informacje w symulatorze |
| **Active Mode** | tryb aktywności, zwykle `Always On` |
| **Load Balance** | równoważenie obciążenia WAN |

Jeśli wyłączysz **Enable** przy **WAN2** i zrestartujesz ruter, fizyczny port **WAN2 / P6** zacznie działać jako port LAN **P6**. Jest to konieczne w arkuszach, w których sieć VLAN jest podzielona na 6 portów.

## 5. LAN → General Setup – LAN1…LAN8 i DHCP

### 5.1. Lista sieci

Ścieżka: **LAN → General Setup**.

W tabeli przedstawiono linie **LAN 1…LAN 8** i **DMZ Port**:

| Kolumna | Co robi |
|---|---|
| **Index** | Numer LAN |
| **Enable** | czy sieć jest włączona |
| **DHCP** | czy istnieje DHCP |
| **DHCPv6** | DHCPv6, nie potrzebne w zadaniach |
| **IP Address** | adres rutera w tej sieci LAN |
| **Details Page** | Strona konfiguracji specyficznej dla sieci LAN |
| **IPv6** | niedostępne w symulatorze |

Obok wymaganej linii kliknij **Details Page**.

### 5.2. Details Page: Network Configuration

| Pole | Co robi | Co wpisać | Częsty błąd |
|---|---|---|---|
| **Enable / Disable** | czy sieć LAN2–LAN8 jest włączona | Włącz, jeśli potrzebna jest dodatkowa podsieć | utwórz sieć VLAN, ale nie włączaj żądanej sieci LAN |
| **For NAT Usage / For Routing Usage** | użyj NAT lub czystego routingu | zwykle `For NAT Usage` | zmienić bez zrozumienia |
| **IP Address** | adres rutera w tej sieci LAN | na przykład `172.16.111.10` | wprowadź adres hosta z puli |
| **Subnet Mask** | maska ​​sieciowa | na przykład `255.255.255.0` | wybierz zły prefiks |
| **RIP Protocol Control** | protokół routingu RIP | opuść Wyłącz | zawierać bez wymogu |

### 5.3. Details Page: DHCP Server Configuration

| Pole | Co robi | Co wpisać | Częsty błąd |
|---|---|---|---|
| **Disable / Enable Server / Enable Relay Agent** | wyłącz DHCP, rozprowadź go samodzielnie lub przekaż dalej żądania | zwykle **Enable Server** | wybierz Relay Agent bez serwera DHCP |
| **Start IP Address** | adres pierwszej puli | na przykład `172.16.111.11` | wprowadź adres rutera |
| **IP Pool Counts** | **liczba** adresów w puli | na przykład `100` → `.11–.110` | wpisz tutaj końcowy adres `.110` |
| **Gateway IP Address** | brama klienta | adres interfejsu LAN rutera | wprowadź bramę WAN |
| **Lease Time** | czas dzierżawy | w **sekundach**: `86400` = 24 h | wprowadź minuty, jak TP-Link |
| **Clear DHCP lease for inactive clients periodically** | usuwaj okresowo dzierżawy nieaktywnych klientów | zostaw | spędzać czas na tym polu |
| **Primary IP Address** na **DNS Server IP Address** | pierwszy DNS klientów | z zadania | ustaw DNS tylko na WAN |
| **Secondary IP Address** | rezerwowy DNS | z zadania lub puste | pomieszać porządek |

Przykładowa lekcja: LAN1 `172.16.111.10/24`, start DHCP `.11`, pula 100 adresów, dzierżawa 24 godziny:

```
IP Address:             172.16.111.10
Subnet Mask:            255.255.255.0
Enable Server:          wybrany
Start IP Address:       172.16.111.11
IP Pool Counts:         100        → koniec puli 172.16.111.110
Gateway IP Address:     172.16.111.10
Lease Time:             86400      (towary drugiej jakości)
Primary IP Address:     172.16.111.10
```

Wzór na koniec puli:

```
koniec = start + IP Pool Counts − 1
```

## 6. LAN → Powiąż IP z MAC – rezerwacja adresu

Działa to analogicznie do **Address Reservation** w TP-Link: urządzenie z określonym adresem MAC zawsze otrzymuje ten sam adres IP.

Ścieżka: **LAN → Bind IP to MAC**.

| Pole/element | Co robi | Co robić |
|---|---|---|
| **Enable / Disable** | czy wiązanie jest włączone | Włącz |
| **Strict Bind** | ściśle ograniczaj niepowiązane adresy | tylko jeśli jest to wymagane |
| **Apply Strict Bind to Subnet** | podsieć dla Strict Bind | niedostępne w symulatorze |
| **ARP Table** | hosty znane routerowi | wybierz hosta; w symulatorze wystarczy jedno kliknięcie |
| **IP Address** | zastrzeżony adres | na przykład `172.16.111.55` |
| **Mac Address** | adres MAC urządzenia | na przykład `08-00-27-AA-BB-CC` |
| **Comment** | komentarz | opcjonalnie, do 12 znaków |
| **Add** | dodaj do listy | potem kliknij OK |
| **Update** | zmień wybrany wpis | najpierw wybierz na liście powiązań IP |
| **Delete** | usuń wybrany wpis | wybierz najpierw |
| **IP Bind List** | aktualne rezerwacje | sprawdź przed OK |

Prawidłowa sekwencja:

1. Włącz **Enable**.
2. Wybierz hosta w **ARP Table** – adresy IP i MAC zostaną zastąpione.
3. Popraw **IP Address** na wymagany.
4. Kliknij **Add**.
5. Sprawdź, czy linia pojawia się na **IP Bind List**.
6. Kliknij **OK** na dole strony.
7. Na kliencie zaktualizuj adres: `ipconfig /release`, a następnie `ipconfig /renew`.

Najczęstszym błędem jest pominięcie **Add**. Następnie pola są wypełnione, ale nie ma wpisu.

## 7. LAN → VLAN - porty i podsieci

Ścieżka: **LAN → VLAN**.

Na górze znajduje się **Enable**. Tabela VLAN0–VLAN15 to grupa portów i sieci bezprzewodowych.

| Kolumna | Co robi | Co robić |
|---|---|---|
| **P1–P6** | jakie fizyczne porty LAN znajdują się w grupie | zaznacz zgodnie ze schematem; P6 jest aktywny tylko wtedy, gdy WAN2 jest wyłączony |
| **Wireless LAN(2.4GHz) SSID1–SSID4** | które identyfikatory SSID 2,4 GHz znajdują się w grupie | sprawdź, jeśli to konieczne |
| **Wireless LAN(5GHz) SSID1–SSID4** | które identyfikatory SSID 5 GHz znajdują się w grupie | sprawdź, jeśli to konieczne |
| **Subnet** | która podsieć obsługuje grupę | LAN1…LAN8 |
| **VLAN Tag → Enable** | czy wysyłać ramki z tagiem | włącz, jeśli to port trunk |
| **VID** | numer znacznika VLAN | musi pasować do identyfikatora VLAN w T2500G |
| **Priority** | Priorytet 802.1p | zwykle `0` |
| **Permit untagged device in P1 to access router** | zezwól zwykłemu, nieoznaczonemu urządzeniu w P1 na dostęp do rutera/LAN1 | włączyć, jeśli komputer sterujący znajduje się w P1 |

Jak rozumieć linię:

```
VLAN0: P1+P2 wyraźny, Subnet LAN1, Tag Enable, VID 11
```

Oznacza to: wybrane porty/SSID prowadzą do LAN1, a na portach przewodowych ramki z tej grupy są tagowane VID 11. W symulatorze włączenie opcji Tag dla linii powoduje oznaczenie wybranych portów przewodowych. Jeśli Tag jest wyłączony, są to porty dostępu bez tagu.

### Przykładowe łącze do T2500G

Potrzebne: P2 rutera obsługuje VLAN 11, 222, 333; podsieci LAN1/LAN2/LAN3.

1. W **LAN → General Setup** włącz i skonfiguruj LAN2 i LAN3.
2. W **LAN → VLAN** włącz **Enable**.
3. Ustawienie linii:

| ciąg | porty | Podsieć | Tag | VID |
|---|---|---|---|---|
| VLAN0 | P1, P2 | LAN1 | tak | 11 |
| VLAN1 | P2 | LAN2 | tak | 222 |
| VLAN2 | P2 | LAN3 | tak | 333 |

4. Pozostaw **Permit untagged device in P1 to access router**, jeśli komputer sterujący jest podłączony do P1.
5. **OK**.
6. Na T2500G utwórz VLAN `11`, `222`, `333`; port do rutera - TRUNK/TAG we wszystkich tych sieciach VLAN.

VID musi być unikalny w każdej linii. Ruch Wi-Fi jest zawsze nietagowany, ale identyfikator SSID można przypisać do żądanej grupy VLAN.

## 8. Wireless LAN (2.4 GHz / 5 GHz)

### 8.1. General Setup

Ścieżka: **Wireless LAN (2.4 GHz) → General Setup** lub **Wireless LAN (5 GHz) → General Setup**.

| Pole/kolumna | Co robi | Co robić |
|---|---|---|
| **Enable Wireless LAN** | czy radio jest włączone | uwaga |
| **Mode** | Standard Wi-Fi | dla 2,4 GHz zwykle `Mixed(11b+11g+11n)`; dla 5 GHz `Mixed(11a+11n+11ac)` |
| **Channel** | kanał | Auto lub konkretny kanał z zadania |
| **Enable** | czy SSID2–SSID4 jest włączone | włącz wymaganą dodatkową sieć |
| **Active** | czy sieć działa | tylko do odczytu |
| **SSID** | nazwa sieci | dokładnie tak jak w arkuszu, maksymalnie 31 znaków |
| **Hide SSID** | ukryta sieć | włącz, jeśli „sieć ukryta” |
| **Isolate Member** | izolować klientów od siebie | tylko na żądanie |
| **Isolate VPN** | zablokować dostęp do VPN | tylko na żądanie |
| **Mesh Sync VLAN ID** | Siatka | nie używany |
| **Schedule 1–4** | harmonogram | niedostępne w symulatorze |

### 8.2. Security

Ścieżka: **Wireless LAN (2.4 GHz) → Security** lub **Wireless LAN (5 GHz) → Security**. Zakładki **SSID 1…SSID 4** konfiguruje się osobno.

| Pole | Co robi | Co wybrać |
|---|---|---|
| **SSID** | niestandardowa nazwa sieci | tylko do odczytu |
| **Mode** | rodzaj ochrony | zwykle **WPA2/PSK** |
| **Encryption Mode** | szyfrowanie | w objaśnieniu interfejsu `TKIP for WPA/AES for WPA2 and WPA3` |
| **Pre-Shared Key(PSK)** | hasło | 8–63 ASCII lub 64 szesnastkowo |
| **Password Strength** | ocena trudności | tylko do odczytu |
| **EAPOL Key Retry** | ponowienie wymiany klucza | zostaw |

Nie zapomnij o zakładkach SSID2–SSID4. Włączenie SSID2 w ustawieniach ogólnych nie wystarczy: hasło jest ustawiane na osobnej karcie Zabezpieczenia.

## 9. Routing → Static Route

Ścieżka: **Routing → Static Route** → naciśnij numer wiersza **Index**.

| Pole | Co robi | Co wpisać |
|---|---|---|
| **Enable** | czy trasa jest aktywna | włączyć |
| **Destination IP Address** | adres docelowy **sieciowy** | na przykład `10.10.0.0` |
| **Subnet Mask** | maska ​​sieci docelowej | na przykład `255.255.0.0` |
| **Gateway IP Address** | następny ruter | adres sąsiedniego rutera |
| **Network Interface** | przez który interfejs przejść | zwykle LAN |

W tabeli **Static Route Configuration** kolumny `Status`, `Destination Address`, `Gateway` pokazują wynik.

Nie wprowadzaj adresu hosta w polu Destination IP Address. Jeśli zadanie mówi o sieci `10.0.0.64/26`, adres docelowy to `10.0.0.64`, maska ​​to `255.255.255.192`.

## 10. NAT → Port Redirection

Ścieżka: **NAT → Port Redirection** → naciśnij numer linii **Index**.

| Pole | Co robi | Przykład |
|---|---|---|
| **Enable** | czy reguła jest aktywna | włączyć |
| **Mode** | pojedynczy port lub zakres |  `Single` |
| **Service Name** | nazwa reguły |  `HTTP` |
| **Protocol** | protokół |  `TCP`, `UDP` lub `TCP/UDP` |
| **WAN Interface** | interfejs |  `All` lub WAN1 |
| **Public Port / Public Port Start** | port zewnętrzny |  `80` |
| **Public Port End** | koniec zakresu | tylko dla `Range` |
| **Private IP** | serwer w sieci LAN |  `192.168.1.10` |
| **Private Port / Private Port Start** | port wewnętrzny |  `80` |

Tabela **Port Redirection** przedstawia `Service Name`, `Protocol`, `Public Port`, `Private IP`, `Status`.

## 11. Konserwacja i diagnostyka systemu

### 11.1. System Maintenance → Administrator Password

| Pole | Co wpisać |
|---|---|
| **Old Password** | aktualne hasło, fabryczne `admin` |
| **New Password** | nowe hasło z zadania |
| **Password Strength** | tylko wskaźnik |
| **Retype New Password** | powtórz nowe hasło |

Po **OK** musisz zalogować się ponownie.

### 11.2. System Maintenance → Reboot System

- **Using current configuration** - normalny restart.
- **Using factory default configuration** — reset do ustawień fabrycznych (`192.168.1.1`, `admin/admin`).

### 11.3. System Maintenance → Configuration Backup

- **Backup** — zapisz konfigurację.
- **Restore** — przywróć z pliku. Jeśli plik nie zostanie wybrany, symulator zapisuje `Please select a configuration file first.`

### 11.4. Diagnostics

- **Routing Table** — tablica tras: sieci połączone `C`, sieci statyczne `S`.
- **ARP Cache Table** - IP ↔ MAC, przydatna do powiązania adresu IP z MAC.
- **DHCP Table** - wydane adresy: `IP Address`, `MAC Address`, `Leased Time`, `HOST ID`.
- **Ping Diagnosis** - pola **Ping through** i **IP Address**, a następnie **Run**.  `Reply` = odpowiedź, `Request timed out` = brak odpowiedzi

## 12. Częste błędy i dokładne komunikaty z symulatora

| Wiadomość | Gdzie | Dlaczego | Jak naprawić |
|---|---|---|---|
|  `Please input the username.` | WAN PPPoE | pusty login PPPoE | wprowadź nazwę użytkownika |
|  `Invalid IP Address.` | WAN/LAN/Powiązanie | adres inny niż IPv4 lub nieprawidłowy host | sprawdź adres i maskę |
|  `Invalid Subnet Mask.` | WAN/LAN/Trasa statyczna | zła maska ​​| przelicz poprawnie prefiks |
|  `Gateway IP Address is invalid or not in the same subnet as the IP Address.` | WAN | brama nie jest z sieci WAN | napraw bramę lub adres |
|  `Primary DNS server address is invalid.` / `Secondary DNS server address is invalid.` | WAN | DNS to nie IPv4 | sprawdź DNS |
|  `No change.` | WAN | kliknięcie OK bez zmian | to nie jest błąd |
|  `The IP address / subnet overlaps with another LAN subnet.` | LAN | LANx przecina się z inną siecią | wybierz inną podsieć lub maskę |
|  `Start IP Address is invalid or outside the LAN subnet.` | LAN DHCP | uruchomienie puli spoza sieci LAN | przelicz podsieć |
|  `IP Pool Counts is out of range (1 ~ N).` | LAN DHCP | ilość za duża/nieprawidłowa | zmniejsz liczbę, biorąc pod uwagę maskę |
|  `Gateway IP Address is invalid or outside the LAN subnet.` | LAN DHCP | brama nie z sieci LAN | zazwyczaj bramą jest adres IP rutera w tej sieci LAN |
|  `Lease Time is out of range.` | LAN DHCP | dzierżawa poza zasięgiem | sekundy 1–31536000 |
|  `DNS Server IP Address is invalid.` | LAN DHCP | nieprawidłowy DNS | sprawdź adres |
|  `Invalid MAC Address.` | Powiąż IP z MAC | MAC nie jest w formacie szesnastkowym | 6 par szesnastkowych poprzez `-` lub `:` |
|  `This MAC address is already in the IP Bind List.` | Powiąż IP z MAC | MAC już związany | zmień istniejącą linię |
|  `This IP address is already in the IP Bind List.` | Powiąż IP z MAC | IP już powiązane | wybierz wolny adres IP |
|  `Select an entry of the IP Bind List first.` | Aktualizuj/Usuń | nie wybrano wiersza | kliknij wpis na liście powiązań adresów IP |
|  `VID must be a number between 0 and 4095.` | LAN VLAN | nieprawidłowy VID | 0–4095 |
|  `Each VID must be unique.` | LAN VLAN | ten sam VID w dwóch liniach | przypisać różne VID |
|  `Each VLAN group needs its own subnet (LANx) in this ruter: choose a different subnet for one of the groups.` | LAN VLAN | dwie tagowane grupy prowadzą do jednego LANx | wybierz różne podsieci LANx |
|  `Invalid Destination IP Address.` | Trasa statyczna | nieprawidłowa sieć docelowa | Adres sieciowy IPv4 |
|  `The destination must be a network address for this mask (host bits must be 0).` | Trasa statyczna | zamiast sieci wpisano hosta | obliczyć adres sieciowy |
|  `Invalid Gateway IP Address.` | Trasa statyczna | nieprawidłowa brama | sprawdź następny ruter |
|  `Please input the Service Name.` | Przekierowanie portu | pusta nazwa reguły | wprowadź nazwę usługi |
|  `Invalid Public Port.` | Przekierowanie portu | nieprawidłowy port zewnętrzny/zakres | 1–65535, koniec jest nie mniejszy niż początek |
|  `Invalid Private IP.` | Przekierowanie portu | nieprawidłowy serwer | Serwer LAN IPv4 |
|  `Invalid Private Port.` | Przekierowanie portu | nieprawidłowy port wewnętrzny | 1–65535 |
|  `SSID1: the name must be 1 ~ 31 characters.` | Informacje ogólne dotyczące Wi-Fi | pusty/długi SSID | 1–31 znaków |
|  `SSID 2: the Pre-Shared Key must be 8 ~ 63 ASCII characters (or 64 hexadecimal digits).` | Bezpieczeństwo Wi-Fi | nieprawidłowe hasło do określonej zakładki | napraw ten konkretny SSID |
|  `The old password is incorrect.` | Hasło administratora | stare hasło jest nieprawidłowe | fabryczny `admin` lub Twój obecny |
|  `Please input the new password.` | Hasło administratora | puste nowe hasło | wprowadź hasło |
|  `The password may contain up to 23 characters and no spaces.` | Hasło administratora | za długie/ze spacją | do 23 znaków bez spacji |
|  `The new password and the confirmation do not match.` | Hasło administratora | powtórzenie nie pasuje | wpisz to samo |

## 13. Jak sprawdzić i czego szuka egzaminator

Na komputerze:

```powershell
ipconfig /all
ping 172.16.111.10
```

Sprawdź w kolejności:

1. Komputer otrzymał adres z właściwej sieci LAN/VLAN.
2. Brama – adres DrayTek w tej sieci LAN.
3. DNS - zgodnie z wymaganiami arkusza.
4. Połączenie `ping` z bramą powiodło się.
5. W przypadku Wi-Fi klient jest podłączony do prawidłowego identyfikatora SSID i otrzymał adres z właściwej podsieci.

Egzaminator zwykle ujawnia:

- **Online Status → Physical Connection** lub **Dashboard** — czy używana jest sieć WAN/LAN;
- **WAN → Internet Access → Details Page** — typ sieci WAN, adres IP, maska, brama, DNS;
- **LAN → General Setup → Details Page** — LAN IP, DHCP start, pool count, lease, gateway, DNS;
- **LAN → Bind IP to MAC** — czy na liście powiązań IP znajduje się linia i czy włączona jest opcja Włącz;
- **LAN → VLAN** — porty, podsieć, VID;
- **Wireless LAN … → General Setup / Security** — SSID, Hide SSID, WPA2/PSK;
- **Diagnostics → DHCP Table / Ping Diagnosis** - faktyczne przydzielanie adresów i komunikacja.

Przed zgłoszeniem upewnij się, że wciśnięto **OK**, a nie tylko pola są wypełnione i że po ponownym załadowaniu strona otwiera się pod nowym adresem.
