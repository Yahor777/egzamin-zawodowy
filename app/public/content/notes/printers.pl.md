# Drukarki i skanery
## Przegląd typów drukarek
### Prostymi słowami
Każdy typ nanosi barwnik inaczej — zasada działania = materiał eksploatacyjny.
### Tabela typów
| Typ | Zasada | Materiał eksploatacyjny |
|---|---|---|
| **laserowa** | elektrostatyka + laser + utrwalanie termiczne | **toner** (kartridż), bęben, fuser |
| LED | jak laserowa, listwa LED zamiast lasera | toner |
| **atramentowa** | krople tuszu z **dysz** głowicy | **tusz** (atrament), kasety |
| żelowa (GelSprinter) | atramentowa, lepkie tusze żelowe | kasety z żelem |
| **igłowa** | igły uderzają w **taśmę barwiącą** | **taśma barwiąca** (kaseta) |
| termiczna | nagrzewa **papier termiczny** (paragony) | papier termiczny |
| **termotransferowa** | **topi powłokę taśmy** | taśma (ribbon) — **etykiety, kody kreskowe** |
| sublimacyjna | barwnik z taśmy odparowuje i wnika w nośnik | taśma CMY(O), **atrament sublimacyjny** |
| solid ink | stopiony wosk | kostki wosku |
| drukarka 3D | budowa warstwa po warstwie | **filament** (FDM: PLA, ABS, PETG), **żywica światłoutwardzalna** (SLA/DLP), proszek (SLS) |
| ploter | duży format: pióro/atrament/cięcie | patrz niżej |
### Jak rozróżnić podobne typy
- **Termiczna vs termotransferowa.** Termiczna: nagrzewa **papier termiczny** (ciemnieje, blaknie); termotransferowa: topi **taśmę (ribbon)** na etykiecie → trwałe **etykiety i kody kreskowe**.
- **Sublimacyjna** — barwnik z taśmy gazem wnika w materiał (zdjęcia, tekstylia) — **atrament sublimacyjny**.
- **Drukarka 3D**: FDM — topi **filament** (PLA, ABS, PETG); SLA/DLP — **żywica światłoutwardzalna**; SLS — spieka proszek.
- **LED** — nieruchoma listwa diod zamiast lasera z lustrem.
### Przykład: którą drukarkę wybrać
1. Trwałe etykiety z kodami → **termotransferowa**.
2. Paragony → **termiczna**.
3. Faktury w 3 egz. przez kopię → **igłowa** (tylko igła przebija warstwy).
4. Wzór na koszulce sublimacją → **atrament sublimacyjny**.
### Pułapki na egzaminie
- **Termotransferowa** topi **taśmę** (etykiety, kody kreskowe); **termiczna** — tylko **papieru termicznego**, taśmy nie ma.
- **Taśma barwiąca** — materiał **igłowej**, a nie laserowej.
- **Filament** — drukarka 3D, nie ploter i nie laserowa.
- Laserowa — **toner**, atramentowa — **tusz**; „toner do atramentowej” — błąd.
### Sprawdź się
**1.** Która drukarka drukuje etykiety z kodami kreskowymi, stapiając powłokę taśmy?
<details><summary>Odpowiedź</summary>Termotransferowa.</details>

**2.** Jakie materiały eksploatacyjne używa drukarka 3D?
<details><summary>Odpowiedź</summary>Filament (FDM: PLA, ABS, PETG), żywica światłoutwardzalna (SLA/DLP) lub proszek (SLS).</details>

**3.** Co jest potrzebne do druku na tekstyliach metodą sublimacji?
<details><summary>Odpowiedź</summary>Atrament sublimacyjny.</details>

