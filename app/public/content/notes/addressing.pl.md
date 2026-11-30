# Adresacja IPv4 i IPv6

## Podstawy IPv4

**Prostymi słowami.** Adres IP to adres pocztowy komputera w sieci. Jak adres „miasto + ulica + dom”, składa się z dwóch części: wspólnej dla wszystkich sąsiadów (sieć) i własnej (konkretny komputer). Maska podsieci mówi, gdzie kończy się „miasto i ulica” i zaczyna „numer domu”.

### Z czego składa się adres

- Adres IPv4 = **32 bity**, 4 oktety po 8 bitów, zapis dziesiętny kropkowy.
- Dlaczego oktety? Komputerowi wygodnie pracuje się na bajtach po 8 bitów. Człowiekowi łatwiej czytać 4 liczby 0–255 niż 32 zera i jedynki.
- Adres = część sieciowa (network ID) + część hosta (host ID).
- Dwa komputery z tą samą częścią sieciową to „sąsiedzi”: rozmawiają bezpośrednio, bez rutera.

### Maska i prefiks

- Maska podsieci (subnet mask): jedynki z lewej = sieć, zera = host. Długość prefiksa (/n) = **liczba początkowych jedynek w masce**.
- Przykład: `255.255.255.0` = 24 jedynki, potem 8 zer → to jest **/24**.
- Maska musi być ciągła: `255.255.255.192` — poprawna, `255.250.255.0` — **błędna** (jedynki nie pod rząd).
- Dlaczego? Maska to granica „sieć | host”. Granica jest jedna, więc najpierw są same jedynki, potem same zera. „Dziura” z zer pośrodku jedynek nie ma sensu.

Jak poznać błędną maskę w pytaniu: występuje w niej oktet spoza listy 0, 128, 192, 224, 240, 248, 252, 254, 255, albo po oktecie mniejszym od 255 stoi oktet niezerowy.

### Adres sieci, broadcast i liczba hostów

- Adres sieci — wszystkie bity hosta = 0. Adres rozgłoszeniowy (broadcast) — wszystkie bity hosta = **1**.
- Adres sieci to „nazwa ulicy”, broadcast — „ogłoszenie dla wszystkich mieszkańców ulicy”. Żadnego z nich nie można nadać komputerowi.
- Liczba hostów = 2^(32−n) − 2 (minus adres sieci i broadcast).

### Inne liczby z bazy pytań

- Adres MAC (adres fizyczny/sprzętowy) — **48 bitów**, warstwa 2 OSI; pierwsze **24 bity = OUI** (identyfikator producenta). Przykład: `00:16:B9:00:1F:FE` i `00:16:B9:00:2F:FE` — jeden producent.
- Dlaczego jeden producent: pierwsze trzy pary `00:16:B9` są takie same, a to właśnie OUI. Pozostałe 24 bity — numer seryjny karty.
- Adres IP można zmienić w ustawieniach, MAC jest „zapisany” w karcie sieciowej. IP — dla trasy przez sieci, MAC — dla dostarczenia wewnątrz jednej sieci.
- Maksymalny rozmiar datagramu IPv4 razem z nagłówkiem — **64 kB** (65 535 B). Powód: pole długości w nagłówku ma 16 bitów, 2^16 − 1 = 65 535.
- Gniazdo (socket) = **adres IP + numer portu**. IP znajduje komputer, port — program na nim (np. `192.168.1.10:80` — serwer WWW).

### Rozbiór: ile hostów w /26

```
/26 → bity hosta: 32 − 26 = 6
2^6 = 64 adresy
64 − 2 = 62 hosty
```

Odejmujemy 2, bo pierwszy adres to adres sieci, ostatni — broadcast.

**Pułapki na egzaminie**

- „/24 → 256 hostów” — błędnie: 256 adresów, ale hostów **254**.
- Maska `255.250.255.0` wygląda „prawie normalnie”, ale jedynki nie idą pod rząd — jest błędna.
- MAC — 48 bitów, a nie 32 (32 bity to IPv4).
- Gniazdo to nie tylko IP i nie tylko port, lecz para „IP + port”.

**Sprawdź się**

1. Jaki prefiks ma maska `255.255.255.192`?
<details><summary>Odpowiedź</summary>

/26: 8 + 8 + 8 + 2 jedynki (192 = 11000000).

</details>

2. Ile hostów jest w sieci /29?
<details><summary>Odpowiedź</summary>

2^3 − 2 = **6**.

</details>

3. Ile bitów ma adres MAC i co oznaczają pierwsze 24?
<details><summary>Odpowiedź</summary>

48 bitów; pierwsze 24 to OUI, kod producenta.

</details>

## Klasy adresów — adresacja klasowa

**Prostymi słowami.** Dawniej, do 1993 roku, rozmiar sieci wynikał z pierwszych bitów adresu — jak rozmiar paczki z koloru pudełka. To „klasy”. Dziś prawie ich nie używa się (jest CIDR), ale na egzaminie pytają o nie często: po pierwszym oktecie trzeba rozpoznać klasę.

### Tabela klas

| Klasa | Pierwsze bity | 1. oktet |
|---|---|---|
| A | 0 | 0–127 (rob. 1–126) |
| B | 10 | 128–191 |
| C | 110 | 192–223 |
| D | 1110 | 224–239 |
| E | 1111 | 240–255 |

| Klasa | Maska domyślna | Hostów w sieci |
|---|---|---|
| A | /8 255.0.0.0 | 16 777 214 |
| B | /16 255.255.0.0 | 65 534 |
| C | /24 255.255.255.0 | 254 |
| D | — multicast | — |
| E | — eksperymentalne | — |

