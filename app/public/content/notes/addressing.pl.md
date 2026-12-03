# Adresacja IPv4 i IPv6

## Podstawy IPv4
**Prostymi słowami.** Adres IP = część sieci + część hosta; maska pokazuje granicę między nimi.

### Z czego składa się adres
- Adres IPv4 = **32 bity**, 4 oktety po 8 bitów, zapis dziesiętny kropkowy.
- Część sieciowa (network ID) + część hosta (host ID).

### Maska i prefiks
- Maska podsieci (subnet mask): jedynki z lewej = sieć, zera = host; prefiks (/n) = **liczba początkowych jedynek w masce**: `255.255.255.0` → **/24**.
- Maska ciągła: `255.255.255.192` — poprawna, `255.250.255.0` — **błędna**. Błędna, gdy ma oktet spoza 0, 128, 192, 224, 240, 248, 252, 254, 255 lub niezerowy oktet po oktecie < 255.

### Adres sieci, broadcast i liczba hostów
- Adres sieci — bity hosta = 0; adres rozgłoszeniowy (broadcast) — bity hosta = **1**.
- Liczba hostów = 2^(32−n) − 2.

### Inne liczby z bazy pytań
- MAC (adres fizyczny/sprzętowy) — **48 bitów**, warstwa 2 OSI; pierwsze **24 bity = OUI** (producent): `00:16:B9:00:1F:FE` i `00:16:B9:00:2F:FE` — jeden producent.
- Maks. datagram IPv4 z nagłówkiem — **64 kB** (65 535 B; pole długości 16 bitów).
- Gniazdo (socket) = **adres IP + numer portu** (`192.168.1.10:80` — serwer WWW).

### Rozbiór: ile hostów w /26
32 − 26 = 6 bitów → 2^6 = 64 adresy → 64 − 2 = 62 hosty.

**Pułapki na egzaminie**
- /24 — 256 adresów, ale hostów **254**.
- `255.250.255.0` — jedynki nie pod rząd, błędna.
- MAC — 48 bitów (32 to IPv4).
- Gniazdo — para „IP + port”.

**Sprawdź się**
1. Prefiks maski `255.255.255.192`?
<details><summary>Odpowiedź</summary>/26: 8 + 8 + 8 + 2 (192 = 11000000).</details>

2. Hostów w /29?
<details><summary>Odpowiedź</summary>2^3 − 2 = 6.</details>

3. Bity MAC, co znaczą pierwsze 24?
<details><summary>Odpowiedź</summary>48 bitów; pierwsze 24 to OUI, kod producenta.</details>

## Klasy adresów — adresacja klasowa
**Prostymi słowami.** Klasę rozpoznaje się po pierwszych bitach 1. oktetu; od 1993 r. używa się CIDR, ale klasy są na egzaminie.

### Tabela klas
| Klasa | Pierwsze bity | 1. oktet | Maska / hostów |
|---|---|---|---|
| A | 0 | 0–127 (rob. 1–126) | /8 255.0.0.0 — 16 777 214 |
| B | 10 | 128–191 | /16 255.255.0.0 — 65 534 |
| C | 110 | 192–223 | /24 255.255.255.0 — 254 |
| D | 1110 | 224–239 | multicast |
| E | 1111 | 240–255 | eksperymentalne |

### O co pytają
- Klasa A: **128 sieci** (2^7, odpowiedź z bazy), hostów 2^24−2.
- `00101000…`, `010…` → **klasa A**; `10…` → B.
- 74.100.7.8, 125.11.0.7 → A; 134.192.16.1 → B (128 ≤ 134 ≤ 191; 134 = 10000110); 198.26.152.10, 220.191.0.3, 223.0.0.1 → C.

### CIDR i VLSM
- CIDR (Classless Inter-Domain Routing) — **bezklasowa**, /n dowolne, maska jawna (10.0.0.0/22).
- VLSM — maski różnej długości w jednej sieci (z /24: /25 na 100 komputerów + /30 na połączenia ruterów).

