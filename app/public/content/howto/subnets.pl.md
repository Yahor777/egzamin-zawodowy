# Podsieci IPv4: maska, adres sieciowy, rozgłoszenie, podział na podsieci

Ta strona jest potrzebna prawie w każdym arkuszu CKE: w zadaniu adres jest zapisany jako `192.168.16.0/24` lub `100.100.100.8/28`, a w ruterze/Windowsie trzeba wpisać **maskę dziesiętną** i zrozumieć, jakich adresów można użyć.

## 1. Najpierw w prostych słowach

Typowy schemat:

```
        WAN 100.100.100.9/28
              ┌────────┐
              │ RUTER  │ LAN 192.168.16.1/24
              └────────┘
                   │
        ┌──────────┴──────────┐
        │      PRZEŁĄCZNIK    │
        └──────────┴──────────┘
             │            │
      192.168.16.10  192.168.16.20
```

Adres IPv4 składa się z dwóch części:

```
192.168.16.10 /24
└──── network ──┘└ host ┘
 192.168.16         .10
```

- **Prefiks `/24`** — ile pierwszych bitów adresu opisuje sieć.  `/24` = pierwsze 24 bity.
- **Maska** to ten sam prefiks zapisany czterema cyframi: `/24` = `255.255.255.0`.
- **Adres sieciowy** to pierwszy adres podsieci, bity hosta są równe zero. Nie możesz tego oddać komputerowi.
- **Broadcast** to ostatni adres podsieci, bity hosta są równe jedności. Nie da się tego też przekazać komputerowi.
- **Host range** — adresy pomiędzy siecią a broadcastem; można je przydzielać urządzeniom.
- **Brama domyślna** — zwykle adres rutera w tej samej podsieci.
- **DHCP pool** — zakres adresów hostów do automatycznego przydzielania.
- **WAN/NAT** — adres zewnętrzny i translacja adresów na ruterze. W przypadku sieci WAN często podawane są bardzo małe sieci `/28`, `/29`, `/30`.
- **VLAN** — logiczny podział sieci; każda sieć VLAN ma zwykle własną podsieć IP.
- **Trasa statyczna** — zapisana dokładnie jako „adres sieci + maska + brama”.
- **Management IP** — adres urządzenia w odpowiedniej podsieci.
- **SSID/WPA2** – nie dotyczy obliczeń IPv4, ale klienci Wi-Fi również otrzymują adres z określonej podsieci.

## 2. Tabela masek, które musisz znać na pamięć

| Prefiks | Maska | Razem adresy | Adresy hostów | Rozmiar bloku w ostatnim oktecie |
|---:|---|---:|---:|---:|
| /24 | `255.255.255.0` | 256 | 254 | 256 |
| /25 | `255.255.255.128` | 128 | 126 | 128 |
| /26 | `255.255.255.192` | 64 | 62 | 64 |
| /27 | `255.255.255.224` | 32 | 30 | 32 |
| /28 | `255.255.255.240` | 16 | 14 | 16 |
| /29 | `255.255.255.248` | 8 | 6 | 8 |
| /30 | `255.255.255.252` | 4 | 2 | 4 |

Formuła:

```
łącznie adresy = 2^(32 − prefiks)
host-adresy  = całkowity − 2        (z wyjątkiem specjalnych /31 I /32)
```

## 3. Metoda w 5 krokach

W przypadku dowolnego adresu z prefiksem wykonaj to samo:

1. **Przekształć prefiks w maskę** za pomocą tabeli lub pliku binarnego.
2. Oblicz **rozmiar bloku**: `256 − ostatni oktet maski` dla masek /24–/30.
3. Podziel ostatni oktet adresu przez wielkość bloku i odrzuć resztę – otrzymasz początek bloku.
4. **Network** = początek bloku. **Broadcast** = początek bloku + rozmiar – 1.
5. **Host range** = od network+1 do broadcast-1.

W przypadku masek, w których nie zmienia się ostatni oktet (`/16`, `/20` itp.), zasada jest taka sama, ale blok jest liczony w odpowiednim oktecie.

