# Windows Server: role i usługi (Windows Server)

Instrukcje krok po kroku dla symulatora: [role](#/doc/winserver-roles), [domena](#/doc/winserver-domain), [GPO](#/doc/winserver-gpo), [DHCP](#/doc/winserver-dhcp), [IIS](#/doc/winserver-iis), [FTP](#/doc/winserver-ftp), [udostępnione foldery](#/doc/winserver-shares), [drukowanie](#/doc/winserver-print), [routing](#/doc/winserver-rras), [VPN](#/doc/winserver-vpn).

## Role i funkcje

#### Prostymi słowami

Rola to „zawód” serwera: DHCP, AD DS, IIS…; funkcje — drobne dodatki. Instaluje się w **Menedżer serwera (Server Manager)** → Dodaj role i funkcje (albo `Install-WindowsFeature`). Praktyka: [role](#/doc/winserver-roles).

#### Fakty i dlaczego tak

| Rola | Przeznaczenie |
|---|---|
| **Usługi domenowe Active Directory (AD DS)** | konta użytkowników/komputerów; **scentralizowane zarządzanie tożsamościami i uprawnieniami**; serwer = **kontroler domeny** (2012, 2016, 2019, 2022) |
| **Serwer DNS** | nazwy → IP; **wymagany dla AD** |
| **Serwer DHCP** | scentralizowane wydawanie IP i parametrów |
| **Serwer sieci Web (IIS)** | WWW (HTTP/HTTPS) i **FTP** (FTP — część IIS) |
| Usługi plików i magazynowania | udostępnione foldery, DFS, **FSRM**, deduplikacja |
| Usługi drukowania i zarządzania dokumentami | serwer wydruku |
| **Hyper-V** | **wirtualizacja** |
| **Usługi wdrażania systemu Windows (WDS)** | **instalacja OS przez sieć/zdalnie** (PXE) |
| Usługi WSUS | scentralizowane aktualizacje Windows |
| **Dostęp zdalny / Usługi zasad i dostępu sieciowego** | **routing**, NAT, VPN, RADIUS (NPS) — Internet klientom |
| Usługi pulpitu zdalnego (RDS) | dostęp terminalowy (**RDP, port 3389**, `mstsc`) |
| Usługi certyfikatów AD (AD CS) | PKI, certyfikaty |
| Usługi federacyjne AD (AD FS) | SSO między organizacjami |
| AD LDS / AD RMS | uboższy katalog / prawa do dokumentów |
| Kopia zapasowa systemu Windows Server | kopie zapasowe (funkcja) |

- „Centralne zarządzanie kontami/domena/kontroler” → AD DS; „nazwy na adresy” → DNS; „adresy IP” → DHCP; „strona/serwer FTP” → IIS (osobnej roli FTP nie ma); „instalacja przez sieć” → WDS; „aktualizacje” → WSUS; „routing/NAT/VPN” → Dostęp zdalny; „pulpit dla wielu” → RDS.
- **CAL** — licencja dostępu klientów (na użytkownika lub urządzenie). Edycje: Essentials, Standard, Datacenter; **Server Core** — bez GUI.
- **ISA Server / TMG** — stara zapora/proxy Microsoft. **AppLocker** — **reguły zezwalania/zakazywania uruchamiania aplikacji** (przez GPO).

#### Przykład krok po kroku: instalacja roli DHCP

1. Menedżer serwera → Zarządzaj → Dodaj role i funkcje → „Instalacja oparta na rolach” → ten serwer.
2. Pole „Serwer DHCP” → „Dodaj funkcje” → Zainstaluj.
3. Żółta flaga → „Ukończ konfigurację DHCP” (autoryzacja w AD).

PowerShell (`` ` `` — przeniesienie wiersza):

```
Install-WindowsFeature DHCP `
  -IncludeManagementTools
```

`-IncludeManagementTools` — też konsola zarządzania, inaczej rola bez okna ustawień.

#### Pułapki na egzaminie

- Serwer FTP — **IIS (Serwer sieci Web)**, nie „Usługi plików”.
- Instalacja OS przez sieć — **WDS**, nie WSUS.
- Routing/NAT — **Dostęp zdalny (RRAS)**, nie DHCP i nie DNS.
- CAL — na **dostęp klienta do serwera**, nie na Windows Server.
- AppLocker — uruchamianie programów, nie blokada konta.

#### Sprawdź się

1. Rola do wydawania adresów IP?
2. Rola do wyjścia klientów do Internetu (NAT)?
3. Przez którą rolę witryna FTP?

<details><summary>Odpowiedź</summary>

1. Serwer DHCP.
2. Dostęp zdalny (RRAS).
3. Serwer sieci Web (IIS).

</details>

## Active Directory (AD DS)

#### Prostymi słowami

Wszystkie konta firmy na jednym serwerze — kontrolerze domeny: logowanie na dowolnym komputerze domeny jednym loginem. Praktyka: [domena](#/doc/winserver-domain).

#### Fakty i dlaczego tak

| Pojęcie | Po polsku | Istota |
|---|---|---|
| Domena | domena | granica administracji (`firma.local`) |
| Drzewo | drzewo | domeny ze wspólną przestrzenią nazw |
| **Las** | **las** | jedno+ drzewa; **minimum jedno drzewo domeny (jedna domena)** |
| **OU** | jednostka organizacyjna | kontener (`Księgowość`, `Uczniowie`); do niego linkuje się GPO, deleguje uprawnienia |
| Lokacja | lokacja | fizyczne miejsce (podsieci), replikacja |
| **Kontroler domeny (DC)** | | trzyma **bazę AD (NTDS.dit)** — konta domenowe |
| Wykaz globalny (GC) | Global Catalog | częściowa kopia wszystkich obiektów lasu |
| Role FSMO | | 5 ról masterów operacji (po jednym DC) |

- AD DS wymaga **DNS** (rekordy SRV); u klienta **DNS = adres DC** (np. 10.0.0.1) — inaczej nie znajdzie `_ldap._tcp.firma.local` (8.8.8.8 nie zna `firma.local`). Drzewo: `firma.local`, `krakow.firma.local`.
- Nazwa logowania: UPN `jan@firma.local` (**może być dłuższa niż 100 bajtów**); sAMAccountName `FIRMA\jan` (pre-Windows 2000) — do 20 znaków.
- Właściwości konta: profil, folder macierzysty, godziny logowania, termin, zakładka Dial-in (**numer do oddzwaniania — oddzwonienie**).

#### Przykład krok po kroku: utwórz domenę i podłącz klienta

1. Serwer: statyczne IP 10.0.0.1, DNS = 127.0.0.1/10.0.0.1.
2. Dodaj role i funkcje → „Usługi domenowe Active Directory” → „Podnieś poziom tego serwera do kontrolera domeny”.
3. „Dodaj nowy las” → `firma.local` → hasło DSRM → Zainstaluj → restart.
4. Klient: DNS = 10.0.0.1 → Ustawienia → System → Informacje → Domena lub grupa robocza → Domena: `firma.local` → restart.

#### Pułapki na egzaminie

- „Las musi zawierać co najmniej…” → **jedno drzewo (jedna domena)**.
- Konta domeny — w **bazie AD na DC**, nie w SAM komputera.
- Klient nie dołącza się → najczęściej **zły DNS**.
- UPN > 100 bajtów; 20 znaków — sAMAccountName.

#### Sprawdź się

1. Co minimalnie zawiera las?
2. Jaki DNS u klienta do wejścia w domenę?
3. Gdzie numer do oddzwaniania?

<details><summary>Odpowiedź</summary>

1. Jedno drzewo z jedną domeną.
2. Adres kontrolera domeny.
3. Zakładka Dial-in (Telefonowanie) — „oddzwanianie”.

</details>

### Grupy

#### Prostymi słowami

Typ: **zabezpieczeń (security)** — do uprawnień, **dystrybucyjna** — tylko listy e-mail. Zakres: skąd członkowie i gdzie działają uprawnienia.

#### Fakty i dlaczego tak

| Zakres | Członkowie | Gdzie używana |
|---|---|---|
| **Lokalna domeny** | z dowolnej domeny lasu | uprawnienia **tylko w swojej domenie** |
| **Globalna** | tylko z **swojej** domeny | w dowolnej domenie lasu |
| **Uniwersalna** | z dowolnej domeny lasu | w całym lesie (w GC) |
| Lokalna komputera | | tylko na jednym PC (SAM, `lusrmgr.msc`) |

- Strategia **AGDLP**: Account → Global → Domain Local → Permission (konta do globalnej, ją — do lokalnej domeny, jej — uprawnienia do folderu).
- Wbudowane: Administratorzy domeny, Użytkownicy domeny, Operatorzy kont, Operatorzy kopii zapasowych, **Wszyscy (Everyone) — najmniejsze uprawnienia**.

#### Przykład krok po kroku: AGDLP dla folderu „Faktury”

1. Konta `anna`, `piotr` (A) w globalnej `G_Ksiegowosc` (G).
2. `G_Ksiegowosc` w lokalnej domeny `DL_Faktury_Zmiana` (DL).
3. Faktury → Zabezpieczenia → `DL_Faktury_Zmiana` = Modyfikacja (P).

#### Pułapki na egzaminie

- **Lokalna domeny** — uprawnienia **tylko w swojej domenie**; **Globalna** — członkowie **tylko ze swojej**.
- Dystrybucyjna **nie może** dostawać uprawnień do folderów.
- Najmniejsze uprawnienia — **Wszyscy**, nie Goście.

#### Sprawdź się

1. Z jakich domen członkowie globalnej?
2. Czy można dać uprawnienia grupie dystrybucyjnej?
3. Litera P w AGDLP?

<details><summary>Odpowiedź</summary>

1. Tylko ze swojej.
2. Nie, tylko zabezpieczeń.
3. Permission — uprawnienia do zasobu.

</details>

### Polecenia AD (ds*)

#### Prostymi słowami

Polecenia na `ds` (directory service) robią to samo co konsola AD: add, mod, rm, query, get, move.

#### Fakty i dlaczego tak

| Polecenie | Działanie |
|---|---|
| **`dsadd`** user/group/ou/computer/contact | **dodaj obiekty** |
| `dsmod` | zmień |
| **`dsrm`** | **usuń obiekt/OU** |
| `dsquery`, `dsget` | wyszukiwanie / właściwości |
| `dsmove` | przenieś/zmień nazwę |
| **`redircmp`** | **domyślna OU dla nowych komputerów** (zamiast kontenera Computers → GPO) |
| `redirusr` | to samo dla użytkowników |
| `csvde`, `ldifde` | import/eksport (CSV / LDIF) |
| `netdom join`, `dcdiag`, `repadmin` | dołączenie, diagnostyka DC, replikacja |
| `dsa.msc` | Użytkownicy i komputery usługi AD |

- DN: `CN=` nazwa obiektu, `OU=` jednostka, `DC=` części domeny.

#### Przykład krok po kroku: utwórz OU i użytkownika

```
dsadd ou "OU=Klasa,DC=firma,DC=local"
dsadd user ^
 "CN=jan,OU=Klasa,DC=firma,DC=local" ^
 -pwd Zaq12wsx
```

Usuń OU wraz z zawartością:

```
dsrm -subtree ^
 "OU=Klasa,DC=firma,DC=local"
```

`DC=firma,DC=local` = `firma.local`; `-pwd` — hasło; `-subtree` — z zawartością.

#### Pułapki na egzaminie

- Usunięcie OU — **`dsrm`**, nie `dsmod` i nie `dsdel`.
- OU dla nowych **komputerów** — `redircmp`; użytkowników — `redirusr`.
- `dsa.msc` — konsola AD, nie „Zarządzanie dyskami”.

#### Sprawdź się

1. Dodać kontakt do AD?
2. Co robi `redircmp`?

<details><summary>Odpowiedź</summary>

1. `dsadd contact …`.
2. Ustawia domyślną OU dla kont komputerów.

</details>

## Zasady grupy (GPO)

#### Prostymi słowami

GPO — „rozkaz” powiązany (link) z domeną lub OU i działający na wszystkich w środku. Praktyka: [GPO](#/doc/winserver-gpo).

#### Fakty i dlaczego tak

- Zarządzanie: **konsola GPMC (`gpmc.msc`)**; edycja — Edytor zarządzania zasadami grupy; lokalnie — `gpedit.msc`.
- Kolejność **LSDOU**: Lokalne → Lokacja → Domena → OU — **ostatnia wygrywa**. Blokowanie dziedziczenia i **Wymuszone (Enforced)**.
- Dwie części: **Konfiguracja komputera** (na komputery przy rozruchu) i **Konfiguracja użytkownika** (na użytkowników przy logowaniu).
- Zastosuj: **`gpupdate /force`** (nie czekać 90 minut); wynik: **`gpresult /r`** — **wynikowy zestaw zasad (RSoP)**.
- Zadania: skrót na pulpitach wszystkich użytkowników domeny (**najszybszy sposób**), instalacja .msi, przekierowanie folderów, skrypty logowania, menu Start, AppLocker, **audyt** (→ dziennik **Zabezpieczenia**).

#### Przykład krok po kroku: tapeta dla uczniów

1. `gpmc.msc` → Domena → OU `Uczniowie` → „Utwórz obiekt zasad grupy w tej domenie i umieść tu link…” → nazwa `Tapeta` → Edytuj.
2. Konfiguracja użytkownika → Zasady → Szablony administracyjne → Pulpit → Pulpit → „Tapeta pulpitu” → Włączone → `\\serwer\tapety\t.jpg`.
3. U klienta: `gpupdate /force`, przelogowanie; sprawdzenie — `gpresult /r`.

#### Pułapki na egzaminie

- Kolejność **L-S-D-OU**; wygrywa **ostatnia (OU)** bez „Wymuszone”.
- `gpresult` — pokaż wynik, `gpupdate` — zastosuj.
- Skrót dla **wszystkich** użytkowników domeny — przez **GPO**.
- Audyt w **Zabezpieczenia**.

#### Sprawdź się

1. GPO domeny zakazuje Panelu sterowania, GPO OU zezwala — wynik?
2. Zastosować zasady natychmiast?
3. Co znaczy „Wymuszone”?

<details><summary>Odpowiedź</summary>

1. Zezwolenie — OU ostatnia (jeśli domenowa nie „Wymuszone”).
2. `gpupdate /force`.
3. Ustawień nie wolno nadpisać niżej i blokować dziedziczeniem.

</details>

### Zasady haseł i blokady

#### Prostymi słowami

Reguły haseł domeny — w Default Domain Policy: Konfiguracja komputera → Ustawienia zabezpieczeń → Zasady konta → Zasady haseł.

#### Fakty i dlaczego tak

| Parametr | Domyślnie |
|---|---|
| Historia haseł | 24 |
| Maksymalny okres ważności hasła | 42 dni (**0 = nigdy nie wygasa**) |
| Minimalny okres ważności | 1 dzień |
| Minimalna długość hasła | 7 |
| **Hasło musi spełniać wymagania co do złożoności** | wł.: **≥ 6 znaków**, 3 z 4 kategorii, bez nazwy użytkownika |
| Próg blokady / czas blokady | 0 / 30 min |

- Lokalnie (nie domena): `secpol.msc` → zasady haseł w zasadach zabezpieczeń lokalnych.

#### Przykład krok po kroku: sprawdzamy hasło pod złożoność

`jkowal`, złożoność wł.: `kot12` — 5 znaków → nie; `kotek123` — 2 grupy → nie; `Kotek123` — 3 grupy, 8 znaków → tak; `Jkowal!2` — nazwa użytkownika → nie.

#### Pułapki na egzaminie

- Złożoność — **min. 6 znaków** („7” — osobny parametr Minimalna długość).
- Maksymalny okres **0** — **nigdy nie wygasa**.
- Niedomenowy serwer — `secpol.msc`, nie GPMC.

#### Sprawdź się

1. Czy `Abc12` przechodzi przy złożoności?
2. Maksymalny okres = 0?
3. Ile ostatnich haseł pamięta domena?

<details><summary>Odpowiedź</summary>

1. Nie: tylko 5 znaków.
2. Nigdy nie wygasa.
3. 24.

</details>

## Profile użytkowników

#### Prostymi słowami

Profil — „plecak” użytkownika: pulpit, dokumenty, ustawienia. Lokalny — na PC, mobilny — na serwerze (idzie za osobą), obowiązkowy — wspólny, zawsze resetowany.

#### Fakty i dlaczego tak

| Profil | Gdzie | Cecha |
|---|---|---|
| **Lokalny** | `C:\Users\…` | przy pierwszym logowaniu |
| **Mobilny (roaming)** | **na serwerze**, kopiowany przy wejściu/wyjściu | zmiany zapisują się; na każdym PC |
| **Obowiązkowy (mandatory)** | na serwerze | **NTUSER.DAT → NTUSER.MAN**; zmiany się nie zapisują |
| **Tymczasowy (temporary)** | lokalnie, TEMP | **gdy profilu mobilnego nie udało się załadować**; **usuwany po wylogowaniu** |

- Ścieżka: `\\serwer1\dane$\%username%` (`$` — ukryty zasób). Zasada „Ustaw ścieżkę profilu mobilnego” `\\serwer\profile` → profil w `\profile\jkowal`.
- Przekierowanie folderów, Folder macierzysty — osobisty folder na serwerze literą dysku (np. `H:`).

#### Przykład krok po kroku: profil mobilny dla jkowal

1. Folder `D:\dane`, udział `dane$`, uprawnienia dla Użytkownicy domeny.
2. `dsa.msc` → jkowal → Profil → Ścieżka profilu: `\\serwer1\dane$\%username%`.
3. Przy wyjściu profil zapisuje się w `\\serwer1\dane$\jkowal` (Win 10/11: sufiks `jkowal.V6`).
4. Obowiązkowy: `NTUSER.DAT` → `NTUSER.MAN`.

#### Pułapki na egzaminie

- **Mandatory = NTUSER.MAN**, nie `NTUSER.DAT` i nie `.MDT`.
- Tymczasowy — **gdy mobilny się nie załadował**, **usuwany po wyjściu**.
- Obowiązkowy — na serwerze, zmiany się nie zapisują.

#### Sprawdź się

1. Plik dla obowiązkowy?
2. Co ze zmianami tymczasowego po wyjściu?
3. Zasada `\\serwer\profile` — gdzie profil `anowak`?

<details><summary>Odpowiedź</summary>

1. `NTUSER.MAN`.
2. Przepadną — profil usuwany.
3. `\\serwer\profile\anowak`.

</details>

## DNS

#### Prostymi słowami

DNS — książka telefoniczna: nazwa → IP; strefy z rekordami różnych typów.

#### Fakty i dlaczego tak

| Rekord | Przeznaczenie |
|---|---|
| **A** | nazwa → **IPv4 (32 bity)** |
| **AAAA** | nazwa → IPv6 (128 bitów) |
| **CNAME** | **alias** dla rekordu A |
| **MX** | serwer pocztowy domeny |
| **NS** | autorytatywny serwer nazw (tworzony **automatycznie** ze strefą) |
| **SOA** | początek uprawnień (automatycznie) |
| **PTR** | IP → nazwa (strefa odwrotna, `…in-addr.arpa`) |
| **SRV** | usługi (AD: `_ldap._tcp`) |
| TXT | tekst (SPF) |

- Strefy: **strefa wyszukiwania do przodu** (nazwa → IP), **wsteczna** (IP → nazwa); podstawowa (edytowalna), pomocnicza (kopia do odczytu), skrótowa (tylko NS), zintegrowana z AD (kopiowana na wszystkie DC).
- `nslookup nazwa` — zapytanie proste; `nslookup -type=mx domena` — MX. Port **53** UDP/TCP. Klient: `ipconfig /flushdns`, `/displaydns`, `/registerdns`, `ipconfig /all`.

#### Przykład krok po kroku: nazwa www dla serwera

1. `dnsmgmt.msc` → Strefy wyszukiwania do przodu → Nowa strefa → podstawowa → `firma.local` (SOA i NS same).
2. „Nowy host (A lub AAAA)…” → `serwer1` = 10.0.0.1; „Nowy alias (CNAME)…” → `www` → `serwer1.firma.local`.
3. Klient: `ipconfig /flushdns`, `nslookup www.firma.local` → 10.0.0.1.

#### Pułapki na egzaminie

- Nazwa → IPv4 = **A**; alias = **CNAME**; PTR — w strefie **odwrotnej**.
- Nowa strefa prosta **sama** tworzy **SOA i NS**.

#### Sprawdź się

1. Rekord serwera pocztowego domeny?
2. Jakie rekordy tworzą się ze strefą?
3. MX dla `firma.pl` z cmd?

<details><summary>Odpowiedź</summary>

1. MX.
2. SOA i NS.
3. `nslookup -type=mx firma.pl`.

</details>

## DHCP

#### Prostymi słowami

DHCP wydaje IP na czas (dzierżawa) razem z bramą, DNS, domeną; zastrzeżenie — stałe IP po MAC. Praktyka: [DHCP](#/doc/winserver-dhcp).

#### Fakty i dlaczego tak

- Proces **DORA**: Discover → Offer → Request → Acknowledge (UDP 67 serwer / 68 klient; Discover rozgłoszeniowy — potrzebny DHCP relay dla innej podsieci).
- **Zakres (scope)** — pula; **wykluczenia** — adresy poza rozdawaniem; **zastrzeżenie (rezerwacja)** — **konkretne IP po adresie MAC**; czas dzierżawy.
- Opcje: **003 Router** (brama), **006 DNS**, **015 Nazwa domeny**.
- W domenie serwer **autoryzować** w AD (inaczej nie rozdaje). Nieaktywny zakres — **czerwona strzałka w dół**.
- Brak DHCP → **APIPA 169.254.0.1 – 169.254.255.254** (169.254.0.0/16).
- Sprawdzenie u klienta: `ipconfig /release` + `/renew`.

#### Przykład krok po kroku: zakres dla 192.168.10.0/24

1. `dhcpmgmt.msc` → IPv4 → „Nowy zakres”: 192.168.10.100–192.168.10.200, maska 255.255.255.0.
2. Wykluczenia w razie potrzeby (np. 192.168.10.150); czas dzierżawy.
3. Opcje: 003 = 192.168.10.1, 006 = 192.168.10.2, 015 = `firma.local`.
4. Aktywuj zakres; serwer → Autoryzuj (w domenie).
5. Klient: `ipconfig /release`, `ipconfig /renew`, `ipconfig /all`.

#### Pułapki na egzaminie

- Stałe IP po MAC → **zastrzeżenie**, nie wykluczenie.
- **169.254.x.x** → APIPA (DHCP nie odpowiedział).
- Porty: serwer **67**, klient **68**, UDP. Brama — **003**, DNS — **006**.

#### Sprawdź się

1. Pierwsza litera DORA?
2. Drukarka zawsze 192.168.10.50 — co ustawić?
3. Klient dostał 169.254.12.7 — co to?

<details><summary>Odpowiedź</summary>

1. Discover — szukanie serwera DHCP.
2. Zastrzeżenie po MAC drukarki.
3. APIPA — DHCP nie odpowiedział.

</details>

## IIS, FTP, WWW

#### Prostymi słowami

IIS — serwer webowy Microsoft: witryny WWW i FTP. Praktyka: [IIS](#/doc/winserver-iis), [FTP](#/doc/winserver-ftp).

#### Fakty i dlaczego tak

- WWW: HTTP **80**, HTTPS **443**; FTP: **20 (dane), 21 (sterowanie)**; witryna FTP — w **IIS**.
- FTP: tryb aktywny (serwer sam łączy się do danych — blokuje zapora klienta) / pasywny (lepiej przez NAT); uwierzytelnianie anonimowe (login `anonymous`; wyłączone → login/hasło) / podstawowe (hasło jawnie → FTPS dla ochrony).

#### Przykład krok po kroku: witryna FTP tylko dla użytkowników

1. Dodaj role i funkcje → IIS → Usługi ról: „Serwer FTP”.
2. `inetmgr` → Witryny → „Dodaj witrynę FTP…” → `ftp`, ścieżka `C:\ftp`.
3. Port 21, „Bez protokołu SSL” (FTPS — z certyfikatem).
4. Uwierzytelnianie: tylko Podstawowe (anonimowe wył.); Autoryzacja: użytkownicy + Odczyt/Zapis.
5. Klient: `ftp 10.0.0.1`.

#### Pułapki na egzaminie

- Witryna FTP — w **IIS**, nie „Usługi plików”.
- Porty FTP — **20 i 21**.
- Anonimowe wył. → potrzebny login/hasło.

#### Sprawdź się

1. Port poleceń FTP?
2. Który tryb przez NAT?

<details><summary>Odpowiedź</summary>

1. 21 (sterowanie).
2. Pasywny.

</details>

## Usługi plików

#### Prostymi słowami

Wspólny „magazyn” folderów: dwie bramy (udział + NTFS, rygorystyczniejsze), DFS (jedno drzewo), FSRM (przydziały i zakaz typów). Praktyka: [udostępnione foldery](#/doc/winserver-shares).

#### Fakty i dlaczego tak

- Udostępnianie: udział + NTFS → bardziej rygorystyczne; ukryty udział `nazwa$`; **Mapowanie** — `net use Z: \\serwer\dane` albo GPO.
- **DFS**: przestrzenie nazw (`\\firma.local\dane` — foldery na różnych serwerach) + replikacja.
- **FSRM (Menedżer zasobów serwera plików)**: **Przydziały (quotas)** na folder — **twardy** (zakaz zapisu ponad limit) / **miękki** (tylko powiadomienie); **ekranowanie plików** — blokada typów (.mp3, .exe); **Raporty magazynu**.
- **Przydziały dyskowe NTFS** — na wolumin i użytkownika (Właściwości dysku → Przydział).
- **Kopie w tle (Shadow Copies)** — poprzednie wersje (Właściwości → Poprzednie wersje).

#### Przykład krok po kroku: przydział 100 MB i zakaz MP3 na folderze

1. Dodaj role i funkcje → Usługi plików i magazynowania → „Menedżer zasobów serwera plików”.
2. Zarządzanie przydziałami → Utwórz przydział: `D:\Dane`, 100 MB, **twardy**.
3. Zarządzanie osłonami plików → Osłony plików → Utwórz osłonę plików: `D:\Dane`, „Pliki audio i wideo”, aktywne.
4. Sprawdzenie: zapisać `.mp3` → odmowa.

#### Pułapki na egzaminie

- **Twardy** — zakaz zapisu, **miękki** — tylko powiadamia.
- Zakaz typów — **ekranowanie plików** (FSRM), nie uprawnienia NTFS.
- Przydziały FSRM — na folder; przydziały NTFS — na wolumin i użytkownika.

#### Sprawdź się

1. Który przydział powiadamia, ale pozwala przekroczyć?
2. Zakazać `.exe` w folderze?

<details><summary>Odpowiedź</summary>

1. Miękki.
2. Ekranowanie plików w FSRM.

</details>

## Serwery wydruku

#### Prostymi słowami

Drukarka na serwerze rozdawana po sieci: sterowniki, kolejka i uprawnienia w jednym miejscu. Praktyka: [drukowanie](#/doc/winserver-print).

#### Fakty i dlaczego tak

- `printmanagement.msc` (Zarządzanie drukowaniem); wdrażanie przez GPO.
- Prawa: **Drukuj**, **Zarządzaj dokumentami** (cudze zadania w kolejce — **nie zawiera druku**), **Zarządzaj drukarką** (ustawienia drukarki).
- Zaawansowane: dostępność w godzinach (np. 8:00–16:00), priorytet (99 > 1), pula drukarek (identyczne urządzenia pod jedną nazwą → zadanie na wolne).

#### Przykład krok po kroku: sekretarz zarządza kolejką i drukuje

1. `printmanagement.msc` → Drukarki → Właściwości → Zabezpieczenia.
2. Dodaj `Sekretariat` → Zezwól: **Drukuj** + **Zarządzaj dokumentami**.

#### Pułapki na egzaminie

- Zarządzaj dokumentami **bez** Drukuj → drukować nie można.
- Pula — urządzenia pod jedną nazwą (wolne); priorytet — kolejność druku.

#### Sprawdź się

1. Tylko „Zarządzaj dokumentami” — drukuje?
2. Drukarka przyjmuje zadania tylko w dzień?

<details><summary>Odpowiedź</summary>

1. Nie, potrzebne Drukuj.
2. Zaawansowane → „Dostępna od … do …”.

</details>

## Hyper-V

#### Prostymi słowami

„Komputery w komputerze”; przełącznik wirtualny — przełącznik wewnątrz serwera dla VM.

#### Fakty i dlaczego tak

- Hipernadzorca **typu 1** (bare-metal); wymaga **VT-x / AMD-V** (+ SLAT), 64-bit.
- Dyski **VHD/VHDX** (VHD ≤2 TB, VHDX ≤64 TB); **przełączniki wirtualne**: **zewnętrzny** (fizyczna sieć), **wewnętrzny** (VM + host), **prywatny** (tylko VM); **punkty kontrolne (checkpoints)**; Generacja 1 (BIOS) / 2 (UEFI, Secure Boot).
- VirtualBox — typ 2, **nie** narzędzie zdalnej administracji.

#### Przykład krok po kroku: który przełącznik wybrać

1. VM do Internetu i LAN → **zewnętrzny**. 2. VM + host, bez LAN → **wewnętrzny**. 3. Tylko VM między sobą → **prywatny**.

#### Pułapki na egzaminie

- Hyper-V — **typ 1**, VirtualBox — typ 2.
- Bez VT-x/AMD-V w BIOS nie działa.
- „Prywatny” nie widzi hosta; „wewnętrzny” — widzi.

#### Sprawdź się

1. Łączność VM tylko między sobą?
2. Która generacja używa UEFI?

<details><summary>Odpowiedź</summary>

1. Prywatny.
2. Generacja 2.

</details>

## WDS i WSUS

#### Prostymi słowami

WDS — instalacja Windows przez sieć; WSUS — lokalny magazyn aktualizacji Microsoft.

#### Fakty i dlaczego tak

- **WDS**: instalacja OS przez **PXE** (rozruch kartą sieciową przed OS); obrazy `boot.wim` (rozruchowy, Windows PE) i `install.wim` (instalacyjny); wymaga AD DS, **DHCP**, DNS.
- **WSUS**: aktualizacje pobierane raz, admin je **zatwierdza**, klienci biorą z LAN (adres przez GPO).

#### Przykład krok po kroku: instalacja Windows na 20 komputerach przez sieć

1. Serwer: AD DS, DNS, DHCP + rola Usługi wdrażania systemu Windows.
2. Konsola WDS → dodaj `boot.wim` i `install.wim` (z `sources` na DVD Windows).
3. Na PC: PXE w BIOS → F12 → ładuje się `boot.wim`, instalacja z `install.wim`.

#### Pułapki na egzaminie

- Instalacja OS przez sieć — **WDS**, nie WSUS i nie RDS.
- WDS nie działa bez **DHCP**.
- WSUS: aktualizacje **zatwierdza** administrator, nie wszystkie.

#### Sprawdź się

1. Który obraz uruchamia instalację, a który zawiera system?
2. Czym WSUS pomaga przy wolnym internecie?

<details><summary>Odpowiedź</summary>

1. `boot.wim` — rozruchowy, `install.wim` — instalacyjny.
2. Aktualizacje pobiera się raz, PC biorą je z LAN.

</details>

## Kopia zapasowa i RAID w Windows Server

#### Prostymi słowami

Kopia zapasowa ratuje przed błędami/wirusami/awarią; RAID — przed awarią **jednego dysku** w trakcie pracy (nie przed usunięciem pliku). Potrzebne oba.

#### Fakty i dlaczego tak

- **Kopia zapasowa systemu Windows Server** (`wbadmin`): pełna, przyrostowa (tylko zmienione), **stan systemu (System State)** — rejestr, baza AD, rozruch; **odtworzenie bare-metal**; przywracanie AD — tryb **DSRM** (hasło przy podnoszeniu do DC).
- Kopi okresowych nie można na **DVD-ROM** (tylko odczyt).
- RAID programowo — **dyski dynamiczne** (`diskmgmt.msc`/diskpart):

| Wolumin | RAID | Min. dysków | Pojemność |
|---|---|---|---|
| prosty | — | 1 | |
| łączony (spanned) | JBOD | 2 | suma |
| **rozłożony (striped)** | **RAID 0** | 2 | suma, bez ochrony |
| **dublowany (mirrored)** | **RAID 1** | 2 | połowa |
| **RAID-5** | RAID 5 | **3** | (n−1) × C — tylko Server |

- **Storage Spaces (Miejsca do magazynowania)**: simple (~RAID 0), two-way/three-way mirror (~RAID 1), parity (~RAID 5). Hot-swap — wymiana bez wyłączania.
- Niezawodność + wydajność (CKE) → **RAID 1**.

#### Przykład krok po kroku: liczymy pojemność

4 dyski po 2 TB: RAID 0 → 8 TB; RAID 1 → 2 TB; RAID-5 → (4−1)×2 = **6 TB**.

#### Pułapki na egzaminie

- RAID-5 — minimum **3** dyski.
- Striped = RAID 0, **bez ochrony**.
- Przywracanie AD — **DSRM**, nie tryb awaryjny.
- DVD-ROM — tylko odczyt, nie dla kopii.

#### Sprawdź się

1. Pojemność RAID-5 z 3×1 TB?
2. Kopia tylko zmienionych danych?
3. Tryb przywracania bazy AD?

<details><summary>Odpowiedź</summary>

1. 2 TB.
2. Przyrostowa.
3. DSRM.

</details>

## Monitorowanie i zdalne zarządzanie

#### Prostymi słowami

Dzienniki — „czarna skrzynka”, monitory — „deska rozdzielcza”, RDP — zdalne zarządzanie.

#### Fakty i dlaczego tak

- **Podgląd zdarzeń → Zabezpieczenia** — logowania i operacje na plikach (**tylko przy włączonym audycie**: GPO → Zasady lokalne → Zasady inspekcji).
- **Monitor niezawodności** — **indeks stabilności** (1–10); Monitor wydajności (`perfmon`); Menedżer zadań; Monitor zasobów.
- RDP (3389), PowerShell Remoting, **RSAT** (konsole serwera na PC klienta); VNC (RealVNC — pełna zdalna kontrola).
- SNMP: menedżer odpytuje agentów; **trap** — agent **sam** zgłasza zdarzenie.

#### Przykład krok po kroku: kto próbował się zalogować w nocy

1. GPO → Konfiguracja komputera → Ustawienia zabezpieczeń → Zasady lokalne → Zasady inspekcji → „Przeprowadź inspekcję zdarzeń logowania” → Sukces + Niepowodzenie.
2. `gpupdate /force`; `eventvwr.msc` → Zabezpieczenia → filtr 4624 (udane) / 4625 (nieudane).

#### Pułapki na egzaminie

- Próby logowania — **Zabezpieczenia**, nie System.
- Trap wysyła **agent**, nie menedżer.
- Indeks stabilności — Monitor niezawodności, nie Menedżer zadań.

#### Sprawdź się

1. Gdzie indeks stabilności?
2. Komunikat SNMP od agenta sam — nazwa?

<details><summary>Odpowiedź</summary>

1. Monitor niezawodności (`perfmon /rel`).
2. Trap.

</details>

## Częste pułapki na egzaminie

#### Prostymi słowami

Pytania, na których najczęściej się myli.

#### Lista z wyjaśnieniami

- Las = **minimum jedno drzewo (jedna domena)**; konta — w **bazie danych DC**.
- Przed AD DS potrzebny **DNS**; u klienta DNS → DC, inaczej nie znajdzie SRV.
- **Lokalna domeny** — uprawnienia tylko w swojej domenie; **globalna** — członkowie tylko ze swojej; Wszyscy — najmniejsze uprawnienia.
- **Mandatory = NTUSER.MAN**; **tymczasowy** — gdy mobilny się nie załadował, usuwany po wyjściu.
- Nowa strefa tworzy **SOA i NS**; nazwa → IPv4 = **A**, alias = **CNAME**.
- IP po MAC → **zastrzeżenie DHCP**; bez DHCP → **169.254.x.x (APIPA)**.
- Witryna FTP — w **IIS**; porty FTP **20 i 21**.
- OS przez sieć → **WDS**; routing → **Usługi zasad i dostępu sieciowego / Routing i dostęp zdalny**.
- **`dsrm`** usuwa OU; **`redircmp`** — OU dla komputerów; **`gpresult`** — wynikowe zasady.
- Złożoność → **min. 6 znaków**; maks. okres 0 → nigdy nie wygasa.

#### Sprawdź się

1. Jaką rolę przed/wraz z AD DS?
2. Polecenie wynikowych zasad u klienta?
3. Profil, gdy mobilny się nie załadował?

<details><summary>Odpowiedź</summary>

1. Serwer DNS.
2. `gpresult /r`.
3. Tymczasowy.

</details>
