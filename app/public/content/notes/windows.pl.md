# Windows: administrowanie systemem klienckim (System Windows)

To lekcja, a nie ściąga. W każdym rozdziale: „prostymi słowami”, fakty z wyjaśnieniem, przykład krok po kroku, pułapki z testu i pytania do samosprawdzenia. Nazwy okien i konsol — dokładnie jak w polskim Windows 11.

Instrukcje krok po kroku dla symulatora: [użytkownicy i grupy](#/doc/windows-users), [sieć i ping](#/doc/windows-net), [pliki wsadowe .bat](#/doc/windows-bat), [udostępnione foldery i NTFS](#/doc/winserver-shares).

## Edycje i licencje

#### Prostymi słowami

Windows sprzedawany jest w kilku edycjach: im „wyższa” edycja, tym więcej funkcji dla firm. W domu wystarczy Home, w szkole i biurze potrzebna jest Pro, bo tylko ona umie dołączyć do domeny. Licencja to umowa: co wolno ci zrobić z programem (ile instalować, czy można przenosić, czy płacić). Nazwy licencji na egzaminie rozpoznaje się po angielskim słowie.

#### Fakty i dlaczego tak

- Windows 10/11: **Home**, **Pro** (BitLocker, dołączanie do domeny, gpedit.msc, host RDP, Hyper-V), Enterprise, Education.
- Windows 7: Starter, Home Basic/Premium, Professional, Enterprise, **Ultimate** (BitLocker — w Enterprise/Ultimate). **Aero** — przezroczysty „szklany” interfejs Visty/7.
- Wymagania Win 7/10: CPU 1 GHz, RAM **1 GB (32-bit) / 2 GB (64-bit)**, dysk 16/20 GB. 32-bit widzi ≤ 4 GB RAM.
- **DirectX 12** → Windows 10+.
- **HCL** (Hardware Compatibility List) — lista zgodnego sprzętu Microsoft.

Dlaczego tak:

- W Home nie ma funkcji „dla firmy”: szyfrowania BitLocker, przyłączania do domeny, edytora `gpedit.msc`, przyjmowania połączeń Pulpitu zdalnego (bycia hostem RDP), wirtualizacji Hyper-V. Jeśli pytanie dotyczy którejkolwiek z nich — potrzebna Pro lub wyżej.
- System 32-bitowy adresuje 2³² bajty = 4 GB, dlatego więcej niż 4 GB RAM nie „widzi”.
- Pierwsza cyfra wymagań: 1 GB dla 32-bit i 2 GB dla 64-bit; dysk 16 GB (32-bit) i 20 GB (64-bit).
- HCL — sprawdzić zawczasu, czy sprzęt będzie działał z tą wersją Windows.

| Licencja | Istota |
|---|---|
| **OEM** | przypisana do komputera (**płyty głównej**); nie wolno wymienić sprawnej płyty na lepszą z przeniesieniem licencji |
| BOX / Retail | można przenosić na inny komputer |
| MOLP / Volume | firmowe |
| **CAL** | Client Access License — dostęp klientów do usług **Windows Server** |
| Freeware | za darmo |
| **Shareware** | za darmo **na czas testów** przed zakupem (WinRAR) |
| **Trialware** | pełna funkcjonalność, ale **ograniczona liczba uruchomień/czas** |
| Demo / **Liteware** | okrojona funkcjonalność w porównaniu z płatną |
| Adware | za darmo z reklamą |
| **Donationware** | można zmieniać/rozpowszechniać, **dobrowolna darowizna** dla autora |
| **Postcardware** | opłata — **pocztówka dla autora** |
| GNU GPL / **MPL** | otwarte (Firefox — **Mozilla Public License**) |

Jak rozpoznawać po słowie:

- OEM — Original Equipment Manufacturer: Windows, który przyszedł razem z komputerem. „Żyje” na płycie głównej i umiera razem z nią.
- BOX — wersja pudełkowa, można ją przenieść (najpierw usunąć ze starego komputera).
- CAL — nie Windows, tylko **prawo klienta do korzystania z serwera**.
- Share — „podzielić się do wypróbowania”, trial — „próbny czas/liczba uruchomień”, lite — „odchudzona”, ad — reklama, donation — darowizna, postcard — pocztówka.
- Majątkowe prawa autorskie: **70 lat** po śmierci (ostatniego żyjącego współautora). Publikacja obrazu Windows 7 Home — naruszenie.

#### Przykład krok po kroku: jaką licencję wybrać

Pytanie: „Firma chce zainstalować na komputerze program za darmo, sprawdzić 30 dni, a potem kupić”. Jak rozwiązujemy:

1. Czy jest ograniczenie funkcji? Nie — więc nie Liteware i nie Demo.
2. Ograniczenie — czas sprawdzania przed zakupem. To Shareware (albo Trialware, jeśli w pytaniu „ograniczona liczba uruchomień/dni, ale pełna funkcjonalność”).
3. Czytamy warianty: wybieramy ten, w którym słowo kluczowe zgadza się z warunkiem.

#### Pułapki na egzaminie

- OEM **nie wolno** przenieść na nową płytę, nawet jeśli stara jest sprawna.
- CAL — to nie licencja na Windows klienta, tylko na dostęp do **serwera**.
- Postcardware — pocztówka, a nie „za darmo z reklamą” (to Adware).
- BitLocker w Windows 7 — tylko Enterprise i Ultimate, nie Professional.

#### Sprawdź się

1. Czy można przenieść licencję OEM na inny komputer?
2. Ile RAM widzi 32-bitowy Windows?
3. Jakiej licencji odpowiada „autor prosi o przesłanie pocztówki”?

<details><summary>Odpowiedź</summary>

1. Nie, jest przypisana do płyty głównej.
2. Nie więcej niż 4 GB.
3. Postcardware.

</details>

## Systemy plików

#### Prostymi słowami

System plików to „spis treści i zasady przechowywania” na partycji: jak zapisywane są pliki, jaki może być ich maksymalny rozmiar, czy można ustawić uprawnienia. Stara FAT32 jest prosta, ale bez uprawnień i z limitem 4 GB na plik. NTFS — główny system plików Windows, umie uprawnienia, szyfrowanie, przydziały.

#### Fakty i dlaczego tak

| FS | Maks. plik | Cechy |
|---|---|---|
| FAT32 | **4 GB** | bez uprawnień i szyfrowania; Windows formatuje do 32 GB; silnie się fragmentuje |
| exFAT | ogromny | pendrive'y, karty SDXC |
| **NTFS** | 16 TB+ | **uprawnienia dostępu (ACL)**, **szyfrowanie EFS**, kompresja, **przydziały dyskowe**, dziennik, twarde dowiązania |
| ReFS | | serwery, odporność |
| ext2/3/4 | | Linux — **Windows domyślnie nie obsługuje** |

- Konwersja FAT32 → NTFS bez utraty danych: **`convert C: /fs:ntfs`** (wstecz nie można).
- Ograniczyć dostęp do folderów/plików/dysków użytkownikom — tylko na **NTFS**.

Dlaczego tak:

- FAT32 przechowuje rozmiar pliku w polu 32-bitowym, stąd limit 4 GB. Filmu 5 GB na taki pendrive nie skopiujesz.
- exFAT wymyślono dla pendrive'ów: nie ma limitu 4 GB, ale też nie ma uprawnień.
- NTFS prowadzi dziennik — po awarii zasilania szybko się odtwarza. ACL (Access Control List) — lista „kto i co może” dla każdego pliku. Przydziały dyskowe — limit miejsca na użytkownika.
- `convert C: /fs:ntfs`: `C:` — który dysk, `/fs:ntfs` — na jaki system plików (fs = file system). Polecenia wstecznego nie ma — tylko formatowanie z utratą danych.

#### Przykład krok po kroku: wybór FS

Zadanie: pendrive 64 GB do przenoszenia filmu 8 GB między komputerami z Windows, uprawnienia niepotrzebne.

1. Plik większy niż 4 GB → FAT32 odpada.
2. Uprawnienia niepotrzebne, pendrive → pasuje exFAT (NTFS też działa, ale dla dysków wymiennych zwykle exFAT).
3. Gdyby trzeba było ograniczyć dostęp użytkownikom → tylko NTFS.

#### Pułapki na egzaminie

- „Szyfrowanie EFS / uprawnienia / przydziały” — tylko NTFS, nie FAT32 i nie exFAT.
- `convert` działa tylko w stronę NTFS.
- Windows sam nie czyta ext4 — potrzebny dodatkowy program.

#### Sprawdź się

1. Dlaczego na FAT32 nie kopiuje się plik 6 GB?
2. Jak przełączyć dysk `D:` z FAT32 na NTFS bez utraty danych?

<details><summary>Odpowiedź</summary>

1. Maksymalny rozmiar pliku w FAT32 to 4 GB.
2. `convert D: /fs:ntfs`.

</details>

## Uprawnienia NTFS i dostęp sieciowy

#### Prostymi słowami

Są dwie niezależne „furtki”. Pierwsza — uprawnienia NTFS (karta „Zabezpieczenia”): działają zawsze, i przy logowaniu za tym komputerem, i przez sieć. Druga — uprawnienia udziału (udostępnienia, „Udostępnianie zaawansowane → Uprawnienia”): działają tylko przy dostępie przez sieć. Użytkownik przez sieć przechodzi obie furtki, więc dostaje to, co zezwalają **obie** — bardziej restrykcyjne. Szczegółowa praktyka: [udostępnione foldery i NTFS](#/doc/winserver-shares).

#### Fakty i dlaczego tak

| Uprawnienie NTFS | Co daje |
|---|---|
| **Pełna kontrola** | wszystko + zmiana uprawnień i właściciela |
| **Modyfikacja** | odczyt, zapis, **usuwanie**, **zmiana nazwy** |
| Odczyt i wykonanie | odczyt + uruchamianie |
| Wyświetlanie zawartości folderu | tylko dla folderów |
| Odczyt | odczyt |
| Zapis | tworzenie/zapis (bez usuwania) |

- **Usunąć folder** → Pełna kontrola **albo** Modyfikacja. **Zmienić nazwę** pliku → Modyfikacja.
- **Dziedziczenie** — uprawnienia przechodzą z obiektu nadrzędnego na podrzędny. **Odmów (Deny) jest ważniejsze niż Zezwalaj**.
- Uprawnienia udziału (share): Odczyt, Zmiana, Pełna kontrola. Przy dostępie przez sieć działa **bardziej restrykcyjne** z share i NTFS.

Dlaczego tak:

- Uprawnienia są włożone jedno w drugie jak matrioszki: Odczyt ⊂ Odczyt i wykonanie ⊂ Modyfikacja ⊂ Pełna kontrola. Usuwanie i zmiana nazwy pojawiają się po raz pierwszy na poziomie Modyfikacja, więc „usunąć/zmienić nazwę” = minimum Modyfikacja.
- Pełna kontrola dodaje do Modyfikacji tylko jedno: zmieniać uprawnienia i właściciela.
- Zapis bez Modyfikacji pozwala tworzyć i dopisywać, ale **nie usuwać**.
- Dziedziczenie: uprawnienia folderu automatycznie dostają zagnieżdżone pliki. Dlatego szare (nieaktywne) ptaszki w karcie „Zabezpieczenia” — odziedziczone.
- Odmów mocniejsze niż Zezwalaj: jeśli choć jedna grupa użytkownika ma „Odmów”, dostępu nie ma.

Narzędzia i pojęcia powiązane:

- Polecenia: **`icacls`** (podgląd/zmiana ACL, np. `icacls C:\Windows`), `takeown`, `cacls` (star.).
- **Atrybuty**: `attrib +h -s +r +a plik` (h — ukryty, s — systemowy, r — tylko do odczytu, a — archiwalny). `ATTRIB -S +H TEST.TXT` → zdejmij „systemowy”, ustaw „ukryty”.
- **Ukryty udział**: nazwa kończy się na **`$`** (dane$); administracyjne C$, ADMIN$, IPC$.
- **UNC**: `\\nazwa_komputera\nazwa_zasobu`; profil: `\\SERWER_2\egzamin$\%USERNAME%`.
- `net share test=C:\Dane` — udostępnienie; `net use Z: \\srv\dane` — **mapowanie** (dysk z literą); `net view`.

Wyjaśnienia:

- `icacls` — Integrity Control ACLs, pokazać i zmienić uprawnienia NTFS z wiersza poleceń. `takeown` — take ownership, zostać właścicielem. `cacls` — stara wersja `icacls`.
- `attrib`: `+` ustaw, `-` zdejmij. h — hidden, s — system, r — read-only, a — archive. Atrybuty to nie uprawnienia, tylko „oznaczenia” pliku: np. plik ukryty nie jest widoczny w Eksploratorze plików, ale dostępny dla tego, kto zna nazwę.
- `$` na końcu nazwy udziału chowa go z listy w „Sieć”, ale po dokładnej ścieżce `\\serwer\dane$` się otwiera.
- UNC (Universal Naming Convention): dwa odwrotne ukośniki, nazwa komputera, ukośnik, nazwa zasobu. `%USERNAME%` — zmienna, zamiast niej Windows podstawi nazwę zalogowanego.
- `net share NAZWA=FOLDER` — opublikuj folder. `net use Z: \\srv\dane` — podłącz go jako dysk `Z:` (mapowanie). `net view` — pokaż komputery albo zasoby w sieci.

#### Przykład krok po kroku: jakie uprawnienia w efekcie

Folder `D:\Dane` udostępniony w sieć. Udział: Wszyscy — Odczyt. NTFS: grupa Kadry — Modyfikacja. Użytkownik Anna w grupie Kadry.

1. Anna otwiera `\\PC1\Dane` przez sieć → działają obie furtki.
2. Share: Odczyt. NTFS: Modyfikacja.
3. Bierzemy bardziej restrykcyjne → **Odczyt**. Usunąć pliku nie może.
4. Jeśli Anna usiądzie za samym `PC1` i otworzy `D:\Dane` lokalnie → share nie uczestniczy → **Modyfikacja**.
5. Żeby przez sieć było „Modyfikacja”, trzeba podnieść share do **Zmiana** (albo Pełna kontrola).

#### Pułapki na egzaminie

- „Usunąć folder” → **Pełna kontrola albo Modyfikacja**, a nie „Zapis”.
- „Zmienić nazwę pliku” → **Modyfikacja**, a nie „Odczyt i wykonanie”.
- Share Pełna kontrola + NTFS Odczyt → przez sieć tylko Odczyt. Share nie „pokonuje” NTFS.
- Ukryty udział — `$` **na końcu** nazwy, a nie na początku.
- `attrib +h` — atrybut, a nie uprawnienie dostępu.

#### Sprawdź się

1. Jakie minimalne uprawnienie NTFS jest potrzebne, żeby zmienić nazwę pliku?
2. Share — Zmiana, NTFS — Odczyt. Co dostanie użytkownik przez sieć?
3. Co zrobi `ATTRIB -S +H TEST.TXT`?

<details><summary>Odpowiedź</summary>

1. Modyfikacja.
2. Odczyt (bardziej restrykcyjne z dwóch).
3. Zdejmie atrybut „systemowy” i ustawi „ukryty”.

</details>

## Konta użytkowników i UAC

#### Prostymi słowami

Każdy, kto siada do komputera, loguje się na swoje konto. Konta zbiera się w grupy, a uprawnienia nadaje się grupom: tak prościej niż każdemu osobno. UAC — „ochroniarz przy drzwiach”: nawet administrator pracuje ze zwykłymi uprawnieniami, a przy niebezpiecznych działaniach Windows prosi o potwierdzenie. Praktyka: [użytkownicy i grupy](#/doc/windows-users).

#### Fakty i dlaczego tak

- Wbudowane: **Administrator** (domyślnie wyłączone; po wyłączeniu **dostępne w trybie awaryjnym**), **Gość** (Guest), DefaultAccount. Konta „Admin” wbudowanego nie ma.
- Grupy: Administratorzy, Użytkownicy, Goście, Użytkownicy zaawansowani, Operatorzy kopii zapasowych, Użytkownicy pulpitu zdalnego.
- **UAC** (User Account Control) — żądanie potwierdzenia przy działaniach wymagających uprawnień administratora.
- Narzędzia: `lusrmgr.msc`, **`control userpasswords2`** (konta, autologowanie), `netplwiz`.

Wyjaśnienia:

- Wbudowany Administrator jest domyślnie wyłączony ze względów bezpieczeństwa: jego nazwę wszyscy znają, próbuje się go złamać jako pierwszy. W trybie awaryjnym (Safe Mode) pozostaje dostępny — zapasowe wejście do naprawy.
- Gość — dla przypadkowej osoby, bez dostępu do cudzych plików.
- Użytkownicy pulpitu zdalnego — komu wolno łączyć się po RDP. Operatorzy kopii zapasowych — mogą robić kopie, nawet nie mając uprawnień do samych plików.
- `lusrmgr.msc` — Local Users and Groups Manager, okno „Użytkownicy i grupy lokalne” (nie ma w Home). `control userpasswords2` i `netplwiz` otwierają to samo okno „Konta użytkowników”, gdzie można ustawić logowanie bez hasła (autologowanie).

#### Przykład krok po kroku: dać Jan uprawnienia administratora przez GUI

1. `Win+R` → `lusrmgr.msc`.
2. Grupy → podwójne kliknięcie na „Administratorzy”.
3. „Dodaj…” → wpisać `jan` → „Sprawdź nazwy” → OK.
4. Jan wyloguje się i zaloguje ponownie — uprawnienia zadziałają przy nowym logowaniu.

#### Pułapki na egzaminie

- Wbudowanego konta „Admin” **nie ma**; jest „Administrator”.
- UAC to nie antywirus i nie zapora, tylko żądanie potwierdzenia.
- Wyłączony Administrator i tak jest dostępny w trybie awaryjnym.

#### Sprawdź się

1. Gdzie można zalogować się na wyłączonego wbudowanego Administratora?
2. Jakim poleceniem otworzyć okno ustawień autologowania?

<details><summary>Odpowiedź</summary>

1. W trybie awaryjnym (Safe Mode).
2. `control userpasswords2` (albo `netplwiz`).

</details>

### net user / net accounts

#### Prostymi słowami

Te same działania na kontach można zrobić w cmd. `net user` działa na **jednym użytkowniku** (utwórz, usuń, wyłącz). `net accounts` ustawia **wspólne zasady dla wszystkich** (długość hasła, termin ważności). Przełączniki pisze się po ukośniku: `/add`, `/delete`, `/active:no` — to w gruncie rzeczy angielskie słowa. Polecenia trzeba uruchamiać w cmd „Uruchom jako administrator”.

#### Fakty i dlaczego tak

| Polecenie | Działanie |
|---|---|
| `net user egzamin qwerty /add` | utwórz użytkownika z hasłem |
| `net user GRACZ * /add` | **poprosi o wpisanie hasła** |
| `net user test /delete` | usuń |
| `net user test /active:no` | wyłącz |
| `net user Test /expires:12/31/2025` | **data wygaśnięcia** konta |
| `net user test /logonpasswordchg:yes` | **zmiana hasła przy następnym logowaniu** |
| `net user Gość` | pokaż informacje o koncie |
| `net localgroup Administratorzy jan /add` | dodaj do grupy |
| `net accounts /minpwlen:11` | **min. długość hasła** = 11 |
| `net accounts /maxpwage:30` | **maks. termin ważności** hasła (dni) |
| `net accounts /minpwage:1` | **min. termin** — zmienić można po 1 dniu |
| `net accounts /uniquepw:5` | historia haseł |
| `net accounts /lockoutthreshold:3` | blokada po N próbach |
| `net accounts` | pokaż aktualne zasady |

Wyjaśnienie przełączników:

- Kolejność w `net user`: nazwa, potem hasło, potem przełącznik. `*` zamiast hasła — „spytaj mnie”, hasło nie będzie widoczne na ekranie i w historii.
- `/active:no` — wyłącz (konto zostaje, zalogować się nie można), `/active:yes` — włącz.
- `/expires:` — data, po której konto przestaje działać. Format daty zależy od ustawień regionalnych (w przykładzie — miesiąc/dzień/rok).
- `/logonpasswordchg:yes` — logon password change: przy następnym logowaniu Windows wymusi zmianę hasła.
- `net localgroup GRUPA UŻYTKOWNIK /add` — najpierw grupa, potem kto.
- `net accounts`: `minpwlen` — minimum password length, `maxpwage` — maximum password age, `minpwage` — minimum password age, `uniquepw` — ilu starych haseł nie wolno powtórzyć, `lockoutthreshold` — próg blokady.

Złożoność i zasady lokalne:

- **Złożoność hasła** (complexity): **min. 6 znaków**, 3 z 4 kategorii (A-Z, a-z, 0-9, znaki specjalne), nie zawiera nazwy użytkownika.
- `secpol.msc` (Zasady zabezpieczeń lokalnych): zasady haseł, blokady konta, **przypisywanie praw użytkownika** (np. **zmiana czasu systemowego**), inspekcja.

Złożoności poleceniem `net accounts` nie włącza się — tylko w `secpol.msc`: Zasady konta → Zasady haseł → „Hasło musi spełniać wymagania co do złożoności”.

#### Przykład krok po kroku: arkusz CKE

Zadanie: „Utwórz konto `gracz`, hasło ma być podane przy tworzeniu, konto wygasa 31.12.2025, przy pierwszym logowaniu zmiana hasła, minimalna długość haseł 11”.

1. Utwórz z zapytaniem o hasło:

```
net user gracz * /add
```

2. Termin ważności:

```
net user gracz /expires:12/31/2025
```

3. Zmiana hasła przy logowaniu:

```
net user gracz /logonpasswordchg:yes
```

4. Min. długość dla wszystkich:

```
net accounts /minpwlen:11
```

5. Sprawdzenie: `net user gracz` i `net accounts`.

#### Pułapki na egzaminie

- `/maxpwage` — **maksymalny** termin (po ilu dniach hasło trzeba zmienić), `/minpwage` — **minimalny** (wcześniej niż po ilu dniach zmienić nie można). Często się je myli.
- Długość hasła — `net accounts`, a nie `net user`.
- Złożoność hasła wymaga **minimum 6 znaków**, a nie 8.
- `/active:no` wyłącza, a nie usuwa. Usuwanie — `/delete`.

#### Sprawdź się

1. Jak sprawić, żeby hasło trzeba było zmieniać co 30 dni?
2. Co robi `*` w `net user GRACZ * /add`?
3. Jak zakazać powtarzania 5 ostatnich haseł?

<details><summary>Odpowiedź</summary>

1. `net accounts /maxpwage:30`.
2. Prosi o wpisanie hasła z klawiatury, nie pokazując go.
3. `net accounts /uniquepw:5`.

</details>

## Rejestr

#### Prostymi słowami

Rejestr to wielka baza ustawień Windows i programów, ułożona jak drzewo folderów. Górne „foldery” nazywają się gałęziami (klucze główne). Po nazwie gałęzi można się domyślić, co tam jest: CURRENT_USER — ustawienia tego, kto jest teraz zalogowany, LOCAL_MACHINE — całego komputera.

#### Fakty i dlaczego tak

| Gałąź | Zawartość |
|---|---|
| **HKCR** (HKEY_CLASSES_ROOT) | **skojarzenia typów plików z aplikacjami**, COM |
| **HKCU** (HKEY_CURRENT_USER) | ustawienia **bieżącego użytkownika** |
| **HKLM** (HKEY_LOCAL_MACHINE) | sprzęt, oprogramowanie, ustawienia całej maszyny |
| HKU (HKEY_USERS) | profile wszystkich użytkowników |
| HKCC (HKEY_CURRENT_CONFIG) | bieżący profil sprzętowy |

- `regedit`: **Eksportuj** — kopia (.reg); **Importuj** — przywrócenie.
- Pliki gałęzi: `%SystemRoot%\System32\config`; profil użytkownika — `NTUSER.DAT`.
- Skojarzenia z wiersza poleceń: **`assoc`** (.txt=txtfile), `ftype`.

Dlaczego tak:

- „Classes” — klasy plików: które rozszerzenie jakim programem otwierać. Dlatego pytanie „skojarzenia plików z aplikacjami” → HKCR.
- HKCU — to w gruncie rzeczy „okno” na część HKU należącą do zalogowanego użytkownika. Na dysku ta część jest trzymana w jego `NTUSER.DAT`.
- Eksport zapisuje wybraną gałąź do pliku tekstowego `.reg`; import (albo podwójne kliknięcie `.reg`) zapisuje ją z powrotem.
- `assoc .txt` pokaże `.txt=txtfile` — rozszerzenie jest powiązane z typem `txtfile`. `ftype txtfile` pokaże, który program otwiera ten typ.

#### Przykład krok po kroku: kopia zapasowa gałęzi przed edycją

1. `Win+R` → `regedit`.
2. Zaznacz potrzebny klucz (np. `HKEY_CURRENT_USER\Software`).
3. Plik → Eksportuj… → nazwa `kopia.reg` → Zapisz.
4. Wprowadzamy zmiany.
5. Jeśli coś się zepsuło: Plik → Importuj… → `kopia.reg`.

#### Pułapki na egzaminie

- Skojarzenia plików — **HKCR**, a nie HKCU.
- Kopia rejestru — **Eksportuj**, a nie „Zapisz jako”.
- HKLM — dla wszystkich użytkowników, HKCU — tylko dla bieżącego.

#### Sprawdź się

1. W której gałęzi są ustawienia tylko bieżącego użytkownika?
2. Jak przywrócić gałąź z pliku `.reg`?

<details><summary>Odpowiedź</summary>

1. HKEY_CURRENT_USER (HKCU).
2. W regedit: Plik → Importuj (albo podwójne kliknięcie `.reg`).

</details>

## Konsole *.msc i narzędzia

#### Prostymi słowami

W Windows jest wiele wbudowanych „paneli sterowania” dla administratora. Większość z nich to pliki `.msc` (Microsoft Saved Console), które otwiera program `mmc`. Najszybciej uruchamia się je przez `Win+R`. Nazwa pliku to skrót angielskiej nazwy: `devmgmt` = device management, `diskmgmt` = disk management, `eventvwr` = event viewer.

#### Fakty i dlaczego tak

| Polecenie | Co otwiera |
|---|---|
| `mmc` | pusta konsola dla przystawek |
| **`devmgmt.msc`** | **Menedżer urządzeń** — lista urządzeń, sterowniki (aktualizuj/przywróć), konflikty IRQ/DMA/pamięć; „!” = problem |
| **`diskmgmt.msc`** | **Zarządzanie dyskami** — partycje, litery, formatowanie |
| `compmgmt.msc` | Zarządzanie komputerem (wszystko razem) |
| **`services.msc`** | usługi: uruchom/zatrzymaj, typ uruchomienia |
| **`eventvwr.msc`** | **Podgląd zdarzeń**: Aplikacja, **Zabezpieczenia (próby logowania, inspekcja)**, System |
| **`perfmon.msc`** / `perfmon` | **Monitor wydajności** (i niezawodności: `perfmon /rel`) |
| `gpedit.msc` | **Edytor lokalnych zasad grupy** (menu Start, pasek zadań, „Wszystkie programy”) |
| `secpol.msc` | lokalne zasady zabezpieczeń |
| `lusrmgr.msc` | lokalni użytkownicy i grupy |
| `taskschd.msc` | **Harmonogram zadań** (uruchom program przy logowaniu, wiele wyzwalaczy) |
| `fsmgmt.msc` | foldery udostępnione |
| `wf.msc` | zapora w trybie zwiększonego bezpieczeństwa |
| `certmgr.msc` | certyfikaty |
| `msconfig` | **Konfiguracja systemu**: opcje rozruchu (safe boot, dziennik), usługi, autostart (Win 7) |
| `taskmgr` (Ctrl+Shift+Esc) | **Menedżer zadań**: procesy, obciążenie CPU/RAM, **zakończ zawieszoną aplikację**, autostart (Win 8+) |
| **`resmon`** | Monitor zasobów — wpływ procesów na CPU, RAM, dysk, sieć |
| `msinfo32` | informacje o systemie |
| `systeminfo` | OS, poprawki, RAM, sieć (**liczby partycji nie pokazuje**) |
| **`dxdiag`** | **DirectX** — parametry karty graficznej, dźwięku; problemy gier/wideo |
| `verifier` | **sprawdzanie sterowników** |
| `rstrui` | **Przywracanie systemu** (punkt przywracania) |
| `cleanmgr`, `dfrgui`/`defrag` | czyszczenie dysku, defragmentacja |
| `powershell` | polecenia cmdlet, logika obiektowa |
| `wuauclt` / `usoclient` | Windows Update z wiersza poleceń |

Jak rozróżniać podobne:

- Menedżer urządzeń — wszystko o **urządzeniach i sterownikach**. Żółte „!” — sterownik nie działa albo konflikt zasobów (IRQ — numer przerwania, DMA — kanał bezpośredniego dostępu do pamięci).
- Zarządzanie dyskami — wszystko o **partycjach**: utwórz, usuń, zmień literę, sformatuj.
- Zarządzanie komputerem — „zbiór”: w środku jest i Menedżer urządzeń, i Zarządzanie dyskami, i Podgląd zdarzeń, i Usługi.
- Podgląd zdarzeń — dzienniki. Aplikacja — błędy programów, System — błędy Windows i sterowników, Zabezpieczenia — logowania i inspekcja.
- Monitor wydajności — wykresy obciążenia (liczniki). Monitor niezawodności (`perfmon /rel`) — indeks stabilności po dniach.
- Monitor zasobów — który proces ile zjada CPU, RAM, dysku i sieci teraz. Menedżer zadań — prostszy i przez niego zdejmuje się zawieszony program („Zakończ zadanie”).
- `msconfig` — jak będzie się ładował Windows (tryb awaryjny, dziennik rozruchu, usługi). W Win 7 tam był też autostart; od Win 8 autostart przeniósł się do Menedżera zadań.
- `msinfo32` — okno „Informacje o systemie”, `systeminfo` — to samo tekstem w cmd (bez liczby partycji).
- `dxdiag` — „Narzędzie diagnostyczne DirectX”: karta graficzna, dźwięk, wersja DirectX.
- `gpedit.msc` — zasady lokalne: np. usunąć „Wszystkie programy” z menu Start.

#### Przykład krok po kroku: „drukarka nie działa po aktualizacji sterownika”

1. Urządzenia i sterowniki → `devmgmt.msc`.
2. Znajdź urządzenie z „!” → Właściwości.
3. Karta Sterownik → „Przywróć sterownik”.
4. Jeśli potrzebna przyczyna — `eventvwr.msc` → Dzienniki systemu Windows → System.

#### Pułapki na egzaminie

- Nowa partycja → **diskmgmt.msc**, a nie `dsa.msc` (to Active Directory na serwerze).
- `perfmon` — monitoring, a nie kopia zapasowa.
- Próby logowania → dziennik **Zabezpieczenia**, a nie System.
- Konflikty IRQ/DMA → **Menedżer urządzeń**, a nie Menedżer zadań.
- `systeminfo` nie pokazuje liczby partycji.

#### Sprawdź się

1. Którą konsolą zmienić literę dysku?
2. Gdzie zobaczyć nieudane próby logowania?
3. Czym sprawdzić parametry karty graficznej do gry?

<details><summary>Odpowiedź</summary>

1. `diskmgmt.msc` (Zarządzanie dyskami).
2. `eventvwr.msc` → dziennik Zabezpieczenia.
3. `dxdiag`.

</details>

### Wiersz poleceń (cmd)

#### Prostymi słowami

cmd to tekstowa konsola Windows. Przełączniki pisze się tu przez ukośnik `/`, a nie przez minus jak w Linuksie. Wiele przełączników to pierwsza litera angielskiego słowa: `/s` subdirectories, `/f` force albo fix, `/r` restart albo repair. Skrypty dla cmd: [pliki wsadowe .bat](#/doc/windows-bat).

#### Fakty i dlaczego tak

| Polecenie | Działanie |
|---|---|
| `md` / `mkdir`, `rd /s` | utwórz / usuń katalog |
| `copy`, **`xcopy c:\test f:\test /E`** | kopiowanie, **/E — z podkatalogami (i pustymi)**, /S — bez pustych |
| `robocopy` | niezawodne kopiowanie/dublowanie |
| **`move`** | **przeniesienie i zmiana nazwy** pliku; `ren` — tylko zmiana nazwy |
| `del`, `dir`, `cd`, `tree`, `cls`, `type` | |
| `color 0A` | **tymczasowo** zmienia kolor tekstu/tła okna cmd |
| `tasklist`, `taskkill /PID 123 /F`, `/IM app.exe` | procesy (kto zjada pamięć — tasklist) |
| `shutdown /s /r /t 0` | wyłączenie / restart |
| `chkdsk C: /f /r` | naprawa błędów / szukanie uszkodzonych sektorów (struktura logiczna) |
| `sfc /scannow`, `DISM /RestoreHealth` | naprawa plików systemowych |
| **`cipher`** | **szyfrowanie EFS** plików/folderów |
| `compact` / **`expand`** | kompresja NTFS / rozpakowanie .cab |
| `whoami`, **`getmac`** | bieżący użytkownik / adresy MAC |
| `gpupdate /force`, `gpresult /r` | zastosuj GPO / wynikowe zasady |
| **`diskpart`** | list disk, select disk 1, clean, `convert gpt`/`convert mbr`, create partition primary, format fs=ntfs quick, assign letter=E |

Wyjaśnienia:

- `md` — make directory, `rd` — remove directory; `/s` — razem z całą zawartością (subtree).
- `xcopy`: `/E` — wszystkie podkatalogi, **nawet puste** (Empty); `/S` — podkatalogi oprócz pustych. `robocopy` (robust copy) — umie ponowienia przy awariach i dublowanie (`/MIR`).
- `move` umie i przenieść, i zmienić nazwę; `ren` (rename) — tylko zmienić nazwę.
- `del` — usuń plik, `dir` — lista, `cd` — zmień katalog, `tree` — drzewo, `cls` — wyczyść ekran, `type` — pokaż plik tekstowy.
- `color 0A`: pierwsza cyfra — tło (0 — czarne), druga — tekst (A — jasnozielony). Działa tylko do zamknięcia okna.
- `tasklist` — lista procesów z pamięcią. `taskkill`: `/PID` — po numerze, `/IM` — po nazwie (image name), `/F` — force, siłą.
- `shutdown`: `/s` — shutdown (wyłącz), `/r` — restart, `/t 0` — za 0 sekund.
- `chkdsk` (check disk): `/f` — fix, napraw błędy; `/r` — znajdź uszkodzone sektory i uratuj dane (obejmuje `/f`).
- `sfc` — System File Checker, `/scannow` — sprawdź teraz. `DISM /RestoreHealth` — pełna forma: `DISM /Online /Cleanup-Image /RestoreHealth`, naprawia obraz Windows, z którego bierze pliki `sfc`.
- `cipher /e` — zaszyfruj (encrypt) EFS, `cipher /d` — odszyfruj.
- `compact /c` — kompresuj pliki NTFS. `expand` — wyjmij pliki z archiwum `.cab`.
- `getmac` — adresy MAC wszystkich kart. `whoami` — kim jestem.
- `gpupdate /force` — zastosuj zasady od nowa już teraz. `gpresult /r` — pokaż, które zasady naprawdę się zastosowały (raport).

Przykład `diskpart` po wierszach (każdy wiersz to osobne polecenie wewnątrz diskpart):

```
diskpart
list disk
select disk 1
clean
convert gpt
create partition primary
format fs=ntfs quick
assign letter=E
```

1. `list disk` — pokaż dyski. 2. `select disk 1` — wybierz drugi (liczenie od 0). 3. `clean` — wyczyść tablicę partycji. 4. `convert gpt` — zrób GPT (albo `convert mbr`). 5. `create partition primary` — partycja podstawowa na całe miejsce. 6. `format fs=ntfs quick` — szybkie formatowanie w NTFS. 7. `assign letter=E` — litera `E:`.

#### Przykład krok po kroku: skopiuj folder na pendrive'a w całości

Zadanie: skopiować `C:\test` ze wszystkimi podfolderami, łącznie z pustymi, na `F:\test`.

1. Kopiujemy drzewo → `xcopy` (zwykłe `copy` podfolderów nie kopiuje).
2. Potrzebne i puste podfoldery → `/E`.
3. Wynik:

```
xcopy c:\test f:\test /E
```

#### Pułapki na egzaminie

- `xcopy /S` pominie **puste** foldery, `/E` — nie.
- „Przenieść i zmienić nazwę” jednym poleceniem → `move`, a nie `ren`.
- `color` zmienia kolor **tymczasowo**, tylko w tym oknie.
- `chkdsk` — struktura logiczna i uszkodzone sektory, a nie „defragmentacja”.

#### Sprawdź się

1. Jak siłą zakończyć `notepad.exe`?
2. Jak zrestartować komputer natychmiast?
3. Jakim poleceniem zaszyfrować folder EFS?

<details><summary>Odpowiedź</summary>

1. `taskkill /IM notepad.exe /F`.
2. `shutdown /r /t 0`.
3. `cipher /e folder`.

</details>

### Polecenia sieciowe

#### Prostymi słowami

Gdy „nie ma internetu”, administrator idzie od prostego do złożonego: jaki mam adres (`ipconfig`), czy jest łączność (`ping`), gdzie po drodze jest przerwa (`tracert`), czy działa DNS (`nslookup`). Każde polecenie odpowiada na swoje pytanie. Praktyka: [sieć i ping](#/doc/windows-net).

#### Fakty i dlaczego tak

| Polecenie | Działanie |
|---|---|
| `ipconfig /all` | pełna konfiguracja (MAC, **DNS**, DHCP) |
| `ipconfig /release` / **`/renew`** | zwolnij / **odnów dzierżawę DHCP** |
| `ipconfig /flushdns` / **`/displaydns`** | wyczyść / pokaż **pamięć podręczną DNS** |
| `ipconfig /registerdns` | odnów dzierżawę i **zarejestruj nazwę w DNS** |
| `ping -t -n 5 -l 1000 -a` | bez końca / liczba / **rozmiar pakietu** / nazwa |
| **`tracert`** | **trasa pakietów, liczba routerów** |
| `pathping` | trasa + straty |
| **`netstat`** `-a -n -o -r -e` | **aktywne połączenia**; -r = tablica tras; -e = statystyka interfejsu |
| `route print` | tablica routingu |
| `arp -a` | tablica ARP (IP ↔ MAC) |
| `nslookup` | zapytanie do DNS |
| **`netsh`** | konfiguracja interfejsów sieciowych (DHCP → statyczny IP), Wi-Fi, zapora |

Wyjaśnienie przełączników:

- `ipconfig` bez przełączników — krótko (IP, maska, brama). `/all` — wszystko: MAC (Adres fizyczny), DHCP, DNS, czas dzierżawy.
- `/release` — oddaj adres serwerowi DHCP, `/renew` — poproś o nowy. Tak sprawdza się, czy DHCP działa.
- `/flushdns` — usuń pamięć podręczną DNS (po zmianie rekordu na serwerze). `/displaydns` — pokaż, co jest w pamięci.
- `/registerdns` — zarejestruj na nowo swoją nazwę na serwerze DNS (i odnów dzierżawę DHCP).
- `ping`: `-t` — do Ctrl+C, `-n 5` — 5 pakietów (number), `-l 1000` — rozmiar 1000 bajtów (length), `-a` — pokaż nazwę po IP (address → name). W Windows domyślnie 4 pakiety.
- `tracert` — trace route: lista routerów do celu. `pathping` — to samo plus % strat na każdym.
- `netstat`: `-a` — wszystkie połączenia i porty nasłuchujące, `-n` — cyframi, `-o` — PID procesu (owner), `-r` — tablica tras, `-e` — statystyka Ethernet.
- `route print` — tablica tras (to samo co `netstat -r`). `arp -a` — jakie MAC odpowiadają jakim IP w sieci lokalnej.
- `netsh` — network shell, konfiguruje prawie wszystko sieciowe. Przykład: statyczny adres (`^` w cmd — kontynuacja wiersza):

```
netsh interface ipv4 set address ^
 name="Ethernet" static ^
 192.168.1.10 255.255.255.0 ^
 192.168.1.1
```

Tutaj `static`, potem IP, maska i brama.

#### Przykład krok po kroku: czytamy `ipconfig /all`

Skrócony wynik (kropki-wypełniacze usunięte):

```
Adres fizyczny: 00-1A-2B-3C-4D-5E
DHCP włączone : Tak
Adres IPv4    : 192.168.1.15
Maska podsieci: 255.255.255.0
Brama domyślna: 192.168.1.1
Serwer DHCP   : 192.168.1.1
Serwery DNS   : 8.8.8.8
```

1. Adres fizyczny — MAC karty.
2. DHCP włączone: Tak → adres otrzymany automatycznie; kto wydał — wiersz Serwer DHCP.
3. IP i maska → sieć 192.168.1.0/24.
4. Brama domyślna — dokąd idą pakiety do innych sieci (do internetu).
5. Serwery DNS — u kogo pytać o nazwy.
6. Gdyby Adres IPv4 był `169.254.x.x` — DHCP nie odpowiedział (APIPA), sprawdzamy `ipconfig /renew` i kabel.

#### Pułapki na egzaminie

- „Wyświetlić pamięć podręczną DNS” → `/displaydns`, „wyczyścić” → `/flushdns`.
- Serwery DNS widać tylko w `ipconfig /all`, nie w zwykłym `ipconfig`.
- `ping -l` — rozmiar pakietu, a nie „liczba”. Liczba — `-n`.
- „Liczba routerów na trasie” → `tracert`, a nie `ping`.
- `netstat -r` — tablica tras; `-e` — statystyka interfejsu.

#### Sprawdź się

1. Jak dostać nowy adres od DHCP?
2. Wysłać 5 pakietów po 1000 bajtów na 10.0.0.1?
3. Jak zobaczyć, który proces trzyma połączenie?

<details><summary>Odpowiedź</summary>

1. `ipconfig /release`, potem `ipconfig /renew`.
2. `ping -n 5 -l 1000 10.0.0.1`.
3. `netstat -a -n -o` (kolumna PID), potem znajdź PID w `tasklist`.

</details>

## Rozruch i odzyskiwanie

#### Prostymi słowami

Jeśli Windows się nie uruchamia albo „pada”, jest drabinka narzędzi od miękkich do twardych. Najpierw tryb awaryjny (uruchomienie z minimum sterowników), potem środowisko odzyskiwania WinRE (osobny mini-system do naprawy), na końcu — przywrócenie z obrazu. Główna zasada: zaczynać od najmniej ingerującego sposobu.

#### Fakty i dlaczego tak

- **Tryb awaryjny** (Safe Mode) — minimalny zestaw sterowników; najmniej inwazyjna diagnostyka. Win 7: F8; Win 10: Shift + Uruchom ponownie / WinRE.
- Dodatkowe warianty: **rejestrowanie rozruchu** (plik `ntbtlog.txt` z listą załadowanych sterowników), **Ostatnia znana dobra konfiguracja**, **tryb debugowania** (usuwanie błędów), wyłącz automatyczne ponowne uruchamianie.
- **WinRE** → wiersz poleceń: **`bootrec /fixmbr`** (MBR), `/fixboot`, `/rebuildbcd`, `/scanos`; `bcdedit`; **System Image Recovery** — przywrócenie z **obrazu systemu**.
- **Shift + F10** podczas instalacji → wiersz poleceń.
- Instalacja nienadzorowana: plik odpowiedzi **`unattend.xml`/`autounattend.xml`** (w starych testach — `unattend.txt`).
- Dual boot: przeinstalowanie Windows zamazuje program rozruchowy → **ponownie zainstalować GRUB**.
- **Błędy STOP (BSOD)**: `PAGE_FAULT_IN_NONPAGED_AREA` — odwołanie do nieprawidłowych danych w pamięci; `0xF3 DISORDERLY_SHUTDOWN` — **za mało pamięci wirtualnej**; `INACCESSIBLE_BOOT_DEVICE` — zmiana AHCI↔IDE; stare/uszkodzone sterowniki — częsta przyczyna.

Dlaczego tak:

- W trybie awaryjnym ładują się tylko podstawowe sterowniki. Jeśli w nim wszystko działa — winny jest jakiś dodatkowy sterownik albo program.
- Rejestrowanie rozruchu pisze `ntbtlog.txt` do folderu Windows: widać, na którym sterowniku ładowanie się zatrzymało.
- Ostatnia znana dobra konfiguracja (Win 7) — przywrócić ustawienia rejestru z ostatniego udanego rozruchu.
- Wyłącz automatyczne ponowne uruchamianie — żeby przy BSOD ekran nie znikał od razu i można było przeczytać kod błędu.
- `bootrec`: `/fixmbr` — zapisz na nowo główny rekord rozruchowy (MBR), `/fixboot` — sektor rozruchowy partycji, `/rebuildbcd` — przebuduj listę systemów (BCD), `/scanos` — znajdź zainstalowane Windowsy. `bcdedit` — edytuj BCD ręcznie.
- `INACCESSIBLE_BOOT_DEVICE` po zmianie trybu SATA w BIOS: Windows instalowano ze sterownikiem IDE, a dysk jest teraz w AHCI (albo odwrotnie) — sterownik „nie poznaje” dysku.
- Plik odpowiedzi (unattend) zawiera odpowiedzi na pytania instalatora — instalacja idzie bez człowieka.

Jak wejść w tryb awaryjny w Windows 11: Ustawienia → System → Odzyskiwanie → Uruchamianie zaawansowane → „Uruchom ponownie teraz” → Rozwiązywanie problemów → Opcje zaawansowane → Ustawienia uruchamiania → Uruchom ponownie → F4.

#### Przykład krok po kroku: „Windows nie ładuje się po instalacji nowego sterownika”

1. Najbardziej miękkie: tryb awaryjny (F4 w Ustawieniach uruchamiania).
2. Załadowało się → `devmgmt.msc` → przywróć albo usuń sterownik.
3. Nie załadowało się nawet tak → WinRE → Przywracanie systemu (punkt przywracania).
4. Błąd programu rozruchowego („brak systemu operacyjnego”) → WinRE → Wiersz polecenia → `bootrec /fixmbr`, `bootrec /rebuildbcd`.
5. Nic nie pomogło → System Image Recovery z obrazu.

#### Pułapki na egzaminie

- Uszkodzony MBR → **`bootrec /fixmbr`**, a nie `chkdsk` i nie `sfc`.
- Shift+F10 — wiersz poleceń **w instalatorze**, a nie tryb awaryjny.
- `0xF3 DISORDERLY_SHUTDOWN` — brak pamięci **wirtualnej**, nie przegrzanie.
- Po przeinstalowaniu Windows obok Linuksa zniknął wybór systemu → przeinstaluj **GRUB**, a nie `bootrec`.

#### Sprawdź się

1. W jakim pliku jest lista sterowników załadowanych przy starcie?
2. Jaki BSOD pojawia się po zmianie AHCI ↔ IDE?
3. Jak otworzyć wiersz poleceń podczas instalacji Windows?

<details><summary>Odpowiedź</summary>

1. `ntbtlog.txt` (włącza się „rejestrowanie rozruchu”).
2. `INACCESSIBLE_BOOT_DEVICE`.
3. Shift + F10.

</details>

## Pamięć i oszczędzanie energii

#### Prostymi słowami

Gdy fizycznej RAM brakuje, Windows czasowo wynosi część danych na dysk do pliku `pagefile.sys` — to pamięć wirtualna. A przy hibernacji Windows „fotografuje” całą RAM do `hiberfil.sys` i wyłącza zasilanie; przy włączeniu ładuje zdjęcie z powrotem.

#### Fakty i dlaczego tak

- **`pagefile.sys`** — **plik wymiany** (pamięć wirtualna). Komunikaty o braku pamięci wirtualnej → zwiększyć RAM / plik stronicowania.
- **`hiberfil.sys`** — kopia RAM przy **hibernacji**. **Stan wstrzymania (sleep)** — szybki powrót do pracy.
- Rozmiar pliku wymiany — **nie** personalizacja. Personalizacja: kompozycja (**kompozycje** — tło, kolory, dźwięki, wygaszacz), tło, **obszar powiadomień** (ikony na pasku zadań).

Dlaczego tak:

- Sleep (stan wstrzymania, uśpienie) trzyma dane w RAM pod małym zasilaniem — dlatego powrót w sekundy, ale przy odłączeniu prądu dane znikną. Hibernacja pisze wszystko na dysk — zasilanie niepotrzebne, ale budzi się dłużej.
- Plik wymiany = plik stronicowania — dwie nazwy tego samego.
- Rozmiar pliku wymiany zmienia się w: Ustawienia zaawansowane systemu → Wydajność → Ustawienia → Zaawansowane → Pamięć wirtualna. To ustawienie wydajności, a nie wyglądu.

#### Przykład krok po kroku: „brak pamięci wirtualnej”

1. Przyczyna: RAM + plik wymiany się skończyły.
2. Szybko: zwiększ plik stronicowania (Pamięć wirtualna → Zmień).
3. Niezawodnie: dołóż moduł RAM.

#### Pułapki na egzaminie

- `hiberfil.sys` — hibernacja, `pagefile.sys` — pamięć wirtualna. Nie odwrotnie.
- Rozmiar pliku wymiany nie należy do „Personalizacja”.

#### Sprawdź się

1. W jakim pliku trzymana jest kopia RAM przy hibernacji?
2. Co z tego jest personalizacją: tapeta, rozmiar pliku stronicowania, ikony w obszarze powiadomień?

<details><summary>Odpowiedź</summary>

1. `hiberfil.sys`.
2. Tapeta i obszar powiadomień; plik stronicowania — nie.

</details>

## Kopie i przywracanie

#### Prostymi słowami

Są dwa różne rodzaje „ratowania”: systemu i plików osobistych. Punkt przywracania cofa Windows w przeszłość (programy, sterowniki, rejestr), ale twoich dokumentów nie rusza. Historia plików i kopia zapasowa zapisują same dokumenty. Trzeba rozumieć, co dokładnie chcesz odzyskać.

#### Fakty i dlaczego tak

- **Punkt przywracania** (System Restore, `rstrui`) — cofa pliki systemowe, rejestr, programy; **plików osobistych nie dotyka**.
- **Historia plików** (Win 10) + **Kopia zapasowa** — przywracanie plików/folderów osobistych.
- **Kopia zapasowa i przywracanie (Windows 7)** — obraz systemu; `wbadmin`.
- Usunięte pliki → program do odzyskiwania (Recuva); po usunięciu konta bez usuwania folderu — dane dostępne tylko przez odzyskiwanie (wg wariantu CKE).
- FileCleaner — **nie** przywraca z kopii.

Dlaczego tak:

- Punkt przywracania tworzy się przed instalacją programów i aktualizacji, żeby cofnąć nieudaną zmianę. Dokumenty celowo nie są ruszane, żeby nie stracić świeżej pracy.
- Historia plików okresowo kopiuje foldery użytkownika na inny dysk i pozwala przywrócić starą wersję pliku.
- „Kopia zapasowa i przywracanie (Windows 7)” zachowała się i w Win 10/11 pod tą nazwą — robi obraz systemu. `wbadmin` — to samo z wiersza poleceń.
- Usunięty plik fizycznie zostaje na dysku, póki miejsce nie zostanie nadpisane, dlatego programy do odzyskiwania (Recuva) mogą go znaleźć.

#### Przykład krok po kroku: co wybrać

1. „Po instalacji programu Windows działa z błędami” → Punkt przywracania (`rstrui`).
2. „Przypadkowo nadpisany raport, potrzebna wczorajsza wersja” → Historia plików.
3. „Dysk umarł, potrzebny cały system” → obraz (Kopia zapasowa i przywracanie / `wbadmin`).
4. „Plik usunięty, kopii nie ma” → program do odzyskiwania.

#### Pułapki na egzaminie

- Punkt przywracania **nie przywróci** usuniętych dokumentów.
- FileCleaner — czyszczenie, a nie przywracanie.

#### Sprawdź się

1. Czy punkt przywracania ruszy pliki w „Dokumenty”?
2. Jakim poleceniem uruchomić Przywracanie systemu?

<details><summary>Odpowiedź</summary>

1. Nie, pliki osobiste się nie zmieniają.
2. `rstrui`.

</details>

## Aktualizacje i ochrona

#### Prostymi słowami

Windows sam pobiera poprawki bezpieczeństwa (Windows Update) i chroni komputer kilkoma „warstwami”: antywirus Defender, filtr SmartScreen dla pobranych programów, zapora (zapora) dla sieci, szyfrowanie dysku BitLocker i szyfrowanie pojedynczych plików EFS.

#### Fakty i dlaczego tak

- **Windows Update**: **godziny aktywnego użytkowania** (nie restartować w czasie pracy), **połączenie taryfowe** (limitowane), **aktualizacje opcjonalne** (sterowniki, nowe oprogramowanie Microsoft). Wyłączenie autoaktualizacji — system sam nie pobiera aktualizacji.
- **Windows Defender** (antywirus w Win 10), **Windows SmartScreen** (ostrzeżenie o nierozpoznanych aplikacjach z internetu), Zapora systemu Windows, **BitLocker** (szyfrowanie dysków; Pro/Enterprise/Ultimate), **EFS** (atrybut „zaszyfrowany” — poufność między użytkownikami jednego komputera).
- Microsoft Security Essentials — nie wolno w instytucjach państwowych/edukacyjnych (licencja).

Dlaczego tak:

- Godziny aktywnego użytkowania — godziny, kiedy zwykle pracujesz; w tym czasie Windows sam się nie zrestartuje.
- Połączenie taryfowe (limitowane, np. internet mobilny) — Windows oszczędza transfer i nie pobiera dużych aktualizacji.
- BitLocker szyfruje **cały dysk** — chroni przed kradzieżą laptopa. EFS szyfruje **pojedyncze pliki** — inny użytkownik tego samego komputera ich nie otworzy.
- Microsoft Security Essentials według licencji jest darmowy tylko dla domu i małych firm.

#### Przykład krok po kroku: chroń pliki przed drugim użytkownikiem komputera

1. Plik → Właściwości → Ogólne → Zaawansowane.
2. Ptaszek „Szyfruj zawartość, aby zabezpieczyć dane”.
3. OK → Zastosuj. To EFS (to samo robi `cipher /e`).

#### Pułapki na egzaminie

- SmartScreen — nie antywirus, tylko ostrzeżenie o nieznanych programach z sieci.
- BitLockera nie ma w Home.
- Połączenie taryfowe — nie „szybkie połączenie”, tylko limitowane.

#### Sprawdź się

1. Czym różni się EFS od BitLockera?
2. Co ustawiają „godziny aktywnego użytkowania”?

<details><summary>Odpowiedź</summary>

1. EFS szyfruje pojedyncze pliki dla użytkownika, BitLocker — cały dysk.
2. Czas, kiedy Windows nie będzie się restartował dla aktualizacji.

</details>

## Zarządzanie dyskami

#### Prostymi słowami

Dysk dzieli się na partycje, jak szafa na półki. Zwykły („podstawowy”) dysk przechowuje proste partycje. „Dynamiczny” dysk umie łączyć kilka dysków w jeden wolumin: skleić, przyspieszyć (RAID 0) albo zdublować (RAID 1).

#### Fakty i dlaczego tak

- Dyski **podstawowe**: partycje podstawowe / rozszerzona / dyski logiczne (MBR — 4 podstawowe; GPT — 128).
- Dyski **dynamiczne**: wolumin prosty, **łączony** (spanned), **rozłożony** (striped = RAID 0), **dublowany** (mirrored = RAID 1), RAID-5 (tylko Server, ≥ 3 dyski).
- Defragmentacja HDD przyspiesza; dla SSD — TRIM/optymalizacja.

Dlaczego tak:

- W MBR jest miejsce tylko na 4 wpisy o partycjach. Jak trzeba więcej — jeden wpis robi się partycją rozszerzoną, a wewnątrz niej tworzy się dowolnie wiele dysków logicznych. GPT domyślnie pozwala na 128 partycji.
- Łączony — dyski „sklejone” jeden za drugim: miejsce się sumuje, szybkości i ochrony nie ma.
- Rozłożony (RAID 0) — dane są „krojone” na przemian na oba dyski: szybko, ale padnie jeden dysk — przepada wszystko.
- Dublowany (RAID 1) — identyczna kopia na dwóch dyskach: jeden padnie — dane całe.
- Defragmentacja zbiera kawałki plików razem — pomaga HDD z mechaniczną głowicą. SSD jej nie potrzebuje (nie ma głowicy), dla niego TRIM.

#### Przykład krok po kroku: 2 dyski po 500 GB

1. Potrzebna maksymalna szybkość, dane nieważne → rozłożony (RAID 0) → 1000 GB.
2. Potrzebna ochrona przed awarią dysku → dublowany (RAID 1) → 500 GB.
3. Po prostu „jeden wielki dysk” → łączony → 1000 GB, bez przyspieszenia.

#### Pułapki na egzaminie

- Striped = **RAID 0** (bez ochrony), mirrored = **RAID 1**.
- RAID-5 programowo — tylko na Windows Server i minimum 3 dyski.
- Na MBR nie więcej niż 4 partycje podstawowe.

#### Sprawdź się

1. Który wolumin ochroni dane przy awarii jednego z dwóch dysków?
2. Ile partycji podstawowych pozwala MBR?

<details><summary>Odpowiedź</summary>

1. Dublowany (RAID 1).
2. 4 (albo 3 podstawowe + 1 rozszerzona).

</details>

## Skróty klawiszowe Eksploratora

#### Prostymi słowami

Skróty klawiszowe oszczędzają czas i pojawiają się w testach. Zapamiętuj po sensie: F2 — „zmień nazwę” (najczęstsza czynność z plikiem po otwarciu), F5 — „odśwież”.

#### Fakty i dlaczego tak

- **F5** — odśwież okno, **F2** — zmień nazwę, Win+E — Eksplorator, Win+R — Uruchom, Win+L — zablokuj, Alt+Tab — przełączanie.

Wyjaśnienia: E — Explorer (Eksplorator plików), R — Run (Uruchom), L — Lock (zablokuj). Ctrl+Shift+Esc od razu otwiera Menedżera zadań.

#### Przykład krok po kroku

Trzeba zmienić nazwę pliku i od razu sprawdzić w odświeżonej liście:

1. Zaznacz plik → F2 → nowa nazwa → Enter.
2. F5 — okno się odświeży.

#### Pułapki na egzaminie

- F5 to nie „kopiuj” (tak jest w Total Commander), tylko odśwież okno w Eksploratorze.
- Win+L blokuje, a nie wylogowuje z systemu.

#### Sprawdź się

1. Który klawisz zmienia nazwę pliku?
2. Jak szybko zablokować komputer?

<details><summary>Odpowiedź</summary>

1. F2.
2. Win + L.

</details>

## Częste pułapki na egzaminie

#### Prostymi słowami

Podsumowanie pytań, na których najczęściej się mylą. Po każdym punkcie — krótka przyczyna. Niejasne — wróć do rozdziału wyżej.

#### Lista z wyjaśnieniami

- Nowa partycja → **diskmgmt.msc** (dsa.msc — to AD Users and Computers!). Partycje to dyski, „d” na początku nie znaczy „disk”.
- **`perfmon` = Monitor wydajności**, a nie kopia zapasowa; stabilność — **Monitor niezawodności**.
- **HKCR** — powiązania typów plików z programami; **HKCU** — bieżący użytkownik.
- Kopia rejestru — **Eksportuj**, przywrócenie — **Importuj**.
- `/MAXPWAGE` — maks. termin hasła; `net accounts /minpwlen:11` — min. długość 11; złożoność — **min. 6 znaków**.
- `xcopy /E` — z podkatalogami; `move` — i przeniesienie, i zmiana nazwy.
- Usunąć folder: **Pełna kontrola albo Modyfikacja**; zmienić nazwę: **Modyfikacja**; ukryty zasób — **`$`**.
- Punkt przywracania **nie rusza plików osobistych**; MBR → **`bootrec /fixmbr`**; Shift+F10 → cmd w instalatorze.
- Próby logowania — dziennik **Zabezpieczenia**; konflikty IRQ/DMA — **Menedżer urządzeń**.
- `ipconfig /displaydns` — pokaż pamięć podręczną DNS; `/flushdns` — wyczyść; `/registerdns` — rejestracja w DNS.

#### Sprawdź się

1. Którą konsolą utworzyć nową partycję?
2. Jakie uprawnienie NTFS jest potrzebne do usunięcia folderu?
3. Jak pokazać pamięć podręczną DNS?

<details><summary>Odpowiedź</summary>

1. `diskmgmt.msc`.
2. Modyfikacja (albo Pełna kontrola).
3. `ipconfig /displaydns`.

</details>
