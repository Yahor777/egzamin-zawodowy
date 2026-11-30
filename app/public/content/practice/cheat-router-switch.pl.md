# Ściąga: ruter + przełącznik (TP-Link i sprzęt szkolny)

To krótka, robocza ściąga do typowego arkusza CKE. Pełne wyjaśnienia — w działach „Ruter”, „Wi‑Fi”, „Przełącznik SG108E”, „Przełącznik T2500G”, „DrayTek”, „Podsieci”, „Stanowisko”.

Sprzęt zmienia się w **Ustawienia → Sprzęt w symulatorach**:

- **TP-Link: WR840N + SG108E** — para domowa;
- **Jak w mojej szkole: DrayTek + TP-Link T2500G** — para szkolna ZSE Rzeszów.

Wybór działa na nowe podejścia.

## 1. Co trzeba mieć w głowie przed klikaniem

```
          WAN 100.100.100.9/28
                  │
             ┌─────────┐ LAN 192.168.16.1/24
             │ ROUTER  │ trunk VLAN 10,20
             └─────────┘
                  │
             ┌─────────┐
             │ SWITCH  │ management 192.168.16.2
             └─────────┘
               │     │
        VLAN10 PC1   VLAN20 PC2
        access       access
```

- **WAN** — zewnętrzna strona rutera; **NAT** tłumaczy tam adresy prywatne na zewnątrz.
- **LAN** — sieć wewnętrzna; zwykle jej adres to brama klientów.
- **DHCP pool** — zakres wolnych adresów hostów. Nie może zawierać adresu rutera.
- **Trasa statyczna** = `sieć + maska + brama`.
- **SSID** — nazwa Wi‑Fi; **WPA2-PSK / AES** — właściwe zabezpieczenie; klucz minimum 8 znaków.
- **VLAN** — osobna sieć logiczna. Najczęściej VLAN 10 = jedna podsieć IP, VLAN 20 = inna.
- **Access / untagged** — port końcowego komputera.
- **Trunk / tagged** — port między ruterem a przełącznikiem.
- **PVID** — VLAN ramek nietagowanych. W porcie access PVID zgadza się z jego VLAN.
- **Management IP** — adres panelu WWW. W T2500G ważna jest jeszcze **Management VLAN**.

## 2. Adresy fabryczne i pierwsze logowanie

| Urządzenie | Adres | Login/hasło | Główna pułapka |
|---|---|---|---|
| TP-Link WR840N | `192.168.0.1` | `admin`/`admin` | LAN DHCP włączony |
| TP-Link SG108E | `192.168.0.1` | `admin`/`admin` | brak DHCP; konflikt z WR840N |
| DrayTek Vigor2927 | `192.168.1.1` | `admin`/`admin` | `P1–P5` — LAN; `P6` tylko po wyłączeniu WAN2 |
| TP-Link T2500G | `192.168.0.1` | `admin`/`admin` | brak DHCP; zarządzanie tylko z Management VLAN |

Dla przełącznika bez DHCP nadaj komputerowi adres statyczny, np.:

```
IP:   192.168.0.10
Mask: 255.255.255.0
```

## 3. Szybka kolejność działań w typowym zadaniu

1. Podłącz komputer do jednego urządzenia i otwórz je.
2. Najpierw ustaw management IP przełącznika, potem VLAN.
3. Skonfiguruj ruter: WAN → LAN → DHCP → Wi‑Fi → VLAN/rezerwacje/trasy.
4. Podłącz trunk między ruterem a przełącznikiem.
5. Ustaw porty access komputerów we właściwych VLAN.
6. Odśwież adres komputera: `ipconfig /release` → `ipconfig /renew` albo ustaw statyczny.
7. Sprawdź: `ipconfig /all`, `ping brama`, `ping inne urządzenie`.

## 4. TP-Link WR840N — w skrócie

### WAN

**Network → WAN**

| Pole | Co wpisać |
|---|---|
| `WAN Connection Type` | `Static IP` albo `Dynamic IP` według arkusza |
| `IP Address`, `Subnet Mask` | adres zewnętrzny i maska |
| `Default Gateway` | brama dostawcy, w tej samej podsieci |
| `Primary DNS`, `Secondary DNS` | DNS z arkusza |