Dlaczego granice są akurat takie: jeśli pierwszy bit to 0, oktet nie przekracza 01111111 = 127. Jeśli początek to 10, oktet jest od 10000000 = 128 do 10111111 = 191. Tak samo dla C (110…) i D (1110…).

Dlaczego klasa A „robocza” tylko 1–126: 0 — adres specjalny, 127 — pętla zwrotna (loopback).

### O co pytają

- Klasa A: **128 adresów sieci** (2^7; odpowiedź z bazy), hostów 2^24−2. Na numer sieci w klasie A zostaje 7 bitów (pierwszy bit zajmuje zero).
- Adres binarny `00101000…` → zaczyna się od 0 → **klasa A**; `010…` → klasa A; `10…` → klasa B.
- Przykłady z bazy: 74.100.7.8 i 125.11.0.7 → A; 134.192.16.1 → B; 198.26.152.10, 220.191.0.3, 223.0.0.1 → C.

### CIDR i VLSM

- CIDR (Classless Inter-Domain Routing) — adresacja **bezklasowa** (/n dowolne). Maskę zapisuje się jawnie: 10.0.0.0/22, i klasa przestaje mieć znaczenie.
- VLSM — maski różnej długości w jednym obszarze adresowym. Np. z jednej /24 zrobić jedną /25 na 100 komputerów i kilka /30 na połączenia ruterów.

### Rozbiór: klasa adresu 134.192.16.1

```
1. oktet: 134
128 ≤ 134 ≤ 191 → klasa B
binarnie: 134 = 10000110
początek «10» → klasa B
```

Patrzymy **tylko na pierwszy oktet**. Pozostałe oktety nie wpływają na klasę.

**Pułapki na egzaminie**

- 223.0.0.1 — jeszcze klasa C (granica 223), a 224.0.0.1 — już D (multicast).
- 127.x.x.x formalnie jest w klasie A, ale to pętla zwrotna, nie adres dla komputera.
- Sieci klasy A w odpowiedzi bazy — 128 (2^7), a nie 126 ani 256.
- „Bezklasowa” to CIDR, a nie VLSM. VLSM — różne maski wewnątrz jednej sieci.

**Sprawdź się**

1. Do której klasy należy 220.191.0.3?
<details><summary>Odpowiedź</summary>

C: 220 mieści się w 192–223.

</details>

2. Adres w zapisie binarnym zaczyna się od `10`. Klasa?
<details><summary>Odpowiedź</summary>

B.

</details>

3. Co to jest CIDR?
<details><summary>Odpowiedź</summary>

Adresacja bezklasowa: prefiks /n podaje się jawnie, o dowolnej długości.

</details>

## Adresy prywatne (RFC 1918)

**Prostymi słowami.** Adresy prywatne to jak numery telefonów wewnętrznych w biurze: „wewnętrzny 105” jest w każdej firmie i nikomu to nie przeszkadza. Z miasta na taki numer nie zadzwonisz. Tak samo prywatny IP działa tylko wewnątrz swojej sieci, a do Internetu wychodzi przez NAT.

| Zakres | Prefiks | Klasa |
|---|---|---|
| 10.0.0.0 – 10.255.255.255 | 10.0.0.0/8 | A |
| 172.16.0.0 – 172.31.255.255 | 172.16.0.0/12 | B |
| 192.168.0.0 – 192.168.255.255 | 192.168.0.0/16 | C |

- Adresy prywatne nie są trasowane w Internecie → potrzebny jest NAT. Rutery dostawców po prostu odrzucają takie pakiety: przecież 192.168.1.10 istnieje w milionach domów naraz.
- Dlaczego 172.16–172.31: prefiks /12 to krok 16 w drugim oktecie. 16 + 16 − 1 = 31.

### Rozbiór: czy 172.168.0.16 jest prywatny

```
1. oktet 172 → sprawdzamy 2.
2. oktet 168
prywatne 172.x: tylko 16…31
168 > 31 → publiczny
```

**Pułapki na egzaminie**

- Pułapka: **172.168.0.16**, 172.32.x.x, 11.0.0.1, 194.204.152.34 — **publiczne**. 172.30.10.10 — prywatny.
- 172.168 przypomina 192.168 — celowo, żeby pomylić.
- 11.0.0.1 jest blisko 10.x.x.x, ale prywatna jest tylko sieć 10.

**Sprawdź się**

1. Prywatny czy publiczny: 172.30.10.10?
<details><summary>Odpowiedź</summary>

Prywatny: 30 mieści się w zakresie 16–31.

</details>

2. Dlaczego komputer z adresem 192.168.1.5 nie może bezpośrednio przyjmować połączeń z Internetu?
<details><summary>Odpowiedź</summary>

Adresy prywatne nie są trasowane w Internecie; potrzebny jest NAT na ruterze.

</details>

## Adresy specjalne IPv4

**Prostymi słowami.** Niektóre adresy są zarezerwowane pod szczególne role — jak numery 112 czy 999 w telefonii. Po nich od razu widać, co się dzieje: np. 169.254.x.x znaczy „DHCP nie odpowiedział”, 127.0.0.1 — „ja sam”.

