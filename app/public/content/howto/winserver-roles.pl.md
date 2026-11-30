# Role serwera Windows: jak zapamiętać kolejność kroków

Role serwera - 13% punktów, ale rozłożone na 1-3 punkty. Celem jest poznanie **ścieżki** do każdej roli i uniknięcie pomylenia kolejności. Szczegółowe kliknięcia znajdują się w ściądze „Windows Server”.

## 1. Ogólny schemat dowolnej roli

1. **Przygotowanie**: statyczny adres IP, nazwa serwera, wymagane foldery/pliki.
2. **Instalacja roli**: *Menedżer serwera → Zarządzaj → Dodaj rolę i funkcje* → rola (lub funkcja) → *Zainstaluj*.
3. **Konfiguracja poinstalacyjna** (żółta flaga): DC — *Promuj ten serwer na kontroler domeny*, DHCP — *Dokończ konfigurację funkcji DHCP*.
4. **Konsola ról** (`.msc`) → obiekt (strefa, obszar, witryna, drukarka, GPO...).
5. **Połączenia**: GPO → jednostka organizacyjna, DHCP → interfejs, IIS → IP/port, drukarka → udostępnianie.
6. **Sprawdź ze stacji** + zrzut ekranu: `nslookup`, `ipconfig /all`, przeglądarka, `\\SERWER\udział`, `gpresult /r`.

## 2. Co zależy od czego

| Pierwszy | Następnie | Dlaczego |
|---|---|---|
| Statyczny adres IP, DNS 127.0.0.1 | AD DS | DC nie może zmienić adresu |
| Nazwa serwera | AD DS | po promocji trudno to zmienić |
| Strefa odwrotna | Rekord A z polem wyboru PTR | w przeciwnym razie PTR nie zostanie utworzony |
| Folder + udział | profil, GPO z tapetą/płytami | Ścieżka UNC musi istnieć |
| Jednostka organizacyjna, użytkownicy w jednostce organizacyjnej | GPO powiązany z jednostką organizacyjną | GPO wpływa na obiekty wewnątrz jednostki organizacyjnej |
| DNS stacji = IP DC | dołączenie do domeny | domena jest przeszukiwana przez DNS |
| Zatrzymaj domyślną witrynę internetową | nowa strona o :80 | konflikt powiązań |

## 3. Konsole

| Rola | Konsola |
|---|---|
| Użytkownicy, jednostka organizacyjna, grupy | `dsa.msc` |
| DNS | `dnsmgmt.msc` |
| DHCP | `dhcpmgmt.msc` |
| GPO | `gpmc.msc` |
| IIS (WWW, FTP) | `inetmgr` |
| Drukarki | `printmanagement.msc` |
| Kwartalnictwo/limity FSRM | `fsrm.msc` |
| Routing/NAT | `rrasmgmt.msc` |
| Kopia zapasowa | `wbadmin.msc` |
| Polityka lokalna | `secpol.msc`, `gpedit.msc` |

## 4. „Gdzie jest to ustawienie?” - zasada dwóch gałęzi GPO

- **Konfiguracja komputera → Zasady → Ustawienia systemu Windows → Ustawienia zabezpieczeń**: hasła, blokowanie, audyt, uprawnienia użytkownika, Ctrl+Alt+Del przy logowaniu.
- **Konfiguracja użytkownika → Zasady → Szablony administracyjne**: Panel sterowania, tapety, regedit, cmd, Menedżer zadań, menu Start.
- **Konfiguracja użytkownika → Preferencje → Ustawienia systemu Windows → Mapowanie dysków**: dyski sieciowe.
- Nie GPO, lecz ustawienia konta: „nie może zmienić hasła”, profil, godziny logowania.

## Strony kreatora „Dodaj role i funkcje” (WS 2022)

*Zanim rozpoczniesz* → *Typ instalacji* → *Wybór serwera docelowego* → *Role serwera* → *Funkcje* → strona roli (opis) → **Usługi ról** (tylko dla ról z „usługami roli”) → *Potwierdzenie instalacji* → *Postęp instalacji*. Usługi ról: **Dostęp zdalny** → *DirectAccess i VPN (RAS)*, **Routing**, *Web Application Proxy*; **Serwer sieci Web (IIS)** → *Wspólne funkcje HTTP* (w tym **Przekierowanie HTTP**), *Zabezpieczenia* (w tym **Autoryzacja adresów URL**), *Serwer FTP → Usługa FTP*. Okno „Czy dodać funkcje wymagane przez …?” → **Dodaj funkcje**. Jeżeli po instalacji w Menedżerze serwera pojawi się żółta flaga, kliknij flagę ⚑: *Dokończ konfigurację funkcji DHCP*, *Podnieś poziom tego serwera do kontrolera domeny*, *Otwórz kreatora wstępnego* (Remote Access → RRAS, patrz: „Windows Server: RRAS”).

<!-- pack-e2 -->
## Sprawdzone polecenia otwierania konsol

<!-- e2:cmd:server -->
```cmd
servermanager # menedżer serwera
dsa.msc # użytkownicy i komputery AD
dnsmgmt.msc # menedżer DNS
dhcpmgmt.msc # DHCP
gpmc.msc # zarządzanie zasadami grupy
inetmgr # menedżer IIS
printmanagement.msc # zarządzanie drukowaniem
fsrm.msc # FSRM
rrasmgmt.msc # routingu i dostępu zdalnego
```

## Sprawdź przed oddaniem

1. W **Pulpit nawigacyjny** widoczne są zainstalowane role.
2. **Narzędzia** posiada wymaganą konsolę.
3. Nie ma żółtego powiadomienia o niekompletnej konfiguracji.
4. Weryfikacja z klienta wykonana.

Typowe sformułowanie `zainstaluj rolę …` zawsze oznacza pełne przejście kreatora, a nie tylko otwieranie konsoli.
