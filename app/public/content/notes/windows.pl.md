# Windows: administrowanie systemem klienckim (System Windows)

Instrukcje krok po kroku dla symulatora: [użytkownicy i grupy](#/doc/windows-users), [sieć i ping](#/doc/windows-net), [pliki wsadowe .bat](#/doc/windows-bat), [udostępnione foldery i NTFS](#/doc/winserver-shares).

## Edycje i licencje

#### Prostymi słowami

Im „starsza” edycja, tym więcej funkcji dla firm; tylko Pro i wyżej wchodzi w domenę. Licencja to umowa: co wolno z programem.

#### Fakty i dlaczego tak

- Windows 10/11: **Home**, **Pro** (BitLocker, przyłączenie do domeny, gpedit.msc, host RDP, Hyper-V), Enterprise, Education.
- Windows 7: Starter, Home Basic/Premium, Professional, Enterprise, **Ultimate** (BitLocker — Enterprise/Ultimate). **Aero** — „szklany” interfejs Vista/7.
- Wymagania Win 7/10: CPU 1 GHz, RAM **1 GB (32-bit) / 2 GB (64-bit)**, dysk 16/20 GB. 32-bit widzi ≤ 4 GB RAM (2³² bajtów).
- **DirectX 12** → Windows 10+. **HCL** (Hardware Compatibility List) — lista zgodnego sprzętu.

| Licencja | Istota |
|---|---|
| **OEM** | przypisana do PC (**płyty głównej**); nie można wymienić sprawnej płyty na lepszą z przeniesieniem licencji |
| BOX / Retail | można przenosić na inny PC |
| MOLP / Volume | korporacyjne |
| **CAL** | Client Access License — dostęp klientów do usług **Windows Server** |
| Freeware | za darmo |
| **Shareware** | za darmo **na czas testów** przed zakupem (WinRAR) |
| **Trialware** | pełny funkcjonał, ale **ograniczona liczba uruchomień/czas** |
| Demo / **Liteware** | okrojony funkcjonał |
| Adware | za darmo z reklamą |
| **Donationware** | można zmieniać/rozpowszechniać, **dobrowolna darowizna** |
| **Postcardware** | opłata — **pocztówka do autora** |
| GNU GPL / **MPL** | otwarte (Firefox — **Mozilla Public License**) |

- CAL — nie licencja na Windows klienta, a prawo korzystania z serwera. Autorskie prawa majątkowe: **70 lat** po śmierci (ostatniego żyjącego współautora). Publikacja obrazu Windows 7 Home — naruszenie.

#### Przykład krok po kroku: jaką licencję wybrać

„Zainstalować program za darmo, przetestować 30 dni i kupić”:

1. Pełny funkcjonał → nie Liteware/Demo.
2. Ograniczenie — czas testów → Shareware (Trialware — jeśli „ograniczona liczba uruchomień/dni przy pełnym funkcjonale”).

#### Pułapki na egzaminie

- OEM **nie wolno** przenosić na nową płytę, nawet sprawną.
- CAL — dostęp do **serwera**, nie licencja klienta.
- Postcardware — pocztówka; „za darmo z reklamą” — Adware.
- BitLocker w Windows 7 — tylko Enterprise/Ultimate.

#### Sprawdź się

1. Czy można przenieść OEM na inny komputer?
2. Ile RAM widzi 32-bitowy Windows?
3. „Autor prosi o przysłanie pocztówki” — jaka licencja?

<details><summary>Odpowiedź</summary>

1. Nie, jest przypisana do płyty głównej.
2. Nie więcej niż 4 GB.
3. Postcardware.

</details>

## Systemy plików

#### Prostymi słowami

FS — zasady przechowywania na partycji: maks. rozmiar pliku, uprawnienia, szyfrowanie. FAT32 prosta (bez praw, ≤4 GB); NTFS — główna: uprawnienia, EFS, przydziały.

#### Fakty i dlaczego tak

| FS | Maks. plik | Cechy |
|---|---|---|
| FAT32 | **4 GB** | bez praw i szyfrowania; Windows formatuje do 32 GB; silnie fragmentuje się |
| exFAT | ogromny | pendrive'y, karty SDXC; brak praw |
| **NTFS** | 16 TB+ | **uprawnienia dostępu (ACL)**, **EFS**, kompresja, **przydziały dyskowe**, dziennik, twarde dowiązania |
| ReFS | | serwery, odporność |
| ext2/3/4 | | Linux — **Windows domyślnie nie obsługuje** |

- Konwersja FAT32 → NTFS bez utraty: **`convert C: /fs:ntfs`** (odwrotnie nie można — tylko formatowanie).
- Ograniczenie dostępu do folderów/plików/dysków — tylko na **NTFS**. FAT32: limit 4 GB — rozmiar pliku w polu 32-bitowym. NTFS prowadzi dziennik — szybciej odbudowuje się po awarii.

#### Przykład krok po kroku: wybór FS

Pendrive 64 GB do filmu 8 GB między PC z Windows, prawa niepotrzebne:

1. Plik > 4 GB → nie FAT32.
2. Prawa niepotrzebne, pendrive → exFAT (NTFS też działa).
3. Ograniczyć dostęp → tylko NTFS.

#### Pułapki na egzaminie

- „Szyfrowanie EFS / uprawnienia / przydziały” — tylko NTFS.
- `convert` działa tylko w stronę NTFS.
- Windows sam nie czyta ext4.

#### Sprawdź się

1. Dlaczego na FAT32 nie kopiuje się plik 6 GB?
2. Przenieść `D:` z FAT32 na NTFS bez utraty danych?

<details><summary>Odpowiedź</summary>

1. Maksimum pliku w FAT32 — 4 GB.
2. `convert D: /fs:ntfs`.

</details>

## Uprawnienia NTFS i dostęp sieciowy

#### Prostymi słowami

Dwie „bramy”: NTFS („Zabezpieczenia”) działa zawsze; udział („Udostępnianie”) — tylko po sieci. Po sieci działa **bardziej rygorystyczne** z dwóch. Praktyka: [udostępnione foldery i NTFS](#/doc/winserver-shares).

#### Fakty i dlaczego tak

| Prawo NTFS | Co daje |
|---|---|
| **Pełna kontrola** | wszystko + zmiana praw i właściciela |
| **Modyfikacja** | odczyt, zapis, **usuwanie**, **zmiana nazwy** |
| Odczyt i wykonanie | odczyt + uruchamianie |
| Wyświetlanie zawartości folderu | tylko dla folderów |
| Odczyt | czytanie |
| Zapis | tworzenie/zapis (bez usuwania) |

- Hierarchia: Odczyt ⊂ Odczyt i wykonanie ⊂ Modyfikacja ⊂ Pełna kontrola. **Usunąć folder** → Pełna kontrola **lub** Modyfikacja; **zmienić nazwę** → Modyfikacja.
- **Dziedziczenie** — prawa przechodzą z rodzica na potomne (szare pola = odziedziczone). **Odmów (Deny) ważniejsze niż Zezwól**.
- Prawa udziału: Odczyt, Zmiana, Pełna kontrola; po sieci — **bardziej rygorystyczne** z share i NTFS.
- Polecenia: **`icacls`** (podgląd/zmiana ACL), `takeown`, `cacls` (stare).
- **Atrybuty** (nie prawa, „oznaczenia”): `attrib +h -s +r +a plik` (h — ukryty, s — systemowy, r — tylko do odczytu, a — archiwalny). `ATTRIB -S +H TEST.TXT` → zdejmij „systemowy”, ustaw „ukryty”.
- **Ukryty udział**: nazwa na **`$`** (dane$); administracyjne C$, ADMIN$, IPC$.
- **UNC**: `\\nazwa_komputera\nazwa_zasobu`; profil: `\\SERWER_2\egzamin$\%USERNAME%`.
- `net share test=C:\Dane` — udostępnienie; `net use Z: \\srv\dane` — **mapowanie** dysku; `net view` — komputery/zasoby sieci.

#### Przykład krok po kroku: jakie uprawnienia w efekcie

`D:\Dane` w sieci: udział Wszyscy — Odczyt; NTFS grupa Kadry — Modyfikacja; Anna w Kadry.

1. `\\PC1\Dane` po sieci → obie bramy.
2. Share Odczyt, NTFS Modyfikacja → **Odczyt** (usunąć nie może).
3. Lokalnie na `PC1` → tylko NTFS → **Modyfikacja**.
4. Żeby po sieci była Modyfikacja — podnieść share do **Zmiana**.

#### Pułapki na egzaminie

- „Usunąć folder” → **Pełna kontrola lub Modyfikacja**; „Zmienić nazwę” → **Modyfikacja**.
- Share Pełna kontrola + NTFS Odczyt → po sieci tylko Odczyt.
- Ukryty udział — `$` **na końcu** nazwy.
- `attrib +h` — atrybut, nie prawo dostępu.

#### Sprawdź się

1. Minimalne prawo NTFS do zmiany nazwy pliku?
2. Share Zmiana + NTFS Odczyt — co po sieci?
3. Co zrobi `ATTRIB -S +H TEST.TXT`?

<details><summary>Odpowiedź</summary>

1. Modyfikacja.
2. Odczyt (bardziej rygorystyczne).
3. Zdejmie „systemowy”, ustawi „ukryty”.

</details>

## Konta użytkowników i UAC

#### Prostymi słowami

Prawa nadaje się grupom. UAC — „ochroniarz”: nawet administrator pracuje ze zwykłymi prawami, a przy niebezpiecznych działaniach Windows prosi o potwierdzenie. Praktyka: [użytkownicy](#/doc/windows-users).

#### Fakty i dlaczego tak

- Wbudowane: **Administrator** (domyślnie wyłączony; **dostępny w trybie awaryjnym**), **Gość**, DefaultAccount. Konta „Admin” nie ma.
- Grupy: Administratorzy, Użytkownicy, Goście, Użytkownicy zaawansowani, Operatorzy kopii zapasowych (kopie bez praw do samych plików), Użytkownicy pulpitu zdalnego (RDP).
- **UAC** — żądanie potwierdzenia przy działaniach wymagających praw administratora.
- Narzędzia: `lusrmgr.msc` (brak w Home), **`control userpasswords2`** / `netplwiz` (konta, autologowanie).

#### Przykład krok po kroku: dać Jan uprawnienia administratora przez GUI

1. `Win+R` → `lusrmgr.msc` → Grupy → „Administratorzy” → „Dodaj…” → `jan` → „Sprawdź nazwy” → OK.
2. Jan wyloguje się i zaloguje ponownie — prawa działają przy nowym logowaniu.

#### Pułapki na egzaminie

- Wbudowanego konta „Admin” **nie ma** — jest „Administrator”.
- UAC — nie antywirus i nie zapora.
- Wyłączony Administrator dostępny w trybie awaryjnym.

#### Sprawdź się

1. Gdzie zalogować się na wyłączone wbudowane konto Administrator?
2. Jakim poleceniem otworzyć ustawienie autologowania?

<details><summary>Odpowiedź</summary>

1. W trybie awaryjnym (Safe Mode).
2. `control userpasswords2` (albo `netplwiz`).

</details>

### net user / net accounts

#### Prostymi słowami

`net user` — działania na **jednym** użytkowniku; `net accounts` — **wspólne reguły dla wszystkich**. Klucze przez `/`. Uruchamiać „Uruchom jako administrator”.

#### Fakty i dlaczego tak

| Polecenie | Działanie |
|---|---|
| `net user egzamin qwerty /add` | utwórz z hasłem |
| `net user GRACZ * /add` | **poprosi o wpisanie hasła** (niewidoczne) |
| `net user test /delete` | usuń |
| `net user test /active:no` | wyłącz (nie usuń) |
| `net user Test /expires:12/31/2025` | **data wygaśnięcia** konta |
| `net user test /logonpasswordchg:yes` | **zmiana hasła przy następnym logowaniu** |
| `net user Gość` | informacje o koncie |
| `net localgroup Administratorzy jan /add` | dodaj do grupy (grupa, potem kto) |
| `net accounts /minpwlen:11` | **min. długość hasła** = 11 |
| `net accounts /maxpwage:30` | **maks. termin** hasła (dni) |
| `net accounts /minpwage:1` | **min. termin** — zmiana możliwa po 1 dniu |
| `net accounts /uniquepw:5` | historia haseł |
| `net accounts /lockoutthreshold:3` | blokada po N próbach |
| `net accounts` | bieżące reguły |

- **Złożoność hasła**: **min. 6 znaków**, 3 z 4 kategorii (A-Z, a-z, 0-9, znaki specjalne), bez nazwy użytkownika. Włącza się tylko w `secpol.msc`: Zasady konta → Zasady haseł → „Hasło musi spełniać wymagania co do złożoności”.
- `secpol.msc` (Zasady zabezpieczeń lokalnych): zasady haseł, blokady, **przypisywanie praw użytkownika** (np. **zmiana czasu systemowego**), audyt.

#### Przykład krok po kroku: arkusz CKE

„Utwórz konto `gracz`, hasło podane przy tworzeniu, konto wygasa 31.12.2025, przy pierwszym logowaniu zmiana hasła, minimalna długość haseł 11”:

```
net user gracz * /add
net user gracz /expires:12/31/2025
net user gracz /logonpasswordchg:yes
net accounts /minpwlen:11
```

Sprawdzenie: `net user gracz`, `net accounts`.

#### Pułapki na egzaminie

- `/maxpwage` — **maksymalny** termin, `/minpwage` — **minimalny**; myli się je.
- Długość hasła — `net accounts`, nie `net user`.
- Złożoność — **min. 6 znaków**, nie 8.
- `/active:no` wyłącza, nie usuwa (`/delete`).

#### Sprawdź się

1. Zmiana hasła co 30 dni?
2. Co robi `*` w `net user GRACZ * /add`?
3. Zakazać powtarzania 5 ostatnich haseł?

<details><summary>Odpowiedź</summary>

1. `net accounts /maxpwage:30`.
2. Prosi wpisać hasło z klawiatury.
3. `net accounts /uniquepw:5`.

</details>

## Rejestr

#### Prostymi słowami

Rejestr — baza ustawień Windows w formie drzewa; górne gałęzie to klucze główne (gałęzie).

#### Fakty i dlaczego tak

| Gałąź | Zawartość |
|---|---|
| **HKCR** (HKEY_CLASSES_ROOT) | **skojarzenia typów plików z aplikacjami**, COM |
| **HKCU** (HKEY_CURRENT_USER) | ustawienia **bieżącego użytkownika** (część HKU, na dysku — `NTUSER.DAT`) |
| **HKLM** (HKEY_LOCAL_MACHINE) | sprzęt, oprogramowanie, cała maszyna |
| HKU (HKEY_USERS) | profile wszystkich użytkowników |
| HKCC (HKEY_CURRENT_CONFIG) | bieżący profil sprzętowy |

- `regedit`: **Eksportuj** — kopia gałęzi do `.reg`; **Importuj** (albo podwójny klik po `.reg`) — przywrócenie.
- Pliki gałęzi: `%SystemRoot%\System32\config`.
- Skojarzenia z cmd: **`assoc`** (`.txt=txtfile`), `ftype` (który program otwiera typ).

#### Przykład krok po kroku: kopia zapasowa gałęzi przed edycją

1. `Win+R` → `regedit`, zaznacz klucz (np. `HKEY_CURRENT_USER\Software`).
2. Plik → Eksportuj… → `kopia.reg`.
3. Przy awarii: Plik → Importuj… → `kopia.reg`.

#### Pułapki na egzaminie

- Skojarzenia plików — **HKCR**, nie HKCU.
- Kopia rejestru — **Eksportuj**, nie „Zapisz jako”.
- HKLM — dla wszystkich, HKCU — tylko bieżący.

#### Sprawdź się

1. Gałąź ustawień bieżącego użytkownika?
2. Przywrócić gałąź z `.reg`?

<details><summary>Odpowiedź</summary>

1. HKEY_CURRENT_USER (HKCU).
2. Plik → Importuj (albo podwójny klik po `.reg`).

</details>

## Konsole *.msc i narzędzia

#### Prostymi słowami

`.msc` — panele administratora, otwiera je `mmc`, uruchomienie — `Win+R`. Nazwa = skrót: `devmgmt` = device management, `eventvwr` = event viewer.

#### Fakty i dlaczego tak

| Polecenie | Co otwiera |
|---|---|
| `mmc` | pusta konsola dla przystawek |
| **`devmgmt.msc`** | **Menedżer urządzeń** — urządzenia, sterowniki (aktualizuj/przywróć), konflikty IRQ/DMA; „!” = problem |
| **`diskmgmt.msc`** | **Zarządzanie dyskami** — partycje, litery, formatowanie |
| `compmgmt.msc` | Zarządzanie komputerem (zbiorcze: urządzenia, dyski, zdarzenia, usługi) |
| **`services.msc`** | usługi: uruchom/zatrzymaj, typ uruchomienia |
| **`eventvwr.msc`** | **Podgląd zdarzeń**: Aplikacja (programy), System (Windows/sterowniki), **Zabezpieczenia (logowania, audyt)** |
| **`perfmon.msc`** / `perfmon` | **Monitor wydajności** (liczniki); `perfmon /rel` — niezawodności |
| `gpedit.msc` | **Edytor lokalnych zasad grupy** (menu Start, pasek zadań, „Wszystkie programy”) |
| `secpol.msc` | lokalne zasady zabezpieczeń |
| `lusrmgr.msc` | lokalni użytkownicy i grupy |
| `taskschd.msc` | **Harmonogram zadań** (program przy logowaniu, wyzwalacze) |
| `fsmgmt.msc` | udostępnione foldery |
| `wf.msc` | zapora w trybie zwiększonych zabezpieczeń |
| `certmgr.msc` | certyfikaty |
| `msconfig` | **Konfiguracja systemu**: rozruch (safe boot, log), usługi, autostart (Win 7) |
| `taskmgr` (Ctrl+Shift+Esc) | **Menedżer zadań**: procesy, CPU/RAM, **zakończ zawieszone** („Zakończ zadanie”), autostart (Win 8+) |
| **`resmon`** | Monitor zasobów — CPU, RAM, dysk, sieć wg procesów |
| `msinfo32` | informacje o systemie |
| `systeminfo` | OS, poprawki, RAM, sieć (**nie pokazuje liczby partycji**) |
| **`dxdiag`** | **DirectX** — karta graficzna, dźwięk |
| `verifier` | **weryfikacja sterowników** |
| `rstrui` | **Przywracanie systemu** |
| `cleanmgr`, `dfrgui`/`defrag` | czyszczenie, defragmentacja |
| `powershell` | polecenia cmdlet |
| `wuauclt` / `usoclient` | Windows Update z cmd |

#### Przykład krok po kroku: „drukarka nie działa po aktualizacji sterownika”

1. `devmgmt.msc` → urządzenie z „!” → Właściwości → Sterownik → „Przywróć sterownik”.
2. Przyczyna: `eventvwr.msc` → Dzienniki systemu Windows → System.

#### Pułapki na egzaminie

- Nowa partycja → **diskmgmt.msc**, nie `dsa.msc` (to AD na serwerze).
- `perfmon` — monitoring, nie kopia zapasowa.
- Próby logowania → dziennik **Zabezpieczenia**, nie System.
- Konflikty IRQ/DMA → **Menedżer urządzeń**, nie Menedżer zadań.
- `systeminfo` nie pokazuje liczby partycji.

#### Sprawdź się

1. Konsola do zmiany litery dysku?
2. Gdzie nieudane próby logowania?
3. Czym sprawdzić kartę graficzną do gry?

<details><summary>Odpowiedź</summary>

1. `diskmgmt.msc`.
2. `eventvwr.msc` → dziennik Zabezpieczenia.
3. `dxdiag`.

</details>

### Wiersz poleceń (cmd)

#### Prostymi słowami

Klucze przez `/`, nie `-` jak w Linuksie: `/s` subdirectories, `/f` force/fix, `/r` restart/repair. Skrypty: [pliki wsadowe .bat](#/doc/windows-bat).

#### Fakty i dlaczego tak

| Polecenie | Działanie |
|---|---|
| `md`/`mkdir`, `rd /s` | utwórz / usuń katalog (z zawartością) |
| `copy`, **`xcopy c:\test f:\test /E`** | /E — **z podkatalogami, i pustymi**; /S — bez pustych |
| `robocopy` | niezawodne kopiowanie/lustro (`/MIR`) |
| **`move`** | **przeniesienie i zmiana nazwy**; `ren` — tylko zmiana nazwy |
| `del`, `dir`, `cd`, `tree`, `cls`, `type` | podstawowe |
| `color 0A` | **tymczasowo** kolor tła(0)/tekstu(A) okna cmd |
| `tasklist`, `taskkill /PID 123 /F`, `/IM app.exe` | procesy (pamięć — tasklist; /F — wymuszenie) |
| `shutdown /s /r /t 0` | wyłączenie / restart / po 0 s |
| `chkdsk C: /f /r` | napraw błędy / bad-sektory (struktura logiczna; /r zawiera /f) |
| `sfc /scannow`, `DISM /RestoreHealth` | naprawa plików systemowych / obrazu |
| **`cipher`** | **szyfrowanie EFS** (`/e` szyfruj, `/d` odszyfruj) |
| `compact /c` / **`expand`** | kompresja NTFS / wypakowanie .cab |
| `whoami`, **`getmac`** | bieżący użytkownik / adresy MAC |
| `gpupdate /force`, `gpresult /r` | zastosuj GPO teraz / wynikowe zasady |
| **`diskpart`** | list disk, select disk 1, clean, `convert gpt`/`convert mbr`, create partition primary, format fs=ntfs quick, assign letter=E |

`diskpart` po wierszach (najpierw uruchom `diskpart`):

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

`select disk 1` — drugi dysk (liczone od 0); `clean` — wyczyść tablicę partycji; `assign letter=E` — litera `E:`.

#### Przykład krok po kroku: skopiuj folder na pendrive'a w całości

`C:\test` ze wszystkimi podfolderami, w tym pustymi, na `F:\test` → `xcopy` (`copy` podfolderów nie kopiuje) z `/E`:

```
xcopy c:\test f:\test /E
```

#### Pułapki na egzaminie

- `xcopy /S` pominie **puste** foldery, `/E` — nie.
- „Przenieść i zmienić nazwę” jednym poleceniem → `move`, nie `ren`.
- `color` — **tymczasowo**, tylko w tym oknie.
- `chkdsk` — struktura logiczna i bad-sektory, nie defragmentacja.

#### Sprawdź się

1. Wymusić zakończenie `notepad.exe`?
2. Restart natychmiastowy?
3. Zaszyfrować folder EFS?

<details><summary>Odpowiedź</summary>

1. `taskkill /IM notepad.exe /F`.
2. `shutdown /r /t 0`.
3. `cipher /e folder`.

</details>

### Polecenia sieciowe

#### Prostymi słowami

Diagnoza „brak internetu” od prostszego do trudniejszego: `ipconfig` (mój adres), `ping` (łączność), `tracert` (gdzie przerwa), `nslookup` (DNS). Praktyka: [sieć i ping](#/doc/windows-net).

#### Fakty i dlaczego tak

| Polecenie | Działanie |
|---|---|
| `ipconfig /all` | pełna konfiguracja (MAC, **DNS**, DHCP, dzierżawa) |
| `ipconfig /release` / **`/renew`** | zwolnij / **odnów dzierżawę DHCP** |
| `ipconfig /flushdns` / **`/displaydns`** | wyczyść / pokaż **pamięć podręczną DNS** |
| `ipconfig /registerdns` | odnów dzierżawę i **zarejestruj nazwę w DNS** |
| `ping -t -n 5 -l 1000 -a` | do Ctrl+C / liczba / **rozmiar pakietu** / nazwa po IP (domyślnie 4 pakiety) |
| **`tracert`** | **trasa pakietów, liczba routerów** |
| `pathping` | trasa + % strat |
| **`netstat`** `-a -n -o -r -e` | **aktywne połączenia** (-o — PID); -r — tablica tras; -e — statystyka interfejsu |
| `route print` | tablica tras (= `netstat -r`) |
| `arp -a` | tablica ARP (IP ↔ MAC) |
| `nslookup` | zapytanie do DNS |
| **`netsh`** | konfiguracja interfejsów (DHCP → statyka), Wi-Fi, zapora |

Statyczny adres przez `netsh` (`^` — przeniesienie wiersza w cmd):

```
netsh interface ipv4 set address ^
 name="Ethernet" static ^
 192.168.1.10 255.255.255.0 ^
 192.168.1.1
```

#### Przykład krok po kroku: czytamy `ipconfig /all`

```
Adres fizyczny: 00-1A-2B-3C-4D-5E
DHCP włączone : Tak
Adres IPv4    : 192.168.1.15
Maska podsieci: 255.255.255.0
Brama domyślna: 192.168.1.1
Serwer DHCP   : 192.168.1.1
Serwery DNS   : 8.8.8.8
```

1. Adres fizyczny — MAC. 2. DHCP Tak + Serwer DHCP — kto nadał. 3. IP+maska → sieć /24. 4. Brama — do innych sieci. 5. DNS — nazwy. 6. `169.254.x.x` — DHCP nie odpowiedział (APIPA) → `ipconfig /renew`, kabel.

#### Pułapki na egzaminie

- „Wyświetlić pamięć podręczną DNS” → `/displaydns`; „wyczyścić” → `/flushdns`.
- Serwery DNS — tylko w `ipconfig /all`.
- `ping -l` — rozmiar pakietu; liczba — `-n`.
- „Liczba routerów” → `tracert`, nie `ping`.
- `netstat -r` — trasy; `-e` — statystyka interfejsu.

#### Sprawdź się

1. Uzyskać nowy adres od DHCP?
2. 5 pakietów po 1000 bajtów na 10.0.0.1?
3. Który proces trzyma połączenie?

<details><summary>Odpowiedź</summary>

1. `ipconfig /release`, potem `ipconfig /renew`.
2. `ping -n 5 -l 1000 10.0.0.1`.
3. `netstat -a -n -o` (PID) → znajdź w `tasklist`.

</details>

## Rozruch i odzyskiwanie

#### Prostymi słowami

Drabina od miękkiego do twardego: tryb awaryjny → WinRE → odzyskiwanie z obrazu.

#### Fakty i dlaczego tak

- **Tryb awaryjny** (Safe Mode) — minimum sterowników; najmniej inwazyjna diagnostyka. Win 7: F8; Win 10/11: Shift + Uruchom ponownie / WinRE. Ścieżka w Win 11: Ustawienia → System → Odzyskiwanie → Uruchamianie zaawansowane → Uruchom ponownie teraz → Rozwiązywanie problemów → Opcje zaawansowane → Ustawienia uruchamiania → Uruchom ponownie → F4.
- Warianty: **rejestrowanie rozruchu** (plik `ntbtlog.txt` — załadowane sterowniki), **Ostatnia znana dobra konfiguracja** (Win 7), **tryb debugowania**, wyłącz automatyczne ponowne uruchamianie (odczytać kod BSOD).
- **WinRE** → wiersz polecenia: **`bootrec /fixmbr`** (MBR), `/fixboot` (sektor rozruchowy), `/rebuildbcd` (lista systemów BCD), `/scanos`; `bcdedit`; **System Image Recovery** — z **obrazu systemu**.
- **Shift + F10** podczas instalacji → wiersz polecenia.
- Instalacja nienadzorowana: **`unattend.xml`/`autounattend.xml`** (stare testy — `unattend.txt`).
- Dual boot: przeinstalowanie Windows nadpisuje program rozruchowy → **przeinstaluj GRUB**.
- **STOP (BSOD)**: `PAGE_FAULT_IN_NONPAGED_AREA` — błędne dane w pamięci; `0xF3 DISORDERLY_SHUTDOWN` — **niedostateczna pamięć wirtualna**; `INACCESSIBLE_BOOT_DEVICE` — zmiana AHCI↔IDE; stare/uszkodzone sterowniki — częsta przyczyna.

#### Przykład krok po kroku: „Windows nie ładuje się po instalacji nowego sterownika”

1. Tryb awaryjny (F4).
2. Załadowało się → `devmgmt.msc` → przywróć/usuń sterownik.
3. Nie → WinRE → Przywracanie systemu.
4. „Brak systemu operacyjnego” → WinRE → wiersz polecenia → `bootrec /fixmbr`, `bootrec /rebuildbcd`.
5. Nic nie pomogło → System Image Recovery.

#### Pułapki na egzaminie

- Uszkodzone MBR → **`bootrec /fixmbr`**, nie `chkdsk` i nie `sfc`.
- Shift+F10 — cmd **w instalatorze**, nie tryb awaryjny.
- `0xF3 DISORDERLY_SHUTDOWN` — brak **wirtualnej** pamięci.
- Zniknął wybór systemu obok Linuksa → przeinstaluj **GRUB**, nie `bootrec`.

#### Sprawdź się

1. Plik z listą załadowanych sterowników?
2. BSOD po zmianie AHCI ↔ IDE?
3. Wiersz polecenia podczas instalacji?

<details><summary>Odpowiedź</summary>

1. `ntbtlog.txt` („rejestrowanie rozruchu”).
2. `INACCESSIBLE_BOOT_DEVICE`.
3. Shift + F10.

</details>

## Pamięć i oszczędzanie energii

#### Prostymi słowami

`pagefile.sys` — wyniesienie danych na dysk przy braku RAM; `hiberfil.sys` — zrzut całego RAM przy hibernacji.

#### Fakty i dlaczego tak

- **`pagefile.sys`** — **plik wymiany = plik stronicowania** (pamięć wirtualna). „Brak pamięci wirtualnej” → zwiększ RAM / plik stronicowania.
- **`hiberfil.sys`** — kopia RAM przy **hibernacji** (zasilanie niepotrzebne). **Stan wstrzymania (sleep)** — RAM pod zasilaniem, szybki powrót, przy odłączeniu prądu dane przepadną.
- Rozmiar pliku wymiany — **nie** personalizacja (Ustawienia zaawansowane systemu → Wydajność → Pamięć wirtualna). Personalizacja: **kompozycje** (tło, kolory, dźwięki, wygaszacz), tło, **obszar powiadomień**.

#### Przykład krok po kroku: „brak pamięci wirtualnej”

1. Przyczyna: skończył się RAM + plik wymiany.
2. Szybko: zwiększ plik stronicowania (Pamięć wirtualna → Zmień).
3. Niezawodnie: dodaj RAM.

#### Pułapki na egzaminie

- `hiberfil.sys` — hibernacja, `pagefile.sys` — pamięć wirtualna, nie odwrotnie.
- Rozmiar pliku wymiany — nie „Personalizacja”.

#### Sprawdź się

1. Gdzie kopia RAM przy hibernacji?
2. Co to personalizacja: tapeta, rozmiar pliku stronicowania, obszar powiadomień?

<details><summary>Odpowiedź</summary>

1. `hiberfil.sys`.
2. Tapeta i obszar powiadomień; plik stronicowania — nie.

</details>

## Kopie i przywracanie

#### Prostymi słowami

Dwa rodzaje „ratowania”: systemu (Punkt przywracania — programy, sterowniki, rejestr; dokumentów nie rusza) i plików (Historia plików, kopia zapasowa).

#### Fakty i dlaczego tak

- **Punkt przywracania** (`rstrui`) — pliki systemowe, rejestr, programy; **plików osobistych nie rusza**. Tworzony przed instalacją programów/aktualizacji.
- **Historia plików** (Win 10) — stare wersje plików/folderów osobistych.
- **Kopia zapasowa i przywracanie (Windows 7)** — obraz systemu; `wbadmin` — z cmd.
- Usunięte pliki → program recovery (Recuva); po usunięciu konta bez usuwania folderu — dane tylko przez recovery (wariant CKE).
- FileCleaner — **nie** przywraca z kopii.

#### Przykład krok po kroku: co wybrać

1. „Po instalacji programu błędy” → Punkt przywracania (`rstrui`).
2. „Nadpisany raport, potrzebna wczorajsza wersja” → Historia plików.
3. „Dysk padł, potrzebny cały system” → obraz / `wbadmin`.
4. „Plik usunięty, kopii brak” → recovery.

#### Pułapki na egzaminie

- Punkt przywracania **nie przywróci** usuniętych dokumentów.
- FileCleaner — czyszczenie, nie przywracanie.

#### Sprawdź się

1. Czy punkt przywracania ruszy pliki w „Dokumenty”?
2. Polecenie uruchomienia Przywracanie systemu?

<details><summary>Odpowiedź</summary>

1. Nie, pliki osobiste się nie zmieniają.
2. `rstrui`.

</details>

## Aktualizacje i ochrona

#### Prostymi słowami

Warstwy ochrony: Windows Update, Defender, SmartScreen, zapora, BitLocker (dysk), EFS (pliki).

#### Fakty i dlaczego tak

- **Windows Update**: **godziny aktywnego użytkowania** (nie restartować w czasie pracy), **połączenie taryfowe** (limitowane — oszczędność transferu), **aktualizacje opcjonalne** (sterowniki, oprogramowanie Microsoft). Wyłączenie autoaktualizacji — sama nie pobiera.
- **Windows Defender** (antywirus Win 10), **SmartScreen** (ostrzeżenie o nierozpoznanych aplikacjach z sieci), Zapora systemu Windows, **BitLocker** (cały dysk; Pro/Enterprise/Ultimate), **EFS** (pojedyncze pliki — przed innymi użytkownikami tego PC; `cipher /e`).
- Microsoft Security Essentials — nie wolno w instytucjach państwowych/oświatowych (licencja: dom i małe firmy).

#### Przykład krok po kroku: chroń pliki przed drugim użytkownikiem komputera

1. Właściwości → Ogólne → Zaawansowane → „Szyfruj zawartość, aby zabezpieczyć dane” → Zastosuj. To EFS (= `cipher /e`).

#### Pułapki na egzaminie

- SmartScreen — nie antywirus, a ostrzeżenie o programach z sieci.
- BitLocker nie ma w Home.
- Połączenie taryfowe — limitowane, nie „szybkie”.

#### Sprawdź się

1. Czym EFS różni się od BitLocker?
2. Co ustawiają „godziny aktywnego użytkowania”?

<details><summary>Odpowiedź</summary>

1. EFS — pojedyncze pliki dla użytkownika, BitLocker — cały dysk.
2. Czas, kiedy Windows nie restartuje się dla aktualizacji.

</details>

## Zarządzanie dyskami

#### Prostymi słowami

Dysk „podstawowy” — proste partycje; „dynamiczny” — woluminy z kilku dysków (sklejanie, RAID 0, RAID 1).

#### Fakty i dlaczego tak

- Diski **podstawowe**: partycje podstawowe / rozszerzona / dyski logiczne (MBR — 4 podstawowe zapisy; rozszerzona — w środku dyski logiczne; GPT — 128).
- Diski **dynamiczne**: wolumin prosty, **łączony** (spanned — miejsce sumuje się, bez przyspieszenia/ochrony), **rozłożony** (striped = **RAID 0** — szybko, awaria dysku = wszystko przepada), **dublowany** (mirrored = **RAID 1** — kopia na dwóch), RAID-5 (tylko Server, ≥ 3 dyski).
- Defragmentacja przyspiesza HDD; dla SSD — TRIM/optymalizacja.

#### Przykład krok po kroku: 2 dyski po 500 GB

1. Maks. szybkość, dane nieważne → rozłożony (RAID 0) → 1000 GB.
2. Ochrona przed awarią dysku → dublowany (RAID 1) → 500 GB.
3. „Jeden duży dysk” → łączony → 1000 GB bez przyspieszenia.

#### Pułapki na egzaminie

- Striped = **RAID 0** (bez ochrony), mirrored = **RAID 1**.
- RAID-5 programowo — tylko Server, minimum 3 dyski.
- MBR — nie więcej niż 4 partycje podstawowe.

#### Sprawdź się

1. Wolumin z ochroną przy awarii jednego z dwóch dysków?
2. Ile partycji podstawowych na MBR?

<details><summary>Odpowiedź</summary>

1. Dublowany (RAID 1).
2. 4 (albo 3 podstawowe + 1 rozszerzona).

</details>

## Skróty klawiszowe Eksploratora

#### Prostymi słowami

Zapamiętaj po sensie: E — Explorer, R — Run, L — Lock.

#### Fakty i dlaczego tak

- **F5** — odśwież okno, **F2** — zmień nazwę, Win+E — Eksplorator plików, Win+R — Uruchom, Win+L — blokada, Alt+Tab — przełączanie, Ctrl+Shift+Esc — Menedżer zadań.

#### Przykład krok po kroku

1. Zaznacz plik → F2 → nowa nazwa → Enter.
2. F5 — odśwież listę.

#### Pułapki na egzaminie

- F5 — odśwież okno w Eksploratorze (nie „kopiuj” jak w Total Commander).
- Win+L blokuje, nie wylogowuje.

#### Sprawdź się

1. Klawisz zmiany nazwy pliku?
2. Szybko zablokować komputer?

<details><summary>Odpowiedź</summary>

1. F2.
2. Win + L.

</details>

## Częste pułapki na egzaminie

#### Prostymi słowami

Pytania, na których najczęściej się myli.

#### Lista z wyjaśnieniami

- Nowa partycja → **diskmgmt.msc** (dsa.msc — AD Users and Computers!).
- **`perfmon` = Monitor wydajności**, nie kopia; stabilność — **Monitor niezawodności** (`perfmon /rel`).
- **HKCR** — skojarzenia typów plików z programami; **HKCU** — bieżący użytkownik.
- Kopia rejestru — **Eksportuj**, przywrócenie — **Importuj**.
- `/MAXPWAGE` — maks. termin; `net accounts /minpwlen:11` — min. długość 11; złożoność — **min. 6 znaków**.
- `xcopy /E` — z podkatalogami; `move` — przeniesienie i zmiana nazwy.
- Usunąć folder: **Pełna kontrola lub Modyfikacja**; zmienić nazwę: **Modyfikacja**; ukryty zasób — **`$`**.
- Punkt przywracania **nie rusza plików osobistych**; MBR → **`bootrec /fixmbr`**; Shift+F10 → cmd w instalatorze.
- Próby logowania — dziennik **Zabezpieczenia**; konflikty IRQ/DMA — **Menedżer urządzeń**.
- `ipconfig /displaydns` — pokaż pamięć podręczną DNS; `/flushdns` — wyczyść; `/registerdns` — rejestracja w DNS.

#### Sprawdź się

1. Konsola do utworzenia partycji?
2. Prawo NTFS do usunięcia folderu?
3. Pokaż pamięć podręczną DNS?

<details><summary>Odpowiedź</summary>

1. `diskmgmt.msc`.
2. Modyfikacja (albo Pełna kontrola).
3. `ipconfig /displaydns`.

</details>
