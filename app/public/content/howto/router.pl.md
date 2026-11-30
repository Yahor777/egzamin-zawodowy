# Ruter: WAN, LAN, DHCP, VLAN, redundancja

Ta strona dotyczy **TP-Link TL-WR840N** w symulatorze. W szkole ZSE Rzeszów w klasach pracuje **DrayTek Vigor2927**: ma on inne menu, jest to szczegółowo opisane na stronie „DrayTek Vigor2927” (`draytek`).

Przełączanie sprzętu: **Ustawienia → Sprzęt w symulatorach** → przycisk **„TP-Link: WR840N + SG108E”** lub **„Jak w mojej szkole: DrayTek + TP-Link T2500G”**. Wybór dotyczy **nowych** prób; zadanie, które zostało już rozpoczęte, należy zresetować za pomocą przycisku „Uruchom ponownie”.

## 1. Najpierw zrozum, co konfigurujemy

Typowy schemat z arkusza CKE:

```
                 Internet / dostawca
                         │
                  100.100.100.1
                         │
             WAN 100.100.100.9/28
                ┌────────────────┐
                │     RUTER      │  LAN 192.168.16.1/24
                └────────────────┘
                         │
                ┌────────────────┐
                │  PRZEŁĄCZNIK   │  192.168.16.2/24
                └────────────────┘
                   │          │
                PC1        serwer
           DHCP/static   192.168.16.10
```

Krótko o słowach, które pojawiają się niemal w każdym arkuszu:

- **WAN** - port rutera „na zewnątrz”, do dostawcy lub innej sieci. Ma własny adres IP, maskę, bramę i DNS.
- **NAT** - ruter zastępuje prywatne adresy LAN swoim adresem WAN. Dzięki temu wiele komputerów uzyskuje dostęp do świata zewnętrznego poprzez jeden adres zewnętrzny.
- **LAN** — sieć wewnętrzna. **IP Address** na stronie LAN to adres samego rutera i jednocześnie bramy komputera.
- **DHCP pool** – zakres adresów, które ruter przydziela automatycznie, np. `192.168.16.20–192.168.16.50`. Adres rutera nie powinien znajdować się w puli.
- **Trasa statyczna** — ręczna instrukcja „sieć X szukaj przez bramę Y”.”
- **SSID** — nazwa sieci Wi-Fi. **WPA2-PSK + AES** to zwykły domowy sposób zabezpieczenia jednym hasłem.
- **VLAN** - kilka sieci logicznych w obrębie tych samych kabli. **Untagged/access** — port urządzenia końcowego, ramki bez znacznika. **Tagged/trunk** – port pomiędzy ruterem a przełącznikiem, ramki posiadają znacznik VLAN. **PVID** - VLAN, do którego wpadają przychodzące ramki bez znacznika.
- **Management IP** – adres, pod którym otwiera się strona internetowa urządzenia. W przypadku rutera jest to adres LAN, w przypadku przełącznika jest to oddzielny adres zarządzający.

Po zmianie dowolnej strony TP-Link kliknij **Save**. Jeśli wartości „nie miały zastosowania”, najczęściej po prostu nie kliknęło się Save.

## 2. WAN — Network → WAN — adres zewnętrzny

Otwiera: **Network → WAN**.

| Pole | Co robi | Co wpisać w typowym zadaniu | Częsty błąd |
|---|---|---|---|
| **WAN Connection Type** | sposób połączenia z dostawcą | **Static IP**, jeśli adres jest podany w arkuszu; **Dynamic IP**, jeśli „konfiguracja automatyczna”; **PPPoE**, jeśli podany jest login i hasło dostawcy | wybór Dynamic IP, chociaż adres jest wyraźnie podany w zadaniu |
| **IP Address** | adres zewnętrzny rutera | na przykład `100.100.100.9` | wpisanie adresu sieci `.0` albo rozgłoszeniowego `.15` |
| **Subnet Mask** | Maska sieci WAN | przelicz prefiks: `/28` → `255.255.255.240` | zostawienie `255.255.255.0`, bo „tak było” |
| **Default Gateway** | brama dostawcy | na przykład `100.100.100.1` | wpisanie adresu LAN rutera |
| **MTU Size (in bytes)** | rozmiar ramki | nie zmieniaj, zostaw `1500` | zmiana „dla szybkości” bez potrzeby |
| **Primary DNS** | pierwszy DNS | DNS z arkusza, na przykład `4.4.4.4` | zamiana Primary i Secondary miejscami |
| **Secondary DNS** | rezerwowy DNS | drugi DNS, jeśli został podany | wpisanie `0.0.0.0`, gdy w arkuszu są dwa serwery |
| **Use These DNS Servers** | ręcznie skonfigurowany DNS dla dynamicznego adresu IP | włącz tylko wtedy, gdy zadanie żąda DNS z automatycznym adresem | włączenie i pominięcie adresów |
| **PPP Username** | Logowanie PPPoE | login z arkusza | wpisanie go w pole hasła Wi-Fi |
| **Password** | Hasło PPPoE | hasło z arkusza | zbędna spacja na końcu |
| **Confirm Password** | powtórz hasło PPPoE | to samo hasło | literówka w drugim polu |
| **Secondary Connection** | połączenie zapasowe | nieużywany w symulatorze | szukanie tu statycznego IP |
| **Wan Connection Mode** | tryb utrzymania połączenia PPPoE | pozostaw jako domyślne | zmarnowanie czasu na egzaminie |

