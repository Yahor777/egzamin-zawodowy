# Windows: службы (usługi) — services.msc, sc, net start, Set-Service

Служба (usługa) — программа, которая работает в фоне без окна: Bufor wydruku печатает, Serwer раздаёт общие папки, Serwer DHCP выдаёт адреса.
Типичная формулировка листа: «usługę … zatrzymaj i wyłącz», «ustaw automatyczne uruchamianie usługi … po starcie systemu i uruchom ją».
Проверяют **итог**: тип запуска и состояние службы — через окно или командой, без разницы.

## Где открыть

| Способ | Что нажать |
|---|---|
| Win+R | `services.msc` |
| Menedżer serwera | Narzędzia → Usługi |
| Zarządzanie komputerem | `compmgmt.msc` → Usługi i aplikacje → Usługi |
| Narzędzia systemu Windows | Usługi |

В списке службы стоят по **польскому названию** (Nazwa wyświetlana), а не по короткому имени: Spooler в списке — это «Bufor wydruku».

## Колонки списка

| Колонка | Значение |
|---|---|
| Nazwa | отображаемое (польское) имя службы |
| Opis | что служба делает |
| Stan | `Uruchomiona` — работает; пусто — остановлена; `Wstrzymana` — на паузе |
| Typ uruchomienia | что будет при старте системы (см. ниже) |
| Logowanie jako | учётная запись службы: System lokalny, Usługa lokalna, Usługa sieciowa |

## Typ uruchomienia

| Значение | Что значит |
|---|---|
| Automatyczny | запускается сама при старте Windows («po starcie systemu») |
| Automatyczny (opóźnione uruchomienie) | тоже сама, но через пару минут после загрузки |
| Ręczny | запускается, только когда её кто-то попросит (программа или ты) |
| Wyłączony | запустить нельзя вообще, ни вручную, ни программой |

«Wyłączona» и «zatrzymana» — разные вещи: первое — тип запуска, второе — текущее состояние. Лист «zatrzymaj i wyłącz» требует **оба**.

## Okno Właściwości (двойной клик по службе)

| Вкладка / поле | Значение |
|---|---|
| Ogólne → Nazwa usługi | короткое имя для команд: Spooler, LanmanServer, W3SVC |
| Ogólne → Nazwa wyświetlana | польское имя из списка |
| Ogólne → Ścieżka do wykonywalnego | какой .exe запускается |
| Ogólne → Typ uruchomienia | выпадающий список из таблицы выше |
| Ogólne → Stan usługi | Uruchomiono / Zatrzymano; кнопки Uruchom, Zatrzymaj, Wstrzymaj, Wznów |
| Logowanie | от чьего имени работает (Konto systemu lokalnego или To konto) |
| Odzyskiwanie | что делать при сбое: Pierwszy błąd, Drugi błąd, Kolejne błędy |
| Zależności | от каких служб зависит и какие зависят от неё |

Порядок для «wyłącz»: Typ uruchomienia → **Wyłączony** → **Zastosuj** → **Zatrzymaj** → OK.
Порядок для «automatycznie i uruchom»: Typ uruchomienia → **Automatyczny** → **Zastosuj** → **Uruchom** → OK.
У службы с типом Wyłączony кнопка Uruchom выдаст ошибку 1058 — сначала смени тип запуска.

Если у службы есть зависимые (например, Usługa publikowania w sieci WWW зависит от Usługa aktywacji procesów systemu Windows), Windows спросит «Zatrzymaj inne usługi» — остановятся обе.

## Короткие имена, которые встречаются на экзамене

| Nazwa (польское имя) | Имя для команд | Когда есть |
|---|---|---|
| Bufor wydruku | `Spooler` | всегда |
| Serwer | `LanmanServer` | всегда (общие папки) |
| Stacja robocza | `LanmanWorkstation` | всегда (подключение к общим папкам) |
| Klient DHCP / Klient DNS | `Dhcp` / `Dnscache` | всегда |
| Zapora Windows Defender | `mpssvc` | всегда |
| Usługi pulpitu zdalnego | `TermService` | всегда (Pulpit zdalny) |
| Serwer DHCP | `DHCPServer` | роль DHCP |
| Serwer DNS | `DNS` | роль DNS |
| Usługa publikowania w sieci WWW | `W3SVC` | роль IIS |
| Usługa FTP Microsoft | `ftpsvc` | служба роли FTP |
| Routing i dostęp zdalny | `RemoteAccess` | роль Dostęp zdalny; включается мастером RRAS |

Если остановить, например, Serwer DNS или W3SVC, в симуляторе перестаёт работать и сама служба: имена не разрешаются, сайт не открывается.

## Командная строка (cmd)

<!-- e2:cmd:server -->
```cmd
sc query Spooler
sc config Spooler start= disabled
net stop Spooler
sc config SNMPTRAP start= auto
net start SNMPTRAP
sc qc Spooler
```

| Команда | Значение |
|---|---|
| `sc query Spooler` | состояние: `4 RUNNING` или `1 STOPPED` |
| `sc qc Spooler` | конфигурация: `TYP_STARTU` = AUTO_START / DEMAND_START / DISABLED |
| `sc config Spooler start= disabled` | тип запуска; **после `start=` обязателен пробел**. Значения: `auto`, `delayed-auto`, `demand` (Ręczny), `disabled` |
| `sc start` / `sc stop` | запустить / остановить по короткому имени |
| `net start "Bufor wydruku"` | запустить; понимает и польское имя в кавычках |
| `net stop Spooler` | остановить |
| `net start` | список запущенных служб |

## PowerShell

<!-- e2:ps:server -->
```powershell
Get-Service Spooler
Stop-Service Spooler
Set-Service -Name Spooler -StartupType Disabled
Set-Service -Name SNMPTRAP -StartupType Automatic
Start-Service SNMPTRAP
Get-Service Spooler | Select-Object *
```

| Команда | Значение |
|---|---|
| `Get-Service` | все службы: Status (Running/Stopped), Name, DisplayName |
| `Get-Service sp*` | по маске имени |
| `Start-Service` / `Stop-Service` / `Restart-Service` | запуск, остановка, перезапуск |
| `Set-Service -StartupType` | `Automatic`, `Manual`, `Disabled` |
| `Get-Service X \| Select-Object *` | все свойства, включая StartType |

В PowerShell `sc` — это сокращение команды Set-Content, а не программа служб. Пиши **`sc.exe`** или используй командлеты.

<details>
<summary>Частые ошибки</summary>

- Остановил службу, но тип запуска оставил Automatyczny — после перезагрузки она снова запустится, критерий «wyłączona» не засчитан.
- `sc config Spooler start=disabled` без пробела — sc выдаст справку и ничего не изменит.
- Ищешь в списке «Spooler» — в списке польские имена, ищи «Bufor wydruku».
- Пытаешься запустить службу с типом Wyłączony — ошибка 1058, сначала смени тип.

</details>
