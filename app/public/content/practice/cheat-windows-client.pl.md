# Ściągawka INF.02: Windows 11 – stacja robocza

Szybka mapa typowych receptur CKE. Nie tłumacz polskich nazw okien, flag i komunikatów: interfejs będzie dokładnie taki podczas egzaminu. Komentarze po `#` w poleceniach są jedynie objaśnieniem, nie należy ich wprowadzać do terminala.

| Wygraj + R | Co otwiera |
|---|---|
|  `ncpa.cpl` | **Połączenia sieciowe** - karty sieciowe |
|  `sysdm.cpl` | **Właściwości systemu** – nazwa komputera, grupa, domena, RDP |
| `lusrmgr.msc` | **Użytkownicy i grupy lokalne** |
|  `gpedit.msc` / `secpol.msc` | polityka lokalna |
|  `wf.msc` | zapora sieciowa w trybie zaawansowanym |
| `diskmgmt.msc` | **Zarządzanie dyskami** |

## 1. Sieć

Ścieżka do GUI: **Win+R → `ncpa.cpl` → Połączenie sieciowe → RMB na mapie → Właściwości → Protokół internetowy w wersji 4 (TCP/IPv4)**. Dla adresu statycznego wybierz **Użyj następującego adresu IP**, dla DHCP - **Uzyskaj adres IP automatycznie** i **Uzyskaj adres serwera DNS automatycznie**.

| CKE pisze | Co robić |
|---|---|
|  `zmień nazwę połączenia Ethernet na LAN_S` |  `ncpa.cpl` → Mapa PCM → **Zmień nazwę** |
|  `wyłącz interfejs` |  `ncpa.cpl` → PKM → **Wyłącz** |
| `skonfiguruj statyczny adres IP` | IPv4 → **Użyj następującego adresu IP** |
|  `adres ma być pobierany automatycznie` | obie opcje **automatycznie**, następnie `ipconfig /renew` |
|  `wyświetl konfigurację TCP/IP` |  `ipconfig` lub `ipconfig /all` |
|  `wyświetl adres fizyczny` |  `getmac` lub pole **Adres fizyczny** |

Pamiętaj: `/24` = `255.255.255.0`;  `DNS: localhost` = `127.0.0.1`;  `brama: brak` = Pole bramy jest puste.

<!-- e2:cmd:client -->
```cmd
ipconfig # konfiguracja podstawowa
ipconfig /all # pełna konfiguracja
ipconfig /release # oswobodzenie DHCP
ipconfig /renew # aktualizacja DHCP
ping -n 2 192.168.1.1 # kontrola bramy
tracert 192.168.1.1 # trasa
arp -a # tabela ARP
getmac # adresy fizyczne
netsh interface show interface # nazwy kart
netsh interface ipv4 show config # konfiguracja IPv4
netsh interface set interface name="Ethernet" newname="LAN_S" # zmiana nazwy
netsh interface ipv4 set address name="LAN_S" static 192.168.1.10 255.255.255.0 192.168.1.1 # adres statyczny
netsh interface ipv4 set dnsservers name="LAN_S" static 192.168.1.1 primary # statyczny DNS
netsh interface ipv4 set address name="LAN_S" source=dhcp # wrócić do DHCP
netsh interface ipv4 set dnsservers name="LAN_S" source=dhcp # automatyczny DNS
netsh interface set interface name="LAN_S" admin=enabled # włączenie
netsh interface set interface name="LAN_S" admin=disabled # zamknięcie
```

<!-- e2:ps:client -->
```powershell
Get-NetAdapter # karty
Rename-NetAdapter -Name "Ethernet" -NewName "LAN" # zmiana nazwy
Disable-NetAdapter -Name "LAN" -Confirm:$false # zamknięcie
Enable-NetAdapter -Name "LAN" # włączenie
Get-NetIPAddress -AddressFamily IPv4 # adresy IPv4
New-NetIPAddress -InterfaceAlias "LAN" -IPAddress 192.168.1.11 -PrefixLength 24 -DefaultGateway 192.168.1.1 # statyczny IP
Set-DnsClientServerAddress -InterfaceAlias "LAN" -ServerAddresses 192.168.1.1 # DNS
Set-NetIPInterface -InterfaceAlias "LAN" -Dhcp Enabled # DHCP
Set-DnsClientServerAddress -InterfaceAlias "LAN" -ResetServerAddresses # automatyczny DNS
Test-NetConnection 192.168.1.1 # sprawdzenie połączenia
```

