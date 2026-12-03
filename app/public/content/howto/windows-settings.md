# Windows 11: обои, панель задач, мышь, питание, EFS (ustawienia stacji roboczej)

Такие пункты встречаются в 12 листах из 52 (2024-06-02/05, 2025-06-01/02/06, 2026-01-01/04, 2026-06-05/07).
Каждый — отдельный критерий T/N, делается за минуту, если знать, **где** настройка. Экзаменатор смотрит на итог
(обои на экране, скрытая панель, замок на файле), поэтому любой правильный способ засчитывается.

Где открыть «Ustawienia»: `Win+I`, или Start → **Ustawienia**, или `Win+R` → `ms-settings:`.
На телефоне в симуляторе меню слева — отдельная страница, назад — кнопка **Wstecz**.

## 1. Tło pulpitu — обои

Путь: **Ustawienia → Personalizacja → Tło** (или ПКМ по рабочему столу → **Personalizuj**).

| Опция | Что значит |
|---|---|
| **Personalizuj tło: Obraz** | картинка; ниже **Ostatnie obrazy** и кнопка **Przeglądaj zdjęcia** (выбор файла → **Wybierz obraz**) |
| **Personalizuj tło: Jednolity kolor** | заливка одним цветом; сетка **Wybierz kolor tła**, свои цвета — **Kolory niestandardowe → Wyświetl kolory** |
| **Personalizuj tło: Pokaz slajdów** | смена картинок из папки: **Wybierz album zdjęć…** → **Przeglądaj**, **Zmieniaj obraz co** (1 minuta … 1 dzień), **Losowa kolejność obrazów** |
| **Wybierz dopasowanie dla obrazu pulpitu** | Wypełnienie, Dopasuj, Rozciągnij, Sąsiadująco, Wyśrodkuj, Rozpiętość |

Быстрее для файла: в Eksploratorze ПКМ (на телефоне — долгое нажатие) по `kwiaty.jpg` → **Ustaw jako tło pulpitu**.
Носитель «DOKUMENTACJA/PROGRAMY» в симуляторе подключён как диск **E:** (папка `PLIKI`).

Название цвета в сетке видно во всплывающей подсказке (наведи указатель). «Zielony» в листе — любой зелёный квадрат.
Если надпись «Niektóre ustawienia są zarządzane przez Twoją organizację» — обои заданы групповой политикой (GPO) и тут не меняются.

## 2. Kolory — тёмный режим и цвет акцента

Путь: **Ustawienia → Personalizacja → Kolory**.

- **Wybierz tryb**: *Jasny* (светлый), *Ciemny* (тёмный), *Niestandardowy* (отдельно для Windows и для приложений: **Wybierz domyślny tryb systemu Windows** / **Wybierz domyślny tryb aplikacji**).
- **Efekty przezroczystości** — полупрозрачные окна и панель.
- **Kolor akcentu**: *Ręcznie* (сам выбираешь в сетке **Kolory systemu Windows**) или *Automatycznie* (по обоям).

## 3. Pasek zadań — автоскрытие и выравнивание

Путь: **Ustawienia → Personalizacja → Pasek zadań → Zachowania paska zadań** (раскрыть стрелкой).

- **Wyrównanie paska zadań**: *Środek* (по умолчанию в Windows 11) или *Do lewej* (как в Windows 10).
- **Automatycznie ukrywaj pasek zadań** — флажок. Панель уезжает вниз; появляется, когда указатель касается нижнего края (в симуляторе на телефоне — коснись нижней кромки экрана).

## 4. Mysz — скорость, кнопки, следы

**Ustawienia → Bluetooth i urządzenia → Mysz**:

| Опция | Что значит |
|---|---|
| **Podstawowy przycisk myszy** | *Lewy* / *Prawy* — для левши основной кнопкой становится правая |
| **Szybkość wskaźnika myszy** | ползунок 1–20 (по умолчанию 10); число видно рядом |
| **Przewiń za pomocą kółka myszy** / **Wierszy do przewinięcia jednocześnie** | прокрутка колесом |
| **Dodatkowe ustawienia myszy** | открывает старое окно **Właściwości: Mysz** |

