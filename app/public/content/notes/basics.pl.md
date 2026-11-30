# Podstawy: systemy liczbowe, logika, elektrotechnika

## Systemy liczbowe

**Prostymi słowami.** System liczbowy to sposób zapisywania liczb. Liczymy dziesiątkami, bo mamy 10 palców. Komputer liczy dwójkami, bo tranzystor ma dwa stany: płynie prąd (1) albo nie płynie (0). System szesnastkowy i ósemkowy ludzie wymyślili, żeby krócej zapisywać długie liczby binarne.

| System | Nazwa | Podstawa | Oznaczenia |
|---|---|---|---|
| Dwójkowy | binarny | 2 | `1010(2)`, `1010b`, `1010 B` |
| Ósemkowy | oktalny | 8 | `17(8)`, `17o`, `17 O`, `17q` |
| Dziesiętny | dziesiętny | 10 | `129(10)`, `128 D` |
| Szesnastkowy | heksadecymalny | 16 | `AB(16)`, `80h`, `0x80`, **`#108`** |

- Podstawa — ile różnych cyfr ma system. W dwójkowym cyfry 0 i 1, w ósemkowym 0–7, w szesnastkowym 0–9 i A–F.
- Jak rozpoznać system w pytaniu: po indeksie w nawiasie `(2)`, `(16)` albo po literze za liczbą: b/B — dwójkowy, o/O/q — ósemkowy, D — dziesiętny, h, `0x` lub `#` — szesnastkowy.
- Cyfry hex: A=10, B=11, C=12, D=13, E=14, F=15. Litery są potrzebne, bo dla „dziesięciu”–„piętnastu” nie ma osobnych cyfr arabskich.
- Adres IP 172.16.0.1 zapisany jest w systemie **dziesiętnym** (każdy oktet to zwykła liczba dziesiętna 0–255).

### Metody konwersji

Główna idea: w każdym systemie cyfra „waży” tyle, ile wynosi podstawa do potęgi jej pozycji. W dziesiętnym 352 = 3·100 + 5·10 + 2·1. W dwójkowym wagi to 1, 2, 4, 8, 16…

**Dziesiętny → dwójkowy:** dzielimy przez 2, zapisujemy reszty od dołu do góry; albo odejmujemy wagi 128, 64, 32, 16, 8, 4, 2, 1.
- 129 = 128 + 1 → **10000001**
- 51 = 32 + 16 + 2 + 1 → **110011**
- 111 = 64+32+8+4+2+1 → **1101111**
- 240 = 128+64+32+16 → **11110000**

Rozbiór przez dzielenie dla 51:

```
51 / 2 = 25 reszty 1
25 / 2 = 12 reszty 1
12 / 2 =  6 reszty 0
 6 / 2 =  3 reszty 0
 3 / 2 =  1 reszty 1
 1 / 2 =  0 reszty 1
od dołu do góry: 110011
```

**Dwójkowy → dziesiętny:** suma wag jedynek. 11110000 = 240.

```
1   1   1   1   0 0 0 0
128+64+32+16          = 240
```

**Hex ↔ dwójkowy:** każda cyfra hex = **4 bity** (tetrada).
- BACA → 1011 1010 1100 1010
- 91h → 1001 0001 → **10010001**
- 110h → 1 0001 0000 → minimum **9 bitów**

Dlaczego dokładnie 4 bity: 2^4 = 16, czyli cztery bity dają dokładnie 16 kombinacji — po jednej na każdą cyfrę hex. Dlatego konwersja idzie „cyfra po cyfrze”, bez dzielenia. W 110h najstarsza jedynka zajmuje 1 bit (zera wiodące niepotrzebne), plus dwie tetrady po 4: 1 + 8 = 9 bitów.

**Oct ↔ dwójkowy:** każda cyfra ósemkowa = **3 bity**.
- 563(8) → 101 110 011 → 1 0111 0011 → **173(16)**
- 54321(8) → 101 100 011 010 001 → 0101 1000 1101 0001 → **58D1(16)**
- 1E2F(16) → 0001 1110 0010 1111 → 1 111 000 101 111 → **17057(8)**

