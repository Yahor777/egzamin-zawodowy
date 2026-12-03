# Windows 11: tło, pasek zadań, mysz, zasilanie, EFS (ustawienia stacji roboczej)

Takie polecenia są w 12 z 52 arkuszy (2024-06-02/05, 2025-06-01/02/06, 2026-01-01/04, 2026-06-05/07).
Każde to osobne kryterium T/N i zajmuje minutę, jeśli wiesz, **gdzie** jest ustawienie. Egzaminator patrzy na efekt
(tło na ekranie, ukryty pasek, kłódka na pliku), więc liczy się każdy poprawny sposób.

Jak otworzyć Ustawienia: `Win+I`, Start → **Ustawienia** albo `Win+R` → `ms-settings:`.
Na telefonie w symulatorze menu po lewej jest osobną stroną, powrót — przycisk **Wstecz**.

## 1. Tło pulpitu

Ścieżka: **Ustawienia → Personalizacja → Tło** (albo PPM na pulpicie → **Personalizuj**).

| Opcja | Znaczenie |
|---|---|
| **Personalizuj tło: Obraz** | obraz; niżej **Ostatnie obrazy** i przycisk **Przeglądaj zdjęcia** (wybór pliku → **Wybierz obraz**) |
| **Personalizuj tło: Jednolity kolor** | jeden kolor; siatka **Wybierz kolor tła**, własne kolory — **Kolory niestandardowe → Wyświetl kolory** |
| **Personalizuj tło: Pokaz slajdów** | zmiana obrazów z folderu: **Wybierz album zdjęć…** → **Przeglądaj**, **Zmieniaj obraz co** (1 minuta … 1 dzień), **Losowa kolejność obrazów** |
| **Wybierz dopasowanie dla obrazu pulpitu** | Wypełnienie, Dopasuj, Rozciągnij, Sąsiadująco, Wyśrodkuj, Rozpiętość |

Szybciej dla pliku: w Eksploratorze PPM (na telefonie — długie przytrzymanie) na `kwiaty.jpg` → **Ustaw jako tło pulpitu**.
Nośnik „DOKUMENTACJA/PROGRAMY” jest w symulatorze dyskiem **E:** (folder `PLIKI`).

Nazwa koloru w siatce pojawia się w dymku po wskazaniu kwadratu. „Zielony” w arkuszu to dowolny zielony kwadrat.
Napis „Niektóre ustawienia są zarządzane przez Twoją organizację” oznacza tło ustawione zasadami grupy (GPO) — tu go nie zmienisz.

## 2. Kolory — tryb ciemny i kolor akcentu

Ścieżka: **Ustawienia → Personalizacja → Kolory**.

- **Wybierz tryb**: *Jasny*, *Ciemny*, *Niestandardowy* (osobno: **Wybierz domyślny tryb systemu Windows** / **Wybierz domyślny tryb aplikacji**).
- **Efekty przezroczystości** — półprzezroczyste okna i pasek.
- **Kolor akcentu**: *Ręcznie* (siatka **Kolory systemu Windows**) albo *Automatycznie* (według tła).

## 3. Pasek zadań — ukrywanie i wyrównanie

Ścieżka: **Ustawienia → Personalizacja → Pasek zadań → Zachowania paska zadań** (rozwiń strzałką).

- **Wyrównanie paska zadań**: *Środek* (domyślnie w Windows 11) albo *Do lewej* (jak w Windows 10).
- **Automatycznie ukrywaj pasek zadań** — pole wyboru. Pasek chowa się i wraca, gdy wskaźnik dotknie dolnej krawędzi (na telefonie w symulatorze — dotknij dolnej krawędzi ekranu).

## 4. Mysz — szybkość, przyciski, ślady

**Ustawienia → Bluetooth i urządzenia → Mysz**:

| Opcja | Znaczenie |
|---|---|
| **Podstawowy przycisk myszy** | *Lewy* / *Prawy* — dla leworęcznych podstawowym staje się prawy |
| **Szybkość wskaźnika myszy** | suwak 1–20 (domyślnie 10); wartość widać obok |
| **Przewiń za pomocą kółka myszy** / **Wierszy do przewinięcia jednocześnie** | przewijanie kółkiem |
| **Dodatkowe ustawienia myszy** | otwiera klasyczne okno **Właściwości: Mysz** |