Sprawdzenie: **Network → WAN** po restarcie, `Status`.

### LAN

**Network → LAN**

| Pole | Co wpisać |
|---|---|
| `IP Address` | brama LAN, np. `192.168.16.1` |
| `Subnet Mask` | maska dziesiętna |
| `Custom Mask` | tylko gdy zwykłe pole nie pasuje |

Po zmianie LAN ruter restartuje się, a komputer musi ponownie uzyskać adres.

### DHCP

**DHCP → DHCP Settings**

| Pole | Co wpisać |
|---|---|
| `DHCP Server` | `Enable` |
| `Start IP Address` / `End IP Address` | pula, np. `.100–.199` |
| `Address Lease Time` | minuty, maksimum `2880` |
| `Default Gateway` | adres LAN rutera |
| `Primary DNS` | ruter albo DNS z arkusza |

**DHCP → Address Reservation**: `MAC Address`, `Reserved IP Address`, `Description`, `Status` — stały adres dla serwera/drukarki.

### Wi‑Fi

**Wireless → Wireless Settings**

- `Wireless Network Name` — SSID;
- `Region` — `Poland`, jeśli pytają;
- `Channel` — według zadania;
- `Enable Wireless Ruter Radio` — włączone.

**Wireless → Wireless Security**

- `Security` — `WPA/WPA2 - Personal`;
- `Version` — `WPA2-PSK` albo `Automatic`;
- `Encryption` — `AES`;
- `Wireless Password` — 8–63 znaki ASCII.

### VLAN na ruterze

**Network → 802.1Q VLAN**

1. `802.1Q VLAN` → `Enable`.
2. Utwórz `VLAN ID` i `VLAN Name`.
3. Port do przełącznika: `Tagged (trunk)` w potrzebnych VLAN.
4. Port do zwykłego komputera: `Untagged (access)` tylko w jego VLAN.
5. Usuń zbędne porty access z VLAN 1.

**Network → VLAN Interfaces**

- `VLAN ID`, `IP Address`, `Subnet Mask` — brama tego VLAN;
- DHCP w razie potrzeby: `DHCP Server`, `Start IP Address`, `End IP Address`, `Address Lease Time`, `Default Gateway`, DNS.

## 5. TP-Link SG108E — w skrócie

### IP

**System → IP Setting**

- `DHCP Setting` — `Disable` dla statycznego albo `Enable`, jeśli przełącznik ma pobierać adres;
- `IP Address` — management IP;
- `Subnet Mask` — maska;
- `Default Gateway` — ruter tej sieci.

### VLAN

**VLAN → 802.1Q VLAN**

- włącz `802.1Q VLAN Configuration` → `Enable`;
- utwórz `VLAN ID` i `VLAN Name`;
- dla portu wybieraj `Untagged`, `Tagged` albo `Not Member`.

**VLAN → 802.1Q PVID Setting**

- `PVID` — VLAN portu untagged/access;
- wybierz port i `Apply`.

Zasada:

```
access: Untagged w VLAN X + PVID X
trunk:  Tagged w VLAN 10,20,..., PVID zazwyczaj 1
```

Częste komunikaty:

- `Please enable 802.1Q VLAN first.`
- `VLAN N does not exist. Please create it first (VLAN → 802.1Q VLAN).`
- `Port N: PVID is X, but the port is an untagged member of VLAN Y.`

## 6. DrayTek Vigor2927 — szkolny ruter

### WAN

**WAN → Internet Access → Details Page przy WAN1 → Static or Dynamic IP**

| Pole | Co wpisać |
|---|---|
| `Specify an IP address` | zaznaczyć dla statycznego WAN |
| `IP Address`, `Subnet Mask` | adres WAN |
| `Gateway IP Address` | brama dostawcy |
| `Primary IP Address` / `Secondary IP Address` | DNS |
| `Enable / Disable` | włączyć WAN1 |

Jeśli potrzebny PPPoE, zakładka **PPPoE**, pola `Username`, `Password`, `PPP Authentication`.

