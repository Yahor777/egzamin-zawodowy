# Ściągawka INF.02: Windows Server 2022

Szybka mapa typowych receptur CKE. Pozostawiono polskie nazwy ról, okien i zakładek jak w polskim Windows Server; wyjaśnienia - w języku rosyjskim. Nie wpisuj komentarzy po `#` w poleceniach do terminala.

| Konsola | Wygraj + R | Co konfiguruje |
|---|---|---|
| Sieć |  `ncpa.cpl` | karty, IPv4, DNS |
| Właściwości systemu |  `sysdm.cpl` | nazwa serwera, domena, RDP |
| reklama |  `dsa.msc` | Jednostka organizacyjna, użytkownicy, grupy |
| DNS |  `dnsmgmt.msc` | strefy i nagrania |
| DHCP |  `dhcpmgmt.msc` | regionu i zastrzeżenia |
| GPO |  `gpmc.msc` | Obiekty zasad grupy i relacje |
| IIS |  `inetmgr` | Strony WWW/FTP |
| Drukuj |  `printmanagement.msc` | serwer druku |
| FSRM |  `fsrm.msc` | kontyngenty i osłony plików |
| RRAS |  `rrasmgmt.msc` | routing, NAT, VPN |

## 1. Sieć

Najpierw serwer otrzymuje statyczny adres IPv4, maskę, bramę i DNS. W przypadku kontrolera domeny DNS często wskazuje na sam serwer (`127.0.0.1` lub jego adres statyczny). Ścieżka: `ncpa.cpl` → PPM na mapie → **Właściwości → Protokół internetowy w wersji 4 (TCP/IPv4)**.

<!-- e2:cmd:server -->
```cmd
ipconfig # konfiguracja podstawowa
ipconfig /all # pełna konfiguracja
netsh interface show interface # nazwy kart
netsh interface ipv4 show config # konfiguracja IPv4
netsh interface ipv4 set address name="Ethernet" static 192.168.5.1 255.255.255.0 192.168.5.254 # adres statyczny
netsh interface ipv4 set dnsservers name="Ethernet" static 127.0.0.1 primary # DNS localhost
ping -n 2 192.168.5.1 # sprawdzenie połączenia
```

### NIC Teaming

Jeżeli arkusz prosi o połączenie dwóch kart: **Menedżer serwera → Serwer lokalny → Tworzenie zespołu kart interfejsu sieciowego: Wyłączone → ZADANIA → Nowy zespół**. Nadaj grupie nazwę, zaznacz dwie karty; w **Właściwości dodatkowe** wybieramy zazwyczaj **Niezależny od przełącznika** i **Dynamiczny**. Następnie na nowej karcie grupowej zostanie skonfigurowany adres IP.

## 2. Ustalanie ról

Rolę przypisuje master: **Menedżer serwera → Zarządzaj → Dodaj rolę i funkcje → Instalacja oparta na rolach lub funkcjach → serwer → rola → Dodaj funkcje → Zainstaluj**. Po instalacji zawsze szukaj żółtej flagi **⚑**: niektóre role wymagają ukończenia konfiguracji.

| Rola w zadaniu | Na co zwrócić uwagę |
|---|---|
| kontroler domeny | **Usługi domenowe Active Directory** |
| DNS | **Serwer DNS** |
| DHCP | **Serwer DHCP** |
| WWW | **Serwer sieci Web (IIS)** |
| FTP | wewnątrz IIS: **Serwer FTP → Usługa FTP** |
| print server | **Usługi drukowania i zarządzania dokumentami** |
| quota/file screen | **Menedżer zasobów serwera plików** |
| ruter/VPN/NAT | **Dostęp zdalny** + usługa **Routing** lub **DirectAccess i VPN (RAS)** |

<!-- e2:cmd:server -->
```cmd
servermanager # menadżer serwera
dsa.msc # AD: użytkowników i komputerów
dnsmgmt.msc # DNS
dhcpmgmt.msc # DHCP
gpmc.msc # zasady grupowe
inetmgr # IIS
printmanagement.msc # foka
fsrm.msc # limity plików
rrasmgmt.msc # rozgromienie/VPN
```

