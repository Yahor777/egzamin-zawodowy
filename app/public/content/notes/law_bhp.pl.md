# Prawo, licencje, BHP i ekologia

## Licencje oprogramowania
**Prostymi słowami.** Kupując program, kupujesz **zezwolenie** (licencję): cena, prawo zmiany kodu, przenoszenia, liczba dni/uruchomień.

| Licencja | Istota | Słowo kluczowe w pytaniu |
|---|---|---|
| **GNU GPL** | wolna/otwarta (wolne i otwarte): **dostęp do kodu źródłowego**, prawo **modyfikowania** i rozpowszechniania; pochodne — też GPL (copyleft) | „wgląd do kodu źródłowego”, „prawo do modyfikowania” |
| LGPL | GPL dla bibliotek, można łączyć z zamkniętym oprogramowaniem | — |
| **BSD / MIT / Apache** | otwarte permisyjne: można włączać do zamkniętego oprogramowania, zachowując informację o autorstwie | — |
| **Public domain** | **bez ograniczeń autorskich praw majątkowych** | „bez ograniczeń wynikających z autorskich praw majątkowych” |
| **Freeware** | za darmo, bez kodu, bez modyfikacji | — |
| **Shareware** | **za darmo na czas testów przed zakupem** (WinRAR) | „na czas testów przed zakupem” |
| **Trial / Trialware** | pełnofunkcjonalna, ale ograniczona **czasem lub liczbą uruchomień** | „określoną liczbę razy” |
| Demo | okrojona funkcjonalność | — |
| **Liteware** | darmowa z okrojoną funkcjonalnością; po 30 dniach reklamy/przypomnienia | — |
| **Adware** | darmowa **z reklamami**; wyłączenie — za opłatą | „emisja reklam” |
| **Nagware / Nagscreen** | **regularnie przerywa pracę komunikatem z żądaniem zapłaty** | „komunikat żądania zapłaty” |
| **Freemium** | darmowa baza, **funkcje dodatkowe po zakupie premium** | — |
| **Donationware** | swobodne używanie/modyfikacja, **datek dla autora** dobrowolnie | „dowolna opłata” |
| **Postcardware** | opłata — **kartka pocztowa dla autora** | „kartka pocztowa” |
| **Beerware**, careware | „piwo”/charytatywność | — |
| **OEM** | **przypisana do komputera** (płyty głównej), nie wolno przenieść na inny komputer; nie wolno wymienić sprawnej płyty na lepszą | „trwale z zakupionym komputerem” |
| **BOX** (retail) | pudełkowa; można przenosić na inny komputer (usuwając ze starego) | — |
| ESD | wersja elektroniczna (Electronic Software Delivery) | Office 365 Personal: 1 użytkownik, niekomercyjne |
| **MOLP / Open License** | **grupowa (zbiorowa) dla firm, szkół, instytucji państwowych** — korzystny zakup wielu licencji Microsoft | „charakter grupowy” |
| **CAL** (Client Access License) | prawo klienta do **korzystania z usług serwera** Windows Server | — |
| Indywidualna (wyłączna/indywidualna) | napisana pod jednego zamawiającego na podstawie umowy (bank) | — |

- Mozilla Firefox — **MPL**; Apache — otwarty serwer WWW; **EULA** — umowa licencyjna użytkownika końcowego.

### Jak uporządkować licencje
1. **Otwarte (kod dostępny).** GPL (copyleft), BSD/MIT/Apache (można do zamkniętego), LGPL (biblioteki).
2. **Darmowe, ale bez kodu.** Freeware; public domain — autor zrzekł się praw majątkowych.
3. **„Wypróbuj, potem zapłać”.** Shareware, trial (N dni/uruchomień), demo (okrojona).
4. **„Za darmo, ale…”.** Adware, nagware, liteware, freemium.
5. **„Zapłać, czym chcesz”.** Donationware, postcardware, beerware, careware.
6. **Komercyjne Microsoft.** OEM (żyje i umiera z komputerem), BOX, MOLP, CAL.

**Przykład.** „Licencja pozwala na używanie programu przez określoną liczbę uruchomień” → **trialware**; „System zainstalowany fabrycznie, nie można przenieść na inny komputer” → **OEM**.

