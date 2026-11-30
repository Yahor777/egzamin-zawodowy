# Prawo, licencje, BHP i ekologia

Ten skrypt to „nietechniczna” część egzaminu: co wolno robić z
programami, jak chronić dane osobowe, jak bezpiecznie pracować i co
robić ze starym sprzętem. Pytania tu prawie zawsze zawierają **frazę
kluczową** po polsku — naucz się ją rozpoznawać.

## Licencje oprogramowania

**Prostymi słowami.** Kupując program, kupujesz nie sam program, a
**zezwolenie** na jego używanie — licencję. Licencja odpowiada na
pytania: ile kosztuje, czy można oglądać i zmieniać kod, czy można
przenieść na inny komputer, ile dni lub uruchomień wolno używać. Każda
nazwa licencji to krótka odpowiedź na te pytania.

| Licencja | Istota | Słowo kluczowe w pytaniu |
|---|---|---|
| **GNU GPL** | wolna/otwarta (wolne i otwarte): **dostęp do kodu źródłowego**, prawo **modyfikowania** i rozpowszechniania; pochodne — też na GPL (copyleft) | „wgląd do kodu źródłowego”, „prawo do modyfikowania” |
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

- Mozilla Firefox — **MPL** (otwarta); Apache — otwarty serwer WWW.
- **EULA** — umowa licencyjna użytkownika końcowego (ten długi tekst,
  gdzie klika się „Akceptuję”).

### Jak uporządkować licencje

1. **Otwarte (kod dostępny).** GPL — kod otwarty, i wszystko, co na jego
   bazie zrobisz, też musi być otwarte (copyleft). BSD/MIT/Apache —
   kod otwarty, ale można go wziąć do programu zamkniętego. LGPL —
   pośrodku, dla bibliotek.
2. **Darmowe, ale bez kodu.** Freeware — po prostu za darmo. Public
   domain — autor zrzekł się praw majątkowych całkowicie.
3. **„Wypróbuj, potem zapłać”.** Shareware — test przed zakupem. Trial —
   pełna wersja na N dni lub uruchomień. Demo — okrojona.
4. **„Za darmo, ale…”.** Adware — z reklamami. Nagware — stale „dopomina
   się” oknem „zapłać”. Liteware — okrojona, potem przypomnienia.
   Freemium — baza za darmo, premium za pieniądze.
5. **„Zapłać, czym chcesz”.** Donationware — datek, postcardware —
   kartka pocztowa, beerware — „piwo”, careware — charytatywność.
6. **Komercyjne Microsoft.** OEM — żyje i umiera z komputerem.
   BOX — można przenosić. MOLP — pakiet dla organizacji. CAL — prawo
   podłączania się do serwera.

**Przykład.** „Licencja pozwala na używanie programu przez określoną
liczbę uruchomień” → ograniczenie liczby uruchomień → **trialware**.
„System zainstalowany fabrycznie, nie można przenieść na inny komputer”
→ **OEM**.

**Pułapki na egzaminie**

- Shareware ≠ freeware: shareware — **test przed zakupem**.
- Freeware nie daje prawa zmiany programu — to daje GPL.
- Licencja adware (z reklamami) — nie to samo, co adware-szkodnik z
  działu bezpieczeństwa, choć słowo jedno.
- Po wymianie sprawnej płyty na lepszą licencja OEM nie przechodzi.

**Sprawdź się**

1. Która licencja daje dostęp do kodu źródłowego i prawo jego zmiany?
   <details><summary>Odpowiedź</summary>GNU GPL.</details>
2. Jak nazywa się program, który stale przypomina o opłacie?
   <details><summary>Odpowiedź</summary>Nagware (nagscreen).</details>
3. Jaka licencja jest potrzebna klientowi do korzystania z usług Windows Server?
   <details><summary>Odpowiedź</summary>CAL (Client Access License).</details>

## Prawo autorskie

**Prostymi słowami.** Program jest chroniony tak samo, jak książka czy
piosenka. Autor ma dwa rodzaje praw: **osobiste** — „to ja napisałem”
(na zawsze, nie można sprzedać) i **majątkowe** — prawo zarabiania na
utworze (można sprzedać, ale wygasają z czasem).

