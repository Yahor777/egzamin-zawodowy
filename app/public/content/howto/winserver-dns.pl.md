# Windows Server: DNS — strefy, rekordy A/CNAME/PTR, SOA, nslookup

Serwer DNS odpowiada na pytanie „jaki adres ma ta nazwa” (strefa **wyszukiwania do przodu**) i „jaka nazwa ma ten adres” (strefa **wyszukiwania wstecznego**). Klient pyta **tylko serwer wpisany w jego ustawieniach DNS** — jeśli jest tam 8.8.8.8, Twoich rekordów nie zobaczy.

Na egzaminie (arkusze 2024-06-01, 2026-01-02, 2024-01-01) pojawia się: rola *Serwer DNS*, strefa `egzamin.local` / `pracownia.local`, rekord hosta (A), alias (CNAME), strefa wsteczna z PTR, interwały SOA.

## 1. Kolejność kroków

1. **Statyczny adres serwera**, preferowany DNS — `127.0.0.1` (*localhost*).
2. **Rola**: *Menedżer serwera* → *Zarządzaj* → *Dodaj role i funkcje* → *Serwer DNS* → *Dodaj funkcje* → *Zainstaluj*.
3. **Konsola**: *Narzędzia* → *DNS* (`dnsmgmt.msc`). Drzewo: *NAZWA_SERWERA* → *Strefy wyszukiwania do przodu*, *Strefy wyszukiwania wstecznego*, *Punkty zaufania*, *Usługi przesyłania dalej warunkowego*.
4. **Strefa wyszukiwania do przodu** → rekordy **A**, **CNAME**, w razie potrzeby **MX**.
5. **Strefa wyszukiwania wstecznego** → rekordy **PTR**.
6. **Właściwości strefy** → karta SOA (interwały), jeśli wymaga tego arkusz.
7. **Klient**: DNS = adres serwera, sprawdzenie `nslookup`.

## 2. Kreator nowych stref — każde pole

PPM na *Strefy wyszukiwania do przodu* (lub *wstecznego*) → **Nowa strefa…**

| Strona kreatora | Co wybrać | Co to znaczy |
|---|---|---|
| *Typ strefy* | **Strefa podstawowa** | strefa główna: rekordy są przechowywane i zmieniane na tym serwerze. Potrzebna prawie zawsze |
| | *Strefa pomocnicza* | kopia strefy innego serwera (tylko do odczytu), dane przychodzą „transferem strefy” z *serwera głównego* |
| | *Strefa skrótowa* | kopia tylko rekordów NS/SOA/A serwerów nazw — serwer nie jest autorytatywny dla strefy |
| | *Przechowuj strefę w usłudze Active Directory* | pole dostępne tylko na **kontrolerze domeny**; bez domeny jest szare, strefa jest w pliku |
| *Zakres replikacji strefy…* | (tylko z AD) *Do wszystkich serwerów DNS uruchomionych na kontrolerach domeny w tej domenie* | na które kontrolery kopiować strefę |
| *Nazwa strefy* (do przodu) | `egzamin.local` | nazwa domeny z arkusza, **bez kropki na końcu** |
| *Nazwa strefy wyszukiwania wstecznego* | **Strefa wyszukiwania wstecznego IPv4** | strefa wsteczna dla IPv4 |
| | *Identyfikator sieci*: `192.168.1` | sieć **w zwykłej kolejności**, tylko oktety sieci (/24 → trzy oktety). Nazwę `1.168.192.in-addr.arpa` kreator zbuduje sam |
| *Plik strefy* | *Utwórz nowy plik o tej nazwie*: `egzamin.local.dns` | plik strefy w `%SystemRoot%\system32\dns` (nie ma go na DC z AD) |
| *Aktualizacja dynamiczna* | **Nie zezwalaj na aktualizacje dynamiczne** | rekordy dodajesz tylko Ty, ręcznie (na egzamin — tak) |
| | *Zezwalaj na zabezpieczone oraz niezabezpieczone…* | każdy klient może sam zarejestrować nazwę — niebezpieczne |
| | *Zezwalaj tylko na zabezpieczone…* | tylko dla stref w AD |
| *Kończenie pracy…* | **Zakończ** | strefa pojawia się w drzewie, w środku są już rekordy **SOA** i **NS** |

