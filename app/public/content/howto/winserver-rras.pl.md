# Windows Server: RRAS - routing LAN, NAT, trasy statyczne

Serwer z dwiema kartami sieciowymi może stać się **routerem** pomiędzy dwiema sieciami lub **bramą NAT** do sieci „zewnętrznej” (ćwiczenie nr 8 ZSE: *Serwer routingu i dostępu zdalnego*). Jedna rola nie wystarczy: potrzebna jest usługa **Routing**, kreator konfiguracji i **działająca** usługa „Routing i dostęp do Internetu”.

## 1. Ustalenie roli

*Menedżer serwera* → **Dodaj role i funkcje** → *Typ instalacji* (oparta na rolach) → *Wybieranie serwera* → *Rola serwera*: **Dostęp zdalny** → *Funkcje* (Dalej) → strona **Dostęp zdalny** (opis) → **Wybieranie usług ról**: wstaw **Routing** → w oknie „Czy funkcje przekazane przez łącze Routing?” naciśnij **Dodaj funkcje** (*DirectAccess i VPN (RAS)* i rola *Serwer sieci Web (IIS)* zostanie automatycznie sprawdzona) → *Potwierdzenie* → **Zainstaluj**.

Bez pola wyboru **Routing** (tylko *DirectAccess i VPN*) serwer **nie** przekazuje pakietów pomiędzy kartami.

## 2. Pierwsza konfiguracja (kreator Wprowadzenia)

Po instalacji w Menedżerze serwera pojawi się **flaga z żółtym trójkątem** → *Konfiguracja po wdrożeniu* → **Otwórz kreatora Wprowadzenie**. W oknie „Konfiguruj dostęp dostępowy” wybierz **Wdróż tylko sieć VPN** - otworzy się konsola **Routing i dostęp zdalny** (taka sama jak: *Narzędzia* → *Routing i dostęp bezprzewodowy* lub `rrasmgmt.msc`).

## 3. Master „Konfiguruj i włączaj routing i dostęp bezprzewodowy”

W konsoli: **PPM według nazwy serwera** (`WIN-… (lokalny)`) → **Konfiguruj i włącz routing i dostęp zdalny** → *Kreator instalacji serwera routingu i dostępu zdalnego* → Dalej → strona **Konfiguracja**:

| Potrzebuję | Wybór kreatora |
|---|---|
| Stacje za serwerem uzyskują dostęp do Internetu/sieci zewnętrznej | **Translator adresów sieciowych** → *Połączenie internetowe NAT*: **Użyj tego interfejsu publicznego…** i wybierz kartę wyglądającą „na zewnątrz” (WAN) |
| Dwie sieci komunikują się ze sobą (bez NAT) | **Konfiguracja niestandardowa** → zaznacz **Routing sieci LAN** |
| NAT ręcznie | **Konfiguracja niestandardowa** → **Translator adresów sieciowych (NAT)** (+ następnie IPv4 → NAT → *Nowy interfejs…*) |

Dalej *Dalej* → **Zakończ** → „Uruchamianie Routing i dostęp bezprzewodowy” → serwer ma zieloną strzałkę w górę.

> Wskazówka szkolna: W systemie Windows Server 2022 przy pierwszym przebiegu lista interfejsów jest czasami pusta (błąd instalatora). Następnie **Zakończ**, ponownie PPM → *Konfiguruj i włącz…* - za drugim razem interfejsy są już widoczne.

Wyłącz: PPM na serwerze → **Wyłącz routing i dostęp zdalny** (konfiguracja, w tym trasy i NAT, zostanie usunięta). Stop/start: *Wszystkie zadania* → *Zatrzymaj / Uruchom*.

## 4. IPv4 → Ogólne, Trasy statyczne, NAT

* **IPv4 → Ogólne** - interfejsy i ich adresy.
* **IPv4 → Trasy statyczne** → PKM → **Nowa trasa statyczna…**: *Interfejs*, *Cel*, *Maska sieci*, *Brama*, *Metryka* (1), - trasa do sieci za innym routerem. Brama musi znajdować się w podsieci wybranego interfejsu.
* **IPv4 → Translator adresów sieciowych (NAT)** → *Nowy interfejs…* → *Właściwości*: **Interfejs prywatny** (karta do sieci LAN) lub **Interfejs publiczny** (karta na zewnątrz) + checkbox *Włącz translator adresów sieciowych na tym interfejsie*.

## 5. Jak to działa podczas weryfikacji (i co przerywa ping)

| Objaw | Powód |
|---|---|
| Stacja nie pinguje sieci za serwerem | brak roli/usługi **Routing**, kreator nie wykonano, usługa zatrzymana, niewłączona *Routing sieci LAN* |
| Stacja pinguje serwer, ale nie „zewnętrzny” ruter (ze schematem NAT) | brak NAT: ruter nie zna sieci stacji i nie ma jak odesłać odpowiedzi - włącz NAT na interfejsie publicznym |
| Bez NAT: ping nie powraca | na drugim ruterze nie ma **trasy powrotnej** do sieci stacji (w TP-Link: Advanced Routing → Static Routing → Dodaj nowy; w DrayTek: Routing → Static Route → numer linii → Włącz; sieć stacji, maska, brama = IP „zewnętrznej” karty serwera) |
| Stacja nie posiada bramy | **Brama domyślna** stacje = IP wewnętrznej karty serwera |
| Serwer nie posiada bramy „na zewnątrz” | w „zewnętrznej” mapie serwera potrzebujesz **Brama domyślna** = IP rutera |

Sprawdzanie na stacji: adresów routerów `ipconfig /all`, `ping` (np. `192.168.0.1`), `tracert`. Notatka w miejscu: adresy obu kart serwera, master (zrzut ekranu), wynik pingu.

<!-- pack-e2 -->
## Testowane polecenia diagnostyczne

<!-- e2:cmd:rras -->
```cmd
ipconfig /all # adresy kart i bramek
route print # tablica routingu
ping 192.168.10.1 # sprawdzając jedną stronę routera
tracert 192.168.20.10 # kontrola ścieżki
```

## Sprawdź przed dostawą

1. W kreatorze ról wybrano **Routing** albo **DirectAccess i VPN (RAS)** — zgodnie z zadaniem.
2. W `rrasmgmt.msc` uruchomiono **Konfiguruj i włącz routing i dostęp zdalny**.
3. Klienci obu sieci mają bramę na odpowiedni adres serwera.
4. `tracert` z klienta przechodzi przez ruter.
