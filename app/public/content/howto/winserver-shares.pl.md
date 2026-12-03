# Windows Server: foldery współdzielone - udział, prawa NTFS, wykorzystanie sieci, FSRM

## 1. Dwie niezależne „drzwi”

Aby klient mógł otworzyć folder w sieci, **oba** muszą być dozwolone:

1. **Uprawnienia udziału** (prawa dostępu do sieci) - Pełna kontrola / Zmiana / Odczyt, Zezwalaj lub Odmów.
2. **Uprawnienia NTFS** (zakładka *Zabezpieczenia*) - Pełna kontrola, Modyfikacja, Odczyt i wykonanie, Wyświetlanie zawartości folderu, Odczyt, Zapis.

Wynikowy dostęp = **przecięcie** (bardziej rygorystyczne z dwóch). **Odmów (Odmów) jest zawsze silniejszy niż Zezwalaj.** Lokalnie (za samym serwerem) działają tylko uprawnienia NTFS.

| Udział | NTFS | Co może klient |
|---|---|---|
| Wszyscy - Pełna kontrola | Administratorzy - Pełna kontrola, grupa - Modyfikacja | grupa czyta i pisze, reszta - „Odmowa dostępu” |
| grupa - Odczyt | grupa - Modyfikacja | tylko odczytuje (najbardziej rygorystyczne) |
| Wszyscy - Pełna kontrola | Użytkownicy – **Zapis** (bez Odczytu) | możesz utworzyć plik, ale nie możesz otworzyć listy ani przeczytać |

W arkuszach CKE prawie zawsze jest tak: *„uprawnienia sieciowe: Wszyscy – Pełna kontrola; zabezpieczenia: Administratorzy – Pełna kontrola, użytkownicy – Zapis; wyłączone dziedziczenie”*. Nazwa ze znakiem `$` (np. `wspolny$`) jest ukryta w udziałach: `\\SERWER` nie jest widoczna na liście, ale otwiera się po nazwie.

## 2. Utwórz folder i udostępniaj grafiki

1. *Eksplorator plików* → `C:\` → PPM → **Nowy → Folder** (lub `mkdir C:\Dane`).
2. PPM na folderze → **Właściwości** → zakładka **Udostępnianie**.
* *Udostępnij…* - prosty kreator: wybierz użytkownika/grupę i „Odczyt” lub „Odczyt/zapis” (tworzy udział z Wszyscy - Pełna kontrola i dodaje NTFS).
* **Udostępnianie zaawansowane…** - jak w egzaminie: ☑ **Udostępnij ten folder**, *Nazwa udziału*, *Limit użytkowników*, przycisk **Uprawnienia** (domyślnie Wszyscy - Odczyt!) → *Dodaj…* → okno **Wybieranie: Użytkownicy lub Grupy**.
3. Okno wyboru: wpisz nazwę (np. `FIRMA\Ksiegowi`, `Wszyscy`, `Administratorzy`) → **Sprawdź nazwy** (nazwa zostanie podkreślona) → OK. Użytkownicy domeny i grupy są pobierane z Active Directory (`dsa.msc`).
4. Już pierwszy udział zawiera regułę firewalla **„Udostępnianie plików i drukarek (SMB — ruch przychodzący)”** (`wf.msc` → Reguły przychodzące). Bez tego klient otrzymuje „Nie znaleziono źródła sieciowego”.

## 3. Prawa NTFS i „Wyłącz dziedziczenie”

Nowy folder w `C:\` **dziedziczy** z dysku: `SYSTEM`, `Administratorzy` (Pełna kontrola), `Użytkownicy` (Odczyt i wykonanie), `Użytkownicy uwierzytelnieni` (Modyfikacja). Dlatego jeśli w zadaniu „uprawnienia **tylko dla**…” należy wyłączyć dziedziczenie:

1. *Właściwości* → **Zabezpieczenia** → **Zaawansowane**.
2. **Wyłącz dziedziczenie** → okno *Blokowanie dziedzictwa*:
* **Konwertuj odziedziczone uprawnienia na jawne** - zapisy pozostają, można je pojedynczo edytować/usuwać;
* **Usuń wszystkie odziedziczone uprawnienia** - lista staje się pusta, dodajesz tylko to, czego potrzebujesz.
3. *Dodaj* (**Wybierz podmiot**, Typ *Zezwalaj/Odmów*, zaznaczenie) lub w prostym oknie **Edytuj…** → *Dodaj…*.
4. Zakładka **Dostęp efektywny** w *Zaawansowanych* pokazuje, co faktycznie otrzyma wybrany użytkownik.
5. Zmiany właściciela (*Właściciel*) dokonuje się przyciskiem *Zmień*.

Zaznacza „Zezwalaj”: *Modyfikacja* zawiera Odczyt i wykonanie + Zapis; *Zapis* sam w sobie nie pozwala na czytanie.

## 4. Linia poleceń i PowerShell

```
mkdir C:\Dane
net share Dane=C:\Dane /grant:Wszyscy,FULL /remark:"Dokumenty"
net share                      :: lista (C$, ADMIN$, IPC$ — administracyjny)
net share Dane /delete