- Ustawa: Ustawa o prawie autorskim i prawach pokrewnych (1994).
  Program = utwór.
- **Prawa osobiste (osobiste)** — bezterminowe, niezbywalne (autorstwo,
  nazwisko).
- **Prawa majątkowe (majątkowe)** — korzystanie, rozporządzanie,
  wynagrodzenie; wygasają po **70 latach od śmierci autora**; przy kilku
  autorach — **70 lat od śmierci ostatniego współautora**.
- Znak **©** — zastrzeżenie praw autorskich; ® — zarejestrowany znak
  towarowy; ™ — znak towarowy.
- Naruszenie: publikacja w Internecie **obrazu dysku Windows**
  (komercyjne oprogramowanie). Własna kopia zapasowa legalnie nabytego
  programu jest dopuszczalna.
- Dokumenty **RFC** publikuje **IETF**.

**Przykład.** Program napisali dwaj autorzy; jeden zmarł w 2000, drugi w
2010. Prawa majątkowe wygasną 70 lat po śmierci **ostatniego** — w
**2080** roku.

**Pułapki na egzaminie**

- 70 lat liczy się od śmierci **ostatniego** współautora, a nie
  pierwszego.
- Prawa osobiste nie wygasają i nie są zbywalne.
- ® — to nie „prawo autorskie”, tylko zarejestrowany znak towarowy.

**Sprawdź się**

1. Kiedy wygasają prawa majątkowe przy kilku autorach?
   <details><summary>Odpowiedź</summary>Po 70 latach od śmierci ostatniego współautora.</details>
2. Czy można zrobić kopię zapasową kupionego programu?
   <details><summary>Odpowiedź</summary>Tak, własna kopia legalnie nabytego programu jest dopuszczalna.</details>

## RODO / GDPR (ochrona danych osobowych)

**Prostymi słowami.** RODO — unijne zasady dotyczące tego, jak firmy
postępują z danymi o ludziach. Główna myśl: dane należą do człowieka,
firma może je brać tylko dla jasnego celu, nie więcej niż potrzeba, i ma
obowiązek je chronić.

- RODO (Rozporządzenie o Ochronie Danych Osobowych) = GDPR, UE, obowiązuje
  od 25.05.2018.
- Dane osobowe (dane osobowe) — każda informacja pozwalająca
  zidentyfikować osobę (imię i nazwisko, PESEL, e-mail, IP, zdjęcie).
- Role:
  - **administrator danych** (administrator danych) — określa cele;
  - **podmiot przetwarzający** (podmiot przetwarzający) — wykonuje
    pracę na zlecenie (np. hosting);
  - **IOD/DPO** (Inspektor Ochrony Danych) — czuwa nad przestrzeganiem.
- Zasady: zgodność z prawem, ograniczenie celu, minimalizacja,
  poprawność, ograniczenie przechowywania, integralność i
  poufność.
- Prawa osoby: dostęp, sprostowanie, **usunięcie („prawo do bycia
  zapomnianym”)**, ograniczenie, przenoszenie, sprzeciw.
- Naruszenie trzeba zgłosić do **UODO** w ciągu **72 godzin**. Nadzór w
  Polsce — **UODO** (Prezes Urzędu Ochrony Danych Osobowych).
- Serwis komputerowy: nie przeglądać danych klienta, przy utylizacji
  dysków — trwałe kasowanie (zerowanie, niszczenie).

**Przykład.** W serwisie naprawia się laptop klienta. Technik może
sprawdzić działanie systemu, ale nie powinien otwierać zdjęć i
dokumentów klienta. Stary dysk z serwisu przed utylizacją trzeba
wyzerować lub fizycznie zniszczyć.

**Pułapki na egzaminie**

- Adres IP i e-mail — to też dane osobowe.
- Termin zgłoszenia naruszenia — 72 godziny, a nie „7 dni”.

**Sprawdź się**

1. Jaki organ w Polsce nadzoruje ochronę danych osobowych?
   <details><summary>Odpowiedź</summary>UODO (Prezes Urzędu Ochrony Danych Osobowych).</details>
2. W ciągu ilu godzin trzeba zgłosić naruszenie?
   <details><summary>Odpowiedź</summary>72 godziny.</details>

## BHP i ergonomia stanowiska pracy (stanowisko pracy z monitorem)