| Adres | Przeznaczenie |
|---|---|
| 0.0.0.0 | „ten host”/trasa domyślna (0.0.0.0/0) |
| 127.0.0.0/8, zwykle **127.0.0.1** | pętla zwrotna (loopback) = `localhost`, test stosu TCP/IP |
| **169.254.0.0/16** (169.254.0.1–169.254.255.254) | **APIPA** — adres automatyczny, gdy serwer DHCP nie odpowiedział |
| 224.0.0.0–239.255.255.255 | **multicast** (rozgłaszanie grupowe), klasa D |
| 255.255.255.255 | ograniczony broadcast |
| 100.64.0.0/10 | CGNAT u dostawcy |

- 0.0.0.0/0 — maska z samych zer, pasuje pod nią **każdy** adres. Dlatego to trasa „do wszystkich pozostałych sieci”.
- `ping 127.0.0.1` nie wychodzi z komputera. Jeśli działa, stos TCP/IP jest zainstalowany poprawnie, nawet bez kabla.
- 255.255.255.255 — „wszyscy w moim segmencie”. Ruter takiego pakietu dalej nie przepuszcza, dlatego broadcast jest „ograniczony”.
- CGNAT — gdy dostawca sam robi NAT dla wielu klientów. Adres 100.64.x.x na WAN rutera znaczy, że nie masz własnego publicznego IP.

### Typy transmisji

Typy transmisji: **unicast** (jeden-do-jednego), **broadcast** (do wszystkich w sieci), **multicast** (do grupy; odbiorcy widoczni jako jeden grupowy odbiorca), **anycast** (do najbliższego z grupy, IPv6).

Analogia: unicast — list do jednej osoby; broadcast — ogłoszenie przez megafon w budynku; multicast — wysyłka do subskrybentów; anycast — telefon na infolinię, gdzie odbiera najbliższy wolny konsultant.

### Rozbiór: co znaczy adres 169.254.17.3 na komputerze

```
169.254.x.x → APIPA
→ komputer nie dostał adresu od DHCP
→ łączność tylko w swoim segmencie
```

Co sprawdzić: kabel, czy serwer DHCP działa, czy zakres jest aktywny.

**Pułapki na egzaminie**

- APIPA to 169.254, a nie 192.168 ani 127.
- 127.0.0.1 sprawdza tylko własny stos TCP/IP, a nie sieć ani kabel.
- Multicast (224–239) to nie broadcast: pakiet dostają tylko członkowie grupy.
- Anycast w pytaniach wiążą z IPv6: „do najbliższego z grupy”, a nie „do wszystkich w grupie”.

**Sprawdź się**

1. Jakim adresem sprawdzić, czy działa stos TCP/IP?
<details><summary>Odpowiedź</summary>

127.0.0.1 (loopback, `localhost`).

</details>

2. Jaki typ transmisji: „jedna kopia pakietu dla grupy zapisanych odbiorców”?
<details><summary>Odpowiedź</summary>

Multicast.

</details>

3. Co oznacza trasa 0.0.0.0/0?
<details><summary>Odpowiedź</summary>

Trasa domyślna: gdzie wysyłać pakiety, dla których nie ma dokładniejszej trasy.

</details>

## Tabela masek /8–/32

**Prostymi słowami.** Ta tabela to „tabliczka mnożenia” dla podsieci. Nie trzeba jej kucia na pamięć w całości: wystarczy pamiętać 8 wartości oktetu maski i regułę kroku. Reszta wyprowadza się w sekundy.

Krok (rozmiar podsieci) = 256 − wartość maski w „interesującym” oktecie.

„Interesujący” oktet to ten, gdzie maska nie jest 255 ani 0. Właśnie w nim przebiega granica „sieć | host”. Krok pokazuje, co ile zaczyna się kolejna podsieć.

**„Interesujący” — 1. oktet**

| /n | Maska | Krok | Hostów |
|---|---|---|---|
| /8 | 255.0.0.0 | 1 | 16 777 214 |

**„Interesujący” — 2. oktet**

| /n | Maska | Krok | Hostów |
|---|---|---|---|
| /9 | 255.128.0.0 | 128 | 8 388 606 |
| /10 | 255.192.0.0 | 64 | 4 194 302 |
| /11 | 255.224.0.0 | 32 | 2 097 150 |
| /12 | 255.240.0.0 | 16 | 1 048 574 |
| /13 | 255.248.0.0 | 8 | 524 286 |
| /14 | 255.252.0.0 | 4 | 262 142 |
| /15 | 255.254.0.0 | 2 | 131 070 |
| /16 | 255.255.0.0 | 1 | 65 534 |

**„Interesujący” — 3. oktet**

| /n | Maska | Krok | Hostów |
|---|---|---|---|
| /17 | 255.255.128.0 | 128 | 32 766 |
| /18 | 255.255.192.0 | 64 | 16 382 |
| /19 | 255.255.224.0 | 32 | 8 190 |
| /20 | 255.255.240.0 | 16 | 4 094 |
| /21 | 255.255.248.0 | 8 | 2 046 |
| /22 | 255.255.252.0 | 4 | 1 022 |
| /23 | 255.255.254.0 | 2 | 510 |
| /24 | 255.255.255.0 | 1 | 254 |

**„Interesujący” — 4. oktet**

| /n | Maska | Krok | Hostów |
|---|---|---|---|
| /25 | 255.255.255.128 | 128 | 126 |
| /26 | 255.255.255.192 | 64 | 62 |
| /27 | 255.255.255.224 | 32 | 30 |
| /28 | 255.255.255.240 | 16 | 14 |
| /29 | 255.255.255.248 | 8 | 6 |
| /30 | 255.255.255.252 | 4 | 2 |
| /31 | 255.255.255.254 | 2 | 2 (punkt-punkt) |
| /32 | 255.255.255.255 | 1 | 1 (adres jednego hosta) |

