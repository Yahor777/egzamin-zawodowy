# Stanowisko: kable, zasilanie, adresy i diagnostyka „Dlaczego się nie otwiera”

Podczas egzaminu urządzenia nie są „gotowe i podłączone”. Sam podłączasz kable, włączasz zasilanie i nadajesz komputerowi adres i dopiero wtedy otwierasz ruter/panel przełącznika. W symulatorze odbywa się to w zakładce **Stanowisko**.

Sprzęt włącza się w **Ustawienia → Sprzęt w symulatorach**:

- **„Jak u mnie w szkole: DrayTek + TP-Link T2500G”** – para szkolna ZSE Rzeszów;
- **„TP-Link: WR840N + SG108E”** - para domowa.

Wybór wpływa na nowe próby; rozpoczęte zadanie musi zostać zresetowane.

## 1. Najpierw zrozum, co się dzieje

Typowy układ fizyczny CKE:

```
              Internet / inna sieć
                    │
                  WAN/WAN1
              ┌───────────┐
              │   RUTER   │ LAN/P1
              └───────────┘
                    │
                ┌─────────┐
                │ SWITCH  │
                └─────────┘
                 │   │   │
                komputer  laptop serwer
```

Minimalne koncepcje:

- **WAN** — port rutera do dostawcy/sieci zewnętrznej. Panelu urządzenia zwykle nie otwiera się od strony WAN.
- **LAN** — porty wewnętrzne rutera. Dla TP-Link jest to `LAN 1–4`, dla DrayTek `P1–P5` (oraz `P6`, jeśli WAN2 jest wyłączone).
- **NAT** – tłumaczenie adresów prywatnych przez ruter. Nie ma to wpływu na fizyczne połączenie kabli.
- **DHCP pool** – zakres adresów przydzielanych przez ruter. Przełącznik nie rozdziela adresów.
- **VLAN** — sieć logiczna. Nawet przy użyciu odpowiednich kabli komputer i urządzenie w różnych sieciach VLAN nie słyszą się nawzajem.
- **Tagged/trunk** — port pomiędzy routerem a przełącznikiem, przenoszący tagowane VLAN-y.
- **Untagged/access** — docelowy port komputera.
- **PVID** — VLAN nietagowanych ramek.
- **Management IP** — adres panelu WWW urządzenia.
- **SSID/WPA2** — parametry Wi-Fi. W przypadku wstępnej konfiguracji kabel jest bardziej niezawodny.

## 2. Adresy fabryczne i loginy

| Urządzenie | Adres fabryki | Login/hasło | DHCP |
|---|---|---|---|
| TP-Link WR840N |  `192.168.0.1` lub `tplinkwifi.net` |  `admin` / `admin` | tak |
| TP-Link SG108E |  `192.168.0.1` |  `admin` / `admin` | **nie** |
| DrayTek Vigor2927 |  `192.168.1.1` |  `admin` / `admin` | tak |
| TP-Link JetStream T2500G |  `192.168.0.1` |  `admin` / `admin` | **nie** |

Ważna pułapka TP-Link: WR840N i SG108E mają fabrycznie **ten sam adres** `192.168.0.1`. Jeśli oba urządzenia są podłączone do tej samej sieci, przeglądarka może otworzyć jedno lub drugie urządzenie. Więc skonfiguruj je jeden po drugim:

1. Podłącz do komputera **tylko przełącznik**.
2. Nadaj przełącznikowi nowy adres, np. `192.168.0.2` lub adres z arkusza.
3. Następnie podłącz ruter.

## 3. Jak podłączyć kable w maszynie do ćwiczeń

Na **Stanowisku** kabel podłącza się tak:

1. Kliknij port jednego urządzenia, np. karty sieciowej komputera.
2. Kliknij port innego urządzenia - na przykład rutera `LAN 1` lub portu przełącznika.
3. Połączenie pojawi się na liście kabli.
4. Aby odłączyć kabel, zaznacz go i kliknij **Odłącz**.

Nie można połączyć dwóch portów tego samego urządzenia — symulator wyświetla: `Kabel pomiędzy portami jednego urządzenia nie jest potrzebny - wybierz port innego urządzenia.`