**Prostymi słowami.** Przepisy BHP dla pracy przy monitorze chronią
oczy, plecy i ręce. Prawie każda liczba tłumaczy się troską o ciało:
ekran niezbyt blisko (oczy), nie naprzeciwko okna (odblaski), przerwa co
godzinę (oczy i plecy).

Podstawa: rozporządzenie MPiPS z 1998 r. w sprawie BHP na stanowiskach z
monitorami ekranowymi.

Monitor i oczy:

- Odległość oczy — ekran: **40–75 cm** (zwykle ~50–70 cm, „na długość
  ręki”).
- Górna krawędź ekranu **na poziomie oczu lub nieco niżej**; ekran pod
  kątem ~20° poniżej linii wzroku; bez odblasków. Tak szyja pozostaje
  odprężona.
- Ekran **prostopadle do okna** (okno z boku), nie naprzeciwko i nie za
  plecami. Okno naprzeciwko oślepia, okno za plecami daje odblaski na
  ekranie.
- Natężenie oświetlenia stanowiska **≥ 500 lx** (300–500 lx), bez
  odblasków.
- Monitor: regulacja wysokości i nachylenia, powłoka antyrefleksyjna,
  częstotliwość odświeżania bez migotania; jasność i kontrast
  dostosowuje się do oświetlenia.

Czas pracy i zdrowie:

- **Przerwa ≥ 5 minut po każdej godzinie** pracy przy monitorze,
  zaliczana do czasu pracy.
- Pracownik przy monitorze ≥ 4 h dziennie podlega tym przepisom;
  obowiązkowe badania lekarskie (badania okresowe, okulista).
- Pracodawca opłaca okulary, jeśli potrzebne według orzeczenia lekarza.

Meble i pomieszczenie:

- Fotel: regulowana wysokość i oparcie, podłokietniki, obrotowy, na
  kółkach (5 podpór); uda poziomo, stopy na podłodze/podnóżku; kąt w
  łokciach ~90°.
- Klawiatura osobna, nachylenie 0–15°, miejsce na nadgarstki;
  **powierzchnia na pracownika ≥ 2 m²**, kubatura ≥ 13 m³ (wymagania
  ogólne).
- Temperatura w pomieszczeniu ~20–26 °C, wilgotność ≥ 40 %; hałas
  ≤ 55 dB dla pracy umysłowej.
- Środki ochrony indywidualnej w serwisie: **rękawice ochronne** (toner,
  czyszczenie drukarki), opaska antystatyczna, okulary.

**Przykład.** Na rysunku biurko stoi ekranem do okna, użytkownik siedzi
plecami do okna. Co jest nie tak? Ekran powinien stać **prostopadle do
okna**: teraz na ekranie są odblaski. Prawidłowo — obrócić biurko tak,
by okno było z boku.

**Pułapki na egzaminie**

- Przerwa — 5 minut **co godzinę**, a nie 15 minut raz na 2 godziny.
- Górna krawędź ekranu — na poziomie oczu, a nie środek ekranu.
- 40–75 cm — od oczu do ekranu, a nie od krawędzi biurka.

**Sprawdź się**

1. Jaka powinna być odległość od oczu do ekranu?
   <details><summary>Odpowiedź</summary>40–75 cm (zwykle ~50–70 cm).</details>
2. Jak ustawić monitor względem okna?
   <details><summary>Odpowiedź</summary>Prostopadle do okna — okno z boku.</details>
3. Jaka minimalna przerwa przysługuje po godzinie pracy?
   <details><summary>Odpowiedź</summary>5 minut, zaliczana do czasu pracy.</details>

## Pierwsza pomoc przy porażeniu prądem

**Prostymi słowami.** Najważniejsza zasada — **nie zostać drugą
ofiarą**. Dopóki człowiek dotyka przewodu pod napięciem, sam przewodzi
prąd: jeśli go złapiesz, prąd przejdzie i przez ciebie. Dlatego najpierw
odłączyć prąd, a dopiero potom pomagać.

1. **Wyłączyć źródło prądu** (wyłącznik, bezpiecznik) — nie dotykać
   poszkodowanego gołymi rękami; jeśli nie można — odepchnąć suchym
   nieprzewodzącym przedmiotem (drewno, tworzywo), stojąc na izolacji.