### Rozbiór: klasa adresu 134.192.16.1
134 mieści się w 128–191; 134 = 10000110, początek „10” → klasa B.

**Pułapki na egzaminie**
- 223.0.0.1 — jeszcze C, 224.0.0.1 — już D (multicast).
- 127.x.x.x formalnie A, ale to pętla zwrotna.
- Sieci klasy A — 128 (2^7), nie 126 ani 256.
- „Bezklasowa” — CIDR; VLSM — różne maski wewnątrz sieci.

**Sprawdź się**
1. Klasa 220.191.0.3?
<details><summary>Odpowiedź</summary>C: 220 w 192–223.</details>

2. Adres binarny zaczyna się od `10`. Klasa?
<details><summary>Odpowiedź</summary>B.</details>

3. Co to CIDR?
<details><summary>Odpowiedź</summary>Adresacja bezklasowa: prefiks /n dowolnej długości podany jawnie.</details>

## Adresy prywatne (RFC 1918)
**Prostymi słowami.** Adresy prywatne działają tylko wewnątrz sieci; do Internetu — przez NAT.

| Zakres | Prefiks | Klasa |
|---|---|---|
| 10.0.0.0 – 10.255.255.255 | 10.0.0.0/8 | A |
| 172.16.0.0 – 172.31.255.255 | 172.16.0.0/12 | B |
| 192.168.0.0 – 192.168.255.255 | 192.168.0.0/16 | C |

- Nie są trasowane w Internecie → NAT. 172.16–172.31: /12 = krok 16 w 2. oktecie.

### Rozbiór: czy 172.168.0.16 jest prywatny
2. oktet 168; prywatne 172.x — tylko 16…31 → publiczny.

**Pułapki na egzaminie**
- **172.168.0.16**, 172.32.x.x, 11.0.0.1, 194.204.152.34 — **publiczne**; 172.30.10.10 — prywatny.
- 172.168 celowo przypomina 192.168.
- 11.0.0.1 — nie prywatny: prywatna jest tylko sieć 10.

**Sprawdź się**
1. 172.30.10.10 — prywatny czy publiczny?
<details><summary>Odpowiedź</summary>Prywatny: 30 w 16–31.</details>

2. Dlaczego 192.168.1.5 nie przyjmuje połączeń z Internetu bezpośrednio?
<details><summary>Odpowiedź</summary>Adresy prywatne nie są trasowane w Internecie; potrzebny NAT na ruterze.</details>

## Adresy specjalne IPv4
**Prostymi słowami.** 169.254 — „DHCP nie odpowiedział”, 127.0.0.1 — „ja sam”.

| Adres | Przeznaczenie |
|---|---|
| 0.0.0.0 | „ten host”; 0.0.0.0/0 — trasa domyślna, pasuje **każdy** adres |
| 127.0.0.0/8, zwykle **127.0.0.1** | pętla zwrotna (loopback) = `localhost`; `ping 127.0.0.1` testuje stos TCP/IP, nawet bez kabla |
| **169.254.0.0/16** (169.254.0.1–169.254.255.254) | **APIPA** — adres automatyczny, gdy DHCP nie odpowiedział |
| 224.0.0.0–239.255.255.255 | **multicast** (rozgłaszanie grupowe), klasa D |
| 255.255.255.255 | ograniczony broadcast (ruter go nie przepuszcza) |
| 100.64.0.0/10 | CGNAT u dostawcy: na WAN rutera = brak własnego publicznego IP |

### Typy transmisji
**unicast** (jeden-do-jednego), **broadcast** (do wszystkich w sieci), **multicast** (do grupy), **anycast** (do najbliższego z grupy, IPv6).

### Rozbiór: co znaczy adres 169.254.17.3 na komputerze
APIPA → DHCP nie odpowiedział → łączność tylko w swoim segmencie. Sprawdź kabel, serwer DHCP, czy zakres jest aktywny.

**Pułapki na egzaminie**
- APIPA — 169.254, nie 192.168 ani 127.
- 127.0.0.1 sprawdza tylko własny stos, nie sieć ani kabel.
- Multicast (224–239) dostają tylko członkowie grupy.
- Anycast (IPv6) — „do najbliższego z grupy”.