### Gdzie dokładnie podłączyć

| Problem | Prawidłowy port |
|---|---|
| skonfiguruj ruter TP-Link | komputer → ruter `LAN 1–LAN 4` |
| skonfiguruj DrayTeka | komputer → `P1–P5` (lub `P6`, jeśli WAN2 jest wyłączony) |
| skonfiguruj przełącznik | komputer → dowolny włączony port znajdujący się w zarządzającej sieci VLAN |
| zbuduj sieć według schematu | Ruter LAN/Px → przełącznik, następnie komputery/serwery do określonych portów |
| sieć/dostawca zewnętrzny |  `WAN` od TP-Linka lub `WAN1` od DrayTek |

Nie podłączaj komputera do sieci WAN w celu konfiguracji. DHCP tam nie działa, a panel przez WAN jest zwykle zamknięty.

## 4. Włącz, uruchom ponownie i zresetuj

Każde urządzenie na stole ma przyciski zasilania i resetowania. Podczas uruchamiania urządzenia nie ma żadnych łączy na portach, nie działa ping i DHCP.

Reset do ustawień fabrycznych:

| Urządzenie | Jak zresetować |
|---|---|
| TP-Link WR840N | Przycisk RESET/Ustawienia fabryczne; fabrycznie: `192.168.0.1`, `admin/admin`, włączony DHCP |
| TP-Link SG108E | **System → System Reset** lub RESET;  `192.168.0.1`, `admin/admin`, wszystkie porty VLAN 1 |
| DrayTek Vigor2927 | **System Maintenance → Reboot System → Using factory default configuration → Reboot Now** lub Przywróć ustawienia fabryczne;  `192.168.1.1`, `admin/admin` |
| TP-Link T2500G | **System → System Tools → System Reset** lub RESET;  `192.168.0.1`, `admin/admin`, wszystkie porty VLAN 1 |

Po zmianie adresu LAN ruter uruchomi się ponownie. Stary adres przestaje działać — to nie awaria. Na komputerze wykonaj `ipconfig /release`, następnie `ipconfig /renew` lub ręcznie przenieś adres statyczny do nowej sieci.

## 5. Jaki adres podać komputerowi

| Sytuacja | Co robić |
|---|---|
| Komputer podłączony do rutera z włączonym DHCP | nic, system Windows otrzyma adres automatycznie; sprawdź `ipconfig` |
| Komputer jest podłączony do przełącznika, ale ruter nie jest jeszcze podłączony | ustaw adres statyczny `192.168.0.10`, maska ​​`255.255.255.0`, brama nie może być podana |
| przełącznik został już przeniesiony do innej sieci | adres statyczny z tej samej sieci, na przykład `192.168.16.10/24` |
| skonfigurowana sieć VLAN różni się od sieci VLAN 1 | Komputer musi znajdować się w porcie wymaganej sieci VLAN i mieć adres swojej podsieci |

Adres `169.254.x.x` oznacza APIPA: Windows nie otrzymał odpowiedzi od DHCP i nadał sobie adres tymczasowy. Dzięki niemu urządzenia zwykle się nie otwierają.

## 6. „Jaki adres mam wpisać?” w przeglądarce tabel

Na krawędzi tabeli znajduje się podpowiedź **„Jaki adres mam wpisać?”**. Pokazuje urządzenia z panelem WWW, ich aktualne adresy, loginy i status:

- `otwiera się z tego komputera` - adres jest poprawny i dostępny;
- `adres przydziela DHCP — sprawdź listę klientów DHCP rutera` - adres został uzyskany przez DHCP;
- `konflikt adresów: ruter i przełącznik` - dwa urządzenia używają tego samego adresu IP;
- kolejna krótka linijka to pierwszy powód niedostępności.

W razie wątpliwości należy wpisać numer IP, np. `http://192.168.0.1`, a nie nazwę.

## 7. Co oznacza każda diagnostyka „Dlaczego się nie otwiera?”

Poniżej znajdują się linie, które faktycznie generuje symulator. Niektóre zawierają zmienne: numer portu, adres lub nazwę urządzenia.