Dla /8, /16 i /24 krok 1 jest zapisany w tym oktecie, w którym kończą się jedynki maski.

Wartości oktetu maski: 128, 192, 224, 240, 248, 252, 254, 255 (zapamiętać!). Dla prefiksa < 8 (np. /6) krok liczy się w 1. oktecie: 2^(8−6) = 4.

Skąd te 8 liczb: za każdym razem dodajemy jedną jedynkę od lewej.

```
10000000 = 128
11000000 = 192 (128+64)
11100000 = 224 (+32)
11110000 = 240 (+16)
11111000 = 248 (+8)
11111100 = 252 (+4)
11111110 = 254 (+2)
11111111 = 255 (+1)
```

Zauważ prawidłowość: prefiks +1 → liczba hostów dzieli się mniej więcej przez 2.

### Rozbiór: maska i hosty dla /27

```
/27 = 8+8+8+3 → 3 jedynki w 4.
11100000 = 224
maska 255.255.255.224
krok 256 − 224 = 32
hostów 32 − 2 = 30
```

**Pułapki na egzaminie**

- /31 i /32 to wyjątki: /31 ma dwa adresy i oba są używane (połączenie punkt-punkt), /32 — adres jednego hosta.
- Krok liczy się w „interesującym” oktecie, a nie zawsze w ostatnim: dla /21 krok 8 jest w 3. oktecie.
- Maska /24 to 255.255.255.0, a 255.255.255.255 to /32.

**Sprawdź się**

1. Jaka maska jest dla /20 i jaki krok?
<details><summary>Odpowiedź</summary>

255.255.240.0, krok 16 w 3. oktecie.

</details>

2. Ile hostów w /22?
<details><summary>Odpowiedź</summary>

2^10 − 2 = **1022**.

</details>

3. Jaki krok ma /6 i w którym oktecie?
<details><summary>Odpowiedź</summary>

2^(8−6) = 4, w 1. oktecie.

</details>

## Metoda: adres sieci, broadcast, zakres hostów

**Prostymi słowami.** Podsieci to jak jednakowe pudełka ustawione w rzędzie: 0–31, 32–63, 64–95… Aby znaleźć „swoje pudełko”, szukamy, w który przedział wpada liczba. Początek pudełka to adres sieci, koniec — broadcast, wszystko między nimi — hosty.

### Algorytm

1. Znajdź „interesujący” oktet (gdzie maska nie jest 255 ani 0).
2. Krok = 256 − maska w tym oktecie.
3. Adres sieci = największa wielokrotność kroku ≤ wartości oktetu; oktety po prawej = 0.
4. Broadcast = adres sieci + krok − 1 w tym oktecie; oktety po prawej = 255.
5. Pierwszy host = sieć + 1, ostatni host = broadcast − 1.

Dlaczego to działa: w adresie sieci wszystkie bity hosta to zera, więc jest wielokrotnością kroku. Broadcast to ostatni adres przed początkiem następnej podsieci.

### Rozbiór krok po kroku (przykład 1)

```
Dane: 172.16.0.123/27
1) /27 → 4. oktet
2) maska 224 → krok 256−224 = 32
3) wielokrotności 32: 0,32,64,96,128
   96 ≤ 123 < 128 → sieć .96
4) broadcast: 96+32−1 = 127
5) hosty: .97 … .126
```

### Przykłady z bazy

**Przykład 1:** 172.16.0.123/27 → krok 32 → wielokrotności: 0, 32, 64, **96**, 128 → sieć **172.16.0.96**, broadcast 172.16.0.127, hosty .97–.126.

**Przykład 2:** 192.168.160.0/21 → 3. oktet, krok 8 → 160…167 → broadcast **192.168.167.255**. Analogicznie 192.168.0.0/20 → krok 16 → broadcast **192.168.15.255**.

Dlaczego na końcu .255: „interesujący” jest tu 3. oktet, a 4. w całości jest częścią hosta — wszystkie jego bity w broadcast = 1.

**Przykład 3:** 88.89.90.91/6 → 1. oktet, krok 4 → 88…91 → broadcast **91.255.255.255**.

88 jest wielokrotnością 4, więc sieć zaczyna się od 88.0.0.0, a następna — od 92. Ostatni adres przed 92.0.0.0 to 91.255.255.255.

**Przykład 4:** 176.16.50.10/26 → krok 64 → sieć .0, broadcast **176.16.50.63**, **62 hosty**.

**Przykład 5:** czy 10.160.255.255 należy do sieci 10.128.0.0/10? 2. oktet, krok 64 → 128…191 → broadcast 10.191.255.255 → tak, to **adres hosta**.

Pułapka przykładu 5: adres kończy się na .255, ale to nie broadcast. Broadcast tej sieci to 10.191.255.255.

**Przykład 6:** 192.168.5.12/25, .50/25, .200/25, 192.**158**.5.250/25 → .0–.127 (dwie), .128–.255 (jedna), plus inna sieć 192.158 → **3 podsieci**.

**Przykład 7:** host 192.168.35.202/26 → krok 64 → 192–255 → broadcast 192.168.35.255. Host 192.168.160.224/28 → hosty .225–.238.

**Pułapki na egzaminie**

- Adres kończący się na .0 lub .255 nie musi być adresem sieci ani broadcast — patrz na maskę (przykład 5).
- Zapomniano −1: broadcast = sieć + krok **− 1**, inaczej wyjdzie adres następnej sieci.
- Oktety na prawo od „interesującego” w broadcast = 255, a nie 0.
- Nieuwaga do pierwszych oktetów: 192.158 i 192.168 to różne sieci (przykład 6).