## 2. Nazwa komputera, grupa robocza, domena

`sysdm.cpl` → zakładka **Nazwa komputera** → **Zmień…**. Tam też ulegają zmianie **Nazwa komputera**, **Grupa robocza** i **Domena**. Przed dołączeniem do domeny DNS klienta musi wskazywać kontroler domeny; w przeciwnym razie nastąpi **Nie można skontaktować się z kontrolerem domeny Active Directory**.

<!-- e2:cmd:domain -->
```cmd
netdom join %computername% /domain:firma01.local /userd:FIRMA01\Administrator /passwordd:ZAQ!2wsx # dołączenie do domeny
gpupdate /force # aktualizacja GPO
gpresult /r # stosowane zasady
```

Po ponownym uruchomieniu zaloguj się jako użytkownik domeny: **Inny użytkownik** → `FIRMA01\login` lub `login@firma01.local`.

## 3. Użytkownicy i grupy

GUI: `lusrmgr.msc` → **Użytkownicy** → RMB → **Nowy użytkownik…**. Pole **Nazwa użytkownika** - login; **Pełna nazwa** to nazwa wyświetlana. Pola wyboru:

- **Użytkownik musi zmienić hasło przy następnym logowaniu** - przy pierwszym logowaniu Windows poprosi o podanie nowego hasła;
- **Użytkownik nie może zmienić hasła** - użytkownik sam nie zmieni hasła;
- **Hasło nigdy nie wygasa** - hasło nie traci ważności;
- **Konto jest wyłączone** - konto jest wyłączone.

| CKE pisze | Minimalne polecenie |
|---|---|
| `utwórz konto` | `net user login haslo /add` |
| `nie może zmienić hasła` | `/passwordchg:no` |
| `musi zmienić hasło` | `/logonpasswordchg:yes` |
| `wyłącz konto` | `/active:no` |
| `konto wygasa` | `/expires:dd.mm.rrrr` |
| `utwórz grupę` | `net localgroup grupa /add` |
| `dodaj użytkownika do grupy` | `net localgroup grupa login /add` |

<!-- e2:cmd:client -->
```cmd
net user # konta
net user jkowalski Start#1234 /add /fullname:"Jan Kowalski" /comment:"Biuro" # nowe konto
net user jkowalski /logonpasswordchg:yes # wymuszona zmiana
net user jkowalski /passwordchg:no # zakaz zmian
net user jkowalski /active:no # zamknięcie
net user jkowalski /active:yes # włączenie
net user jkowalski # oglądanie
net localgroup # grupy
net localgroup Biuro /add # nowa grupa
net localgroup Biuro jkowalski /add # członek
net localgroup Biuro # członkowie
net user jkowalski /delete # usunięcie konta
net localgroup Biuro /delete # usuwanie grupy
```

## 4. Polityki lokalne (`gpedit.msc` / `secpol.msc`)

Zasady lokalne dotyczą tylko tego komputera; obiekt GPO domeny może go zastąpić. Hasła i blokady znajdują się w `secpol.msc` → **Zasady konta**:

- **Zasady haseł** — minimalna długość, złożoność, data ważności hasła;
- **Zasady blokady konta** — próg i czas blokady;
- **Zasady lokalne → Opcje zabezpieczeń** - Ctrl+Alt+Del, komunikat przy logowaniu, zmiana nazwy Administrator/Gość;
- **Zasady lokalne → Zasady inspekcji** - audyt logowań i zdarzeń.

Sprawdź wynik: wyloguj się/zaloguj lub wykonaj `gpupdate /force`, a następnie sprawdź zachowanie systemu.

## 5. Zapora sieciowa - odpowiedź na ping

Domyślnie klient może nie odpowiadać na protokół ICMP. Aby włączyć ping: `wf.msc` → **Reguły przychodzące** → włącz **Udostępnianie plików i drukarek (Żądanie echa — ruch przychodzący ICMPv4)**.

