# Windows Server: IIS - witryna, port, powiązanie, zapora sieciowa

## 1. Instalacja i pierwsza kontrola

*Dodaj użytkownika i funkcje* → **Serwer sieci Web (IIS)** → *Zainstaluj*. Folder `C:\inetpub\wwwroot` i strona `iisstart.htm` są automatycznie. Na wyposażeniu i na klientach: Edge → `http://IP serwer/` wyświetlający „Internetowe usługi informacyjne”.

## 2. Własna strona internetowa

1. Folder: `mkdir C:\sites\firma` (cmd na serwerze).
2. Strona: **Notatnik** → tekst `<h1>Witamy</h1>` → *Plik → Zapisz jako...* → wpisz **Wszystkie pliki** → `C:\sites\firma\index.html` (w przeciwnym razie `index.html.txt` zostanie zapisany!).
3. `inetmgr` → *Witryny* → PKM → **Dodaj witrynę sieci Web…**: *Nazwa witryny*, *Ścieżka fizyczna* `C:\sites\firma`, *Typ* http, *Adres IP* „Wszystkie nieprzypisane”, **Port** (na przykład 8080), *Nazwa hosta* (w razie potrzeby).
4. Dokument domyślny: *Dokument domyślny* (index.html, Default.htm, iisstart.htm...).

Jedna para IP+port+nazwa hosta nie może być zajęta przez dwie działające witryny: *Domyślna witryna internetowa* zajmuje port 80 — albo ją zatrzymaj, albo umieść witrynę na innym porcie/nazwie hosta.

## 3. Zapora serwera

Rola IIS otwiera tylko **80 i 443**. Port 8080 jest zamknięty zewnętrznie: pakiety są odrzucane w trybie cichym → klient ma **ERR_CONNECTION_TIMED_OUT**.

`wf.msc` → *Reguły przychodzące* → *Nowa reguła…* → **Port** → TCP, *Określone porty lokalne*: `8080` → *Zezwalaj na połączenie* → profile → nazwa.

## 4. Co pokazuje Edge (i co to oznacza)

| Co widzę | Powód |
|---|---|
| Strona serwisu | to prawda |
| `ERR_CONNECTION_TIMED_OUT` | zapora serwera blokuje port lub serwer/kabel |
| `ERR_CONNECTION_REFUSED` | nikt nie nasłuchuje na porcie: rola IIS nie jest zainstalowana, strona *Zatrzymana*, inny port |
| `DNS_PROBE_FINISHED_NXDOMAIN` | nazwy nie ma w DNS (*Nowy host (A)* w strefie) lub klient nie korzysta z serwera DNS |
| **HTTP Error 403.14 – Forbidden** | w folderze nie ma dokumentu domyślnego, a *Przeglądanie katalogów* jest wyłączone |
| **HTTP Error 404.0 – Not Found** | brak pliku / nieprawidłowa ścieżka |
| **400 Bad Request – Invalid Hostname** | witryna jest powiązana z nazwą hosta, ale jesteś zalogowany za pomocą adresu IP lub innej nazwy |
| **503 Service Unavailable** | Pula aplikacji witryny zatrzymana |

IIS pokazuje szczegółowe błędy (z „najbardziej oddalonym”) tylko przy żądaniu z samego serwera (`http://localhost:8080/`); do klienta zdalnego - krótkie strony.

## 5. Nazwa zamiast adresu IP

W `dnsmgmt.msc`: strefa → *Nowy host (A)*: `www` → IP serwera. Na kliencie DNS = IP serwera → Edge: `http://www.firma.local:8080/`. Jeśli w linku do witryny widnieje nazwa *Nazwa hosta*, musisz zalogować się przy użyciu tej nazwy.

## 6. Przekierowanie HTTP (przekierowanie)