**Sprawdź się**

1. Adres sieci i broadcast dla 10.0.0.77/28?
<details><summary>Odpowiedź</summary>

Krok 16: 64 ≤ 77 < 80 → sieć 10.0.0.64, broadcast 10.0.0.79.

</details>

2. Czy można nadać komputerowi adres 192.168.1.64/26?
<details><summary>Odpowiedź</summary>

Nie: 64 jest wielokrotnością kroku 64 — to adres sieci 192.168.1.64/26.

</details>

3. Ostatni host w 192.168.8.0/22?
<details><summary>Odpowiedź</summary>

Krok 4 w 3. oktecie: 8…11 → broadcast 192.168.11.255 → ostatni host 192.168.11.254.

</details>

## Podział na N podsieci

**Prostymi słowami.** Dzielenie sieci to jak krojenie pizzy: każde przecięcie na pół podwaja liczbę kawałków, ale kawałki robią się mniejsze. Każdy bit „pożyczony” od hosta to jedno cięcie: 1 bit = 2 podsieci, 2 bity = 4, 3 bity = 8.

### Algorytm

1. Pożyczonych bitów b: 2^b ≥ N (dokładnie N, gdy N jest potęgą dwójki).
2. Nowy prefiks = stary + b.
3. Hostów w podsieci = 2^(32 − nowy) − 2.

Dlaczego „≥”: podsieci zawsze wychodzi potęga dwójki. Jeśli potrzeba 24 — bierzemy 32 (5 bitów), nadmiarowe zostaną na zapas.

### Rozbiór: 192.168.2.0/24 na 8 podsieci

```
1) 2^b ≥ 8 → b = 3
2) /24 + 3 = /27
3) maska 255.255.255.224
4) krok 32: .0 .32 .64 .96
   .128 .160 .192 .224
5) hostów: 2^5 − 2 = 30
```

### Zadania z bazy

| Zadanie z bazy | Rozwiązanie |
|---|---|
| 192.168.2.0/24 na 8 podsieci | b=3 → /27 → **255.255.255.224**, 30 hostów |
| 192.168.2.0/24 na 4 podsieci | b=2 → /26 → **255.255.255.192** |
| 192.168.x.0/24 na 16 podsieci | b=4 → /28 → **255.255.255.240** |
| 10.0.0.0/16 na 4 | b=2 → /18 → **255.255.192.0** |
| 172.16.0.0/16 na 4 /18 | 172.16.**0**.0, .**64**.0, .**128**.0, .**192**.0 |
| 170.16.0.0/16 na 24 podsieci | 2^5=32 ≥ 24 → **5 bitów** |
| 10.0.10.0/24 na 16 | **4 bity** |
| /24 przy masce .224 — ile podsieci? | 2^3 = **8** |
| Potrzeba dokładnie 30 hostów z /24 | /27 → **8 podsieci** |
| Podsieci po 510 hostów | 2^9−2=510 → /23 → **255.255.254.0** |
| 192.168.100.50/28 → 4 podsieci | sieć .48/28 → /30: **.48, .52, .56, .60** |

Wyjaśnienie ostatniego wiersza: najpierw znajdujemy sieć adresu .50/28 (krok 16 → .48). Dzielimy ją na 4 → +2 bity → /30, krok 4: .48, .52, .56, .60.

### Od liczby hostów do maski

Liczba hostów → maska: potrzeba h hostów → szukamy minimalnego k: 2^k − 2 ≥ h → prefiks 32 − k.

```
Potrzeba 100 hostów:
2^6 − 2 = 62  < 100
2^7 − 2 = 126 ≥ 100 → k = 7
prefiks 32 − 7 = /25
```

**Pułapki na egzaminie**

- 24 podsieci: 4 bity dają tylko 16 — za mało, potrzeba **5 bitów**.
- Mylą „bity na podsieci” i „bity na hosty”: liczba podsieci to 2^b, liczba hostów to 2^(pozostałe) − 2.
- Dla hostów nie zapomnij o −2: 2^5 = 32, ale hostów 30.

**Sprawdź się**

1. 10.0.0.0/16 dzielimy na 4. Jaka maska?
<details><summary>Odpowiedź</summary>

b = 2 → /18 → 255.255.192.0.

</details>

2. Ile bitów pożyczyć, żeby uzyskać 24 podsieci?
<details><summary>Odpowiedź</summary>

5 (2^5 = 32 ≥ 24).

</details>

3. Jaka maska dla podsieci po 510 hostów?
<details><summary>Odpowiedź</summary>

2^9 − 2 = 510 → /23 → 255.255.254.0.

</details>

## Supersieci i sumaryzacja tras (supernetting, trasa sumaryczna)

**Prostymi słowami.** To zadanie odwrotne: nie ciąć sieci, tylko skleić kilka sąsiednich sieci w jeden wpis. Zamiast „ulica 1, ulica 2, ulica 3…” ruter pisze „cała dzielnica”. Tabela routingu robi się krótsza.

Metoda: zapisać zmieniający się oktet binarnie, znaleźć wspólne starsze bity.

### Rozbiór: 4 sieci w jedną trasę

- 10.10.168.0/23, 170.0/23, 172.0/23, 174.0/24 → zakres 168–175.
- 168 = 1010**1**000, 175 = 1010**1**111 → wspólne pierwsze 5 bitów → 16 + 5 = **/21** → **10.10.168.0/21**.
- Sprawdzenie: blok /21 = krok 8 w 3. oktecie; 168 jest wielokrotnością 8 ✓.