**Sprawdź się**
1. Adres do testu stosu TCP/IP?
<details><summary>Odpowiedź</summary>127.0.0.1 (loopback, localhost).</details>

2. „Jedna kopia pakietu dla grupy zapisanych” — typ transmisji?
<details><summary>Odpowiedź</summary>Multicast.</details>

3. Trasa 0.0.0.0/0?
<details><summary>Odpowiedź</summary>Trasa domyślna — dla pakietów bez dokładniejszej trasy.</details>

## Tabela masek /8–/32
Krok (rozmiar podsieci) = 256 − maska w „interesującym” oktecie (nie 255 i nie 0); dla /n < 8 — w 1. oktecie.

| /n | Maska | Krok | Hostów |
|---|---|---|---|
| **„Interesujący” — 1. oktet** | | | |
| /8 | 255.0.0.0 | 1 | 16 777 214 |
| **„Interesujący” — 2. oktet** | | | |
| /9 | 255.128.0.0 | 128 | 8 388 606 |
| /10 | 255.192.0.0 | 64 | 4 194 302 |
| /11 | 255.224.0.0 | 32 | 2 097 150 |
| /12 | 255.240.0.0 | 16 | 1 048 574 |
| /13 | 255.248.0.0 | 8 | 524 286 |
| /14 | 255.252.0.0 | 4 | 262 142 |
| /15 | 255.254.0.0 | 2 | 131 070 |
| /16 | 255.255.0.0 | 1 | 65 534 |
| **„Interesujący” — 3. oktet** | | | |
| /17 | 255.255.128.0 | 128 | 32 766 |
| /18 | 255.255.192.0 | 64 | 16 382 |
| /19 | 255.255.224.0 | 32 | 8 190 |
| /20 | 255.255.240.0 | 16 | 4 094 |
| /21 | 255.255.248.0 | 8 | 2 046 |
| /22 | 255.255.252.0 | 4 | 1 022 |
| /23 | 255.255.254.0 | 2 | 510 |
| /24 | 255.255.255.0 | 1 | 254 |
| **„Interesujący” — 4. oktet** | | | |
| /25 | 255.255.255.128 | 128 | 126 |
| /26 | 255.255.255.192 | 64 | 62 |
| /27 | 255.255.255.224 | 32 | 30 |
| /28 | 255.255.255.240 | 16 | 14 |
| /29 | 255.255.255.248 | 8 | 6 |
| /30 | 255.255.255.252 | 4 | 2 |
| /31 | 255.255.255.254 | 2 | 2 (punkt-punkt) |
| /32 | 255.255.255.255 | 1 | 1 (adres jednego hosta) |

Oktet maski: 10000000 = 128, 11000000 = 192, 11100000 = 224, 11110000 = 240, 11111000 = 248, 11111100 = 252, 11111110 = 254, 11111111 = 255.

### Rozbiór: maska i hosty dla /27
/27 = 8+8+8+3 → 11100000 = 224 → 255.255.255.224; krok 256 − 224 = 32; hostów 32 − 2 = 30.

**Pułapki na egzaminie**
- /31 — dwa adresy, oba używane (punkt-punkt); /32 — jeden host.
- Krok — w „interesującym” oktecie: /21 → krok 8 w 3.
- /24 = 255.255.255.0; 255.255.255.255 = /32.

**Sprawdź się**
1. Maska i krok /20?
<details><summary>Odpowiedź</summary>255.255.240.0, krok 16 w 3. oktecie.</details>

2. Hostów w /22?
<details><summary>Odpowiedź</summary>2^10 − 2 = 1022.</details>

3. Krok /6 i oktet?
<details><summary>Odpowiedź</summary>2^(8−6) = 4, w 1. oktecie.</details>

## Metoda: adres sieci, broadcast, zakres hostów
**Prostymi słowami.** Podsieci idą z krokiem: adres sieci — początek, broadcast — koniec, między nimi hosty.

