# Windows: usługi — services.msc, sc, net start, Set-Service

Usługa to program działający w tle bez okna: Bufor wydruku drukuje, Serwer udostępnia foldery, Serwer DHCP przydziela adresy.
Typowe polecenie arkusza: „usługę … zatrzymaj i wyłącz”, „ustaw automatyczne uruchamianie usługi … po starcie systemu i uruchom ją”.
Oceniany jest **wynik**: typ uruchomienia i stan usługi — w oknie albo poleceniem, bez różnicy.

## Gdzie otworzyć

| Sposób | Co kliknąć |
|---|---|
| Win+R | `services.msc` |
| Menedżer serwera | Narzędzia → Usługi |
| Zarządzanie komputerem | `compmgmt.msc` → Usługi i aplikacje → Usługi |
| Narzędzia systemu Windows | Usługi |

Lista jest posortowana po **nazwie wyświetlanej** (polskiej), nie po krótkiej nazwie: Spooler na liście to „Bufor wydruku”.

## Kolumny listy

| Kolumna | Znaczenie |
|---|---|
| Nazwa | wyświetlana (polska) nazwa usługi |
| Opis | co usługa robi |
| Stan | `Uruchomiona` — działa; puste — zatrzymana; `Wstrzymana` — pauza |
| Typ uruchomienia | co się stanie przy starcie systemu (patrz niżej) |
| Logowanie jako | konto usługi: System lokalny, Usługa lokalna, Usługa sieciowa |

## Typ uruchomienia

| Wartość | Znaczenie |
|---|---|
| Automatyczny | uruchamia się sama przy starcie Windows („po starcie systemu”) |
| Automatyczny (opóźnione uruchomienie) | też sama, ale kilka minut po starcie |
| Ręczny | uruchamia się tylko na żądanie (programu albo Twoje) |
| Wyłączony | nie da się jej uruchomić ani ręcznie, ani przez program |

„Wyłączona” i „zatrzymana” to różne rzeczy: pierwsze to typ uruchomienia, drugie — bieżący stan. Arkusz „zatrzymaj i wyłącz” wymaga **obu**.

## Okno Właściwości (dwuklik na usłudze)

| Karta / pole | Znaczenie |
|---|---|
| Ogólne → Nazwa usługi | krótka nazwa do poleceń: Spooler, LanmanServer, W3SVC |
| Ogólne → Nazwa wyświetlana | polska nazwa z listy |
| Ogólne → Ścieżka do wykonywalnego | jaki plik .exe jest uruchamiany |
| Ogólne → Typ uruchomienia | lista z tabeli wyżej |
| Ogólne → Stan usługi | Uruchomiono / Zatrzymano; przyciski Uruchom, Zatrzymaj, Wstrzymaj, Wznów |
| Logowanie | na jakim koncie działa (Konto systemu lokalnego albo To konto) |
| Odzyskiwanie | co robić przy awarii: Pierwszy błąd, Drugi błąd, Kolejne błędy |
| Zależności | od jakich usług zależy i jakie zależą od niej |

Kolejność dla „wyłącz”: Typ uruchomienia → **Wyłączony** → **Zastosuj** → **Zatrzymaj** → OK.
Kolejność dla „automatycznie i uruchom”: Typ uruchomienia → **Automatyczny** → **Zastosuj** → **Uruchom** → OK.
Usługa z typem Wyłączony po kliknięciu Uruchom zwróci błąd 1058 — najpierw zmień typ uruchomienia.

Jeśli od usługi zależą inne (np. Usługa publikowania w sieci WWW zależy od Usługa aktywacji procesów systemu Windows), Windows zapyta „Zatrzymaj inne usługi” — zatrzymają się obie.

## Krótkie nazwy spotykane na egzaminie

| Nazwa (polska) | Nazwa do poleceń | Kiedy jest |
|---|---|---|
| Bufor wydruku | `Spooler` | zawsze |
| Serwer | `LanmanServer` | zawsze (foldery udostępnione) |
| Stacja robocza | `LanmanWorkstation` | zawsze (łączenie z udziałami) |
| Klient DHCP / Klient DNS | `Dhcp` / `Dnscache` | zawsze |
| Zapora Windows Defender | `mpssvc` | zawsze |
| Usługi pulpitu zdalnego | `TermService` | zawsze (Pulpit zdalny) |
| Serwer DHCP | `DHCPServer` | rola DHCP |
| Serwer DNS | `DNS` | rola DNS |
| Usługa publikowania w sieci WWW | `W3SVC` | rola IIS |
| Usługa FTP Microsoft | `ftpsvc` | usługa roli FTP |
| Routing i dostęp zdalny | `RemoteAccess` | rola Dostęp zdalny; włącza ją kreator RRAS |

Jeśli zatrzymasz np. Serwer DNS albo W3SVC, w symulatorze przestaje działać sama usługa: nazwy się nie rozwiązują, witryna się nie otwiera.

## Wiersz polecenia (cmd)

```cmd
sc query Spooler
sc config Spooler start= disabled
net stop Spooler
sc config SNMPTRAP start= auto
net start SNMPTRAP
sc qc Spooler
```

| Polecenie | Znaczenie |
|---|---|
| `sc query Spooler` | stan: `4 RUNNING` albo `1 STOPPED` |
| `sc qc Spooler` | konfiguracja: `TYP_STARTU` = AUTO_START / DEMAND_START / DISABLED |
| `sc config Spooler start= disabled` | typ uruchomienia; **po `start=` musi być spacja**. Wartości: `auto`, `delayed-auto`, `demand` (Ręczny), `disabled` |
| `sc start` / `sc stop` | uruchamia / zatrzymuje po krótkiej nazwie |
| `net start "Bufor wydruku"` | uruchamia; rozumie też polską nazwę w cudzysłowie |
| `net stop Spooler` | zatrzymuje |
| `net start` | lista uruchomionych usług |

## PowerShell

```powershell
Get-Service Spooler
Stop-Service Spooler
Set-Service -Name Spooler -StartupType Disabled
Set-Service -Name SNMPTRAP -StartupType Automatic
Start-Service SNMPTRAP
Get-Service Spooler | Select-Object *
```

| Polecenie | Znaczenie |
|---|---|
| `Get-Service` | wszystkie usługi: Status (Running/Stopped), Name, DisplayName |
| `Get-Service sp*` | według maski nazwy |
| `Start-Service` / `Stop-Service` / `Restart-Service` | uruchomienie, zatrzymanie, ponowne uruchomienie |
| `Set-Service -StartupType` | `Automatic`, `Manual`, `Disabled` |
| `Get-Service X \| Select-Object *` | wszystkie właściwości, także StartType |

W PowerShell `sc` to alias polecenia Set-Content, a nie program do usług. Pisz **`sc.exe`** albo używaj poleceń cmdlet.

<details>
<summary>Częste błędy</summary>

- Usługa zatrzymana, ale typ uruchomienia nadal Automatyczny — po restarcie znowu wystartuje, kryterium „wyłączona” nie jest spełnione.
- `sc config Spooler start=disabled` bez spacji — sc wyświetli pomoc i niczego nie zmieni.
- Szukasz na liście „Spooler” — na liście są polskie nazwy, szukaj „Bufor wydruku”.
- Próba uruchomienia usługi z typem Wyłączony — błąd 1058, najpierw zmień typ.

</details>
