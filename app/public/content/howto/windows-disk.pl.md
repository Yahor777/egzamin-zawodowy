# Windows: Zarządzanie dyskami i diskpart (dysk, partycja, litera, etykieta)

Na egzaminie zadanie brzmi np.: „zamontowano zapasowy dysk — utwórz tablicę partycji GPT, dwie partycje: pierwsza ok. 40%, druga pozostała przestrzeń, NTFS, litera P: i etykieta Dysk2_1…” (arkusz CKE 2026-06-10) albo „utwórz partycję podstawową o pełnej pojemności dysku, NTFS, etykieta Dane, litera X:” (2023-01-03).
Oceniany jest **wynik**: styl partycji dysku, rozmiary, system plików, litera i etykieta. Droga nie ma znaczenia.

## Gdzie otworzyć

| Sposób | Co kliknąć |
|---|---|
| Menu Win+X | **Zarządzanie dyskami** (najszybciej) |
| Win+R | `diskmgmt.msc` |
| Zarządzanie komputerem | `compmgmt.msc` → Magazyn → Zarządzanie dyskami |
| Wiersz polecenia | `diskpart` (własny znak zachęty `DISKPART>`) |

Okno ma dwie części: **u góry** lista woluminów, **na dole** mapa dysków: po lewej opis dysku, po prawej jego partycje. Granatowy pasek — partycja podstawowa, czarny — Nieprzydzielone.

## Lista u góry: co znaczy każda kolumna

| Kolumna | Znaczenie |
|---|---|
| Wolumin | nazwa woluminu: etykieta i litera, np. `Dysk2_1 (P:)`; bez litery — `(Dysk 0 partycja 1)` |
| Układ | Prosty (wolumin prosty na jednym dysku) |
| Typ | typ dysku: Podstawowy. Dyski dynamiczne nie są potrzebne na egzaminie |
| System plików | NTFS, FAT32, exFAT albo RAW (niesformatowany) |
| Stan | `Zdrowy (Partycja podstawowa)` — wszystko w porządku; systemowy C: ma jeszcze „Rozruch, Plik stronicowania, Zrzut awaryjny” |
| Pojemność | rozmiar woluminu |
| Wolne miejsce / % wolnego | wolne miejsce |

## Opis dysku (na dole po lewej)

| Wiersz | Znaczenie |
|---|---|
| Dysk 1 | numer dysku (Dysk 0 — systemowy, Dysk 1 — nowy zapasowy) |
| Podstawowy / Nieznany | Nieznany = dysk jeszcze **niezainicjowany** |
| 20,00 GB | pojemność |
| Online / Nie zainicjowano / Offline | stan |

## Krok 1. Inicjowanie dysku (MBR albo GPT)

Przy pierwszym otwarciu Zarządzania dyskami z nowym dyskiem samo pojawia się okno **Inicjowanie dysku** (jeśli je zamkniesz — PPM na „Dysk 1” → Inicjuj dysk).

| Pole | Znaczenie |
|---|---|
| Wybierz dyski | zaznacz Dysk 1 |
| MBR (Główny rekord rozruchowy) | stara tablica: do 4 partycji podstawowych, dysk do 2 TB |
| GPT (Tabela partycji GUID) | nowa tablica: do 128 partycji, duże dyski, wymagana przez UEFI |

Arkusz mówi „tablica partycji GPT” → wybierz **GPT**. Jeśli arkusz nie podaje stylu — pasuje dowolny.
Styl można później zmienić tylko na **pustym** dysku: PPM na opisie dysku → Konwertuj na dysk GPT / MBR.

## Krok 2. Nowy wolumin prosty… (kreator)

PPM na czarnym obszarze **Nieprzydzielone** → **Nowy wolumin prosty…** → otwiera się Kreator nowych woluminów prostych.