### Algorytm
1. „Interesujący” oktet (maska nie 255 i nie 0); krok = 256 − maska w nim.
2. Sieć = największa wielokrotność kroku ≤ wartości oktetu; z prawej 0.
3. Broadcast = sieć + krok − 1; z prawej 255.
4. Hosty: sieć + 1 … broadcast − 1.

### Rozbiór krok po kroku (przykład 1)
```
172.16.0.123/27 → 4. oktet
maska 224 → krok 32
wielokr.: 0,32,64,96,128
96 ≤ 123 < 128 → sieć .96
broadcast 96+32−1 = 127
hosty .97 … .126
```

### Przykłady z bazy
- **Przykład 1:** 172.16.0.123/27 → wielokrotności 0, 32, 64, **96**, 128 → sieć **172.16.0.96**, broadcast 172.16.0.127, hosty .97–.126.
- **Przykład 2:** 192.168.160.0/21 → 3. oktet, krok 8 → 160…167 → **192.168.167.255**; 192.168.0.0/20 → krok 16 → **192.168.15.255**.
- **Przykład 3:** 88.89.90.91/6 → 1. oktet, krok 4 → 88…91 → **91.255.255.255**.
- **Przykład 4:** 176.16.50.10/26 → krok 64 → sieć .0, broadcast **176.16.50.63**, **62 hosty**.
- **Przykład 5:** 10.160.255.255 w 10.128.0.0/10? 2. oktet, krok 64 → 128…191 → broadcast 10.191.255.255 → to **adres hosta**.
- **Przykład 6:** 192.168.5.12/25, .50/25, .200/25, 192.**158**.5.250/25 → .0–.127 (dwie), .128–.255 (jedna) + sieć 192.158 → **3 podsieci**.
- **Przykład 7:** 192.168.35.202/26 → krok 64 → 192–255 → broadcast 192.168.35.255; 192.168.160.224/28 → hosty .225–.238.

**Pułapki na egzaminie**
- .0 lub .255 — niekoniecznie sieć/broadcast, patrz na maskę (przykład 5).
- Broadcast = sieć + krok **− 1**, inaczej wyjdzie następna sieć.
- Na prawo od „interesującego” w broadcast — 255.
- 192.158 i 192.168 to różne sieci (przykład 6).

**Sprawdź się**
1. Sieć i broadcast 10.0.0.77/28?
<details><summary>Odpowiedź</summary>Krok 16: 64 ≤ 77 < 80 → sieć 10.0.0.64, broadcast 10.0.0.79.</details>

2. Czy można dać komputerowi 192.168.1.64/26?
<details><summary>Odpowiedź</summary>Nie: 64 to wielokrotność kroku 64 — adres sieci.</details>

3. Ostatni host 192.168.8.0/22?
<details><summary>Odpowiedź</summary>Krok 4 w 3. oktecie: 8…11 → broadcast 192.168.11.255 → 192.168.11.254.</details>

## Podział na N podsieci
**Prostymi słowami.** Każdy pożyczony bit podwaja liczbę podsieci: 1 bit = 2, 2 = 4, 3 = 8.

### Algorytm
1. Bity b: 2^b ≥ N. 2. Nowy prefiks = stary + b. 3. Hostów = 2^(32 − nowy) − 2.

### Rozbiór: 192.168.2.0/24 na 8 podsieci
2^b ≥ 8 → b = 3 → /27 → 255.255.255.224; krok 32: .0 .32 .64 .96 .128 .160 .192 .224; hostów 2^5 − 2 = 30.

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
| 192.168.100.50/28 → 4 podsieci | sieć .48/28 (krok 16) → +2 bity → /30: **.48, .52, .56, .60** |

### Od liczby hostów do maski
Minimalne k: 2^k − 2 ≥ h → prefiks 32 − k. 100 hostów: 2^6 − 2 = 62 < 100, 2^7 − 2 = 126 ≥ 100 → k = 7 → /25.