<!-- e2:cmd:client -->
```cmd
netsh advfirewall firewall add rule name="HTTP" dir=in action=allow protocol=TCP localport=80 # reguła TCP 80
netsh advfirewall firewall show rule name="HTTP" # zobacz zasady
netsh advfirewall firewall delete rule name="HTTP" # usuwanie reguły
netsh advfirewall show allprofiles # stan zapory sieciowej
```

## 6. Dyski, przydziały, szyfrowanie

`diskmgmt.msc` pokazuje dyski, partycje, litery i systemy plików. W arkuszu standardowym najczęściej wymagane jest jedynie sprawdzenie litery/FS i sformatowanie nowego tomu. Jeśli zadanie ma limit profilu użytkownika, zobacz także sekcję dotyczącą FSRM na serwerze - zwykle nie jest on skonfigurowany na kliencie.

## 7. Foldery udostępnione i dyski sieciowe

Dysk sieciowy to litera przypisana do ścieżki UNC `\\serwer\udział`. W przypadku ukrytego zasobu nazwa kończy się na `$`. Po `net use` z loginem i hasłem Windows zapisuje doświadczenia, więc kolejne `net view` nie powinno już dawać błędu dostępu.

<!-- e2:cmd:shareclient -->
```cmd
net use P: \\192.168.5.1\Dane /user:FIRMA01\jkowalski Start#1234 /persistent:no # połączenie
net view \\192.168.5.1 # udostępnione zasoby po zapisaniu poświadczeń
dir P:\ # sprawdzenie czytania
echo test > P:\test.txt # sprawdzenie rekordu
net use P: /delete # zamknięcie
```

## 8. Drukarka

**Ustawienia → Bluetooth i urządzenia → Drukarki i skanery → Dodaj drukarkę lub skaner**. Jeżeli drukarka nie zostanie znaleziona automatycznie: **Drukarki, której szukam, nie ma na liście** → **Wybierz drukarkę udostępnioną według nazwy** → `\\serwer\nazwa`.

## 9. Pliki wsadowe (.bat)

| Wymóg | Ciąg |
|---|---|
| ukryj echo |  `@echo off` |
| komentarz |  `rem tekst` |
| pytanie do użytkownika |  `set /p imie=Podaj imię: ` |
| arytmetyka |  `set /a x=2+3` |
| cykl 1–10 |  `for /L %%i in (1,1,10) do …` |
| parametr uruchomienia |  `%1` |
| zapisz wynik do pliku |  `polecenie > plik.txt` |

Plik powinien mieć nazwę np. `C:\plik1.bat`, a nie `plik1.bat.txt`. W **Eksplorator plików → Widok** włącz **Rozszerzenia nazw plików**, aby zobaczyć prawdziwe rozszerzenie.

## 10. Identyfikacja i diagnoza

Aby odpowiedzieć „która karta/port/parametr”, użyj `msinfo32`, `devmgmt.msc`, `diskmgmt.msc`, `dxdiag` i `ipconfig /all`. Jeśli zadanie wymaga podania adresu fizycznego, wystarczy `getmac` lub linia **Adres fizyczny** w `ipconfig /all`.

## 11. Typowe błędy

| Wiadomość | Co to znaczy |
|---|---|
|  `Adres IPv4 autokonfiguracji 169.254…` | DHCP nie odpowiedział, Windows wydał adres APIPA |
|  `Nazwa pliku, nazwa katalogu lub składnia etykiety woluminu jest niepoprawna.` | nieprawidłowa nazwa mapy lub ścieżki |
|  `Parametr jest niepoprawny.` | błąd w adresie IP, masce lub składni |
|  `Wystąpił błąd systemowy 53.` | nie znaleziono ścieżki sieciowej |
|  `Wystąpił błąd systemowy 1326.` | nieprawidłowy login lub hasło |
|  `Wystąpił błąd systemowy 5.` | za mało praw |

## 12. Kontrola końcowa

1. `ipconfig /all` - adres, maska, brama i DNS odpowiadają tabeli arkusza.
2. Brama i serwer `ping` powiodły się.
3. Dla domeny: `whoami` i `gpresult /r`.
4. W przypadku dysku sieciowego: odczyt i zapis są sprawdzane przez plik.
5. Dla konta: `net user login` i **Członek grupy** pokaż wymagane parametry.
