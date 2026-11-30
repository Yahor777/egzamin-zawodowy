# Drukarki i skanery

Drukarka przenosi obraz z komputera na papier (lub inny materiał),
skaner — odwrotnie, z papieru do komputera. Na egzaminie najczęściej
pytają: jaki materiał eksploatacyjny ma która drukarka, w jakiej
kolejności pracuje drukarka laserowa, która część jest winna wady
wydruku i gdzie w Windows znaleźć potrzebne ustawienie.
W każdej sekcji: wyjaśnienie, fakty z komentarzem, przykład, pułapki i
pytania do samosprawdzenia (odpowiedź ukryta — kliknij „Odpowiedź”).

## Przegląd typów drukarek

### Prostymi słowami

Wszystkie drukarki rozwiązują jedno zadanie — nanieść barwnik we
właściwe punkty, ale robią to różnie: laserowa „przykleja” proszek
elektrycznością statyczną i wypieka go, atramentowa „pluje” kroplami
tuszu, igłowa bije igłami przez taśmę barwiącą, jak maszyna do
pisania, a termiczna po prostu nagrzewa specjalny papier.
Jeśli znasz zasadę działania, od razu znasz też materiał
eksploatacyjny.

### Tabela typów

| Typ | Polski | Zasada | Materiał eksploatacyjny |
|---|---|---|---|
| Laserowa | **laserowa** | elektrostatyka + laser + utrwalanie termiczne | **toner** (kartridż), bęben, fuser |
| LED | LED | jak laserowa, zamiast lasera listwa LED | toner |
| Atramentowa | **atramentowa** | krople tuszu z **dysz** głowicy | **tusz** (atrament), kasety |
| Żelowa | żelowa (GelSprinter) | atramentowa, lepkie tusze żelowe | kasety z żelem |
| Igłowa | **igłowa** | igły uderzają w **taśmę barwiącą** | **taśma barwiąca** (kaseta z taśmą) |
| Termiczna | termiczna | nagrzewanie **papieru termicznego** (paragony) | papier termiczny |
| Termotransferowa | **termotransferowa** | **topi powłokę taśmy** (wosk/żywica) — barwnik przechodzi na nośnik | taśma (ribbon) — **etykiety, kody kreskowe** |
| Sublimacyjna | sublimacyjna | barwnik z taśmy odparowuje i wnika w nośnik | taśma CMY(O), **atrament sublimacyjny** (tekstylia, zdjęcia) |
| Solid ink | solid ink | stopiony wosk | kostki wosku |
| 3D | drukarka 3D | budowa warstwa po warstwie | **filament** (FDM: PLA, ABS, PETG), **żywica światłoutwardzalna** (SLA/DLP), proszek (SLS) |
| Ploter | ploter | duży format, pióro/atramentowy/cięcie | patrz niżej |

### Jak rozróżnić podobne typy

- **Termiczna vs termotransferowa.** Termiczna nagrzewa sam **papier
  termiczny**, który ciemnieje (paragony kasowe, z czasem blakną).
  Termotransferowa nagrzewa **taśmę (ribbon)**: wosk lub żywica topi się
  i przechodzi na zwykłą etykietę — wydruk trwały, dlatego tak drukuje
  się **etykiety i kody kreskowe**.
- **Sublimacyjna** — barwnik z taśmy zamienia się w gaz i wnika do
  wnętrza materiału: tak drukuje się zdjęcia i wzory na tekstyliach
  (**atrament sublimacyjny**).
- **Drukarka 3D** buduje przedmiot warstwa po warstwie:
  - FDM — topi plastikowe włókno **filament** (PLA, ABS, PETG);
  - SLA/DLP — światło utwardza płynną żywicę
    (**żywica światłoutwardzalna**);
  - SLS — laser spieka proszek.
- **LED** działa jak laserowa, tylko zamiast jednego lasera z lustrem —
  nieruchoma listwa diod LED.

### Przykład: którą drukarkę wybrać

1. Magazyn drukuje trwałe etykiety z kodami kreskowymi →
   **termotransferowa**.
2. Sklep drukuje paragony → **termiczna** (materiał — papier termiczny).
3. Firma drukuje faktury w trzech egzemplarzach przez kopię →
   **igłowa** (tylko uderzenie igły przebija kilka warstw).
