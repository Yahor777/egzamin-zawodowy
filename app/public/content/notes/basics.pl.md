# Podstawy: systemy liczbowe, logika, elektrotechnika

## Systemy liczbowe
**Prostymi słowami.** System liczbowy to sposób zapisu liczb; komputer pracuje w dwójkowym (dwa stany tranzystora).

| System | Nazwa | Podstawa | Oznaczenia |
|---|---|---|---|
| Dwójkowy | binarny | 2 | `1010(2)`, `1010b`, `1010 B` |
| Ósemkowy | oktalny | 8 | `17(8)`, `17o`, `17 O`, `17q` |
| Dziesiętny | dziesiętny | 10 | `129(10)`, `128 D` |
| Szesnastkowy | heksadecymalny | 16 | `AB(16)`, `80h`, `0x80`, **`#108`** |

- Cyfry: dwójkowy 0–1, ósemkowy 0–7, hex 0–9 i A–F (A=10, B=11, C=12, D=13, E=14, F=15).
- System w pytaniu — po indeksie `(2)`, `(16)` albo literze: b/B — 2, o/O/q — 8, D — 10, h, `0x`, `#` — 16.
- IP 172.16.0.1 zapisany jest w systemie **dziesiętnym** (oktety 0–255).

### Metody konwersji
Waga cyfry = podstawa do potęgi pozycji (352 = 3·100 + 5·10 + 2·1); w dwójkowym wagi 1, 2, 4, 8, 16…

**Dziesiętny → dwójkowy:** dzielimy przez 2, reszty od dołu do góry; albo odejmujemy wagi 128, 64, 32, 16, 8, 4, 2, 1.
- 129 = 128 + 1 → **10000001**; 51 = 32 + 16 + 2 + 1 → **110011**
- 111 = 64+32+8+4+2+1 → **1101111**; 240 = 128+64+32+16 → **11110000**

```
51/2=25 r.1   6/2=3 r.0
25/2=12 r.1   3/2=1 r.1
12/2= 6 r.0   1/2=0 r.1
od dołu do góry: 110011
```

**Dwójkowy → dziesiętny:** suma wag jedynek: 11110000 = 128+64+32+16 = 240.

**Hex ↔ dwójkowy:** cyfra hex = **4 bity** (tetrada): BACA → 1011 1010 1100 1010; 91h → **10010001**; 110h → 1 0001 0000 → minimum **9 bitów**.

**Oct ↔ dwójkowy:** cyfra ósemkowa = **3 bity**.
- 563(8) → 101 110 011 → 1 0111 0011 → **173(16)**
- 54321(8) → 101 100 011 010 001 → 0101 1000 1101 0001 → **58D1(16)**
- 1E2F(16) → 0001 1110 0010 1111 → 1 111 000 101 111 → **17057(8)**

**Hex → dziesiętny:** AB = 10·16 + 11 = **171**; FF = **255**; CD = 205; 80h = 128.

**Dziesiętny → hex:** 205 / 16 = 12 reszty 13 → C, D → **CD** (sprawdzenie: 12·16 + 13 = 205).

### Potęgi dwójki (do zapamiętania)
| 2^n | Wartość | 2^n | Wartość |
|---|---|---|---|
| 2^0 | 1 | 2^8 | 256 |
| 2^1 | 2 | 2^9 | 512 |
| 2^2 | 4 | 2^10 | 1024 (Ki) |
| 2^3 | 8 | 2^16 | 65 536 |
| 2^4 | 16 | 2^20 | 1 048 576 (Mi) |
| 2^5 | 32 | 2^24 | 16 777 216 |
| 2^6 | 64 | 2^30 | ≈ 1,07·10^9 (Gi) |
| 2^7 | 128 | 2^32 | 4 294 967 296 (4 Gi) |

Tetrady: 0=0000, 1=0001, 2=0010, 3=0011, 4=0100, 5=0101, 6=0110, 7=0111, 8=1000, 9=1001, A=1010, B=1011, C=1100, D=1101, E=1110, F=1111.

Hostów w /20: 32 − 20 = 12 bitów → 2^12 = 1024 · 4 = 4096 → 4096 − 2 = 4094.