Dlaczego 3 bity: 2^3 = 8. Między ósemkowym a szesnastkowym nie ma drogi na skróty: przechodzimy przez dwójkowy i przegrupowujemy bity od prawej do lewej.

```
563(8): 5   6   3
       101 110 011
po 4 od prawej:
       1 0111 0011
       1   7    3  → 173(16)
```

**Hex → dziesiętny:** AB = 10·16 + 11 = **171**; FF = **255**; CD = 205; 80h = 128.

**Dziesiętny → hex:** 205 / 16 = 12 reszty 13 → **CD**.

```
205 / 16 = 12, reszty 13
12 = C, 13 = D → CD
sprawdzenie: 12·16 + 13 = 205
```

### Potęgi dwójki (do zapamiętania)

Po co: prawie wszystkie odpowiedzi o maskach, hostach, pamięci i jednostkach to potęgi dwójki. Każda następna to podwojenie poprzedniej.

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

Szesnastkowy ↔ dwójkowy (tetrady): 0=0000, 1=0001, 2=0010, 3=0011, 4=0100, 5=0101, 6=0110, 7=0111, 8=1000, 9=1001, A=1010, B=1011, C=1100, D=1101, E=1110, F=1111.

Wskazówka: duże potęgi składają się z małych. 2^20 = 2^10 · 2^10 ≈ milion, 2^30 ≈ miliard, 2^32 = 4 · 2^30 ≈ 4 miliardy.

Rozbiór: ile hostów w /20?

```
32 − 20 = 12 bitów hosta
2^12 = 2^10 · 2^2
     = 1024 · 4 = 4096
4096 − 2 = 4094
```

### Arytmetyka

Dodawanie w dwójkowym — jak pisemne w szkole, tylko „przepełnienie” następuje nie przy 10, lecz przy 2.

- Dodawanie w dwójkowym: 0+0=0, 0+1=1, 1+1=10 (przeniesienie 1), 1+1+1=11.
- 1010 + 111 = 10 + 7 = **17** (10001).
- 1001101 + 11001 = 77 + 25 = 102 = **1100110**.
- 10101101 − 10100 = 173 − 20 = 153 = **10011001**.
- 60A h − 3BF h = 1546 − 959 = 587 = **24B h**.

Rozbiór pisemny 1010 + 111:

```
  1010
+ 0111
------
 10001
od prawej: 0+1=1
        1+1=0, przeniesienie 1
        0+1+1=0, przeniesienie 1
        1+0+1=0, przeniesienie 1
        przeniesienie → 1
```

Pewny sposób na egzaminie: przelicz obie liczby na dziesiętne, policz i przełóż odpowiedź z powrotem (jak w przykładach wyżej).

### Kolory RGB
- Zapis `#RRGGBB`, po 1 bajcie (0–255 = 00–FF) na kanał.
- Każdy kanał (czerwony, zielony, niebieski) to jedna liczba 0–255, czyli dwie cyfry hex.
- RGB(255, 170, 129) → **#FFAA81**. W ABCDEF niebieski = EF = **239**.

```
255 → FF
170 = 10·16 + 10 → AA
129 = 8·16 + 1   → 81
#FFAA81
```

### Pułapki i sprawdzenie: systemy liczbowe

**Pułapki na egzaminie**

- Oct ↔ hex nie przelicza się bezpośrednio: tylko przez dwójkowy.
- `#108` w pytaniu to zapis szesnastkowy, a nie numer.
- 10 w hex to szesnaście, a nie dziesięć: `10h` = 16.
- Przy grupowaniu bitów licz grupy **od prawej do lewej**, z lewej dopełniaj zerami.

**Sprawdź się**

1. Ile wynosi 2F(16) w dziesiętnym?
<details><summary>Odpowiedź</summary>

2·16 + 15 = **47**.

</details>

2. Przelicz 17(8) na dwójkowy.
<details><summary>Odpowiedź</summary>

1 → 001, 7 → 111 → **1111** (= 15).

</details>

3. Jaki minimalny rozmiar w bitach ma liczba 110h?
<details><summary>Odpowiedź</summary>

9 bitów: 1 0001 0000.

</details>

## Liczby ujemne: ZM i U2

