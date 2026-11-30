# Przełącznik TP-Link JetStream T2500G-10TS: VLAN i Management VLAN

To zarządzalny przełącznik ze szkolnej pracowni **ZSE Rzeszów**. Zwykle pracuje w parze z ruterem **DrayTek Vigor2927** (`draytek`). Wersja domowa — SG108E — opisana jest w `switch`.

Wybór sprzętu: **Ustawienia → Sprzęt w symulatorach** → **„Jak u mnie w szkole: DrayTek + TP-Link T2500G”**. W przypadku pary domowej wybierz **„TP-Link: WR840N + SG108E”**. Przełączanie wpływa na nowe próby; rozpoczęte zadanie trzeba zresetować przyciskiem „Od nowa”.

## 1. Główna idea VLAN na T2500G

```
                  DrayTek Vigor2927
                    P2 (trunk)
                         │  VLAN 11,222,333 tagged
                         │
                ┌──────────────────┐
                │ T2500G-10TS      │
                │ management:      │
                │ 192.168.1.201    │
                └──────────────────┘
                  │       │       │
              ACCESS   ACCESS   TRUNK
              VLAN 11  VLAN 222  do innego
              PVID 11  PVID 222  przełącznik
                  │       │
                 PC1     PC2
```

Warunki:

- **VLAN** — wydzielona sieć logiczna w obrębie jednego przełącznika.
- **ACCESS** — port dla zwykłego urządzenia (komputer, drukarka, serwer). Może być nietagowany tylko w jednym VLAN. Po dodaniu portu ACCESS do VLAN T2500G sam zmienia jego **PVID** i usuwa go z pozostałych VLAN.
- **TRUNK** — port do rutera lub innego przełącznika. W dodanych VLAN ramki wychodzą ze znacznikiem (**TAG**).
- **GENERAL** - tryb elastyczny: port może być w kilku VLAN, a dla każdego VLAN wybiera się **Egress Rule** — **UNTAG** lub **TAG**. PVID nie zmienia się automatycznie.
- **PVID** — VLAN dla przychodzących ramek bez znacznika. Dla portu access: PVID = jego VLAN.
- **Management VLAN** — VLAN, w którym dostępny jest panel WWW przełącznika. Jeśli komputer nie znajduje się w tej sieci VLAN, strona nie zostanie otwarta, nawet jeśli adres IP jest prawidłowy.
- **Management IP** — adres przełącznika do konfiguracji, na przykład `192.168.0.1` lub `192.168.1.201`.
- **DHCP pool**, **WAN/NAT**, **trasa statyczna**, **SSID/WPA2** – to tematy dotyczące rutera/serwera, a nie tego przełącznika L2. T2500G w symulatorze nie przydziela DHCP i nie robi NAT.

Fabrycznie: adres `192.168.0.1/24`, login/hasło `admin` / `admin`, wszystkie porty w VLAN 1. Przełącznik nie ma DHCP: komputer musi dostać adres z rutera albo mieć statyczny `192.168.0.10/24`.

Bardzo ważne: po prawidłowej konfiguracji kliknij **Save Config** w lewym menu. W przeciwnym razie po ponownym uruchomieniu prawdziwy przełącznik utraci zmiany. W symulatorze stan jest zapisywany, ale strona **Save Config** uczciwie pokazuje, czy są niezapisane zmiany.

## 2. System → System Info

Ścieżka: **System → System Info**. Wewnątrz strony znajdują się zakładki:

- **System Summary** — obraz portów i podsumowanie;
- **Device Description** — nazwa, lokalizacja, kontakt;
- **System Time** — czas;
- **System IP** — adres zarządzania i Management VLAN;
- **System IPv6** — IPv6, zwykle nie używany w zadaniach.

### 2.1. Zakładka System Summary

Na obrazku portów zielony port = jest link. To jest pierwsze miejsce, w którym można sprawdzić kabel.

Poniżej możesz zobaczyć podstawowe informacje: `Device Name`, `Hardware Version`, `Firmware Version`, `IP Address`, `Subnet Mask`, `Default Gateway`, `MAC Address`, `Run Time`.

### 2.2. Zakładka Device Description

| Pole | Co robi | Czy jest to konieczne na egzamin |
|---|---|---|
| **Device Name** | nazwa przełącznika | tylko gdy wprost wymagana |
| **Device Location** | miejsce instalacji | zwykle nie |
| **System Contact** | kontakt administracyjny | zwykle nie |

## 3. System → System Info → System IP — adres zarządzania

Ścieżka: **System → System Info → zakładka System IP**.