## 3. AD DS - kontroler domeny

Po zainstalowaniu **Usługi domenowe Active Directory** otwórz flagę **⚑ → Podnieś poziom tego serwera do kontrolera domeny**. Dla pierwszej domeny wybierz **Dodaj nowy las**, wpisz nazwę np. `firma01.local` i hasło DSRM. Serwer uruchomi się ponownie.

| CKE pisze | Co robić |
|---|---|
|  `kontroler domeny` | Rola AD DS → mistrz promocji |
|  `jednostka organizacyjna` |  `dsa.msc` → domena PCM → **Nowy → Jednostka organizacyjna** |
| `użytkownik` | OU → **Nowy → Użytkownik** |
| `grupa globalna` | OU → **Nowy → Grupa** → **Globalna** + **Zabezpieczenia** |
|  `dołącz klienta` | Klient DNS = serwer, a następnie `sysdm.cpl` lub `netdom` |

<!-- e2:cmd:domain -->
```cmd
netdom join %computername% /domain:firma01.local /userd:FIRMA01\Administrator /passwordd:ZAQ!2wsx # połączenie klienta
gpupdate /force # aktualizacja zasad
gpresult /r # badanie GPO
```

### Jednostka organizacyjna, użytkownicy, grupy (`dsa.msc`)

Jednostka organizacyjna to kontener, z którym wygodnie jest wiązać obiekty GPO. Użytkownik tworzony jest wewnątrz jednostki organizacyjnej: **Nowy → Użytkownik**. Zwróć uwagę na flagi hasła: **Użytkownik musi zmienić hasło…**, **Użytkownik nie może zmienić hasła**, **Hasło nigdy nie wygasa**, **Konto jest wyłączone**. Członkostwo sprawdzane jest w zakładce grupy **Członek grupy** lub **Członkowie** użytkownika.

## 4. DNS (`dnsmgmt.msc`)

Rekord **A** tłumaczy nazwę na IPv4, **PTR** tłumaczy IPv4 na nazwę, **CNAME** tłumaczy jedną nazwę na drugą. Strefa do przodu jest potrzebna dla `www.firma01.local`, strefa odwrotna jest potrzebna do sprawdzania przez IP.

<!-- e2:ps:dns -->
```powershell
Get-DnsServerZone # lista stref
Add-DnsServerPrimaryZone -Name firma01.local # obszar patrzenia do przodu
Add-DnsServerPrimaryZone -NetworkId 192.168.5.0/24 # strefa wyszukiwania wstecznego
Add-DnsServerResourceRecordA -ZoneName firma01.local -Name www -IPv4Address 192.168.5.1 -CreatePtr # nagrywać A I PTR
Add-DnsServerResourceRecordCName -ZoneName firma01.local -Name ftp -HostNameAlias www.firma01.local. # nagrywać CNAME
Get-DnsServerResourceRecord -ZoneName firma01.local # lista rekordów
Add-DnsServerForwarder -IPAddress 8.8.8.8 # spedytor DNS
Get-DnsServerForwarder # kontrola spedytorów
Resolve-DnsName www.firma01.local # sprawdzenie nazwiska
```

W GUI: `dnsmgmt.msc` → serwer → **Strefy wyszukiwania do przodu/wstecznego** → **Nowa strefa…**. Dla rekordu A zaznacz **Utwórz skojarzony rekord wskaźnika (PTR)** tylko w przypadku, gdy strefa odwrotna została już utworzona.

## 5. DHCP (`dhcpmgmt.msc`)

Po roli DHCP zakończ konfigurację poprzez **⚑ → Dokończ konfigurację funkcji DHCP**. Obszar to zakres adresów, które serwer przydziela klientom; zastrzeżenie wiąże określony adres z adresem MAC.

| Element | Gdzie |
|---|---|
| autoryzacja | **⚑ → Dokończ konfigurację funkcji DHCP** |
| zakres | `dhcpmgmt.msc → IPv4 → Nowy zakres…` |
| brama | opcja **003 Router** |
| DNS | opcja **006 Serwery DNS** |
| zastrzeżenie | **Zastrzeżenia → Nowe zastrzeżenie…** |

