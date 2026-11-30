# Ruter: Wi-Fi, przekierowanie portów, trasy i hasło

Są tu dwie części:

- **TP-Link TL-WR840N** - wersja domowa w symulatorze;
- **DrayTek Vigor2927** - ruter laboratorium szkolnego ZSE Rzeszów.

Wybór sprzętu: **Ustawienia → Sprzęt w symulatorach** → **„TP-Link: WR840N + SG108E”** lub **„Jak w mojej szkole: DrayTek + TP-Link T2500G”**. Przełączenie nie ma wpływu na już rozpoczętą próbę – zadanie należy rozpocząć od nowa.

## 1. Pojęcia w prostych słowach

```
                Internet
                   │
             WAN 100.100.100.9
             ┌────────────┐
             │   RUTER    │ LAN 192.168.16.1/24
             └────────────┘
                │       │
          kabel/LAN   Wi-Fi
                │       │
              PC1     laptop
```

- **SSID** — nazwa sieci Wi-Fi, na przykład `EGZAMIN_05`. Wielkość liter ma znaczenie: `Egzamin_05` i `EGZAMIN_05` to różne sieci.
- **WPA2-PSK** — wejście do Wi-Fi z jednym wspólnym hasłem. **AES** — nowoczesne szyfrowanie; TKIP nie wybieraj na egzaminie bez wyraźnego wymagania.
- **Sieć ukryta** – ruter nie rozgłasza SSID. Klient musi ręcznie wprowadzić dokładną nazwę sieci.
- **NAT** - ruter tłumaczy prywatne adresy LAN na zewnętrzny adres WAN.
- **Przekierowanie portów** jest operacją odwrotną do NAT: połączenie przychodzące z zewnątrz do portu rutera jest przekierowywane do określonego komputera w sieci LAN.
- **Trasa statyczna** — wpis „żeby dostać się do sieci X, wyślij pakiety do bramy Y”.
- **VLAN** to osobna sieć logiczna. Na ruterze port trunku jest tagowany jako **Tagged**, a port dostępowy jako **Untagged**; PVID jest ważny na przełączniku.
- **Management IP** — adres, pod którym otwiera się panel urządzenia. W przypadku rutera jest to jego adres LAN.

## 2. Wi‑Fi — Wireless

### 2.1. Wireless → Wireless Settings

Ścieżka: **Wireless → Wireless Settings**.

| Pole | Co robi | Co wpisać w typowym zadaniu | Częsty błąd |
|---|---|---|---|
| **Wireless Network Name** | SSID | dokładnie jak w arkuszu, z rejestrem | inna nazwa przez autokorektę telefonu |
| **Region** | kraj dla radia | w symulatorze `Poland`, tylko do odczytu | szukanie tu SSID |
| **Mode** | Standardy Wi-Fi | zwykle `11bgn mixed` | wybranie `11n only` — stary klient się nie połączy |
| **Channel Width** | szerokość kanału | zwykle `Automatic` / `20MHz` | ustawienie `40MHz` bez wymagania |
| **Channel** | numer kanału | „kanał = numer stanowiska” → np. `5` | zostawienie `Auto`, gdy wymagany jest konkretny kanał |
| **Enable Wireless Router Radio** | czy radio jest włączone | włączone; wyłącz tylko gdy arkusz każe nie używać Wi-Fi | ustawienie SSID przy wyłączonym radiu |
| **Enable SSID Broadcast** | czy sieć jest widoczna na liście | odznacz, gdy „sieć ukryta / nierozgłaszana” | mylenie: ukryta sieć nadal wymaga hasła |
| **Enable WDS Bridging** | most między punktami dostępowymi | zwykle wyłączone | włączenie przez przypadek |

Po zmianach - **Save**.

### 2.2. Wireless → Wireless Security

Ścieżka: **Wireless → Wireless Security**.

| Pole | Co robi | Co wybrać | Częsty błąd |
|---|---|---|---|
| **Security** | rodzaj ochrony | **WPA/WPA2 - Personal(Recommended)** | wybranie `Disable Security` |
| **Version** | Wersja WPA | **WPA2-PSK** | zostawienie `Automatic`, gdy arkusz wymaga ściśle WPA2 |
| **Encryption** | szyfrowanie | **AES** | wybranie TKIP |
| **Wireless Password** | klucz sieciowy | hasło z arkusza, zwykle 8–63 znaki | literówka lub spacja na końcu |
| **Group Key Update Period** | okres aktualizacji klucza grupy | nie zmieniaj, zostaw `0` | przypadkowa zmiana |