**Panel sterowania → Sprzęt i dźwięk → Mysz** (albo `Win+R` → `main.cpl`, albo `control mouse`) — okno **Właściwości: Mysz**:

- karta **Przyciski**: **Przełącz przycisk podstawowy i pomocniczy**, **Szybkość dwukrotnego kliknięcia**;
- karta **Wskaźniki**: **Schemat**, **Włącz cień wskaźnika**;
- karta **Opcje wskaźnika**: **Wybierz szybkość wskaźnika** (11 pozycji: pozycja k = szybkość 2k w Ustawieniach, skrajna lewa = 1), **Zwiększ precyzję wskaźnika**, **Pokaż ślady wskaźnika myszy** (+ długość *Krótkie–Długie*), **Ukryj wskaźnik podczas pisania**, **Pokaż lokalizację wskaźnika po naciśnięciu klawisza CTRL**;
- karta **Kółko**: liczba przewijanych wierszy.

Zmiany w oknie działają dopiero po **Zastosuj** albo **OK**. „Prędkość ok. 30 % skali” = 3. pozycja z 11 (szybkość 6).

## 5. Kursor tekstowy — wskaźnik kursora

Ścieżka: **Ustawienia → Ułatwienia dostępu → Kursor tekstowy**.

- **Wskaźnik kursora tekstowego** — przełącznik *Włączone/Wyłączone*: kolorowa „kropla” przy migającym kursorze.
- **Rozmiar** (1–5) oraz **Zalecane kolory** / **Wybierz inny kolor** — dostępne tylko przy włączonym wskaźniku.
- **Grubość kursora tekstowego** — suwak 1–20 (szerokość samej kreski, działa też bez wskaźnika).

Arkusz 2026-01-01: „włącz wskaźnik kursora tekstu i zmień jego kolor na zielony” = włącz przełącznik i wybierz zielony kwadrat.

## 6. Zasilanie — wyłączanie ekranu i uśpienie

Ścieżka: **Ustawienia → System → Zasilanie → Ekran i uśpienie** (albo Win+X → **Opcje zasilania**).

- **Po podłączeniu do zasilania wyłącz mój ekran po** — po ilu minutach bezczynności gaśnie ekran.
- **Po podłączeniu do zasilania przełącz moje urządzenie w stan uśpienia po** — po ilu minutach uśpienie.
- Laptop ma jeszcze wiersze „**Przy zasilaniu z baterii …**”. Komputer stacjonarny ich nie pokazuje.
- Wartości: 1, 2, 3, 5, 10, 15, 20, 25, 30, 45 minut, 1–5 godzin, **Nigdy**.

Poleceniem (gdy arkusz wymaga): `powercfg /change monitor-timeout-ac 60` (ekran, zasilanie sieciowe),
`monitor-timeout-dc` (bateria), `standby-timeout-ac` / `standby-timeout-dc` (uśpienie). Wartość w minutach, `0` = Nigdy.

## 7. Ten komputer — litery dysków, rozszerzenia, ukryte pliki

Eksplorator plików → **⋯** (Zobacz więcej) → **Opcje** → okno **Opcje folderów**, karta **Widok**
(albo Panel sterowania → Wygląd i personalizacja → **Opcje Eksploratora plików**, albo `control folders`):

| Pole wyboru | Domyślnie | Działanie |
|---|---|---|
| **Pokaż litery dysków** | zaznaczone | odznacz → „Ten komputer” pokazuje „Dysk lokalny” bez „(C:)” |
| **Ukryj rozszerzenia znanych typów plików** | zaznaczone | odznacz → widać `tapeta.jpg`, a nie `tapeta` |
| **Ukryte pliki i foldery**: *Nie pokazuj…* / **Pokaż ukryte pliki, foldery i dyski** | nie pokazuj | wybierz drugie → widać pliki z atrybutem „Ukryty” |
| **Pokaż zaszyfrowane lub skompresowane pliki NTFS w kolorze** | odznaczone | EFS — na zielono, skompresowane — na niebiesko |

Rozszerzenia i ukryte pliki przełączysz też w Eksploratorze: **Wyświetl → Pokaż → Rozszerzenia nazw plików / Ukryte elementy**.
W arkuszu 2024-06-05 „ukryj litery dysków” jest przy zasadach grupy — tam to zasada, ale na zwykłej stacji wystarczy pole wyboru.

## 8. Nazwa i opis komputera