```
168 = 10101 000
175 = 10101 111
      ^^^^^ wspólne 5 bitów
prefiks: 8 + 8 + 5 = 21
```

Dlaczego 16 + 5: pierwsze dwa oktety (10.10) pokrywają się w całości — to 16 bitów. W trzecim pokrywa się jeszcze 5.

**Pułapki na egzaminie**

- Prefiks trasy sumarycznej jest **krótszy** niż wyjściowe (/21 < /23), a nie dłuższy.
- Początek sumy musi być wielokrotnością nowego kroku: 168 jest wielokrotnością 8, więc suma zaczyna się od 10.10.168.0.

**Sprawdź się**

1. Jaka trasa sumaryczna dla 192.168.0.0/24 i 192.168.1.0/24?
<details><summary>Odpowiedź</summary>

0 = 00000000, 1 = 00000001 → wspólnych 7 bitów → 192.168.0.0/23.

</details>

2. Po co jest sumaryzacja tras?
<details><summary>Odpowiedź</summary>

Żeby jednym wpisem w tabeli routingu opisać kilka sąsiednich sieci.

</details>

## Zapis binarny adresu

**Prostymi słowami.** Każdy oktet to 8 „lampki” ze swoimi wagami. Włączona lampka (1) dodaje swoją wagę, wyłączona (0) — nic. Suma wag włączonych lampek to wartość oktetu.

- Wagi bitów: 128 64 32 16 8 4 2 1.
- 192.168.1.12 = `11000000.10101000.00000001.00001100`.
- `10101010.00001111.10100000.11111100` = **170.15.160.252**.

### Rozbiór: 168 na binarny

```
168 ≥ 128? tak → 1, reszta 40
 40 ≥ 64?  nie → 0
 40 ≥ 32?  tak → 1, reszta 8
  8 ≥ 16?  nie → 0
  8 ≥ 8?   tak → 1, reszta 0
dalej zera: 0 0 0
168 = 10101000
```

### Rozbiór: 10101010 na dziesiętny

```
1  0  1  0  1  0  1  0
128   +32   +8    +2
= 170
```

**Pułapki na egzaminie**

- Każdy oktet to dokładnie 8 cyfr. 1 = `00000001`, zer wiodących nie odrzucaj.
- Waga najstarszego bitu to 128, a nie 256.

**Sprawdź się**

1. Zapisz 12 binarnie (8 bitów).
<details><summary>Odpowiedź</summary>

8 + 4 → `00001100`.

</details>

2. Ile to jest `11111100`?
<details><summary>Odpowiedź</summary>

128+64+32+16+8+4 = **252**.

</details>

## Brama, routing, konfiguracja hosta

**Prostymi słowami.** Brama to „drzwi” z twojej sieci na zewnątrz. Jeśli adresat mieszka w twojej sieci, komputer oddaje pakiet bezpośrednio. Jeśli w obcej — niesie go do drzwi, czyli do rutera. Drzwi muszą być w twoim pokoju: brama zawsze jest z twojej podsieci.

### Brama i typowe usterki

- Brama domyślna (default gateway) — IP interfejsu rutera **w tej samej podsieci**, co host. Pakiety do obcej sieci najpierw idą na bramę.
- Aby dwa hosty rozmawiały w LAN: ta sama sieć/maska, **różne IP** (jednakowe IP → konflikt adresów IP).
- Jest łączność w LAN, nie ma z Internetem → błędny/brak **adresu bramy (rutera)**.

Dlaczego tak: wewnątrz sieci pakiety idą bezpośrednio, brama nie jest potrzebna. Jest potrzebna tylko dla „obcych” adresów — więc psuje się tylko wyjście na zewnątrz.

### Trasy i polecenia

- Routing statyczny: sieć docelowa + maska + next hop/interfejs.
- Windows: `route ADD 192.168.10.0 MASK 255.255.255.0 192.168.10.1 5`, `route print`.
- W tym poleceniu: sieć docelowa, maska, następny przeskok (next hop), metryka 5. `route print` pokazuje tabelę.
- Linux: `ip addr add 152.168.1.200/16 dev eth1`; `ifconfig eth0 172.16.31.1 netmask 255.255.0.0`; `route add default gw …`; `ifup eth0` — włączenie interfejsu.
- Przełącznikowi L2 adres IP nadaje się **do zdalnego zarządzania**. Ramki przekazuje po MAC, IP potrzebuje tylko po to, żeby się z nim połączyć (panel WWW, SSH).

### Rozbiór: jaką bramę dać hostowi

```
Host:   192.168.10.20/24
Ruter G0: 192.168.10.1/24
Ruter G1: 192.168.20.1/24
Sieć hosta 192.168.10.0/24
→ brama 192.168.10.1 (G0)
```

**Pułapki na egzaminie**

- Brama z innej podsieci (np. 192.168.20.1 dla hosta z .10) nie działa — host jej „nie widzi”.
- Jednakowe IP na dwóch komputerach to konflikt, a nie „wspólny adres”.
- IP na przełączniku L2 nie jest potrzebne do przekazywania ramek — tylko do zarządzania.

**Sprawdź się**

1. Komputer pinga drukarkę w swojej sieci, ale nie otwiera stron. Co sprawdzić najpierw?
<details><summary>Odpowiedź</summary>

Adres bramy (brama domyślna). Warto też sprawdzić DNS.

</details>

2. Host K2 jest podłączony do interfejsu G1 rutera. Jaka jest jego brama?
<details><summary>Odpowiedź</summary>