| Diagnoza | Co robi | Jak naprawić |
|---|---|---|
|   `karta sieciowa komputera jest wyłączona` | adapter wyłączony w systemie Windows | **Połączenia sieciowe → Włącz** |
|   `kabel nie jest podłączony do komputera` | kabel nie jest podłączony do karty; Windows wyświetla „Kabel sieciowy odłączony” | na stanowisku kliknij port komputera, następnie wolny port LAN rutera albo przełącznika |
|   `ruter/przełącznik/serwer na drugim końcu kabla nie działa` | urządzenie na drugim końcu kabla jest wyłączone albo się uruchamia | włącz zasilanie albo poczekaj na uruchomienie |
|   `port przełącznika jest wyłączony` | port, do którego podłączony jest komputer, ma `Status Disable` | podłącz kabel do innego portu lub włącz port: T2500G - **Switching → Port → Port Config**, SG108E - **Port Setting** |
|   `adres zwolniony (/release)` | po `ipconfig /release` komputer nie ma konta IPv4 |   `ipconfig /renew` |
|   `Komputer bez adresu DHCP (169.254.x.x)` | DHCP nie odpowiedział, Windows nadał adres APIPA | podłącz komputer do miejsca, z którym działa DHCP, lub ustaw adres statyczny |
|   `komputer nie ma ustawionego adresu IP` | karta nie ma ustawionego adresu statycznego | **Połączenia sieciowe → Właściwości → IPv4** |
|   `DNS nie odpowiada` | serwer DNS jest wyłączony, niedostępny albo nie działa | sprawdź DNS w `ncpa.cpl`; do testu wpisz IP zamiast nazwy |
|   `nazwa nie znajduje się w DNS` | DNS działa, ale nie ma rekordu A/CNAME | naprawa: `dnsmgmt.msc → strefa → Nowy host (A)`; sprawdź pisownię imienia |
|   `nie znaleziono nazwy` | nazwa taka jak `tplinkwifi.net` działa tylko wtedy, gdy DNS jest nadany przez sam ruter | najpewniej użyj adresu IP rutera |
|   `to nie jest adres IP` | na stanowisku nie ma dostępu do DNS, więc nazwa nie została rozwiązana | wprowadź adres IP, na przykład `http://192.168.0.1` |
|   `port N zamknięty` | serwer odpowiada, ale usługa na porcie N nie nasłuchuje | w IIS sprawdź `inetmgr → Witryny → Powiązania` i czy witryna działa |
|   `zapora sieciowa blokuje port N` | Windows Server po cichu upuszcza pakiety |   `wf.msc → Reguły przychodzące → Nowa reguła → Port → TCP N → Zezwalaj na połączenie` |
|   `Port FTP N jest zamknięty` | serwer FTP nie działa na tym porcie/adresie |   `inetmgr → Witryny → Dodaj witrynę FTP / powiązanie ftp`, a następnie uruchom |
|   `zapora sieciowa blokuje port FTP N` | FTP jest lub powinien być, ale zapora sieciowa zamyka port | utwórz regułę zezwalającą dla TCP N |
|   `to jest adres samego komputera` | wpisano adres IP komputera, z którego przeglądasz | wpisz adres rutera/przełącznika/serwera |
|   `konflikt adresów: ruter i przełącznik` | ten sam IP ustawiono na dwóch urządzeniach | skonfiguruj pojedynczo: następnie zmień jego adres, a następnie podłącz ruter |
|   `to serwer Linux i nie ma panelu WWW` | adres istnieje i odpowiada, ale panel WWW nie ma | Linux konfiguruje się w terminalu, nie w panelu WWW |
|   `brak urządzenia o tym adresie` | żadne urządzenie nie ma tego adresu IP | otwórz „Jaki adres mam wpisać?” i sprawdź adres |
|   `ruter jest wyłączony` / `przełącznik jest wyłączony` / `Windows Server jest wyłączony` | urządzenie bez zasilania | włącz przycisk zasilania na stole |
|   `ruter ładuje się` / `przełącznik ładuje się` | Urządzenie nadal uruchamia się ponownie | poczekaj kilka sekund |
|   `Sieć WAN rutera nie jest nigdzie podłączona` | otwierasz adres WAN, ale w sieci WAN nie ma półki; konieczne jest korzystanie przez LAN | otwórz adres rutera LAN |
|   `Komputer i urządzenie w różnych sieciach VLAN` | to ścieżki okablowania, ale nie ma przejść między sieciami VLAN | podłącz komputer do portu tej samej sieci VLAN lub do portu zarządzania VLAN |
|   `ruter/switch nie działa po drodze` | kable prowadzą do wyłączonego urządzenia | włącz urządzenie albo poczekaj |
|   `brak kabla do urządzenia` | brak połączenia | podłącz komputer do portu LAN rutera/portu przewijania bezpośrednio lub za pomocą urządzenia |
|   `różne podsieci` | Komputer i urządzenie mają adres w różnych sieciach | nadaj komputerowi adres z podsieci urządzenia; diagnostyka pokaże właściwy adres i maskę |
|   `brak odpowiedzi` | adres i połączenie istnieją, ale urządzenie nie odpowiada | sprawdź zasilanie, kabel, port, VLAN i adres |

