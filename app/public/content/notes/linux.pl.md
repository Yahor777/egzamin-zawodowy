# Linux: administrowanie (System Linux)

Ten notatnik to nie ściąga, lecz lekcja. W każdym rozdziale najpierw jest wyjaśnienie „prostymi słowami”, potem fakty z wyjaśnieniem, dlaczego tak jest, następnie przykład krok po kroku, typowe pułapki z testu i pytania do samosprawdzenia.

Praktyczne instrukcje „jak zrobić w symulatorze” są osobno, linki do nich znajdują się w rozdziałach:
[pliki i katalogi](#/doc/linux-files), [uprawnienia](#/doc/linux-perms), [użytkownicy](#/doc/linux-users), [usługi](#/doc/linux-services), [dyski](#/doc/linux-disk), [netplan](#/doc/linux-netplan), [nmcli](#/doc/linux-nmcli), [trasy](#/doc/linux-routes), [DHCP](#/doc/linux-dhcp), [Apache](#/doc/linux-apache), [Samba](#/doc/linux-samba), [SSH](#/doc/linux-ssh), [skrypty](#/doc/linux-script).

## Struktura katalogów (FHS)

#### Prostymi słowami

W Linuksie nie ma dysków „C:” i „D:”. Jest jedno wielkie drzewo, które rośnie z katalogu głównego `/`. Wszystko — dyski, pendrive'y, nawet procesor i pamięć — widać jako pliki i katalogi gdzieś w tym drzewie. Porządek, który katalog do czego służy, opisuje standard FHS (Filesystem Hierarchy Standard). Wyobraź sobie mieszkanie: w kuchni naczynia, w szafie ubrania. Tak i tutaj: ustawienia leżą w `/etc`, logi w `/var/log`, pliki użytkowników w `/home`.

#### Fakty i dlaczego tak

| Katalog | Zawartość |
|---|---|
| `/` | katalog główny |
| `/bin`, `/sbin` | podstawowe polecenia / polecenia administratora |
| `/boot` | jądro, initrd, GRUB |
| **`/dev`** | **pliki specjalne urządzeń** (`/dev/sda`, `/dev/sda2`, `/dev/nvme0n1p1`) |
| **`/etc`** | **konfiguracja** (passwd, fstab, network/interfaces, default/grub) |
| **`/home`** | **katalogi domowe użytkowników** (Fedora, Ubuntu…) |
| `/root` | katalog domowy roota |
| `/lib` | biblioteki, moduły jądra |
| `/media`, `/mnt` | punkty montowania (wymienne / tymczasowe) |
| `/opt` | dodatkowe oprogramowanie |
| **`/proc`** | wirtualny system plików jądra: `/proc/meminfo` (RAM), `/proc/cpuinfo`, **`/proc/vmstat` (pamięć wirtualna)** |
| `/sys` | urządzenia (sysfs) |
| `/tmp` | pliki tymczasowe |
| `/usr` | programy i dane użytkowników (`/usr/share`) |
| **`/var`** | **zmieniające się pliki**: logi `/var/log` (**`messages`**, `syslog`, `auth.log`), kolejki, pamięć podręczna |

Jak zapamiętać nazwy — po angielskich słowach:

- `bin` — binaries (gotowe programy). `sbin` — system binaries, polecenia administratora (`fdisk`, `mkfs`).
- `dev` — devices, urządzenia. Każdy dysk, partycja, terminal wygląda tu jak plik specjalny urządzenia. Przez niego programy „rozmawiają” z urządzeniem.
- `etc` — tutaj trafiają wszystkie ustawienia jako zwykłe pliki tekstowe. Jeśli w pytaniu jest „plik konfiguracyjny” — prawie zawsze odpowiedź to `/etc`.
- `home` — domy użytkowników: `/home/jan`, `/home/anna`. Tylko administrator ma dom osobno, w `/root`, żeby był dostępny, nawet gdy `/home` leży na innym dysku i się nie podłączył.
- `proc` — processes. Tych plików nie ma na dysku: jądro „rysuje” je w locie. Przeczytałeś `/proc/meminfo` — masz aktualny stan RAM, `/proc/cpuinfo` — informacje o procesorze, `/proc/vmstat` — statystykę pamięci wirtualnej.
- `var` — variable, dane zmienne. Logi rosną co sekundę, dlatego są w `/var/log`. Główne dzienniki: `messages` (ogólny, w Fedorze/starych systemach), `syslog` (ogólny w Ubuntu), `auth.log` (logowania i `sudo`).
- `tmp` — temporary, śmieci, które można usunąć. `usr` — Unix System Resources: zainstalowane programy i wspólne dane (`/usr/share`).
- `media` — tu system sam podłącza pendrive'y i dyski, `mnt` — tu administrator ręcznie podłącza coś na czas.

Jeszcze dwa fakty z tego rozdziału:

- **swap** — partycja wymiany (dane przy braku RAM). Urządzeniami zajmuje się **udev** (dynamicznie). Swap to „zapasowy stół”: gdy w RAM brakuje miejsca, rzadko używane dane są czasowo wynoszone na dysk. udev to usługa, która przy podłączeniu pendrive'a sama tworzy dla niego plik w `/dev`.
- Dyski: `sda` — 1. dysk SATA/SCSI, `sda2` — 2. partycja.

#### Przykład krok po kroku: czytamy nazwę urządzenia

Weźmy `/dev/sdb3`:

1. `/dev` — to plik urządzenia.
2. `sd` — dysk SATA/SCSI/USB (historycznie „SCSI disk”).
3. `b` — druga litera alfabetu, czyli **drugi** dysk (`a` — pierwszy, `c` — trzeci).
4. `3` — **trzecia partycja** na tym dysku.

Wynik: trzecia partycja drugiego dysku. A `/dev/nvme0n1p1` to dysk NVMe: kontroler 0, namespace 1, partition 1 (pierwsza partycja).

#### Pułapki na egzaminie

- „Gdzie leżą pliki urządzeń?” — `/dev`, a nie `/sys` i nie `/proc`. `/sys` też dotyczy urządzeń, ale to informacje służbowe jądra, a nie same urządzenia.
- „Gdzie leżą logi?” — `/var/log`. Odpowiedź `/etc/log` jest błędna: `/etc` jest tylko dla ustawień.
- „Katalog domowy użytkownika” — `/home`, a nie `/usr`. W `/usr` są programy.
- `sda2` — to **druga partycja pierwszego** dysku, a nie „drugi dysk”.

#### Sprawdź się

1. W którym katalogu szukać pliku z ustawieniami GRUB `default/grub`?
2. Co oznacza `/dev/sdc1`?
3. Skąd wziąć informacje o pamięci wirtualnej bez instalowania programów?

<details><summary>Odpowiedź</summary>

1. W `/etc` — pełna ścieżka `/etc/default/grub`.
2. Pierwsza partycja trzeciego dysku SATA/SCSI.
3. Przeczytać `/proc/vmstat` (np. `cat /proc/vmstat`).

</details>

## Podstawowe polecenia

#### Prostymi słowami

Terminal to rozmowa z komputerem krótkimi poleceniami. Każde polecenie to czasownik („pokaż”, „skopiuj”, „usuń”), a opcje po minusie doprecyzowują, jak dokładnie. Prawie wszystkie opcje to pierwsza litera angielskiego słowa: `-r` recursive (razem z podkatalogami), `-h` human (zrozumiałe KB/MB/GB), `-a` all (wszystko, łącznie z ukrytymi). Jeśli rozumiesz słowo — zapamiętałeś opcję. Praktyka: [pliki i katalogi](#/doc/linux-files).

#### Fakty i dlaczego tak

| Polecenie | Działanie |
|---|---|
| `pwd` | **bieżący katalog** |
| `cd ~` / `cd ..` / `cd -` | **do domu** / w górę / wstecz |
| `ls -l -a -h -R` | lista (szczegółowo, z ukrytymi); odpowiedniki: **`dir`, `tree`** |
| `ls /home/user/*abc*.txt` | pliki .txt z „abc” w nazwie |
| `ls /home/user/[a-c]*.txt` | .txt na a, b lub c |
| `cp -r src dst` | kopiuj (rekurencyjnie), np. na USB |
| `mv` | przenieś / zmień nazwę |
| `rm -r -f`, `rmdir`, `mkdir -p` | usuwanie, katalogi |
| **`touch plik`** | **utwórz plik** lub zaktualizuj datę modyfikacji/dostępu |
| `cat`, `less`, `head -n`, `tail -n -f` | podgląd |
| **`grep -i -r -n -v`** | **wiersze z zadanym ciągiem** w plikach |
| **`find / -name "*.conf"`** | **wyszukiwanie plików po nazwie** (i innych kryteriach) |
| `locate`, `which`, `whereis` | szybkie szukanie / ścieżka do programu |
| `wc`, `sort`, `uniq`, `cut` | obróbka tekstu |
| **`tee`** | czyta stdin, pisze **na stdout i do plików** |
| `df -h` | **wolne miejsce** na systemach plików |
| **`du -sh katalog`** | **rozmiar katalogu** |
| `free -h` | RAM i swap |
| **`uptime`** | **aktualna godzina, czas pracy, liczba użytkowników, load average** |
| `uname -a / -r / -s` | wszystko o systemie / wersja jądra / **nazwa jądra** |
| `tty` | **nazwa terminala** |
| `cal`, `date` | kalendarz / data |
| `who`, `w`, `whoami`, **`id`** (UID, GID, grupy) | użytkownicy |
| `man`, `--help`, `history`, `alias` | pomoc, historia |
| `vi` / `vim` / `nano` | **edycja konfiguracji** |

Wyjaśnienie nazw, żeby się nie uczyć na pamięć:

- `pwd` — print working directory, „gdzie teraz jestem”.
- `cd` — change directory. `~` — twój katalog domowy, `..` — katalog poziom wyżej, `-` — poprzedni katalog, w którym byłeś.
- `ls` — list. `-l` long (długi format: uprawnienia, właściciel, rozmiar, data), `-a` all (pokaż też pliki ukryte, których nazwy zaczynają się od kropki), `-h` human-readable (rozmiar w K, M, G), `-R` recursive (wejdź we wszystkie podkatalogi). `dir` robi prawie to samo, `tree` rysuje drzewo katalogów.
- `cp` — copy, `-r` recursive: bez niej katalog się nie skopiuje, tylko pliki. `mv` — move: przenoszenie; jeśli „przeniesiesz” do tego samego katalogu pod inną nazwą, wyjdzie zmiana nazwy.
- `rm` — remove. `-r` usuwa katalog z zawartością, `-f` force (nie pytać, nie narzekać). `rmdir` usuwa tylko **pusty** katalog. `mkdir` — make directory, `-p` parents (utworzyć od razu cały łańcuch `a/b/c`).
- `touch` — „dotknąć” pliku: jeśli pliku nie ma — tworzy się pusty, jeśli jest — aktualizuje się czas dostępu/zmiany.
- `cat` — wypisz plik w całości (concatenate), `less` — przewijaj stronami, `head -n 5` — pierwsze 5 wierszy, `tail -n 5` — ostatnie 5. `tail -f` (follow) — „śledź” plik: nowe wiersze loga pojawiają się na ekranie od razu.
- `grep` — znajdź **wiersze** zawierające tekst. `-i` ignore case (bez uwzględniania wielkości liter), `-r` recursive (we wszystkich plikach katalogu), `-n` number (numer wiersza), `-v` invert (odwrotnie, wiersze **bez** tekstu).
- `find` — znajdź **pliki** po nazwie, rozmiarze, dacie. `find / -name "*.conf"` — od katalogu głównego `/` szukaj po nazwie (`-name`) wszystkich plików na `.conf`. Cudzysłowy są potrzebne, żeby `*` nie rozwinął shell.
- `locate` szuka w gotowej bazie (szybko, ale baza może być stara). `which` — który plik uruchomi się po nazwie polecenia. `whereis` — gdzie program, jego źródła i strona man.
- `wc` — word count (wiersze, słowa, bajty), `sort` — sortowanie, `uniq` — usuń powtórzenia pod rząd, `cut` — wytnij kolumnę.
- `tee` — jak trójnik w rurze: dane idą dalej na ekran (stdout) **i** jednocześnie do pliku.
- `df` — disk free, wolne miejsce na partycjach. `du` — disk usage, ile zajmuje katalog; `-s` summarize (jedna wierszowa suma), `-h` human. `free` — wolna RAM i swap.
- `uptime` — jeden wiersz: aktualna godzina, jak długo działa system, ilu użytkowników zalogowanych, load average (średnie obciążenie za 1, 5, 15 minut).
- `uname` — Unix name. `-a` all, `-r` release (wersja jądra), `-s` system (nazwa jądra — `Linux`).
- `tty` — teletype: nazwa terminala, w którym siedzisz (`/dev/pts/0`).
- `who` — kto zalogowany, `w` — kto zalogowany i co robi, `whoami` — „kim jestem?”, `id` — mój UID, GID i grupy.
- `man` — manual, `--help` — krótka pomoc, `history` — lista poprzednich poleceń, `alias` — własne skróty (`alias ll='ls -l'`).
- `vi`/`vim`/`nano` — edytory tekstu, w nich poprawia się konfiguracje. Nowicjuszowi łatwiej w `nano` (podpowiedzi na dole ekranu, zapis Ctrl+O, wyjście Ctrl+X).

#### Przykład krok po kroku: czytamy wynik `ls -l`

```
$ ls -l
-rwxr-xr-- 1 jan kadry 512 skrypt.sh
drwxr-xr-x 2 jan kadry 4096 dane
```

1. Pierwszy znak — typ: `-` zwykły plik, `d` katalog (directory), `l` dowiązanie.
2. Następne 9 znaków — uprawnienia (szczegółowo w rozdziale „Uprawnienia dostępu”).
3. `1`/`2` — liczba dowiązań twardych.
4. `jan` — właściciel, `kadry` — grupa.
5. `512` — rozmiar w bajtach. Z `-h` byłoby `512`, a 4096 zmieniłoby się w `4,0K`.
6. Na końcu — nazwa. Przed nią w prawdziwym wyniku stoi jeszcze data modyfikacji; tutaj ją usunięto, żeby wiersz zmieścił się na ekranie telefonu.

#### Pułapki na egzaminie

- „Wyszukać pliki” — to `find`, a „wyszukać linie z tekstem” — `grep`. Myli się to stale.
- `df` — **wolne miejsce na dyskach**, `du` — **rozmiar katalogu**. Zapamiętaj: **f**ree / **u**sage.
- `uname -s` podaje **nazwę jądra**, a wersję — `uname -r`.
- `tty` to nie „czas pracy”, tylko nazwa terminala. Czas pracy — `uptime`.
- `touch` tworzy **pusty** plik, a nie katalog. Katalog — `mkdir`.
- `id` pokazuje UID; `whoami` — tylko nazwę.

#### Sprawdź się

1. Jakim poleceniem sprawdzić, ile miejsca zajmuje `/var/log`?
2. Znaleźć w `/etc` wszystkie wiersze ze słowem `Listen` bez uwzględniania wielkości liter i z numerami wierszy.
3. Co wypisze `uptime`?

<details><summary>Odpowiedź</summary>

1. `du -sh /var/log` (s — jedna wierszowa suma, h — w KB/MB/GB).
2. `grep -rin listen /etc` (r — rekurencyjnie, i — bez wielkości liter, n — numery wierszy).
3. Aktualną godzinę, czas pracy systemu, liczbę użytkowników i load average.

</details>

## Przekierowania i wzorce

#### Prostymi słowami

Każde polecenie ma „wejście” (zwykle klawiatura) i „wyjście” (zwykle ekran). Przekierowanie to jak obrócenie węża: zamiast na ekran, wyjście leje się do pliku albo do innego polecenia. Wzorce (`*`, `?`) to „maski”, według których shell sam podstawia pasujące nazwy plików.

#### Fakty i dlaczego tak

- `>` — nadpisz plik, **`>>` — dopisz** (`dir /etc >> test.txt`), `2>` — błędy, `|` — potok, `<` — wejście.
- `*` — dowolne znaki, `?` — jeden znak, `[a-c]` — zakres, `~` — katalog domowy.
- Skrypt: `#!/bin/bash`, `chmod +x skrypt.sh`, `./skrypt.sh`; `$1` — 1. argument, `$#` — liczba argumentów, `$?` — kod zwrotny.

Dlaczego tak:

- Jedna strzałka `>` — „wlej do pustej szklanki”: stara zawartość pliku znika. Dwie `>>` — „dolej”: nowe trafia na koniec.
- `2>` — bo błędy mają numer kanału 2 (stderr), a zwykłe wyjście — 1 (stdout). `2> bledy.txt` zbiera tylko błędy.
- `|` (pipe, potok) przekazuje wyjście jednego polecenia na wejście następnego: `ps aux | grep apache`.
- `<` odwrotnie, bierze wejście z pliku: `sort < lista.txt`.
- W skrypcie pierwszy wiersz `#!/bin/bash` (shebang) mówi, jakim programem go wykonać. `chmod +x` daje prawo uruchomienia, `./` znaczy „z bieżącego katalogu”. Wewnątrz skryptu `$1` to pierwszy argument, `$#` — ile argumentów przekazano, `$?` — kod zakończenia ostatniego polecenia (0 = sukces).

Więcej o skryptach: [skrypty bash](#/doc/linux-script).

#### Przykład krok po kroku

Zadanie: dopisać listę plików z `/etc` na koniec `test.txt`, nie nadpisując starego.

1. Polecenie, które daje listę: `ls /etc` (na egzaminie mogą je zapisać jako `dir /etc`).
2. Trzeba **dopisać** — czyli `>>`.
3. Wynik:

```
dir /etc >> test.txt
```

Maski: `ls /home/user/*abc*.txt` — `*` przed i po `abc` znaczy „cokolwiek przed i po”, na końcu `.txt`. A `[a-c]*.txt` — pierwsza litera a, b albo c, dalej cokolwiek.

#### Pułapki na egzaminie

- `>` zamiast `>>`: plik zostanie nadpisany, a pytanie dotyczyło „dopisać”.
- `?` — dokładnie **jeden** znak, a nie „zero lub jeden”. `plik?.txt` znajdzie `plik1.txt`, ale nie `plik.txt`.
- `|` nie zapisuje do pliku, tylko przekazuje następnemu poleceniu. Do „na ekran i do pliku” potrzebny jest `tee`.

#### Sprawdź się

1. Czym różni się `ls > a.txt` od `ls >> a.txt`?
2. Jak zapisać tylko komunikaty o błędach polecenia do `err.txt`?
3. Co przechowuje `$?`?

<details><summary>Odpowiedź</summary>

1. `>` nadpisuje plik, `>>` dopisuje na końcu.
2. `polecenie 2> err.txt` (2 — numer kanału błędów).
3. Kod zwrotny ostatniego polecenia: 0 — sukces, inna liczba — błąd.

</details>

## Uprawnienia dostępu

#### Prostymi słowami

Każdy plik to jak pokój z trzema listami gości: właściciel (właściciel), jego grupa (grupa) i wszyscy pozostali (pozostali). Każdej liście można zezwolić na trzy działania: czytać (r — read), pisać (w — write), wykonywać (x — execute). Wygodnie zapisać to trzema cyframi — po jednej na każdą listę. Praktyka: [uprawnienia w symulatorze](#/doc/linux-perms).

#### Fakty i dlaczego tak

`-rwxr-xr--` → typ, **u** (właściciel) rwx, **g** (grupa) r-x, **o** (pozostali) r--.
r = **4**, w = **2**, x = **1**.

Dlaczego akurat 4, 2, 1: to cyfry binarne. Każdą sumę z nich da się uzyskać tylko w jeden sposób, więc po cyfrze zawsze jednoznacznie widać uprawnienia: 7 = 4+2+1, 6 = 4+2, 5 = 4+1, 3 = 2+1.

Litery w zapisie symbolicznym: **u** — user (właściciel), **g** — group, **o** — others, **a** — all (wszystkie trzy naraz).

| Przykład | Obliczenie | Uprawnienia |
|---|---|---|
| 755 | 7=4+2+1, 5=4+1, 5 | rwxr-xr-x |
| 644 | 6=4+2, 4, 4 | rw-r--r-- |
| **541** | 5=4+1 r-x, 4 r--, 1 --x | **właściciel: odczyt i wykonanie** |
| **321** | 3=2+1 -wx, 2 -w-, 1 --x | **właściciel: zapis+wykonanie, grupa: zapis, pozostali: wykonanie** |
| 664 | | rw-rw-r-- |

Polecenia:

- `chmod 754 plik`, `chmod u+x,g-w plik`, **`chmod +x test`** (= a+x, **uruchamianie dla wszystkich**), **`chmod -R a+w /usr/share`** — zapis wszystkim rekurencyjnie, pozostałe uprawnienia bez zmian.
- `chown user:grupa plik`, `chgrp`. `umask 022` → nowe pliki 644, katalogi 755.
- Bity specjalne: SUID 4, SGID 2, sticky 1 (`/tmp`): `chmod 1777`.
- ACL: `getfacl` / `setfacl` (getfacl to **nie** narzędzie sieciowe).

Wyjaśnienia:

- `chmod` — change mode. Cyfry (`754`) **zastępują** wszystkie uprawnienia w całości. Symbole (`u+x`) **zmieniają** tylko wskazane: `+` dodaj, `-` odbierz, `=` ustaw dokładnie tak.
- `chmod +x` bez litery przed plusem — to jak `a+x`: uruchamianie dozwolone wszystkim.
- `-R` — recursive: zastosuj do katalogu i wszystkiego w środku. `a+w` — wszystkim dodaj zapis, inne uprawnienia nie są ruszane, bo to zapis symboliczny, a nie cyfrowy.
- `chown` — change owner (`właściciel:grupa`), `chgrp` — change group.
- `umask` — „maska”, która **odejmuje** uprawnienia nowym plikom. Pliki domyślnie tworzą się jako 666, katalogi jako 777. Minus 022 → 644 i 755.
- Bity specjalne — czwarta cyfra z przodu. Sticky bit (1) na `/tmp`: pisać mogą wszyscy (777), ale usuwać tylko swoje pliki. Dlatego `chmod 1777`. SUID (4) — program uruchamia się z prawami właściciela (tak działa `passwd`). SGID (2) — z prawami grupy, a w katalogu nowe pliki dostają grupę katalogu.
- ACL (Access Control List) — dodatkowe uprawnienia dla konkretnych osób ponad u/g/o. `getfacl` — get file ACL, pokaż; `setfacl` — set, ustaw.

#### Przykład krok po kroku: cyfry → litery

Dane `chmod 541 plik`. Co może właściciel?

1. Dzielimy na trzy cyfry: 5 | 4 | 1.
2. 5 = 4 + 1 → r i x → `r-x`.
3. 4 = 4 → tylko r → `r--`.
4. 1 = 1 → tylko x → `--x`.
5. Wynik: `r-xr----x`. Właściciel — odczyt i wykonanie, grupa — odczyt, pozostali — wykonanie.

Odwrotnie, litery → cyfry: `rw-rw-r--`.

1. `rw-` = 4+2+0 = 6.
2. `rw-` = 6.
3. `r--` = 4.
4. Wynik: `664`.

#### Pułapki na egzaminie

- **541**: właściciel — `r-x`, a nie `rwx`. Nie myl „5” z „pełnymi uprawnieniami”.
- **321**: `-wx` / `-w-` / `--x`. Zapis bez odczytu się zdarza, to nie błąd.
- `chmod -R a+w` nie „kasuje” innych uprawnień. Forma cyfrowa `chmod -R 222` — skasowałaby.
- `getfacl` na liście „narzędzi sieciowych” — zbędna odpowiedź. To uprawnienia plików.
- `umask 022` nie znaczy „uprawnienia 022”. To wartość, która jest **odejmowana**.

#### Sprawdź się

1. Zapisz cyframi `rwxr-x---`.
2. Jak dać prawo uruchamiania tylko właścicielowi, nie ruszając reszty?
3. Jakie uprawnienia mają nowe pliki przy `umask 027`?

<details><summary>Odpowiedź</summary>

1. 7, 5, 0 → `750`.
2. `chmod u+x plik` (u — właściciel, + — dodaj, x — uruchamianie).
3. 666 − 027 → `640` (`rw-r-----`); katalogi 777 − 027 = `750`.

</details>

## Użytkownicy i grupy

#### Prostymi słowami

Linux to system wieloużytkownikowy. Każda osoba dostaje konto z numerem UID, a grupy służą do nadawania uprawnień od razu wielu osobom. Polecenia buduje się schematem „co robimy + user/group”: `useradd` — dodaj, `usermod` — zmień, `userdel` — usuń. Praktyka: [użytkownicy i grupy](#/doc/linux-users).

#### Fakty i dlaczego tak

| Polecenie | Działanie |
|---|---|
| `useradd -m -d /home/jan -s /bin/bash -g grupa -G sudo jan` | utwórz (-m katalog domowy) |
| **`useradd -D -b /users/home/new`** | zmień **domyślny katalog bazowy domów** dla nowych |
| **`usermod -s /bin/sh egzamin`** | **zmień powłokę** |
| **`usermod -L egzamin`** / `-U` | **zablokuj** / odblokuj hasło |
| `usermod -aG grupa jan` | dodaj do dodatkowej grupy |
| **`userdel student`** (`-r` — z katalogiem domowym) | usuń |
| **`passwd egzamin`** | **ustaw/zmień hasło** użytkownika (root); `passwd -l` — blokada |
| `groupadd`, `groupdel`, `gpasswd -a` | grupy |
| **`groups egzamin`** | grupy użytkownika |
| `su -`, **`sudo`** | zmień użytkownika / **jednorazowe podniesienie uprawnień** |
| `chage -l jan` | termin ważności hasła |

Wyjaśnienie opcji:

- `useradd`: `-m` make home (utwórz katalog domowy), `-d` directory (ścieżka do niego), `-s` shell (powłoka), `-g` grupa podstawowa (jedna), `-G` grupy dodatkowe (może być kilka).
- `useradd -D` — defaults, „zmień wartości domyślne”; `-b` base — katalog bazowy, w którym będą tworzone domy nowych użytkowników.
- `usermod -L` — Lock (zablokuj hasło), `-U` — Unlock. `-s` — zmień powłokę.
- `usermod -aG` — **a**ppend + **G**roups. Bez `-a` użytkownik zostanie **usunięty** ze wszystkich innych grup dodatkowych — klasyczny błąd administratorów.
- `userdel -r` — remove home: usuń też katalog domowy.
- `passwd` — ustaw hasło. Root może ustawić hasło każdemu (`passwd egzamin`), zwykły użytkownik — tylko sobie. `passwd -l` — lock.
- `gpasswd -a jan grupa` — add, dodaj do grupy. `groups` — pokaż grupy.
- `su -` — substitute user: zostać innym (domyślnie root), minus znaczy „z jego środowiskiem”. `sudo` — wykonaj **jedno** polecenie z uprawnieniami roota, własne hasło.
- `chage` — change age, `-l` list: kiedy wygasa hasło.

Długie polecenie utworzenia — po częściach:

```
useradd -m -d /home/jan \
  -s /bin/bash \
  -g grupa -G sudo jan
```

#### Przykład krok po kroku

Zadanie: utworzyć użytkownika `anna` z katalogiem domowym, powłoką bash, dodać ją do grupy `kadry`, ustawić hasło.

1. Utwórz konto z domem i powłoką:

```
sudo useradd -m -s /bin/bash anna
```

2. Dodaj do grupy dodatkowej (nie zapomnij `-a`):

```
sudo usermod -aG kadry anna
```

3. Ustaw hasło:

```
sudo passwd anna
```

4. Sprawdź: `groups anna` i `id anna`.

#### Pułapki na egzaminie

- „Zablokować konto” — `usermod -L` (albo `passwd -l`). Odpowiedź `userdel` jest błędna, to usuwanie.
- „Zmienić powłokę” — `usermod -s`, a nie `chsh -L` i nie `-d`.
- `useradd -D -b` zmienia katalog **dla przyszłych** użytkowników, istniejących nie rusza.
- `sudo` — jednorazowo, a `su` — na stałe (do `exit`).

#### Sprawdź się

1. Czym różni się `-g` od `-G` w `useradd`?
2. Jak usunąć użytkownika `student` razem z jego domem?
3. Co zrobi `usermod -G web jan` bez `-a`?

<details><summary>Odpowiedź</summary>

1. `-g` — jedna grupa podstawowa, `-G` — lista dodatkowych.
2. `userdel -r student`.
3. Zostawi `jan` tylko w grupie dodatkowej `web`, usuwając z innych grup dodatkowych.

</details>

### Pliki kont użytkowników

#### Prostymi słowami

Wszystkie konta to po prostu wiersze w plikach tekstowych w `/etc`. Pola są rozdzielone dwukropkiem. Hasła kiedyś trzymano w `/etc/passwd`, ale ten plik muszą czytać wszystkie programy, więc skróty haseł przeniesiono do zamkniętego `/etc/shadow`.

#### Fakty i dlaczego tak

| Plik | Format / zawartość |
|---|---|
| **`/etc/passwd`** | `login:x:UID:GID:opis:katalog_domowy:powłoka` — **lista wszystkich kont** (`cat /etc/passwd`); historycznie trzymał hasła |
| **`/etc/shadow`** | **skróty haseł**, terminy ważności (tylko root) |
| `/etc/group` | `grupa:x:GID:członkowie` |
| `/etc/gshadow` | hasła grup |
| `/etc/sudoers` | uprawnienia sudo (edytować przez `visudo`) |
| `/etc/skel` | szablon katalogu domowego |

- root: UID 0; zwykli użytkownicy od 1000 (Ubuntu).

Wyjaśnienia:

- `x` w drugim polu `passwd` znaczy „hasło leży w shadow”.
- `visudo` sprawdza składnię przed zapisem: błąd w `sudoers` może pozbawić wszystkich uprawnień roota.
- `/etc/skel` (skeleton, szkielet) jest kopiowany do domu każdego nowego użytkownika — tak wszyscy dostają taki sam `.bashrc`.
- System rozróżnia użytkowników po UID, a nie po nazwie. UID 0 = root, nawet jeśli konto nazwano inaczej.

#### Przykład krok po kroku: czytamy wiersz passwd

```
jan:x:1001:1001:Jan:/home/jan:/bin/bash
```

1. `jan` — login.
2. `x` — hasło w `/etc/shadow`.
3. `1001` — UID, `1001` — GID grupy podstawowej.
4. `Jan` — opis, np. imię.
5. `/home/jan` — katalog domowy.
6. `/bin/bash` — powłoka.

#### Pułapki na egzaminie

- Skróty haseł — w **`/etc/shadow`**. Ale jeśli w wariantach są tylko `users/groups/passwd/password` — wybieraj **passwd** (historycznie hasła były tam).
- „Lista wszystkich kont” — `cat /etc/passwd`, a nie `/etc/users` (takiego pliku nie ma).
- Grupy i ich członkowie — `/etc/group`, a nie `/etc/groups`.

#### Sprawdź się

1. W którym polu `passwd` podana jest powłoka?
2. Jaki UID ma root?

<details><summary>Odpowiedź</summary>

1. W ostatnim, siódmym.
2. 0.

</details>

## Menedżery pakietów

#### Prostymi słowami

Programy w Linuksie zwykle instaluje się nie pobieraniem instalatora ze strony, tylko z repozytorium — „sklepu z aplikacjami” dystrybucji. Menedżer pakietów sam pobierze program i wszystko, czego potrzebuje (zależności). Są dwa poziomy: niski (instaluje jeden gotowy plik pakietu) i wysoki (sam szuka w repozytorium i ciągnie zależności).

#### Fakty i dlaczego tak

| Dystrybucja | Niski poziom | Wysoki poziom | GUI |
|---|---|---|---|
| Debian / **Ubuntu** | `dpkg -i pakiet.deb` | **`apt`/`apt-get`** | **Synaptic**, Ubuntu Software |
| Fedora / RHEL / CentOS | `rpm -ivh` | `dnf` / `yum` | |
| **openSUSE** | `rpm` | **`zypper`** | **YaST** (zarządzanie całym systemem) |
| Arch | | `pacman` | |

- `apt-get update` — aktualizuj listy pakietów; **`apt-get upgrade`** — aktualizuj pakiety; **`apt-get dist-upgrade`** — **ze zmianą zależności/nowym jądrem, przejście na nową wersję**; `do-release-upgrade` — nowa wersja Ubuntu.
- `apt-get install python3`, `apt-get remove` / `purge`, `apt-cache search`.
- Repozytoria: **`add-apt-repository`** (Ubuntu), **`zypper ar`** (openSUSE); `/etc/apt/sources.list`.
- Aktualizacje systemu: **apt-get i zypper**; w GUI — **Synaptic lub YaST**.

Wyjaśnienia:

- `dpkg -i` — install jednego `.deb`. Zależności nie dociąga.
- `rpm -ivh`: `i` install, `v` verbose (szczegółowo), `h` hash (pasek z `#` — postęp).
- `update` tylko **odświeża listę** tego, co jest w sklepie. Same programy się nie zmieniają. `upgrade` — instaluje nowe wersje, ale nie usuwa i nie dodaje pakietów. `dist-upgrade` — może dodawać/usuwać pakiety, więc przez niego przychodzi nowe jądro i zmiana zależności.
- `remove` usuwa program, `purge` — program i jego konfiguracje.
- `apt-cache search` — szukanie pakietu po słowie.
- `zypper ar` — add repository. YaST — centrum zarządzania openSUSE (nie tylko pakiety).

#### Przykład krok po kroku: instalacja serwera DHCP w Ubuntu

1. Odśwież listę pakietów: `sudo apt-get update`.
2. Zainstaluj: `sudo apt-get install isc-dhcp-server`.
3. Sprawdź usługę: `systemctl status isc-dhcp-server`.

Kolejność jest ważna: bez `update` apt może nie znaleźć świeżego pakietu.

#### Pułapki na egzaminie

- `apt-get update` niczego nie instaluje — tylko odświeża listy.
- „Z nowym jądrem / zmiana zależności” → `dist-upgrade`, a nie `upgrade`.
- `zypper` i YaST — openSUSE, a nie Ubuntu. `yum`/`dnf` — Fedora/RHEL.
- Synaptic — nakładka graficzna na apt, a nie osobny menedżer innej dystrybucji.

#### Sprawdź się

1. Jakim poleceniem zainstalować plik `prog.deb`?
2. Czym różni się `remove` od `purge`?
3. Jakim narzędziem dodać repozytorium w openSUSE?

<details><summary>Odpowiedź</summary>

1. `sudo dpkg -i prog.deb`.
2. `purge` usuwa jeszcze pliki ustawień.
3. `zypper ar` (add repository) albo YaST.

</details>

## Procesy i usługi

#### Prostymi słowami

Proces to uruchomiony program. Każdy ma numer PID. Usługa (usługa, demon) to proces, który działa w tle stale, np. serwer WWW. W Ubuntu usługami zarządza systemd przez polecenie `systemctl`. Praktyka: [usługi](#/doc/linux-services).

#### Fakty i dlaczego tak

| Polecenie | Działanie |
|---|---|
| **`ps aux`** / `ps -ef` | **wszystkie procesy** (nie tylko swoje) — migawka |
| **`top`** / htop | **monitoring w czasie rzeczywistym**: CPU, RAM, procesy, load |
| **`kill PID`**, `kill -9 PID` | **zakończ proces** (-9 SIGKILL) |
| `killall nazwa`, `pkill` | po nazwie |
| `nice -n 10 cmd`, `renice` | priorytet |
| `cmd &`, `jobs`, `bg`, `fg`, `nohup` | zadania w tle |
| `systemctl start/stop/restart/status nazwa` | zarządzanie usługą (systemd) |
| `systemctl enable/disable nazwa` | autostart przy rozruchu |
| `service apache2 restart` | stary styl (SysV) |
| `journalctl -u nazwa`, `dmesg` | dzienniki, komunikaty jądra |

- Różnica **ps** (migawka) vs **top** (aktualizuje w czasie rzeczywistym).

Wyjaśnienia:

- `ps` — process status. W `ps aux`: `a` — procesy wszystkich użytkowników, `u` — format z nazwą użytkownika, `x` — też procesy bez terminala. W `ps -ef`: `-e` every (wszystkie), `-f` full (pełny format).
- `kill` domyślnie wysyła sygnał 15 (SIGTERM) — „grzecznie się zamknij”. `-9` (SIGKILL) — zabij od razu, jeśli program się zawiesił.
- `killall` i `pkill` szukają procesu po nazwie, a nie po PID.
- `nice` — „być grzecznym”: im większa liczba (do 19), tym niższy priorytet. `renice` zmienia u już uruchomionego.
- `&` na końcu — uruchom w tle. `jobs` — lista zadań w tle, `fg` — wróć na pierwszy plan (foreground), `bg` — kontynuuj w tle (background). `nohup` — nie zabijaj przy wyjściu z terminala.
- `start` — uruchom teraz, `enable` — uruchamiaj przy rozruchu. To **różne** rzeczy: można uruchomić, ale nie włączyć autostartu.
- `journalctl -u` — dziennik jednej usługi (unit). `dmesg` — komunikaty jądra (sprzęt, sterowniki).

#### Przykład krok po kroku: zawieszony proces

1. Znajdź PID: `ps aux | grep firefox` → widzimy np. 2345.
2. Poproś o zamknięcie: `kill 2345`.
3. Nie pomogło — zabij: `kill -9 2345`.
4. Albo od razu po nazwie: `killall firefox`.

#### Pułapki na egzaminie

- „W czasie rzeczywistym” — `top`, a nie `ps`.
- `systemctl enable` **nie uruchamia** usługi teraz. Trzeba jeszcze `start` (albo `enable --now`).
- `kill` przyjmuje PID, a nie nazwę. Po nazwie — `killall`.

#### Sprawdź się

1. Jakim poleceniem zobaczyć procesy wszystkich użytkowników?
2. Jak sprawić, żeby `apache2` uruchamiał się przy rozruchu?
3. Co oznacza sygnał `-9`?

<details><summary>Odpowiedź</summary>

1. `ps aux` (albo `ps -ef`).
2. `sudo systemctl enable apache2`.
3. SIGKILL — natychmiastowe zakończenie procesu.

</details>

## Sieć

#### Prostymi słowami

Komputer ma interfejsy sieciowe (karty sieciowe): `eth0`, `enp0s3` itp. Każdemu trzeba nadać adres IP, maskę, bramę i DNS. Można to zrobić tymczasowo poleceniem (do restartu) albo na stałe w pliku ustawień. Są też polecenia do sprawdzania łączności i obserwowania ruchu. Praktyka: [netplan](#/doc/linux-netplan), [nmcli](#/doc/linux-nmcli), [trasy](#/doc/linux-routes).

#### Fakty i dlaczego tak

| Polecenie | Działanie |
|---|---|
| **`ifconfig`** | pokaż/skonfiguruj interfejsy; `ifconfig eth0 172.16.31.1 netmask 255.255.0.0` |
| **`ip addr add 152.168.1.200/16 dev eth1`** | nadaj IP (iproute2) |
| `ip link set eth0 up` | włącz interfejs; **`ip link add link eth0 name eth0.10 type vlan id 10`** — VLAN |
| `ip route add default via 10.0.0.10` | brama; `route` — **pokaż/zmień tablicę tras** |
| **`ifup eth0`** / `ifdown` | **włącz** / wyłącz interfejs |
| `ping -c 4 -i 3 host` | 4 pakiety, **odstęp 3 s** |
| **`traceroute`** | trasa; **`mtr`** — trasa + % strat + opóźnienia |
| `netstat -tulpn` / `ss` | połączenia, porty |
| `nslookup`, `dig`, `host` | DNS |
| `hostname` | nazwa hosta |
| **`nmap`** | **skanowanie sieci/portów** |
| **`iftop`** | monitoring połączeń/ruchu interfejsu |
| **`ntop`** | statystyka ruchu w czasie rzeczywistym |
| **Nagios** | monitoring sieci, urządzeń, serwerów |
| **`nmon`** | kompleksowy monitoring (CPU, sieć, FS…) |
| tcpdump, Wireshark | sniffery |

Wyjaśnienia poleceń:

- `ifconfig` — interface configuration, stare polecenie (pakiet net-tools). Teraz zastępuje je `ip` (pakiet iproute2), ale na egzaminie występują oba.
- `ip addr add ADRES/MASKA dev INTERFEJS` — dodaj adres. `/16` — to samo co maska 255.255.0.0. `dev` — device.
- `ip link set eth0 up` — „podnieś” interfejs. `ip link add link eth0 name eth0.10 type vlan id 10` czyta się tak: utwórz (add) nowy interfejs na bazie (link) `eth0` o nazwie `eth0.10`, typu VLAN, numer VLAN 10.
- `ip route add default via 10.0.0.10` — trasa domyślna (brama) przez 10.0.0.10. `route` bez parametrów — pokaż tablicę.
- `ping`: `-c` count (ile pakietów), `-i` interval (pauza w sekundach). Bez `-c` Linux pinguję w nieskończoność, do Ctrl+C.
- `traceroute` pokazuje każdy router po drodze. `mtr` — to samo, ale ciągle i z procentem strat.
- `netstat -tulpn`: `t` TCP, `u` UDP, `l` listening (porty nasłuchujące), `p` program (który program), `n` numeric (cyfry zamiast nazw). `ss` — nowoczesny zamiennik.
- `nslookup`, `dig`, `host` — zapytaj DNS: jaki IP ma nazwa.
- `nmap` — skaner: które hosty żyją, które porty otwarte. `iftop` — kto teraz pobiera przez interfejs. `ntop` — statystyka ruchu. `nmon` — wszystko naraz (CPU, dyski, sieć). Nagios — system monitorowania całej sieci. tcpdump i Wireshark łapią pakiety (sniffery).

Gdzie trzymana jest stała konfiguracja:

- Konfiguracja: **`/etc/network/interfaces`** (Debian/stare Ubuntu), `/etc/netplan/*.yaml` (Ubuntu 18+), `/etc/resolv.conf` (DNS), `/etc/hosts`, `/etc/hostname`.
- Przykład `/etc/network/interfaces`:
  ```
  auto eth0
  iface eth0 inet static
    address 10.0.0.100
    netmask 255.255.255.0
    gateway 10.0.0.10
  ```

Czytamy przykład: `auto eth0` — podnoś przy rozruchu; `inet static` — IPv4, adres nadany ręcznie (nie DHCP); dalej adres, maska, brama. `/etc/hosts` — „książka adresowa” nazw bez DNS, `/etc/hostname` — nazwa tego komputera.

#### Przykład krok po kroku: tymczasowo ustaw adres

Zadanie: nadać `eth1` adres 152.168.1.200 z maską 255.255.0.0 i bramą 152.168.0.1.

1. Maska 255.255.0.0 = /16.
2. Nadaj adres:

```
ip addr add 152.168.1.200/16 dev eth1
```

3. Podnieś interfejs: `ip link set eth1 up`.
4. Brama:

```
ip route add default via 152.168.0.1
```

5. Sprawdź: `ip addr`, `ping -c 4 152.168.0.1`.

Po restarcie wszystko zniknie. Na stałe — przez netplan albo `/etc/network/interfaces`.

#### Pułapki na egzaminie

- `ping -i 3` — to **odstęp 3 sekundy**, a nie „3 pakiety”. Liczba pakietów — `-c`.
- „Skanowanie portów” — `nmap`, a nie `netstat` (netstat pokazuje **swoje** porty).
- `mtr` = traceroute + straty. `iftop` — ruch interfejsu, a nie procesy.
- `/etc/resolv.conf` — serwery DNS, a nie adres IP interfejsu.

#### Sprawdź się

1. Co robi `ping -c 4 -i 3 host`?
2. Jak zobaczyć, jakie porty nasłuchuje ten komputer i jakie programy?
3. W jakim pliku Ubuntu 22.04 trzyma ustawienia sieci?

<details><summary>Odpowiedź</summary>

1. Wysyła 4 pakiety z odstępem 3 sekundy.
2. `netstat -tulpn` (albo `ss -tulpn`).
3. W `/etc/netplan/*.yaml`.

</details>

### Serwery

#### Prostymi słowami

Serwer to program-demon (jego nazwa często kończy się na `d`: daemon), który czeka na żądania klientów. Na egzaminie pytają: „który program daje tę usługę?”. Wygodnie pamiętać pary „usługa → program”.

#### Fakty i dlaczego tak

| Usługa | Program (demon) |
|---|---|
| WWW | **Apache** (`httpd`/`apache2`, `httpd.conf`, `Listen 8012` → `http://localhost:8012`), nginx |
| DNS | **BIND** (`named`) |
| DHCP | **`isc-dhcp-server`** (`sudo apt-get install isc-dhcp-server`, `dhcpd.conf`: `range 176.16.20.50 176.16.20.250;`) |
| Pliki/drukarki dla Windows | **Samba**: **`smbd`** (pliki, drukarki), `nmbd` (NetBIOS); `/etc/samba/smb.conf` |
| Drukowanie | CUPS |
| Bazy danych | MySQL (**`mysqld`**), MariaDB |
| FTP | vsftpd, ProFTPD |
| SSH | `sshd` (OpenSSH) |
| Zapora sieciowa | iptables, nftables, ufw |
| LDAP | OpenLDAP (atrybut `sn` = **nazwisko**) |

Wyjaśnienia:

- Apache: `Listen 8012` w konfiguracji znaczy „nasłuchuj portu 8012”. Dlatego otwierać trzeba z portem: `http://localhost:8012`. Bez numeru przeglądarka pójdzie na 80. Praktyka: [Apache](#/doc/linux-apache).
- BIND — najbardziej znany serwer DNS, jego demon nazywa się `named` (name daemon).
- DHCP: wiersz `range 176.16.20.50 176.16.20.250;` określa pulę — od jakiego do jakiego adresu rozdawać. Średnik na końcu obowiązkowy. Praktyka: [DHCP](#/doc/linux-dhcp).
- Samba pozwala Linuksowi być „folderem sieciowym” dla Windows. `smbd` — pliki i drukarki, `nmbd` — nazwy NetBIOS (widoczność w „Sieć”). Praktyka: [Samba](#/doc/linux-samba).
- `sshd` — zdalny terminal. Praktyka: [SSH](#/doc/linux-ssh).
- W LDAP atrybuty są krótkie: `cn` — common name, `sn` — surname, czyli nazwisko.

#### Przykład krok po kroku: strona na niestandardowym porcie

1. W konfiguracji Apache zmieniamy `Listen 80` na `Listen 8012`.
2. Restartujemy: `sudo systemctl restart apache2`.
3. W przeglądarce: `http://localhost:8012`.

#### Pułapki na egzaminie

- Demon Samby — `smbd`, a nie `sambad` i nie `nmbd` (ten jest dla NetBIOS).
- Serwer DNS — BIND, a nie `dnsd`. DHCP — `isc-dhcp-server`.
- `mysqld` — serwer bazy danych, `mysql` — klient.

#### Sprawdź się

1. Co oznacza atrybut `sn` w LDAP?
2. Który demon Samby odpowiada za foldery udostępnione?

<details><summary>Odpowiedź</summary>

1. Nazwisko.
2. `smbd`.

</details>

## Archiwa i kompresja

#### Prostymi słowami

Archiwizacja i kompresja to różne rzeczy. `tar` skleja wiele plików w jedną „walizkę” (archiwum), ale nie czyni jej mniejszą. Kompresja (gzip, bzip2, xz) „upycha” jeden plik. Dlatego plik `.tar.gz` to walizka, którą potem upchano.

#### Fakty i dlaczego tak

| Polecenie | Działanie |
|---|---|
| `tar -cvf arch.tar katalog` | utwórz archiwum (c — create, v — verbose, f — file) |
| **`tar -zcvf arch.tar.gz katalog`** | **skompresowane archiwum gzip** |
| `tar -jcvf arch.tar.bz2 …` / `-J` | bzip2 / xz |
| **`tar -xvf dane.tar`** (`tar -xf`) | **wypakuj** |
| **`tar -xvjf wazne_pliki.tar.bz2`** | wypakuj .tar.bz2 |
| `tar -tvf arch.tar` | lista zawartości |
| **`gzip`** / `gunzip`, `bzip2`, `xz`, `zip`/`unzip` | kompresja |

- **tar** — archiwizacja (bez kompresji), gzip — kompresja.

Litery `tar`, które trzeba rozpoznawać:

- Działanie (jedno z): `c` create — utwórz, `x` extract — wypakuj, `t` table — pokaż listę.
- `v` verbose — wypisuj nazwy plików na ekran.
- `f` file — dalej idzie nazwa archiwum. Dlatego `f` zwykle stoi jako ostatnia w grupie liter.
- Kompresja: `z` — gzip (`.gz`), `j` — bzip2 (`.bz2`), `J` — xz (`.xz`).

#### Przykład krok po kroku: zbuduj polecenie

Zadanie: rozpakować `wazne_pliki.tar.bz2`.

1. Rozpakować → `x`.
2. Widzieć, co się rozpakowuje → `v`.
3. Plik `.bz2` → bzip2 → `j`.
4. Wskazać plik → `f` i nazwa.
5. Wynik: `tar -xvjf wazne_pliki.tar.bz2`.

Kolejność `x`, `v`, `j` nie jest ważna, ważne, żeby od razu po `f` szła nazwa archiwum.

#### Pułapki na egzaminie

- `tar -cvf` **nie kompresuje**. Do „spakować i skompresować” potrzebne `z`/`j`/`J`.
- `c` i `x` są przeciwne: `c` — utwórz, `x` — wypakuj.
- `gzip` kompresuje jeden plik, katalogu w całości nie spakuje — do tego `tar`.

#### Sprawdź się

1. Jak utworzyć skompresowane gzip archiwum `kopia.tar.gz` z katalogu `dane`?
2. Jak zobaczyć zawartość `arch.tar` bez rozpakowywania?

<details><summary>Odpowiedź</summary>

1. `tar -zcvf kopia.tar.gz dane`.
2. `tar -tvf arch.tar` (t — lista).

</details>

## Dyski, montowanie, fstab

#### Prostymi słowami

Żeby korzystać z partycji dysku, trzeba ją „przypiąć” do jakiegoś katalogu drzewa — to montowanie. Katalog nazywa się punktem montowania. Jak włożyć pendrive'a do gniazdka-katalogu: po `mount` pliki pendrive'a widać wewnątrz tego katalogu. Żeby partycja podłączała się sama przy rozruchu, zapisuje się ją w `/etc/fstab`. Praktyka: [dyski](#/doc/linux-disk).

#### Fakty i dlaczego tak

| Polecenie | Działanie |
|---|---|
| **`fdisk /dev/sda`**, `parted`, `gparted` | **tablica partycji** |
| `mkfs.ext4 /dev/sdb1`, `mkswap`, `swapon` | formatowanie / swap |
| **`mount /dev/sda2 /mnt/flash`** | **podłącz partycję (dysk SATA sda) do katalogu** `/mnt/flash` |
| `mount -t cifs //srv/dane /mnt/dane` | zamontuj **zasób sieciowy** |
| `umount` | odmontuj |
| `lsblk`, `blkid` | urządzenia blokowe, UUID |
| **`fsck`** | **sprawdzenie/naprawa FS i uszkodzonych sektorów** (odpowiednik **chkdsk**), na odmontowanej partycji |
| **`dd if=/dev/sda of=obraz.img`** | **kopia bit po bicie, obraz nośnika** |
| **`hdparm -T /dev/sda`** (`-t`) | **test szybkości dysku** (pamięć podręczna / odczyt) |
| `smartctl -a /dev/sda` | S.M.A.R.T. |

Wyjaśnienia:

- `fdisk` — fixed disk: utwórz/usuń partycje. `gparted` — to samo z oknami.
- `mkfs` — make filesystem. `mkfs.ext4` — sformatuj w ext4. `mkswap` — zrób z partycji swap, `swapon` — włącz go.
- `mount URZĄDZENIE KATALOG` — dokładnie w tej kolejności: najpierw „co”, potem „gdzie”.
- `mount -t cifs`: `-t` type, typ systemu plików. CIFS — foldery sieciowe Windows/Samba.
- `umount` — pisze się bez litery „n” po u.
- `lsblk` — list block devices (drzewo dysków i partycji). `blkid` — pokazuje UUID partycji.
- `fsck` — file system check. Sprawdzać trzeba odmontowaną partycję, inaczej można zepsuć dane.
- `dd` kopiuje bajt po bajcie: `if` — input file (skąd), `of` — output file (dokąd). Powstaje dokładny obraz.
- `hdparm -T` — szybkość odczytu z pamięci podręcznej, `-t` — z samego dysku.
- `smartctl -a` — all: wszystkie dane S.M.A.R.T. (samodiagnostyka dysku).

**/etc/fstab** — 6 pól:

```
UUID=…  /home  ext4  defaults  0  2
```

Kolejność pól:

1. `<urządzenie>` — co montować (UUID lub `/dev/sdb1`).
2. `<punkt montowania>` — gdzie.
3. `<typ fs>` — typ systemu plików.
4. `<opcje>` — opcje (`defaults`).
5. `<dump>` — czy robić kopię zapasową programem dump (0 — nie).
6. `<kolejność fsck>` — kolejność sprawdzania przy rozruchu: 1 — katalog główny, 2 — pozostałe, 0 — nie sprawdzaj.

#### Przykład krok po kroku: podłącz pendrive'a

1. Znajdź partycję: `lsblk` → widzimy `sdb1`.
2. Utwórz katalog: `sudo mkdir -p /mnt/flash`.
3. Podłącz:

```
sudo mount /dev/sdb1 /mnt/flash
```

4. Pracuj na plikach w `/mnt/flash`.
5. Przed wyjęciem: `sudo umount /mnt/flash`.

#### Pułapki na egzaminie

- Odpowiednik Windows `chkdsk` — **`fsck`**, a nie `fdisk` (ten jest od partycji).
- „Obraz nośnika, kopia bit po bicie” — **`dd`**, a nie `cp`.
- W `mount /dev/sda2 /mnt/flash` `sda` to dysk SATA, a nie „USB”. Nazwa pendrive'a też może być `sdX`.
- Szóste pole fstab — kolejność sprawdzania fsck, a nie „numer partycji”.

#### Sprawdź się

1. Które polecenie testuje szybkość odczytu dysku?
2. Co znaczą `if` i `of` w `dd`?
3. Jaka wartość szóstego pola fstab dla katalogu głównego `/`?

<details><summary>Odpowiedź</summary>

1. `hdparm -t /dev/sda` (`-T` — z pamięci podręcznej).
2. Input file i output file: skąd i dokąd kopiować.
3. 1.

</details>

## Informacje o sprzęcie

#### Prostymi słowami

Żeby sprawdzić, co siedzi w środku komputera, bez otwierania obudowy, w Linuksie są polecenia z rodziny `ls*`: „list hardware”, „list cpu” itp. Czytają one dane jądra i BIOS.

#### Fakty i dlaczego tak

- **`lshw`** — szczegółowo o zainstalowanym sprzęcie; **`lscpu`** — procesor; `lspci`, `lsusb`; **`dmidecode`** — dane z **BIOS (DMI/SMBIOS)**; `cat /proc/cpuinfo`, `cat /proc/meminfo`.
- `ls` — to **nie** diagnostyka sprzętu.

Wyjaśnienie nazw:

- `lshw` — list hardware: cały sprzęt (lepiej uruchamiać przez `sudo`).
- `lscpu` — model procesora, rdzenie, wątki, architektura.
- `lspci` — urządzenia na magistrali PCI/PCIe (karta graficzna, karta sieciowa). `lsusb` — urządzenia USB.
- `dmidecode` — odczytuje tablicę DMI/SMBIOS, którą wypełnia BIOS/UEFI: producent płyty, numer seryjny, moduły RAM.
- `/proc/cpuinfo` i `/proc/meminfo` — „żywe” pliki jądra o procesorze i pamięci.

#### Przykład krok po kroku

Zadanie: sprawdzić, ile slotów RAM jest na płycie i jakie moduły są włożone.

1. Potrzebne dane BIOS → `dmidecode`.
2. Tylko pamięć: `sudo dmidecode -t memory` (`-t` type).
3. Czytamy bloki „Memory Device”: rozmiar, typ, szybkość.

#### Pułapki na egzaminie

- `ls` pokazuje pliki, a nie sprzęt. Nie myl z `lshw`.
- Dane **z BIOS** — `dmidecode`, a nie `lspci`.

#### Sprawdź się

1. Które polecenie pokaże model procesora?
2. Jak zobaczyć podłączone urządzenia USB?

<details><summary>Odpowiedź</summary>

1. `lscpu` (albo `cat /proc/cpuinfo`).
2. `lsusb`.

</details>

## Harmonogram cron

#### Prostymi słowami

cron to budzik dla poleceń. Zapisujesz „o takiej godzinie uruchom to”, a usługa cron sama wykonuje polecenie według harmonogramu, nawet jeśli nikt nie jest zalogowany.

#### Fakty i dlaczego tak

- **`cron`** — planowanie zadań; `crontab -e` (edytuj), `crontab -l` (lista), `/etc/crontab`.
- Format: `min godz dzień_mies miesiąc dzień_tyg polecenie`
  - `30 2 * * 1 /backup.sh` — co poniedziałek o 2:30.
  - `*/15 * * * * cmd` — co 15 min; `0 0 1 * *` — 1. dnia miesiąca o północy.
  - Dzień tygodnia: 0 (albo 7) = niedziela.
- `at 18:00` — jednorazowo.

Wyjaśnienia:

- `crontab` — cron table, tabela zadań. `-e` edit, `-l` list.
- `*` — „dowolna wartość”. `*/15` — „co piętnastą”.
- Pięć pól czasu idzie od drobnego do dużego: minuta, godzina, dzień miesiąca, miesiąc, a na końcu dzień tygodnia.
- `at` — jednorazowo, a cron — powtarza się.

#### Przykład krok po kroku: czytamy `30 2 * * 1 /backup.sh`

1. `30` — minuta 30.
2. `2` — godzina 2 (w nocy).
3. `*` — dowolny dzień miesiąca.
4. `*` — dowolny miesiąc.
5. `1` — dzień tygodnia 1 = poniedziałek.
6. Wynik: co poniedziałek o 2:30 uruchomić `/backup.sh`.

#### Pułapki na egzaminie

- Pierwsze pole — **minuty**, a nie godziny. `2 30 * * *` — to 30:02, takiego nie ma.
- 0 w dniu tygodnia — **niedziela**, a nie poniedziałek.
- `*/15` w pierwszym polu — co 15 minut, a nie „w 15. minucie każdej godziny” (to `15`).

#### Sprawdź się

1. Zapisz: codziennie o 23:45.
2. Co znaczy `0 0 1 * *`?

<details><summary>Odpowiedź</summary>

1. `45 23 * * * polecenie`.
2. 1. dnia każdego miesiąca o północy.

</details>

## GRUB i środowiska graficzne

#### Prostymi słowami

GRUB to program rozruchowy: pierwsze menu po BIOS/UEFI, w którym wybiera się, który system operacyjny uruchomić. Jego ustawienia leżą w `/etc/default/grub`, a „złożoną” konfigurację generuje polecenie `update-grub`. Środowisko graficzne to „pulpit” Linuksa; jest ich kilka, różnią się wyglądem i wymaganiami sprzętowymi.

#### Fakty i dlaczego tak

- Programy rozruchowe: **GRUB 2** (LILO — stary). Menu wyboru systemu ustawia się w GRUB.
- **`/etc/default/grub`**: **`GRUB_TIMEOUT`** — czas oczekiwania menu; **`GRUB_DEFAULT`** — system domyślny (np. Windows). Skrypty — **`/etc/grub.d/`** (kolejność pozycji). Po edycji — `update-grub`.
- Przeinstalowano Windows → **`grub-install /dev/sda`** + `update-grub`.
- Środowiska: GNOME (**GNOME Tweak Tool**), KDE Plasma, **XFCE (najmniejsze wymagania co do RAM)**, LXDE/LXQt. **Unity Tweak Tool / Narzędzia dostrajania** — **personalizacja** systemu.
- Multimedia: Banshee, Rhythmbox (muzyka), VLC.

Dlaczego tak:

- `GRUB_TIMEOUT=10` — menu wisi 10 sekund, potem ładuje się pozycja domyślna. `GRUB_DEFAULT=2` — domyślnie trzecia pozycja (liczenie od zera), albo można wpisać nazwę pozycji.
- Pliki w `/etc/grub.d/` z numerami na początku nazwy (`10_linux`, `30_os-prober`) — po numerach określa się kolejność pozycji menu.
- Edycja `/etc/default/grub` sama w sobie nic nie zmienia: `update-grub` przebudowuje `/boot/grub/grub.cfg`.
- Instalator Windows zapisuje na początku dysku swój program rozruchowy i „zamazuje” GRUB-a. Dlatego z Linuksa (albo Live USB) trzeba ponownie postawić GRUB na początku dysku: `grub-install /dev/sda`, a potem `update-grub`, żeby znowu znalazł Windows.
- XFCE i LXDE/LXQt — lekkie środowiska dla słabych komputerów. GNOME i KDE — cięższe. Tweak Tool — programy do dokładnego dostrajania wyglądu (personalizacji).

#### Przykład krok po kroku: Windows domyślny, menu 5 sekund

1. Otwórz: `sudo nano /etc/default/grub`.
2. Ustaw `GRUB_TIMEOUT=5`.
3. Ustaw `GRUB_DEFAULT=` numer lub nazwę pozycji Windows.
4. Zapisz i wykonaj: `sudo update-grub`.
5. Zrestartuj i sprawdź.

#### Pułapki na egzaminie

- `GRUB_TIMEOUT` — czas menu, a `GRUB_DEFAULT` — system domyślny. Nie odwrotnie.
- Plik — `/etc/default/grub`, a nie `/boot/grub/menu.lst` (to stary GRUB).
- „Najmniejsze wymagania” — XFCE (albo LXDE), a nie KDE.

#### Sprawdź się

1. Co zrobić, jeśli po przeinstalowaniu Windows zniknęło menu wyboru Linuksa?
2. Który parametr ustawia czas oczekiwania menu?

<details><summary>Odpowiedź</summary>

1. Uruchomić z Live USB i wykonać `grub-install /dev/sda` oraz `update-grub`.
2. `GRUB_TIMEOUT` w `/etc/default/grub`.

</details>

## Częste pułapki na egzaminie

#### Prostymi słowami

Tu zebrane są pytania, na których najczęściej się mylą. Każdy punkt krótko, z powodem. Jeśli któryś punkt jest niejasny — wróć do jego rozdziału wyżej.

#### Lista z wyjaśnieniami

- **chmod 541**: właściciel **r-x** (odczyt i wykonanie); **321**: -wx / -w- / --x. Licz po 4-2-1, a nie na oko.
- **`chmod -R a+w`** — dodaj zapis wszystkim, nie ruszając reszty; `chmod +x` — uruchamianie wszystkim. Forma symboliczna zmienia tylko wskazane.
- Skróty haseł — w **`/etc/shadow`**, ale jeśli w wariantach są tylko `users/groups/passwd/password` — wybieraj **passwd**; lista kont — `cat /etc/passwd`.
- **`usermod -L`** — blokada; **`usermod -s`** — powłoka; `useradd -D -b` — katalog bazowy dla nowych. L — Lock, s — shell, D — defaults, b — base.
- `>>` dopisuje, `>` nadpisuje; **tee** — na stdout **i** do pliku.
- **`apt-get dist-upgrade`** — z nowym jądrem/zależnościami; `upgrade` — zwykła aktualizacja.
- **fsck = chkdsk**; `dd` — obraz nośnika; **`df` — wolne miejsce**, **`du` — rozmiar katalogu**.
- **`uptime`** — czas, uptime, użytkownicy, load; **`tty`** — nazwa terminala; **`id`** — UID.
- Demon Samby — **smbd**; serwer DNS — **BIND**; DHCP — **isc-dhcp-server**; WWW — **Apache**.
- `GRUB_TIMEOUT` — czas menu, `GRUB_DEFAULT` — system domyślny; plik **`/etc/default/grub`**.

#### Sprawdź się

1. Polecenie, które pokaże i czas pracy systemu, i liczbę użytkowników?
2. Które polecenie jest odpowiednikiem `chkdsk`?
3. Jak wypisać wynik polecenia na ekran i jednocześnie do pliku?

<details><summary>Odpowiedź</summary>

1. `uptime`.
2. `fsck`.
3. Przez `tee`: `ls | tee lista.txt`.

</details>