Jeśli wybierzesz **L2TP/Russia L2TP** lub **PPTP/Russia PPTP**, symulator szczerze raportuje: `This connection type is not available in the simulator — choose Dynamic IP, Static IP or PPPoE.`

### Przykład statycznego adresu IP

W arkuszu: „Adresy interfejsu IP WAN `100.100.100.9/28`, brama `100.100.100.1`, DNS `4.4.4.4`”.

Wpisz:

```
WAN Connection Type: Static IP
IP Address:         100.100.100.9
Subnet Mask:        255.255.255.240     (/28)
Default Gateway:    100.100.100.1
Primary DNS:        4.4.4.4
Secondary DNS:      0.0.0.0 lub drugi DNS z prześcieradła
```

## 3. LAN — Network → LAN — wewnętrzny adres rutera

Otwiera: **Network → LAN**.

| Pole | Co robi | Co wpisać | Częsty błąd |
|---|---|---|---|
| **MAC Address** | adres fizyczny rutera LAN | tylko do odczytu | próba zmiany |
| **IP Address** | adres rutera w sieci lokalnej, znany również jako brama komputera | na przykład `192.168.16.1` | wprowadź adres z sieci WAN |
| **Subnet Mask** | Maska LAN | na przykład `255.255.255.0` | wybranie z listy niewłaściwej maski |
| **Custom Mask** | maska ​​ręczna, jeśli niestandardowa | na przykład `255.255.255.192` dla `/26` | zapomnienie przeliczenia `/26` na maskę dziesiętną |

Po **Save** pojawia się pytanie: `Modification of LAN Settings will result in the rebooting of this device, OK?` Następnie pojawia się komunikat: `The LAN settings have been changed. The ruter is rebooting, please wait…`

Co dalej:

1. Stary adres strony już się nie otwiera – jest to normalne.
2. Komputer z DHCP: `ipconfig /release`, następnie `ipconfig /renew`.
3. Komputer z adresem statycznym: ustaw adres z nowej sieci.
4. Otwórz ruter pod **nowym** adresem.
5. Sprawdź DHCP: symulator przenosi pulę do nowej sieci, ale lista może wymagać innego zakresu.

## 4. DHCP — DHCP → DHCP Settings — automatyczne przydzielanie adresów

DHCP odpowiada na pytanie komputera „podaj adres”. Klient otrzymuje adres IP, maskę, bramę i DNS.

| Pole | Co robi | Co wpisać w typowym zadaniu | Częsty błąd |
|---|---|---|---|
| **DHCP Server** | czy serwer jest włączony | **Enable** lub **Disable** ściśle według arkusza | zostawienie Enable, gdy w arkuszu „serwer DHCP wyłączony” |
| **Start IP Address** | adres pierwszej puli | na przykład `192.168.16.20` | wpisanie adresu rutera `.1` |
| **End IP Address** | ostatni adres puli | na przykład `192.168.16.50` | wpisanie liczby adresów jak w DrayTeku — tu potrzebny jest koniec zakresu |
| **Address Lease Time** | czas dzierżawy | w **minutach**: 45 → `45`, 12 godzin → `720`, 24 godziny → `1440` | wpisanie sekund jak w DrayTeku |
| **Default Gateway** | brama, którą otrzyma klient | zwykle adres LAN rutera | zostawienie pustego, gdy arkusz wyraźnie wymaga bramy |
| **Default Domain** | Sufiks DNS | zwykle pusty, chyba że jest to wymagane | wpisanie tam adresu IP |
| **Primary DNS** | pierwszy DNS klientów | DNS z arkusza | ustawienie tylko na WAN i zapomnienie o klientach |
| **Secondary DNS** | zapasowy DNS klientów | drugi DNS, jeśli został podany | pomylenie z DNS samego rutera |

Przykład: „zakres `192.168.16.20 ÷ 192.168.16.50`, czas dzierżawy 45 minut”:

```
DHCP Server:         Enable
Start IP Address:    192.168.16.20
End IP Address:      192.168.16.50
Address Lease Time:  45
Default Gateway:     192.168.16.1
```