| Strona kreatora | Pole | Co wpisać |
|---|---|---|
| Określanie rozmiaru woluminu | Rozmiar woluminu prostego w MB | rozmiar w **megabajtach**. 40% z 20480 MB = 8192 MB. Dla „pełna pojemność” zostaw maksimum |
| Przypisywanie litery dysku lub ścieżki | Przypisz następującą literę dysku | litera z arkusza: P, R, X |
| Formatowanie partycji | System plików | NTFS (FAT32 jest niedostępny dla woluminów większych niż 32 GB) |
| | Rozmiar jednostki alokacji | rozmiar klastra; zostaw „Domyślne” |
| | Etykieta woluminu | etykieta z arkusza: Dysk2_1, Dane (domyślnie jest „Nowy wolumin” — zmień!) |
| | Wykonaj szybkie formatowanie | szybkie formatowanie, zostaw zaznaczone |
| Kończenie pracy… | podsumowanie | sprawdź i kliknij **Zakończ** |

Druga partycja „pozostała przestrzeń”: znowu PPM na pozostałym obszarze Nieprzydzielone → Nowy wolumin prosty… → rozmiar zostaw maksymalny.

Jak policzyć „około 40%”: pojemność dysku w MB × 0,4. Dla 30 GB (30720 MB) to 12288 MB, dla 40 GB (40960 MB) — 16384 MB. Egzaminator akceptuje „ok.”, czyli w przybliżeniu.

## Inne akcje (PPM na woluminie)

| Pozycja menu | Co robi |
|---|---|
| Zmień literę dysku i ścieżki… | Dodaj… / Zmień… / Usuń — zmienia albo usuwa literę |
| Formatuj… | ponowne formatowanie: etykieta, system plików, klaster. **Kasuje dane** |
| Rozszerz wolumin… | powiększa wolumin o nieprzydzielone miejsce **bezpośrednio za nim** |
| Zmniejsz wolumin… | zmniejsza wolumin; zwolnione miejsce staje się Nieprzydzielone |
| Usuń wolumin… | usuwa partycję (C: nie da się usunąć) |
| Oznacz partycję jako aktywną | tylko MBR: partycja, z której BIOS uruchamia system |

Nowy wolumin od razu widać w Eksploratorze plików → Ten komputer jako „Dysk2_1 (P:)”.

## To samo w diskpart

```cmd
diskpart
list disk
select disk 1
convert gpt
create partition primary size=8192
format fs=ntfs label=Dysk2_1 quick
assign letter=P
create partition primary
format fs=ntfs label=Dysk2_2 quick
assign letter=R
list volume
exit
```

| Polecenie | Znaczenie |
|---|---|
| `list disk` | lista dysków; `*` w kolumnie GPT = dysk GPT |
| `select disk 1` | wybiera dysk (kolejne polecenia działają na nim) |
| `clean` | kasuje tablicę partycji — dysk znowu „Nie zainicjowano” |
| `convert gpt` / `convert mbr` | ustawia styl partycji (tylko pusty dysk) |
| `create partition primary size=8192` | partycja podstawowa 8192 MB; bez `size=` — całe wolne miejsce |
| `format fs=ntfs label=Dane quick` | szybkie formatowanie NTFS z etykietą |
| `assign letter=X` | przypisuje literę |
| `list volume` / `list partition` | sprawdzenie wyniku |
| `active` | oznacza partycję jako aktywną (MBR) |
| `exit` | wyjście z diskpart |

Jeśli wpiszesz `create partition` na niezainicjowanym dysku, diskpart sam zrobi z niego **MBR**. Dla GPT najpierw `convert gpt`.

PowerShell do sprawdzenia: `Get-Disk` (kolumna Partition Style), `Get-Volume`, `Get-Partition -DiskNumber 1`.

<details>
<summary>Częste błędy</summary>

- Została etykieta „Nowy wolumin” — kryterium „etykieta Dysk2_1” nie jest spełnione.
- Rozmiar wpisany w GB zamiast w MB (8 zamiast 8192) — powstaje partycja 8 MB.
- Pierwsza partycja na cały dysk — dla drugiej nie ma miejsca. Zmniejsz wolumin albo Usuń wolumin i od nowa.
- Wybrany MBR, a arkusz wymaga GPT: usuń woluminy i Konwertuj na dysk GPT.
- Litera jest zajęta (np. przez dysk sieciowy) — nie ma jej na liście kreatora.

</details>
