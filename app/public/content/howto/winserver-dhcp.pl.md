# Windows Server: DHCP - rola, autoryzacja, zakres, klient

Serwer przydziela adresy tylko wtedy, gdy spełnione są **wszystkie** warunki: serwer ma statyczny adres IP, rola jest zainstalowana, konfiguracja poinstalacyjna jest zakończona (autoryzacja), zakres jest utworzony i **aktywny**, a adres serwera znajduje się **w tej samej podsieci** co zakres. Jeśli zepsujesz jedną rzecz, klient pozostanie na 169.254.xx (APIPA).

## 1. Kolejność kroków

1. **Adres statyczny serwera**: `ncpa.cpl` → *Ethernet* → *Właściwości* → *IPv4* → adres, maska; DNS - `127.0.0.1` (lub Twój adres IP). Rola DHCP nie jest zainstalowana na adresie dynamicznym.
2. **Rola**: *Menedżer serwera* → *Zarządzaj* → *Dodaj rolę i funkcje* → *Serwer DHCP* → *Dodaj funkcje* → *Zainstaluj*.
3. **Po konfiguracji**: żółta flaga ⚑ → *Dokończ konfigurację funkcji DHCP* → *Zatwierdź* (tworzy grupy i autoryzuje serwer).
4. **Zakres**: `dhcpmgmt.msc` → *IPv4* → PPM → *Nowy zakres…*:
- nazwa i opis, **adres początkowy i końcowy**, długość maski;
- *Wykluczenia* — adresy, których serwer **nie** wydaje (np. adresy drukarek);
- *Czas trwania dzierżawy* (domyślnie 8 dni);
- „Tak, chcę teraz skonfigurować te opcje” → **router** (brama), **DNS**, nazwa domeny;
 - *Aktywuj ten zakres teraz*.
5. **Rezerwacja** (po MAC): *Zakres* → *Rezerwacje* → *Nowa rezerwacja…* - nazwa, IP, MAC (z myślnikami/bez), opis.

## 2. Sprawdź klienta

```
ipconfig /release
ipconfig /renew
ipconfig /all
```

W `ipconfig /all` zobacz: **DHCP włączone: Tak**, **Serwer DHCP** = adres serwera, **Brama domyślna** i **Serwery DNS** = opcje zakresu, **Dzierżawa uzyskana / wygasa**.

W konsoli: `dhcpmgmt.msc` → *Zakres* → **Dzierżawy adresów** - lista nadanych adresów (nazwa komputera, termin).

## 3. Jeżeli klient nie otrzymał adresu

| Objaw | Powód |
|---|---|
| 169.254.x.x | zakres nieaktywny / serwer nieautoryzowany / kabel, zasilanie |
| W konsoli „[nieuprawniony]” | nie zrobione *Dokończ konfigurację funkcji DHCP* |
| Adres nie należy do tego zakresu | serwer odpowiada w podsieci swojego adaptera: sprawdź adres IP serwera |
| Nie jest wydawany pierwszy adres puli | pierwsze adresy w *wykluczeniach* lub już zajęte |
| Brak bramy/DNS | nie określono *Opcje zakresu* (Ruter 003, Serwery DNS 006) |

**Zapora serwera** domyślnie nie odpowiada na ping - aby to sprawdzić, włącz regułę „Udostępnianie plików i drukarek (Żądanie echa - ICMPv4)” w `wf.msc`.

<!-- pack-e2 -->
## Sprawdzone polecenia klienta

<!-- e2:cmd:dhcp -->
```cmd
ipconfig /release # zwolnienie dzierżawy DHCP
ipconfig /renew # odnowienie dzierżawy DHCP
ipconfig /all # sprawdzenie DHCP: adres, brama i DNS
ping 192.168.5.1 # sprawdzenie połączenia
```

## Sprawdź przed oddaniem

1. Serwer autoryzowany: wykonano **Dokończ konfigurację funkcji DHCP**.
2. Zakres istnieje i jest aktywny.
3. **Pula adresów**, wykluczenia, zastrzeżenia i opcje `003`/`006` są zgodne z zadaniem.
4. Klient po `ipconfig /renew` ma adres z zakresu, a nie `169.254.x.x`.

| Typowe sformułowanie | Kroki |
|---|---|
| `utwórz zakres` | **IPv4 → Nowy zakres…** |
| `zarezerwuj adres` | **Rezerwacje → Nowa rezerwacja…** |
| `serwer ma przydzielać bramę i DNS` | opcje zakresu `003 Ruter` i `006 Serwery DNS` |