Sprawdź: **DHCP → DHCP Clients List** - tabela `Client Name`, `MAC Address`, `Assigned IP`, `Lease Time`.

## 5. Rezerwacja — DHCP → Address Reservation — zawsze ten sam adres IP

Rezerwacja wiąże adres IP z adresem MAC. Urządzenie nadal korzysta z DHCP, ale serwer za każdym razem nadaje mu ten sam adres.

1. Znajdź MAC żądanego interfejsu:
- Windows: `ipconfig /all` → linia **Adres fizyczny**;
- Linux: `ip link` lub `ip a` → `link/ether`.
2. Otwórz **DHCP → Address Reservation → Add New…**.
3. Wypełnij formularz **Add or Modify an Address Reservation Entry**:

| Pole | Co robi | Co wpisać | Częsty błąd |
|---|---|---|---|
| **MAC Address** | adres fizyczny urządzenia |  `08-00-27-AA-BB-CC` lub przez dwukropki - symulator normalizuje | wzięcie MAC innego interfejsu serwera |
| **Reserved IP Address** | przypięty adres IP | adres z podsieci LAN, zwykle w puli | zarezerwowanie adresu rutera |
| **Description** | komentarz | opcjonalne | mylenie z nazwą DNS |
| **Status** | czy wpis jest aktywny | **Enabled** | zapisanie ze Status Disabled |

4. **Save**. Symulator pisze: `Settings saved successfully. The changes will take effect after the ruter reboots.`
5. Na kliencie zaktualizuj dzierżawę: `ipconfig /release`, następnie `ipconfig /renew`. W systemie Linux możesz ponownie podłączyć interfejs lub uruchomić `sudo netplan apply`.

Sprawdź: klient otrzymał dokładnie zarezerwowany adres, a na **DHCP Clients List** widoczny jest prawidłowy adres MAC.

## 6. Network → 802.1Q VLAN i VLAN Interfaces

Jest to konieczne, gdy arkusz zawiera „VLAN o ID…”, „port… z tagowaniem”, „ruting między sieciami VLAN”.

### 6.1. Network → 802.1Q VLAN

Najpierw ustawienia globalne:

| Pole | Co robi | Co robić |
|---|---|---|
| **802.1Q VLAN** | czy na ruterze włączone są sieci VLAN | **Enable** |
| **Inter-VLAN Routing** | czy ruter może trasować pomiędzy sieciami VLAN | włącz, jeśli wymagane jest „ruting między sieciami VLAN” |

Następnie **Add New…** → **Add or Modify a VLAN Entry**:

| Pole | Co robi | Co wpisać |
|---|---|---|
| **VLAN ID** | Numer VLAN | numer z arkusza, np. `10` |
| **VLAN Name** | krótka nazwa | na przykład `VLAN10` |
| **Port 1…Port 4** | rola każdego portu LAN | **Not member** – nie uczestniczy; **Tagged (trunk)** — do przełącznika/innego rutera; **Untagged (access)** - do komputera lub serwera |

W tabeli **VLAN List** skróty są następujące: `T` = tagowane, `U` = nietagowane, `–` = nie jest członkiem.

Ważne: TP-Link w tym symulatorze może mieć port **nietagowany tylko w jednej sieci VLAN**. Jeżeli w nowej sieci VLAN uczynisz ją nietagowaną, zostanie ona automatycznie usunięta z członkostwa nietagowanego w starej sieci. Jako port trunk wybierz **Tagged**.

### 6.2. Network → VLAN Interfaces

Sama sieć VLAN jest jedynie „odrębną siecią drugiego poziomu”. Aby ruter mógł być bramą w tej sieci, potrzebny jest interfejs.

**Add New…** → **Add or Modify a VLAN Interface**:

| Pole | Co robi | Co wpisać |
|---|---|---|
| **VLAN ID** | do której sieci VLAN należy interfejs | istniejąca sieć VLAN, ale nie VLAN 1 |
| **IP Address** | adres rutera w tej sieci VLAN | na przykład `192.168.10.1` |
| **Subnet Mask** | maska ​​tej sieci | na przykład `255.255.255.0` |
| **DHCP Server** | czy dystrybuować adresy w tej sieci VLAN | **Enable** jeśli jest to wymagane |
| **Start IP Address** | początek puli VLAN | na przykład `192.168.10.10` |
| **End IP Address** | koniec puli VLAN | na przykład `192.168.10.100` |
| **Address Lease Time** | czas dzierżawy | w minutach |
| **Default Gateway** | brama klienta | zwykle interfejs IP VLAN |
| **Primary DNS** | DNS klientów | z zadania |
| **Secondary DNS** | rezerwowy DNS | z zadania lub puste |