4. Druk wzoru na koszulce poliestrowej sublimacją →
   **atrament sublimacyjny**.

### Pułapki na egzaminie

- **Termotransferowa** (etykiety, kody kreskowe) topi **taśmę**;
  **termiczna** — tylko papier termiczny, taśmy nie ma.
- **Taśma barwiąca** — materiał **igłowej**, a nie laserowej.
- **Filament** — w drukarce 3D, nie w ploterze i nie w laserowej.
- W laserowej materiał — **toner**, w atramentowej — **tusz**. „Toner
  do atramentowej” — błędnie.

### Sprawdź się

**1.** Która drukarka drukuje etykiety z kodami kreskowymi, stapiając powłokę taśmy?

<details><summary>Odpowiedź</summary>Termotransferowa.</details>

**2.** Jakie materiały eksploatacyjne używa drukarka 3D?

<details><summary>Odpowiedź</summary>Filament (FDM: PLA, ABS, PETG), żywica światłoutwardzalna (SLA/DLP) lub proszek (SLS).</details>

**3.** Co jest potrzebne do druku na tekstyliach metodą sublimacji?

<details><summary>Odpowiedź</summary>Atrament sublimacyjny.</details>

## Drukarka laserowa — etapy druku

### Prostymi słowami

Drukarka laserowa rysuje stronę elektrycznością statyczną. Bęben jest
ładunkiem naelektryzowany, laser „ściera” ładunek tam, gdzie ma być
tekst, toner — drobny naładowany proszek — przykleja się tylko w tych
miejscach, potem przechodzi na papier i jest wypiekany gorącymi wałkami.
To podobne do balonika potartego o włosy, który przyciąga drobne
skrawki papieru.

### Sześć etapów

1. **Czyszczenie** (oczyszczanie) — z bębna usuwa się resztki tonera
   (rakel) i ładunek (lampa/rozładowanie). Bęben przygotowuje się do
   nowej strony, inaczej resztki starego obrazu trafią na nowy.
2. **Ładowanie** (naelektryzowanie) — **wałek ładujący / korona**
   ładuje **bęben światłoczuły (OPC)** równomiernie (≈ −600 V).
   „Światłoczuły” — czuły na światło: tam, gdzie padnie światło,
   ładunek zniknie.
3. **Naświetlanie** (zapis) — **laser** przez **lustro wieloboczne
   (polygon) i soczewki** zdejmuje ładunek w miejscach obrazu →
   obraz utajony. Obracające się wieloboczne lustro „rozwija”
   wiązkę na całą szerokość bębna.
4. **Wywoływanie** — **wałek magnetyczny (wywołujący)** przenosi toner
   na rozładowane obszary bębna. Teraz obraz jest „wywołany” —
   widoczny proszkiem.
5. **Przenoszenie (transfer)** — **wałek transferowy / korona**
   przyciąga toner z bębna na papier: papier dostaje ładunek
   przeciwnego znaku.
6. **Utrwalanie** — **fuser (zespół utrwalający): rozgrzane wałki**
   (~180–200 °C) + nacisk wtapiają toner w papier. Dlatego strona
   wychodzi ciepła.

Kolejność dla jednej strony (tak często dają w teście):

```
ładowanie -> naświetlanie
-> wywoływanie -> przenoszenie
-> utrwalanie -> czyszczenie
```

Czyszczenie można też postawić pierwszym — to zamknięty cykl:
oczyszczenie po jednej stronie = przygotowanie do następnej.

### Kolor, kartridże i obsługa

- Kolorowa laserowa: 4 tonery **CMYK** (+ często 4 bębny / pas
  przenoszenia). Materiał — **kartridż z tonerem**.
  CMYK = Cyan, Magenta, Yellow, Key (czarny).
- Bywa **bęben zintegrowany z tonerem** (kartridż „wszystko w jednym”).
- Po zatankowaniu tonera druk nie idzie → **nie wymieniono chipa
  zliczającego** na kartridżu: chip „liczy” strony i po zatankowaniu
  wciąż zgłasza drukarce, że kartridż jest pusty.
- Obsługa **tylko laserowej**: **czyszczenie luster i soczewek**
  (optyka lasera). W atramentowej nie ma ani lasera, ani luster.