**Pułapki na egzaminie**
- 24 podsieci: 4 bity = 16 — za mało, potrzeba **5 bitów**.
- Podsieci 2^b, hostów 2^(pozostałe) − 2 — nie myl.
- Hostów −2: 2^5 = 32, hostów 30.

**Sprawdź się**
1. 10.0.0.0/16 na 4 — maska?
<details><summary>Odpowiedź</summary>b = 2 → /18 → 255.255.192.0.</details>

2. Bitów dla 24 podsieci?
<details><summary>Odpowiedź</summary>5 (2^5 = 32 ≥ 24).</details>

3. Maska dla podsieci po 510 hostów?
<details><summary>Odpowiedź</summary>2^9 − 2 = 510 → /23 → 255.255.254.0.</details>

## Supersieci i sumaryzacja tras (supernetting, trasa sumaryczna)
**Prostymi słowami.** Sumaryzacja skleja sąsiednie sieci w jeden wpis: wspólne starsze bity zmieniającego się oktetu.

### Rozbiór: 4 sieci w jedną trasę
- 10.10.168.0/23, 170.0/23, 172.0/23, 174.0/24 → zakres 168–175.
- 168 = 1010**1**000, 175 = 1010**1**111 → wspólne 5 bitów → 8 + 8 + 5 = **/21** → **10.10.168.0/21**; /21 = krok 8, 168 to wielokrotność 8 ✓.

**Pułapki na egzaminie**
- Prefiks sumaryczny jest **krótszy** niż wyjściowe (/21 < /23).
- Początek sumy to wielokrotność nowego kroku (168 — wielokrotność 8).

**Sprawdź się**
1. Suma 192.168.0.0/24 i 192.168.1.0/24?
<details><summary>Odpowiedź</summary>0 = 00000000, 1 = 00000001 → wspólnych 7 bitów → 192.168.0.0/23.</details>

2. Po co sumaryzacja?
<details><summary>Odpowiedź</summary>Jednym wpisem w tabeli routingu opisać kilka sąsiednich sieci.</details>

## Zapis binarny adresu
**Prostymi słowami.** Oktet to 8 bitów z wagami 128 64 32 16 8 4 2 1; wartość — suma włączonych wag.

- 192.168.1.12 = `11000000.10101000.00000001.00001100`.
- `10101010.00001111.10100000.11111100` = **170.15.160.252**.

### Rozbiór: 168 na binarny
168 ≥ 128 → 1 (reszta 40); 40 < 64 → 0; 40 ≥ 32 → 1 (reszta 8); 8 < 16 → 0; 8 ≥ 8 → 1 (reszta 0); dalej 0 0 0 → 10101000.

### Rozbiór: 10101010 na dziesiętny
128 + 32 + 8 + 2 = 170.

**Pułapki na egzaminie**
- Oktet — dokładnie 8 cyfr: 1 = `00000001`.
- Waga najstarszego bitu — 128, nie 256.

**Sprawdź się**
1. 12 binarnie (8 bitów)?
<details><summary>Odpowiedź</summary>8 + 4 → 00001100.</details>

2. `11111100` = ?
<details><summary>Odpowiedź</summary>128+64+32+16+8+4 = 252.</details>

## Brama, routing, konfiguracja hosta
**Prostymi słowami.** Brama to wyjście z własnej sieci, zawsze w podsieci hosta.

### Brama i typowe usterki
- Brama domyślna (default gateway) — IP interfejsu rutera **w tej samej podsieci**, co host.
- Dwa hosty w LAN: ta sama sieć/maska, **różne IP** (jednakowe → konflikt adresów IP).
- LAN działa, Internet nie → błędny/brak **adresu bramy (rutera)**.

### Trasy i polecenia
- Routing statyczny: sieć + maska + next hop/interfejs.
- Windows: `route ADD 192.168.10.0 MASK 255.255.255.0 192.168.10.1 5`, `route print`.
- Linux: `ip addr add 152.168.1.200/16 dev eth1`; `ifconfig eth0 172.16.31.1 netmask 255.255.0.0`; `route add default gw …`; `ifup eth0` — włączenie interfejsu.
- IP na przełączniku L2 — **do zdalnego zarządzania** (WWW/SSH); ramki — po MAC.