Prawidłowa kolejność:

1. Utwórz sieć VLAN w **802.1Q VLAN**.
2. Przypisz port do przełącznika **Tagged (trunk)**.
3. Utwórz interfejs w **VLAN Interfaces**.
4. Jeśli to konieczne, włącz DHCP interfejsu.
5. Włącz **Inter-VLAN Routing**, jeśli sieci VLAN muszą się widzieć.
6. Utwórz ten sam identyfikator VLAN na przełączniku i utwórz port trunk/tagowany dla rutera.

## 7. Częste błędy i dokładne komunikaty z symulatora

| Komunikat symulatora | Dlaczego | Jak naprawić |
|---|---|---|
|  `Invalid IP address, please input another one.` | adres nie wygląda jak IPv4 | sprawdź cztery liczby 0–255 i kropki |
|  `Invalid subnet mask, please input another one.` | maska ​​nie jest możliwa | użyj właściwej maski prefiksa, na przykład `/28` → `255.255.255.240` |
|  `The IP address is not a valid host address for this subnet mask.` | wprowadzono adres sieciowy lub rozgłoszeniowy | weź adres hosta z zakresu |
|  `The default gateway must be in the same subnet as the WAN IP address.` | brama z innej sieci | Brama WAN musi znajdować się w tej samej sieci WAN |
|  `The default gateway cannot be the same as the WAN IP address.` | brama jest równa adresowi rutera | w arkuszu bramą jest zwykle sąsiedni adres dostawcy |
|  `The WAN IP address and the LAN IP address cannot be in the same subnet. Please change the WAN or LAN settings.` | WAN i LAN przecinają się | sieci muszą być różne |
|  `The LAN IP address and the WAN IP address cannot be in the same subnet. Please input another one.` | to samo przy zmianie LAN | zmień sieć LAN lub WAN |
|  `The start IP address cannot be greater than the end IP address.` | pula odwrócona | Start mniejszy niż End |
|  `The LAN IP address of the ruter cannot be within the address pool.` |  `.1` trafił do puli | zacznij pulę za adresem rutera |
|  `Address lease time is out of range (1 ~ 2880). Please input another time!` | dzierżawa poza zasięgiem | 1–2880 minut |
|  `Invalid MAC address. Use the format XX-XX-XX-XX-XX-XX (or XX:XX:XX:XX:XX:XX).` | błąd w MAC | 6 par znaków szesnastkowych |
|  `The reserved IP address cannot be the LAN IP address of the ruter.` | zarezerwowany adres rutera | wybierz adres hosta |
|  `This MAC address already has a reservation.` | jest już wpis | kliknij Modify na istniejącym wpisie |
|  `This IP address is already reserved for another device.` | Adres IP jest zajęty przez inną rezerwację | wybierz wolny adres lub popraw stary wpis |
|  `Invalid VLAN ID. Enter a number between 1 and 4094.` / `The VLAN ID must be between 1 and 4094.` | nieprawidłowy numer VLAN | użyj identyfikatora z arkusza z zakresu 1–4094 |
|  `Select an existing VLAN (create it first on the 802.1Q VLAN page).` | interfejs utworzony przed VLAN | najpierw utwórz sieć VLAN |
|  `The DHCP pool must be in the interface subnet (...)` | pula VLAN nie z jego sieci | przelicz podsieć interfejsu |
|  `The interface IP address cannot be within the address pool.` | adres interfejsu trafił do puli | zacznij pulę za adresem interfejsu |

## 8. Jak sprawdzić i czego szuka egzaminator

Na komputerze z systemem Windows:

```powershell
ipconfig /all
ping 192.168.16.1
```

Spójrz:

- Adres IPv4 – z żądanej podsieci lub zarezerwowany;
- Maska podsieci - odpowiada prefiksowi;
- Brama domyślna — adres LAN rutera;
- Serwery DNS - jak w arkuszu;
- `ping` bramy odpowiada.

Na samym ruterze egzaminator zwykle otwiera:

- **Status** — czy LAN, WAN, SSID i zabezpieczenia są zgodne;
- **Network → WAN / LAN** — wartości z arkusza;
- **DHCP → DHCP Settings** — włączone/wyłączone, pula i dzierżawa;
- **DHCP → DHCP Clients List** - klienci faktycznie otrzymali adresy;
- **DHCP → Address Reservation** — MAC, IP, Enabled;
- **Network → 802.1Q VLAN / VLAN Interfaces** — ID, tagowane/nietagowane, interfejsy IP;
- **System Tools → Password** - sprawdzenie przez zalogowanie się nowym hasłem.

Główna zasada: dla egzaminatora ważny jest **stan końcowy**, a nie sposób, w jaki do niego dotarłeś poprzez menu.