- Środki ochrony przy czyszczeniu laserowej (wyłączonej):
  **rękawice ochronne** (+ maska — toner jest drobnoziarnisty, nie
  wolno go wdychać).

### Usterki drukarki laserowej

Logika szukania: wada **powtarza się w równych odstępach** → winny jest
obracający się wałek lub bęben (odstęp = obwód jego walca). Toner
**zabiera się palcem** → nie zadziałało nagrzewanie (fuser). Druk
**blady wszędzie** → mało tonera.

| Objaw | Przyczyna / działanie |
|---|---|
| Jasne i ciemne obszary, ciągłość przerwana | **wymienić bęben światłoczuły** |
| **Podłużne paski, powtarzające się artefakty** (co obwód wałka) | **bęben** (lub wałek o tej samej średnicy) |
| Nierównomierne podawanie tonera na bęben | **wałek magnetyczny** |
| Toner się rozmazuje, schodzi palcem | **fuser (utrwalacz)** — nagrzewanie |
| Blade wydruki, nierównomierne pokrycie | **kończy się toner** (niski poziom) |
| „Duch” (ghosting) — powtórzenie obrazu | bęben / czyszczenie |
| `PAPER JAM` | **najpierw znaleźć miejsce zacięcia** papieru, ostrożnie wyciągnąć |
| Czysta kartka | brak tonera, niezdjęta taśma ochronna, uszkodzony laser/korotron |

### Przykład: po wadze znaleźć część

Plama powtarza się na kartce co ~94 mm. Obwód bębna o średnicy 30 mm:
π × 30 ≈ 94 mm. Zgadza się z bębnem → **wymienić bęben
światłoczuły**.

Drugi przypadek: nowy kartridż, a tekst po wydruku rozmazuje się
palcem → toner nie jest wtapiany → **fuser**.

### Pułapki na egzaminie

- Utrwalanie wykonują **rozgrzane wałki (fuser)**, a nie laser i nie
  korotron.
- Jasne/ciemne obszary, powtarzające się wady → **bęben światłoczuły**;
  nierównomierny toner → **wałek magnetyczny**.
- Blady wydruk → **kończy się toner**, a nie kabel lub sterownik.
- Zatankowano, a drukarka „widzi pusty” → **chip zliczający**.
- PAPER JAM: najpierw znaleźć miejsce zacięcia, nie ciągnąć papieru na
  siłę.
- Czyszczenie luster i soczewek — tylko w **laserowej**.

### Sprawdź się

**1.** Który etap następuje po naświetlaniu?

<details><summary>Odpowiedź</summary>Wywoływanie — wałek magnetyczny przenosi toner na bęben.</details>

**2.** Toner zabiera się palcem z gotowej strony. Co jest uszkodzone?

<details><summary>Odpowiedź</summary>Fuser (zespół utrwalający, utrwalacz) — nie grzeje.</details>

**3.** Jakie środki ochrony przy czyszczeniu drukarki laserowej?

<details><summary>Odpowiedź</summary>Rękawice ochronne (i maska), drukarka wyłączona.</details>

## Drukarka atramentowa

### Prostymi słowami

Drukarka atramentowa „pryska” na papier mikroskopijnymi kroplami tuszu
przez setki maleńkich otworów — dysz (dysze). Jeśli drukarka długo
stoi, tusz w dyszach zasycha, jak flamaster bez nasadki — stąd paski i
brakujące kolory. Dlatego atramentowa ma funkcję czyszczenia głowicy.

### Jak wylatuje kropla

- **Termiczna (bubble jet)** — HP, Canon: grzałka odparowuje tusz →
  bąbelek wypycha kroplę.
- **Piezoelektryczna** — Epson: piezoelement odkształca się i wyciska
  kroplę. Piezoelement to kryształ, który wygięwa się pod napięciem.

### Głowica i obsługa

- **Głowica drukująca** = wiele **dysz** (zespół dysz) — w kasecie lub
  na stałe w drukarce. Jeśli w pytaniu „głowica składa się z wielu
  dysz” — to atramentowa.
- Obsługa **tylko atramentowej**: **czyszczenie głowicy**, czyszczenie
  **zespołu czyszczącego głowice** (postojówka — miejsce, gdzie głowica
  „parkuje” i zamyka się przed wysychaniem), wyrównanie (kalibracja)
  głowic.