Dla zadania „WPA2-PSK, AES/CCMP, hasło `egzamin05`” ustawienia są następujące:

```
Security:            WPA/WPA2 - Personal(Recommended)
Version:             WPA2-PSK
Encryption:          AES
Wireless Password:   egzamin05
```

### 2.3. Wireless → Wireless MAC Filtering i Wireless Statistics

- **Wireless → Wireless MAC Filtering** — ograniczenie według adresów MAC. W typowych arkuszach nie jest to konieczne, chyba że wyraźnie poprosisz o filtrowanie.
- **Wireless → Wireless Statistics** - lista podłączonych klientów bezprzewodowych: `MAC Address`, `Current Status`, `Received Packets`, `Sent Packets`, `SSID`. Jest to sprawdzenie, czy klient jest faktycznie podłączony do właściwej sieci.

## 3. TP-Link: przekierowanie portów — Forwarding → Virtual Servers

Zadanie brzmi tak: „przekieruj port X z interfejsu WAN na serwer Y na port Z”.

Ścieżka: **Forwarding → Virtual Servers → Add New…**, formularz **Add or Modify a Virtual Server Entry**.

| Pole | Co robi | Przykład | Częsty błąd |
|---|---|---|---|
| **Service Port** | port zewnętrzny w sieci WAN | `80` albo zakres `8000-8010` | pomylenie z portem wewnętrznym |
| **Internal Port** | port serwisowy wewnątrz sieci LAN | `80`; przy zakresie Service Port zostaw puste | wpisanie tu zakresu — symulator nie przyjmie |
| **IP Address** | serwer w sieci LAN |  `192.168.16.10` | wpisanie adresu samego rutera |
| **Protocol** | protokół |  `TCP` dla HTTP/FTP/RDP;  `UDP` w razie potrzeby;  `All` - oba | wybranie UDP dla zwykłej strony WWW |
| **Status** | czy reguła jest aktywna | **Enabled** | zapisanie ze Status Disabled |
| **Common Service Port** | słynny szablon usługi | np. `HTTP` podstawi port 80 | mylenie: wybranie szablonu nie zapisuje wpisu — trzeba Save |

Przykład: przekierowanie portu zewnętrznego `8080` na serwer `192.168.16.10:80`:

```
Service Port:    8080
Internal Port:   80
IP Address:      192.168.16.10
Protocol:        TCP
Status:          Enabled
```

Lista **Virtual Servers** zawiera `Service Port`, `Internal Port`, `IP Address`, `Protocol`, `Status`.

## 4. Trasa statyczna — Advanced Routing → Static Routing List

Ścieżka: **Advanced Routing → Static Routing List → Add New…**.

| Pole | Co robi | Co wpisać |
|---|---|---|
| **Destination Network** | adres **sieci**, a nie tylko jednego komputera | na przykład `10.0.0.64` |
| **Subnet Mask** | maska ​​tej sieci |  `/26` → `255.255.255.192` |
| **Default Gateway** | następny ruter | na przykład `10.0.0.4`; musi być osiągalny w sieci LAN lub WAN |
| **Status** | czy trasa jest aktywna | **Enabled** |

Sprawdź: **Advanced Routing → System Routing Table**. Kolumny: `Destination Network`, `Subnet Mask`, `Gateway`, `Interface`.

Częsty błąd: wpisanie adresu hosta zamiast adresu sieci. W przypadku `10.0.0.70/26` sieć to `10.0.0.64`, a nie `.70`.

## 5. TP-Link: hasło i zdalne sterowanie

### 5.1. System Tools → Password

| Pole | Co wpisać |
|---|---|
| **Old User Name** | aktualny login, fabrycznie `admin` |
| **Old Password** | aktualne hasło, fabrycznie `admin` |
| **New User Name** | zwykle zostaw `admin`, chyba że potrzebna nowa nazwa |
| **New Password** | nowe hasło z arkusza |
| **Confirm New Password** | powtórz nowe hasło |