- Nazwa: **Ustawienia → System → Informacje → Zmień nazwę tego komputera** → nazwa → **Dalej** → **Uruchom ponownie teraz**.
  Dozwolone litery, cyfry, łącznik, do 15 znaków.
- Przez **sysdm.cpl** (Panel sterowania → System i zabezpieczenia → „Zobacz nazwę tego komputera”): karta **Nazwa komputera** →
  **Opis komputera:** (np. `stacja_05_robocza`) → **Zastosuj**; przycisk **Zmień…** — nazwa i **Grupy roboczej**.
  Znak podkreślenia `_` w nazwie (`stacja_05`) Windows przyjmie po ostrzeżeniu — odpowiedz **Tak**.
- Opis poleceniem: `net config server /srvcomment:"stacja_05_robocza"`; sprawdzenie: `net config server`.

## 9. EFS — szyfrowanie pliku atrybutem

„Zaszyfruj plik za pomocą atrybutów pliku”: PPM na pliku → **Właściwości** → karta **Ogólne** → **Zaawansowane...** → okno **Atrybuty zaawansowane**:

- **Kompresuj zawartość, aby zaoszczędzić miejsce na dysku** — kompresja NTFS;
- **Szyfruj zawartość, aby zabezpieczyć dane** — szyfrowanie EFS. Nie łączy się z kompresją: zaznaczenie jednego odznacza drugie.

**OK** → pytanie **Ostrzeżenie dotyczące szyfrowania**: *Szyfruj plik i jego folder nadrzędny (zalecane)* albo *Szyfruj tylko plik* — oba szyfrują plik.
Dla folderu pytanie **Potwierdzanie zmian atrybutów**: *Zastosuj zmiany tylko do tego folderu* (pliki w środku bez zmian, szyfrowane będą tylko nowe)
albo *…do tego folderu, podfolderów i plików* (cała zawartość). Efekt: **kłódka** na ikonie pliku.

Poleceniem:

<!-- e2:cmd:client -->
```cmd
mkdir C:\PLIKI # folder przykładowy
echo tajne > C:\PLIKI\tajne.txt # plik przykładowy
cipher /e C:\PLIKI\tajne.txt # szyfrowanie pliku (EFS)
cipher C:\PLIKI # lista: E = zaszyfrowany, U = nie
cipher /e /s:C:\PLIKI # folder i cała zawartość
cipher /d C:\PLIKI\tajne.txt # odszyfrowanie
compact /c C:\PLIKI\tajne.txt # kompresja NTFS
powercfg /change monitor-timeout-ac 15 # ekran gaśnie po 15 minutach
powercfg /change standby-timeout-ac 60 # uśpienie po 60 minutach
tzutil /g # bieżąca strefa czasowa
net config server /srvcomment:"stacja_05_robocza" # opis komputera
```

## 10. Funkcje systemu Windows, data i godzina

- `Win+R` → `optionalfeatures` (albo Panel sterowania → Programy → **Włącz lub wyłącz funkcje systemu Windows**): zaznacz np.
  **Podsystem Windows dla systemu Linux**, **Klient Telnet**, **Funkcja Hyper-V** → **OK** → „System Windows ukończył żądane zmiany” → **Uruchom ponownie teraz**.
- **Ustawienia → Czas i język → Data i godzina**: **Ustaw czas automatycznie**, **Ustaw strefę czasową automatycznie** (gdy włączone — lista jest nieaktywna),
  **Strefa czasowa** — np. *(UTC+01:00) Sarajewo, Skopie, Warszawa, Zagrzeb*. Poleceniem: `tzutil /s "Central European Standard Time"`.

## Jak się sprawdzić

- Tło, tryb ciemny, wyrównanie i ukrywanie paska widać od razu na pulpicie.
- Mysz: otwórz `main.cpl` jeszcze raz — pola i suwaki muszą być ustawione (czyli kliknięto **OK**, a nie krzyżyk).
- Litery dysków: Eksplorator → **Ten komputer**. Rozszerzenia: otwórz folder z plikami.
- EFS: kłódka na ikonie; `cipher C:\FOLDER` pokazuje `E nazwa_pliku`.
- Zasilanie: `powercfg /q` pokazuje limity czasu (w sekundach, szesnastkowo: `0x00000384` = 900 s = 15 min).
- Nazwa i opis: `hostname`, `net config server`, **sysdm.cpl**.