<!-- e2:cmd:dhcp -->
```cmd
ipconfig /release # zwolnij adres
ipconfig /renew # zaktualizować adres
ipconfig /all # sprawdzać DHCP/DNS/wejście
```

Adres klienta `169.254.x.x` oznacza, że DHCP nie odpowiedział.

## 6. IIS - witryna WWW/FTP (`inetmgr`)

W przypadku WWW rola jest ustawiona na **Serwer sieci Web (IIS)**. Do FTP potrzebna jest dodatkowo usługa roli **Serwer FTP → Usługa FTP**. W konsoli `inetmgr` witrynę tworzy się poprzez **Witryny → Dodaj witrynę sieci Web…** lub **Dodaj witrynę FTP…**.

- dokument startowy — **Dokument domyślny**;
- listowanie katalogu - **Przeglądanie katalogów**;
- nazwa hosta `www.firma01.local` wymaga wpisu `A` w DNS;
- dostęp z sieci często wymaga reguły zapory sieciowej dla protokołu TCP 80/21.

<!-- e2:cmd:iis -->
```cmd
netsh advfirewall firewall add rule name="HTTP" dir=in action=allow protocol=TCP localport=80 # HTTP
netsh advfirewall firewall add rule name="FTP" dir=in action=allow protocol=TCP localport=21 # FTP
netsh advfirewall firewall show rule name="HTTP" # badanie
```

## 7. Foldery współdzielone + NTFS

Istnieją dwa niezależne zestawy uprawnień dostępu do sieci: **Uprawnienia udziału** i **Uprawnienia NTFS/Zabezpieczenia**. Rezultatem jest przecięcie obu; jasne **Odmów** wygrywa. Dlatego użytkownik musi mieć dostęp zarówno do zasobu, jak i do folderu.

<!-- e2:cmd:shares -->
```cmd
mkdir C:\Dane # falcówka
net share Dane=C:\Dane /grant:Wszyscy,FULL # otwarcie dostępu publicznego
net share # lista
icacls C:\Dane # ACL
icacls C:\Dane /grant "FIRMA01\jkowalski:M" # pozwolenie modyfikacja NTFS
icacls C:\Dane /inheritance:d # wyłączenie dziedziczenia
net share Dane /delete # usuwanie udziału
```

Sprawdzanie od klienta:

<!-- e2:cmd:shareclient -->
```cmd
net use P: \\192.168.5.1\Dane /user:FIRMA01\jkowalski Start#1234 /persistent:no # połączenie
net view \\192.168.5.1 # udostępnione zasoby po poświadczeniach
dir P:\ # czytanie
echo test > P:\test.txt # nagrywać
net use P: /delete # zamknięcie
```

## 8. Kwoty

Limit ogranicza rozmiar folderu. **Przydział sztywny** nie pozwala na nagranie więcej niż limit, **elastyczny** jedynie zaznacza nadmiar. W konsoli `fsrm.msc` użyj **Zarządzanie przydziałami**; zakazać typów plików - **Zarządzanie osłonami plików**.

<!-- e2:cmd:fsrm -->
```cmd
dirquota quota add /Path:C:\Dane /Limit:10MB /Type:Hard # twardy limit
dirquota quota list # lista limitów
fsutil file createnew C:\Dane\test.dat 1048576 # plik testowy
dirquota quota delete /Path:C:\Dane # usunięcie limitu
```

## 9. GPO (`gpmc.msc`)

GPO to obiekt z ustawieniami. Zaczyna obowiązywać dopiero po **link** z domeną, witryną lub jednostką organizacyjną. Zasady dotyczące haseł domeny są edytowane na poziomie domeny; tapety, zakazy i połączenia dyskowe są zwykle na poziomie jednostki organizacyjnej użytkownika.