| Pole | Co robi | Co wpisać | Częsty błąd |
|---|---|---|---|
| **MAC Address** | adres fizyczny | tylko do odczytu | próba zmiany |
| **IP Address Mode** | sposób uzyskania adresu | **Static IP** dla zadania | wybranie DHCP, gdy serwera DHCP nie ma |
| **Management VLAN** | VLAN zarządzania | zwykle `1`; jeśli podano Management VLAN — jej numer | wpisanie VLAN, który nie został jeszcze utworzony |
| **IP Address** | adres zarządzania | na przykład `192.168.1.201` | wpisanie adresu rutera |
| **Subnet Mask** | maska ​​| na przykład `255.255.255.0` | pozostawienie fabrycznej maski z innej sieci |
| **Default Gateway** | brama | zwykle adres LAN rutera | wpisanie adresu samego przełącznika |

Przykład: „przełącznik ma adres `192.168.1.201/24`, brama `192.168.1.10`, VLAN zarządzania 1”:

```
IP Address Mode:   Static IP
Management VLAN:   1
IP Address:        192.168.1.201
Subnet Mask:       255.255.255.0
Default Gateway:   192.168.1.10
```

Po **Apply**:

1. Stary adres przestaje się otwierać.
2. Komputer musi mieć adres z nowej podsieci.
3. Komputer musi być podłączony do portu znajdującego się w **Management VLAN**.
4. Jeśli Management VLAN nie istnieje, przełącznik nie przyjmie ustawienia.

Jeśli w zadaniu jest „VLAN 2 jako VLAN zarządzania”, najpierw utwórz VLAN 2, potem wróć tu i ustaw **Management VLAN: 2**. Następnie podłącz komputer do portu VLAN 2 - w przeciwnym razie utracisz dostęp do przełącznika.

## 4. System → User Management — hasło

Ścieżka: **System → User Management**.

Tabela **User Table** zawiera jeden wpis:

| Kolumna | Znaczenie |
|---|---|
| **Select** | wybór użytkownika |
| **User ID** | `1` |
| **User Name** | `admin` |
| **Access Level** | `Admin` |
| **Status** | `Enable` |
| **Operation** | link **Edit** |

Kliknij **Edit**. W bloku **User Config**:

| Pole | Co wpisać |
|---|---|
| **User Name** | tylko do odczytu, `admin` |
| **Access Level** | `Admin` |
| **Status** | `Enable` |
| **Password** | nowe hasło |
| **Confirm Password** | powtórzenie nowego hasła |

Po **Apply** musisz zalogować się ponownie. W symulatorze nie można utworzyć drugiego użytkownika — nie szukaj przycisku Add.

## 5. System → System Tools

Ścieżka: **System → System Tools**.

- **System Reboot** - ponowne uruchomienie z aktualnie zapisaną konfiguracją.
- **System Reset** - reset do ustawień fabrycznych: `192.168.0.1`, `admin/admin`, wszystkie porty VLAN 1.
- **Config Backup** — zapisz plik konfiguracyjny.
- **Config Restore** — załaduj plik konfiguracyjny.
- **Firmware Upgrade** — aktualizacja oprogramowania; na egzaminie niepotrzebne.

Jeśli nie klikniesz **Save Config** przed ponownym uruchomieniem, prawdziwy przełącznik załaduje starą konfigurację. Jest to również symulowane w symulatorze: niezapisane zmiany są widoczne na stronie **Save Config**.

## 6. Switching → Port → Port Config — włączanie portów

Ścieżka: **Switching → Port → zakładka Port Config**.

W górnej linii tabeli wybierz akcję dla wszystkich zaznaczonych portów:

| Pole | Co robi | Co robić |
|---|---|---|
| **Select** | zaznacz porty | wybierz tylko te, których potrzebujesz |
| **Status of the selected ports** | włącz/wyłącz | zwykle **Enable** |
| **Speed and duplex of the selected ports** | prędkość i dupleks | zwykle `Auto` |
| **Flow control of the selected ports** | kontrola przepływu | zwykle `Off` |

W wierszach tabeli możesz zobaczyć aktualne `Status`, `Speed and Duplex`, `Flow Control`, `LAG`.

Kolejność: zaznacz pole wyboru portów → wybierz wartość w górnym wierszu → **Apply**. Jeśli wyłączysz port, przestanie on przesyłać ramki, a łącze na nim zniknie.

## 7. VLAN → 802.1Q VLAN — Port Config i VLAN Config

To najważniejsza strona. Posiada dwie zakładki:

- **Port Config** — jaki to typ portu: ACCESS / GENERAL / TRUNK i jaki jest jego PVID;
- **VLAN Config** — tworzenie VLAN i przypisywanie portów.

### 7.1. Port Config — najpierw typ portu

Ścieżka: **VLAN → 802.1Q VLAN → Port Config**.

W górnej linii:

| Pole | Co robi | Co wybrać |
|---|---|---|
| **Select** | porty do których stosujemy ustawienia | zaznacz te, których potrzebujesz |
| **Link Type for the selected ports** | typ portu | ACCESS dla komputera, TRUNK dla rutera/przełącznika, GENERAL dla szczególnych przypadków |
| **PVID for the selected ports** | VLAN nietagowanych ramek | dla TRUNK/GENERAL ustawia się ręcznie; dla ACCESS zmienia się automatycznie |

Dolna tabela pokazuje porty `Link Type`, `PVID`, `VLAN` (poprzez Informacje szczegółowe/członkostwo).

Jak wybrać typ:

| Typ | Kiedy używać | Co się dzieje |
|---|---|---|
| **ACCESS** | port do komputera, serwera, drukarki | jeden VLAN nietagowany; PVID automatycznie staje się numerem tego VLAN |
| **TRUNK** | port do rutera lub innego przełącznika | VLAN są tagowane; wiele VLAN jednym kablem |
| **GENERAL** | schematy niestandardowe, np. jeden VLAN nietagowany plus tagowany | w każdym VLAN wybierasz osobno UNTAG/TAG; PVID kontrolujesz sam |

### 7.2. VLAN Config — tworzenie VLAN i członkostwa portów

Ścieżka: **VLAN → 802.1Q VLAN → VLAN Config**.

Tabela **VLAN Table** zawiera kolumny `Select`, `VLAN ID`, `Description`, `Members`, `Operation`. Przez **Create** otwiera się formularz **VLAN Create**.

| Pole/kolumna | Co robi | Co robić |
|---|---|---|
| **VLAN ID:** | Numer VLAN | numer z arkusza, 2–4094 dla nowego VLAN |
| **Description:** | nazwa/opis | do 16 znaków, na przykład `VLAN11` |
| **Select** w obszarze VLAN Members | które porty należą | zaznacz porty według schematu |
| **Link Type** | aktualny typ portu | pobrane z konfiguracji portu |
| **Egress Rule** | jak ramki opuszczają port | dla GENERAL wybierz **UNTAG** lub **TAG**; dla ACCESS/TRUNK reguła ustawia się automatycznie |
| **LAG** | kanał agregowany | zwykle `---` |

Ważne do zapamiętania:

- Po dodaniu do VLAN port ACCESS staje się **UNTAG** tylko w tym VLAN; PVID zmienia się automatycznie.
- Po dodaniu do VLAN port TRUNK staje się **TAG**.
- Port GENERAL używa tego, co wybrano w **Egress Rule**.

### 7.3. Przykład konfiguracji trunka do DrayTek

Zadanie: port 1 przełącznika łączymy z P2 rutera; tym kablem mają iść VLAN 11, 222, 333. Komputer z VLAN 11 jest na porcie 3.

1. **VLAN → 802.1Q VLAN → Port Config**:
- port 1 → **TRUNK** → Apply;
- port 3 → **ACCESS** → Apply.
2. **VLAN Config → Create**:
   - VLAN ID `11`, Description `VLAN11`;
- zaznacz porty 1 i 3;
   - Apply.
3. Utwórz VLAN `222` i `333`; zaznacz w nich tylko port 1.
4. Sprawdź szczegóły/tabelę:
- port 1: TAG w VLAN 11, 222, 333;
- port 3: UNTAG w VLAN 11, PVID 11.
5. Na DrayTeku w **LAN → VLAN** VID musi pasować do: `11`, `222`, `333`.
6. Na koniec: **Save Config**.

## 8. Save Config — obowiązkowe zakończenie

Ścieżka: lewe menu → **Save Config**.

Możliwe komunikaty:

- `There are unsaved changes. They will be lost after a reboot.` - istnieją zmiany, które nie zostały jeszcze zapisane w konfiguracji startowej.
- `The running configuration matches the startup configuration.` - wszystko jest już zapisane.
- `Operation successful. The configuration was saved.` - zapis zakończony.

Przed przystąpieniem do egzaminu zawsze otwórz **Save Config** i zapisz.

## 9. Częste błędy i dokładne komunikaty z symulatora