**Pułapki na egzaminie**
- Shareware ≠ freeware: shareware — **test przed zakupem**.
- Freeware nie daje prawa zmiany programu — to GPL.
- Licencja adware ≠ adware-szkodnik.
- OEM nie przechodzi także po wymianie sprawnej płyty na lepszą.

**Sprawdź się**
1. Licencja z dostępem do kodu i prawem jego zmiany?
   <details><summary>Odpowiedź</summary>GNU GPL.</details>
2. Program stale przypominający o opłacie?
   <details><summary>Odpowiedź</summary>Nagware (nagscreen).</details>
3. Licencja klienta na usługi Windows Server?
   <details><summary>Odpowiedź</summary>CAL (Client Access License).</details>

## Prawo autorskie
**Prostymi słowami.** Prawa autora: **osobiste** („to ja napisałem”, na zawsze, niezbywalne) i **majątkowe** (zarabianie, zbywalne, wygasają).

- Ustawa o prawie autorskim i prawach pokrewnych (1994); program = utwór.
- **Prawa osobiste (osobiste)** — bezterminowe, niezbywalne.
- **Prawa majątkowe (majątkowe)** — wygasają po **70 latach od śmierci autora**; przy kilku — **70 lat od śmierci ostatniego współautora**.
- **©** — zastrzeżenie praw autorskich; ® — zarejestrowany znak towarowy; ™ — znak towarowy.
- Naruszenie: publikacja w Internecie **obrazu dysku Windows**; własna kopia zapasowa legalnego programu dopuszczalna.
- **RFC** publikuje **IETF**.

**Przykład.** Autorzy zmarli w 2000 i 2010 → prawa do **2080** (70 lat po śmierci **ostatniego**).

**Pułapki na egzaminie**
- 70 lat — od śmierci **ostatniego** współautora.
- Prawa osobiste nie wygasają i nie są zbywalne.
- ® — znak towarowy, nie prawo autorskie.

**Sprawdź się**
1. Wygaśnięcie praw majątkowych przy kilku autorach?
   <details><summary>Odpowiedź</summary>Po 70 latach od śmierci ostatniego współautora.</details>
2. Czy można zrobić kopię zapasową kupionego programu?
   <details><summary>Odpowiedź</summary>Tak, własna kopia legalnie nabytego programu jest dopuszczalna.</details>

## RODO / GDPR (ochrona danych osobowych)
**Prostymi słowami.** Firma bierze dane człowieka tylko w jasnym celu, w minimum, i musi je chronić.

- RODO (Rozporządzenie o Ochronie Danych Osobowych) = GDPR, UE, od 25.05.2018.
- Dane osobowe — wszystko, co identyfikuje osobę: imię i nazwisko, PESEL, e-mail, IP, zdjęcie.
- Role: **administrator danych** — określa cele; **podmiot przetwarzający** — na zlecenie (hosting); **IOD/DPO** (Inspektor Ochrony Danych) — czuwa nad przestrzeganiem.
- Zasady: zgodność z prawem, ograniczenie celu, minimalizacja, poprawność, ograniczenie przechowywania, integralność i poufność.
- Prawa osoby: dostęp, sprostowanie, **usunięcie („prawo do bycia zapomnianym”)**, ograniczenie, przenoszenie, sprzeciw.
- Naruszenie zgłosić do **UODO** (Prezes Urzędu Ochrony Danych Osobowych — nadzór w Polsce) w ciągu **72 godzin**.
- Serwis: nie przeglądać danych klienta (zdjęcia, dokumenty); dyski przed utylizacją — trwale skasować (zerowanie) lub zniszczyć (niszczenie).

**Pułapki na egzaminie**
- IP i e-mail — też dane osobowe.
- Zgłoszenie naruszenia — 72 godziny, nie „7 dni”.

**Sprawdź się**
1. Organ nadzorczy w Polsce?
   <details><summary>Odpowiedź</summary>UODO (Prezes Urzędu Ochrony Danych Osobowych).</details>
2. Termin zgłoszenia naruszenia?
   <details><summary>Odpowiedź</summary>72 godziny.</details>

## BHP i ergonomia stanowiska pracy (stanowisko pracy z monitorem)
Podstawa: rozporządzenie MPiPS z 1998 r. w sprawie BHP na stanowiskach z monitorami ekranowymi.