## Drukarka laserowa — etapy druku
### Prostymi słowami
Laser zdejmuje ładunek z bębna, toner przykleja się tam i jest wypiekany gorącymi wałkami.
### Sześć etapów
1. **Czyszczenie** — rakel usuwa resztki tonera, lampa — ładunek; bęben gotowy.
2. **Ładowanie** — **wałek ładujący / korona** ładuje **bęben światłoczuły (OPC)** (≈ −600 V).
3. **Naświetlanie** — **laser** przez **lustro wieloboczne (polygon) i soczewki** zdejmuje ładunek → obraz utajony.
4. **Wywoływanie** — **wałek magnetyczny (wywołujący)** przenosi toner na rozładowane obszary bębna.
5. **Przenoszenie (transfer)** — **wałek transferowy / korona** przyciąga toner z bębna na papier (ładunek przeciwnego znaku).
6. **Utrwalanie** — **fuser (zespół utrwalający): rozgrzane wałki** (~180–200 °C) + nacisk wtapiają toner — strona ciepła.
```
ładowanie -> naświetlanie
-> wywoływanie -> przenoszenie
-> utrwalanie -> czyszczenie
```
Czyszczenie może być pierwszym — zamknięty cykl.
### Kolor, kartridże i obsługa
- Kolorowa: 4 tonery **CMYK** (Cyan, Magenta, Yellow, Key — czarny) + często 4 bębny / pas przenoszenia; **kartridż z tonerem**.
- Bywa **bęben zintegrowany z tonerem**.
- Zatankowano, a „widzi pusty” → **nie wymieniono chipa zliczającego**.
- Obsługa **tylko laserowej**: **czyszczenie luster i soczewek**.
- Ochrona: **rękawice ochronne** + maska (toner drobnoziarnisty), drukarka wyłączona.
### Usterki drukarki laserowej
Wada **powtarza się w równych odstępach** → wałek/bęben (odstęp = obwód). Toner **zabiera się palcem** → fuser. Druk **blady wszędzie** → mało tonera.
| Objaw | Przyczyna / działanie |
|---|---|
| Jasne/ciemne obszary, ciągłość przerwana | **wymienić bęben światłoczuły** |
| **Podłużne paski, powtarzające się artefakty** | **bęben** (lub wałek o tej średnicy — co obwód) |
| Nierównomierne podawanie tonera na bęben | **wałek magnetyczny** |
| Toner rozmazuje się, schodzi palcem | **fuser (utrwalacz)** |
| Blade wydruki, nierównomierne pokrycie | **kończy się toner** |
| „Duch” (ghosting) | bęben / czyszczenie |
| `PAPER JAM` | **najpierw znaleźć miejsce zacięcia**, ostrożnie wyciągnąć |
| Czysta kartka | brak tonera, niezdjęta taśma ochronna, uszkodzony laser/korotron |
### Przykład: po wadze znaleźć część
Plama co ~94 mm → bęben Ø 30 mm (π × 30 ≈ 94) → **wymienić bęben światłoczuły**. Nowy kartridż, tekst schodzi palcem → **fuser**.
### Pułapki na egzaminie
- Utrwalanie — **rozgrzane wałki (fuser)**, nie laser, nie korotron.
- Jasne/ciemne obszary, powtarz. wady → **bęben światłoczuły**; nierównomierny toner → **wałek magnetyczny**.
- Blady wydruk → **kończy się toner**, nie kabel/sterownik.
- Zatankowano, a „widzi pusty” → **chip zliczający**.
- PAPER JAM: najpierw znaleźć miejsce zacięcia, nie ciągnąć na siłę.
- Czyszczenie luster — **tylko laserowa**; głowicy — **tylko atramentowa**.
### Sprawdź się
**1.** Który etap następuje po naświetlaniu?
<details><summary>Odpowiedź</summary>Wywoływanie — wałek magnetyczny przenosi toner na bęben.</details>

**2.** Toner zabiera się palcem z gotowej strony. Co jest uszkodzone?
<details><summary>Odpowiedź</summary>Fuser (zespół utrwalający, utrwalacz) — nie grzeje.</details>

**3.** Jakie środki ochrony przy czyszczeniu drukarki **laserowej**?
<details><summary>Odpowiedź</summary>Rękawice ochronne (i maska), drukarka wyłączona.</details>