### LAN i DHCP

**LAN → General Setup → Details Page przy LAN1**

| Pole | Co wpisać |
|---|---|
| `IP Address`, `Subnet Mask` | brama sieci lokalnej |
| `For NAT Usage` | zwykły LAN za NAT |
| `Enable Server` | DHCP włączony |
| `Start IP Address` | pierwszy adres puli |
| `IP Pool Counts` | ile adresów w puli — to nie jest końcowy IP |
| `Gateway IP Address` | adres interfejsu LAN |
| `Lease Time` | sekundy |
| `Primary IP Address` / `Secondary IP Address` | DNS |

**LAN → Bind IP to MAC** — rezerwacja: `IP Address`, `Mac Address`, `Comment`, potem `Add`.

### VLAN i Wi‑Fi

**LAN → VLAN**

- wiersz VLAN0–VLAN15 = grupa portów;
- `P1–P6` — które fizyczne porty należą;
- `Subnet` — który LANx odpowiada grupie;
- `VLAN Tag → Enable` i `VID` — numer VLAN;
- `Wireless LAN(2.4GHz) SSID1–SSID4` — powiązanie Wi‑Fi z VLAN.

**Wireless LAN (2.4 GHz) → General Setup** — SSID, kanał, `Hide SSID`.

**Wireless LAN (2.4 GHz) → Security** — `WPA2`, `AES`, `Pre-Shared Key(PSK)`.

### Trasy i NAT

**Routing → Static Route**

- `Enable`;
- `Destination IP Address` — dokładnie network;
- `Subnet Mask`;
- `Gateway IP Address`;
- `Network Interface`.

**NAT → Port Redirection**

- `Enable`, `Service Name`, `Protocol`, `WAN Interface`;
- `Public Port` / zakres;
- `Private IP`, `Private Port`.

## 7. TP-Link JetStream T2500G — szkolny przełącznik

### Management IP

**System → System Info → System IP**

| Pole | Co wpisać |
|---|---|
| `IP Address Mode` | `Static` albo `DHCP` |
| `Management VLAN` | VLAN, z którego otwiera się przełącznik |
| `IP Address` | management IP |
| `Subnet Mask` | maska |
| `Default Gateway` | brama tego VLAN |

Błąd `VLAN N does not exist. Create the VLAN first...` oznacza: najpierw utwórz VLAN, potem przypisz go jako Management VLAN.

### Link Type i PVID

**VLAN → 802.1Q VLAN → Port Config**

| Wartość | Co oznacza |
|---|---|
| `ACCESS` | port końcowego komputera; untagged dokładnie w jednym VLAN |
| `TRUNK` | magistrala; VLAN idą tagged |
| `GENERAL` | tryb elastyczny; dla każdego VLAN osobno `UNTAG` albo `TAG` |
| `PVID` | VLAN ramek nietagowanych |

Ważne: gdy port ACCESS dodaje się do VLAN, T2500G sam zmienia PVID i usuwa port z innych VLAN. W GENERAL takiego automatyzmu nie ma — sprawdź PVID ręcznie.

### Tworzenie VLAN

**VLAN → 802.1Q VLAN → VLAN Config**

1. `VLAN ID:` — np. `10`.
2. `Description:` — krótka nazwa.
3. W `VLAN Members` wybierz porty.
4. Dla ACCESS zwykle `Egress Rule = UNTAG`; dla TRUNK `TAG` albo użyj Link Type TRUNK.
5. `Create` albo `Apply`.

Po konfiguracji nie zapomnij **Save Config** — inaczej restart straci zmiany.

## 8. Mini-tabela masek

| Prefiks | Maska | Hosty |
|---:|---|---:|
| `/24` | `255.255.255.0` | 254 |
| `/25` | `255.255.255.128` | 126 |
| `/26` | `255.255.255.192` | 62 |
| `/27` | `255.255.255.224` | 30 |
| `/28` | `255.255.255.240` | 14 |
| `/29` | `255.255.255.248` | 6 |
| `/30` | `255.255.255.252` | 2 |

Zasada: network — pierwszy adres, broadcast — ostatni, urządzeniom — tylko zakres hostów.