## 4. Przykład 1 - maska z prefiksem: `192.168.16.35/26`

### Krok 1. Pokaż `/26` w formacie binarnym

Prefiks `/26` oznacza 26 jednostek w rzędzie:

```
11111111.11111111.11111111.11000000
└─8─────┘└─8─────┘└─8─────┘└2+6=8┘
```

Ostatni oktet `11000000`:

```
128 + 64 = 192
```

To oznacza:

```
/26 = 255.255.255.192
```

### Krok 2: Rozmiar bloku

```
256 − 192 = 64
```

W ostatnim oktecie sieci występują w blokach po 64:

```
0–63, 64–127, 128–191, 192–255
```

### Krok 3. Gdzie jest adres `.35`

`35` znajduje się w bloku `0–63`.

```
network:   192.168.16.0
broadcast: 192.168.16.63
host range: 192.168.16.1 – 192.168.16.62
```

Sam `192.168.16.35` jest normalnym adresem hosta. Można go przekazać do komputera lub rutera.

## 5. Przykład 2 - zakres sieci/rozgłaszania/hostów dla sieci WAN `100.100.100.9/28`

Jest to najbardziej typowy przypadek w sieci WAN.

### Krok 1. Maska

```
/28:
11111111.11111111.11111111.11110000
```

Ostatni oktet `11110000`:

```
128 + 64 + 32 + 16 = 240
```

```
/28 = 255.255.255.240
```

### Krok 2: Rozmiar bloku

```
256 − 240 = 16
```

Ostatnie bloki oktetów:

```
0–15, 16–31, 32–47, 48–63, ...
```

### Krok 3. Gdzie jest adres `.9`

`9` znajduje się w bloku `0–15`.

```
network:   100.100.100.0
broadcast: 100.100.100.15
host range: 100.100.100.1 – 100.100.100.14
```

`100.100.100.9` jest prawidłowym hostem. Jeśli dostawca udostępnia bramę `100.100.100.1`, wszystko jest spójne: oba adresy znajdują się w tej samej podsieci.

W zapisie binarnym ostatni oktet to:

```
adres .9:        00001001
maska /28:       11110000
network Część:   0000....  → .0
broadcast Część: 00001111  → .15
```

Sprawdź: Nie możesz przypisać `100.100.100.0` lub `100.100.100.15` do interfejsu WAN.

## 6. Przykład 3 - podziel `192.168.20.0/24` na 4 podsieci

Zadanie: potrzebujemy 4 sieci dla VLAN 10, 20, 30, 40.

### Krok 1. Ile bitów dodać

Oryginalna sieć `/24` ma 256 adresów. Dzielimy go na 4 części:

```
256 / 4 = 64 adresy w każdym
```

64 = `2^6`, co oznacza, że dla części hosta pozostało 6 bitów. Razem bity 32:

```
32 − 6 = /26
```

Oznacza to, że każda nowa sieć to `/26`, maska `255.255.255.192`.

W wersji binarnej wygląda to tak: `/24` miał 24 jedyneki, do numeru podsieci dodajemy jeszcze 2 bity:

```
/24: 11111111.11111111.11111111.00000000
/26: 11111111.11111111.11111111.11000000
                                    ^^
                              2 pałkaj 4 sieci
```

`2^2 = 4` — tylko cztery opcje: `00`, `01`, `10`, `11`.

### Krok 2. Zapisz sieci

Rozmiar bloku `64`:

| VLAN | Sieć | Zakres hostów | Broadcast | Maska |
|---|---|---|---|---|
| 10 | `192.168.20.0` | `.1–.62` | `.63` | `255.255.255.192` |
| 20 | `192.168.20.64` | `.65–.126` | `.127` | `255.255.255.192` |
| 30 | `192.168.20.128` | `.129–.190` | `.191` | `255.255.255.192` |
| 40 | `192.168.20.192` | `.193–.254` | `.255` | `255.255.255.192` |

Teraz możesz przypisać:

```
VLAN10 interface: 192.168.20.1/26, DHCP .10–.50
VLAN20 interface: 192.168.20.65/26, DHCP .70–.110
VLAN30 interface: 192.168.20.129/26
VLAN40 interface: 192.168.20.193/26
```

Główna kontrola: adresy interfejsów znajdują się w zakresie hostów ich sieci i nie przecinają się.

## 7. Jak szybko sprawdzić się bez kalkulatora

| Pytanie | Szybka odpowiedź |
|---|---|
|  `/26` - jaka maska? |  `255.255.255.192` |
| rozmiar `/26` ? | 64 |
|  `/28` - jaka maska? |  `255.255.255.240` |
| rozmiar `/28` ? | 16 |
|  `/30` - ile hostów? | 2 |
| Sieć `x.x.x.70/26`? |  `.64` |
| broadcast `x.x.x.70/26`? | `.127` |
| Czy można używać `x.x.x.64/26` jako hosta? | nie, to sieć |
| Czy można używać `x.x.x.127/26` jako hosta? | nie, to jest broadcast |

## 8. Typowe błędy i komunikaty z symulatora

Błędy najczęściej pojawiają się przy wpisywaniu adresów w ruterze/switchu. Dokładne komunikaty różnią się w zależności od urządzenia:

| Komunikat symulatora | Co zwykle idzie nie tak | Jak naprawić |
|---|---|---|
|  `Invalid subnet mask.` (SG108E), `Invalid subnet mask, please input another one.` (WR840N), `Invalid Subnet Mask.` (DrayTek), `The subnet mask is invalid.` (T2500G) | maska ​​nie jest możliwa lub prefiks jest niepoprawnie przetłumaczony | sprawdź z tabelą |
|  `The IP address is not a valid host address for this subnet mask.` | wprowadzono sieć lub transmisję | wybierz adres z zakresu hostów |
|  `The destination network does not match the subnet mask (network address would be ...).` | host jest wpisany w trasie statycznej zamiast w sieci | wprowadź adres sieciowy |
|  `The destination must be a network address for this mask (host bits must be 0).` | to samo w DrayTeku | zresetuj bity hosta |
|  `The default gateway must be in the same subnet as the IP address.` | brama z innej podsieci | przelicz sieć dla bramy i interfejsu |
|  `The DHCP pool must be in the interface subnet (...)` | pula nie wpada do sieci VLAN | policz pulę |
|  `Start IP Address is invalid or outside the LAN subnet.` | to samo w DrayTeku | początkiem puli musi być host w sieci LAN |
|   `różne podsieci` — do diagnozy | Komputer i urządzenie w różnych sieciach | nadaj komputerowi adres z sieci urządzenia |

## 9. Mini trening

Spróbuj sam, a następnie sprawdź:

| Zadanie | sieć | broadcast | zakres hostów | maska |
|---|---|---|---|---|
| `10.0.0.70/26` | `10.0.0.64` | `10.0.0.127` | `10.0.0.65–10.0.0.126` | `255.255.255.192` |
| `172.16.5.35/27` | `172.16.5.32` | `172.16.5.63` | `172.16.5.33–172.16.5.62` | `255.255.255.224` |
| `192.168.1.130/25` | `192.168.1.128` | `192.168.1.255` | `192.168.1.129–192.168.1.254` | `255.255.255.128` |

## 10. Co sprawdza egzaminator

Egzaminator nie zadaje w arkuszu ćwiczeń pytania „powiedz systemowi binarnemu”. Widzi wynik:

- do sieci WAN wprowadzono prawidłową maskę dziesiętną;
- adres IP urządzenia nie jest równy sieci/rozgłoszeniu;
- brama znajduje się w tej samej podsieci;
- Pula DHCP znajduje się wewnątrz sieci LAN i nie zawiera adresu rutera;
- trasa statyczna rozpoczyna się od adresu sieciowego;
- Podsieci VLAN nie przecinają się.

W razie wątpliwości zapisz na brudno ostatni oktet w formacie binarnym i oddziel bity maski pionową kreską. To szybsze niż zgadywanie.