### Arytmetyka
- Dodawanie: 0+0=0, 0+1=1, 1+1=10 (przeniesienie 1), 1+1+1=11.
- 1010 + 111 = 10 + 7 = **17** (10001); 1001101 + 11001 = 77 + 25 = 102 = **1100110**.
- 10101101 − 10100 = 173 − 20 = 153 = **10011001**; 60A h − 3BF h = 1546 − 959 = 587 = **24B h**.

```
  1010    od prawej: 0+1=1
+ 0111    1+1=0, przen. 1
------    0+1+1=0, przen. 1
 10001    1+0+1=0, przen. 1 → 1
```

### Kolory RGB
- `#RRGGBB`: po 1 bajcie (0–255 = 00–FF, dwie cyfry hex) na czerwony, zielony, niebieski.
- RGB(255, 170, 129): 255 → FF, 170 = 10·16 + 10 → AA, 129 = 8·16 + 1 → 81 → **#FFAA81**. W ABCDEF niebieski = EF = **239**.

### Pułapki i sprawdzenie: systemy liczbowe
**Pułapki na egzaminie**
- Oct ↔ hex — tylko przez dwójkowy.
- `#108` — zapis szesnastkowy, nie numer.
- `10h` = 16, nie dziesięć.
- Bity grupuj **od prawej do lewej**, z lewej dopełniaj zerami.

**Sprawdź się**
1. 2F(16) w dziesiętnym?
<details><summary>Odpowiedź</summary>2·16 + 15 = 47.</details>

2. 17(8) w dwójkowym?
<details><summary>Odpowiedź</summary>1 → 001, 7 → 111 → 1111 (= 15).</details>

3. Minimum bitów dla 110h?
<details><summary>Odpowiedź</summary>9 bitów: 1 0001 0000.</details>

## Liczby ujemne: ZM i U2
**Prostymi słowami.** Minus koduje się znak-modułem (ZM) lub kodem U2, w którym najstarszy bit ma ujemną wagę.

### Znak-moduł
- **Znak-moduł (ZM):** najstarszy bit to znak (1 = minus), reszta to moduł: 12 = 0001100 → −12 → **10001100**.
- Wada: dwa zera (00000000 i 10000000), niewygodne dodawanie.

