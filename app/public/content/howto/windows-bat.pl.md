# Windows: pliki wsadowe .bat

12% arkuszy, rośnie (2025–26 – 19%). Zwykle 3–5 punktów: plik jest na właściwym miejscu, niezbędne polecenia znajdują się w kodzie, skrypt **działa** i wykonał swoje zadanie.

## 1. Utwórz i uruchom

1. `Win+R` → `notepad` (Notatnik). Piszesz kod.
2. *Plik → Zapisz jako…* → **Zapisz jako typ: Wszystkie pliki (*.*)** → *Nazwa pliku*: `C:\plik1.bat`. W przeciwnym razie otrzymasz `plik1.bat.txt` (widać to, gdy włączone jest *Widok → Rozszerzenia nazw plików*). Można też podać nazwę w cudzysłowie: `"plik1.bat"`.
3. Uruchom: w `cmd` → `C:\plik1.bat` (lub kliknij dwukrotnie). Z parametrem: `C:\plik2.bat txt`.
4. Sprawdzenie wyniku: `dir C:\TEST`, `net user`, `type plik.txt` - zrzut ekranu.

„Folder główny dysku systemowego” = `C:\`. „Pulpit konta Administrator” = `C:\Users\Administrator\Desktop` (`%USERPROFILE%\Desktop`).

## 2. Polecenia

| Potrzebuję | Kod |
|---|---|
| nie pokazuj poleceń | `@echo off` (pierwsza linia) |
| tekst na ekran | `echo tworzenie folderów dla studentów`; pusty ciąg znaków: `echo.` |
| czyszczenie ekranu | `cls` |
| pauza, okno się nie zamyka | `pause` |
| pytanie i zapamiętanie odpowiedzi | `set /p imie=Podaj imię: ` → użyj `%imie%` |
| zmienna / arytmetyka | `set nazwa=TEST`; `set /a n=%n%+1` |
| parametry uruchomienia | `%1`, `%2` ... (`%0` to nazwa skryptu) |
| foldery | `mkdir C:\TEST` (`md`), usuń `rmdir /s /q C:\TEST` |
| pętla 1…10 | `for /L %%i in (1,1,10) do mkdir C:\TEST\STUDENT%%i` |
| pętla po liście | `for %%f in (a b c) do echo %%f` |
| warunek | `if exist C:\TEST echo jest`; `if "%1"=="" echo Brak parametru`; `if not exist … ( … ) else ( … )` |
| kopiowanie | `copy C:\dane\*.%1 C:\archiwum2\` |
| zapis do pliku / dopisanie | `ipconfig > C:\siec.txt`; `dir C:\ >> C:\dane\informacje.txt` |
| data, nazwa komputera | `%date%`, `%time%`, `%computername%`, `%username%` |
| konta | `net user tester ZAQ!2wsx /add`; `net localgroup testerzy /add`; `net localgroup testerzy tester /add` |
| komentarz | `rem …` lub `:: …` |

W pliku `.bat` zmienna pętli to **`%%i`**, a w samym wierszu poleceń — `%i`.

## 3. Szablony z arkuszy

**plik1.bat (2025-06-09, 2025-06-10, 2026-01-01):**
```bat
@echo off
echo tworzenie folderów dla studentów
mkdir C:\TEST
for /L %%i in (1,1,10) do mkdir C:\TEST\STUDENT%%i
```

**powitanie.bat (2026-01-04):**
```bat
@echo off
cls
set /p imie=Podaj imię: 
echo Witaj %imie%
pause
```

**konto.bat (2024-06-04):**
```bat
net user tester ZAQ!2wsx /add
net localgroup testerzy /add
net localgroup testerzy tester /add
```

**plik2.bat z parametrem (2026-01-03):**
```bat
@echo off
copy C:\dane\*.%1 C:\archiwum2\
```
**plik3.bat:** `echo Nowy wpis w dniu: >> C:\dane\informacje.txt` → `echo %date% >> …` → `dir C:\ >> …`.

## 4. Pułapki

- `.bat.txt` zamiast `.bat` — przyczyna: nie wybrano typu „Wszystkie pliki”.
- Jeśli w arkuszu jest „za pomocą pętli” — bez `for` kryterium nie będzie zaliczone, nawet jeśli foldery powstaną.
- „Uruchom plik” to także kryterium: foldery/konta muszą faktycznie istnieć.
- Polskie litery w `echo` w cmd mogą być krzywo wyświetlane (strona kodowa 852) - nie jest to błąd oceny.

<!-- pack-e2 -->
## Przetestowane szablony symulatorów

<!-- e2:bat:client:C:\plik1.bat -->
```bat
@echo off
rem wyłącza wyświetlanie poleceń
echo Tworzenie folderów dla studentów
rem wyświetla komunikat
mkdir C:\TEST
rem tworzy folder nadrzędny C:\TEST
for /L %%i in (1,1,10) do mkdir C:\TEST\STUDENT%%i
rem tworzy STUDENT1…STUDENT10
```

<!-- e2:bat:client:C:\konto.bat -->
```bat
@echo off
net user tester ZAQ!2wsx /add
rem tworzy konto tester
net localgroup testerzy /add
rem tworzy grupę testerzy
net localgroup testerzy tester /add
rem dodaje tester do grupy testerzy
```

<!-- e2:cmd:client -->
```cmd
mkdir C:\TEST # utworzy folder
echo test > C:\TEST\plik.txt # utworzy plik
dir C:\TEST # pokaże zawartość
type C:\TEST\plik.txt # pokaże plik
copy C:\TEST\plik.txt C:\TEST\kopia.txt # skopiuje plik
del C:\TEST\kopia.txt # usunie kopię
rmdir /s C:\TEST # usunie folder z zawartością
set nazwa=TEST # ustawi zmienną
echo %nazwa% # wyświetli zmienną
set /a wynik=2+3*4 # obliczenie
```

## Typowe stwierdzenia CKE → co robić

| Treść zadania | Kroki |
|---|---|
| `utwórz plik wsadowy w folderze głównym dysku systemowego` | zapisz jako `C:\nazwa.bat` |
| `za pomocą pętli utwórz 10 folderów` | `for /L %%i in (1,1,10) do …` |
| `skrypt ma pytać o imię` | `set /p imie=…` |
| `parametr skryptu` | użyj `%1` |
| `uruchom plik` | wykonaj go w cmd; samo zapisanie nie wystarczy |

Sprawdzenie: `dir C:\` potwierdza rozszerzenie `.bat`, a wynik końcowy jest porównywany z zadaniem (`dir`, `net user`, `type`).