- Zestaw do napełniania: **strzykawka z tuszem (fluid/tusz), igła,
  rękawice** → kasety atramentowej.
- Druk „naprasowanki” na koszulkę → **papier transferowy
  (termotransferowy)** do drukarki atramentowej: drukuje się na nim,
  potem przenosi żelazkiem na tkaninę.
- Długi postój: kasety przechowywać w **specjalnych pudełkach,
  wykluczających zasychanie dysz**.

### Usterki atramentowej

| Objaw | Działanie |
|---|---|
| Paski (smugi), nieprawidłowe/brakujące kolory | **czyszczenie głowicy drukującej** (+ sprawdzenie dysz) |
| Smugi, kropki, kleksy, plamy | **wyczyścić i wyrównać lub wymienić pojemniki z tuszem** |
| Zaschnięte dysze | czyszczenie, wymiana kasety |

### Przykład: po wakacjach

Drukarka stała dwa miesiące, na wydruku brakuje koloru niebieskiego i
są białe poziome paski. Dysze zaschły → uruchomić **czyszczenie
głowicy** z programu drukarki, wydrukować test dysz; nie pomogło —
wymienić kasetę.

### Pułapki na egzaminie

- Głowica z wielu dysz → **atramentowa**, a nie laserowa.
- Paski w atramentowej leczy się **czyszczeniem głowicy**, a nie
  wymianą bębna (bębna w atramentowej nie ma).
- Strzykawka, igła, tusz — zestaw do **atramentowej**, a nie do tonera.
- Termiczna (bubble jet) — HP, Canon; piezo — Epson.

### Sprawdź się

**1.** Która firma używa technologii piezoelektrycznej?

<details><summary>Odpowiedź</summary>Epson.</details>

**2.** Na wydruku brakuje jednego koloru i widać paski. Co zrobić najpierw?

<details><summary>Odpowiedź</summary>Czyszczenie głowicy drukującej (i sprawdzić dysze).</details>

**3.** Na jakim papierze drukuje się „naprasowanki” na drukarce atramentowej?

<details><summary>Odpowiedź</summary>Papier transferowy (termotransferowy).</details>

## Drukarka igłowa

### Prostymi słowami

Drukarka igłowa działa jak maszyna do pisania: małe igły uderzają w
taśmę barwiącą i na papierze zostają kropki. Jest głośna i wolna, za to
uderzenie przebija kilka warstw papieru — dlatego wciąż używa się jej do
faktur i formularzy z kopiami.

### Fakty z wyjaśnieniami

- Głowica z **9 lub 24 igłami**; druk przez **taśmę barwiącą**. Im
  więcej igieł, tym wyższa jakość.
- **Traktor** (podajnik traktorowy) — podawanie **perforowanego
  papieru ciągłego**: zębate koła łapią otworki na krawędziach arkusza.
- Druk **kopii przez kopię** (formularze wielowarstwowe, faktury) —
  jedyny typ drukarki, który to potrafi.
- Główna czynność eksploatacyjna — **wymiana kasety z taśmą**.
- Interfejs klasycznie **LPT (Centronics)**. Jeśli współczesny
  komputer nie ma LPT — potrzebny adapter USB na LPT.

### Przykład: wybrać drukarkę dla magazynu

Trzeba drukować fakturę od razu w 3 egzemplarzach na formularzu z
kopią, papier — ciągła perforowana taśma. Potrzebna **igłowa** z
**traktorem**; materiał — **kaseta z taśmą barwiącą**.

### Pułapki na egzaminie

- **Traktor** → igłowa (a nie laserowa).
- **Taśma barwiąca** → igłowa; w termotransferowej też jest taśma,
  ale ona się topi, a nie jest uderzana igłami.
- Materiał igłowej — **nie toner i nie tusz**.

### Sprawdź się

**1.** Ile igieł ma zwykle głowica drukarki igłowej?

<details><summary>Odpowiedź</summary>9 lub 24.</details>

**2.** Jak nazywa się mechanizm podawania perforowanego papieru?

<details><summary>Odpowiedź</summary>Traktor (podajnik traktorowy).</details>

## Plotery

### Prostymi słowami