To jest **usługa roli**: *Dodaj rolę i funkcje* → *Serwer sieci Web (IIS)* → strona **Wybieranie usług ról** → *Serwer sieci Web → Wspólne funkcje HTTP* → ☑ **Przekierowanie HTTP** (domyślnie nie zaznaczane; szkoła sugeruje sprawdzenie razem z **Autoryzacja adresów URL**). Bez tego nie ma ikony w konsoli, a przekierowanie nie działa.

`inetmgr` → strona internetowa → ikona **Przekierowywanie HTTP** (dwukrotne kliknięcie): ☑ **Przekieruj żądania do tego miejsca docelowego** → adres (na przykład `http://192.168.5.1:8080/`) → *Zachowanie przekierowania*: „dokładne miejsce docelowe” (wszystkie żądania dla jednego adresu) i/lub „tylko zawartość w tym katalogu” → **Kod stanu**: *Stałe (301)*, *Znalezione (302)*, *Tymczasowe (307)* → **Zastosuj** (w okienku *Akcje*). Edge na kliencie wyświetli zawartość strony docelowej; jeżeli cel znajduje się poza stoiskiem – strona ze wskazaniem adresu i kodu.

## 7. Autoryzacja adresów URL (reguły dostępu)

Również usługa roli: *Zabezpieczenia → Autoryzacja adresu URL*. W konsoli serwisu: ikona **Reguły autoryzacji** (w grupie IIS) → domyślna reguła „Zezwalaj - Wszyscy Użytkownicy”. Działania: **Dodaj regułę Zezwalaj…** / **Dodaj regułę Odmów…**: *Wszyscy użytkownicy*, *Wszyscy użytkownicy anonimowi*, *Określone role lub grupy użytkowników*, *Określeni użytkownicy*. Nowa zasada wznosi się **wyżej**, decyduje ten, kto pierwszy się pojawi. Reguła „Odmów – Wszyscy użytkownicy anonimowi” → Edge bez loginu otrzymuje **HTTP Error 401.2 – Unauthorized**.

## 8. Dodaj publikację FTP… (FTP na istniejącej stronie)

Potrzebujesz usługi roli *Serwer FTP → Usługa FTP*. PPM na stronie (np. *Domyślna witryna internetowa*) → **Dodaj publikację FTP…** - wzorzec dwóch stron (bez „Informacje o witrynie”; przyciski *Poprzedni / Dalej / Zakończ*): *Ustawienia powiązań i protokołu SSL* (adres, port 21, „Bez SSL”) → *Informacje dotyczące uwierzytelniania i autoryzacji* (Anonimowe / Podstawowe, *Zezwalaj na dostęp do*, *Odczyt / Zapis*). Do serwisu zostanie dodane powiązanie **ftp** (folder jest taki sam jak serwis: `%SystemDrive%\inetpub\wwwroot`), a na stronie serwisu pojawi się sekcja **FTP** (*Uwierzytelnianie FTP*, *Reguły autoryzacji FTP*...). Najpierw uprawnienia NTFS do folderu, a następnie reguły FTP.

<!-- pack-e2 -->
## Przetestowane polecenia zapory sieciowej

<!-- e2:cmd:iis -->
```cmd
netsh advfirewall firewall add rule name="HTTP" dir=in action=allow protocol=TCP localport=80 # pozwolenie HTTP
netsh advfirewall firewall add rule name="FTP" dir=in action=allow protocol=TCP localport=21 # pozwolenie FTP
netsh advfirewall firewall show rule name="HTTP" # sprawdzanie reguł
ipconfig # adres serwera
```

## Sprawdź przed dostawą

1. `inetmgr → Witryny` — witryna istnieje i jest uruchomiona.
2. **Ścieżka fizyczna** wskazuje folder z plikiem strony.
3. Jeśli jest nazwa `www.domena.local`, istnieje rekord `A` w DNS, a klient używa tego serwera DNS.
4. Edge na kliencie otwiera dokładnie adres z zadania.