## 9. Dokładne błędy, które najczęściej się pojawiają

| Komunikat | Sens |
|---|---|
| `Invalid subnet mask.` / `Invalid subnet mask, please input another one.` / `Invalid Subnet Mask.` / `The subnet mask is invalid.` | nieprawidłowa maska |
| `The IP address is not a valid host address for this subnet mask.` | wpisano network albo broadcast |
| `The default gateway must be in the same subnet as the IP address.` | brama z innej sieci |
| `The WAN IP address and the LAN IP address cannot be in the same subnet. Please change the WAN or LAN settings.` | WAN i LAN nakładają się |
| `The LAN IP address of the ruter cannot be within the address pool.` | DHCP pool zawiera adres rutera |
| `Address lease time is out of range (1 ~ 2880). Please input another time!` | lease w minutach w WR840N poza zakresem |
| `IP Pool Counts is out of range (1 ~ N).` | w DrayTek licznik puli wykracza poza podsieć |
| `The wireless password must be 8–63 ASCII characters (or 64 hexadecimal characters).` | krótki/niedozwolony klucz WPA2 |
| `The destination network does not match the subnet mask (network address would be ...).` | w static route host zamiast network |
| `The destination must be a network address for this mask (host bits must be 0).` | to samo w DrayTek |
| `The service port conflicts with an existing entry.` | port już przekierowany |
| `Please enable 802.1Q VLAN first.` | w SG108E najpierw włącz 802.1Q |
| `Invalid VLAN ID. The valid range is 1–4094.` | VLAN poza zakresem |
| `VLAN N does not exist.` / `VLAN N does not exist. Create it first (VLAN Config).` | najpierw utwórz VLAN |
| `VLAN 1 (Default VLAN) cannot be deleted.` | VLAN 1 nie można usunąć |
| `VLAN N is the Management VLAN and cannot be deleted.` | najpierw zmień Management VLAN |
| `There are unsaved changes. They will be lost after a reboot.` | T2500G niezapisany — `Save Config` |
| `komputer bez adresu DHCP (169.254.x.x)` | DHCP nie odpowiada |
| `komputer i urządzenie w różnych VLAN` | VLAN/PVID/Management VLAN nieprawidłowe |
| `różne podsieci` | adres komputera nie z sieci urządzenia |

## 10. Sprawdzenie w 60 sekund

W Windows:

```powershell
ipconfig /all
ping 192.168.16.1
ping 192.168.16.2
```

Powinno być:

- IPv4 nie `169.254.x.x`;
- maska zgodna z zadaniem;
- `Default Gateway` — ruter;
- DNS — według arkusza;
- ping bramy przechodzi;
- panel rutera/przełącznika otwiera się pod prawidłowym management IP;
- w T2500G wciśnięte **Save Config**;
- jeśli urządzenie nie otwiera się na Stanowisku — najpierw czytaj **„Dlaczego się nie otwiera?”**, a nie zgaduj.

## 11. Najkrótszy algorytm VLAN

Jeśli w arkuszu jest napisane „port 1 trunk, porty 2–4 VLAN 10, porty 5–8 VLAN 20”:

### SG108E

```
VLAN → 802.1Q VLAN → Enable
VLAN 10: port 1 Tagged; porty 2–4 Untagged
VLAN 20: port 1 Tagged; porty 5–8 Untagged
porty 2–8: Not Member w VLAN 1
VLAN → 802.1Q PVID Setting:
  porty 2–4 PVID 10
  porty 5–8 PVID 20
```

### T2500G

```
VLAN → 802.1Q VLAN → Port Config
  port 1 Link Type TRUNK
  porty 2–4 Link Type ACCESS
  porty 5–8 Link Type ACCESS

VLAN → VLAN Config
  VLAN 10: port 1 TAG + porty 2–4 UNTAG
  VLAN 20: port 1 TAG + porty 5–8 UNTAG

System IP → Management VLAN: ten VLAN, w którym przełącznik ma się otwierać
Save Config
```

Jeśli po tym przełącznik się nie otwiera — najczęściej komputer został poza Management VLAN, a nie „przełącznik się zepsuł”.