icacls C:\Dane /inheritance:r /grant Administratorzy:(OI)(CI)F /grant FIRMA\Ksiegowi:(OI)(CI)M
icacls C:\Dane                 :: pokaż listę
icacls C:\Dane /deny FIRMA\Stazysci:(OI)(CI)W
icacls C:\Dane /remove Wszyscy
```

Uprawnienia w `icacls`: **F** Pełna kontrola, **M** Modyfikacja, **RX** Odczyt i wykonanie, **R** Odczyt, **W** Zapis; `(OI)(CI)` - dziedziczy zagnieżdżone pliki i foldery; `/inheritance:r` - usuń dziedziczenie, `:d` - wyłącz z kopiowaniem, `:e` - włącz.

```powershell
New-SmbShare -Name Dane -Path C:\Dane -FullAccess "Wszyscy" -Description "Dokumenty"
New-SmbShare -Name Raporty -Path C:\Raporty -ChangeAccess "FIRMA\Ksiegowi" -ReadAccess "FIRMA\Kadra"
Grant-SmbShareAccess -Name Dane -AccountName "FIRMA\Ksiegowi" -AccessRight Change -Force
Revoke-SmbShareAccess -Name Dane -AccountName "Wszyscy" -Force
Get-SmbShare
Get-SmbShareAccess -Name Dane
Remove-SmbShare -Name Dane -Force
```

## 5. Klient: jak otwierać i pisać

* Eksplorator → w linii adresowej `\\192.168.0.1\Dane` lub `\\SERWER\Dane`; **Win+R** → `\\192.168.0.1\Dane`.
* cmd: `dir \\192.168.0.1\Dane`, `net use Z: \\192.168.0.1\Dane`, `net use Z: \\SERWER\Dane /user:FIRMA\jkowalski Haslo!123`, `net use` (lista), `net use Z: /delete`, `net view \\192.168.0.1`.
* Eksplorator → *Ten komputer* → **Mapuj dysk sieciowy…**.
* Wpis: Notatnik → *Zapisz jako* → `Z:\plik.txt`, `echo test > Z:\plik.txt`, `copy plik.txt Z:\`.

**Czyje dane uwierzytelniające są używane.** Klient w domenie, zalogowany przez użytkownika domeny – jego własny (SSO). Klient **nie jest w domenie** (lub jest zalogowany jako Administrator lokalny) → Windows wyświetla okno **„Wprowadź poświadczenia sieciowe”**: wpisz `DOMENA\użytkownik` i hasło (w cmd - klucz `/user:`).

| Co widzę | Powód |
|---|---|
| **Nie znaleziono ścieżki sieciowej** (błąd 53, `0x80070035`) | brak kabla/adresu, nieprawidłowa nazwa (DNS), serwer wyłączony, **port 445 zamknięty** (brak reguły firewall / brak udziału) |
| **Nie można odnaleźć nazwy sieciowej** (67) | na serwerze nie ma takiej partycji (literówka w nazwie, udział nie utworzono) |
| **Nazwa użytkownika lub hasło jest niepoprawne** (1326) | nieprawidłowe dane / pominięto `DOMENA\` |
| **Odmowa dostępu** (5) | udział lub NTFS nie dają dostępu temu użytkownikowi (sprawdź przecięcie praw i Odmów) |
| katalog został otwarty, ale pliku nie można utworzyć | Udział = Odczyt, czyli NTFS bez Zapis/Modyfikacja |

Dysk przypisany do **GPO** (*Preferencje → Mapowania dysków*) jest podłączany u klienta po zalogowaniu: jeśli nie ma udziału lub dostępu, w Eksploratorze jest to tagowane **czerwonym krzyżykiem** (*rozłączony*).

## 6. FSRM - limity i ekrany plików

Rola: *Dodaj rolę i funkcje* → **Usługi plików i magazynowania → Usługi plików i iSCSI → Menedżer zasobów serwera plików**. Konsola: *Narzędzia* → **Menedżer zasobów serwera plików** (`fsrm.msc`).

**Limit** (*Zarządzanie przydziałami → Przydziały → Utwórz przydział…*):

* *Ścieżka przydziału*: folder (np. `C:\Dane`).
* „**Utwórz przydział w ścieżce**” – jeden limit na folder; „**Automatycznie zastosuj szablon i utwórz przydziały dla istniejących i nowych podfolderów**” - oddzielny limit dla każdego podkatalogu (folderów użytkownika).
* „**Utwórz właściwości pochodne od tego szablonu przydziału (zalecane)**” (na przykład **100 MB Limit**; wbudowane *Szablony przydziałów* także w polskim systemie mają angielskie nazwy: 10 GB Limit, 100 MB Limit, 2 GB Limit, 200 MB Limit Reports to User, 200 MB Limit with 50 MB Extension, 250 MB Extended Limit, Monitor 500 MB Share ...) lub „**Zdefiniuj właściwości niestandardowe przydziału**” → przycisk *Właściwości niestandardowe…*: *Limit* + **Przydział sztywny** (blokuje) / **Przydział elastyczny** (tylko raport). Po *Utwórz* system zaproponuje *Zapisz właściwości niestandardowe jako szablon*.
* Klient przekroczył twardy limit → **„Brak wystarczającej ilości miejsca na dysku”**. Limit miękki tylko rejestruje przekroczenie.

**Osłona plików** (*Zarządzanie osłonami plików → Osłony plików → Utwórz osłonę plików…*): folder, szablon (*Blokuj pliki audio i wideo*, *Blokuj pliki wykonywalne*…) lub *Zdefiniuj właściwości niestandardowe osłony plików* → *Właściwości niestandardowe…*: **Aktywne osłanianie** (blokuje - klient widzi „Odmowa dostępu”) / **Pasywne osłanianie** (tylko dziennik), pola wyboru grup (*Pliki audio i wideo*, *Pliki wykonywalne*, *Pliki obrazów*…).

```
dirquota quota add /Path:C:\Dane /Limit:100mb /Type:Hard
dirquota quota list
```
```powershell
New-FsrmQuota -Path C:\Dane -Size 100MB
New-FsrmQuota -Path C:\Dane -Template "Limit 100 MB"
New-FsrmFileScreen -Path C:\Dane -IncludeGroup "Pliki audio i wideo" -Active
Get-FsrmQuota; Get-FsrmFileScreen
```

Przetestuj duży plik bez rzeczywistej zawartości: `fsutil file createnew Z:\duzy.dat 5242880` (5 MB).

> Nie mylić z **przydziałami dyskowymi NTFS** (*Właściwości dysku → Przydział* - na użytkownika, na wolumin): jest to inny mechanizm (jeszcze nie zaimplementowany w symulatorze). FSRM - według **folderu**.

## 7. Najczęstsze błędy na egzaminie

* Utworzono udział, ale zapomniano NTFS (domyślnie dziedziczone jest „Użytkownicy uwierzytelnieni - Modyfikacja”: dostęp jest szerszy niż żądany!) lub odwrotnie: lewy udział = Odczyt (domyślnie) i klient „nie może pisać”.
* „Tylko dla...” bez *Wyłącz dziedziczenie* - pozostają dodatkowe zapisy SYSTEM / Użytkownicy.
* Wprowadzono login bez domeny (`jkowalski` zamiast `FIRMA\jkowalski`) na kliencie spoza domeny.
* Sprawdzasz na samym serwerze (`C:\Dane`) - jest to NTFS bez udziału; czek powinien przejść **od klienta** przez `\\IP\udział`.

## Menedżer serwera → Nowy udział… („Kreator nowego udziału”)

*Menedżer serwera* → **Usługi plików i magazynowania** → **Udziały** → *Zadania* → **Nowy udział…**. Strony kreatora: **Wybieranie profilu** (*Udział SMB — szybki* — wymagany; NFS bez roli *Serwer NFS* niedostępny) → **Lokalizacja udziału** (*Wybierz według woluminu* - folder `C:\Shares\name` jest utworzony sam, lub **Wpisz ścieżkę niestandardową**) → **Nazwa udziału** (nazwa, opis; „ścieżka zdalna” `\\SERWER\nazwa`; `$` na końcu = ukryte) → **Inne ustawienia** (*wyliczanie dostępu oparte na dostępie*, *buforowanie*, *BranchCache*, *szyfrowanie danych*) → **Uprawnienia** (przycisk **Dostosowywanie uprawnień…** = „Ustawienia zaawansowane”: *Wyłącz dziedziczenie* → *Dodaj* → *Wybierz podmiot zabezpieczeń*) → **Potwierdzenie** → **Utwórz** → **Wyniki**.

## Zarządzanie komputerem → Foldery udostępnione

`compmgmt.msc` (*Narzędzia → Zarządzanie komputerem*) → *Narzędzia systemowe* → **Foldery udostępnione**:

* **Udziały** - lista: administracyjna **ADMIN$**, **C$**, **IPC$** (i Twoja), kolumna *Liczba dowolnego klienta*. PPM → **Nowy udział…** (master *Kreator tworzenia folderu zarządzago*: **Ścieżka folderu** → jeśli nie ma folderu, „Czy chcesz ją przenieść?” → **Nazwa, opis i ustawienia** → **Uprawnienia do folderu udostępnionego**: 4 gotowe opcje + *Dostosowanie uprawnień*). PPM na udziale → **Właściwości**: *Ogólne* (**Limit użytkowników**: *Zezwalaj tylu użytkowników*), *Publikowanie* (*Publikuj ten udział w Active Directory*), *Uprawnienia udziałowe*, *Zabezpieczenia* (NTFS). **Zatrzymaj udostępnianie** - usuń dostęp publiczny.
* **Sesje** - kto jest podłączony (*Użytkownik, Komputer, Typ, Liczba otwartych plików, Czas połączenia*). Sesja pojawia się w momencie otwarcia przez klienta `\\server\udział` w Eksploratorze (lub dostęp do dysku poprzez `net use`). **Otwarte pliki** - które pliki są otwarte (np. plik jest otwierany w Notatniku poprzez udziały).

<!-- pack-e2 -->
## Sprawdzone polecenia udostępniania

<!-- e2:cmd:shares -->
```cmd
mkdir C:\Dane # falcówka
net share Dane=C:\Dane /grant:Wszyscy,FULL /remark:"Dane firmowe" # otwarcie dostępu publicznego
net share # lista udostępnionych zasobów
icacls C:\Dane # badanie NTFS
icacls C:\Dane /grant "FIRMA01\jkowalski:M" # pozwolenie modyfikacja użytkownikowi
icacls C:\Dane /inheritance:d # wyłączenie dziedziczenia
net share Dane /delete # usuwanie udziału
```

<!-- e2:ps:shares -->
```powershell
Get-SmbShare # lista udostępnionych zasobów
mkdir C:\Raporty # folder fizyczny
New-SmbShare -Name Raporty -Path C:\Raporty -FullAccess Wszyscy # nowy udział
Get-SmbShareAccess -Name Raporty # udostępnij uprawnienia
Revoke-SmbShareAccess -Name Raporty -AccountName Wszyscy -Force # usuwanie dostępu
Remove-SmbShare -Name Raporty -Force # usuwanie udziału
```

<!-- e2:cmd:shareclient -->
```cmd
net use P: \\192.168.5.1\Dane /user:FIRMA01\jkowalski Start#1234 /persistent:no # podłączenie dysku
net view \\192.168.5.1 # lista zasobów po zapisaniu poświadczeń
dir P:\ # sprawdzenie czytania
echo test > P:\klient.txt # sprawdzenie rekordu
type P:\klient.txt # sprawdzenie pliku
net use P: /delete # zamknięcie
```

<!-- e2:cmd:fsrm -->
```cmd
dirquota quota add /Path:C:\Dane /Limit:10MB /Type:Hard # limit 10 MB
dirquota quota list # lista limitów
fsutil file createnew C:\Dane\duzy.dat 20971520 # celowo zbyt duży plik testowy
dirquota quota delete /Path:C:\Dane # usunięcie limitu
```

## Sprawdź przed dostawą

1. `net share` pokazuje nazwę i ścieżkę udziału.
2. `icacls` pokazuje dokładne konta/grupy i poziomy NTFS.
3. Klient przeprowadza kontrolę odczytu/zapisu zadania.
4. Nazwa ukrytego zasobu kończy się na `$`.
5. Limit/osłona FSRM widoczny jest w `fsrm.msc` lub `dirquota quota list`.