IP interfejsu G1 — jest w tej samej podsieci co K2.

</details>

## DHCP i APIPA

**Prostymi słowami.** DHCP to „administrator hotelu”: nowy gość (komputer) przychodzi i dostaje klucz do pokoju (IP) na czas (dzierżawa). Jeśli administratora nie ma na miejscu, Windows sam bierze „tymczasowy numer” 169.254.x.x — z nim można rozmawiać tylko z sąsiadami.

- DHCP (Dynamic Host Configuration Protocol) wydaje IP, maskę, bramę, DNS. Dzierżawa (lease), zakres (scope), wykluczenia.
- Zakres to przedział adresów do rozdawania. Wykluczenia to adresy wewnątrz zakresu, których DHCP nie wydaje (np. zajęte przez drukarkę).
- **Rezerwacja (zastrzeżenie)** — stały IP według **adresu MAC**. Potrzebna dla drukarek i serwerów: adres zawsze ten sam, a wydaje go DHCP.
- Brak odpowiedzi DHCP → Windows nadaje **APIPA 169.254.x.x** (łączność tylko w lokalnym segmencie).
- `ipconfig /release` — zwolnij; `/renew` — odnów dzierżawę; `/all` — pokaż DNS, MAC, DHCP.

### Rozbiór: komputer dostał 169.254.33.7

```
1) 169.254 → APIPA → DHCP milczy
2) sprawdź kabel/Wi‑Fi
3) czy serwer DHCP działa?
   czy zakres jest aktywny?
4) ipconfig /release
   ipconfig /renew
```

**Pułapki na egzaminie**

- Rezerwację robi się po **MAC**, a nie po nazwie komputera ani po IP.
- Wykluczenie ≠ rezerwacja: wykluczony adres nie jest wydawany nikomu, zarezerwowany — tylko jednemu MAC.
- `ipconfig /renew` odnawia dzierżawę, `/all` tylko pokazuje ustawienia.

**Sprawdź się**

1. Po jakiej cesze DHCP rozpoznaje komputer przy rezerwacji?
<details><summary>Odpowiedź</summary>

Po adresie MAC.

</details>

2. Jakim poleceniem zobaczyć MAC i adres DNS w Windows?
<details><summary>Odpowiedź</summary>

`ipconfig /all`.

</details>

## NAT (Network Address Translation)

**Prostymi słowami.** NAT to jak sekretariat w biurze: wszystkie listy na zewnątrz wychodzą z jednym adresem firmy, a sekretarz pamięta, kto który list wysłał, i rozdaje odpowiedzi. Tak dziesiątki komputerów z prywatnymi adresami wychodzą do Internetu przez jeden publiczny.

- Translacja adresów prywatnych LAN na jeden lub kilka **publicznych**; pozwala 18 hostom pracować przez 5 adresów publicznych.
- PAT/NAPT (maskarada, overload) — wiele hostów za jednym IP przez różne porty. Ruter rozróżnia połączenia po numerze portu.
- Statyczny NAT — 1:1 (np. publikacja serwera), dynamiczny — z puli.
- Oznaka NAT: lokalnie 192.168.0.5, a strona pokazuje 195.182.130.24.
- Cisco: `ip nat inside` / `ip nat outside` na interfejsach. inside — strona LAN, outside — strona Internetu.
- **NAT64** — translacja między IPv6 i IPv4.

### Rozbiór: jaki rodzaj NAT

```
Serwer WWW 192.168.1.10 ma być
dostępny z zewnątrz zawsze
pod jednym publicznym adresem
→ statyczny NAT (1:1)

W domu 5 komputerów, 1 publiczny IP
→ PAT (maskarada, overload)
```

**Pułapki na egzaminie**

- NAT nie szyfruje ruchu i nie jest VPN.
- Jeśli `ipconfig` pokazuje adres prywatny, a strona „moje IP” — inny, to nie błąd, lecz działanie NAT.
- NAT64 to translacja między IPv6 i IPv4, a nie „NAT dla 64 hostów”.

**Sprawdź się**

1. Jak nazywa się NAT, przy którym wiele hostów wychodzi przez jeden IP po różnych portach?
<details><summary>Odpowiedź</summary>

PAT / NAPT (maskarada, overload).

</details>

2. Jaki NAT jest potrzebny, żeby opublikować serwer?
<details><summary>Odpowiedź</summary>

Statyczny (1:1).

</details>

## IPv6

**Prostymi słowami.** Adresów IPv4 (około 4 miliardów) dla wszystkich zabrakło. IPv6 to nowy „format numerów” o długości 128 bitów: adresów tyle, że starczy dla każdego ziarenka piasku. Żeby zapis nie był nieskończony, pisze się go szesnastkowo i wolno skracać zera.

### Format

- **128 bitów**, 8 bloków (hextetów) po **16 bitów**, każdy — 4 cyfry szesnastkowe, separator „:”.
- Sprawdzenie: 8 bloków × 16 bitów = 128; jedna cyfra hex = 4 bity, 4 cyfry = 16 bitów.
- Typowy podział: **64 bity prefiks sieci / 64 bity identyfikator interfejsu** (EUI-64 lub losowy).
- Globalny unicast: **prefiks globalny (48) → identyfikator podsieci (16) → identyfikator interfejsu (64)**.
- 48 + 16 + 64 = 128. Dostawca daje firmie /48, firma sama dzieli go na podsieci /64.
- W IPv6 **nie ma broadcast** — zamiast niego multicast. Autokonfiguracja SLAAC.
- SLAAC: host sam buduje sobie adres z prefiksu, który ogłasza ruter — nawet bez serwera DHCP.

