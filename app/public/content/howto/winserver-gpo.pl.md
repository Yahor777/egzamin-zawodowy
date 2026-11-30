# Windows Server: GPO - tapeta, dyski, ograniczenia

GPO działa na obiekty **wewnątrz** kontenera, z którym jest powiązany: domena, jednostka organizacyjna. Ustawienia użytkownika pobierane są z jednostki organizacyjnej, w której zlokalizowane jest **konto użytkownika**, ustawienia komputera pobierane są z jednostki organizacyjnej komputera (domyślnie kontener *Komputery*, więc ustawienia *Konfiguracji komputera* muszą być powiązane z domeną).

## 1. Tworzenie i łączenie

`gpmc.msc` → *Las* → *Domeny* → domena → PPM na OU → **Utwórz obiekt zasad grupy w tej domenie i umieść tu link…** → nazwa. PPM na GPO → **Edytuj…**

## 2. Gdzie są ustawienia

| Czego potrzebujesz | Ścieżka edytora |
|---|---|
| Tapeta | *Konfiguracja użytkownika → Zasady → Szablony administracyjne → Pulpit → Pulpit → **Tapeta pulpitu*** (Włączone, ścieżka UNC lub styl lokalny) |
| Blokada panelu sterowania | *Konfiguracja użytkownika → … → Panel sterowania → **Zabroń dostępu do Panelu sterowania i ustawień komputera*** |
| Zablokuj cmd | *Konfiguracja użytkownika → … → System → **Zapobiegaj dostępowi do wiersza polecenia*** |
| Dysk sieciowy | *Konfiguracja użytkownika → **Preferencje** → Ustawienia systemu Windows → **Mapowania dysków** → Nowy* (Akcja: Utwórz; lokalizacja `\\serwer\udział`; literatura) |
| Skrypt logowania | *Konfiguracja użytkownika → Zasady → Ustawienia systemu Windows → Skrypty (logowanie/wylogowanie) → Logowanie* |
| Polityka haseł | *Konfiguracja komputera → … → Ustawienia zabezpieczeń → Zasady konta → Zasady haseł* - **w GPO powiązanym z domeną** (Domyślna polityka domeny) |

## 3. Kto otrzymuje GPO

- **Link włączony / wymuszony** - PPM na łączu: *Łącze alternatywne*, *Wymuszone* (wymuszone pokonanie pozostałych).
- **Filtrowanie zabezpieczeń** (zakładka *Zakres*): domyślnie *Użytkownicy uwierzytelnieni*. Jeśli opuścisz tylko grupę, obiekt GPO otrzymają tylko jej członkowie.
- Kolejność: domena → jednostka organizacyjna → zagnieżdżone jednostki organizacyjne; Bliżej obiektu to priorytet.

## 4. Sprawdź klienta

```
gpupdate /force
gpresult /r
```

- logowanie użytkownika dotyczy również zasad; zmiany na serwerze zostaną odebrane przez klienta po `gpupdate /force` (lub po ~90 minutach);
- `gpresult /r` → *Zastosowane obiekty zasad grupy* (sekcja komputerów i użytkowników), *odfiltrowane*, skrypty, dyski;
- pulpit: zmiana tapety; Explorer → *Ten komputer* → **Lokalizacje sieciowe** - podłączony dysk;
- Panel sterowania: „Ta operacja została anulowana z powodu opóźnienia na tym komputerze”;
- cmd: „Wiersz polecenia wyłączono przez administratora”.

<!-- pack-e2 -->
## Zweryfikowane polecenia klienta

<!-- e2:cmd:domain -->
```cmd
gpupdate /force # wymuszona aktualizacja polityki
gpresult /r # lista zastosowanych GPO
```

## Sprawdź przed dostawą

1. GPO ma link do właściwej domeny/OU — zakładka **Zakres**.
2. W zakładce **Ustawienia** widać skonfigurowane opcje.
3. Klient domenowy wykonał `gpupdate /force`.
4. `gpresult /r` pokazuje nazwę GPO.
5. Efekt końcowy działa: tapeta, dysk, blokada albo zasada haseł.

| Typowe sformułowanie | Ścieżka |
|---|---|
| `minimalna długość hasła` | komputer → zabezpieczenia → **Zasady haseł** |
| `próg blokady konta` | komputer → zabezpieczenia → **Zasady blokady konta** |
| `zablokuj dostęp do Panelu sterowania` | użytkownik → **Panel sterowania → Zabroń dostępu…** |
| `zamapuj dysk` | użytkownik → preferencje → **Mapowania dysków** |