W długim wyjaśnieniu symulator czasami dodaje powód DHCP:

- `Kabel podłączamy do portu WAN/WAN1 rutera - DHCP przydziela adresy tylko na portach LAN/P1–P6.`
- `Serwer DHCP jest wyłączony na ruterze.`
- `Sam przełącznik nie rozdziela adresów, a ruter (DHCP) nie jest do niego podłączony.`
- `Ruter jest podłączony do przełącznika, ale DHCP nie dociera do komputera (DHCP jest wyłączone, ruter nie działa lub porty znajdują się w różnych sieciach VLAN).`
- `Serwer Linux nie przydziela adresów na tym interfejsie (serwer isc-dhcp-server nie działa lub nie nasłuchuje tego interfejsu).`

Przeczytaj je jako wskazówkę, gdzie szukać: port, ruter, przełącznik/VLAN lub serwer.

## 8. Prawidłowa kolejność pracy podczas egzaminu

1. Przeczytaj schemat na arkuszu: jakie porty, jakie sieci VLAN, jakie adresy.
2. Włącz urządzenia.
3. Podłącz swój komputer do **jednego** urządzenia i skonfiguruj je.
4. Jeśli jest to przełącznik, najpierw IP zarządzania, a następnie VLAN. Pamiętaj o zarządzaniu VLAN.
5. Jeśli jest to ruter - WAN/LAN/DHCP/Wi-Fi, następnie VLAN i rezerwacje.
6. Dopiero po podstawowej konfiguracji zmontuj kompletny schemat kabli.
7. Zaktualizuj adresy na swoim komputerze (`ipconfig /renew` lub ręcznie).
8. Sprawdź dostęp z przeglądarki i ping.

## 9. Jak sprawdzić z komputera

Windows:

```powershell
ipconfig /all
ping 192.168.0.1
ping 192.168.1.1
```

Zobacz `ipconfig /all`:

- `IPv4 Address` - poprawna sieć lub `169.254.x.x`;
- `Subnet Mask` - maska prawidłowa;
- `Default Gateway` — adres rutera;
- `DNS Servers` - zgodnie z wymaganiami arkusza;
- `DHCP Enabled` — Tak/Nie odpowiada zadaniu.

Linux:

```bash
ip a
ip r
ping -c 4 192.168.1.1
```

## 10. Co sprawdza egzaminator

Egzaminator zazwyczaj nie sprawdza, czy dobrze kliknąłeś. Sprawdza stan fizyczny i logiczny:

- kable odpowiadają schematowi i numerom portów;
- urządzenia są włączone;
- strona sterowania otwiera się z odpowiedniego komputera;
- Komputer otrzymał lub ma prawidłowy adres IP;
- przełącznik jest dostępny we właściwej zarządzającej sieci VLAN;
- VLAN-y mają prawidłową konfigurację;
- konfiguracja została zapisana, a urządzenie nie znajduje się w stanie restartu.

Złota zasada: jeśli przeglądarka nie otwiera urządzenia, nie zmieniaj wielu ustawień naraz. Kliknij **„Dlaczego się nie otwiera?”**, przeczytaj pierwszy powód i wyeliminuj go - od kabla przez adres do VLAN.
