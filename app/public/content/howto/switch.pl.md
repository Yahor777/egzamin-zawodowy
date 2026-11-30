# Przełącznik TP-Link SG108E: adres zarządzania i VLAN

Ta strona dotyczy **TP-Link TL-SG108E / Easy Smart**. W szkole ZSE Rzeszów stoi **TP-Link JetStream T2500G-10TS**; jest opisany w `switch-t2500g`. Ich menu i logika VLAN są różne.

Wybór sprzętu: **Ustawienia → Sprzęt w symulatorach** → **„TP-Link: WR840N + SG108E”** lub **„Jak w mojej szkole: DrayTek + TP-Link T2500G”**. Wybór wpływa na nowe próby; rozpoczęte zadanie należy rozpocząć od nowa.

## 1. Co to jest sieć VLAN i adres zarządzania

```
                    ┌────────────┐
                    │   RUTER    │
                    └────────────┘
                          │ trunk: VLAN 10+20 tagged
                          │
                    ┌────────────┐
       management   │  PRZEŁĄCZNIK │
       192.168.16.2 └────────────┘
                     │           │
             access VLAN10   access VLAN20
             PVID 10         PVID 20
                     │           │
                    PC1         PC2
```

Wyjaśnienie bez „magii sieci”:

- **VLAN** to sposób na podzielenie jednego fizycznego przełącznika na kilka oddzielnych sieci. Komputer z sieci VLAN 10 nie widzi bezpośrednio komputera z sieci VLAN 20.
- **Untagged** — port access (dostępowy) dla zwykłego komputera. Komputer nie wie nic o sieciach VLAN; sam przełącznik przypisuje swoje ramki do jednej sieci VLAN.
- **Tagged** — port trunk (magistralowy) do rutera lub innego przełącznika. Jeden kabel przenosi ramki kilku sieci VLAN, każda tagowana jako 802.1Q.
- **Not Member** — port w ogóle nie należy do tego VLAN.
- **PVID** — „domyślny VLAN” dla przychodzących ramek bez znacznika. Dla portu access zasada jest prosta: **PVID = numer jego VLAN**.
- **Management IP** — adres strony internetowej przełącznika. Nie rozpowszechnia Internetu i nie jest bramą dla komputerów.
- **DHCP pool** — zakres adresów, ale SG108E nie ma serwera DHCP: sam niczego nie przydziela.
- **WAN/NAT** - funkcje rutera, a nie przełącznika. SG108E pracuje na drugim poziomie i nie wykonuje NAT.
- **Trasa statyczna** jest zwykle kwestią rutera, a nie tego przełącznika.
- **SSID/WPA2** — parametry rutera/punktu dostępowego Wi-Fi, a nie SG108E.

Fabrycznie SG108E: adres `192.168.0.1`, login i hasło `admin` / `admin`, wszystkie porty w VLAN 1. Nie ma serwera DHCP, więc komputerowi trzeba tymczasowo nadać statyczny adres, np. `192.168.0.10/24`.

## 2. System → System Info — tylko do sprawdzenia

Ścieżka: **System → System Info**.

Tabela pokazuje:

| Pole | Co to jest |
|---|---|
| **Device Description** | model przełącznika |
| **MAC Address** | adres fizyczny |
| **IP Address** | aktualny adres zarządzania |
| **Subnet Mask** | maska tego adresu |
| **Default Gateway** | brama zarządzania |
| **Firmware Version** | wersja oprogramowania |
| **Hardware Version** | wersja sprzętu |

To tutaj przychodzisz po skonfigurowaniu, aby sprawdzić, czy adres rzeczywiście się zmienił.

## 3. Adres zarządzania — System → IP Setting

Ścieżka: **System → IP Setting**.

| Pole | Co robi | Co wpisać w typowym zadaniu | Częsty błąd |
|---|---|---|---|
| **DHCP Setting** | czy przyjąć adres automatycznie | zwykle **Disable** | włączenie DHCP, gdy nie ma serwera DHCP |
| **IP Address** | adres zarządzania przełącznikiem | na przykład `192.168.16.2` | pozostawienie fabrycznego `192.168.0.1` |
| **Subnet Mask** | maska zarządzania | na przykład `255.255.255.0` | nieprzeliczenie prefiksu `/24` |
| **Default Gateway** | brama przełącznika | zwykle adres LAN rutera, na przykład `192.168.16.1` | wpisanie adresu samego przełącznika |