Ploter — urządzenie do dużych formatów: rysunki techniczne, plakaty,
naklejki. Jedne plotery rysują (piórem lub tuszem), inne tną (nożem
lub laserem), jeszcze inne frezują. Po materiale eksploatacyjnym łatwo
poznać, co robi ploter.

### Rodzaje ploterów

| Ploter | Zastosowanie | Materiał |
|---|---|---|
| **tnący** | cięcie folii, **wykroje odzieży** | noże |
| **laserowy** | **cięcie i grawerowanie** drewna, szkła, metalu | — (laser) |
| **solwentowy** | wielkoformatowy druk **odporny na czynniki zewnętrzne** (reklama zewnętrzna) | **farba na bazie rozpuszczalników** |
| atramentowy / pisakowy | rysunki CAD | tusz / pisaki |
| frezujący | frezowanie | frezy |

- Solwentowy: tusz na rozpuszczalniku wżera się w folię i nie zmywa go
  deszcz — dlatego reklama zewnętrzna.
- Urządzenie do **wycinania, druku i frezowania** — ploter.
- **Filament** w ploterach się nie używa (to 3D).

### Przykład

Agencja reklamowa drukuje baner, który pół roku będzie wisiał na
ulicy → **ploter solwentowy**, materiał —
**farba na bazie rozpuszczalników**.

### Pułapki na egzaminie

- Ploter solwentowy — **farba na bazie rozpuszczalników**, a nie
  filament i nie toner.
- Cięcie wykrojów odzieży — **tnący**; grawerowanie na szkle —
  **laserowy**.
- Filament — tylko 3D.

### Sprawdź się

**1.** Który ploter nadaje się do grawerowania w drewnie?

<details><summary>Odpowiedź</summary>Ploter laserowy.</details>

**2.** Czy ploter potrzebuje filamentu?

<details><summary>Odpowiedź</summary>Nie, filament używany jest w drukarkach 3D.</details>

## Parametry i języki drukarek

### Prostymi słowami

Parametry odpowiadają na pytania „jak ostro?” (DPI), „jak szybko?”
(PPM) i „ile wytrzyma?” (obciążenie miesięczne). Język drukarki — to
to, w jakim „języku” komputer opisuje stronę drukarce.

### Parametry

- **DPI** (dots per inch) — rozdzielczość: ile punktów na cal.
  1 cal = 2,54 cm.
- **PPM** (pages per minute) — szybkość.
- Obciążenie miesięczne (duty cycle) — ile stron miesięcznie drukarka
  wytrzymuje bez szkody.
- Czas wydruku pierwszej strony — czas do wyjścia pierwszej strony
  (drukarka musi się nagrzać).

### Języki

- Języki: **PCL** (HP), **PostScript** — **niezależny od urządzenia i
  systemu**, standard poligrafii; GDI (host-based).
- PostScript opisuje stronę jako figury i czcionki, dlatego wygląda
  tak samo na każdym urządzeniu.
- GDI (host-based) — stronę w całości przygotowuje komputer, a
  drukarka tylko drukuje punkty; takie drukarki są tańsze, ale zależą
  od sterownika Windows.

### Obliczenia