### Rozbiór: jaką bramę dać hostowi
Host 192.168.10.20/24; ruter G0 192.168.10.1/24, G1 192.168.20.1/24 → sieć hosta 192.168.10.0/24 → brama 192.168.10.1 (G0).

**Pułapki na egzaminie**
- Brama z innej podsieci (192.168.20.1 dla hosta .10) nie działa.
- Jednakowe IP — konflikt.
- IP na przełączniku L2 — tylko do zarządzania.

**Sprawdź się**
1. Komputer pinga drukarkę, ale nie otwiera stron. Co najpierw?
<details><summary>Odpowiedź</summary>Adres bramy (brama domyślna); także DNS.</details>

2. K2 podłączony do G1 rutera. Brama?
<details><summary>Odpowiedź</summary>IP interfejsu G1 — jest w podsieci K2.</details>

## DHCP i APIPA
**Prostymi słowami.** DHCP wydaje ustawienia automatycznie; bez odpowiedzi Windows bierze APIPA 169.254.x.x.

- DHCP (Dynamic Host Configuration Protocol): IP, maska, brama, DNS. Dzierżawa (lease), zakres (scope) — przedział do rozdawania, wykluczenia — adresy zakresu, których się nie wydaje (np. drukarki).
- **Rezerwacja (zastrzeżenie)** — stały IP według **MAC** (drukarki, serwery).
- Brak odpowiedzi DHCP → **APIPA 169.254.x.x** (tylko lokalny segment).
- `ipconfig /release` — zwolnij; `/renew` — odnów dzierżawę; `/all` — DNS, MAC, DHCP.

### Rozbiór: komputer dostał 169.254.33.7
APIPA → DHCP milczy → sprawdź kabel/Wi‑Fi → serwer DHCP działa, zakres aktywny? → `ipconfig /release`, `ipconfig /renew`.

**Pułapki na egzaminie**
- Rezerwacja — po **MAC**, nie po nazwie ani IP.
- Wykluczony adres nie jest wydawany nikomu, zarezerwowany — jednemu MAC.
- `/renew` odnawia, `/all` tylko pokazuje.

**Sprawdź się**
1. Po czym DHCP rozpoznaje komputer przy rezerwacji?
<details><summary>Odpowiedź</summary>Po adresie MAC.</details>

2. Polecenie: MAC i DNS w Windows?
<details><summary>Odpowiedź</summary>ipconfig /all.</details>

## NAT (Network Address Translation)
**Prostymi słowami.** NAT podmienia adresy prywatne na publiczny, żeby wiele hostów wychodziło przez jeden adres.

- Prywatne adresy LAN → jeden lub kilka **publicznych** (18 hostów przez 5 adresów publicznych).
- PAT/NAPT (maskarada, overload) — wiele hostów za jednym IP, rozróżnianych po portach.
- Statyczny NAT — 1:1 (publikacja serwera), dynamiczny — z puli.
- Oznaka: lokalnie 192.168.0.5, strona pokazuje 195.182.130.24.
- Cisco: `ip nat inside` (LAN) / `ip nat outside` (Internet) na interfejsach.
- **NAT64** — translacja IPv6 ↔ IPv4.

### Rozbiór: jaki rodzaj NAT
Serwer 192.168.1.10 zawsze pod jednym publicznym adresem → statyczny NAT (1:1). W domu 5 komputerów, 1 publiczny IP → PAT (maskarada, overload).

**Pułapki na egzaminie**
- NAT nie szyfruje i nie jest VPN.
- Prywatny adres w `ipconfig` i inny na stronie „moje IP” — to działanie NAT.
- NAT64 — IPv6↔IPv4, nie „NAT dla 64 hostów”.

**Sprawdź się**
1. Wiele hostów przez jeden IP po portach?
<details><summary>Odpowiedź</summary>PAT / NAPT (maskarada, overload).</details>

2. NAT do publikacji serwera?
<details><summary>Odpowiedź</summary>Statyczny (1:1).</details>