Po **Apply** stara strona zawiesza się – jest to normalne. Otwórz nowy adres. Komputer musi znajdować się w tej samej podsieci i we właściwej sieci VLAN.

Przykład: w arkuszu „przełącznik należy przypisać adres `192.168.16.2/24`, bramę `192.168.16.1`”:

```
DHCP Setting:      Disable
IP Address:        192.168.16.2
Subnet Mask:       255.255.255.0
Default Gateway:   192.168.16.1
```

## 4. System → User Account — hasło administratora

| Pole | Co wpisać | Ograniczenie/Błąd |
|---|---|---|
| **New Username** | zwykle `admin` | 1–16 znaków: litery, cyfry, `_` |
| **Current Password** | aktualne hasło | fabrycznie `admin` |
| **New Password** | nowe hasło z zadania | 6–16 znaków, bez spacji |
| **Confirm Password** | powtórz nowe hasło | musi pasować |

Po **Apply** przełącznik przechodzi do strony logowania. Zaloguj się przy użyciu nowych danych i dopiero wtedy kontynuuj.

## 5. Switching → Port Setting — włączanie portów

Ścieżka: **Switching → Port Setting**.

Tabela dla każdego portu:

| Kolumna | Co robi | Co robić |
|---|---|---|
| **Port** | numer portu | sprawdź z kablem na schemacie |
| **Status** | czy port jest włączony | **Enable**; **Disable** tylko w razie potrzeby |
| **Speed/Duplex** | prędkość i dupleks | w symulatorze `Auto` |
| **Flow Control** | kontrola przepływu | w symulatorze `Off` |
| **Link Status** | czy jest link |  `1000M Full` / `100M Full` - podłączony;  `Link Down` - nie |

Wyłączony port nie przesyła ramek. Jeśli urządzenie nie „otwiera się” na stole, sprawdź, czy port nie jest wyłączony.

## 6. 802.1Q VLAN — główna strona egzaminu

### 6.1. Prawidłowa kolejność

Nie zaczynaj od PVID. Kolejność jest następująca:

1. **VLAN → 802.1Q VLAN**.
2. W bloku **802.1Q VLAN Configuration** wybierz **Enable** → **Apply**.
3. W bloku **Create / Modify VLAN** wpisz VLAN ID, nazwę i przydziel porty.
4. Kliknij **Add/Modify**.
5. Powtórz tę czynność dla każdej sieci VLAN.
6. Następnie otwórz **VLAN → 802.1Q PVID Setting** i ustaw porty dostępu PVID.
7. Sprawdź tabelę.

### 6.2. Pola bloku 802.1Q VLAN Configuration

| Pole | Co robi |
|---|---|
| **802.1Q VLAN Configuration** | tryb tagowanych VLAN; **Enable** włącza, **Disable** wyłącza |

### 6.3. Pola bloku Create / Modify VLAN

| Pole | Co robi | Co wpisać | Częsty błąd |
|---|---|---|---|
| **VLAN ID** | Numer VLAN | liczba z arkusza, 1–4094 | literówka w numerze |
| **VLAN Name** | nazwa VLAN | na przykład `pracownicy`; dowolna, jeśli arkusz nie podaje | znaki specjalne `< > " ' &` |
| **Untagged** | port dostępu | komputer/serwer/punkt dostępowy bez obsługi VLAN | ustawienie Untagged na porcie do rutera |
| **Tagged** | port trunk | port do rutera lub innego przełącznika | ustawienie Tagged na porcie zwykłego komputera |
| **Not Member** | port nie jest uwzględniony w sieci VLAN | wszystkie dodatkowe porty | pozostawienie portu access członkiem VLAN 1 i jednocześnie nowego VLAN |

Przyciski linii **Select All** przypisują wybraną wartość do wszystkich portów – jest to niebezpieczne, łatwo dotknąć niewłaściwych. Porty lepiej oznaczyć ręcznie według schematu.

### 6.4. VLAN Table

Kolumny:

| Kolumna | Jak czytać |
|---|---|
| **VLAN ID** | Numer VLAN |
| **VLAN Name** | nazwa |
| **Member Ports** | wszystkie porty należące do VLAN |
| **Tagged Ports** | porty trunk |
| **Untagged Ports** | porty access |
| **Operation** |  `Edit` — przenosi do formularza; `Delete` — usuwa VLAN poza VLAN 1 |

Przykład. Zadanie: „porty 1–3 w VLAN 10 bez tagowania, port 8 z tagowaniem”:

```
802.1Q VLAN Configuration: Enable → Apply
VLAN ID: 10
VLAN Name: vlan10
Port 1: Untagged
Port 2: Untagged
Port 3: Untagged
Port 8: Tagged
odpoczynek: Not Member
→ Add/Modify
```

Następnie usuń porty 1–3 z sieci VLAN 1: otwórz sieć VLAN 1 za pomocą **Edit**, dla portów 1–3 wybierz **Not Member**, **Add/Modify**. W przeciwnym razie łatwo jest uzyskać nieprawidłowe identyfikatory PVID/członkostwa.

## 7. VLAN → 802.1Q PVID Setting

Ścieżka: **VLAN → 802.1Q PVID Setting**.

| Pole/kolumna | Co robi | Co robić |
|---|---|---|
| **PVID** | VLAN przychodzących nietagowanych ramek | dla portu dostępowego - jego identyfikator VLAN |
| **Select** | jakie porty zmieniamy | zaznacz wymagane porty |
| **Port** | numer portu | sprawdź według schematu |
| **PVID** (w tabeli) | aktualna wartość | po Apply powinna być wymagana |
| **Untagged in VLAN** | gdzie port jest access | musi pasować do PVID |
| **Select All** / **Unselect All** | zaznacz/odznacz wszystkie porty | ostrożnie, nie zmieniaj przypadkiem trunka |

Dla powyższego przykładu: wybierz porty 1–3, wpisz PVID `10`, kliknij **Apply**. Na porcie trunk 8 PVID zwykle zostaje `1`.

Prosta zasada:

```
port access: Untagged w VLAN X + PVID X
port trunk:  Tagged w potrzebnych VLAN, PVID zwykle 1
```

## 8. Monitoring — sprawdzanie kabli i mirroringu

### 8.1. Monitoring → Port Statistics

Liczniki `TxGoodPkt`, `TxBadPkt`, `RxGoodPkt`, `RxBadPkt`. Służy do zrozumienia, czy ruch w ogóle przepływa przez port.

### 8.2. Monitoring → Cable Test

Wynik:

| Wynik | Co robi |
|---|---|
| **Normal** | kabel jest w porządku |
| **Open** | przerwa lub kabel nie jest podłączony |
| **Short** | zwarcie pary |

### 8.3. Monitoring → Port Mirror

Pola:

| Pole | Co robi |
|---|---|
| **Port Mirror Status** | czy mirroring jest włączony |
| **Mirroring Port** | port, na który trafia kopia ruchu (analizator/Wireshark) |
| **Direction** | **Ingress** - przychodzące, **Egress** - wychodzące, **Ingress and Egress** - oba |
| **Mirrored Port** | porty, które monitorujemy |

Mirroring Port nie może być jednocześnie Mirrored Port.

### 8.4. Monitoring → Loop Prevention

Ochrona pętli: Jeśli kable przypadkowo połączą przełącznik ze sobą, port może zostać zablokowany. Nie używaj go na egzaminie, jeśli nie jest to wymagane.

## 9. Pozostałe strony menu — czym są i czy są potrzebne

- **System → Backup and Restore** — zapisywanie i przywracanie konfiguracji za pomocą pliku.
- **System → System Reboot** - ponowne uruchomienie.
- **System → System Reset** — ustawienia fabryczne: `192.168.0.1/24`, `admin/admin`, wszystkie porty VLAN 1.
- **System → Firmware Upgrade** - oprogramowanie, nie aktualizuje się w trakcie egzaminu.
- **Switching → IGMP Snooping** - multicast tylko do abonentów, np. IPTV.
- **Switching → LAG** – łączenie portów w jeden kanał logiczny.
- **VLAN → MTU VLAN** i **Port Based VLAN** to proste alternatywy dla VLAN; nie można ich używać jednocześnie ze standardem 802.1Q. Gdy w arkuszu jest tagged/untagged, potrzebny jest właśnie 802.1Q.
- **QoS** — priorytety i szybkość, zwykle niepotrzebne.