| Parametr | Norma |
|---|---|
| Oczy — ekran | **40–75 cm** (zwykle ~50–70 cm) |
| Góra ekranu | **na poziomie oczu lub nieco niżej**; ekran ~20° poniżej linii wzroku, bez odblasków |
| Okno | ekran **prostopadle do okna** (okno z boku) |
| Oświetlenie | **≥ 500 lx** (300–500 lx) |
| Przerwa | **Przerwa ≥ 5 minut po każdej godzinie**, wliczana do czasu pracy |
| Powierzchnia / kubatura | **powierzchnia na pracownika ≥ 2 m²**, ≥ 13 m³ |
| Klimat, hałas | ~20–26 °C, wilgotność ≥ 40 %; ≤ 55 dB |

- Monitor: regulacja wysokości i nachylenia, powłoka antyrefleksyjna, bez migotania; jasność i kontrast do oświetlenia.
- Praca przy monitorze ≥ 4 h dziennie — te przepisy, badania (badania okresowe, okulista); okulary według orzeczenia lekarza — koszt pracodawcy.
- Fotel: regulowana wysokość i oparcie, podłokietniki, obrotowy, 5 podpór na kółkach; uda poziomo, stopy na podłodze/podnóżku, łokcie ~90°.
- Klawiatura osobna, nachylenie 0–15°, miejsce na nadgarstki.
- Serwis: **rękawice ochronne** (toner), opaska antystatyczna, okulary.

**Przykład.** Ekranem do okna lub plecami do okna → odblaski; prawidłowo — **prostopadle do okna**.

**Pułapki na egzaminie**
- Przerwa — 5 minut **co godzinę**, nie 15 minut raz na 2 godziny.
- Na poziomie oczu — górna krawędź, nie środek ekranu.
- 40–75 cm — od oczu do ekranu, nie od krawędzi biurka.

**Sprawdź się**
1. Odległość oczy — ekran?
   <details><summary>Odpowiedź</summary>40–75 cm (zwykle ~50–70 cm).</details>
2. Monitor względem okna?
   <details><summary>Odpowiedź</summary>Prostopadle do okna — okno z boku.</details>
3. Minimalna przerwa po godzinie?
   <details><summary>Odpowiedź</summary>5 minut, zaliczana do czasu pracy.</details>

## Pierwsza pomoc przy porażeniu prądem
**Prostymi słowami.** Najważniejsze — **nie zostać drugą ofiarą**: najpierw odłączyć prąd.

1. **Wyłączyć źródło prądu** (wyłącznik, bezpiecznik); nie dotykać gołymi rękami, inaczej — odepchnąć suchym nieprzewodzącym przedmiotem (drewno, tworzywo), stojąc na izolacji.
2. Ocenić przytomność i **oddech** (10 s: patrzę, słucham, czuję).
3. Wezwać pomoc: **112** (999 — pogotowie).
4. Brak oddechu → **RKO**: **30 uciśnięć : 2 oddechy**, głębokość 5–6 cm, tempo 100–120/min; **AED**.
5. Oddycha, nieprzytomny → **pozycja boczna ustalona**; oparzenia chłodzić wodą, przykryć sterylnie.

- Pożar instalacji elektrycznej: **gaśnica proszkowa lub CO₂**, nie woda.
- Symbol **błyskawicy w trójkącie** — niebezpieczeństwo **porażenia prądem**.
- Gniazda z **stykiem ochronnym (zestykiem ochronnym)**; przed pracą wewnątrz komputera — odłączyć od sieci.

**Przykład.** Kolega przy serwerze z uszkodzonym kablem nie odpowiada: automat → oddech 10 s → 112 → brak oddechu: 30 : 2, AED.

**Pułapki na egzaminie**
- Najpierw **wyłączyć prąd**, nie tętno i nie telefon.
- Komputera nie gasi się wodą.
- Oddycha, nieprzytomny → pozycja boczna, nie RKO.

**Sprawdź się**
1. Stosunek przy RKO?
   <details><summary>Odpowiedź</summary>30 : 2.</details>
2. Czym gasić instalację pod napięciem?
   <details><summary>Odpowiedź</summary>Gaśnicą proszkową lub CO₂, nie wodą.</details>