2. Ocenić przytomność i **oddech** (10 s: patrzę, słucham, czuję).
3. Wezwać pomoc: **112** (999 — pogotowie).
4. Brak oddechu → **RKO**: **30 uciśnięć : 2 oddechy**, głębokość
   5–6 cm, tempo 100–120/min; użyć **AED**.
5. Oddycha, nieprzytomny → **pozycja boczna ustalona**: tak język nie
   zamknie dróg oddechowych; oparzenia chłodzić wodą, przykryć sterylnie.

Powiązane zasady:

- Pożar instalacji elektrycznej: **gaśnica proszkowa lub CO₂**, nie woda
  (pod napięciem): woda przewodzi prąd.
- Symbol **błyskawicy w trójkącie** — niebezpieczeństwo **porażenia
  prądem elektrycznym**.
- Gniazda z **stykiem ochronnym (zestykiem ochronnym)**; przed pracą
  wewnątrz komputera — odłączyć od sieci.

**Przykład.** Kolega leży przy serwerze, trzymając uszkodzony kabel, nie
odpowiada. Kolejność: wyłączyć automat (bezpiecznik) → sprawdzić oddech
10 s → zadzwonić 112 → brak oddechu: 30 uciśnięć i 2 oddechy, przynieść
AED.

**Pułapki na egzaminie**

- Pierwsza czynność — **wyłączyć prąd**, a nie „sprawdzić tętno” i nie
  „zadzwonić”.
- Płonącego komputera nie gasi się wodą.
- Oddycha, ale nieprzytomny → pozycja boczna, a nie RKO.

**Sprawdź się**

1. Jaki jest stosunek uciśnięć do oddechów przy RKO?
   <details><summary>Odpowiedź</summary>30 : 2.</details>
2. Czym gasić instalację elektryczną pod napięciem?
   <details><summary>Odpowiedź</summary>Gaśnicą proszkową lub CO₂, nie wodą.</details>

## ESD — wyładowanie elektrostatyczne

**Prostymi słowami.** Gromadzisz ładunek statyczny, gdy chodzisz po
dywanie lub zdejmujesz sweter. Dla ciebie wyładowanie to lekkie
kliknięcie (albo w ogóle niezauważalne), a dla układu scalonego —
„błyskawica”, która wypala cienkie ścieżki. Opaska i mata łączą cię z
ziemią, i ładunek spływa spokojnie.

- Statyczność uszkadza układy scalone (RAM, CPU, płyty) nawet przy
  niezauważalnym wyładowaniu.
- Ochrona: **opaska antystatyczna (opaska) + uziemiona mata (mata
  antystatyczna)** — **neutralizacja ładunków elektrostatycznych**;
  torebki antystatyczne; płyty trzymać za krawędzie.
- Przy wymianie RAM w laptopie: rozłożyć i uziemić matę, założyć opaskę,
  odłączyć zasilanie i akumulator.

**Pułapki na egzaminie**

- Opaska i mata służą do **neutralizacji ładunków**, a nie „do ochrony
  przed porażeniem prądem z sieci”.

**Sprawdź się**

1. Do czego służy mata antystatyczna z opaską?
   <details><summary>Odpowiedź</summary>Do neutralizacji ładunków elektrostatycznych.</details>
2. Jak trzymać kartę rozszerzeń?
   <details><summary>Odpowiedź</summary>Za krawędzie, nie dotykając styków i układów scalonych.</details>

## Ekologia: WEEE, utylizacja, odpady

**Prostymi słowami.** Elektronika zawiera i cenne materiały (miedź,
złoto), i trujące (ołów, rtęć). Dlatego nie wolno jej wyrzucać do
zwykłych śmieci: oddaje się ją osobno, by ją przetworzyć.

- Dyrektywa **WEEE** (ZSEE, zużyty sprzęt elektryczny i elektroniczny) —
  **przekreślony pojemnik na śmieci na kółkach**: nie wolno wyrzucać z
  odpadami komunalnymi, **zbiórka selektywna**.
- Ustawa o odpadach z 14.12.2012: hierarchia — zapobieganie, przygotowanie
  do ponownego użycia, **w pierwszej kolejności — odzysk/recykling
  (odzysk)**, potem unieszkodliwianie.
