# Windows Server: role i usługi (Windows Server)

To lekcja, a nie ściąga. W każdym rozdziale: „prostymi słowami”, fakty z wyjaśnieniem, przykład krok po kroku, pułapki z testu i pytania do samosprawdzenia. Nazwy okien — dokładnie jak w polskim Windows Server 2022.

Instrukcje krok po kroku dla symulatora: [role](#/doc/winserver-roles), [domena](#/doc/winserver-domain), [GPO](#/doc/winserver-gpo), [DHCP](#/doc/winserver-dhcp), [IIS](#/doc/winserver-iis), [FTP](#/doc/winserver-ftp), [udostępnione foldery](#/doc/winserver-shares), [drukowanie](#/doc/winserver-print), [routing](#/doc/winserver-rras), [VPN](#/doc/winserver-vpn).

## Role i funkcje

#### Prostymi słowami

Świeży Windows Server prawie nic nie umie „dla sieci”. Sam wybierasz, kim ma być: rozdawać adresy (DHCP), przechowywać konta (AD DS), pokazywać strony (IIS) itd. Każdy taki „zawód” serwera nazywa się rola. Drobne dodatki (np. program kopii zapasowej) nazywają się funkcjami. Jak aplikacje w telefonie: instalujesz tylko potrzebne. Praktyka: [role](#/doc/winserver-roles).

#### Fakty i dlaczego tak

Dodaje się je w **Menedżer serwera (Server Manager)** → Dodaj role i funkcje (albo PowerShell `Install-WindowsFeature`).

| Rola | Ang. | Przeznaczenie |
|---|---|---|
| **Usługi domenowe Active Directory** | AD DS | konta użytkowników, komputerów, obiektów; **scentralizowane zarządzanie tożsamościami i uprawnieniami**; serwer = **kontroler domeny** |
| **Serwer DNS** | DNS | nazwy → IP; **obowiązkowy dla AD** |
| **Serwer DHCP** | DHCP | scentralizowane rozdawanie IP i parametrów |
| **Serwer sieci Web (IIS)** | IIS | WWW (HTTP/HTTPS) i **FTP** (FTP — część IIS) |
| Usługi plików i magazynowania | File and Storage Services | foldery udostępnione, DFS, **FSRM**, deduplikacja |
| Usługi drukowania i zarządzania dokumentami | Print and Document Services | serwer wydruku |
| **Hyper-V** | | **wirtualizacja** (2012, 2016, 2019, 2022) |
| **Usługi wdrażania systemu Windows** | **WDS** | **sieciowa / zdalna instalacja systemu** na stacjach roboczych (PXE) |
| Usługi WSUS | WSUS | scentralizowane aktualizacje Windows |
| **Dostęp zdalny / Usługi zasad i dostępu sieciowego** | RRAS / NPS | **routing**, NAT, VPN, RADIUS (NPS) — dać klientom internet |
| Usługi pulpitu zdalnego | RDS | dostęp terminalowy (**RDP, port 3389**, `mstsc`) |
| Usługi certyfikatów AD | AD CS | PKI, certyfikaty |
| Usługi federacyjne AD | AD FS | jednolite logowanie (SSO) między organizacjami |
| AD LDS / AD RMS | | odchudzony katalog / zarządzanie prawami do dokumentów |
| Kopia zapasowa systemu Windows Server | Windows Server Backup (funkcja) | kopie zapasowe |

Jak rozpoznawać rolę po pytaniu:

- „Centralne zarządzanie kontami / tożsamościami / domena / kontroler domeny” → AD DS.
- „Tłumaczenie nazw na adresy” → DNS. Bez DNS AD nie działa: klienci szukają kontrolera domeny przez DNS.
- „Automatyczne przydzielanie adresów IP” → DHCP.
- „Strona WWW” albo „serwer FTP” → IIS. Osobnej roli „FTP” nie ma — FTP instaluje się jako część IIS.
- „Instalacja systemu przez sieć” → WDS. „Centralne aktualizacje” → WSUS.
- „Routing, NAT, VPN, udostępnienie internetu klientom” → Dostęp zdalny (RRAS). NPS (Network Policy Server) — RADIUS, sprawdza, komu wolno się połączyć.
- „Pulpit zdalny dla wielu użytkowników” → RDS. Port 3389, klient `mstsc` (Microsoft Terminal Services Client).
- AD CS — wydaje certyfikaty; AD FS — jedno logowanie dla stron różnych firm (SSO, Single Sign-On); AD RMS — zakaz przesyłania/drukowania dokumentów.

Jeszcze fakty z rozdziału:

- Licencja dostępu klientów: **CAL** (na użytkownika lub urządzenie). Edycje: Essentials, Standard, Datacenter; Server Core — bez GUI.
- **ISA Server / TMG** — stara **zapora**/serwer proxy Microsoft.
- **AppLocker** — **reguły zezwalające/zabraniające uruchamiania aplikacji** dla użytkowników/grup.

Wyjaśnienia: CAL kupuje się albo na każdego użytkownika, albo na każde urządzenie — co korzystniejsze dla firmy. Server Core — serwer bez okien, tylko wiersz poleceń: mniej aktualizacji i luk. AppLocker konfiguruje się przez GPO.

#### Przykład krok po kroku: instalacja roli DHCP

1. Menedżer serwera → Zarządzaj → Dodaj role i funkcje.
2. Typ instalacji: „Instalacja oparta na rolach lub oparta na funkcjach”.
3. Wybór serwera: ten serwer.
4. Role serwera: ptaszek „Serwer DHCP” → „Dodaj funkcje” (narzędzia zarządzania).
5. Dalej → Zainstaluj.
6. Po instalacji — żółta flaga w Menedżerze serwera → „Ukończ konfigurację DHCP” (autoryzacja w AD).

To samo w PowerShell (grawis `` ` `` — kontynuacja wiersza):

```
Install-WindowsFeature DHCP `
  -IncludeManagementTools
```

`-IncludeManagementTools` — zainstaluj też konsolę zarządzania, inaczej rola będzie bez okna ustawień.

#### Pułapki na egzaminie

- Serwer FTP — **IIS (Serwer sieci Web)**, a nie „Usługi plików”.
- Instalacja systemu przez sieć — **WDS**, a nie WSUS (ten jest od aktualizacji).
- Routing/NAT — **Dostęp zdalny (RRAS)**, a nie DHCP i nie DNS.
- CAL — licencja na **dostęp klienta do serwera**, a nie na sam Windows Server.
- AppLocker — uruchamianie programów, a nie blokada konta.

#### Sprawdź się

1. Jaką rolę zainstalować, żeby rozdawać klientom adresy IP?
2. Jaką rolę zainstalować, żeby klienci wychodzili do internetu przez serwer (NAT)?
3. Przez jaką rolę tworzy się witrynę FTP?

<details><summary>Odpowiedź</summary>

1. Serwer DHCP.
2. Dostęp zdalny (Routing i dostęp zdalny, RRAS).
3. Serwer sieci Web (IIS).

</details>

## Active Directory (AD DS)

#### Prostymi słowami

Active Directory to „dział kadr” sieci firmy. Zamiast zakładać na każdym komputerze osobne konta, wszystkie konta przechowuje jeden serwer — kontroler domeny. Użytkownik loguje się na dowolnym komputerze domeny jednym loginem, a administrator zarządza wszystkim z jednego miejsca. Praktyka: [domena](#/doc/winserver-domain).

#### Fakty i dlaczego tak

| Pojęcie | Pol. | Istota |
|---|---|---|
| Domena | domena | granica administracji i bezpieczeństwa (firma.local) |
| Drzewo | drzewo | domeny o wspólnej ciągłej przestrzeni nazw |
| **Las** | **las** | jedno lub kilka drzew; **minimum jedno drzewo domeny (jedna domena)** |
| **OU** | jednostka organizacyjna | kontener na obiekty; do OU podłącza się GPO, deleguje uprawnienia |
| Lokacja | lokacja | fizyczne położenie (podsieci), replikacja |
| **Kontroler domeny (DC)** | | przechowuje **bazę AD (NTDS.dit)** — tam są konta użytkowników domeny |
| Wykaz globalny (GC) | Global Catalog | częściowa kopia wszystkich obiektów lasu |
| Role FSMO | | 5 specjalnych ról masterów operacji |

Wyjaśnienie przez analogię:

- Domena — jedna firma ze swoimi zasadami (`firma.local`).
- Drzewo — firma i jej filie z „przedłużeniem” nazwy: `firma.local`, `krakow.firma.local`.
- Las — cała grupa firm, nawet z różnymi nazwami. Pierwsza utworzona domena od razu tworzy i drzewo, i las. Dlatego las — **minimum jedno drzewo i jedna domena**.
- OU (jednostka organizacyjna) — „dział” wewnątrz firmy: `Księgowość`, `Uczniowie`. Na OU wiesza się GPO i daje komuś uprawnienia do zarządzania tylko tym działem.
- Lokacja (site) — fizyczny budynek/podsieć: potrzebna, żeby DC w różnych miastach wymieniały się danymi (replikacja) według harmonogramu.
- Baza AD — plik `NTDS.dit` na każdym DC. Tam wszystkie konta domeny.
- Wykaz globalny — „krótka książka telefoniczna” całego lasu do szybkiego szukania.
- FSMO — pięć zadań, które w lesie/domenie wykonuje tylko jeden DC (żeby nie było konfliktów).

Jeszcze fakty:

- Instalacja AD DS wymaga **DNS** (rekordy SRV); klient do przyłączenia do domeny musi mieć w ustawieniach **DNS = adres DC** (np. 10.0.0.1).
- Nazwa logowania: UPN `jan@firma.local` (**może być dłuższa niż 100 bajtów**), pre-Windows 2000 (sAMAccountName) — do 20 znaków.
- Właściwości konta: profil, folder macierzysty, godziny logowania, termin ważności, karta Dial-in (**numer do oddzwaniania**).

Dlaczego klientowi potrzebny DNS = DC: komputer szuka kontrolera domeny, pytając DNS „gdzie `_ldap._tcp.firma.local`?”. Takie rekordy SRV są tylko na serwerze DNS domeny. Jeśli u klienta DNS = 8.8.8.8, Google o `firma.local` nic nie wie — przyłączenie się nie uda.

UPN (User Principal Name) wygląda jak e-mail. sAMAccountName — stara krótka nazwa do logowania `FIRMA\jan`, ograniczona do 20 znaków.

#### Przykład krok po kroku: utwórz domenę i podłącz klienta

1. Serwer: statyczny IP (np. 10.0.0.1), DNS = 127.0.0.1 albo 10.0.0.1.
2. Menedżer serwera → Dodaj role i funkcje → „Usługi domenowe Active Directory”.
3. Flaga powiadomień → „Podnieś poziom tego serwera do kontrolera domeny”.
4. „Dodaj nowy las” → nazwa domeny głównej `firma.local`.
5. Ustaw hasło DSRM (dla trybu przywracania AD) → Zainstaluj → restart.
6. Klient: DNS = 10.0.0.1 → Ustawienia → System → Informacje → „Domena lub grupa robocza” → Zmień → Domena: `firma.local` → login administratora domeny → restart.

#### Pułapki na egzaminie

- „Las musi zawierać co najmniej…” → **jedno drzewo (jedną domenę)**, a nie dwa.
- Konta domeny przechowuje **baza AD na DC**, a nie SAM każdego komputera.
- Klient nie przyłącza się do domeny → najczęściej **zły DNS** u klienta.
- UPN może być dłuższy niż 100 bajtów; 20 znaków — to ograniczenie starej nazwy (sAMAccountName).

#### Sprawdź się

1. Co minimalnie zawiera las?
2. Jaki DNS powinien mieć klient, żeby wszedł do domeny?
3. Gdzie ustawić numer do oddzwaniania dla użytkownika?

<details><summary>Odpowiedź</summary>

1. Jedno drzewo z jedną domeną.
2. Adres kontrolera domeny (serwera DNS domeny).
3. W karcie Dial-in (Telefonowanie) właściwości konta — „oddzwanianie”.

</details>

### Grupy

#### Prostymi słowami

Uprawnienia nadaje się nie ludziom pojedynczo, tylko grupom. Grupa AD ma dwie cechy. Typ — do czego służy: uprawnienia (zabezpieczeń) albo tylko wysyłka poczty (dystrybucyjna). Zakres — skąd można do niej brać członków i gdzie można jej nadawać uprawnienia. Wyobraź sobie klub: „kogo można przyjąć” i „do jakich sal członkowie mogą chodzić”.

#### Fakty i dlaczego tak

**Typy**: **zabezpieczeń (security)** — do nadawania uprawnień; **dystrybucyjne** — tylko listy wysyłkowe e-mail.

| Zakres | Członkowie | Gdzie używana |
|---|---|---|
| **Lokalna domeny** (domain local) | z dowolnej domeny lasu | uprawnienia **tylko w swojej domenie** |
| **Globalna** | tylko ze **swojej** domeny | w dowolnej domenie lasu |
| **Uniwersalna** | z dowolnej domeny lasu | w całym lesie (przechowywana w GC) |
| Lokalna komputera | | tylko na jednym komputerze (SAM) |

Jak zapamiętać:

- Globalna — „swoi ludzie, ale ich można wpuścić wszędzie”: członkowie tylko ze swojej domeny, używać można w całym lesie.
- Lokalna domeny — „obcych przyjmujemy, ale pracują tylko u nas”: członkowie z dowolnej domeny, uprawnienia tylko do zasobów swojej domeny.
- Uniwersalna — „z wszędzie i wszędzie”. Dlatego jej lista jest trzymana w Wykazie globalnym.
- Lokalna komputera — zwykła grupa jednego komputera (jak w `lusrmgr.msc`), przechowywana w jego bazie SAM.

Strategia i grupy wbudowane:

- Strategia **AGDLP**: Account → Global → Domain Local → Permission.
- Wbudowane: Administratorzy domeny, Użytkownicy domeny, Operatorzy kont, Operatorzy kopii zapasowych, **Wszyscy (Everyone) — najmniejsze uprawnienia**.

AGDLP po literach: konta (Account) kładziemy do grupy globalnej (Global), ją — do grupy lokalnej domeny (Domain Local), a już jej dajemy uprawnienia (Permission) do folderu. Tak przy przejściu człowieka do innego działu zmienia się tylko członkostwo, a uprawnień do folderów się nie rusza.

Wszyscy — „wszyscy, którzy w ogóle istnieją”, dlatego takiemu grupie daje się minimum uprawnień.

#### Przykład krok po kroku: AGDLP dla folderu „Faktury”

1. Konta księgowych `anna`, `piotr` (A).
2. Utwórz grupę globalną `G_Ksiegowosc`, dodaj do niej `anna`, `piotr` (G).
3. Utwórz grupę lokalną domeny `DL_Faktury_Zmiana`, dodaj do niej `G_Ksiegowosc` (DL).
4. Folder Faktury → Zabezpieczenia → daj `DL_Faktury_Zmiana` uprawnienie Modyfikacja (P).

#### Pułapki na egzaminie

- **Lokalna domeny** — uprawnienia **tylko w swojej domenie** (a członkowie z dowolnej).
- **Globalna** — członkowie **tylko ze swojej** domeny (a używać można wszędzie).
- Grupa dystrybucyjna **nie może** dostawać uprawnień do folderów.
- Najmniejsze uprawnienia — **Wszyscy**, a nie Goście.

#### Sprawdź się

1. Z jakich domen można dodawać członków do grupy globalnej?
2. Czy można dać uprawnienia do folderu grupie dystrybucyjnej?
3. Co znaczy litera P w AGDLP?

<details><summary>Odpowiedź</summary>

1. Tylko ze swojej domeny.
2. Nie, tylko grupie zabezpieczeń.
3. Permission — uprawnienia do zasobu.

</details>

### Polecenia AD (ds*)

#### Prostymi słowami

Wszystko, co robi się myszką w konsoli „Użytkownicy i komputery usługi Active Directory”, można zrobić poleceniami. Prawie wszystkie zaczynają się na `ds` (directory service), a dalej — angielski czasownik: add, mod (modify), rm (remove), query, get, move.

#### Fakty i dlaczego tak

| Polecenie | Działanie |
|---|---|
| **`dsadd`** user/group/ou/computer/contact | **dodaj obiekty** (użytkowników, grupy, komputery, kontakty, OU) |
| `dsmod` | zmień |
| **`dsrm`** | **usuń obiekt/OU** |
| `dsquery`, `dsget` | szukaj / właściwości |
| `dsmove` | przenieś/zmień nazwę |
| **`redircmp`** | **domyślny kontener (OU) dla nowych komputerów** |
| `redirusr` | to samo dla użytkowników |
| `csvde`, `ldifde` | import/eksport |
| `netdom join`, `dcdiag`, `repadmin` | przyłączenie, diagnostyka, replikacja |
| `dsa.msc` | Użytkownicy i komputery usługi AD |

Wyjaśnienia:

- `redircmp` — redirect computers: nowe komputery wchodzące do domeny domyślnie trafiają do kontenera `Computers`. Polecenie zmienia go na potrzebną OU, żeby od razu działały na nie GPO tej OU. `redirusr` — to samo dla użytkowników.
- `csvde` — import/eksport w CSV (tabela, wygodnie z Excela), `ldifde` — w formacie LDIF, umie też zmieniać obiekty.
- `netdom join` — przyłącz komputer do domeny z wiersza poleceń. `dcdiag` — sprawdzenie zdrowia DC. `repadmin` — sprawdzenie replikacji między DC.
- Obiekty w AD podaje się „nazwą wyróżniającą” (DN): `CN=` — nazwa obiektu, `OU=` — jednostka organizacyjna, `DC=` — części nazwy domeny.

#### Przykład krok po kroku: utwórz OU i użytkownika

1. Utwórz OU `Klasa` w domenie `firma.local`:

```
dsadd ou "OU=Klasa,DC=firma,DC=local"
```

2. Utwórz w niej użytkownika `jan` z hasłem:

```
dsadd user ^
 "CN=jan,OU=Klasa,DC=firma,DC=local" ^
 -pwd Zaq12wsx
```

3. Usuń OU razem z zawartością:

```
dsrm -subtree ^
 "OU=Klasa,DC=firma,DC=local"
```

`DC=firma,DC=local` — to `firma.local` rozbite po kropkach. `-pwd` — password, `-subtree` — ze wszystkim, co w środku.

#### Pułapki na egzaminie

- Usuwanie OU — **`dsrm`**, a nie `dsmod` i nie `dsdel` (takiego nie ma).
- Domyślna OU dla nowych **komputerów** — `redircmp`; dla użytkowników — `redirusr`.
- `dsa.msc` — konsola AD, nie „Zarządzanie dyskami”.

#### Sprawdź się

1. Jakim poleceniem dodać kontakt w AD?
2. Co robi `redircmp`?

<details><summary>Odpowiedź</summary>

1. `dsadd contact …`.
2. Ustawia OU, do której domyślnie trafiają nowe konta komputerów.

</details>

## Zasady grupy (GPO)

#### Prostymi słowami

GPO (obiekt zasad grupy) to „polecenie dyrektora”, które serwer sam rozsyła na komputery i do użytkowników domeny: ustaw taką tapetę, zabroń panelu sterowania, podłącz dysk. Polecenie podłącza się (link) do domeny albo OU i działa na wszystkich, którzy tam leżą. Praktyka: [GPO](#/doc/winserver-gpo).

#### Fakty i dlaczego tak

- Zarządzanie: **konsola GPMC (`gpmc.msc`)**; edycja: Edytor zarządzania zasadami grupy; lokalnie — `gpedit.msc`.
- Kolejność stosowania **LSDOU**: Lokalne → Lokacja (Site) → Domena → OU (ostatnia wygrywa). Blokowanie dziedziczenia, **Wymuszone (Enforced)**.
- Dwie części: **Konfiguracja komputera** i **Konfiguracja użytkownika**.
- Zastosuj od razu: **`gpupdate /force`**; wynik: **`gpresult /r`** — **wynikowy zestaw zasad (RSoP)**.
- Zadania GPO: skrót na pulpitach wszystkich użytkowników domeny (**najszybszy sposób**), instalacja oprogramowania (.msi), przekierowanie folderów, skrypty logowania, ścieżka profilu, menu Start, ograniczenia, AppLocker, **inspekcja** (→ dziennik **Zabezpieczenia**).

Dlaczego tak:

- GPMC (Group Policy Management Console) — okno „Zarządzanie zasadami grupy”: utwórz GPO, podłącz, zobacz, gdzie co działa.
- LSDOU — kolejność, a nie ważność: najpierw zasady lokalne komputera, potem lokacji, domeny, OU. Kto zastosował się **ostatni**, ten wygrywa przy konflikcie. Dlatego GPO na OU jest mocniejsze niż GPO na domenie.
- Blokowanie dziedziczenia (Zablokuj dziedziczenie) na OU — „nie słuchać poleceń z góry”. Wymuszone na GPO — „to polecenie wykonywać, nawet jeśli na dole jest blokada albo przeciwne polecenie”.
- Konfiguracja komputera działa na komputery leżące w OU (przy rozruchu). Konfiguracja użytkownika — na użytkowników w OU (przy logowaniu). GPO z ustawieniem użytkownika, podłączone do OU, gdzie leżą tylko komputery, nic nie zrobi.
- `gpupdate /force` — nie czekać 90 minut planowej aktualizacji. `gpresult /r` — zobacz, co naprawdę się zastosowało (RSoP — Resultant Set of Policy).

#### Przykład krok po kroku: tapeta dla uczniów

1. `gpmc.msc` → Domena → OU `Uczniowie` → PPM → „Utwórz obiekt zasad grupy w tej domenie i umieść tu link…” → nazwa `Tapeta`.
2. PPM na `Tapeta` → Edytuj.
3. Konfiguracja użytkownika → Zasady → Szablony administracyjne → Pulpit → Pulpit → „Tapeta pulpitu” → Włączone → ścieżka `\\serwer\tapety\t.jpg`.
4. Na kliencie: `gpupdate /force`, wyloguj i zaloguj.
5. Sprawdź: `gpresult /r` — na liście zastosowanych powinna być `Tapeta`.

#### Pułapki na egzaminie

- Kolejność **L-S-D-OU**; wygrywa **ostatnia (OU)**, jeśli nie ma „Wymuszone”.
- `gpresult` — pokaż wynik, `gpupdate` — zastosuj. Nie mylić.
- Skrót na pulpitach **wszystkich** użytkowników domeny — najszybciej przez **GPO**, a nie ręcznie na każdym komputerze.
- Wyniki inspekcji ogląda się w dzienniku **Zabezpieczenia**, a nie System.

#### Sprawdź się

1. GPO na domenie zabrania Panelu sterowania, GPO na OU zezwala. Co dostanie użytkownik w OU?
2. Jak natychmiast zastosować nowe zasady na kliencie?
3. Co oznacza „Wymuszone”?

<details><summary>Odpowiedź</summary>

1. Zezwolenie — OU stosuje się ostatnia (jeśli GPO domeny nie jest oznaczone „Wymuszone”).
2. `gpupdate /force`.
3. Ustawień tego GPO nie można przykryć niżej ani zablokować dziedziczeniem.

</details>

### Zasady haseł i blokady

#### Prostymi słowami

Reguły haseł dla całej domeny ustawia się w jednym miejscu — zwykle w „Default Domain Policy”: Konfiguracja komputera → Zasady → Ustawienia systemu Windows → Ustawienia zabezpieczeń → Zasady konta → Zasady haseł. To „zasady gry” dla wszystkich kont: jakiej długości hasło, jak często zmieniać, ile prób do blokady.

#### Fakty i dlaczego tak

| Parametr | Domyślnie w domenie |
|---|---|
| Wymuszaj tworzenie historii haseł | 24 |
| Maksymalny okres ważności hasła | 42 dni (0 = **hasło nigdy nie wygasa**) |
| Minimalny okres ważności hasła | 1 dzień |
| Minimalna długość hasła | 7 |
| **Hasło musi spełniać wymagania co do złożoności** | wł.: **≥ 6 znaków**, 3 z 4 kategorii, bez nazwy użytkownika |
| Próg blokady konta / czas blokady | 0 / 30 min |

- Serwery lokalne: wymuszona zmiana/długość → **zasady haseł w zasadach zabezpieczeń lokalnych** (`secpol.msc`).

Dlaczego tak:

- Historia haseł 24 — nie wolno powtórzyć żadnego z 24 ostatnich haseł.
- Minimalny okres 1 dzień jest potrzebny razem z historią: inaczej człowiek zmieniłby hasło 24 razy pod rząd w minutę i wrócił do starego.
- Maksymalny okres 42 dni — po tylu dniach Windows zmusi do zmiany hasła. 0 — wyłącza wymaganie.
- Złożoność — sama w sobie wymaga minimum 6 znaków i 3 z 4 grup: wielkie litery, małe, cyfry, znaki specjalne. Bez części nazwy użytkownika.
- Próg blokady 0 — blokada wyłączona. Jeśli ustawić 3, po 3 błędnych próbach konto blokuje się na „czas blokady”.

#### Przykład krok po kroku: sprawdzamy hasło pod złożoność

Użytkownik `jkowal` wymyśla hasła. Włączona złożoność.

1. `kot12` — 5 znaków, mniej niż 6 → **nie**.
2. `kotek123` — 8 znaków, ale tylko małe i cyfry (2 grupy) → **nie**.
3. `Kotek123` — wielkie, małe, cyfry (3 grupy), 8 znaków → **tak**.
4. `Jkowal!2` — zawiera nazwę użytkownika `jkowal` → **nie**.

#### Pułapki na egzaminie

- Złożoność wymaga **minimum 6 znaków**, a nie 8 i nie 7. „7” — to osobny parametr Minimalna długość hasła.
- Maksymalny okres **0** — hasło **nigdy nie wygasa**, a nie „wygasa od razu”.
- Na osobnym (niedomenowym) serwerze ustawia się to w `secpol.msc`, a nie w GPMC.

#### Sprawdź się

1. Czy `Abc12` pasuje przy włączonej złożoności?
2. Co oznacza maksymalny okres ważności = 0?
3. Ile ostatnich haseł pamięta domena domyślnie?

<details><summary>Odpowiedź</summary>

1. Nie: 3 grupy są, ale tylko 5 znaków (trzeba minimum 6).
2. Hasło nigdy nie wygasa.
3. 24.

</details>

## Profile użytkowników

#### Prostymi słowami

Profil to „osobisty plecak” użytkownika: pulpit, dokumenty, tapeta, ustawienia programów. Pytanie brzmi, gdzie ten plecak leży. Lokalny — na jednym komputerze. Mobilny — na serwerze, a użytkownik „nosi” go na dowolny komputer domeny. Obowiązkowy — wspólny plecak, który pod koniec dnia zawsze wraca do stanu początkowego.

#### Fakty i dlaczego tak

| Profil | Gdzie przechowywany | Cecha |
|---|---|---|
| **Lokalny** | na dysku komputera (`C:\Users\…`) | tworzy się przy pierwszym logowaniu |
| **Mobilny (roaming)** | **na serwerze**, kopiowany przy logowaniu/wylogowaniu | zmiany zapisują się na serwerze; dostępny na każdym komputerze |
| **Obowiązkowy (mandatory)** | na serwerze | **NTUSER.DAT → NTUSER.MAN**; zmiany się nie zapisują, zmienia tylko administrator |
| **Tymczasowy (temporary)** | lokalnie, TEMP | ładuje się, **gdy profilu mobilnego nie udało się załadować**; **usuwany po wylogowaniu**, zmiany się nie zapisują |

Dlaczego tak:

- Ustawienia użytkownika są trzymane w pliku `NTUSER.DAT` wewnątrz profilu. Jeśli zmienić jego nazwę na `NTUSER.MAN` (mandatory), Windows ładuje profil, ale przy wylogowaniu nic nie zapisuje. Wygodne dla sal szkolnych.
- Mobilny kopiuje się z serwera przy logowaniu i z powrotem przy wylogowaniu — dlatego na każdym komputerze wszystko „jak u siebie”.
- Tymczasowy — awaryjny: serwer niedostępny, Windows i tak wpuszcza człowieka, ale z pustym tymczasowym profilem i potem go usuwa.

Jeszcze fakty:

- Ścieżka profilu w koncie: `\\serwer1\dane$\%username%` (`$` — ukryty zasób). Przy zasadzie „Ustaw ścieżkę profilu mobilnego” `\\serwer\profile` → profil jkowal w `\profile\jkowal`.
- Przekierowanie folderów, Folder macierzysty (home folder) — podłączany literą.

Wyjaśnienia: `%username%` przy logowaniu zamienia się na nazwę użytkownika, więc jeden wiersz pasuje wszystkim. W zasadzie ścieżkę podaje się bez nazwy — Windows sama doda folder z loginem. Przekierowanie folderów przenosi np. tylko „Dokumenty” na serwer. Folder macierzysty — osobisty folder na serwerze, widoczny jako dysk (np. `H:`).

#### Przykład krok po kroku: profil mobilny dla jkowal

1. Na serwerze folder `D:\dane`, udział `dane$` (ukryty), uprawnienia dla Użytkownicy domeny.
2. `dsa.msc` → jkowal → Właściwości → karta Profil.
3. Ścieżka profilu: `\\serwer1\dane$\%username%`.
4. jkowal loguje się na komputerze → przy wylogowaniu profil zapisuje się w `\\serwer1\dane$\jkowal` (na Windows 10/11 z sufiksem wersji, np. `jkowal.V6`).
5. Zrobić obowiązkowy: w folderze profilu zmienić nazwę `NTUSER.DAT` → `NTUSER.MAN`.

#### Pułapki na egzaminie

- **Mandatory = NTUSER.MAN**, a nie `NTUSER.DAT` i nie `.MDT`.
- Profil tymczasowy pojawia się, **gdy mobilny się nie załadował**, i **usuwa się po wylogowaniu**.
- Obowiązkowy jest trzymany na serwerze, ale zmiany użytkownika się nie zapisują.

#### Sprawdź się

1. Który plik czyni profil obowiązkowym?
2. Co będzie ze zmianami w profilu tymczasowym po wylogowaniu?
3. Zasada „Ustaw ścieżkę profilu mobilnego” = `\\serwer\profile`. Gdzie profil `anowak`?

<details><summary>Odpowiedź</summary>

1. `NTUSER.MAN`.
2. Znikną — profil jest usuwany.
3. W `\\serwer\profile\anowak`.

</details>

## DNS

#### Prostymi słowami

DNS to książka telefoniczna sieci: po nazwie (`www.firma.local`) znajduje numer (IP). Książka dzieli się na strefy. W strefie są rekordy różnych typów: „nazwa → IPv4”, „alias”, „serwer pocztowy” itd.

#### Fakty i dlaczego tak

| Rekord | Przeznaczenie |
|---|---|
| **A** | nazwa → **IPv4 (32 bity)** |
| **AAAA** | nazwa → IPv6 |
| **CNAME** | **alias** dla rekordu A |
| **MX** | serwer pocztowy domeny |
| **NS** | autorytatywny serwer nazw (tworzy się **automatycznie** ze strefą) |
| **SOA** | początek uprawnień strefy (tworzy się automatycznie) |
| **PTR** | IP → nazwa (strefa wyszukiwania wstecznego, `in-addr.arpa`) |
| **SRV** | usługi (AD: `_ldap._tcp`) |
| TXT | tekst (SPF) |

Jak zapamiętać:

- A — Address (IPv4 — 32 bity). AAAA — „cztery A”, bo IPv6 jest 4 razy dłuższy (128 bitów).
- CNAME — Canonical NAME: druga nazwa tego samego serwera (`www` → `serwer1`).
- MX — Mail eXchanger, dokąd wysyłać pocztę dla domeny.
- NS — Name Server, SOA — Start Of Authority. Bez nich strefa nie może działać, dlatego Windows tworzy je **sama** przy tworzeniu strefy.
- PTR — pointer, odwrotnie: IP → nazwa. Leży w strefie `…in-addr.arpa`.
- SRV — service: „gdzie w tej domenie jest usługa LDAP/Kerberos”. Po nich klienci znajdują DC.
- TXT — dowolny tekst, np. SPF (które serwery mogą wysyłać pocztę w imieniu domeny).

Strefy i klient:

- Strefy: **strefa wyszukiwania do przodu** (nazwa → IP), **wsteczna** (IP → nazwa); podstawowa, pomocnicza, skrótowa, zintegrowana z AD.
- `nslookup nazwa` — zapytanie do strefy **bezpośredniego** wyszukiwania; `nslookup -type=mx domena` — MX.
- Klient: `ipconfig /flushdns`, `/displaydns`, `/registerdns`. Port **53** UDP/TCP.

Typy stref: podstawowa (primary) — główna, można ją edytować; pomocnicza (secondary) — kopia tylko do odczytu; skrótowa (stub) — tylko rekordy NS, „gdzie zapytać”; zintegrowana z AD — trzymana w bazie AD i kopiowana razem z nią na wszystkie DC.

`-type=mx` w nslookup — zapytaj o rekordy typu MX, a nie A.

#### Przykład krok po kroku: nazwa www dla serwera

1. `dnsmgmt.msc` (Menedżer DNS) → Strefy wyszukiwania do przodu → PPM → Nowa strefa → podstawowa → `firma.local`. Rekordy SOA i NS pojawiły się same.
2. PPM na strefie → „Nowy host (A lub AAAA)…” → nazwa `serwer1`, IP `10.0.0.1`.
3. PPM → „Nowy alias (CNAME)…” → alias `www`, docelowy host `serwer1.firma.local`.
4. Na kliencie: `ipconfig /flushdns`, potem `nslookup www.firma.local` → dostajemy 10.0.0.1.

#### Pułapki na egzaminie

- Nazwa → IPv4 = **A**, a nie AAAA i nie PTR.
- Nowa strefa bezpośredniego wyszukiwania **sama** tworzy **SOA i NS**. Nie A i nie MX.
- Alias — **CNAME**, a nie „A2” i nie PTR.
- PTR żyje w strefie **wstecznego** wyszukiwania.

#### Sprawdź się

1. Który rekord wskazuje serwer pocztowy domeny?
2. Jakie rekordy tworzą się automatycznie razem ze strefą?
3. Jak sprawdzić MX domeny `firma.pl` z wiersza poleceń?

<details><summary>Odpowiedź</summary>

1. MX.
2. SOA i NS.
3. `nslookup -type=mx firma.pl`.

</details>

## DHCP

#### Prostymi słowami

Serwer DHCP to „administrator hotelu” dla adresów IP: nowy komputer przychodzi, dostaje „numer” (IP) na czas (dzierżawa), a razem z nim „mapę miasta” — bramę, DNS, nazwę domeny. Można zostawić wybranym gościom stały numer — to zastrzeżenie (rezerwacja). Praktyka: [DHCP](#/doc/winserver-dhcp).

#### Fakty i dlaczego tak

- Proces **DORA**: Discover → Offer → Request → Acknowledge (UDP 67 serwer / 68 klient).
- **Zakres (scope)** — pula adresów; **wykluczenia** — wyjątki; **zastrzeżenie (rezerwacja)** — **konkretny IP po adresie MAC**; czas dzierżawy.
- Opcje: 003 Router (brama), 006 Serwery DNS, 015 Nazwa domeny.
- W domenie serwer DHCP trzeba **autoryzować** w AD. Nieaktywny zakres — ikona z **czerwoną strzałką w dół**.
- Brak DHCP → **APIPA 169.254.0.1 – 169.254.255.254** (/16).
- Sprawdzenie działania DHCP na kliencie: `ipconfig /release` + `ipconfig /renew`. DHCP relay — agent dla innej podsieci.

Dlaczego tak:

- DORA: klient krzyczy „jest DHCP?” (Discover, rozgłoszeniowo — nie ma jeszcze adresu), serwer proponuje adres (Offer), klient prosi właśnie o niego (Request), serwer potwierdza (Acknowledge).
- Wykluczenia — adresy wewnątrz puli, których nie wolno rozdawać (tam już stoją serwer, drukarka, router).
- Zastrzeżenie wiąże IP z adresem MAC: ten komputer zawsze dostanie ten sam adres — wygodne dla drukarki.
- Numery opcji są standardowe: 003 — brama, 006 — DNS, 015 — nazwa domeny.
- Autoryzacja w AD chroni przed „cudzym” serwerem DHCP: nieautoryzowany Windows DHCP w domenie nie rozdaje adresów.
- APIPA — „samoprzydzielony” adres z 169.254.0.0/16, gdy nikt nie odpowiedział. Z nim nie ma łączności z innymi sieciami — oznaka problemu z DHCP.
- Rozgłoszeniowy Discover nie przechodzi przez router, dlatego dla innej podsieci potrzebny jest DHCP relay (agent przekazu).

#### Przykład krok po kroku: zakres dla 192.168.10.0/24

1. `dhcpmgmt.msc` → serwer → IPv4 → PPM → „Nowy zakres”.
2. Początkowy 192.168.10.100, końcowy 192.168.10.200, maska 255.255.255.0.
3. Wykluczenia: w razie potrzeby (np. 192.168.10.150).
4. Czas dzierżawy: np. 8 dni.
5. Opcje: 003 Router = 192.168.10.1, 006 DNS = 192.168.10.2, 015 = `firma.local`.
6. Aktywuj zakres. Jeśli stoi czerwona strzałka w dół — zakres nieaktywny.
7. Serwer → PPM → Autoryzuj (w domenie).
8. Na kliencie: `ipconfig /release`, `ipconfig /renew`, `ipconfig /all`.

#### Pułapki na egzaminie

- Stały IP dla konkretnego komputera po MAC → **zastrzeżenie**, a nie wykluczenie (ono po prostu usuwa adres z puli).
- Adres **169.254.x.x** → DHCP nie odpowiedział (APIPA), a nie „adres od routera”.
- Porty: serwer **67**, klient **68**, UDP.
- Brama — opcja **003**, DNS — **006**.

#### Sprawdź się

1. Co oznacza pierwsza litera w DORA?
2. Drukarka ma zawsze dostawać 192.168.10.50. Co ustawić?
3. Klient dostał 169.254.12.7. Co to znaczy?

<details><summary>Odpowiedź</summary>

1. Discover — klient szuka serwera DHCP.
2. Zastrzeżenie (rezerwację) po adresie MAC drukarki.
3. Serwer DHCP nie odpowiedział, zadziałało APIPA.

</details>

## IIS, FTP, WWW

#### Prostymi słowami

IIS (Internet Information Services) to serwer WWW Microsoft. W nim tworzy się witryny WWW i FTP. Każda witryna ma folder z plikami, port i sposób logowania. Praktyka: [IIS](#/doc/winserver-iis), [FTP](#/doc/winserver-ftp).

#### Fakty i dlaczego tak

- WWW: HTTP **80**, HTTPS **443**; FTP: **20 (dane), 21 (sterowanie)**; witryna FTP tworzy się w **IIS (serwer sieci Web)**.
- FTP: tryb aktywny/pasywny; uwierzytelnianie anonimowe (wyłączone → potrzebny login/hasło) / podstawowe; FTPS — szyfrowanie.

Dlaczego tak:

- FTP ma dwa kanały: po 21 idą polecenia (sterowanie: „pokaż listę”, „pobierz plik”), po 20 — same dane (w trybie aktywnym).
- Tryb aktywny — serwer sam łączy się z klientem do przekazu danych (często blokuje go zapora klienta). Tryb pasywny — klient łączy się z serwerem, więc lepiej przechodzi przez NAT.
- Anonimowe — logowanie bez hasła (login `anonymous`). Wyłączone — działa tylko podstawowe (Basic): login i hasło konta Windows. Basic przesyła hasło otwarcie, dlatego dla ochrony używa się FTPS (FTP przez SSL/TLS).

#### Przykład krok po kroku: witryna FTP tylko dla użytkowników

1. Dodaj role i funkcje → Serwer sieci Web (IIS) → Usługi ról: zaznacz „Serwer FTP”.
2. Menedżer IIS (`inetmgr`) → Witryny → PPM → „Dodaj witrynę FTP…”.
3. Nazwa `ftp`, ścieżka `C:\ftp`.
4. „Powiązanie i ustawienia protokołu SSL”: port 21, „Bez protokołu SSL” (dla FTPS — z certyfikatem SSL).
5. Uwierzytelnianie: tylko Podstawowe (anonimowe wyłączone).
6. Autoryzacja: wskazani użytkownicy, uprawnienia Odczyt/Zapis.
7. Sprawdzenie z klienta: `ftp 10.0.0.1` w cmd.

#### Pułapki na egzaminie

- Witryna FTP tworzy się w roli **IIS**, a nie „Usługi plików i magazynowania”.
- Porty FTP — **20 i 21**; 80 — HTTP, 443 — HTTPS.
- Wyłączone anonimowe → bez loginu i hasła nie wejdziesz.

#### Sprawdź się

1. Po którym porcie FTP przekazuje polecenia?
2. Który tryb FTP lepiej działa przez NAT?

<details><summary>Odpowiedź</summary>

1. 21 (sterowanie).
2. Pasywny.

</details>

## Usługi plików

#### Prostymi słowami

Serwer plików to wspólny „magazyn” folderów dla całej firmy. Są dwie furtki (uprawnienia udziału + uprawnienia NTFS), narzędzia dla wygody (DFS — jedno drzewo z folderów różnych serwerów) i kontrola porządku (FSRM — przydziały i zakaz typów plików). Praktyka: [udostępnione foldery](#/doc/winserver-shares).

#### Fakty i dlaczego tak

- Udostępnianie: uprawnienia udziału + NTFS (działa bardziej restrykcyjne). Ukryty udział `nazwa$`. **Mapowanie** — `net use Z: \\serwer\dane` albo GPO.
- **DFS**: przestrzenie nazw (jedno drzewo udostępnionych folderów) + replikacja.
- **FSRM (Menedżer zasobów serwera plików)**:
  - **Przydziały (quotas)** na folder: **twardy** (zabrania zapisu ponad limit) / **miękki** (tylko powiadomienie/monitoring);
  - **Ekranowanie plików** — blokada typów plików (np. .mp3, .exe);
  - **Raporty magazynu**.
- **Przydziały dyskowe NTFS** — na wolumin i na użytkownika (Właściwości dysku → Przydział).
- **Kopie w tle (Shadow Copies)** — poprzednie wersje plików.

Dlaczego tak:

- Bardziej restrykcyjne z share i NTFS — bo przez sieć trzeba przejść obie furtki (szczegóły w notatce Windows, rozdział „Uprawnienia NTFS i dostęp sieciowy”).
- `net use Z: \\serwer\dane`: `Z:` — litera dysku, `\\serwer\dane` — ścieżka UNC.
- DFS Namespace: użytkownik widzi `\\firma.local\dane`, a foldery w środku fizycznie leżą na różnych serwerach. Replikacja kopiuje identyczne foldery między serwerami.
- Przydział FSRM — na **folder** (ile można w nim trzymać wszystkim razem). Twardy — „ściana”: więcej zapisać nie można. Miękki — „alarm”: zapisać można, ale przyjdzie ostrzeżenie.
- Przydziały dyskowe NTFS — na **wolumin i użytkownika**: ile może zająć każdy człowiek na całym dysku.
- Kopie w tle — migawki woluminu według harmonogramu; użytkownik sam przywraca starą wersję: plik → Właściwości → Poprzednie wersje.

#### Przykład krok po kroku: przydział 100 MB i zakaz MP3 na folderze

1. Dodaj role i funkcje → Usługi plików i magazynowania → „Menedżer zasobów serwera plików”.
2. Menedżer zasobów serwera plików → Zarządzanie przydziałami → Przydziały → Utwórz przydział.
3. Ścieżka `D:\Dane`, limit 100 MB, typ **twardy**.
4. Zarządzanie ekranowaniem plików → Ekrany plików → Utwórz ekran plików → ścieżka `D:\Dane` → grupa plików „Pliki audio i wideo” → aktywne ekranowanie.
5. Sprawdzenie: zapisać plik `.mp3` → odmowa.

#### Pułapki na egzaminie

- **Twardy** — zabrania zapisu ponad limit, **miękki** — tylko ostrzega.
- Zakaz typów plików — **ekranowanie plików** (FSRM), a nie uprawnienia NTFS.
- Przydziały FSRM — na folder, przydziały NTFS — na wolumin i użytkownika.

#### Sprawdź się

1. Który przydział pozwala przekroczyć limit, ale wysyła powiadomienie?
2. Jak zabronić użytkownikom trzymać `.exe` w folderze?

<details><summary>Odpowiedź</summary>

1. Miękki.
2. Ekranowanie plików w FSRM.

</details>

## Serwery wydruku

#### Prostymi słowami

Drukarkę podłącza się do serwera, a serwer rozdaje ją po sieci. Tak administrator w jednym miejscu zarządza sterownikami, kolejką i uprawnieniami: kto może drukować, kto może zarządzać cudzymi dokumentami. Praktyka: [drukowanie](#/doc/winserver-print).

#### Fakty i dlaczego tak

- `printmanagement.msc` (Zarządzanie drukowaniem); wdrażanie drukarek przez GPO.
- Uprawnienia: **Drukuj**, **Zarządzaj dokumentami**, **Zarządzaj drukarką**. Grupa z „Zarządzaj dokumentami” nie może drukować → dać **Drukuj**.
- Właściwości → Zaawansowane: dostępność w godzinach, priorytet, pula drukarek.

Dlaczego tak:

- Drukuj — wysyłać dokumenty do druku. Zarządzaj dokumentami — wstrzymywać, usuwać **cudze** zadania w kolejce, ale to uprawnienie **nie obejmuje** druku. Zarządzaj drukarką — zmieniać ustawienia samej drukarki.
- Dostępność w godzinach — drukarka przyjmuje zadania tylko np. 8:00–16:00.
- Priorytet: dwie drukarki logiczne na jedno urządzenie z różnym priorytetem — dokumenty szefa drukują się wcześniej (99 wyżej niż 1).
- Pula drukarek — kilka identycznych drukarek pod jedną nazwą; serwer wysyła zadanie na wolną.

#### Przykład krok po kroku: sekretarz zarządza kolejką i drukuje

1. `printmanagement.msc` → Drukarki → drukarka → Właściwości → Zabezpieczenia.
2. Dodaj grupę `Sekretariat`.
3. Zaznacz Zezwalaj: **Drukuj** i **Zarządzaj dokumentami**.
4. OK.

#### Pułapki na egzaminie

- Zarządzaj dokumentami **bez** Drukuj → drukować nie można.
- Pula drukarek — kilka identycznych urządzeń pod jedną drukarką logiczną (zadanie idzie na wolne). Priorytet — kolejność druku. To różne ustawienia.

#### Sprawdź się

1. Grupa ma tylko „Zarządzaj dokumentami”. Czy może drukować?
2. Jak sprawić, żeby drukarka przyjmowała zadania tylko w dzień?

<details><summary>Odpowiedź</summary>

1. Nie, trzeba dodać uprawnienie Drukuj.
2. Właściwości → Zaawansowane → „Dostępna od … do …”.

</details>

## Hyper-V

#### Prostymi słowami

Hyper-V pozwala na jednym fizycznym serwerze uruchomić kilka „komputerów w komputerze” — maszyn wirtualnych. Każda VM myśli, że ma swój procesor, dysk i sieć. Przełącznik wirtualny to „switch wewnątrz serwera”, do którego podłączają się VM.

#### Fakty i dlaczego tak

- Hipernadzorca **typu 1** (bare-metal); wymaga **VT-x / AMD-V** (+ SLAT), 64-bit.
- Dyski **VHD/VHDX**; **przełączniki wirtualne**: **zewnętrzny** (fizyczna sieć), **wewnętrzny** (VM + host), **prywatny** (tylko VM); **punkty kontrolne (checkpoints)**; Generacja 1 (BIOS) / 2 (UEFI).
- Alternatywy na kliencie: VirtualBox, VMware (VirtualBox — **nie** narzędzie zdalnej administracji).

Dlaczego tak:

- Typ 1 działa wprost na sprzęcie (bare-metal), a sam Windows staje się jakby pierwszą VM. Typ 2 (VirtualBox) — zwykły program wewnątrz systemu.
- VT-x (Intel) i AMD-V — sprzętowe wsparcie wirtualizacji w procesorze, włącza się w BIOS/UEFI. SLAT — przyspieszenie pracy z pamięcią VM.
- VHD — stary format (do 2 TB), VHDX — nowy (do 64 TB, odporniejszy na awarie).
- Przełącznik zewnętrzny — VM wychodzą do prawdziwej sieci przez fizyczną kartę. Wewnętrzny — VM widzą się nawzajem i hosta, ale nie sieć. Prywatny — VM widzą tylko siebie nawzajem.
- Punkt kontrolny — „zapis w grze”: można cofnąć VM do tego momentu.
- Generacja 1 — emuluje stary BIOS, Generacja 2 — UEFI, Secure Boot, rozruch przez sieć bez starych urządzeń.

#### Przykład krok po kroku: który przełącznik wybrać

1. VM ma wychodzić do internetu i być widoczna w LAN → **zewnętrzny**.
2. Sieć testowa VM + host, bez dostępu do LAN → **wewnętrzny**.
3. Laboratorium z dwóch VM, odizolowane nawet od hosta → **prywatny**.

Tworzy się w Menedżer funkcji Hyper-V → Menedżer przełącznika wirtualnego.

#### Pułapki na egzaminie

- Hyper-V — **typ 1**, VirtualBox — typ 2.
- Bez VT-x/AMD-V w BIOS rola nie zadziała.
- „Prywatny” nie widzi nawet hosta; „wewnętrzny” — widzi hosta.

#### Sprawdź się

1. Który przełącznik daje łączność VM tylko między sobą?
2. Która generacja VM używa UEFI?

<details><summary>Odpowiedź</summary>

1. Prywatny.
2. Generacja 2.

</details>

## WDS i WSUS

#### Prostymi słowami

WDS to „instalator Windows przez sieć”: komputer bez pendrive'a i dysku ładuje się przez sieć z serwera i instaluje system. WSUS to „magazyn aktualizacji”: serwer raz pobiera aktualizacje z Microsoftu, administrator decyduje, które wolno instalować, a wszystkie komputery biorą je z sieci lokalnej.

#### Fakty i dlaczego tak

- **WDS**: instalacja systemu przez sieć przez **PXE**; obrazy `boot.wim` (rozruchowy) i `install.wim` (instalacyjny); wymaga AD DS, **DHCP**, DNS. Karta sieciowa z PXE pozwala na rozruch bez dysku.
- **WSUS**: serwer pobiera aktualizacje Microsoft, administrator je **zatwierdza**, klienci dostają z LAN (ustawienie przez GPO).

Dlaczego tak:

- PXE (Preboot eXecution Environment) — umiejętność karty sieciowej załadowania się przez sieć jeszcze przed systemem. Karta dostaje adres od DHCP i dowiaduje się, gdzie jest serwer rozruchu.
- `boot.wim` — mały system (Windows PE), który uruchamia instalację. `install.wim` — sam obraz Windows, który instaluje się na dysk.
- WSUS oszczędza internet (aktualizacja pobiera się raz, a nie na każdy komputer) i daje kontrolę: najpierw sprawdzić, potem zatwierdzić. Klientom adres WSUS zadaje się przez GPO.

#### Przykład krok po kroku: instalacja Windows na 20 komputerach przez sieć

1. Na serwerze są AD DS, DNS, DHCP.
2. Dodaj role i funkcje → Usługi wdrażania systemu Windows.
3. Konsola WDS → skonfiguruj serwer → dodaj obraz rozruchowy `boot.wim` i obraz instalacyjny `install.wim` (z folderu `sources` na DVD Windows).
4. Na komputerze w BIOS/UEFI włącz rozruch przez sieć (PXE), naciśnij F12.
5. Komputer załaduje `boot.wim` i zacznie instalację z `install.wim`.

#### Pułapki na egzaminie

- Instalacja systemu przez sieć — **WDS**, a nie WSUS i nie RDS.
- WDS nie działa bez **DHCP** (klient PXE musi dostać adres).
- WSUS sam nie instaluje wszystkiego pod rząd: aktualizacje **zatwierdza** administrator.

#### Sprawdź się

1. Który obraz WDS uruchamia instalację, a który zawiera system?
2. Jak WSUS pomaga firmie z wolnym internetem?

<details><summary>Odpowiedź</summary>

1. `boot.wim` — rozruchowy, `install.wim` — instalacyjny.
2. Aktualizacje pobierają się z internetu raz, a komputery biorą je z LAN.

</details>

## Kopia zapasowa i RAID w Windows Server

#### Prostymi słowami

Kopia zapasowa ratuje dane po błędzie człowieka, wirusie albo awarii. RAID — co innego: chroni przed awarią **jednego dysku** w trakcie pracy, ale nie przed przypadkowym usunięciem pliku (usunięcie od razu się „dubluje”). Potrzebne są oba.

#### Fakty i dlaczego tak

- **Kopia zapasowa systemu Windows Server** (`wbadmin`): pełna, przyrostowa, **stan systemu (System State)**, **odtworzenie bare-metal**; przywracanie AD — tryb **DSRM**.
- Nie można robić okresowych kopii na **DVD-ROM** (tylko odczyt).
- RAID programowo — **dyski dynamiczne** (`diskmgmt.msc`/diskpart):

| Wolumin | RAID | Min. dysków | Pojemność |
|---|---|---|---|
| prosty | — | 1 | |
| łączony (spanned) | JBOD | 2 | suma |
| **rozłożony (striped)** | **RAID 0** | 2 | suma, bez ochrony |
| **dublowany (mirrored)** | **RAID 1** | 2 | połowa |
| **RAID-5** | RAID 5 | **3** | (n−1) × C — tylko Server |

- **Storage Spaces (Miejsca do magazynowania)**: simple, two-way/three-way mirror, parity.
- Niezawodność + wydajność na serwerze → **RAID 1** (w wariantach CKE); dyski hot-swap.

Dlaczego tak:

- Pełna — kopiuje wszystko. Przyrostowa — tylko to, co zmieniło się od poprzedniej kopii: szybko i mało miejsca.
- Stan systemu — rejestr, baza AD, pliki rozruchowe: wszystko, czego trzeba, żeby „ożywić” rolę serwera.
- Odtworzenie bare-metal — przywrócić serwer na „goły” sprzęt, nawet na nowy dysk.
- DSRM (Directory Services Restore Mode) — specjalny tryb rozruchu DC, w którym baza AD nie jest uruchomiona i można ją przywrócić. Hasło DSRM ustawia się przy podnoszeniu serwera do DC.
- DVD-ROM — tylko odczyt (Read Only Memory), zapisać na nim nie można.
- RAID 5: dane + suma kontrolna (parity) rozłożone po wszystkich dyskach. Jeden dysk można stracić. Pojemność: (n−1) × C, gdzie n — liczba dysków, C — pojemność jednego.
- Storage Spaces — nowoczesny zamiennik: simple (jak RAID 0), mirror (jak RAID 1, dwie albo trzy kopie), parity (jak RAID 5).
- Hot-swap — dysk wymienia się bez wyłączania serwera.

#### Przykład krok po kroku: liczymy pojemność

Są 4 dyski po 2 TB.

1. Rozłożony (RAID 0): 4 × 2 = **8 TB**, ochrony nie ma.
2. Dublowany (RAID 1): działa na 2 dyskach → 2 TB (połowa z 4 TB).
3. RAID-5: (4 − 1) × 2 = **6 TB**, wytrzymuje awarię jednego dysku.

#### Pułapki na egzaminie

- RAID-5 — minimum **3** dyski, a nie 2.
- Striped (rozłożony) = RAID 0, **bez ochrony**.
- Przywracanie AD — **DSRM**, a nie tryb awaryjny.
- DVD-ROM nie nadaje się do regularnych kopii: nie można na nim zapisać.

#### Sprawdź się

1. Jaka pojemność RAID-5 z 3 dysków po 1 TB?
2. Jak nazywa się kopia tylko zmienionych od poprzedniego razu danych?
3. W jakim trybie przywraca się bazę AD?

<details><summary>Odpowiedź</summary>

1. (3 − 1) × 1 TB = 2 TB.
2. Przyrostowa.
3. DSRM.

</details>

## Monitorowanie i zdalne zarządzanie

#### Prostymi słowami

Administrator musi wiedzieć, co dzieje się na serwerze (dzienniki, obciążenie, stabilność), i umieć nim zarządzać, nie siedząc obok (zdalnie). Dzienniki to „czarna skrzynka” serwera, monitory — „deska rozdzielcza”, RDP — „zdalne ręce”.

#### Fakty i dlaczego tak

- **Podgląd zdarzeń → Zabezpieczenia** — **udane/nieudane logowania** i operacje na plikach (po włączeniu inspekcji).
- **Monitor niezawodności** — **indeks stabilności** (1–10); Monitor wydajności (`perfmon`); Menedżer zadań; Monitor zasobów.
- RDP (3389), PowerShell Remoting, RSAT; VNC (RealVNC — pełna zdalna kontrola).
- SNMP: menedżer ↔ agent; agent sam zgłasza zdarzenie komunikatem **trap**.

Dlaczego tak:

- Logowania i dostęp do plików zapisują się w dzienniku Zabezpieczenia tylko, jeśli włączona jest inspekcja (przez GPO: Zasady inspekcji). Bez inspekcji dziennik jest pusty.
- Indeks stabilności — ocena od 1 do 10: im więcej awarii w ostatnich dniach, tym niższa.
- RSAT (Remote Server Administration Tools) — konsole serwera na zwykłym Windows 11: administrator zarządza AD z roboczego komputera.
- SNMP (Simple Network Management Protocol): menedżer odpytuje agentów na urządzeniach. Trap — agent **sam** od razu zgłasza problem, nie czekając na odpytanie.

#### Przykład krok po kroku: kto próbował się zalogować w nocy

1. GPO → Konfiguracja komputera → Zasady → Ustawienia systemu Windows → Ustawienia zabezpieczeń → Zasady lokalne → Zasady inspekcji → „Przeprowadź inspekcję zdarzeń logowania” → Sukces i Niepowodzenie.
2. `gpupdate /force`.
3. `eventvwr.msc` → Dzienniki systemu Windows → Zabezpieczenia.
4. Filtr po zdarzeniach 4624 (udane logowanie) i 4625 (nieudane).

#### Pułapki na egzaminie

- Próby logowania — dziennik **Zabezpieczenia**, a nie System i nie Aplikacja.
- Trap wysyła **agent**, a nie menedżer.
- Indeks stabilności — w Monitorze niezawodności, a nie w Menedżerze zadań.

#### Sprawdź się

1. Gdzie patrzeć na indeks stabilności serwera?
2. Jak nazywa się komunikat SNMP, który agent wysyła sam?

<details><summary>Odpowiedź</summary>

1. Monitor niezawodności (`perfmon /rel`).
2. Trap.

</details>

## Częste pułapki na egzaminie

#### Prostymi słowami

Podsumowanie pytań, na których mylą się najczęściej. Po każdym punkcie — przyczyna w jedno zdanie. Niejasne — wróć do rozdziału wyżej.

#### Lista z wyjaśnieniami

- Las = **minimum jedno drzewo (jedna domena)**; konta domeny przechowuje **baza danych DC**. Pierwsza domena od razu tworzy i drzewo, i las.
- Przed AD DS potrzebny **DNS**; klient do domeny — jego DNS musi wskazywać na DC. Inaczej klient nie znajdzie rekordów SRV.
- **Lokalna domeny** — uprawnienia tylko w swojej domenie; **globalna** — członkowie tylko ze swojej domeny; Wszyscy — najmniejsze uprawnienia.
- **Mandatory = NTUSER.MAN**; **tymczasowy** — gdy mobilny się nie załadował, usuwa się po wylogowaniu.
- Nowa strefa bezpośredniego wyszukiwania automatycznie tworzy **SOA i NS**; nazwa → IPv4 = **A**, alias = **CNAME**.
- Konkretny IP dla komputera po MAC → **zastrzeżenie (rezerwacja) DHCP**; bez DHCP → **169.254.x.x (APIPA)**.
- Witryna FTP tworzy się w roli **IIS (serwer sieci Web)**; porty FTP **20 i 21**.
- Instalacja systemu przez sieć → **WDS**; routing → **Usługi zasad i dostępu sieciowego / Routing i dostęp zdalny**.
- **`dsrm`** usuwa OU; **`redircmp`** — domyślna OU dla komputerów; **`gpresult`** — wynikowe zasady.
- Złożoność hasła → **minimum 6 znaków**; maks. okres 0 → hasło nigdy nie wygasa.

#### Sprawdź się

1. Jaką rolę trzeba zainstalować przed albo razem z AD DS?
2. Jakim poleceniem pokazać wynikowe zasady na kliencie?
3. Jaki profil pojawia się, gdy mobilny się nie załadował?

<details><summary>Odpowiedź</summary>

1. Serwer DNS.
2. `gpresult /r`.
3. Tymczasowy.

</details>