**Panel sterowania → Sprzęt i dźwięk → Mysz** (или `Win+R` → `main.cpl`, или `control mouse`) — окно **Właściwości: Mysz**:

- вкладка **Przyciski**: **Przełącz przycisk podstawowy i pomocniczy**, **Szybkość dwukrotnego kliknięcia**;
- вкладка **Wskaźniki**: **Schemat** указателей, **Włącz cień wskaźnika**;
- вкладка **Opcje wskaźnika**: **Wybierz szybkość wskaźnika** (11 делений: деление k = скорость 2k в «Ustawieniach», крайнее левое = 1), **Zwiększ precyzję wskaźnika**, **Pokaż ślady wskaźnika myszy** (+ длина *Krótkie–Długie*), **Ukryj wskaźnik podczas pisania**, **Pokaż lokalizację wskaźnika po naciśnięciu klawisza CTRL**;
- вкладка **Kółko**: сколько строк прокручивать.

Изменения окна применяются только после **Zastosuj** или **OK**. «Prędkość ok. 30 % skali» = 3-е деление из 11 (скорость 6).

## 5. Kursor tekstowy — индикатор текстового курсора

Путь: **Ustawienia → Ułatwienia dostępu → Kursor tekstowy**.

- **Wskaźnik kursora tekstowego** — переключатель *Włączone/Wyłączone*: цветная «капля» у мигающего курсора.
- **Rozmiar** (1–5) и **Zalecane kolory** / **Wybierz inny kolor** — доступны, только когда индикатор включён.
- **Grubość kursora tekstowego** — ползунок 1–20 (ширина самой мигающей черты, работает и без индикатора).

Лист 2026-01-01: «włącz wskaźnik kursora tekstu i zmień jego kolor na zielony» = включить переключатель и выбрать зелёный квадрат.

## 6. Zasilanie — отключение экрана и сон

Путь: **Ustawienia → System → Zasilanie → Ekran i uśpienie** (или Win+X → **Opcje zasilania**).

- **Po podłączeniu do zasilania wyłącz mój ekran po** — через сколько минут бездействия гаснет экран.
- **Po podłączeniu do zasilania przełącz moje urządzenie w stan uśpienia po** — через сколько уходит в сон.
- На ноутбуке есть ещё строки «**Przy zasilaniu z baterii …**» (на батарее). Стационарный ПК их не показывает.
- Значения: 1, 2, 3, 5, 10, 15, 20, 25, 30, 45 minut, 1–5 godzin, **Nigdy**.

Командой (если лист требует «poleceniem»): `powercfg /change monitor-timeout-ac 60` (экран, от сети),
`monitor-timeout-dc` (на батарее), `standby-timeout-ac` / `standby-timeout-dc` (сон). Значение — в минутах, `0` = Nigdy.

## 7. Ten komputer — буквы дисков, расширения, скрытые файлы

Eksplorator plików → **⋯** (Zobacz więcej) → **Opcje** → окно **Opcje folderów**, вкладка **Widok**
(или Panel sterowania → Wygląd i personalizacja → **Opcje Eksploratora plików**, или `control folders`):

| Флажок | По умолчанию | Действие |
|---|---|---|
| **Pokaż litery dysków** | включён | снять → в «Ten komputer» видно «Dysk lokalny» без «(C:)» |
| **Ukryj rozszerzenia znanych typów plików** | включён | снять → видно `tapeta.jpg`, а не `tapeta` |
| **Ukryte pliki i foldery**: *Nie pokazuj…* / **Pokaż ukryte pliki, foldery i dyski** | не показывать | выбрать второе → видны файлы с атрибутом «Ukryty» |
| **Pokaż zaszyfrowane lub skompresowane pliki NTFS w kolorze** | выключен | EFS — зелёным, сжатые — синим |

Расширения и скрытые файлы также переключаются в Eksploratorze: **Wyświetl → Pokaż → Rozszerzenia nazw plików / Ukryte elementy**.
В листе 2024-06-05 «ukryj litery dysków» стоит в разделе с групповыми политиками — там это политика, но на обычной станции хватает флажка.

## 8. Nazwa i opis komputera