### Typy adresów

| Typ | Prefiks | Odpowiednik IPv4 |
|---|---|---|
| Global unicast (globalny) | **2000::/3** (2xxx, 3xxx) | publiczny |
| Link-local (lokalny łącza) | **fe80::/10** | APIPA 169.254 |
| Unique local (ULA) | fc00::/7 (praktycznie fd00::/8) | prywatny |
| Multicast | **ff00::/8** | 224/4 |
| Loopback | **::1/128** | 127.0.0.1 |
| Unspecified | ::/128 | 0.0.0.0 |
| Dokumentacja | 2001:db8::/32 | — |
| IPv4-mapped | ::ffff:0:0/96 | — |

Jak rozpoznać typ po pierwszych znakach: `2…` lub `3…` — globalny, `fe80` — link-local, `fd…` — prywatny, `ff…` — multicast.

### Zasady skracania zapisu
1. Zera wiodące w bloku można pominąć: `0db8` → `db8`, `0000` → `0`.
2. **Jeden raz** ciąg zerowych bloków zastępuje się `::`.
3. Dwóch `::` w adresie być nie może; zer wewnątrz bloku (`80ab`) usuwać nie wolno.

Dlaczego `::` tylko raz: przy rozwijaniu liczy się, ile bloków „brakuje” do 8. Gdyby `::` były dwa, nie wiadomo byłoby, jak podzielić brakujące bloki między nimi.

- `2020:0dc8:0000:0001:0000:0000:0000:0001` → **2020:dc8:0:1::1**.
- Rozwinięcie: `2001:0:db8::1410:80ab` → 2001:0000:0db8:0000:0000:0000:1410:80ab (`::` = 3 bloki, bo widać 5).
- Poprawny: `1234:9ABC::123:DEF4`. Niepoprawne: dwa `::`, blok > 4 cyfr, znaki spoza 0–F.

### Rozbiór: skracanie krok po kroku

```
2020:0dc8:0000:0001:
0000:0000:0000:0001

1) zera wiodące:
2020:dc8:0:1:0:0:0:1
2) najdłuższa seria
   zer (3 bloki) → ::
2020:dc8:0:1::1
```

Pojedyncze zero po `dc8` zostaje `0`: `::` opłaca się postawić na najdłuższej serii.

**Pułapki na egzaminie**

- Link-local to **fe80**, a nie fec0 ani ff.
- W IPv6 nie ma broadcast — odpowiedź „broadcast IPv6” jest zawsze błędna.
- Litera G w adresie (np. `2001:db8::g1`) — adres niepoprawny: cyfry hex to tylko 0–9 i A–F.
- `::1` — loopback, `::` (same zera) — adres nieokreślony.

**Sprawdź się**

1. Jaki typ adresu to `fe80::1a2b:3cff:fe4d:5e6f`?
<details><summary>Odpowiedź</summary>

Link-local (fe80::/10), odpowiednik APIPA.

</details>

2. Ile zerowych bloków kryje się pod `::` w `2001:db8::1`?
<details><summary>Odpowiedź</summary>

Widać 3 bloki, więc pod `::` jest 8 − 3 = 5 bloków.

</details>

3. Czy adres `2001::db8::1` jest poprawny?
<details><summary>Odpowiedź</summary>

Nie: `::` występuje dwukrotnie.

</details>

## Częste pułapki na egzaminie

**Prostymi słowami.** Tu są zebrane błędy, na których najczęściej traci się punkty. Prawie wszystkie pochodzą z pośpiechu: zapomniano „−2”, pomylono podobne liczby, nie spojrzano na maskę. Przed odpowiedzią zadaj sobie pytanie: „dlaczego akurat tak?”.

- Hostów = 2^n − **2**: /22 → **1022**, /27 → 30, /29 → **6**, /24 → 254 (nie 256).
  Dlaczego: adres sieci i broadcast nie są wydawane hostom.
- 172.168.x.x i 172.32.x.x — **publiczne**; prywatne są tylko 172.16–172.31.
  Dlaczego: prefiks 172.16.0.0/12 obejmuje tylko 16 wartości drugiego oktetu.
- APIPA = **169.254.0.1–169.254.255.254**, a nie 192.168 ani 127.
- Broadcast — w części hosta **same jedynki**; adres sieci — same zera.
- Link-local IPv6 = **FE80**, global = **2000::/3**, multicast = **ff00::/8**, loopback = **::1**.
- `::` używa się **jeden raz** i zastępuje tylko zerowe bloki.
- Maska „/n” = liczba **jedynek** w masce; maska z przerwą (255.250.255.0) — błędna.
- Do podziału na 24 podsieci potrzeba 5 bitów (2^4=16 < 24).
- Brama hosta musi być w **jego** podsieci (K2 za interfejsem G1 → brama = IP G1).
- MAC — 48 bitów, warstwa 2; IP — 32 bity, warstwa 3.

**Sprawdź się**

1. Ile hostów w /27 i dlaczego nie 32?
<details><summary>Odpowiedź</summary>

30: z 32 adresów jeden to adres sieci, jeden — broadcast.

</details>

2. Czy 172.32.0.1 jest prywatny?
<details><summary>Odpowiedź</summary>

Nie, publiczny: prywatne 172.x to tylko 172.16–172.31.

</details>

3. Na których warstwach OSI działają MAC i IP?
<details><summary>Odpowiedź</summary>

MAC — warstwa 2 (łącza danych), IP — warstwa 3 (sieciowa).

</details>