- **Recykling = odzysk** (wtórne wykorzystanie surowców).
- Kolory pojemników w Polsce: **żółty — tworzywa sztuczne i metale**,
  niebieski — papier, zielony — szkło, brązowy — bio, czarny —
  zmieszane.
- **Zielony punkt (Der Grüne Punkt)** — producent **finansuje system
  zbiórki i recyklingu** opakowań. Nie oznacza to, że opakowanie
  wykonano z surowców wtórnych.
- Pętla Möbiusa (trzy strzałki) — **opakowanie nadaje się do
  recyklingu**; z liczbą % — udział surowców wtórnych.
- Baterie, tonery, kasety — specjalne punkty zbiórki.

**Przykład.** Gdzie wyrzucić plastikowe opakowanie po myszce? Tworzywo
sztuczne → **żółty** pojemnik. A sama zepsuta myszka? To elektronika →
punkt zbiórki ZSEE.

**Pułapki na egzaminie**

- Zielony punkt ≠ „ekologiczny produkt”: to znak, że producent płaci za
  recykling.
- Tworzywa — żółty, a nie zielony (zielony — szkło).

**Sprawdź się**

1. Co oznacza przekreślony pojemnik na kółkach?
   <details><summary>Odpowiedź</summary>Zbiórka selektywna elektroniki (WEEE), nie wolno do śmieci komunalnych.</details>
2. Jak po polsku nazywa się recykling?
   <details><summary>Odpowiedź</summary>Odzysk.</details>

## Oznakowanie i symbole

**Prostymi słowami.** Znaki na obudowie to krótkie komunikaty: „przeszło
kontrolę UE”, „nie wyrzucać”, „oszczędza energię”, „niebezpieczne”.

| Znak | Znaczenie |
|---|---|
| **CE** | wyrób zgodny z wymaganiami UE **dotyczącymi bezpieczeństwa, ochrony zdrowia i środowiska**; konieczny do sprzedaży w UE/Polsce |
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

- CE — to nie „made in China” i nie znak jakości, tylko zgodność z
  wymaganiami UE.
- RoHS — o substancjach niebezpiecznych, Energy Star — o energii.

**Sprawdź się**

1. Co oznacza kwadrat w kwadracie?
   <details><summary>Odpowiedź</summary>II klasa ochronności — podwójna izolacja.</details>
2. Który znak mówi o ograniczeniu ołowiu i rtęci?
   <details><summary>Odpowiedź</summary>RoHS.</details>

## Bezpieczeństwo prac w serwisie (BHP w serwisie komputerowym)

**Prostymi słowami.** W serwisie niebezpieczne są trzy rzeczy: prąd
(nawet w wyłączonym zasilaczu), żar (zespół utrwalający drukarki) i
szkodliwe substancje (toner, rozpuszczalniki). Każda zasada niżej
chroni przed jedną z nich.

- Przed otwarciem komputera/drukarki — **odłączyć od sieci** (wyjąć
  wtyczkę), rozładować statyczność.
- Zasilacz i monitor CRT/inwerter zawierają **kondensatory pod wysokim
  napięciem** — nie otwierać bez kwalifikacji: kondensator trzyma
  ładunek i po odłączeniu.
- Drukarka laserowa: zespół utrwalający gorący (≈ 200 °C) — odczekać aż
  ostygnie; toner — drobny proszek, pracować w **rękawicach**, nie
  wdychać, sprzątać specjalnym odkurzaczem.
- Czyszczenie: **sprężone powietrze** z przedłużoną rurką (kurz wewnątrz
  obudowy), **alkohol izopropylowy (izopropanol)** — optyka, klawiatura,
  styki; nie używać acetonu do tworzyw i szyby skanera.
- Lutowanie — przewietrzanie, podstawka na lutownicę, okulary ochronne.
- Laptop: wyjąć **akumulator**; uszkodzone/spuchnięte Li-ion —
  niebezpieczeństwo pożaru.
- Kabli nie prowadzić w poprzek przejść; używać kanałów kablowych
  (koryta, listwy).
- Kolejność przyjęcia sprzętu do serwisu: **oględziny + rozmowa z
  klientem (wywiad)**, potem diagnostyka.