- Имя: **Ustawienia → System → Informacje → Zmień nazwę tego komputera** → имя → **Dalej** → **Uruchom ponownie teraz**.
  Разрешены буквы, цифры, дефис, до 15 знаков.
- Через **sysdm.cpl** (Panel sterowania → System i zabezpieczenia → «Zobacz nazwę tego komputera»): вкладка **Nazwa komputera** →
  **Opis komputera:** (описание, например `stacja_05_robocza`) → **Zastosuj**; кнопка **Zmień…** — имя и **Grupy roboczej**.
  Знак подчёркивания `_` в имени (`stacja_05`) Windows примет только после предупреждения — ответь **Tak**.
- Описание командой: `net config server /srvcomment:"stacja_05_robocza"`; проверка: `net config server`.

## 9. EFS — шифрование файла атрибутом

«Zaszyfruj plik za pomocą atrybutów pliku»: ПКМ по файлу → **Właściwości** → вкладка **Ogólne** → **Zaawansowane...** → окно **Atrybuty zaawansowane**:

- **Kompresuj zawartość, aby zaoszczędzić miejsce na dysku** — сжатие NTFS;
- **Szyfruj zawartość, aby zabezpieczyć dane** — шифрование EFS. С компрессией вместе нельзя: отметишь одно — снимется другое.

**OK** → Windows спросит **Ostrzeżenie dotyczące szyfrowania**: *Szyfruj plik i jego folder nadrzędny (zalecane)* или *Szyfruj tylko plik* — оба варианта шифруют сам файл.
Для папки вопрос другой — **Potwierdzanie zmian atrybutów**: *Zastosuj zmiany tylko do tego folderu* (файлы внутри не трогаются, шифруются только новые)
или *…do tego folderu, podfolderów i plików* (всё содержимое). Итог: на значке файла — **замок**.

Командой:

<!-- e2:cmd:client -->
```cmd
mkdir C:\PLIKI # папка для примера
echo tajne > C:\PLIKI\tajne.txt # файл для примера
cipher /e C:\PLIKI\tajne.txt # зашифровать файл (EFS)
cipher C:\PLIKI # список: E = зашифрован, U = нет
cipher /e /s:C:\PLIKI # папка и всё внутри
cipher /d C:\PLIKI\tajne.txt # снять шифрование
compact /c C:\PLIKI\tajne.txt # сжать NTFS
powercfg /change monitor-timeout-ac 15 # экран гаснет через 15 минут
powercfg /change standby-timeout-ac 60 # сон через 60 минут
tzutil /g # текущий часовой пояс
net config server /srvcomment:"stacja_05_robocza" # описание компьютера
```

## 10. Funkcje systemu Windows, data i godzina

- `Win+R` → `optionalfeatures` (или Panel sterowania → Programy → **Włącz lub wyłącz funkcje systemu Windows**): флажок, например
  **Podsystem Windows dla systemu Linux**, **Klient Telnet**, **Funkcja Hyper-V** → **OK** → «System Windows ukończył żądane zmiany» → **Uruchom ponownie teraz**.
- **Ustawienia → Czas i język → Data i godzina**: **Ustaw czas automatycznie**, **Ustaw strefę czasową automatycznie** (пока включено — список недоступен),
  **Strefa czasowa** — например *(UTC+01:00) Sarajewo, Skopie, Warszawa, Zagrzeb*. Командой: `tzutil /s "Central European Standard Time"`.

## Как проверить себя

- Обои, тёмный режим, выравнивание и автоскрытие панели видно сразу на рабочем столе.
- Мышь: открой `main.cpl` ещё раз — флажки и ползунки должны стоять как надо (значит, нажал **OK**, а не крестик).
- Буквы дисков: Eksplorator → **Ten komputer**. Расширения: открой папку с файлами.
- EFS: замок на значке; `cipher C:\ПАПКА` показывает `E имя_файла`.
- Питание: `powercfg /q` показывает текущие тайм-ауты (в секундах, шестнадцатерично: `0x00000384` = 900 с = 15 мин).
- Имя и описание: `hostname`, `net config server`, **sysdm.cpl**.