## 3. Rekordy — każde pole

PPM na strefie → odpowiednia pozycja.

**Nowy host (A lub AAAA)…**

| Pole | Przykład | Wyjaśnienie |
|---|---|---|
| *Nazwa (jeżeli pole pozostanie puste, użyta zostanie nazwa domeny nadrzędnej)* | `pracownia` | tylko **krótka** nazwa, bez strefy |
| *W pełni kwalifikowana nazwa domeny (FQDN)* | `pracownia.egzamin.local.` | wypełnia się samo — sprawdź wzrokiem |
| *Adres IP* | `172.16.0.2` | IPv4 → rekord **A**, IPv6 → **AAAA** |
| *Utwórz skojarzony rekord wskaźnika (PTR)* | ☑ | od razu utworzy PTR, **jeśli strefa wsteczna już istnieje**; inaczej ostrzeżenie |
| przyciski | **Dodaj hosta**, potem **Gotowe** | okno nie zamyka się samo — można dodać kolejny host |

**Nowy alias (CNAME)…** — druga nazwa istniejącego hosta.

| Pole | Przykład | Wyjaśnienie |
|---|---|---|
| *Nazwa aliasu* | `INF02` / `www` | krótka nazwa aliasu |
| *W pełni kwalifikowana nazwa domeny (FQDN) hosta docelowego* | `pracownia.egzamin.local.` | **pełna** nazwa celu. Wygodnie: **Przeglądaj…** → wybierz host. Samo `pracownia` zamieni się w `pracownia.` — taka nazwa nie zostanie znaleziona |

**Nowa usługa wymiany poczty (MX)…** — *Host lub domena podrzędna* (zwykle puste), *FQDN serwera poczty* (`poczta.egzamin.local.`), *Priorytet serwera poczty* (domyślnie 10, mniejszy — ważniejszy).

**Nowy wskaźnik (PTR)…** (w strefie wstecznej) — *Adres IP hosta* (`192.168.1.101`), *Nazwa hosta* (`app.egzamin.local.`, przycisk *Przeglądaj…*). Inna droga: rekord A → *Właściwości* → **Aktualizuj skojarzony rekord wskaźnika (PTR)**.

Na liście rekordów: nazwa `(identyczny jak folder nadrzędny)` = sama strefa (@); kolumna *Sygnatura czasowa* = `statyczna` dla rekordów ręcznych.

## 4. Właściwości strefy: SOA, serwery nazw, transfery

PPM na strefie → **Właściwości**. Karty: *Ogólne*, **Adres startowy uwierzytelnienia (SOA)**, *Serwery nazw*, *WINS*, *Transfery stref*.

| Pole SOA | Domyślnie | Znaczenie |
|---|---|---|
| *Numer seryjny* | 1 → rośnie | wersja strefy: każda zmiana rekordów zwiększa ją o 1 (przycisk *Zwiększ* — ręcznie) |
| *Serwer podstawowy* | `win-serwer.` | główny serwer strefy |
| *Osoba odpowiedzialna* | `hostmaster.egzamin.local.` | e-mail administratora, `@` zamienione na kropkę |
| **Interwał odświeżania** | 15 minuty | jak często serwer pomocniczy sprawdza numer seryjny |
| **Interwał ponawiania prób** | 10 minuty | po jakim czasie ponowić, gdy sprawdzenie się nie uda |
| **Wygasa po** | 1 dni | po jakim czasie serwer pomocniczy przestaje odpowiadać bez kontaktu z głównym |
| *Minimalny (domyślny) czas wygaśnięcia (TTL)* | 1 godziny | jak długo klienci trzymają odpowiedź w pamięci podręcznej |
| *Czas wygaśnięcia (TTL) dla tego rekordu* | `0 :1 :0 :0` | TTL samego rekordu SOA (DDDDD:GG.MM.SS) |

Liczba i **jednostka** — osobno: „10 minut” = `10` + `minuty`, „12 godzin” = `12` + `godziny`. Częsty błąd — zostawić `minuty` przy „12 godzinach”.