## Drukarka atramentowa
### Prostymi słowami
„Pryska” kroplami tuszu przez setki dysz; po postoju tusz zasycha → paski i braki kolorów — stąd czyszczenie głowicy.
### Jak wylatuje kropla
- **Termiczna (bubble jet)** — HP, Canon: grzałka odparowuje tusz → bąbelek.
- **Piezoelektryczna** — Epson: piezoelement (kryształ odkształca się pod napięciem) wyciska kroplę.
### Głowica i obsługa
- **Głowica drukująca** = wiele **dysz** (w kasecie lub na stałe); „głowica z wielu dysz” → atramentowa.
- Obsługa **tylko atramentowej**: **czyszczenie głowicy**, **zespołu czyszczącego głowice** (postojówka — parking), wyrównanie głowic.
- Napełnianie kaset: **strzykawka z tuszem (fluid/tusz), igła, rękawice**.
- „Naprasowanka” → **papier transferowy (termotransferowy)**: druk na nim, potem żelazkiem na tkaninę.
- Długi postój: kasety w **specjalnych pudełkach, wykluczających zasychanie dysz**.
### Usterki atramentowej
| Objaw | Działanie |
|---|---|
| Paski (smugi), nieprawidłowe/brakujące kolory | **czyszczenie głowicy drukującej** (+ sprawdzenie dysz) |
| Smugi, kropki, kleksy, plamy | **wyczyścić i wyrównać lub wymienić pojemniki z tuszem** |
| Zaschnięte dysze | czyszczenie, wymiana kasety |
### Przykład: po wakacjach
2 mies. postoju, brak niebieskiego, paski → zaschnięte dysze → **czyszczenie głowicy** + test dysz; nie pomogło — wymiana kasety.
### Pułapki na egzaminie
- Głowica z wielu dysz → **atramentowa**, nie laserowa.
- Paski leczy **czyszczeniem głowicy**, a nie wymianą bębna (nie ma go).
- Strzykawka, igła, tusz — zestaw do **atramentowej**, nie tonera.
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
Igły uderzają w taśmę barwiącą; głośna i wolna, ale przebija kilka warstw — do faktur z kopiami.
### Fakty z wyjaśnieniami
- Głowica z **9 lub 24 igłami**; druk przez **taśmę barwiącą**; więcej igieł = wyższa jakość.
- **Traktor** (podajnik traktorowy) — podawanie **perforowanego papieru ciągłego** (koła łapią otworki).
- Druk **kopii przez kopię** — jedyny typ.
- Główna czynność — **wymiana kasety z taśmą**.
- Interfejs **LPT (Centronics)**; komputer bez LPT → adapter USB na LPT.
### Przykład: wybrać drukarkę dla magazynu
Faktura w 3 egz. z kopią, perforowana taśma → **igłowa** z **traktorem**; materiał — **kaseta z taśmą barwiącą**.
### Pułapki na egzaminie
- **Traktor** → igłowa.
- **Taśma barwiąca** → igłowa; w termotransferowej taśma się topi, nie jest uderzana.
- Materiał igłowej — **nie toner i nie tusz**.
### Sprawdź się
**1.** Ile igieł ma zwykle głowica drukarki igłowej?
<details><summary>Odpowiedź</summary>9 lub 24.</details>

**2.** Jak nazywa się mechanizm podawania perforowanego papieru?
<details><summary>Odpowiedź</summary>Traktor (podajnik traktorowy).</details>

## Plotery
### Prostymi słowami
Duży format: rysuje (pióro/tusz), tnie (nóż/laser) lub frezuje — po materiale poznasz, co robi.
### Rodzaje ploterów
| Ploter | Zastosowanie | Materiał |
|---|---|---|
| **tnący** | cięcie folii, **wykroje odzieży** | noże |
| **laserowy** | **cięcie i grawerowanie** drewna, szkła, metalu | — (laser) |
| **solwentowy** | druk **odporny na czynniki zewnętrzne** | **farba na bazie rozpuszczalników** |
| atramentowy / pisakowy | rysunki CAD | tusz / pisaki |
| frezujący | frezowanie | frezy |
- Solwentowy: tusz wżera się w folię, deszcz go nie zmywa — reklama zewnętrzna.
- Urządzenie do **wycinania, druku i frezowania** — ploter. **Filament** — tylko 3D.
### Przykład
Baner pół roku na ulicy → **ploter solwentowy** — **farba na bazie rozpuszczalników**.
### Pułapki na egzaminie
- Solwentowy — **farba na bazie rozpuszczalników**, nie filament, nie toner.
- Wykroje odzieży — **tnący**; grawerowanie na szkle — **laserowy**.
- Filament — tylko 3D.
### Sprawdź się
**1.** Który ploter nadaje się do grawerowania w drewnie?
<details><summary>Odpowiedź</summary>Ploter laserowy.</details>