Po zapisaniu symulator przechodzi do strony logowania — to normalne. Zaloguj się, podając nowe dane.

### 5.2. Security → Remote Management

| Pole | Co robi | Co wpisać |
|---|---|---|
| **Web Management Port** | port panelu od strony WAN | na przykład `8080` |
| **Remote Management IP Address** | kto może zarządzać |  `0.0.0.0` = wyłączone;  `255.255.255.255` = wszyscy; konkretne IP = tylko dla niego |
| **Status** | stan | tylko do odczytu; adres panelu to `http://WAN:port` |

Podczas egzaminu zdalne zarządzanie włączaj tylko na wyraźne żądanie: jest to niebezpieczne.

## 6. DrayTek Vigor2927: Wi‑Fi

Szczegółowa strona o całym DrayTeku — `draytek`; tu Wi-Fi tylko dla porównania.

### 6.1. Wireless LAN (2.4 GHz) → General Setup

| Pole | Co robi | Co robić |
|---|---|---|
| **Enable Wireless LAN** | czy radio jest włączone | włącz |
| **Mode** | Standard Wi-Fi | zwykle `Mixed(11b+11g+11n)` |
| **Channel** | kanał |  `Auto` lub `Channel N, …MHz` według zadania |
| **Enable** w linii SSID2–SSID4 | czy dodatkowa sieć jest włączona | włącz tylko wymagane SSID |
| **Active** | czy teraz działa | tylko do odczytu (`V` / `-`) |
| **SSID** | nazwa sieci | dokładna nazwa, do 31 znaków |
| **Hide SSID** | ukryta sieć | zaznacz, jeśli wymagane |
| **Isolate Member** | zakaz wzajemnego widzenia się klientów tej samej sieci | tylko na żądanie |
| **Isolate VPN** | blokowanie dostępu klienta do VPN | tylko na żądanie |
| **Mesh Sync VLAN ID** | synchronizacja mesh | nieużywane w zadaniach |
| **Schedule 1–4** | Harmonogram Wi-Fi | niedostępne w symulatorze |

### 6.2. Wireless LAN (2.4 GHz) → Security

Zakładki **SSID 1…SSID 4** konfiguruje się osobno.

| Pole | Co robi | Co wybrać |
|---|---|---|
| **SSID** | jaka sieć jest konfigurowana | tylko do odczytu |
| **Mode** | rodzaj ochrony | **WPA2/PSK** |
| **Encryption Mode** | szyfrowanie | podpowiedź interfejsu: `TKIP for WPA/AES for WPA2 and WPA3` — czyli dla WPA2 wybierz AES |
| **Pre-Shared Key(PSK)** | hasło sieciowe | 8–63 znaki |
| **Password Strength** | ocena hasła | tylko do odczytu |
| **EAPOL Key Retry** | powtórzenia wymiany kluczy | zostaw jak jest |

Ważne: jeśli włączyłeś SSID2 w **General Setup**, ale nie otworzyłeś zakładki **SSID 2** w **Security**, sieć może pozostać otwarta (`Disable`). Jest to częsta utrata punktów.

Dla 5 GHz menu jest podobne: **Wireless LAN (5 GHz) → General Setup / Security**, tylko inne tryby i kanały.

## 7. DrayTek: trasa statyczna i przekierowanie portu w skrócie

- **Routing → Static Route** → numer linii → **Enable**, **Destination IP Address**, **Subnet Mask**, **Gateway IP Address**, **Network Interface**, **OK**.
- **NAT → Port Redirection** → numer linii → **Enable**, **Service Name**, **Protocol**, **WAN Interface**, **Public Port**, **Private IP**, **Private Port**, **OK**.

Szczegółowe tabele i błędy znajdują się w `draytek`.

## 8. Częste błędy i dokładne komunikaty z symulatora