## 10. Częste błędy i dokładne komunikaty symulatora

| Komunikat | Dlaczego | Jak naprawić |
|---|---|---|
|  `Invalid IP address.` | adres inny niż IPv4 | cztery liczby od 0 do 255 z kropkami |
|  `Invalid subnet mask.` | zła maska ​​| przelicz poprawnie prefiks |
|  `The IP address is not a valid host address for this subnet mask.` | adres sieciowy lub rozgłoszeniowy | wybierz adres hosta |
|  `Invalid default gateway.` | brama nie jest IPv4 | sprawdź adres rutera |
|  `The default gateway must be in the same subnet as the IP address.` | brama z innej sieci | brama i adres IP zarządzania muszą znajdować się w tej samej podsieci |
|  `The default gateway cannot be the same as the IP address.` | brama równa się adresowi przełącznika | brama to ruter, a nie przełącznik |
|  `The user name must be 1–16 characters (letters, digits, underscore).` | nieprawidłowa nazwa | tylko łacina / cyfry / `_` |
|  `The old password is incorrect.` | aktualne hasło jest nieprawidłowe | fabryczne `admin` albo twoje nowe |
|  `Please enter the new password.` | nazwa się nie zmieniła, a nowe hasło jest puste | wprowadź nowe hasło |
|  `Please enable 802.1Q VLAN first.` | VLAN tworzony przed włączeniem 802.1Q | Enable → Apply u góry strony |
|  `Invalid VLAN ID. The valid range is 1–4094.` | zły numer | 1–4094 |
|  `Invalid VLAN name (max. 32 characters, no special characters < > " ' &).` | nieprawidłowa nazwa | krótka nazwa bez znaków specjalnych |
|  `The maximum number of VLANs (32) has been reached.` | za dużo sieci VLAN | usuń niepotrzebne |
|  `Please select at least one port.` | nie zaznaczono portu | zaznacz checkbox Select |
|  `Invalid PVID. The valid range is 1–4094.` | nieprawidłowy PVID | 1–4094 |
|  `VLAN N does not exist. Please create it first (VLAN → 802.1Q VLAN).` | PVID wskazuje na nieistniejącą sieć VLAN | najpierw utwórz sieć VLAN |
|  `Please select at least one mirrored port.` | brak źródła w Port Mirror | wybierz Mirrored Port |
|  `The mirroring port cannot be a mirrored port at the same time.` | ten sam port źródłowy i docelowy | wybierz różne porty |

Symulator wyświetla również żółte monity, jeśli konfiguracja jest podejrzana:

- `Port N is not a member of any VLAN.` — port nie należy nigdzie;
- `Port N is an untagged member of more than one VLAN (...)` — port access w kilku VLAN naraz;
- `Port N: PVID X refers to a VLAN that does not exist.` — PVID bez utworzonego VLAN;
- `Port N: PVID is X, but the port is an untagged member of VLAN Y.` — PVID i untagged się nie zgadzają.

Nie zawsze jest to „błąd zapisu”, ale na egzaminie prawie zawsze oznacza nieprawidłową konfigurację.

## 11. Jak sprawdzić i czego szuka egzaminator

Na komputerze:

```powershell
ipconfig /all
ping 192.168.16.2
```

Przed `ping` upewnij się, że komputer:

1. znajduje się w porcie żądanej sieci VLAN;
2. ma adres z tej samej podsieci co IP zarządzania;
3. fizycznie połączone kablem.

Egzaminator zazwyczaj sprawdza:

- **System → System Info** — adres, maska, brama;
- **VLAN → 802.1Q VLAN → VLAN Table** — porty tagowane/nietagowane;
- **VLAN → 802.1Q PVID Setting** — PVID każdego portu dostępowego;
- rzeczywista łączność między urządzeniami w różnych VLAN przez ruter;
- czy po zmianie adresu potrafisz szybko zalogować się do interfejsu

Najczęstszy łańcuch błędów: utworzono VLAN → zapomniano włączyć 802.1Q → zapomniano o PVID → utracono dostęp do przełącznika. Dlatego zaczynaj konfigurację od portu, do którego podłączony jest komputer, tylko wtedy, gdy wiesz, jak wrócić do zarządzania.