**2.** Czy ploter potrzebuje filamentu?
<details><summary>Odpowiedź</summary>Nie, filament używany jest w drukarkach 3D.</details>

## Parametry i języki drukarek
### Prostymi słowami
„Jak ostro?” — DPI, „jak szybko?” — PPM, „ile wytrzyma?” — obciążenie miesięczne; język — jak komputer opisuje stronę drukarce.
### Parametry
- **DPI** (dots per inch) — rozdzielczość, punktów na cal; 1 cal = 2,54 cm.
- **PPM** (pages per minute) — szybkość.
- Obciążenie miesięczne (duty cycle) — ile stron miesięcznie wytrzymuje.
- Czas pierwszej strony — do jej wyjścia (nagrzewanie).
### Języki
- **PCL** (HP); **PostScript** — **niezależny od urządzenia i systemu**, standard poligrafii; GDI (host-based) — stronę robi komputer, tańsza, zależna od sterownika.
### Obliczenia
- Czas druku: `t = liczba stron / PPM`. 60 str. przy 20 ppm → **3 min**.
- Piksele: `px = cale × DPI`. A4 (8,27 × 11,69") przy 300 dpi → 2481 × 3507 px.
- Objętość skanu: `px_szer × px_wys × (bity/8)`. 2481 × 3507 × 3 B (24 bity) ≈ 26 MB.
- 1 cal = 2,54 cm.
```
A4 = 21 × 29,7 cm
   = 8,27 × 11,69 cala
8,27 × 300  ≈ 2481 px
11,69 × 300 ≈ 3507 px
2481 × 3507 × 3 B ≈ 26 MB
```
### Przykład: czas i rozmiar
45 stron przy 15 ppm → 45/15 = **3 min**. Zdjęcie 10×15 cm @600 dpi: 10 cm = 3,94", 15 cm = 5,91" → 3,94×600 ≈ 2362 px, 5,91×600 ≈ 3543 px.
### Pułapki na egzaminie
- PPM — szybkość, DPI — rozdzielczość; nie odwrotnie.
- **PostScript** niezależny od urządzenia/systemu; PCL — język HP.
- Centymetry → cale: dzielić przez 2,54.
- Rozmiar skanu: bity / 8 = bajty.
### Sprawdź się
**1.** Ile minut drukuje się 100 stron na drukarce 25 ppm?
<details><summary>Odpowiedź</summary>100 / 25 = 4 minuty.</details>

**2.** Który język opisu strony jest niezależny od urządzenia/systemu?
<details><summary>Odpowiedź</summary>PostScript.</details>

## Podłączanie i konfiguracja w Windows
### Prostymi słowami
**Właściwości drukarki** — ustawienia (port, uprawnienia, harmonogram); **Preferencje drukowania** — jak drukować (orientacja, kolor, jakość).
### Sposoby podłączenia
- Interfejsy: USB, LPT, Ethernet (**RJ45**), Wi-Fi, Bluetooth. Drukarka 3D — USB, SD, **RJ45**.
- Drukarka bez karty sieciowej → **serwer wydruku z USB i RJ45**: drukarka do USB serwera, serwer do sieci.
- Drukarka Wi-Fi dla laptopa Win 7+ → port **WSD** (Web Services for Devices).
- Drukarka Wi-Fi ↔ komputer bez Wi-Fi, z USB → **adapter Wi-Fi USB (karta sieciowa Wi-Fi USB)**.
- **Druk do pliku**: port **FILE:**, wynik **.prn**.
- Drukarka 172.16.0.101/24 → komputer w tej sieci, np. **172.16.0.100**; /24 = pierwsze trzy liczby (172.16.0) zgodne.
- Linux: **CUPS** (port 631); udostępnianie dla Windows — **Samba** (demon **smbd**).
### Gdzie co się konfiguruje
- **Właściwości drukarki**: **Ogólne** → **strona testowa**; **Porty** → port; **Zaawansowane** → **czas dostępności drukarki**, priorytet; **Zabezpieczenia** → **Drukuj** / Zarządzaj dokumentami / Zarządzaj drukarką.
- **Preferencje drukowania** → orientacja, stron na arkusz, kolor, jakość.
- „Zarządzaj dokumentami” zarządza kolejką (wstrzymywać, usuwać zadania), nie drukuje → dać **Drukuj**.
### Przykład: skonfigurować drukarkę dla klasy
Uczniowie drukują 8:00–15:00:
1. **Zaawansowane** → „Dostępna od 8:00 do 15:00”.
2. **Zabezpieczenia** → grupa Uczniowie → **Drukuj**.
3. Sprawdzenie: **Ogólne** → **Drukuj stronę testową**.
### Pułapki na egzaminie
- Orientacja, stron na arkusz → **Preferencje drukowania**, a nie Właściwości.
- Czas dostępności → **Zaawansowane**, a nie Zabezpieczenia.
- Druk do pliku → port **FILE:**, **.prn**.
- Drukarka bez karty sieciowej → **serwer wydruku**, a nie przełącznik.
- IP drukarki i komputera w **jednej** sieci.
### Sprawdź się
**1.** Na jakiej karcie wydrukować stronę testową?
<details><summary>Odpowiedź</summary>Właściwości → Ogólne → strona testowa.</details>

**2.** Jaki port wybrać, by zapisać wydruk do pliku?
<details><summary>Odpowiedź</summary>FILE: — powstanie plik .prn.</details>

**3.** Drukarka 192.168.5.20/24. Czy pasuje komputer 192.168.6.20/24?
<details><summary>Odpowiedź</summary>Nie: trzecia liczba się różni, to inna sieć. Trzeba np. 192.168.5.21.</details>

## Skanery
### Prostymi słowami
Lampa oświetla dokument wierszami, czujnik mierzy odbite światło → obraz.
### Typy skanerów
| Typ | Cechy |
|---|---|
| **Płaski (flatbed)** | **CCD** (lampa + lustra + obiektyw) lub **CIS** (**grupa trójkolorowych LED RGB**, czujnik przy szybie) |
| Z podajnikiem (ADF) / sheet-fed | **nie kłaść kartek ze spinaczami** |
| **Bębnowy** | **fotopowielacze (PMT)** — najwyższa jakość, poligrafia |
| Ręczny | z baterią i kartą pamięci — najpierw je włożyć |
| 3D, kody kreskowe, biometryczny | |
- **CCD** — światło przez lustra i obiektyw; skanuje lekko uniesione przedmioty (książka).
- **CIS** — czujnik pod szybą, LED RGB; cieńszy i tańszy.
- **Bębnowy** — oryginał na obracającym bębnie, PMT bardzo czułe.
- ADF: spinacz porysuje szybę i uszkodzi mechanizm.
### Parametry i funkcje
- **Rozdzielczość optyczna** (ppi/dpi) — rzeczywisty parametr **skanera**; **interpolowana** — „doliczona” → schodki na ukośnych krawędziach, nic nie dodaje.
- Głębia kolorów (bity), zakres gęstości (Dmax) — jak ciemne miejsca rozróżnia.
- **TWAIN** — standard **skaner ↔ program graficzny**; WIA (Windows).
- **OCR** — rozpoznawanie tekstu: skan → **edytowalny dokument tekstowy**.
- **Odrastrowanie (descreening)** — usuwa **muarę (mora)** przy skanowaniu druku (raster vs siatka czujnika → faliste wzory).
- **Kalibracja skanera** — usuwa różnice kolorów skan ↔ oryginał.
### Obsługa skanera
- Czyścić **szybę i pokrywę dociskową** (płyta dociskowa).
- Środek **na ściereczkę**, **nie lać aceton/alkohol wprost na szybę** — spłynie na optykę.
- Bez spinaczy w podajniku automatycznym.
### Przykład: zeskanować czasopismo i edytować tekst
1. Faliste wzory → **odrastrowanie**.
2. Edycja artykułu w Word → **OCR**.
3. Kolory różnią się od oryginału → **kalibracja skanera**.
### Pułapki na egzaminie
- Bębnowy — **fotopowielacze**; CIS — **trójkolorowe LED**.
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
Każda powierzchnia ma swój środek; najpierw wyłączyć, potem łagodny środek do materiału.
### Czym czyścić
- Obudowa i wyświetlacz fotodrukarki: **wilgotna ściereczka + pianka do tworzyw**.
- Kurz wewnątrz: **sprężone powietrze w aerozolu z wydłużoną rurką** (wąskie miejsca bez rozbierania).
- Optyka: **izopropanol** — odparowuje, nie zostawia smug.
- Łożyska/prowadnice: **smar syntetyczny**.
### Przykład
Fotodrukarka w kurzu, głowica jeździ ciężko: zewnątrz — pianka; wewnątrz — sprężone powietrze; prowadnicę — nasmarować **smarem syntetycznym**.
### Pułapki na egzaminie
- Kurz wewnątrz — nie odkurzacz ze szczotką i nie mokra szmatka → **sprężone powietrze**.
- Prowadnice — **smar syntetyczny**, a nie olej spożywczy i nie WD-40.
- Do optyki — izopropanol, a nie aceton.
### Sprawdź się
**1.** Czym usunąć kurz wewnątrz drukarki?
<details><summary>Odpowiedź</summary>Sprężonym powietrzem w aerozolu z wydłużoną rurką.</details>

**2.** Czym smaruje się prowadnice?
<details><summary>Odpowiedź</summary>Smar syntetyczny.</details>

## Częste pułapki na egzaminie
### Prostymi słowami
Przejdź po liście i dla każdego punktu powiedz „dlaczego”; nie wychodzi — wróć do sekcji.
### Podsumowanie
- Laser: **ładowanie → naświetlanie → wywoływanie → przenoszenie → utrwalanie → czyszczenie**; utrwalanie — **rozgrzane wałki (fuser)**.
- Jasne/ciemne obszary, paski, powtarz. wady → **bęben światłoczuły**; nierównomierny toner → **wałek magnetyczny**.
- Blady wydruk → **kończy się toner**, nie kabel/sterownik.
- Wiele dysz → **atramentowa**; **traktor** i **taśma barwiąca** → igłowa.
- **Termotransferowa** topi taśmę (etykiety); **termiczna** — tylko papier termiczny.
- Lustra — **tylko laserowa**; czyszczenie głowicy — **tylko atramentowa**.
- 3D — **filament**/**żywica światłoutwardzalna**; solwentowy — **farba na bazie rozpuszczalników**; tekstylia — **atrament sublimacyjny**.
- **PostScript** — niezależny od urządzenia i systemu; druk do pliku → **.prn**, port FILE.
- Bębnowy — **fotopowielacze**; CIS — **trójkolorowe LED**; muara → **odrastrowanie**.
- Orientacja/stron na arkusz → **Preferencje drukowania**; czas dostępności → **Zaawansowane** we Właściwościach.
### Sprawdź się
**1.** Który etap druku laserowego następuje zaraz po ładowaniu?
<details><summary>Odpowiedź</summary>Naświetlanie — laser zdejmuje ładunek w miejscach obrazu.</details>

**2.** Którą drukarką wydrukować fakturę z kopiami przez kopię?
<details><summary>Odpowiedź</summary>Igłowa.</details>

**3.** Gdzie w Windows ustawić godziny, kiedy drukarka jest dostępna?
<details><summary>Odpowiedź</summary>Właściwości → Zaawansowane.</details>