**Przykład.** Trzeba wyczyścić drukarkę laserową z rozsypanego tonera.
Kolejność: wyłączyć i wyjąć wtyczkę → odczekać aż ostygnie zespół
utrwalający → założyć rękawice → zebrać toner specjalnym odkurzaczem
(zwykły odkurzacz wydmuchuje drobny pył z powrotem do powietrza).

**Pułapki na egzaminie**

- Szybę skanera czyści się izopropanolem, a nie acetonem.
- Przyjęcie do serwisu zaczyna się od oględzin i wywiadu, a nie od
  rozbiórki.

**Sprawdź się**

1. Co założyć przy pracy z tonerem?
   <details><summary>Odpowiedź</summary>Rękawice ochronne; toneru nie wdychać.</details>
2. Czym czyścić styki i optykę?
   <details><summary>Odpowiedź</summary>Alkoholem izopropylowym (izopropanol).</details>

## Kosztorysowanie

**Prostymi słowami.** Koszt pracy = godziny × stawka. Jeśli w treści
napisano „za każdą rozpoczętą jednostkę”, niepełna godzina liczy się jak
pełna. VAT w Polsce — 23 %, więc brutto = netto × 1,23.

- Brutto = netto × **1,23** (VAT 23 %).
- 3 r-g × 120 zł = 360 → ×1,23 = **442,80**; 300 zł netto → 369,00
  brutto.
- „Każda rozpoczęta jednostka robocza” — zaokrąglać w górę: 80 min → 2
  r-g.
- 5 komputerów × 1,5 h + serwer 2,5 h = 10 h × 100 zł = 1000 → **1230
  zł** brutto.
- Najpierw rabat, potem/przed VAT — kolejność nie wpływa na wynik przy
  procentach (mnożenie można robić w dowolnej kolejności).

**Przykład krok po kroku.** Praca 100 min, stawka 80 zł za każdą
rozpoczętą roboczogodzinę (r-g), rabat 10 %, potrzebne brutto.

1. 100 min = 1 h 40 min → rozpoczętych godzin **2**.
2. 2 · 80 = 160 zł netto.
3. Rabat 10 %: 160 · 0,9 = 144 zł.
4. Brutto: 144 · 1,23 = **177,12 zł**.

**Pułapki na egzaminie**

- 80 min — to 2 r-g, a nie 1,33 (jeśli jest „każda rozpoczęta”).
- Nie zapomnij ×1,23, jeśli pytają o kwotę brutto.

**Sprawdź się**

1. Ile brutto przy 300 zł netto?
   <details><summary>Odpowiedź</summary>369,00 zł.</details>
2. Ile r-g za 80 minut przy „każdej rozpoczętej jednostce”?
   <details><summary>Odpowiedź</summary>2 r-g.</details>

## Częste pułapki na egzaminie

**Prostymi słowami.** Krótkie streszczenie. Jeśli punkt jest
niezrozumiały — wróć do sekcji wyżej.

- OEM — **przypisana do komputera**; BOX — przenośna; CAL — dostęp do
  serwera.
- Shareware ≠ freeware: shareware — **test przed zakupem**; trialware —
  ograniczona liczba uruchomień/dni.
- GNU GPL — dostęp do **kodu źródłowego** i prawo modyfikacji; public
  domain — **bez ograniczeń majątkowych**.
- Prawa majątkowe wygasają po **70 latach od śmierci ostatniego
  współautora**.
- CE = bezpieczeństwo, zdrowie, środowisko; znak potrzebny do sprzedaży
  w UE.
- Tworzywa — **żółty** pojemnik; recykling = **odzysk**; ustawa o
  odpadach — najpierw **odzysk**.
- Przekreślony pojemnik = **zbiórka selektywna elektroniki**.
- Mata i opaska — do **neutralizacji ładunków elektrostatycznych**.
- Przy porażeniu prądem najpierw **wyłączyć prąd**, potem sprawdzić
  oddech.
- Przerwa **5 min co godzinę**; ekran **40–75 cm** od oczu.

**Sprawdź się**

1. Której licencji nie można przenieść na inny komputer?
   <details><summary>Odpowiedź</summary>OEM.</details>
2. Co zrobić najpierw przy porażeniu prądem?
   <details><summary>Odpowiedź</summary>Wyłączyć źródło prądu.</details>
