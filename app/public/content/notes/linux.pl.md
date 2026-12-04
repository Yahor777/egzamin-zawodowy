# Linux: administrowanie (System Linux)

Praktyczne instrukcje „jak zrobić w symulatorze”:
[pliki i katalogi](#/doc/linux-files), [uprawnienia](#/doc/linux-perms), [użytkownicy](#/doc/linux-users), [usługi](#/doc/linux-services), [dyski](#/doc/linux-disk), [netplan](#/doc/linux-netplan), [nmcli](#/doc/linux-nmcli), [trasy](#/doc/linux-routes), [DHCP](#/doc/linux-dhcp), [Apache](#/doc/linux-apache), [Samba](#/doc/linux-samba), [SSH](#/doc/linux-ssh), [skrypty](#/doc/linux-script).

## Struktura katalogów (FHS)

#### Prostymi słowami

Jedno drzewo od katalogu głównego `/`: wszystko — dyski, pendrive'y, urządzenia — widać jako pliki. Porządek katalogów opisuje standard FHS.

#### Fakty i dlaczego tak

| Katalog | Zawartość |
|---|---|
| `/` | katalog główny |
| `/bin`, `/sbin` | podstawowe polecenia / polecenia administratora |
| `/boot` | jądro, initrd, GRUB |
| **`/dev`** | **pliki specjalne urządzeń** (`/dev/sda`, `/dev/sda2`, `/dev/nvme0n1p1`) |
| **`/etc`** | **konfiguracja** (passwd, fstab, network/interfaces, default/grub) |
| **`/home`** | **katalogi domowe użytkowników** (`/home/jan`, `/home/anna`) |
| `/root` | katalog domowy roota |
| `/lib` | biblioteki, moduły jądra |
| `/media`, `/mnt` | punkty montowania (wymienne / tymczasowe) |
| `/opt` | dodatkowe oprogramowanie |
| **`/proc`** | wirtualny system plików jądra: `/proc/meminfo` (RAM), `/proc/cpuinfo`, **`/proc/vmstat` (pamięć wirtualna)** |
| `/sys` | urządzenia (sysfs) |
| `/tmp` | pliki tymczasowe |
| `/usr` | programy i dane (`/usr/share`) |
| **`/var`** | zmieniające się pliki: logi `/var/log` (**`messages`**, `syslog`, `auth.log`), kolejki, pamięć podręczna |

- `etc` — „plik konfiguracyjny” prawie zawsze leży w `/etc`. `home` — domy użytkowników; dom roota osobno w `/root`, żeby był dostępny, gdy `/home` leży na innym dysku.
- `/proc` — tych plików nie ma na dysku, jądro generuje je w locie. Logi: `messages` (Fedora/stare), `syslog` (Ubuntu), `auth.log` (logowania i `sudo`).
- `media` — automontowanie pendrive'ów, `mnt` — ręczne, tymczasowe. `sbin` — system binaries (`fdisk`, `mkfs`).
- **swap** — partycja wymiany przy braku RAM. Urządzeniami dynamicznie zajmuje się **udev** (tworzy plik w `/dev` przy podłączeniu).
- Dyski: `sda` — 1. dysk SATA/SCSI, `sda2` — 2. partycja.

#### Przykład krok po kroku: czytamy nazwę urządzenia

`/dev/sdb3`:

1. `/dev` — plik urządzenia.
2. `sd` — dysk SATA/SCSI/USB („SCSI disk”).
3. `b` — **drugi** dysk (`a` — pierwszy).
4. `3` — **trzecia partycja**.

Wynik: trzecia partycja drugiego dysku. `/dev/nvme0n1p1` — NVMe: kontroler 0, namespace 1, partition 1.

#### Pułapki na egzaminie

- „Gdzie pliki urządzeń?” — `/dev`, a nie `/sys` (tam informacje służbowe jądra) i nie `/proc`.
- „Gdzie logi?” — `/var/log`, nie `/etc/log` (`/etc` — tylko ustawienia).
- „Katalog domowy” — `/home`, nie `/usr`.
- `sda2` — **druga partycja pierwszego** dysku, nie „drugi dysk”.

#### Sprawdź się

1. W którym katalogu szukać pliku z ustawieniami GRUB `default/grub`?
2. Co oznacza `/dev/sdc1`?
3. Skąd wziąć informacje o pamięci wirtualnej bez instalowania programów?

<details><summary>Odpowiedź</summary>

1. W `/etc` — pełna ścieżka `/etc/default/grub`.
2. Pierwsza partycja trzeciego dysku SATA/SCSI.
3. Przeczytać `/proc/vmstat` (`cat /proc/vmstat`).

</details>

## Podstawowe polecenia

#### Prostymi słowami

Każde polecenie to czasownik, opcje po minusie doprecyzowują jak: `-r` recursive, `-h` human (KB/MB/GB), `-a` all (łącznie z ukrytymi). Praktyka: [pliki i katalogi](#/doc/linux-files).

#### Fakty i dlaczego tak

| Polecenie | Działanie |
|---|---|
| `pwd` | **bieżący katalog** |
| `cd ~` / `cd ..` / `cd -` | **do domu** / w górę / poprzedni katalog |
| `ls -l -a -h -R` | lista (szczegółowo, z ukrytymi); odpowiedniki: **`dir`, `tree`** |
| `ls /home/user/*abc*.txt` | pliki .txt z „abc” w nazwie |
| `ls /home/user/[a-c]*.txt` | .txt na a, b lub c |
| `cp -r src dst` | kopiuj (rekurencyjnie) |
| `mv` | przenieś / zmień nazwę |
| `rm -r -f`, `rmdir`, `mkdir -p` | usuwanie, katalogi |
| **`touch plik`** | **utwórz pusty plik** lub zaktualizuj datę |
| `cat`, `less`, `head -n`, `tail -n -f` | podgląd |
| **`grep -i -r -n -v`** | **wiersze z zadanym ciągiem** |
| **`find / -name "*.conf"`** | **wyszukiwanie plików po nazwie** |
| `locate`, `which`, `whereis` | szukanie po bazie / ścieżka do programu |
| `wc`, `sort`, `uniq`, `cut` | obróbka tekstu |
| **`tee`** | na stdout **i do plików** |
| `df -h` | **wolne miejsce** na systemach plików |
| **`du -sh katalog`** | **rozmiar katalogu** |
| `free -h` | RAM i swap |
| **`uptime`** | **godzina, czas pracy, liczba użytkowników, load average** |
| `uname -a / -r / -s` | wszystko / wersja jądra / **nazwa jądra** |
| `tty` | **nazwa terminala** |
| `cal`, `date` | kalendarz / data |
| `who`, `w`, `whoami`, **`id`** (UID, GID, grupy) | użytkownicy |
| `man`, `--help`, `history`, `alias` | pomoc, historia |
| `vi` / `vim` / `nano` | **edycja konfiguracji** |

- `cp -r` — bez `-r` katalog się nie skopiuje. `rmdir` usuwa tylko **pusty** katalog. `mkdir -p` — cały łańcuch `a/b/c`.
- `head -n 5` — pierwsze 5 wierszy, `tail -n 5` — ostatnie 5. `tail -f` — śledź plik (nowe wiersze od razu). `grep`: `-i` bez wielkości liter, `-r` rekurencyjnie, `-n` numer wiersza, `-v` wiersze **bez** tekstu.
- `find / -name "*.conf"` — cudzysłowy potrzebne, żeby `*` nie rozwinął shell. `locate` — po gotowej bazie (szybko, ale może być stara).
- `du`: `-s` — jedna wierszowa suma. `uname -s` → `Linux`. `tty` → `/dev/pts/0`. `id` — UID, GID i grupy.
- `alias ll='ls -l'` — własne skróty. `nano` — zapis Ctrl+O i Enter (potwierdzenie nazwy pliku), wyjście Ctrl+X.

#### Przykład krok po kroku: czytamy wynik `ls -l`

```
$ ls -l
-rwxr-xr-- 1 jan kadry 512 skrypt.sh
drwxr-xr-x 2 jan kadry 4096 dane
```

1. Pierwszy znak — typ: `-` plik, `d` katalog, `l` dowiązanie.
2. Następne 9 znaków — uprawnienia (rozdział „Uprawnienia dostępu”).
3. `1`/`2` — liczba dowiązań twardych.
4. `jan` — właściciel, `kadry` — grupa.
5. `512` — rozmiar w bajtach (z `-h` byłoby `4,0K` u katalogu).
6. Nazwa; przed nią w prawdziwym wyniku jeszcze data modyfikacji.

#### Pułapki na egzaminie

- „Wyszukać pliki” — `find`; „wyszukać linie z tekstem” — `grep`.
- `df` — **wolne miejsce**, `du` — **rozmiar katalogu** (**f**ree / **u**sage).
- `uname -s` — **nazwa jądra**, wersję — `uname -r`.
- `tty` — nazwa terminala; czas pracy — `uptime`.
- `touch` tworzy **pusty plik**, katalog — `mkdir`.
- `id` pokazuje UID; `whoami` — tylko nazwę.

#### Sprawdź się

1. Jakim poleceniem sprawdzić, ile miejsca zajmuje `/var/log`?
2. Znaleźć w `/etc` wszystkie wiersze ze słowem `Listen` bez uwzględniania wielkości liter i z numerami wierszy.
3. Co wypisze `uptime`?

<details><summary>Odpowiedź</summary>

1. `du -sh /var/log` (s — suma, h — KB/MB/GB).
2. `grep -rin listen /etc`.
3. Aktualną godzinę, czas pracy, liczbę użytkowników i load average.

</details>

## Przekierowania i wzorce

#### Prostymi słowami

Przekierowanie zmienia, dokąd leje się wyjście: do pliku albo do innego polecenia. Wzorce (`*`, `?`) to maski nazw plików, które rozwija shell.

#### Fakty i dlaczego tak

- `>` — nadpisz plik, **`>>` — dopisz** (`dir /etc >> test.txt`), `2>` — błędy, `|` — potok, `<` — wejście z pliku.
- `*` — dowolne znaki, `?` — jeden znak, `[a-c]` — zakres, `~` — katalog domowy.
- Skrypt: `#!/bin/bash`, `chmod +x skrypt.sh`, `./skrypt.sh`; `$1` — 1. argument, `$#` — liczba argumentów, `$?` — kod zwrotny (0 = sukces).
- `2>` — błędy mają kanał 2 (stderr), wyjście — 1 (stdout); `2> bledy.txt` zbiera tylko błędy. `|` przekazuje wyjście na wejście następnego polecenia: `ps aux | grep apache`. `<`: `sort < lista.txt`.

Więcej: [skrypty bash](#/doc/linux-script).

#### Przykład krok po kroku

Dopisać listę plików `/etc` na koniec `test.txt`, nie nadpisując:

1. Listę daje `ls /etc` (na egzaminie — `dir /etc`).
2. **Dopisać** → `>>`.

```
dir /etc >> test.txt
```

Maski: `*abc*.txt` — „cokolwiek przed i po abc”; `[a-c]*.txt` — pierwsza litera a, b albo c.

#### Pułapki na egzaminie

- `>` zamiast `>>` — plik zostanie nadpisany, a pytanie o „dopisać”.
- `?` — dokładnie **jeden** znak: `plik?.txt` znajdzie `plik1.txt`, ale nie `plik.txt`.
- `|` nie pisze do pliku, tylko przekazuje poleceniu; „na ekran i do pliku” — `tee`.

#### Sprawdź się

1. Czym różni się `ls > a.txt` od `ls >> a.txt`?
2. Jak zapisać tylko błędy polecenia do `err.txt`?
3. Co przechowuje `$?`?

<details><summary>Odpowiedź</summary>

1. `>` nadpisuje, `>>` dopisuje.
2. `polecenie 2> err.txt`.
3. Kod zwrotny ostatniego polecenia: 0 — sukces, inna liczba — błąd.

</details>

## Uprawnienia dostępu

#### Prostymi słowami

Trzy listy — właściciel, grupa i pozostali; każdej trzy prawa: odczyt r=4, zapis w=2, wykonanie x=1. Praktyka: [uprawnienia](#/doc/linux-perms).

#### Fakty i dlaczego tak

`-rwxr-xr--` → typ, **u** rwx, **g** r-x, **o** r--. r=**4**, w=**2**, x=**1** (cyfry binarne: 7=4+2+1, 6=4+2, 5=4+1, 3=2+1). Litery: **u** — user, **g** — group, **o** — others, **a** — all.

| Przykład | Obliczenie | Uprawnienia |
|---|---|---|
| 755 | 7=4+2+1, 5, 5 | rwxr-xr-x |
| 644 | 6=4+2, 4, 4 | rw-r--r-- |
| **541** | 5=4+1, 4, 1 | r-x r-- --x — **właściciel: odczyt i wykonanie** |
| **321** | 3=2+1, 2, 1 | -wx -w- --x — **właściciel: zapis+wykonanie, grupa: zapis, pozostali: wykonanie** |
| 664 | 6, 6, 4 | rw-rw-r-- |

- `chmod 754 plik`, `chmod u+x,g-w plik`, **`chmod +x test`** (= a+x, **uruchamianie dla wszystkich**), **`chmod -R a+w /usr/share`** — zapis wszystkim rekurencyjnie, pozostałe uprawnienia bez zmian.
- `chown user:grupa plik`, `chgrp`. `umask 022` → nowe pliki 644, katalogi 755.
- Bity specjalne (4. cyfra): SUID 4 (uruchamianie z prawami właściciela, jak `passwd`), SGID 2 (prawa grupy; w katalogu — grupa katalogu dla nowych plików), sticky 1 (`/tmp`: pisać wszyscy, usuwać tylko swoje) → `chmod 1777`.
- ACL — uprawnienia ponad u/g/o: `getfacl` / `setfacl` (getfacl to **nie** narzędzie sieciowe).
- Cyfry `754` **zastępują** wszystkie uprawnienia; symbole `+`/`-`/`=` **zmieniają** tylko wskazane. `umask` **odejmuje** uprawnienia: pliki 666−022=644, katalogi 777−022=755.

#### Przykład krok po kroku: cyfry → litery

`chmod 541 plik` — co może właściciel?

1. 5 | 4 | 1.
2. 5 = 4+1 → `r-x`.
3. 4 → `r--`.
4. 1 → `--x`.
5. Wynik `r-xr----x`: właściciel — odczyt i wykonanie, grupa — odczyt, pozostali — wykonanie.

Odwrotnie: `rw-rw-r--` → 4+2, 4+2, 4 → `664`.

#### Pułapki na egzaminie

- **541**: właściciel `r-x`, nie `rwx`. **321**: `-wx`/`-w-`/`--x` — zapis bez odczytu jest możliwy.
- `chmod -R a+w` nie kasuje innych uprawnień (cyfrowa `chmod -R 222` — skasowałaby).
- `getfacl` na liście „narzędzi sieciowych” — zbędna odpowiedź.
- `umask 022` — wartość, która jest **odejmowana**, nie „uprawnienia 022”.

#### Sprawdź się

1. Zapisz cyframi `rwxr-x---`.
2. Dać uruchamianie tylko właścicielowi, nie ruszając reszty?
3. Uprawnienia nowych plików przy `umask 027`?

<details><summary>Odpowiedź</summary>

1. `750`.
2. `chmod u+x plik`.
3. 666−027 → `640` (`rw-r-----`); katalogi → `750`.

</details>

## Użytkownicy i grupy

#### Prostymi słowami

Konto ma numer UID; grupy nadają uprawnienia wielu osobom naraz. Polecenia: `useradd`/`usermod`/`userdel`. Praktyka: [użytkownicy](#/doc/linux-users).

#### Fakty i dlaczego tak

| Polecenie | Działanie |
|---|---|
| `useradd -m -d /home/jan -s /bin/bash -g grupa -G sudo jan` | utwórz (-m katalog domowy) |
| **`useradd -D -b /users/home/new`** | **domyślny katalog bazowy domów** dla nowych |
| **`usermod -s /bin/sh egzamin`** | **zmień powłokę** |
| **`usermod -L egzamin`** / `-U` | **zablokuj** / odblokuj hasło |
| `usermod -aG grupa jan` | dodaj do dodatkowej grupy |
| **`userdel student`** (`-r` — z katalogiem domowym) | usuń |
| **`passwd egzamin`** | **ustaw hasło** (root — każdemu); `passwd -l` — blokada |
| `groupadd`, `groupdel`, `gpasswd -a jan grupa` | grupy (add — dodaj do grupy) |
| **`groups egzamin`** | grupy użytkownika |
| `su -`, **`sudo`** | zmień użytkownika / **jednorazowe podniesienie uprawnień** |
| `chage -l jan` | termin ważności hasła |

- `useradd`: `-m` katalog domowy, `-d` jego ścieżka, `-s` powłoka, `-g` grupa podstawowa, `-G` dodatkowe. `-D` — defaults, `-b` — katalog bazowy dla nowych.
- `usermod -aG` — append+Groups: **bez `-a` użytkownik wypadnie z innych dodatkowych grup**.
- `su -` — stań się innym (minus — z jego otoczeniem); `sudo` — jedno polecenie z prawami roota.

```
useradd -m -d /home/jan \
  -s /bin/bash \
  -g grupa -G sudo jan
```

#### Przykład krok po kroku

Utworzyć `anna` z domem, bashem, grupą `kadry` i hasłem:

```
sudo useradd -m -s /bin/bash anna
sudo usermod -aG kadry anna
sudo passwd anna
```

Sprawdzenie: `groups anna`, `id anna`.

#### Pułapki na egzaminie

- „Zablokować konto” — `usermod -L` (albo `passwd -l`), nie `userdel`.
- „Zmienić powłokę” — `usermod -s`, nie `chsh -L`.
- `useradd -D -b` działa tylko na **przyszłych** użytkowników.
- `sudo` — jednorazowo, `su` — na stałe (do `exit`).

#### Sprawdź się

1. Czym `-g` różni się od `-G` w `useradd`?
2. Jak usunąć `student` razem z domem?
3. Co zrobi `usermod -G web jan` bez `-a`?

<details><summary>Odpowiedź</summary>

1. `-g` — grupa podstawowa, `-G` — dodatkowe.
2. `userdel -r student`.
3. Zostawi `jan` tylko w `web`, usuwając z pozostałych dodatkowych grup.

</details>

### Pliki kont użytkowników

#### Prostymi słowami

Konta to wiersze w plikach tekstowych `/etc`, pola po dwukropku. Skróty haseł przeniesiono z czytelnego dla wszystkich `passwd` do zamkniętego `shadow`.

#### Fakty i dlaczego tak

| Plik | Zawartość |
|---|---|
| **`/etc/passwd`** | `login:x:UID:GID:opis:katalog_domowy:powłoka` — **lista wszystkich kont** (`cat /etc/passwd`); historycznie trzymał hasła |
| **`/etc/shadow`** | **skróty haseł**, terminy (tylko root) |
| `/etc/group` | `grupa:x:GID:członkowie` |
| `/etc/gshadow` | hasła grup |
| `/etc/sudoers` | uprawnienia sudo (edytować `visudo` — sprawdza składnię) |
| `/etc/skel` | szablon katalogu domowego — kopiowany każdemu nowemu (ten sam `.bashrc` u wszystkich) |

- `x` w drugim polu — „hasło w shadow”. UID 0 = root; zwykli od 1000 (Ubuntu). Rozróżnia po UID, nie po nazwie.

#### Przykład krok po kroku: czytamy wiersz passwd

`jan:x:1001:1001:Jan:/home/jan:/bin/bash` — login, hasło w shadow, UID, GID, opis, dom, powłoka.

#### Pułapki na egzaminie

- Skróty haseł — w **`/etc/shadow`**; jeśli w wariantach tylko `users/groups/passwd/password` — wybieraj **passwd** (historycznie).
- „Lista kont” — `cat /etc/passwd` (`/etc/users` nie istnieje).
- Grupy — `/etc/group`, nie `/etc/groups`.

#### Sprawdź się

1. W którym polu `passwd` powłoka?
2. Jaki UID ma root?

<details><summary>Odpowiedź</summary>

1. W ostatnim, siódmym.
2. 0.

</details>

## Menedżery pakietów

#### Prostymi słowami

Programy instaluje się z repozytorium; menedżer sam pobiera zależności. Niski poziom instaluje jeden plik pakietu, wysoki — szuka w repozytorium.

#### Fakty i dlaczego tak

| Dystrybucja | Niski | Wysoki | GUI |
|---|---|---|---|
| Debian / **Ubuntu** | `dpkg -i pakiet.deb` | **`apt`/`apt-get`** | **Synaptic**, Ubuntu Software |
| Fedora / RHEL / CentOS | `rpm -ivh` | `dnf` / `yum` | |
| **openSUSE** | `rpm` | **`zypper`** | **YaST** (zarządzanie całym systemem) |
| Arch | | `pacman` | |

- `apt-get update` — odśwież **listy** pakietów; **`apt-get upgrade`** — zaktualizuj pakiety; **`apt-get dist-upgrade`** — **ze zmianą zależności/nowym jądrem, przejście na nową wersję**; `do-release-upgrade` — nowa wersja Ubuntu.
- `apt-get install python3`, `apt-get remove` (program) / `purge` (+ konfiguracje), `apt-cache search`.
- Repozytoria: **`add-apt-repository`** (Ubuntu), **`zypper ar`** (openSUSE); `/etc/apt/sources.list`.
- Aktualizacje systemu: **apt-get i zypper**; w GUI — **Synaptic lub YaST**. `rpm -ivh`: i — install, v — verbose, h — postęp `#`. `dpkg -i` nie pobiera zależności.

#### Przykład krok po kroku: instalacja serwera DHCP w Ubuntu

1. `sudo apt-get update` — lista pakietów (bez niej apt może nie znaleźć pakietu).
2. `sudo apt-get install isc-dhcp-server`.
3. `systemctl status isc-dhcp-server`.

#### Pułapki na egzaminie

- `apt-get update` niczego nie instaluje — tylko odświeża listy.
- „Z nowym jądrem / zmiana zależności” → `dist-upgrade`, nie `upgrade`.
- `zypper`/YaST — openSUSE; `yum`/`dnf` — Fedora/RHEL. Synaptic — GUI dla apt.

#### Sprawdź się

1. Jak zainstalować plik `prog.deb`?
2. Czym `remove` różni się od `purge`?
3. Jak dodać repozytorium w openSUSE?

<details><summary>Odpowiedź</summary>

1. `sudo dpkg -i prog.deb`.
2. `purge` usuwa też pliki ustawień.
3. `zypper ar` (add repository) albo YaST.

</details>

## Procesy i usługi

#### Prostymi słowami

Proces to uruchomiony program z numerem PID; usługa (daemon) działa w tle. W Ubuntu usługami zarządza systemd przez `systemctl`. Praktyka: [usługi](#/doc/linux-services).

#### Fakty i dlaczego tak

| Polecenie | Działanie |
|---|---|
| **`ps aux`** / `ps -ef` | **wszystkie procesy** — migawka |
| **`top`** / htop | **monitoring w czasie rzeczywistym**: CPU, RAM, load |
| **`kill PID`**, `kill -9 PID` | **zakończ proces** (domyślnie SIGTERM, -9 SIGKILL) |
| `killall nazwa`, `pkill` | po nazwie |
| `nice -n 10 cmd`, `renice` | priorytet (im większy, do 19, tym niższy) |
| `cmd &`, `jobs`, `bg`, `fg`, `nohup` | zadania w tle |
| `systemctl start/stop/restart/status nazwa` | usługa (systemd) |
| `systemctl enable/disable nazwa` | autostart przy rozruchu |
| `service apache2 restart` | stary styl (SysV) |
| `journalctl -u nazwa`, `dmesg` | dziennik usługi, komunikaty jądra |

- `ps aux`: a — wszystkich użytkowników, u — z nazwą, x — bez terminala. `kill` domyślnie sygnał 15 (grzecznie), `-9` — zabij zawieszony.
- `&` — uruchom w tle; `fg` — na pierwszy plan, `bg` — kontynuuj w tle, `nohup` — przetrwaj wyjście z terminala.
- `start` — teraz, `enable` — przy rozruchu: **to różne rzeczy**.

#### Przykład krok po kroku: zawieszony proces

1. `ps aux | grep firefox` → PID, np. 2345.
2. `kill 2345`.
3. Nie pomogło → `kill -9 2345`. Albo po nazwie: `killall firefox`.

#### Pułapki na egzaminie

- „W czasie rzeczywistym” — `top`, nie `ps`.
- `systemctl enable` **nie uruchamia** usługi teraz (potrzebny `start` albo `enable --now`).
- `kill` przyjmuje PID, po nazwie — `killall`.

#### Sprawdź się

1. Procesy wszystkich użytkowników?
2. `apache2` przy rozruchu?
3. Co oznacza sygnał `-9`?

<details><summary>Odpowiedź</summary>

1. `ps aux` (albo `ps -ef`).
2. `sudo systemctl enable apache2`.
3. SIGKILL — natychmiastowe zakończenie.

</details>

## Sieć

#### Prostymi słowami

Interfejsowi (`eth0`, `enp0s3`) trzeba nadać IP, maskę, bramę, DNS — tymczasowo poleceniem albo na stałe w konfiguracji. Praktyka: [netplan](#/doc/linux-netplan), [nmcli](#/doc/linux-nmcli), [trasy](#/doc/linux-routes).

#### Fakty i dlaczego tak

| Polecenie | Działanie |
|---|---|
| **`ifconfig`** | pokaż/skonfiguruj interfejsy; `ifconfig eth0 172.16.31.1 netmask 255.255.0.0` |
| **`ip addr add 152.168.1.200/16 dev eth1`** | nadaj IP (iproute2) |
| `ip link set eth0 up` | włącz; **`ip link add link eth0 name eth0.10 type vlan id 10`** — VLAN |
| `ip route add default via 10.0.0.10` | brama; `route` — tablica tras |
| **`ifup eth0`** / `ifdown` | **włącz** / wyłącz interfejs |
| `ping -c 4 -i 3 host` | 4 pakiety, **odstęp 3 s** (bez `-c` — w nieskończoność) |
| **`traceroute`** | trasa; **`mtr`** — trasa + % strat + opóźnienia |
| `netstat -tulpn` / `ss` | połączenia, porty nasłuchujące, programy |
| `nslookup`, `dig`, `host` | DNS |
| `hostname` | nazwa hosta |
| **`nmap`** | **skanowanie sieci/portów** |
| **`iftop`** | ruch interfejsu teraz |
| **`ntop`** | statystyka ruchu w czasie rzeczywistym |
| **Nagios** | monitoring sieci, urządzeń, serwerów |
| **`nmon`** | kompleksowy monitoring (CPU, sieć, FS…) |
| tcpdump, Wireshark | sniffery |

- `ifconfig` — stare (net-tools), `ip` — nowoczesne (iproute2); `/16` = 255.255.0.0. `netstat -tulpn`: TCP, UDP, listening, program, numeric.
- `ip link add link eth0 name eth0.10 type vlan id 10` — interfejs na bazie `eth0`, VLAN id 10.

Stała konfiguracja: **`/etc/network/interfaces`** (Debian/stare Ubuntu), `/etc/netplan/*.yaml` (Ubuntu 18+), `/etc/resolv.conf` (DNS), `/etc/hosts`, `/etc/hostname`.

```
auto eth0
iface eth0 inet static
  address 10.0.0.100
  netmask 255.255.255.0
  gateway 10.0.0.10
```

`auto` — podnoś przy rozruchu; `inet static` — IPv4 ręcznie. `/etc/hosts` — nazwy bez DNS.

#### Przykład krok po kroku: tymczasowo ustaw adres

`eth1`: 152.168.1.200/16, brama 152.168.0.1 (maska 255.255.0.0 = /16):

```
ip addr add 152.168.1.200/16 dev eth1
ip link set eth1 up
ip route add default via 152.168.0.1
```

Sprawdzenie: `ip addr`, `ping -c 4 152.168.0.1`. Do restartu; na stałe — netplan albo `/etc/network/interfaces`.

#### Pułapki na egzaminie

- `ping -i 3` — **odstęp 3 s**, nie „3 pakiety” (liczba — `-c`).
- „Skanowanie portów” — `nmap`; `netstat` pokazuje **swoje** porty.
- `mtr` = traceroute + straty; `iftop` — ruch, nie procesy.
- `/etc/resolv.conf` — serwery DNS, nie adres IP interfejsu.

#### Sprawdź się

1. Co robi `ping -c 4 -i 3 host`?
2. Jakie porty nasłuchuje ten komputer i jakie programy?
3. Gdzie Ubuntu 22.04 trzyma ustawienia sieci?

<details><summary>Odpowiedź</summary>

1. 4 pakiety z odstępem 3 s.
2. `netstat -tulpn` (albo `ss -tulpn`).
3. W `/etc/netplan/*.yaml`.

</details>

### Serwery

#### Prostymi słowami

Serwer to program-demon (nazwa często na `d`), czekający na żądania klientów. Egzamin pyta „usługa → program”.

#### Fakty i dlaczego tak

| Usługa | Program (demon) |
|---|---|
| WWW | **Apache** (`httpd`/`apache2`, `httpd.conf`, `Listen 8012` → `http://localhost:8012`), nginx |
| DNS | **BIND** (`named`) |
| DHCP | **`isc-dhcp-server`** (`sudo apt-get install isc-dhcp-server`, `dhcpd.conf`: `range 176.16.20.50 176.16.20.250;`) |
| Pliki/drukarki dla Windows | **Samba**: **`smbd`** (pliki, drukarki), `nmbd` (NetBIOS); `/etc/samba/smb.conf` |
| Drukowanie | CUPS |
| Baza danych | MySQL (**`mysqld`** — serwer; `mysql` — klient), MariaDB |
| FTP | vsftpd, ProFTPD |
| SSH | `sshd` (OpenSSH) |
| Firewall | iptables, nftables, ufw |
| LDAP | OpenLDAP (`sn` = **nazwisko**, `cn` = common name) |

- `Listen 8012` → otwieraj `http://localhost:8012`; bez portu przeglądarka idzie na 80. Praktyka: [Apache](#/doc/linux-apache), [DHCP](#/doc/linux-dhcp), [Samba](#/doc/linux-samba), [SSH](#/doc/linux-ssh).
- `range 176.16.20.50 176.16.20.250;` — pula adresów DHCP, `;` obowiązkowy.

#### Przykład krok po kroku: strona na niestandardowym porcie

1. W konfiguracji Apache `Listen 80` → `Listen 8012`.
2. `sudo systemctl restart apache2`.
3. `http://localhost:8012`.

#### Pułapki na egzaminie

- Demon Samba — `smbd`, nie `sambad` i nie `nmbd` (NetBIOS).
- DNS — BIND, nie `dnsd`; DHCP — `isc-dhcp-server`.
- `mysqld` — serwer bazy, `mysql` — klient.

#### Sprawdź się

1. Co oznacza `sn` w LDAP?
2. Który demon Samba za współdzielone katalogi?

<details><summary>Odpowiedź</summary>

1. Nazwisko.
2. `smbd`.

</details>

## Archiwa i kompresja

#### Prostymi słowami

`tar` skleja pliki w jedno archiwum (nie zmniejsza); kompresja (gzip/bzip2/xz) upycha jeden plik. `.tar.gz` = archiwum + kompresja.

#### Fakty i dlaczego tak

| Polecenie | Działanie |
|---|---|
| `tar -cvf arch.tar katalog` | utwórz archiwum (c — create, v — verbose, f — file) |
| **`tar -zcvf arch.tar.gz katalog`** | **skompresowane gzip** |
| `tar -jcvf arch.tar.bz2 …` / `-J` | bzip2 (`.bz2`) / xz (`.xz`) |
| **`tar -xvf dane.tar`** (`tar -xf`) | **wypakuj** |
| **`tar -xvjf wazne_pliki.tar.bz2`** | wypakuj .tar.bz2 |
| `tar -tvf arch.tar` | lista zawartości |
| **`gzip`**/`gunzip`, `bzip2`, `xz`, `zip`/`unzip` | kompresja |

- Akcja: `c` utwórz, `x` wypakuj, `t` lista. `f` — nazwa archiwum, więc stoi na końcu. Kompresja: `z`=gzip, `j`=bzip2, `J`=xz.

#### Przykład krok po kroku: zbuduj polecenie

Wypakować `wazne_pliki.tar.bz2`: `x` (extract) + `v` + `j` (bz2) + `f` nazwa → `tar -xvjf wazne_pliki.tar.bz2`. Kolejność x/v/j nieważna, po `f` — nazwa.

#### Pułapki na egzaminie

- `tar -cvf` **nie kompresuje**; dla „spakować i skompresować” potrzebny `z`/`j`/`J`.
- `c` i `x` to przeciwieństwa.
- `gzip` kompresuje jeden plik; katalog — przez `tar`.

#### Sprawdź się

1. Utworzyć `kopia.tar.gz` z katalogu `dane`?
2. Zawartość `arch.tar` bez wypakowania?

<details><summary>Odpowiedź</summary>

1. `tar -zcvf kopia.tar.gz dane`.
2. `tar -tvf arch.tar`.

</details>

## Dyski, montowanie, fstab

#### Prostymi słowami

Partycję „przypina się” do katalogu — montowanie; automontowanie przy rozruchu — w `/etc/fstab`. Praktyka: [dyski](#/doc/linux-disk).

#### Fakty i dlaczego tak

| Polecenie | Działanie |
|---|---|
| **`fdisk /dev/sda`**, `parted`, `gparted` | **tablica partycji** |
| `mkfs.ext4 /dev/sdb1`, `mkswap`, `swapon` | formatowanie / swap |
| **`mount /dev/sda2 /mnt/flash`** | **podłącz partycję do katalogu** (najpierw „co”, potem „gdzie”) |
| `mount -t cifs //srv/dane /mnt/dane` | **zasób sieciowy** |
| `umount` | odmontuj |
| `lsblk`, `blkid` | urządzenia, UUID |
| **`fsck`** | **sprawdzenie/naprawa FS i bad-sektorów** (odpowiednik **chkdsk**), na odmontowanej partycji |
| **`dd if=/dev/sda of=obraz.img`** | **kopia bit po bicie, obraz nośnika** |
| **`hdparm -T /dev/sda`** (`-t`) | **szybkość odczytu** (cache / z dysku) |
| `smartctl -a /dev/sda` | S.M.A.R.T. |

**/etc/fstab** — 6 pól:

```
UUID=…  /home  ext4  defaults  0  2
```

1. `<urządzenie>` (UUID albo `/dev/sdb1`). 2. `<punkt montowania>`. 3. `<typ fs>`. 4. `<opcje>` (`defaults`). 5. `<dump>` — kopia dump (0 — nie). 6. `<kolejność fsck>` — kolejność sprawdzania: 1 — root, 2 — reszta, 0 — nie sprawdzaj.

#### Przykład krok po kroku: podłącz pendrive'a

1. `lsblk` → `sdb1`.
2. `sudo mkdir -p /mnt/flash`.
3. `sudo mount /dev/sdb1 /mnt/flash`.
4. Przed wyjęciem: `sudo umount /mnt/flash`.

#### Pułapki na egzaminie

- Odpowiednik `chkdsk` — **`fsck`**, nie `fdisk` (ten o partycjach).
- „Obraz nośnika, kopia bit po bicie” — **`dd`**, nie `cp`.
- `sda` — dysk SATA; pendrive też może być `sdX`.
- Szóste pole fstab — kolejność sprawdzania fsck, nie „numer partycji”.

#### Sprawdź się

1. Polecenie testu szybkości odczytu dysku?
2. Co znaczą `if` i `of` w `dd`?
3. Szóste pole fstab dla roota `/`?

<details><summary>Odpowiedź</summary>

1. `hdparm -t /dev/sda` (`-T` — z cache).
2. Input file i output file.
3. 1.

</details>

## Informacje o sprzęcie

#### Prostymi słowami

Polecenia rodziny `ls*` czytają dane jądra i BIOS bez otwierania obudowy.

#### Fakty i dlaczego tak

- **`lshw`** — cały sprzęt (lepiej przez `sudo`); **`lscpu`** — procesor; `lspci` — PCI/PCIe, `lsusb` — USB; **`dmidecode`** — dane z **BIOS (DMI/SMBIOS)**: płyta, numer seryjny, moduły RAM; `cat /proc/cpuinfo`, `cat /proc/meminfo`.
- `ls` — **nie** diagnostyka sprzętu.

#### Przykład krok po kroku

Sloty i moduły RAM: `sudo dmidecode -t memory` (`-t` type) → bloki „Memory Device”: rozmiar, typ, szybkość.

#### Pułapki na egzaminie

- `ls` — pliki, nie sprzęt (nie mylić z `lshw`).
- Dane **z BIOS** — `dmidecode`, nie `lspci`.

#### Sprawdź się

1. Model procesora?
2. Podłączone urządzenia USB?

<details><summary>Odpowiedź</summary>

1. `lscpu` (albo `cat /proc/cpuinfo`).
2. `lsusb`.

</details>

## Harmonogram cron

#### Prostymi słowami

cron to budzik dla poleceń: wykonuje je o czasie bez logowania.

#### Fakty i dlaczego tak

- `crontab -e` (edytuj), `crontab -l` (lista), `/etc/crontab`.
- Format: `min godz dzień_mies miesiąc dzień_tyg polecenie` (od drobnego do dużego); `*` — dowolne, `*/15` — co 15-te; dzień tygodnia: 0 (albo 7) = niedziela.
  - `30 2 * * 1 /backup.sh` — poniedziałek 2:30; `*/15 * * * *` — co 15 min; `0 0 1 * *` — 1. dnia o północy.
- `at 18:00` — jednorazowo.

#### Przykład krok po kroku: czytamy `30 2 * * 1 /backup.sh`

`30` minut, `2` godz., dowolny dzień i miesiąc, dzień tygodnia 1 → co poniedziałek o 2:30 uruchom `/backup.sh`.

#### Pułapki na egzaminie

- Pierwsze pole — **minuty**: `2 30 * * *` — nieistniejący czas.
- 0 w dniu tygodnia — **niedziela**.
- `*/15` — co 15 minut; „o 15 minut każdej godziny” — `15`.

#### Sprawdź się

1. Codziennie o 23:45?
2. Co znaczy `0 0 1 * *`?

<details><summary>Odpowiedź</summary>

1. `45 23 * * * polecenie`.
2. 1. dnia każdego miesiąca o północy.

</details>

## GRUB i środowiska graficzne

#### Prostymi słowami

GRUB — program rozruchowy: menu wyboru systemu po BIOS/UEFI; ustawienia w `/etc/default/grub`, zastosowuje je `update-grub`.

#### Fakty i dlaczego tak

- Programy rozruchowe: **GRUB 2** (LILO — stary); menu wyboru systemu konfiguruje się w GRUB.
- **`/etc/default/grub`**: **`GRUB_TIMEOUT`** — czas oczekiwania menu (np. `=10` s); **`GRUB_DEFAULT`** — system domyślny (numer pozycji, licząc od zera, albo nazwa). Skrypty/porządek pozycji — **`/etc/grub.d/`** (`10_linux`, `30_os-prober`). Po edycji — `update-grub` (przebudowuje `/boot/grub/grub.cfg`).
- Przeinstalowano Windows → **`grub-install /dev/sda`** + `update-grub` (Windows nadpisuje GRUB własnym programem rozruchowym).
- Środowiska: GNOME (**GNOME Tweak Tool**), KDE Plasma, **XFCE (najmniejsze wymagania RAM)**, LXDE/LXQt. **Unity Tweak Tool / Narzędzia dostrajania** — **personalizacja**.
- Multimedia: Banshee, Rhythmbox, VLC.

#### Przykład krok po kroku: Windows domyślny, menu 5 sekund

1. `sudo nano /etc/default/grub`.
2. `GRUB_TIMEOUT=5`, `GRUB_DEFAULT=` numer/nazwa pozycji Windows.
3. `sudo update-grub`, restart, sprawdzenie.

#### Pułapki na egzaminie

- `GRUB_TIMEOUT` — czas menu, `GRUB_DEFAULT` — system domyślny, nie odwrotnie.
- Plik — `/etc/default/grub`, nie `/boot/grub/menu.lst` (stary GRUB).
- „Najmniejsze wymagania” — XFCE (albo LXDE), nie KDE.

#### Sprawdź się

1. Zniknęło menu wyboru Linuksa po przeinstalowaniu Windows?
2. Parametr czasu oczekiwania menu?

<details><summary>Odpowiedź</summary>

1. Uruchomić z Live USB: `grub-install /dev/sda` + `update-grub`.
2. `GRUB_TIMEOUT` w `/etc/default/grub`.

</details>

## Częste pułapki na egzaminie

#### Prostymi słowami

Pytania, na których najczęściej się myli.

#### Lista z wyjaśnieniami

- **chmod 541**: właściciel **r-x**; **321**: -wx/-w-/--x. Licz po 4-2-1.
- **`chmod -R a+w`** — dodaj zapis wszystkim, nie ruszając reszty; `chmod +x` — uruchamianie wszystkim.
- Skróty haseł — **`/etc/shadow`**; jeśli tylko `users/groups/passwd/password` — **passwd**; lista — `cat /etc/passwd`.
- **`usermod -L`** — blokada; **`usermod -s`** — powłoka; `useradd -D -b` — katalog bazowy dla nowych.
- `>>` dopisuje, `>` nadpisuje; **tee** — na stdout **i** do pliku.
- **`apt-get dist-upgrade`** — nowe jądro/zależności; `upgrade` — zwykła aktualizacja.
- **fsck = chkdsk**; `dd` — obraz nośnika; **`df` — wolne miejsce**, **`du` — rozmiar katalogu**.
- **`uptime`** — godzina, uptime, użytkownicy, load; **`tty`** — terminal; **`id`** — UID.
- Samba — **smbd**; DNS — **BIND**; DHCP — **isc-dhcp-server**; WWW — **Apache**.
- `GRUB_TIMEOUT` — czas, `GRUB_DEFAULT` — system domyślny; plik **`/etc/default/grub`**.

#### Sprawdź się

1. Polecenie z czasem pracy i liczbą użytkowników?
2. Odpowiednik `chkdsk`?
3. Wypisać na ekran i do pliku jednocześnie?

<details><summary>Odpowiedź</summary>

1. `uptime`.
2. `fsck`.
3. `ls | tee lista.txt`.

</details>