*Serwery nazw* — lista NS (własny serwer już jest, *Dodaj…* — kolejny). *Transfery stref* — *Zezwalaj na transfery stref*: *Do dowolnego serwera* / *Tylko do serwerów wymienionych na karcie Serwery nazw* / *Tylko do następujących serwerów*. *Ogólne* — typ strefy, plik, *Aktualizacje dynamiczne*.

## 5. Sprawdzenie z klienta

`ncpa.cpl` → *Ethernet* → *Właściwości* → *IPv4* → *Użyj następujących adresów serwerów DNS* → **adres serwera**.

```
nslookup www.egzamin.local
nslookup 192.168.1.1
ping www.egzamin.local
```

| Odpowiedź | Co znaczy |
|---|---|
| `Nazwa: serwer.egzamin.local` + `Aliases: www.egzamin.local` | CNAME działa: alias → host |
| `Nazwa: serwer.egzamin.local` dla `nslookup 192.168.1.1` | PTR działa |
| `Serwer: UnKnown` | sam serwer DNS nie ma PTR dla swojego adresu — to nie błąd, po utworzeniu strefy wstecznej zniknie |
| `Non-existent domain` | serwer odpowiada, ale nie ma takiego rekordu/strefy (literówka, brak strefy wstecznej) |
| `DNS request timed out` | klient pyta nie ten serwer, brak roli DNS, brak łączności |

`ping` aliasu pokazuje **prawdziwą** nazwę: `Badanie serwer.egzamin.local [192.168.1.1]`.

<!-- pack-e2 -->
## Sprawdzone polecenia PowerShell (serwer)

<!-- e2:ps:dns -->
```powershell
Add-DnsServerPrimaryZone -Name "egzamin.local" -ZoneFile "egzamin.local.dns" # strefa do przodu
Add-DnsServerResourceRecordA -ZoneName "egzamin.local" -Name "serwer" -IPv4Address "192.168.5.1" # rekord A
Add-DnsServerResourceRecordCName -ZoneName "egzamin.local" -Name "www" -HostNameAlias "serwer.egzamin.local" # alias
Add-DnsServerPrimaryZone -NetworkId "192.168.5.0/24" -ZoneFile "5.168.192.in-addr.arpa.dns" # strefa wsteczna
Add-DnsServerResourceRecordPtr -ZoneName "5.168.192.in-addr.arpa" -Name "1" -PtrDomainName "serwer.egzamin.local" # PTR
Get-DnsServerResourceRecord -ZoneName "egzamin.local" # lista rekordow
Resolve-DnsName www.egzamin.local # sprawdzenie nazwy
```

## Sprawdzenie przed oddaniem

1. Rola *Serwer DNS* zainstalowana, serwer ma statyczny adres.
2. Strefa o **dokładnej** nazwie z arkusza — *Strefa podstawowa*.
3. Rekordy A/CNAME/PTR: nazwa i adres zgodne z arkuszem, CNAME wskazuje **FQDN** hosta.
4. Strefa wsteczna — dla **tej** podsieci, w której jest adres hosta.
5. SOA: liczby **i jednostki** zgodne z arkuszem.
6. Na kliencie DNS = serwer; `nslookup` daje odpowiedź, a nie `Non-existent domain`.

| Typowe sformułowanie | Kroki |
|---|---|
| `utwórz nową strefę wyszukiwania do przodu` | *Strefy wyszukiwania do przodu → Nowa strefa… → Strefa podstawowa* |
| `ustaw nowy rekord hosta` | *Nowy host (A lub AAAA)…* |
| `ustaw nowy alias dla hosta docelowego` | *Nowy alias (CNAME)… → Przeglądaj…* |
| `utwórz strefę wyszukiwania wstecznego dla podsieci` | *Strefy wyszukiwania wstecznego → Nowa strefa… → IPv4 → Identyfikator sieci* |
| `dodaj rekord PTR` | *Nowy wskaźnik (PTR)…* lub pole PTR w rekordzie A |
| `interwał odświeżania / ponawiania prób / wygasanie` | *Właściwości strefy → Adres startowy uwierzytelnienia (SOA)* |