### Kod uzupełnień do dwóch U2
- **Kod uzupełnień do dwóch (U2, two's complement):** najstarszy bit ma wagę **−128** (8 bitów); zakres −128…127.
- 11110101(U2) = −128 + 64+32+16+4+1 = −128 + 117 = **−11**.
- −x: odwrócić bity x i dodać 1: −11: 00001011 → 11110100 → **11110101**.

**Pułapki na egzaminie**
- W U2 nie wolno „odrzucić pierwszej jedynki” i czytać modułu — tak czyta się ZM.
- −12: ZM = 10001100, U2 = 11110100.
- Najstarszy bit 0 w U2 — liczba dodatnia, czytana jak zwykle.

**Sprawdź się**
1. 10000001 w U2?
<details><summary>Odpowiedź</summary>−128 + 1 = −127.</details>

2. −1 w U2 (8 bitów)?
<details><summary>Odpowiedź</summary>00000001 → 11111110 → +1 = 11111111.</details>

## Liczby zmiennoprzecinkowe
**Prostymi słowami.** IEEE 754 przechowuje znak, mantysę i cechę — dzięki temu 32/64 bity mieszczą bardzo duże i małe liczby ułamkowe.

- Format IEEE 754: **znak (S) + cecha (E) + mantysa (M)**. Single — 32 bity (1+8+23), double — 64 bity (1+11+52).
- Wartość = (−1)^S · 1,M · 2^(E − przesunięcie), przesunięcie 127 dla single: E = 127 → wykładnik 0, E = 126 → −1.
- **FPU** (Floating Point Unit, koprocesor) — zmiennoprzecinkowe; **ALU** — całkowite i logika, wynik trafia do **akumulatora**.

### Rozbiór: liczba 6 w single
6 = 110(2) = 1,10 · 2^2 → S = 0; E = 2 + 127 = 129 = 10000001; M = 10000… (po „1,”).

**Pułapki na egzaminie**
- „Cecha” — wykładnik, „mantysa” — część ułamkowa.
- Ułamkowe — FPU, całkowite i logika — ALU.
- Single 1+8+23 = 32; double 1+11+52 = 64.

**Sprawdź się**
1. Trzy pola IEEE 754?
<details><summary>Odpowiedź</summary>Znak, cecha, mantysa.</details>

2. Który blok liczy zmiennoprzecinkowe?
<details><summary>Odpowiedź</summary>FPU (koprocesor).</details>

## Jednostki informacji
**Prostymi słowami.** Bit to 0/1, bajt — 8 bitów; kB = 1000 B, KiB = 1024 B.

### Bity, bajty, przedrostki
- 1 bit (b) — 0/1; **1 bajt (B) = 8 bitów**; półbajt (nibble) = 4 bity. Małe b — bit, wielkie B — bajt.
- SI: 1 kB = 1000 B, 1 MB = 10^6 B, 1 GB = 10^9 B (producenci dysków) — dlatego „500 GB” w Windows (2^30) jest mniejszy.
- IEC: **1 KiB = 1024 B**, 1 MiB = 1024 KiB = 2^20 B, **1 GiB = 2^30 B**, 1 TiB = 2^40 B.
- 2^32 B = **4 GiB** — granica adresowania 32-bitowego (2^32 komórek po 1 bajcie).
- 2 KiB = 2 · 1024 = 2048 B · 8 = **16 384 bitów**.
- Mb/s ≠ MB/s: 8 Mb/s = 1 MB/s.

### Klastry
- Klaster (jednostka alokacji): plik zajmuje **całkowitą liczbę klastrów**; miejsce = ⌈rozmiar / klaster⌉ · klaster; nawet plik 1 B — minimum 1 klaster, licz każdy plik osobno.
- Plik 2570 B: 2048 → 2570 / 2048 = 1,25 → 2 kl. = 4096 B; **3072 → 1 kl. = 3072 B** (minimum); 4096 → 4096; 8192 → 8192.

**Pułapki na egzaminie**
- 8 Mb/s = 1 MB/s, nie 8 MB/s.
- KiB = 1024 B, kB = 1000 B; w odpowiedziach 2 KiB = 2048 B.
- Kilka plików: nie sumuj rozmiarów — klastry każdego pliku osobno.
- Większy klaster nie zawsze więcej miejsca: 3072 daje mniej niż 2048.

**Sprawdź się**
1. Bitów w 1 KiB?
<details><summary>Odpowiedź</summary>1024 · 8 = 8192.</details>

2. Trzy pliki po 100 B, klaster 4096 B?
<details><summary>Odpowiedź</summary>3 klastry = 12 288 B.</details>

3. Ile pamięci adresuje adres 32-bitowy?
<details><summary>Odpowiedź</summary>2^32 B = 4 GiB.</details>

## Bramki logiczne
**Prostymi słowami.** Bramka oblicza regułę na zerach i jedynkach.

| Bramka | Nazwa | Funkcja | Wyjście = 1, gdy |
|---|---|---|---|
| **AND** | iloczyn (koniunkcja) | Y = A·B | **oba** wejścia 1 |
| **OR** | suma (alternatywa) | Y = A + B | co najmniej jedno wejście 1 |
| **NOT** | negacja | Y = ¬A | wejście 0 |
| **NAND** | iloczyn z negacją | Y = ¬(A·B) | nie oba 1 |
| **NOR** | **alternatywa z negacją** | Y = ¬(A+B) | oba 0 |
| **XOR** | **różnica symetryczna** (suma modulo 2) | Y = A⊕B | wejścia **różne** |
| XNOR | równoważność | Y = ¬(A⊕B) | wejścia równe |

### Tablice prawdy
Tablica prawdy, kolumny: A B → AND OR NAND NOR XOR XNOR.

```
A B  AND OR NAND NOR XOR XNOR
0 0   0   0   1   1   0   1
0 1   0   1   1   0   1   0
1 0   0   1   1   0   1   0
1 1   1   1   0   0   0   1
```

### Symbole i schematy
- AND — kształt „D” (ANSI) lub `&` (IEC); OR — wygięty lub `≥1` („co najmniej jedna 1”); XOR — `=1` („dokładnie jedna 1”); kółko na wyjściu = negacja.
- Półsumator: S = A XOR B, C = A AND B; A=1, B=1: 1 + 1 = 10 → **S(W)=0, C=1**.
- **Rejestry** — zestaw przerzutników typu D; liczniki też na przerzutnikach; przerzutnik pamięta 1 bit.

**Pułapki na egzaminie**
- NOR — „alternatywa z negacją”; „iloczyn z negacją” to NAND.
- XOR = „różnica symetryczna”; „suma” to OR.
- AND z kółkiem na wyjściu — NAND.

**Sprawdź się**
1. Bramka: 1 tylko przy różnych wejściach?
<details><summary>Odpowiedź</summary>XOR (różnica symetryczna).</details>

2. NOR przy A=0, B=0?
<details><summary>Odpowiedź</summary>1: OR daje 0, negacja — 1.</details>

3. Symbol `≥1`?
<details><summary>Odpowiedź</summary>OR w notacji IEC.</details>

## Algebra Boole’a
**Prostymi słowami.** Upraszczanie wyrażeń logicznych: „·” = AND, „+” = OR, „¬” = NOT.

### Podstawowe prawa
- A + 0 = A; A · 1 = A; A + 1 = 1; A · 0 = 0.
- A + A = A; A · A = A; A + ¬A = 1; A · ¬A = 0; ¬¬A = A.
- Pochłanianie: **A + A·B = A**; A·(A + B) = A.
- De Morgan: ¬(A·B) = ¬A + ¬B; ¬(A + B) = ¬A · ¬B.
- Rozdzielność: A·(B + C) = A·B + A·C; A + B·C = (A + B)(A + C).

### Rozbiór
f = a·b + b = b·(a + 1) = b·1 = b (pochłanianie).

**Pułapki na egzaminie**
- A + A = A, a nie 2A.
- ¬(A·B) ≠ ¬A·¬B: AND zmienia się na OR.

**Sprawdź się**
1. Uprość A + A·B.
<details><summary>Odpowiedź</summary>A (pochłanianie).</details>

2. ¬(A + B) wg de Morgana?
<details><summary>Odpowiedź</summary>¬A · ¬B.</details>

## Elektryczność: wielkości i jednostki (SI)
**Prostymi słowami.** Napięcie wywołuje prąd, rezystancja mu przeszkadza, moc to praca na sekundę.

| Wielkość | Nazwa | Symbol | Jednostka |
|---|---|---|---|
| Napięcie | napięcie | U | **wolt (V)** |
| Natężenie prądu | natężenie prądu | I | amper (A) |
| Rezystancja | rezystancja, opór | R | **om (Ω)** |
| Moc | moc | **P** | **wat (W)** = 1 J / 1 s |
| Praca/energia | praca, energia | W, E | dżul (J), kWh |
| Pojemność | pojemność elektryczna | C | **farad (F)** |
| Indukcyjność | indukcyjność | L | henr (H) |
| Częstotliwość | częstotliwość | f | herc (Hz) |
| Ładunek | ładunek | Q | kulomb (C) |

C — symbol pojemności i jednostka ładunku; W — symbol pracy i jednostka mocy.

### Wzory
- **Prawo Ohma:** U = I · R → I = U / R, R = U / I.
- **Moc:** P = U · I = I²·R = U²/R; 1 W = 1 J przez **1 sekundę**; 450 W = **0,45 kW**.
- Zasilacz 12 V, 1,5625 A → P = 12 · 1,5625 ≈ **18,75 W**.
- **Pojemność** C = Q / U (ładunek do potencjału); **indukcyjność** — zdolność obwodu z prądem do wytwarzania strumienia magnetycznego.
- Szeregowo R = R1 + R2; równolegle 1/R = 1/R1 + 1/R2 (mniej niż najmniejsza).
- Dwa po 100 Ω: szeregowo 200 Ω; równolegle 1/R = 1/100 + 1/100 = 2/100 → R = 50 Ω.

### Elementy i sieć
- Bierne: **rezystor, kondensator, cewka**; czynne (wzmacniają/przełączają): **tranzystor**, układy scalone.
- Transformator — **indukcja elektromagnetyczna** między uzwojeniami, zmienia napięcie.
- AC (prąd przemienny) w sieci 230 V, 50 Hz; DC — prąd stały; zasilacz PC: 230 V AC → niskie DC.

### Przyrządy pomiarowe
- **Woltomierz** — napięcie (równolegle), amperomierz — prąd (szeregowo), omomierz — rezystancja, **multimetr** — wszystko; **watomierz** — **moc czynna**.
- Oscyloskop — przebieg sygnału; **sonda logiczna** — stan wyjścia; **impulsator** — impuls na wejście; karta POST — kody POST.
- DDR4 — **1,2 V**, DDR3 — 1,5 V, **DDR3L — 1,35 V** (L = low voltage); PCI-E 6-pin — **+12 V na 3 liniach**.

**Pułapki na egzaminie**
- Farad — pojemność; om — rezystancja.
- Symbol mocy **P**, W — wat.
- Tranzystor czynny, kondensator bierny.
- Sonda — **wyjście**, impulsator — **wejście**.

**Sprawdź się**
1. Prąd urządzenia 60 W przy 230 V?
<details><summary>Odpowiedź</summary>I = P / U = 60 / 230 ≈ 0,26 A.</details>

2. Przyrząd do mocy czynnej?
<details><summary>Odpowiedź</summary>Watomierz.</details>

3. Napięcie DDR3L?
<details><summary>Odpowiedź</summary>1,35 V.</details>

## Transmisja danych
**Prostymi słowami.** Równoległa — po kilku liniach, szeregowa — bit za bitem; szybkie interfejsy są dziś szeregowe.

- Równoległa synchroniczna: linie odczytywane jednocześnie według taktu **CLK** (clock).
- Szeregowa: USB, SATA, PCIe, Thunderbolt.

| Tryb | Analogia |
|---|---|
| Simplex — w jedną stronę | radio: tylko słuchasz |
| Half duplex — na przemian | krótkofalówka: na zmianę |
| Full duplex — jednocześnie | telefon: obaj naraz |

**Pułapki na egzaminie**
- USB, SATA, PCIe — szeregowe.
- Half duplex — „na zmianę”, nie „połowa szybkości”.

**Sprawdź się**
1. Tryb krótkofalówki „wciśnij i mów”?
<details><summary>Odpowiedź</summary>Half duplex.</details>

2. SATA — równoległy czy szeregowy?
<details><summary>Odpowiedź</summary>Szeregowy.</details>

## Częste pułapki na egzaminie
**Prostymi słowami.** Sprawdzaj podobne oznaczenia: b/B, kB/KiB, NAND/NOR.

- Cyfra hex = 4 bity, ósemkowa = 3 bity; oct↔hex **przez dwójkowy**.
- U2: najstarszy bit — **ujemna waga** (−128); 11110101 = −11. ZM: −12 = 10001100.
- KiB = 1024 B, kB = 1000 B; 2 KiB = 16 384 bitów; 2^32 B = 4 GiB.
- NOR = „alternatywa z negacją”, NAND = „iloczyn z negacją”, XOR = „różnica symetryczna”, AND = koniunkcja.
- Farad — pojemność; om — rezystancja; wolt — napięcie; P — moc.
- Watomierz — moc czynna; woltomierz — napięcie zasilacza.
- Bierny — **kondensator**; tranzystor czynny. FPU — obliczenia zmiennoprzecinkowe.

**Sprawdź się**
1. Bitów w 2 KiB?
<details><summary>Odpowiedź</summary>2048 · 8 = 16 384.</details>

2. Nazwa NAND?
<details><summary>Odpowiedź</summary>Iloczyn z negacją.</details>

3. Bierny: tranzystor czy kondensator?
<details><summary>Odpowiedź</summary>Kondensator.</details>