## IPv6
**Prostymi słowami.** Adresy po 128 bitów w hex; zera wolno skracać.

### Format
- **128 bitów**, 8 bloków (hextetów) po **16 bitów** (4 cyfry hex), separator „:”.
- Zwykle **64 bity prefiks sieci / 64 bity identyfikator interfejsu** (EUI-64 lub losowy).
- Globalny unicast: **prefiks globalny (48) → identyfikator podsieci (16) → identyfikator interfejsu (64)**.
- W IPv6 **nie ma broadcast** — zamiast niego multicast; autokonfiguracja SLAAC.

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

Po pierwszych znakach: `2…` lub `3…` — globalny, `fe80` — link-local, `fd…` — prywatny, `ff…` — multicast.

### Zasady skracania zapisu
1. Zera wiodące w bloku się pomija: `0db8` → `db8`, `0000` → `0`.
2. **Jeden raz** ciąg zerowych bloków → `::`; dwóch `::` być nie może; zer wewnątrz bloku (`80ab`) nie usuwa się.

- `2020:0dc8:0000:0001:0000:0000:0000:0001` → **2020:dc8:0:1::1**.
- `2001:0:db8::1410:80ab` → 2001:0000:0db8:0000:0000:0000:1410:80ab (widać 5 bloków → `::` = 3).
- Poprawny `1234:9ABC::123:DEF4`; niepoprawne: dwa `::`, blok > 4 cyfr, znaki spoza 0–F.

### Rozbiór: skracanie krok po kroku
```
2020:0dc8:0000:0001:
0000:0000:0000:0001
1) zera wiodące:
2020:dc8:0:1:0:0:0:1
2) najdłuższa seria (3) → ::
2020:dc8:0:1::1
```

**Pułapki na egzaminie**
- Link-local — **fe80**, nie fec0 ani ff.
- „Broadcast IPv6” — zawsze błędne.
- Litera G (`2001:db8::g1`) — adres niepoprawny.
- `::1` — loopback, `::` — nieokreślony.

**Sprawdź się**
1. Typ `fe80::1a2b:3cff:fe4d:5e6f`?
<details><summary>Odpowiedź</summary>Link-local (fe80::/10), odpowiednik APIPA.</details>

2. Ile bloków kryje `::` w `2001:db8::1`?
<details><summary>Odpowiedź</summary>Widać 3 → 8 − 3 = 5.</details>

3. `2001::db8::1` poprawny?
<details><summary>Odpowiedź</summary>Nie: :: dwukrotnie.</details>

## Częste pułapki na egzaminie
**Prostymi słowami.** Sprawdzaj „−2”, podobne liczby i maskę.

- Hostów = 2^n − **2**: /22 → **1022**, /27 → 30, /29 → **6**, /24 → 254.
- 172.168.x.x, 172.32.x.x — **publiczne**; prywatne 172.16–172.31.
- APIPA = **169.254.0.1–169.254.255.254**.
- Broadcast — w części hosta **same jedynki**; sieć — zera.
- IPv6: link-local **FE80**, global **2000::/3**, multicast **ff00::/8**, loopback **::1**; `::` — **jeden raz**, tylko zerowe bloki.
- „/n” = liczba **jedynek**; maska z przerwą (255.250.255.0) błędna.
- 24 podsieci — 5 bitów (2^4=16 < 24).
- Brama — w **jego** podsieci (K2 za G1 → IP G1).
- MAC — 48 bitów, warstwa 2; IP — 32 bity, warstwa 3.

**Sprawdź się**
1. Hostów w /27 i dlaczego nie 32?
<details><summary>Odpowiedź</summary>30: jeden adres — sieć, jeden — broadcast.</details>

2. 172.32.0.1 prywatny?
<details><summary>Odpowiedź</summary>Nie: prywatne 172.x — tylko 172.16–172.31.</details>

3. Warstwy OSI dla MAC i IP?
<details><summary>Odpowiedź</summary>MAC — 2 (łącza danych), IP — 3 (sieciowa).</details>