## ESD — wyładowanie elektrostatyczne
- Statyczność uszkadza układy scalone (RAM, CPU, płyty) nawet niezauważalnym wyładowaniem.
- Ochrona: **opaska antystatyczna (opaska) + uziemiona mata (mata antystatyczna)** — **neutralizacja ładunków elektrostatycznych**; torebki antystatyczne; płyty za krawędzie.
- Wymiana RAM w laptopie: uziemić matę, założyć opaskę, odłączyć zasilanie i akumulator.

**Pułapki na egzaminie**
- Opaska i mata — do **neutralizacji ładunków**, nie przed prądem z sieci.

**Sprawdź się**
1. Po co mata z opaską?
   <details><summary>Odpowiedź</summary>Do neutralizacji ładunków elektrostatycznych.</details>
2. Jak trzymać kartę rozszerzeń?
   <details><summary>Odpowiedź</summary>Za krawędzie, nie dotykając styków i układów scalonych.</details>

## Ekologia: WEEE, utylizacja, odpady
- **WEEE** (ZSEE, zużyty sprzęt elektryczny i elektroniczny) — **przekreślony pojemnik na śmieci na kółkach**: nie z odpadami komunalnymi, **zbiórka selektywna** (zepsuta myszka → punkt ZSEE).
- Ustawa o odpadach z 14.12.2012: zapobieganie, przygotowanie do ponownego użycia, **w pierwszej kolejności — odzysk/recykling (odzysk)**, potem unieszkodliwianie. **Recykling = odzysk**.
- Pojemniki: **żółty — tworzywa sztuczne i metale** (opakowanie po myszce), niebieski — papier, zielony — szkło, brązowy — bio, czarny — zmieszane.
- **Zielony punkt (Der Grüne Punkt)** — producent **finansuje system zbiórki i recyklingu** opakowań (nie „z surowców wtórnych”).
- Pętla Möbiusa — **opakowanie nadaje się do recyklingu**; z % — udział surowców wtórnych.
- Baterie, tonery, kasety — specjalne punkty zbiórki.

**Pułapki na egzaminie**
- Zielony punkt — producent płaci za recykling, nie „ekologiczny produkt”.
- Tworzywa — żółty (zielony — szkło).

**Sprawdź się**
1. Przekreślony pojemnik na kółkach?
   <details><summary>Odpowiedź</summary>Zbiórka selektywna elektroniki (WEEE), nie wolno do śmieci komunalnych.</details>
2. Recykling po polsku?
   <details><summary>Odpowiedź</summary>Odzysk.</details>

## Oznakowanie i symbole
| Znak | Znaczenie |
|---|---|
| **CE** | zgodność z wymaganiami UE **dotyczącymi bezpieczeństwa, ochrony zdrowia i środowiska**; konieczny do sprzedaży w UE/Polsce |
| Przekreślony pojemnik | WEEE — zbiórka selektywna |
| **RoHS** | ograniczenie substancji niebezpiecznych (ołów, rtęć, kadm…) |
| **Energy Star** | efektywność energetyczna |
| TCO Certified | ergonomia, ekologia monitorów/komputerów |
| Błyskawica w trójkącie | niebezpieczne napięcie |
| Kwadrat w kwadracie | **II klasa ochronności** (podwójna izolacja) |
| B (znak bezpieczeństwa) | stary polski znak bezpieczeństwa |
| FCC | kompatybilność elektromagnetyczna (USA) |
| Znak Wi‑Fi | certyfikacja IEEE 802.11 |

**Pułapki na egzaminie**
- CE — zgodność z wymaganiami UE, nie „made in China” ani znak jakości.
- RoHS — substancje niebezpieczne, Energy Star — energia.

**Sprawdź się**
1. Kwadrat w kwadracie?
   <details><summary>Odpowiedź</summary>II klasa ochronności — podwójna izolacja.</details>
2. Znak ograniczenia ołowiu i rtęci?
   <details><summary>Odpowiedź</summary>RoHS.</details>

