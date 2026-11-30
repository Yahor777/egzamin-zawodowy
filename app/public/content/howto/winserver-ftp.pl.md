# Windows Server: FTP — witryna FTP, uprawnienia, ftp.exe

Do dystrybucji plików w sieci potrzebny jest protokół FTP w IIS. Na egzaminie ważne jest nie tylko „stworzenie strony internetowej”, ale połączenie czterech warstw:

1. Zainstalowana **Usługa FTP**.
2. **Witryna FTP** nasłuchuje poprawnego adresu i portu.
3. **Uwierzytelnianie i autoryzacja** decyduje, kto może wejść i co może zrobić.
4. **Uprawnienia NTFS** faktycznie umożliwiają odczyt lub zapis plików.

## 1. Ustalenie roli

**Menedżer serwera → Dodaj role i funkcje → Role serwera**:

- **Serwer sieci Web (IIS)**
- wewnątrz **Serwer FTP**:
 - **Usługa FTP**
- w razie potrzeby **Rozszerzalność FTP** nie jest potrzebna

Po instalacji otwórz **Menedżer internetowych usług informacyjnych (IIS)**.

## 2. Utwórz witrynę FTP

W IIS: **Witryny → Dodaj witrynę FTP…**

Pola główne:

- **Nazwa witryny FTP** - na przykład `Publikacja FTP 7`
- **Ścieżka fizyczna** – np. `C:\ftpfiles7`
- **Powiązanie**: typ `ftp`, adres `Wszystkie nieprzypisane` lub konkretny adres IP, port **21**
- **SSL**: w zadaniu szkoleniowego zwykle **Bez SSL**

W następnym kroku:

- **Uwierzytelnianie**:
- **Anonimowe** — logowanie bez konta osobistego;
- **Podstawowe** — zaloguj się loginem i hasłem Windows.
- **Autoryzacja**:
 - **Wszyscy użytkownicy**;
 - **Wszyscy użytkownicy anonimowi**;
- **Określeni użytkownicy** - konkretny login;
- prawa **Odczyt** i/lub **Zapis**.

Aby ustawić widok „użytkownik `jnowak` może przesyłać pliki”, zwykle wybierz:

- **Anonimowe — wyłączone**
- **Podstawowe — włączone**
- **Określeni użytkownicy: `jnowak`**
- **Odczyt + Zapis**

## 3. NTFS - bez tego będzie 550

Reguły IIS nie zastępują praw do systemu plików.

Otwórz folder: **Właściwości → Zabezpieczenia → Edytuj… → Dodaj…**

Dodaj użytkownika i podaj minimum:

- **Odczyt i wykonanie**
- **Odczyt**
- **Zapis**
- zazwyczaj wygodniej jest podać **Modyfikacja**

Jeżeli reguła autoryzacji FTP pozwala na nagrywanie, ale NTFS na to nie pozwala, klient otrzyma błąd **550 Access is denied**.

## 4. Sprawdzanie pliku ftp.exe w systemie Windows 11

Otwarte **Wiersz polecenia**:

```bat
ftp 192.168.7.1
```

Przykład prawidłowego dialogu:

```text
220 Microsoft FTP Service
Użytkownik (192.168.7.1:(none)): jnowak
331 Password required
Hasło:
230 User logged in.
ftp> binary
200 Type set to I.
ftp> put raport7.txt
226 Transfer complete.
ftp> ls
150 Opening ASCII mode data connection.
raport7.txt
226 Transfer complete.
ftp> get raport7.txt pobrany7.txt
226 Transfer complete.
ftp> bye
221 Goodbye.
```

Przydatne polecenia:

| zespół | akcja |
|---|---|
| `open 192.168.7.1` | połącz się z serwerem |
| `user jnowak` | wybierz użytkownika |
| `pass` / wprowadź hasło | zaloguj się |
| `ls`, `dir` | lista plików |
| `cd folder`, `pwd` | zmień / pokaż katalog zdalny |
| `put plik` | przesłać plik na serwer |
| `get plik lokalny` | pobierz plik |
| `mkdir nazwa` | utwórz katalog |
| `delete plik` | usuń plik |
| `binary`, `ascii` | rodzaj transmisji |
| `bye`, `quit` | wyjdź |

## 5. Typowe błędy

| odpowiedź | powód |
|---|---|
| `530 Login incorrect` | nieprawidłowy login/hasło lub potwierdzenie podstawowe |
| `530 User cannot log in` | anonimowy jest wyłączony, ale zalogowany jako anonimowy |
| `550 Access is denied` | brak Odczytu/Zapisu w regulaminie autoryzacji lub brak NTFS |
| `550 Nie można odnaleźć określonego pliku` | plik nie znajduje się w katalogu FTP |
| przekroczenie limitu czasu | brak trasy, serwer wyłączony, zapora blokuje TCP 21 |
| połączenie odrzucone | Dotarliśmy do serwera, ale witryna FTP nie działa lub port jest inny |

## 6. Edge i `ftp://`

Zobacz adres:

```text
ftp://192.168.7.1/
```

pokazuje listę plików FTP. Jeżeli **Anonimowe** jest wyłączone, przeglądarka zapyta o nazwę użytkownika i hasło. Do szkolenia IIS w symulatorze jest to ten sam mechanizm: najpierw uwierzytelnianie, potem autoryzacja i NTFS.

## 7. Szybka lista kontrolna

1. `ping` działa przed serwerem.
2. Instalowana jest rola **Serwer FTP → Usługa FTP**.
3. Witryna FTP jest uruchomiona, podpinając `ftp`, port `21`.
4. Ścieżka fizyczna wskazuje żądany folder.
5. FTP został włączony, jeśli logowanie musi być możliwe.
6. Regulamin autoryzacji przyznaje użytkownikowi **Odczyt** i **Zapis**.
7. NTFS na folderze daje użytkownikowi **Modyfikacja** lub przynajmniej Odczyt + Zapis.
8. Na kliencie plik znajduje się w bieżącym katalogu wiersza polecenia, w przeciwnym razie `put` go nie znajdzie.

<!-- pack-e2 -->
## Zweryfikowany zespół klienta

<!-- e2:cmd:ftpclient -->
```cmd
echo test > C:\klient.txt # przygotowanie pliku
ftp 192.168.5.1 # początek FTP-klient
```

Po uruchomieniu `ftp` należy interaktywnie wpisać login, hasło, następnie `put`, `ls`, `get` i `bye` - jak w powyższym dialogu.

## Sprawdź przed dostawą

1. W IIS zainstalowano **Serwer FTP → Usługa FTP**.
2. Witryna FTP jest uruchomiona, port `21`, właściwa **Ścieżka fizyczna**.
3. **Uwierzytelnianie FTP** i **Reguły autoryzacji FTP** są zgodne z zadaniem.
4. NTFS folderu pozwala na zapis, jeśli zadanie wymaga zapisu.
5. Z klienta `put` kończy się bez `530`/`550`, a `ls` pokazuje plik.