| Komunikat | Gdzie | Dlaczego | Co robić |
|---|---|---|---|
|  `The wireless network name (SSID) must be 1–32 characters long.` | Wireless Settings TP-Link | pusta lub zbyt długa nazwa | 1–32 znaki |
|  `The SSID is too long (max. 32 bytes).` | Wireless Settings TP-Link | 32 bajty, a nie 32 „widoczne” znaki; polskie litery zajmują więcej | skróć nazwę |
|  `Invalid channel.` | Wireless Settings TP-Link | kanał nie istnieje | wybierz kanał z listy |
|  `80MHz channel width is available only in a mode with 802.11ac.` | Wireless Settings TP-Link | Szerokość 80 MHz bez 802.11ac | zmień tryb lub szerokość |
|  `40MHz channel width requires 802.11n mode.` | Wireless Settings TP-Link | Szerokość 40 MHz bez 802.11n | zmień tryb lub szerokość |
|  `The wireless password must be 8–63 ASCII characters (or 64 hexadecimal characters).` | Wireless Security TP-Link | krótkie/niewłaściwe hasło | 8–63 ASCII |
|  `WEP is insecure and is not supported in 802.11n mode. Please choose WPA/WPA2 - Personal.` | Wireless Security TP-Link | wybrano WEP | wybierz WPA2-PSK |
|  `WPA/WPA2 - Enterprise requires a RADIUS server, which is not available here. Please choose WPA/WPA2 - Personal.` | Wireless Security TP-Link | wybrano Enterprise | wybierz Personal |
|  `Invalid service port. Use a port (1–65535) or a range, e.g. 8000-8010.` | Virtual Servers TP-Link | zły port zewnętrzny | pojedynczy port albo zakres |
|  `Invalid internal port (1–65535).` | Virtual Servers TP-Link | zły port wewnętrzny | numer 1–65535 |
|  `The internal port must be empty when the service port is a range.` | Virtual Servers TP-Link | przy zakresie Service Port wpisano Internal Port | zostaw Internal Port puste |
|  `The IP address must be a host in the LAN subnet (...)` | Virtual Servers TP-Link | serwer nie z sieci LAN | sprawdź serwer IP i ruter LAN |
|  `The service port conflicts with an existing entry.` | Virtual Servers TP-Link | port jest już zajęty przez regułę | zmień lub usuń starą regułę |
|  `The destination network does not match the subnet mask (network address would be ...).` | Static Routing TP-Link | wpisano hosta zamiast sieci | oblicz adres sieci |
|  `The default gateway must be in the same subnet as the LAN or WAN IP address of the ruter.` | Static Routing TP-Link | następny ruter nie jest bezpośrednio osiągalny | podaj bramę z sieci LAN lub WAN |
|  `This entry already exists.` | Static Routing TP-Link | taka trasa już istnieje | zmień stary wpis |
|  `The old user name or old password is incorrect, please input again.` | Password TP-Link | nieprawidłowe stare dane | fabrycznie `admin` / `admin`, jeśli nie zmieniano |
|  `The new password and the confirmed password do not match.` | Password TP-Link | literówka w powtórzeniu | wpisz to samo |
|  `Invalid port. The valid range is 1–65535.` | Remote Management TP-Link | port poza zasięgiem | na przykład `8080` |
|  `SSID1: the name must be 1 ~ 31 characters.` | General Setup DrayTek | pusty lub zbyt długi identyfikator SSID | 1–31 znaków |
|  `SSID 2: the Pre-Shared Key must be 8 ~ 63 ASCII characters (or 64 hexadecimal digits).` | Security DrayTek | zły klucz konkretnego SSID | otwórz właściwą zakładkę SSID i popraw hasło |

## 9. Jak sprawdzić i czego szuka egzaminator

Na komputerze/laptopie:

```powershell
ipconfig /all
ping 192.168.16.1
```

W przypadku Wi-Fi w symulatorze ważne jest:

1. Nazwa sieci jest dokładnie dopasowana.
2. Sieć nie jest ukryta, chyba że jest to wymagane; jeśli jest ukryta, klient łączy się, ręcznie wpisując SSID.
3. Hasło WPA2 zostało zaakceptowane.
4. Klient pojawił się w **Wireless Statistics**.

Egzaminator zwykle otwiera:

- **Wireless Settings** — SSID, kanał, radio, transmisja;
- **Wireless Security** - WPA2-PSK, AES, hasło;
- **Virtual Servers** — port, adres IP serwera, protokół, włączone;
- **Static Routing List / System Routing Table** - sieć, maska, brama, włączone;
- następnie sprawdza łączność albo dostęp do usługi z klienta.

Nie pokazuj egzaminatorowi niedokończonego formularza: najpierw **Save/OK**, potem zgłoś.