## Bezpieczeństwo prac w serwisie (BHP w serwisie komputerowym)
- Przed otwarciem komputera/drukarki — **odłączyć od sieci** (wyjąć wtyczkę), rozładować statyczność.
- Zasilacz i monitor CRT/inwerter — **kondensatory pod wysokim napięciem**, ładunek trzyma się po odłączeniu; bez kwalifikacji nie otwierać.
- Drukarka laserowa: zespół utrwalający ≈ 200 °C — odczekać; toner — drobny proszek: pracować w **rękawicach**, nie wdychać, specjalny odkurzacz (zwykły wydmuchuje pył z powrotem).
- Czyszczenie: **sprężone powietrze** z przedłużoną rurką, **alkohol izopropylowy (izopropanol)** — optyka, klawiatura, styki; nie aceton do tworzyw i szyby skanera.
- Lutowanie — przewietrzanie, podstawka, okulary ochronne; laptop — wyjąć **akumulator** (spuchnięty Li-ion — ryzyko pożaru).
- Kabli nie w poprzek przejść — kanały kablowe (koryta, listwy).
- Przyjęcie do serwisu: **oględziny + rozmowa z klientem (wywiad)**, potem diagnostyka.

**Przykład.** Rozsypany toner: wyłączyć i wyjąć wtyczkę → ostudzić zespół utrwalający → rękawice → specjalny odkurzacz.

**Pułapki na egzaminie**
- Szyba skanera — izopropanolem, nie acetonem.
- Przyjęcie — od oględzin i wywiadu, nie od rozbiórki.

**Sprawdź się**
1. Co założyć przy pracy z tonerem?
   <details><summary>Odpowiedź</summary>Rękawice ochronne; toneru nie wdychać.</details>
2. Czym czyścić styki i optykę?
   <details><summary>Odpowiedź</summary>Alkoholem izopropylowym (izopropanol).</details>

## Kosztorysowanie
- Brutto = netto × **1,23** (VAT 23 %): 3 r-g × 120 zł = 360 → **442,80**; 300 zł netto → 369,00 brutto.
- „Każda rozpoczęta jednostka” — w górę: 80 min → 2 r-g.
- 5 komputerów × 1,5 h + serwer 2,5 h = 10 h × 100 zł = 1000 → **1230 zł** brutto.
- Kolejność zniżki i VAT nie ma znaczenia (mnożenie).

**Przykład po krokach.** 100 min, 80 zł za każdą rozpoczętą roboczogodzinę (r-g), zniżka 10 %, brutto:
1. 100 min = 1 h 40 min → **2** rozpoczęte godziny.
2. 2 · 80 = 160 zł netto; zniżka: 160 · 0,9 = 144 zł.
3. Brutto: 144 · 1,23 = **177,12 zł**.

**Pułapki na egzaminie**
- 80 min — 2 r-g, nie 1,33 (przy „każda rozpoczęta”).
- Kwota brutto — nie zapomnij ×1,23.

**Sprawdź się**
1. Brutto przy 300 zł netto?
   <details><summary>Odpowiedź</summary>369,00 zł.</details>
2. R-g za 80 minut przy „każdej rozpoczętej”?
   <details><summary>Odpowiedź</summary>2 r-g.</details>

## Częste pułapki na egzaminie
- OEM — **przypisana do komputera**; BOX — przenośna; CAL — dostęp do serwera.
- Shareware — **test przed zakupem**; trialware — ograniczona liczba uruchomień/dni.
- GNU GPL — dostęp do **kodu źródłowego** i modyfikacja; public domain — **bez ograniczeń majątkowych**.
- Prawa majątkowe wygasają po **70 latach od śmierci ostatniego współautora**.
- CE = bezpieczeństwo, zdrowie, środowisko; potrzebny do sprzedaży w UE.
- Tworzywa — **żółty**; recykling = **odzysk**; ustawa — najpierw **odzysk**.
- Przekreślony pojemnik = **zbiórka selektywna elektroniki**.
- Mata i opaska — do **neutralizacji ładunków elektrostatycznych**.
- Porażenie: najpierw **wyłączyć prąd**, potem oddech.
- Przerwa **5 min co godzinę**; ekran **40–75 cm** od oczu.

**Sprawdź się**
1. Licencja, której nie można przenieść na inny komputer?
   <details><summary>Odpowiedź</summary>OEM.</details>
2. Pierwsza czynność przy porażeniu prądem?
   <details><summary>Odpowiedź</summary>Wyłączyć źródło prądu.</details>