**Prostymi słowami.** Komputer nie ma znaku „minus” — tylko zera i jedynki. Trzeba więc zakodować minus bitem. Są dwa sposoby. ZM: „pierwszy bit to flaga minusa”. U2: pierwszy bit dostaje ujemną wagę; to wygodniejsze dla procesora, dlatego U2 używane jest wszędzie.

### Znak-moduł

- **Znak-moduł (ZM):** najstarszy bit to znak (1 = minus), reszta to moduł. −12 → **10001100**.

```
12 = 0001100 (7 bitów modułu)
minus → najstarszy bit 1
−12 = 1 0001100
```

Wada ZM: są dwa zera (00000000 i 10000000), a dodawanie działa niewygodnie.

### Kod uzupełnień do dwóch U2

- **Kod uzupełnień do dwóch (U2, two's complement):** najstarszy bit ma wagę **−128** (dla 8 bitów).
  - 11110101(U2) = −128 + 117 = **−11**.
  - Otrzymanie −x: odwrócić bity x i dodać 1. −11: 00001011 → 11110100 → **11110101**.
  - Zakres 8 bitów: −128…127.

Rozbiór 11110101(U2) po wagach:

```
waga: −128 64 32 16 8 4 2 1
bit:    1  1  1  1 0 1 0 1
−128 + 64+32+16+4+1
= −128 + 117 = −11
```

Dlaczego zakres niesymetryczny: zero jest jedno i zajmuje miejsce wśród „dodatnich” (najstarszy bit 0). Dlatego dodatnich do 127, a ujemnych do −128.

**Pułapki na egzaminie**

- W U2 nie można po prostu „odrzucić pierwszej jedynki” i przeczytać moduł — tak czyta się ZM, a nie U2.
- W ZM −12 = 10001100, a w U2 −12 = 11110100 — to różne odpowiedzi.
- Jeśli najstarszy bit w U2 to 0, liczba jest dodatnia i czyta się ją jak zwykle.

**Sprawdź się**

1. Ile wynosi 10000001 w U2?
<details><summary>Odpowiedź</summary>

−128 + 1 = **−127**.

</details>

2. Zapisz −1 w U2 (8 bitów).
<details><summary>Odpowiedź</summary>

1 = 00000001 → odwrócenie 11111110 → +1 = **11111111**.

</details>

## Liczby zmiennoprzecinkowe

**Prostymi słowami.** To „zapis naukowy” dla komputera. Jak w fizyce pisze się 3,0·10^8 zamiast 300 000 000, tak komputer przechowuje osobno znak, „cyfry” (mantysę) i „przesunięcie przecinka” (cechę). Tak w 32 bitach mieszczą się i bardzo duże, i bardzo małe liczby ułamkowe.

- Format IEEE 754: **znak (S) + cecha (E) + mantysa (M)**. Single — 32 bity (1+8+23), double — 64 bity (1+11+52).
- Wartość = (−1)^S · 1,M · 2^(E − przesunięcie) (przesunięcie 127 dla single).
- Przesunięcie jest potrzebne, żeby przechowywać też ujemne wykładniki bez osobnego znaku: E = 127 znaczy wykładnik 0, E = 126 — wykładnik −1.
- Blok sprzętowy: **FPU** (Floating Point Unit, koprocesor); arytmetyka/logika całkowitoliczbowa — **ALU**, wynik trafia do **akumulatora**.

### Rozbiór: liczba 6 w single

```
6 = 110(2) = 1,10 · 2^2
S = 0 (plus)
E = 2 + 127 = 129
  = 10000001
M = 10000… (po „1,”)
```

**Pułapki na egzaminie**

- „Cecha” to wykładnik, a „mantysa” — część ułamkowa. Nie myl.
- Obliczenia ułamkowe — FPU, całkowite i logika — ALU.
- Single: 1+8+23 = 32; double: 1+11+52 = 64.

**Sprawdź się**

1. Z jakich trzech pól składa się liczba w IEEE 754?
<details><summary>Odpowiedź</summary>

Znak, cecha, mantysa.

</details>

2. Który blok procesora liczy liczby zmiennoprzecinkowe?
<details><summary>Odpowiedź</summary>

FPU (koprocesor).

</details>

## Jednostki informacji

**Prostymi słowami.** Bit to jedna „lampka” (0 lub 1), bajt to 8 lampek. Zamieszanie jest z przedrostkami: w sklepie „kilo” = 1000, a w pamięci komputera wygodniejsze jest 1024 = 2^10. Dlatego są dwa systemy przedrostków: kB (1000) i KiB (1024).

### Bity, bajty, przedrostki

- 1 bit (b) — 0/1; **1 bajt (B) = 8 bitów**; półbajt (nibble) = 4 bity.
- Małe b — bit, wielkie B — bajt. To główny klucz do zadań o szybkości.
- Dziesiętne przedrostki SI: 1 kB = 1000 B, 1 MB = 10^6 B, 1 GB = 10^9 B (producenci dysków).
- Dwójkowe IEC: **1 KiB = 1024 B**, 1 MiB = 1024 KiB = 2^20 B, **1 GiB = 2^30 B**, 1 TiB = 2^40 B.
- Dlatego dysk „500 GB” w Windows widać jako mniejszy: producent liczy po 10^9, a system po 2^30.
- 2^32 B = **4 GiB** (granica adresowania systemu 32-bitowego). Adres 32-bitowy daje 2^32 różnych komórek po 1 bajcie.
- 2 KiB = 2048 B = **16 384 bitów**.
- Szybkość: Mb/s (megabity) ≠ MB/s (megabajty): 8 Mb/s = 1 MB/s.

```
2 KiB = 2 · 1024 = 2048 B
2048 B · 8 = 16 384 bitów
```

### Klastry

- Klaster (jednostka alokacji): plik zajmuje **całkowitą liczbę klastrów**; miejsce = ⌈rozmiar / klaster⌉ · klaster.
  - Plik 2570 B, opcje 2048 / 3072 / 4096 / 8192: 2048 → 2 kl. = 4096 B; **3072 → 1 kl. = 3072 B** (minimum); 4096 → 4096; 8192 → 8192.
  - Każdy plik, nawet 1 B, zajmuje minimum 1 klaster — sumuj klastry po każdym pliku osobno.

Analogia: klaster to pudełko o stałym rozmiarze. Nawet jedna drobnostka zajmuje całe pudełko, a nie „pół pudełka”.

Rozbiór dla klastra 2048 B:

```
2570 / 2048 = 1,25
zaokrąglamy w górę → 2 klastry
2 · 2048 = 4096 B na dysku
```

**Pułapki na egzaminie**

- 8 Mb/s to 1 MB/s, a nie 8 MB/s.
- KiB = 1024 B, kB = 1000 B. W odpowiedziach 2 KiB = 2048 B.
- W zadaniu z kilkoma plikami nie wolno zsumować rozmiarów i podzielić raz: licz klastry każdego pliku osobno.
- Większy klaster — nie zawsze więcej miejsca: w przykładzie 3072 daje mniej niż 2048.

**Sprawdź się**

1. Ile bitów w 1 KiB?
<details><summary>Odpowiedź</summary>

1024 · 8 = **8192**.

</details>

2. Ile miejsca zajmą trzy pliki po 100 B przy klastrze 4096 B?
<details><summary>Odpowiedź</summary>

3 klastry = **12 288 B**: każdy plik bierze cały klaster.

</details>

3. Ile pamięci można zaadresować adresem 32-bitowym?
<details><summary>Odpowiedź</summary>

2^32 B = 4 GiB.

</details>

## Bramki logiczne

**Prostymi słowami.** Bramka to mały „decydent” z regułą. AND — drzwi z dwoma zamkami: otworzą się tylko wtedy, gdy otwarte są oba. OR — drzwi z dwoma wejściami: wystarczy dowolne. NOT — odwraca odpowiedź. Z takich elementów zbudowany jest każdy procesor.

| Bramka | Nazwa | Funkcja | Wyjście = 1, gdy |
|---|---|---|---|
| **AND** | iloczyn (koniunkcja) | Y = A·B | **oba** wejścia 1 |
| **OR** | suma (alternatywa) | Y = A + B | co najmniej jedno wejście 1 |
| **NOT** | negacja | Y = ¬A | wejście 0 |
| **NAND** | iloczyn z negacją | Y = ¬(A·B) | nie oba 1 |
| **NOR** | **alternatywa z negacją** | Y = ¬(A+B) | oba 0 |
| **XOR** | **różnica symetryczna** (suma modulo 2) | Y = A⊕B | wejścia **różne** |
| XNOR | równoważność | Y = ¬(A⊕B) | wejścia równe |

Jak zapamiętać nazwy: „iloczyn” = mnożenie (AND to mnożenie 0 i 1), „suma” = dodawanie (OR), „z negacją” = „z przeciwieństwem” (litera N na początku: NAND, NOR).

### Tablice prawdy

Tablica prawdy:

| A | B | AND | OR |
|---|---|---|---|
| 0 | 0 | 0 | 0 |
| 0 | 1 | 0 | 1 |
| 1 | 0 | 0 | 1 |
| 1 | 1 | 1 | 1 |

| A | B | NAND | NOR |
|---|---|---|---|
| 0 | 0 | 1 | 1 |
| 0 | 1 | 1 | 0 |
| 1 | 0 | 1 | 0 |
| 1 | 1 | 0 | 0 |

| A | B | XOR | XNOR |
|---|---|---|---|
| 0 | 0 | 0 | 1 |
| 0 | 1 | 1 | 0 |
| 1 | 0 | 1 | 0 |
| 1 | 1 | 0 | 1 |

Zauważ: kolumna NAND to odwrócony AND, NOR — odwrócony OR, XNOR — odwrócony XOR.

### Symbole i schematy

- Symbole: AND — kształt „D” (ANSI) lub `&` (IEC); OR — wygięty lub `≥1`; XOR — `=1`; kółko na wyjściu = negacja.
- `≥1` przy OR znaczy „co najmniej jedna jedynka”, `=1` przy XOR — „dokładnie jedna jedynka”.
- Półsumator: suma S = A XOR B, przeniesienie C = A AND B → przy A=1, B=1: **S(W)=0, C=1**.
- **Rejestry** — zestaw przerzutników typu D do przechowywania danych; liczniki — też na przerzutnikach. Przerzutnik „zapamiętuje” jeden bit.

Rozbiór półsumatora przy A=1, B=1:

```
1 + 1 = 10 (dwójkowy)
S = 1 XOR 1 = 0  (młodszy)
C = 1 AND 1 = 1  (przeniesienie)
```

**Pułapki na egzaminie**

- NOR to „alternatywa z negacją”, a nie „iloczyn z negacją” (to NAND).
- XOR to „różnica symetryczna”, a nie „suma” (suma to OR).
- Kółko na wyjściu symbolu = negacja: AND z kółkiem to NAND.

**Sprawdź się**

1. Która bramka daje 1 tylko przy różnych wejściach?
<details><summary>Odpowiedź</summary>

XOR (różnica symetryczna).

</details>

2. Co jest na wyjściu NOR przy A=0, B=0?
<details><summary>Odpowiedź</summary>

1: OR daje 0, negacja — 1.

</details>

3. Co oznacza symbol `≥1`?
<details><summary>Odpowiedź</summary>

Bramkę OR w notacji IEC.

</details>

## Algebra Boole’a

**Prostymi słowami.** Algebra Boole’a to reguły „upraszczania” wyrażeń logicznych, tak jak w zwykłej algebrze skraca się ułamki. Tu „·” znaczy AND, „+” znaczy OR, a „¬” — NOT. Reguły można sprawdzić prostym podstawieniem 0 i 1.

### Podstawowe prawa

- A + 0 = A; A · 1 = A; A + 1 = 1; A · 0 = 0.
- A + A = A; A · A = A; A + ¬A = 1; A · ¬A = 0; ¬¬A = A.
- Pochłanianie: **A + A·B = A**; A·(A + B) = A.
- Prawa de Morgana: ¬(A·B) = ¬A + ¬B; ¬(A + B) = ¬A · ¬B.
- Rozdzielność: A·(B + C) = A·B + A·C; A + B·C = (A + B)(A + C).

Dlaczego A + 1 = 1: OR z jedynką zawsze daje 1 („co najmniej jedno wejście 1”). Dlaczego A · 0 = 0: AND z zerem zawsze 0.

De Morgan słowami: „nie (A i B)” = „nie A lub nie B”. Negacja przechodzi na każdą literę, a znak zmienia się na przeciwny.

### Rozbiór

- Przykład: f = a·b + b = b (pochłanianie).

```
f = a·b + b
  = b·(a + 1)   (wyłączyliśmy b)
  = b·1         (a + 1 = 1)
  = b
```

**Pułapki na egzaminie**

- W algebrze Boole’a A + A = A, a nie 2A.
- Z de Morgana ¬(A·B) ≠ ¬A·¬B: znak AND zmienia się na OR.

**Sprawdź się**

1. Uprość: A + A·B.
<details><summary>Odpowiedź</summary>

A (pochłanianie).

</details>

2. Ile wynosi ¬(A + B) wg de Morgana?
<details><summary>Odpowiedź</summary>

¬A · ¬B.

</details>

## Elektryczność: wielkości i jednostki (SI)

**Prostymi słowami.** Elektryczność wygodnie wyobrazić sobie jako wodę w rurach. Napięcie — ciśnienie wody, prąd — ile wody przepływa na sekundę, rezystancja — jak wąska jest rura. Moc — ile pracy wykonuje strumień na sekundę.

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

Uwaga: litera C to i symbol pojemności, i jednostka ładunku (kulomb). W to i symbol pracy, i jednostka mocy (wat). Patrz na kontekst.

### Wzory

- **Prawo Ohma:** U = I · R → I = U / R, R = U / I.
- **Moc:** P = U · I = I²·R = U²/R. 1 W = praca 1 J przez **1 sekundę**. 450 W = **0,45 kW**.
- Przykład: zasilacz 12 V, 1,5625 A → P ≈ **18,75 W**.
- **Pojemność** C = Q / U — stosunek zgromadzonego ładunku do potencjału przewodnika.
- **Indukcyjność** — zdolność obwodu z prądem do wytwarzania strumienia magnetycznego.
- Szeregowo: R = R1 + R2; równolegle: 1/R = 1/R1 + 1/R2.
- Szeregowo — rura dłuższa, rezystancja rośnie. Równolegle — rur więcej, wypadkowa rezystancja mniejsza od najmniejszej.

Rozbiór: moc zasilacza.

```
P = U · I
P = 12 V · 1,5625 A
  = 18,75 W
```

Rozbiór: dwa rezystory po 100 Ω.

```
szeregowo: 100+100 = 200 Ω
równolegle: 1/R = 1/100 + 1/100
             1/R = 2/100 → R = 50 Ω
```

### Elementy i sieć

- Elementy bierne: **rezystor, kondensator, cewka**; czynne: **tranzystor**, układy scalone.
- Jak odróżnić: element czynny potrafi wzmacniać albo przełączać sygnał; bierny tylko pobiera, gromadzi lub ogranicza energię.
- Transformator — przekazuje energię między uzwojeniami przez **indukcję elektromagnetyczną**, zmienia poziom napięcia (zasilacz transformatorowy).
- Prąd przemienny (AC) w sieci: 230 V, 50 Hz; DC — prąd stały. Zasilacz komputera zamienia 230 V AC na niskie napięcia stałe.

### Przyrządy pomiarowe
- **Woltomierz** — napięcie (równolegle), amperomierz — prąd (szeregowo), omomierz — rezystancję, **multimetr** — wszystko razem.
- Dlaczego tak podłączamy: napięcie to różnica między dwoma punktami, dlatego woltomierz stawiamy „obok”. Prąd trzeba „przepuścić przez przyrząd”, dlatego amperomierz — w przerwę obwodu.
- **Watomierz** — **moc czynna**.
- Oscyloskop — przebieg sygnału; **sonda logiczna** — stan wyjścia układu cyfrowego; **impulsator** — podaje wysoki poziom/impuls na wejście; karta POST — kody POST.
- Sonda „słucha” wyjście, impulsator „podaje” sygnał na wejście — to para do sprawdzania układów cyfrowych.
- Napięcia komputera: DDR4 — **1,2 V**, DDR3 — 1,5 V, **DDR3L — 1,35 V**; złącze PCI-E 6-pin — **+12 V na 3 liniach**.
- L w DDR3L — „low voltage”: napięcie niższe niż w zwykłej DDR3.

**Pułapki na egzaminie**

- Farad — pojemność, a nie rezystancja; om — rezystancja.
- Symbol mocy to **P**, a W — jednostka (wat).
- Tranzystor — element czynny, kondensator — bierny.
- Sonda logiczna sprawdza **wyjście**, impulsator podaje sygnał na **wejście**.

**Sprawdź się**

1. Jaki prąd pobiera urządzenie 60 W przy 230 V?
<details><summary>Odpowiedź</summary>

I = P / U = 60 / 230 ≈ **0,26 A**.

</details>

2. Jakim przyrządem mierzy się moc czynną?
<details><summary>Odpowiedź</summary>

Watomierzem.

</details>

3. Jakie napięcie mają moduły DDR3L?
<details><summary>Odpowiedź</summary>

1,35 V.

</details>

## Transmisja danych

**Prostymi słowami.** Bity można przesyłać „kolumną” — po wielu przewodach naraz (równolegle) albo „gęsiego” — po jednym przewodzie jeden za drugim (szeregowo). Wydaje się, że kolumną szybciej, ale przy wysokich częstotliwościach przewody przeszkadzają sobie. Dlatego współczesne interfejsy są szeregowe.

- Równoległa synchroniczna: dane po kilku liniach jednocześnie, taktowane sygnałem **CLK**.
- CLK (clock) — „metronom”: na jego sygnał odbiornik odczytuje wszystkie linie jednocześnie.
- Szeregowa: bit za bitem (USB, SATA, PCIe, Thunderbolt).
- Simplex — w jedną stronę; half duplex — na przemian; full duplex — jednocześnie.

| Tryb | Analogia |
|---|---|
| Simplex | radio: tylko słuchasz |
| Half duplex | krótkofalówka: mówią na zmianę |
| Full duplex | telefon: obaj naraz |

**Pułapki na egzaminie**

- USB, SATA, PCIe — szeregowe, mimo wysokich szybkości.
- Half duplex to nie „połowa szybkości”, lecz „na zmianę”.

**Sprawdź się**

1. Jaki tryb ma krótkofalówka „wciśnij i mów”?
<details><summary>Odpowiedź</summary>

Half duplex.

</details>

2. SATA — interfejs równoległy czy szeregowy?
<details><summary>Odpowiedź</summary>

Szeregowy.

</details>

## Częste pułapki na egzaminie

**Prostymi słowami.** Większość błędów w tym temacie wynika z podobnych słów i liter: b i B, kB i KiB, NAND i NOR. Przed odpowiedzią przełóż pytanie na „prosty język” i sprawdź jednostki.

- Każda cyfra hex = 4 bity, ósemkowa = 3 bity — przeliczaj oct↔hex **przez dwójkowy**.
- U2: najstarszy bit — **ujemna waga** (−128); 11110101 = −11. ZM: −12 = 10001100.
- KiB = 1024 B, kB = 1000 B; 1 B = 8 bitów → 2 KiB = 16 384 bitów; 2^32 B = 4 GiB.
- NOR = „alternatywa z negacją”, NAND = „iloczyn z negacją”, XOR = „różnica symetryczna”, AND = koniunkcja.
- Farad — pojemność; om — rezystancja; wolt — napięcie; P — moc.
- Watomierz mierzy moc czynną; woltomierz — napięcie zasilacza.
- Element bierny — **kondensator** (tranzystor — czynny).
- FPU — blok obliczeń zmiennoprzecinkowych.

**Sprawdź się**

1. Ile bitów w 2 KiB?
<details><summary>Odpowiedź</summary>

2048 · 8 = **16 384**.

</details>

2. Jak nazywa się NAND?
<details><summary>Odpowiedź</summary>

Iloczyn z negacją.

</details>

3. Który element jest bierny: tranzystor czy kondensator?
<details><summary>Odpowiedź</summary>

Kondensator.

</details>