- Czas druku: `t = liczba stron / PPM`. 60 str. przy 20 ppm → **3 min**.
- Piksele skanu/wydruku: `px = cale × DPI`. A4 (8,27 × 11,69") przy
  300 dpi → 2481 × 3507 px.
- Objętość nieskompresowanego skanu: `px_szer × px_wys × (bity/8)`.
  2481 × 3507 × 3 B (24 bity) ≈ 26 MB.
- 1 cal = 2,54 cm.

```
A4 = 21 × 29,7 cm
   = 8,27 × 11,69 cala
8,27 × 300  ≈ 2481 px
11,69 × 300 ≈ 3507 px
2481 × 3507 × 3 B ≈ 26 MB
```

### Przykład: czas i rozmiar

Raport na 45 stron, drukarka 15 ppm → 45 / 15 = **3 min**.
Zdjęcie 10 × 15 cm, skan 600 dpi: 10 cm = 3,94", 15 cm = 5,91" →
3,94 × 600 ≈ 2362 px i 5,91 × 600 ≈ 3543 px.

### Pułapki na egzaminie

- PPM — szybkość, DPI — rozdzielczość; nie odwrotnie.
- **PostScript** niezależny od urządzenia i systemu; PCL — język HP.
- W obliczeniach zamieniaj centymetry na cale: dzielić przez 2,54.
- Rozmiar skanu: bity dzielimy przez 8, by dostać bajty.

### Sprawdź się

**1.** Ile minut drukuje się 100 stron na drukarce 25 ppm?

<details><summary>Odpowiedź</summary>100 / 25 = 4 minuty.</details>

**2.** Który język opisu strony jest niezależny od urządzenia i systemu?

<details><summary>Odpowiedź</summary>PostScript.</details>

## Podłączanie i konfiguracja w Windows

### Prostymi słowami

Drukarkę można podłączyć bezpośrednio (USB), przez sieć (kabel RJ45
lub Wi-Fi) albo przez serwer wydruku. W Windows drukarka ma dwa różne
okna: **Właściwości drukarki** — ustawienia samej drukarki (port,
uprawnienia, harmonogram) i **Preferencje drukowania** — jak drukować
dokument (orientacja, kolor, jakość). W testach często pytają, w
którym z nich co się znajduje.

### Sposoby podłączenia

- Interfejsy: USB, LPT, Ethernet (**RJ45**), Wi-Fi, Bluetooth.
  Drukarka 3D — USB, SD, **RJ45**.
- Drukarka bez karty sieciowej do sieci przewodowej → **serwer wydruku
  z USB i RJ45**: drukarka do USB serwera, serwer — do sieci.
- Drukarka Wi-Fi dla laptopa Win 7+ → port **WSD** (Web Services for
  Devices).
- Drukarka Wi-Fi ↔ komputer bez Wi-Fi, ale z USB → **adapter Wi-Fi USB
  (karta sieciowa Wi-Fi USB)**.
- **Druk do pliku**: port **FILE:**, wynik z rozszerzeniem **.prn**.
- Drukarka ze statycznym IP 172.16.0.101/24 → komputer w tej samej
  sieci, np. **172.16.0.100**. Maska /24 oznacza: pierwsze trzy liczby
  adresu (172.16.0) muszą się zgadzać.
- Linux: **CUPS** (port 631); udostępnianie dla Windows — **Samba**
  (demon **smbd**).

### Gdzie co się konfiguruje

- **Właściwości drukarki**:
  - karta **Ogólne** → **strona testowa**;
  - **Porty** → zmiana portu;
  - **Zaawansowane** → **czas dostępności drukarki** (godziny pracy),
    priorytet, sterownik;
  - **Zabezpieczenia** → uprawnienia: **Drukuj**, Zarządzaj
    dokumentami, Zarządzaj drukarką.
- **Preferencje drukowania** → orientacja, stron na arkusz, kolor,
  jakość.
- Grupa może tylko „Zarządzaj dokumentami”, ale nie drukuje → dać
  uprawnienie **Drukuj**. „Zarządzaj dokumentami” pozwala tylko
  zarządzać kolejką (wstrzymywać, usuwać zadania), ale nie drukować.

### Przykład: skonfigurować drukarkę dla klasy

Zadanie: uczniowie drukują tylko od 8:00 do 15:00, grupa „Uczniowie”
ma drukować.

1. Właściwości drukarki → **Zaawansowane** → „Dostępna od 8:00 do 15:00”.
2. **Zabezpieczenia** → grupa Uczniowie → uprawnienie **Drukuj**.
3. Sprawdzenie: **Ogólne** → **Drukuj stronę testową**.

### Pułapki na egzaminie

- Orientacja, stron na arkusz → **Preferencje drukowania**, a nie
  Właściwości.
- Czas dostępności → **Zaawansowane** we Właściwościach, a nie
  Zabezpieczenia.
- Druk do pliku → port **FILE:**, rozszerzenie **.prn** (nie .pdf).
- Drukarka bez karty sieciowej → **serwer wydruku**, a nie
  przełącznik.
- IP drukarki i komputera muszą być w **jednej** sieci.

### Sprawdź się

**1.** Na jakiej karcie wydrukować stronę testową?

<details><summary>Odpowiedź</summary>Właściwości drukarki → Ogólne → strona testowa.</details>

**2.** Jaki port wybrać, by zapisać wydruk do pliku?

<details><summary>Odpowiedź</summary>FILE: — powstanie plik .prn.</details>

**3.** Drukarka 192.168.5.20/24. Czy pasuje komputer 192.168.6.20/24?

<details><summary>Odpowiedź</summary>Nie: trzecia liczba się różni, to inna sieć. Trzeba np. 192.168.5.21.</details>

## Skanery

### Prostymi słowami

Skaner — „aparat fotograficzny dla papieru”: lampa oświetla dokument
wiersz po wierszu, czujnik mierzy, ile światła odbija się od każdego
punktu, i z tego powstaje obraz. Im drobniejsze punkty, które czujnik
potrafi rozróżnić, tym wyższa rzeczywista (optyczna) rozdzielczość.

### Typy skanerów

| Typ | Cechy |
|---|---|
| **Płaski (flatbed)** | **CCD** (lampa + lustra + obiektyw) lub **CIS** (oświetlenie — **grupa trójkolorowych LED RGB**, czujnik dociśnięty do szyby) |
| Z podajnikiem (ADF) / sheet-fed | **nie kłaść kartek ze spinaczami** |
| **Bębnowy** | **fotopowielacze (PMT)** — najwyższa jakość, poligrafia |
| Ręczny | ręczny; z baterią i kartą pamięci — najpierw je włożyć |
| 3D, kody kreskowe, biometryczny | |

- **CCD** — światło idzie przez układ luster i obiektyw na czujnik;
  dobrze skanuje nawet lekko uniesione przedmioty (książka).
- **CIS** — cienki czujnik bezpośrednio pod szybą, światło od
  trójkolorowych diod LED RGB; skaner cieńszy i tańszy.
- **Bębnowy** — oryginał mocuje się na obracającym bębnie,
  fotopowielacze są bardzo czułe — dla poligrafii.
- ADF — automatyczny podajnik: spinacz może porysować szybę i
  uszkodzić mechanizm.

### Parametry i funkcje

- **Rozdzielczość optyczna** (rzeczywista, ppi/dpi) — parametr
  **skanera**; **interpolowana** — programowo „doliczona” →
  schodki na ukośnych krawędziach. Program zgaduje pośrednie punkty,
  nowych szczegółów nie dodaje.
- Głębia kolorów (bity), zakres gęstości (Dmax) — jak ciemne miejsca
  skaner jeszcze rozróżnia.
- **TWAIN** — standard połączenia **skaner ↔ program graficzny**;
  WIA (Windows).
- **OCR** — rozpoznawanie tekstu: skan → **edytowalny dokument
  tekstowy**.
- **Odrastrowanie (descreening)** — usuwa **muarę (mora)** przy
  skanowaniu druku czasopism. Obraz w czasopiśmie składa się z punktów
  rastra; ich siatka „spiera się” z siatką czujnika i powstają
  faliste wzory.
- **Kalibracja skanera** — usuwa różnice kolorów skan ↔ oryginał.

### Obsługa skanera

- Regularnie czyścić **szybę i pokrywę dociskową** (płyta dociskowa).
- Środek nakładać **na ściereczkę**, a **nie lać aceton/alkohol
  wprost na szybę**: ciecz spłynie pod szybę na optykę.
- Bez spinaczy w podajniku automatycznym.

### Przykład: zeskanować czasopismo i edytować tekst

1. Na skanie zdjęcia z czasopisma faliste wzory → włączyć
   **odrastrowanie**.
2. Trzeba edytować artykuł w Word → **OCR**.
3. Kolory na skanie różnią się od oryginału → **kalibracja skanera**.

### Pułapki na egzaminie

- Skaner bębnowy — **fotopowielacze**; CIS — **trójkolorowe LED**.
- Muara → **odrastrowanie**, a nie OCR i nie kalibracja.
- Schodki na krawędziach — cecha **interpolowanej** rozdzielczości.
- TWAIN — połączenie skanera z programem, a nie format pliku.
- Aceton wprost na szybę — źle; środek — na ściereczkę.

### Sprawdź się

**1.** Co robi OCR?

<details><summary>Odpowiedź</summary>Rozpoznaje tekst: skan zamienia się w edytowalny dokument tekstowy.</details>

**2.** Jakie oświetlenie ma czujnik CIS?

<details><summary>Odpowiedź</summary>Grupa trójkolorowych diod LED RGB.</details>

**3.** Która rozdzielczość jest rzeczywistym parametrem skanera: optyczna czy interpolowana?

<details><summary>Odpowiedź</summary>Optyczna (rozdzielczość optyczna).</details>

## Czyszczenie sprzętu

### Prostymi słowami

Dla każdej powierzchni — swój środek: tworzywo i ekran można zniszczyć
agresywną chemią, a kurzu wewnątrz nie wolno wycierać mokrą szmatką.
Zasada: najpierw wyłączyć, potem dobrać łagodny środek do materiału.

### Czym czyścić

- Obudowa i wyświetlacz fotodrukarki: **wilgotna ściereczka + pianka do
  tworzyw**.
- Kurz wewnątrz: **sprężone powietrze w aerozolu z wydłużoną rurką** —
  rurka pozwala sięgnąć wąskie miejsca bez rozbierania urządzenia.
- Optyka: **izopropanol** — szybko odparowuje i nie zostawia smug.
- Łożyska/prowadnice: **smar syntetyczny**.

### Przykład

Fotodrukarka w kurzu z zewnątrz i wewnątrz, głowica jeździ ciężko.
Na zewnątrz — ściereczka z pianką do tworzyw; wewnątrz — sprężone
powietrze; prowadnicę głowicy — nasmarować smarem syntetycznym.

### Pułapki na egzaminie

- Kurzu wewnątrz nie usuwa się odkurzaczem ze szczotką ani mokrą
  szmatką — odpowiedź **sprężone powietrze**.
- Prowadnice smaruje się **smarem syntetycznym**, a nie olejem
  spożywczym i nie WD-40.
- Do optyki — izopropanol, a nie aceton.

### Sprawdź się

**1.** Czym usunąć kurz wewnątrz drukarki?

<details><summary>Odpowiedź</summary>Sprężonym powietrzem w aerozolu z wydłużoną rurką.</details>

**2.** Czym smaruje się prowadnice?

<details><summary>Odpowiedź</summary>Smar syntetyczny.</details>

## Częste pułapki na egzaminie

### Prostymi słowami

Podsumowanie najczęstszych błędów dotyczących drukarek i skanerów.
Przejdź po liście i dla każdego punktu powiedz sobie „dlaczego”. Jeśli
nie wychodzi — wróć do właściwej sekcji.

### Podsumowanie

- Kolejność lasera: **ładowanie → naświetlanie → wywoływanie →
  przenoszenie → utrwalanie → czyszczenie**; utrwalanie —
  **rozgrzane wałki (fuser)**.
- Jasne/ciemne obszary, paski, powtarzające się wady → **bęben
  światłoczuły**; nierównomierny toner → **wałek magnetyczny**.
- Blady wydruk laserowej → **kończy się toner**, a nie kabel/sterownik.
- Głowica z wielu dysz → **atramentowa**; **traktor** → igłowa;
  **taśma barwiąca** → igłowa.
- **Termotransferowa** (etykiety, kody kreskowe) topi taśmę;
  **termiczna** — tylko papier termiczny.
- Czyszczenie luster i soczewek — **tylko laserowa**; czyszczenie
  głowicy — **tylko atramentowa**.
- 3D: **filament** lub **żywica światłoutwardzalna**; ploter
  solwentowy — **farba na bazie rozpuszczalników**; tekstylia —
  **atrament sublimacyjny**.
- **PostScript** — niezależny od urządzenia i systemu; druk do pliku →
  **.prn**, port FILE.
- Skaner bębnowy — **fotopowielacze**; CIS — **trójkolorowe LED**;
  muara → **odrastrowanie**.
- Orientacja/stron na arkusz → **Preferencje drukowania**; czas
  dostępności → **Zaawansowane** we Właściwościach.

### Sprawdź się

**1.** Który etap druku laserowego następuje zaraz po ładowaniu?

<details><summary>Odpowiedź</summary>Naświetlanie — laser zdejmuje ładunek w miejscach obrazu.</details>

**2.** Którą drukarką wydrukować fakturę z kopiami przez kopię?

<details><summary>Odpowiedź</summary>Igłowa.</details>

**3.** Gdzie w Windows ustawić godziny, kiedy drukarka jest dostępna?

<details><summary>Odpowiedź</summary>Właściwości drukarki → Zaawansowane.</details>