| Zadanie | Ścieżka |
|---|---|
| minimalna długość hasła | **Konfiguracja komputera → Zasady → Ustawienia systemu Windows → Ustawienia zabezpieczeń → Zasady konta → Zasady haseł** |
| blokada konta | **… → Zasady konta → Zasady blokady konta** |
| tapeta | **Konfiguracja użytkownika → Szablony administracyjne → Pulpit → Pulpit → Tapeta pulpitu** |
| blokada Panelu | **Konfiguracja użytkownika → Szablony administracyjne → Panel sterowania → Zabroń dostępu do Panelu sterowania i ustawień komputera** |
| dysk sieciowy | **Konfiguracja użytkownika → Preferencje → Ustawienia systemu Windows → Mapowania dysków** |

Sprawdź: `gpupdate /force`, następnie `gpresult /r` na kliencie.

## 10. Drukarka (serwer druku)

1. Ustal rolę **Usługi drukowania i zarządzania dokumentami**.
2. Otwórz `printmanagement.msc → Serwery wydruku → serwer → Drukarki`.
3. Dodaj drukarkę TCP/IP lub port lokalny zgodnie z żądaniem.
4. Włącz **Udostępnij tę drukarkę** i wpisz dokładny **Nazwa udziału**.
5. W zakładce **Zabezpieczenia** zaznacz pole **Drukowanie** przy wybranej grupie.
6. Na kliencie podłącz `\\serwer\nazwa` i, jeśli to konieczne, wydrukuj stronę testową.

## 11. RDP, zapora ogniowa, routing

Protokół RDP jest włączony w `sysdm.cpl` → **Zdalny** / **Zdalny pulpit**. Na zaporze sieciowej muszą być dozwolone reguły **Pulpit zdalny**. W przypadku RRAS rolę ustawia się poprzez **Dostęp zdalny**, a konfigurację rozpoczyna się w `rrasmgmt.msc` → **Konfiguruj i włącz Routing i dostęp zdalny**.

| Cel | Wybór |
|---|---|
| ruter między sieciami | **Routing LAN** |
| NAT | **Routing** + interfejs użytkownika w **NAT** |
| VPN | **DirectAccess i VPN (RAS)** |
| trasa statyczna | **IPv4 → Trasy statyczne** |

<!-- e2:cmd:rras -->
```cmd
ipconfig /all # adresy interfejsów
route print # trasy
ping 192.168.5.1 # połączenie
tracert 192.168.5.1 # ścieżka
```

## 12. Pliki wsadowe (również wymagane na serwerze)

Dla `.bat` obowiązują te same zasady co u klienta: `@echo off`, `rem`, `set /a`, `for /L`, `%1`. Przed zaliczeniem uruchom plik i sprawdź faktyczny wynik za pomocą poleceń `dir`, `type` lub `net user` - egzaminator ocenia stan, a nie piękny tekst skryptu.

## 13. Kontrola końcowa

1. W **Menedżer serwera** nie ma żółtego powiadomienia o niekompletnej konfiguracji.
2. Obiekt ma dokładną nazwę z zadania: jednostka organizacyjna, użytkownik, grupa, strefa, obszar, zasób, ośrodek lub drukarka.
3. Klient zostaje zrestartowany po zmianie nazwy lub dołączeniu do domeny.
4. Wynik jest testowany na kliencie, a nie tylko tworzony na serwerze.
5. Zrzuty ekranu przedstawiają kryterium: `ipconfig /all`, pomyślne `ping`, lista użytkowników/grup, wpis DNS, zakres DHCP, zasób lub strona IIS.

## Typowe błędy

| Wiadomość | Najczęstszy powód |
|---|---|
|  `Nie można skontaktować się z kontrolerem domeny Active Directory` | Klient DNS nie wskazuje na kontroler domeny |
|  `Wystąpił błąd systemowy 53.` | brak trasy lub nieprawidłowa ścieżka UNC |
|  `Wystąpił błąd systemowy 1326.` | nieprawidłowy login lub hasło |
|  `Wystąpił błąd systemowy 5.` | za mało praw |
|  `nie można skontaktować się z serwerem DHCP` | DHCP niedostępny lub nieautoryzowany |