| Komunikat | Gdzie | Dlaczego | Jak naprawić |
|---|---|---|---|
|  `The user name or password is incorrect.` | logowanie | nieprawidłowy login/hasło | fabryczne `admin` / `admin` lub Twoje nowe hasło |
|  `The IP address is invalid.` | System IP | adres inny niż IPv4 lub nieprawidłowy host | sprawdź adres |
|  `The subnet mask is invalid.` | System IP | zła maska ​​| konwertuj prefiks na maskę |
|  `The default gateway is invalid.` | System IP | brama nie jest odpowiednia | brama z tej samej podsieci, a nie adres samego przełącznika |
|  `Management VLAN must be a number between 1 and 4094.` | System IP | zły numer | 1–4094 |
|  `VLAN N does not exist. Create the VLAN first (VLAN → 802.1Q VLAN → VLAN Config).` | System IP | Management VLAN jeszcze nie utworzony | najpierw utwórz sieć VLAN |
|  `This simulator keeps the single administrator account. Use Edit to change its password.` | User Management | próba pracy nie przez Edit | wybierz admin → Edit |
|  `Please enter the password.` | User Config | puste hasło | wprowadź hasło |
|  `The password must have 1 ~ 16 characters and no spaces.` | User Config | za długie lub ze spacją | 1–16 znaków bez spacji |
|  `The two passwords are different.` | User Config | powtórzenie nie pasuje | wpisz to samo |
|  `Please select at least one port.` | Port Config / 802.1Q VLAN | nie wybrano portów | zaznacz pole wyboru portów |
|  `PVID must be a number between 1 and 4094.` | Port Config VLAN | nieprawidłowy PVID | 1–4094 |
|  `VLAN N does not exist. Create it first (VLAN Config).` | Port Config VLAN | PVID wskazuje na nieistniejącą sieć VLAN | najpierw utwórz sieć VLAN |
|  `VLAN ID must be a number between 2 and 4094.` | VLAN Create | nieprawidłowy nowy identyfikator VLAN | dla nowej sieci VLAN użyj 2–4094 |
|  `The description may have 16 characters at most.` | VLAN Create | nazwa za długa | zmniejsz do 16 znaków |
|  `VLAN N already exists. Use Edit in the VLAN table.` | VLAN Create | VLAN został już utworzony | użyj Edytuj |
|  `VLAN N does not exist.` | VLAN Edit | edycja nieistniejącej sieci VLAN | sprawdź tabelę |
|  `Please select at least one VLAN.` | usunięcie VLAN | VLAN niezaznaczony | zaznacz pole wyboru |
|  `VLAN 1 (Default VLAN) cannot be deleted.` | usunięcie VLAN | próba usunięcia VLAN 1 | VLAN 1 zostaw |
|  `VLAN N is the Management VLAN and cannot be deleted.` | usunięcie VLAN | VLAN używany do zarządzania | najpierw zmień Management VLAN |
|  `Please select a configuration file first.` | Config Restore | nie wybrano pliku | zwykle nie jest to konieczne na egzaminie |
|  `There are unsaved changes. They will be lost after a reboot.` | Save Config | zmiany niezapisane | kliknij Save Config |

## 10. Jak sprawdzić i czego szuka egzaminator

Na komputerze:

```powershell
ipconfig /all
ping 192.168.1.201
```

Jeśli polecenie ping nie działa, sprawdź w kolejności:

1. Komputer jest fizycznie podłączony do żądanego portu.
2. Port jest włączony w **Switching → Port → Port Config**.
3. Komputer i przełącznik są w tej samej podsieci.
4. Komputer znajduje się w **Management VLAN**.
5. Na drodze nie ma trunka, do którego nie dodano wymaganego VLAN.
6. W DrayTek VID odpowiada identyfikatorowi VLAN na przełączniku.

Egzaminator zazwyczaj sprawdza:

- **System → System Info → System IP** — adres, maska, brama, zarządzanie VLAN;
- **VLAN → 802.1Q VLAN → Port Config** — ACCESS/GENERAL/TRUNK i PVID;
- **VLAN Config → VLAN Table / Detail** — które porty są w których VLAN;
- **Save Config** — czy konfiguracja jest zapisana;
- łączność komputera z ruterem/serwerem przez właściwy VLAN.

Najczęstszy błąd w T2500G: port ACCESS trafił do innego VLAN i dostęp do zarządzania zniknął, bo Management VLAN zostało `1`. Dlatego przed zmianą VLAN zawsze odpowiedz sobie: „na którym porcie stoi mój komputer i w którym VLAN będzie zarządzanie?”
