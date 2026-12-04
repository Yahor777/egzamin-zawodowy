# Linux: администрирование (System Linux)

Практические инструкции «как сделать в симуляторе»:
[файлы и каталоги](#/doc/linux-files), [права](#/doc/linux-perms), [пользователи](#/doc/linux-users), [службы](#/doc/linux-services), [диски](#/doc/linux-disk), [netplan](#/doc/linux-netplan), [nmcli](#/doc/linux-nmcli), [маршруты](#/doc/linux-routes), [DHCP](#/doc/linux-dhcp), [Apache](#/doc/linux-apache), [Samba](#/doc/linux-samba), [SSH](#/doc/linux-ssh), [скрипты](#/doc/linux-script).

## Структура каталогов (FHS)

#### Простыми словами

Одно дерево от корня `/`: всё — диски, флешки, устройства — видно как файлы. Порядок каталогов задаёт стандарт FHS.

#### Факты и почему так

| Каталог | Содержимое |
|---|---|
| `/` | корень |
| `/bin`, `/sbin` | основные команды / команды администратора |
| `/boot` | ядро, initrd, GRUB |
| **`/dev`** | **pliki specjalne urządzeń** (`/dev/sda`, `/dev/sda2`, `/dev/nvme0n1p1`) |
| **`/etc`** | **конфигурация** (passwd, fstab, network/interfaces, default/grub) |
| **`/home`** | **домашние каталоги пользователей** (`/home/jan`, `/home/anna`) |
| `/root` | домашний каталог root |
| `/lib` | библиотеки, модули ядра |
| `/media`, `/mnt` | точки монтирования (съёмные / временные) |
| `/opt` | дополнительное ПО |
| **`/proc`** | виртуальная ФС ядра: `/proc/meminfo` (RAM), `/proc/cpuinfo`, **`/proc/vmstat` (виртуальная память)** |
| `/sys` | устройства (sysfs) |
| `/tmp` | временные файлы |
| `/usr` | программы и данные (`/usr/share`) |
| **`/var`** | изменяющиеся файлы: логи `/var/log` (**`messages`**, `syslog`, `auth.log`), очереди, кэш |

- `etc` — «plik konfiguracyjny» почти всегда лежит в `/etc`. `home` — дома пользователей; дом root отдельно в `/root`, чтобы был доступен, если `/home` на другом диске.
- `/proc` — файлов нет на диске, ядро генерирует их на лету. Логи: `messages` (Fedora/старые), `syslog` (Ubuntu), `auth.log` (входы и `sudo`).
- `media` — автомонтирование флешек, `mnt` — ручное временное. `sbin` — system binaries (`fdisk`, `mkfs`).
- **swap** — раздел подкачки при нехватке RAM. Устройства динамически обслуживает **udev** (создаёт файл в `/dev` при подключении).
- Диски: `sda` — 1-й SATA/SCSI диск, `sda2` — 2-й раздел.

#### Пример по шагам: читаем имя устройства

`/dev/sdb3`:

1. `/dev` — файл устройства.
2. `sd` — диск SATA/SCSI/USB («SCSI disk»).
3. `b` — **второй** диск (`a` — первый).
4. `3` — **третий раздел**.

Итог: третий раздел второго диска. `/dev/nvme0n1p1` — NVMe: контроллер 0, namespace 1, partition 1.

#### Ловушки на экзамене

- «Где файлы устройств?» — `/dev`, а не `/sys` (там служебная информация ядра) и не `/proc`.
- «Где логи?» — `/var/log`, не `/etc/log` (`/etc` — только настройки).
- «Домашний каталог» — `/home`, не `/usr`.
- `sda2` — **второй раздел первого** диска, не «второй диск».

#### Проверь себя

1. В каком каталоге искать файл с настройками GRUB `default/grub`?
2. Что означает `/dev/sdc1`?
3. Где взять сведения о виртуальной памяти без установки программ?

<details><summary>Ответ</summary>

1. В `/etc` — полный путь `/etc/default/grub`.
2. Первый раздел третьего диска SATA/SCSI.
3. Прочитать `/proc/vmstat` (`cat /proc/vmstat`).

</details>

## Базовые команды

#### Простыми словами

Каждая команда — глагол, опции после минуса уточняют как: `-r` recursive, `-h` human (KB/MB/GB), `-a` all (включая скрытые). Практика: [файлы и каталоги](#/doc/linux-files).

#### Факты и почему так

| Команда | Действие |
|---|---|
| `pwd` | **текущий каталог** |
| `cd ~` / `cd ..` / `cd -` | **домой** / вверх / предыдущий каталог |
| `ls -l -a -h -R` | список (подробно, со скрытыми); аналоги: **`dir`, `tree`** |
| `ls /home/user/*abc*.txt` | файлы .txt с «abc» в имени |
| `ls /home/user/[a-c]*.txt` | .txt на a, b или c |
| `cp -r src dst` | копировать (рекурсивно) |
| `mv` | переместить / переименовать |
| `rm -r -f`, `rmdir`, `mkdir -p` | удаление, каталоги |
| **`touch plik`** | **создать пустой файл** или обновить дату |
| `cat`, `less`, `head -n`, `tail -n -f` | просмотр |
| **`grep -i -r -n -v`** | **строки с заданной подстрокой** |
| **`find / -name "*.conf"`** | **поиск файлов по имени** |
| `locate`, `which`, `whereis` | поиск по базе / путь к программе |
| `wc`, `sort`, `uniq`, `cut` | обработка текста |
| **`tee`** | в stdout **и в файлы** |
| `df -h` | **свободное место** на ФС |
| **`du -sh katalog`** | **размер каталога** |
| `free -h` | RAM и swap |
| **`uptime`** | **время, аптайм, число пользователей, load average** |
| `uname -a / -r / -s` | всё / версия ядра / **имя ядра** |
| `tty` | **имя терминала** |
| `cal`, `date` | календарь / дата |
| `who`, `w`, `whoami`, **`id`** (UID, GID, группы) | пользователи |
| `man`, `--help`, `history`, `alias` | справка, история |
| `vi` / `vim` / `nano` | **редактирование конфигов** |

- `cp -r` — без `-r` каталог не скопируется. `rmdir` удаляет только **пустой** каталог. `mkdir -p` — вся цепочка `a/b/c`.
- `head -n 5` — первые 5 строк, `tail -n 5` — последние 5. `tail -f` — следить за файлом (новые строки сразу). `grep`: `-i` без регистра, `-r` рекурсивно, `-n` номер строки, `-v` строки **без** текста.
- `find / -name "*.conf"` — кавычки нужны, чтобы `*` не раскрыл shell. `locate` — по готовой базе (быстро, но может устареть).
- `du`: `-s` — одна итоговая строка. `uname -s` → `Linux`. `tty` → `/dev/pts/0`. `id` — UID, GID и группы.
- `alias ll='ls -l'` — свои сокращения. `nano` — сохранить Ctrl+O и Enter (подтвердить имя файла), выйти Ctrl+X.

#### Пример по шагам: читаем вывод `ls -l`

```
$ ls -l
-rwxr-xr-- 1 jan kadry 512 skrypt.sh
drwxr-xr-x 2 jan kadry 4096 dane
```

1. Первый символ — тип: `-` файл, `d` каталог, `l` ссылка.
2. Следующие 9 символов — права (см. «Права доступа»).
3. `1`/`2` — число жёстких ссылок.
4. `jan` — владелец, `kadry` — группа.
5. `512` — размер в байтах (с `-h` было бы `4,0K` у каталога).
6. Имя; перед ним в реальном выводе ещё дата изменения.

#### Ловушки на экзамене

- «Wyszukać pliki» — `find`; «wyszukać linie z tekstem» — `grep`.
- `df` — **свободное место**, `du` — **размер каталога** (**f**ree / **u**sage).
- `uname -s` — **имя ядра**, версия — `uname -r`.
- `tty` — имя терминала; время работы — `uptime`.
- `touch` создаёт **пустой файл**, каталог — `mkdir`.
- `id` показывает UID; `whoami` — только имя.

#### Проверь себя

1. Какой командой узнать, сколько места занимает `/var/log`?
2. Найти в `/etc` все строки со словом `Listen` без учёта регистра и с номерами строк.
3. Что выведет `uptime`?

<details><summary>Ответ</summary>

1. `du -sh /var/log` (s — итог, h — KB/MB/GB).
2. `grep -rin listen /etc`.
3. Текущее время, время работы, число пользователей, load average.

</details>

## Перенаправление и шаблоны

#### Простыми словами

Перенаправление меняет, куда льётся вывод: в файл или другую команду. Шаблоны (`*`, `?`) — маски имён файлов, которые раскрывает shell.

#### Факты и почему так

- `>` — перезаписать файл, **`>>` — дописать** (`dir /etc >> test.txt`), `2>` — ошибки, `|` — конвейер, `<` — ввод из файла.
- `*` — любые символы, `?` — один символ, `[a-c]` — диапазон, `~` — домашний каталог.
- Скрипт: `#!/bin/bash`, `chmod +x skrypt.sh`, `./skrypt.sh`; `$1` — 1-й аргумент, `$#` — число аргументов, `$?` — код возврата (0 = успех).
- `2>` — у ошибок канал 2 (stderr), у вывода — 1 (stdout); `2> bledy.txt` собирает только ошибки. `|` передаёт выход на вход следующей команды: `ps aux | grep apache`. `<`: `sort < lista.txt`.

Подробнее: [скрипты bash](#/doc/linux-script).

#### Пример по шагам

Дописать список файлов `/etc` в конец `test.txt`, не затирая старое:

1. Список даёт `ls /etc` (на экзамене — `dir /etc`).
2. **Дописать** → `>>`.

```
dir /etc >> test.txt
```

Маски: `*abc*.txt` — «что угодно до и после abc»; `[a-c]*.txt` — первая буква a, b или c.

#### Ловушки на экзамене

- `>` вместо `>>` — файл перезапишется, а вопрос про «dopisać».
- `?` — ровно **один** символ: `plik?.txt` найдёт `plik1.txt`, но не `plik.txt`.
- `|` не пишет в файл, а передаёт команде; «на экран и в файл» — `tee`.

#### Проверь себя

1. Чем отличается `ls > a.txt` от `ls >> a.txt`?
2. Как сохранить только ошибки команды в `err.txt`?
3. Что хранит `$?`?

<details><summary>Ответ</summary>

1. `>` перезаписывает, `>>` дописывает.
2. `komenda 2> err.txt`.
3. Код возврата последней команды: 0 — успех, иное — ошибка.

</details>

## Права доступа (uprawnienia)

#### Простыми словами

Три списка — владелец (właściciel), группа (grupa), остальные (pozostali); каждому три права: чтение r=4, запись w=2, выполнение x=1. Практика: [права](#/doc/linux-perms).

#### Факты и почему так

`-rwxr-xr--` → тип, **u** rwx, **g** r-x, **o** r--. r=**4**, w=**2**, x=**1** (двоичные разряды: 7=4+2+1, 6=4+2, 5=4+1, 3=2+1). Буквы: **u** — user, **g** — group, **o** — others, **a** — all.

| Пример | Расчёт | Права |
|---|---|---|
| 755 | 7=4+2+1, 5, 5 | rwxr-xr-x |
| 644 | 6=4+2, 4, 4 | rw-r--r-- |
| **541** | 5=4+1, 4, 1 | r-x r-- --x — **właściciel: odczyt i wykonanie** |
| **321** | 3=2+1, 2, 1 | -wx -w- --x — **właściciel: zapis+wykonanie, grupa: zapis, pozostali: wykonanie** |
| 664 | 6, 6, 4 | rw-rw-r-- |

- `chmod 754 plik`, `chmod u+x,g-w plik`, **`chmod +x test`** (= a+x, **запуск всем**), **`chmod -R a+w /usr/share`** — запись всем рекурсивно, остальные права без изменений.
- `chown user:grupa plik`, `chgrp`. `umask 022` → новые файлы 644, каталоги 755.
- Спецбиты (4-я цифра): SUID 4 (запуск с правами владельца, как `passwd`), SGID 2 (права группы; в каталоге — группа каталога новым файлам), sticky 1 (`/tmp`: писать всем, удалять только свои) → `chmod 1777`.
- ACL — права сверх u/g/o: `getfacl` / `setfacl` (getfacl — **не** сетевая утилита).
- Цифры `754` **заменяют** все права; символы `+`/`-`/`=` **меняют** только указанное. `umask` **отнимает** права: файлы 666−022=644, каталоги 777−022=755.

#### Пример по шагам: цифры → буквы

`chmod 541 plik` — что может владелец?

1. 5 | 4 | 1.
2. 5 = 4+1 → `r-x`.
3. 4 → `r--`.
4. 1 → `--x`.
5. Итог `r-xr----x`: владелец — чтение+выполнение (odczyt i wykonanie), группа — чтение, остальные — выполнение.

Обратно: `rw-rw-r--` → 4+2, 4+2, 4 → `664`.

#### Ловушки на экзамене

- **541**: владелец `r-x`, не `rwx`. **321**: `-wx`/`-w-`/`--x` — запись без чтения возможна.
- `chmod -R a+w` не стирает другие права (цифровая `chmod -R 222` — стёрла бы).
- `getfacl` в списке «сетевых утилит» — лишний ответ.
- `umask 022` — то, что **вычитается**, а не «права 022».

#### Проверь себя

1. Запиши цифрами `rwxr-x---`.
2. Дать запуск только владельцу, не трогая остальное?
3. Права новых файлов при `umask 027`?

<details><summary>Ответ</summary>

1. `750`.
2. `chmod u+x plik`.
3. 666−027 → `640` (`rw-r-----`); каталоги → `750`.

</details>

## Пользователи и группы

#### Простыми словами

Учётка = konto с номером UID; группы раздают права многим сразу. Команды: `useradd`/`usermod`/`userdel`. Практика: [пользователи](#/doc/linux-users).

#### Факты и почему так

| Команда | Действие |
|---|---|
| `useradd -m -d /home/jan -s /bin/bash -g grupa -G sudo jan` | создать (-m домашний каталог) |
| **`useradd -D -b /users/home/new`** | **базовый домашний каталог по умолчанию** для новых |
| **`usermod -s /bin/sh egzamin`** | **сменить оболочку** |
| **`usermod -L egzamin`** / `-U` | **заблокировать** / разблокировать пароль |
| `usermod -aG grupa jan` | добавить в доп. группу |
| **`userdel student`** (`-r` — с домашним каталогом) | удалить |
| **`passwd egzamin`** | **задать пароль** (root — любому); `passwd -l` — блокировка |
| `groupadd`, `groupdel`, `gpasswd -a jan grupa` | группы (add — добавить в группу) |
| **`groups egzamin`** | группы пользователя |
| `su -`, **`sudo`** | сменить пользователя / **однократное повышение** |
| `chage -l jan` | срок действия пароля |

- `useradd`: `-m` домашний каталог, `-d` его путь, `-s` shell, `-g` основная группа, `-G` дополнительные. `-D` — defaults, `-b` — базовый каталог для новых.
- `usermod -aG` — append+Groups: **без `-a` пользователь вылетит из других доп. групп**.
- `su -` — стать другим (минус — с его окружением); `sudo` — одна команда от root.

```
useradd -m -d /home/jan \
  -s /bin/bash \
  -g grupa -G sudo jan
```

#### Пример по шагам

Создать `anna` с домом, bash, группой `kadry` и паролем:

```
sudo useradd -m -s /bin/bash anna
sudo usermod -aG kadry anna
sudo passwd anna
```

Проверка: `groups anna`, `id anna`.

#### Ловушки на экзамене

- «Zablokować konto» — `usermod -L` (или `passwd -l`), не `userdel`.
- «Zmienić powłokę» — `usermod -s`, не `chsh -L`.
- `useradd -D -b` действует только на **будущих** пользователей.
- `sudo` — однократно, `su` — постоянно (до `exit`).

#### Проверь себя

1. Чем `-g` отличается от `-G` в `useradd`?
2. Как удалить `student` вместе с домом?
3. Что сделает `usermod -G web jan` без `-a`?

<details><summary>Ответ</summary>

1. `-g` — основная группа, `-G` — дополнительные.
2. `userdel -r student`.
3. Оставит `jan` только в `web`, удалив из остальных доп. групп.

</details>

### Файлы учётных записей

#### Простыми словами

Учётки — строки в текстовых файлах `/etc`, поля через двоеточие. Хэши паролей перенесены из читаемого всеми `passwd` в закрытый `shadow`.

#### Факты и почему так

| Файл | Содержимое |
|---|---|
| **`/etc/passwd`** | `login:x:UID:GID:opis:katalog_domowy:powłoka` — **список всех учёток** (`cat /etc/passwd`); исторически хранил пароли |
| **`/etc/shadow`** | **хэши паролей**, сроки (только root) |
| `/etc/group` | `grupa:x:GID:członkowie` |
| `/etc/gshadow` | пароли групп |
| `/etc/sudoers` | права sudo (править `visudo` — проверяет синтаксис) |
| `/etc/skel` | шаблон домашнего каталога — копируется каждому новому (одинаковый `.bashrc` у всех) |

- `x` во втором поле — «пароль в shadow». UID 0 = root; обычные с 1000 (Ubuntu). Различает по UID, не по имени.

#### Пример по шагам: читаем строку passwd

`jan:x:1001:1001:Jan:/home/jan:/bin/bash` — login, пароль в shadow, UID, GID, opis, дом, powłoka.

#### Ловушки на экзамене

- Хэши — в **`/etc/shadow`**; если в вариантах только `users/groups/passwd/password` — выбирать **passwd** (исторически).
- «Список учёток» — `cat /etc/passwd` (`/etc/users` нет).
- Группы — `/etc/group`, не `/etc/groups`.

#### Проверь себя

1. В каком поле `passwd` оболочка?
2. UID у root?

<details><summary>Ответ</summary>

1. В последнем, седьмом.
2. 0.

</details>

## Пакетные менеджеры

#### Простыми словами

Программы ставят из репозитория (repozytorium); менеджер сам тянет зависимости. Низкий уровень ставит один файл пакета, высокий — ищет в репозитории.

#### Факты и почему так

| Дистрибутив | Низкий | Высокий | GUI |
|---|---|---|---|
| Debian / **Ubuntu** | `dpkg -i pakiet.deb` | **`apt`/`apt-get`** | **Synaptic**, Ubuntu Software |
| Fedora / RHEL / CentOS | `rpm -ivh` | `dnf` / `yum` | |
| **openSUSE** | `rpm` | **`zypper`** | **YaST** (управление всей системой) |
| Arch | | `pacman` | |

- `apt-get update` — обновить **списки** пакетов; **`apt-get upgrade`** — обновить пакеты; **`apt-get dist-upgrade`** — **со сменой зависимостей/новым ядром, переход на новую версию**; `do-release-upgrade` — новая версия Ubuntu.
- `apt-get install python3`, `apt-get remove` (программа) / `purge` (+ конфиги), `apt-cache search`.
- Репозитории: **`add-apt-repository`** (Ubuntu), **`zypper ar`** (openSUSE); `/etc/apt/sources.list`.
- Обновления системы: **apt-get и zypper**; в GUI — **Synaptic lub YaST**. `rpm -ivh`: i — install, v — verbose, h — прогресс `#`. `dpkg -i` не докачивает зависимости.

#### Пример по шагам: установка DHCP-сервера в Ubuntu

1. `sudo apt-get update` — список пакетов (без него apt может не найти пакет).
2. `sudo apt-get install isc-dhcp-server`.
3. `systemctl status isc-dhcp-server`.

#### Ловушки на экзамене

- `apt-get update` ничего не устанавливает — только освежает списки.
- «Z nowym jądrem / zmiana zależności» → `dist-upgrade`, не `upgrade`.
- `zypper`/YaST — openSUSE; `yum`/`dnf` — Fedora/RHEL. Synaptic — GUI для apt.

#### Проверь себя

1. Как поставить файл `prog.deb`?
2. Чем `remove` отличается от `purge`?
3. Как добавить репозиторий в openSUSE?

<details><summary>Ответ</summary>

1. `sudo dpkg -i prog.deb`.
2. `purge` удаляет и файлы настроек.
3. `zypper ar` (add repository) или YaST.

</details>

## Процессы и службы

#### Простыми словами

Процесс — запущенная программа с номером PID; служба (usługa, daemon) работает в фоне. В Ubuntu службами управляет systemd через `systemctl`. Практика: [службы](#/doc/linux-services).

#### Факты и почему так

| Команда | Действие |
|---|---|
| **`ps aux`** / `ps -ef` | **все процессы** — снимок |
| **`top`** / htop | **мониторинг в реальном времени**: CPU, RAM, load |
| **`kill PID`**, `kill -9 PID` | **завершить процесс** (SIGTERM по умолч., -9 SIGKILL) |
| `killall nazwa`, `pkill` | по имени |
| `nice -n 10 cmd`, `renice` | приоритет (чем больше, до 19, тем ниже) |
| `cmd &`, `jobs`, `bg`, `fg`, `nohup` | фоновые задачи |
| `systemctl start/stop/restart/status nazwa` | служба (systemd) |
| `systemctl enable/disable nazwa` | автозапуск при загрузке |
| `service apache2 restart` | старый стиль (SysV) |
| `journalctl -u nazwa`, `dmesg` | журнал службы, сообщения ядра |

- `ps aux`: a — всех пользователей, u — с именем, x — без терминала. `kill` по умолчанию сигнал 15 (вежливо), `-9` — убить зависшее.
- `&` — запуск в фоне; `fg` — на передний план, `bg` — продолжить в фоне, `nohup` — пережить выход из терминала.
- `start` — сейчас, `enable` — при загрузке: **это разные вещи**.

#### Пример по шагам: зависший процесс

1. `ps aux | grep firefox` → PID, напр. 2345.
2. `kill 2345`.
3. Не помогло → `kill -9 2345`. Или по имени: `killall firefox`.

#### Ловушки на экзамене

- «W czasie rzeczywistym» — `top`, не `ps`.
- `systemctl enable` **не запускает** службу сейчас (нужен `start` или `enable --now`).
- `kill` принимает PID, по имени — `killall`.

#### Проверь себя

1. Процессы всех пользователей?
2. `apache2` при загрузке?
3. Что значит сигнал `-9`?

<details><summary>Ответ</summary>

1. `ps aux` (или `ps -ef`).
2. `sudo systemctl enable apache2`.
3. SIGKILL — немедленное завершение.

</details>

## Сеть

#### Простыми словами

Интерфейсу (`eth0`, `enp0s3`) нужны IP, маска, шлюз, DNS — временно командой или навсегда в конфиге. Практика: [netplan](#/doc/linux-netplan), [nmcli](#/doc/linux-nmcli), [маршруты](#/doc/linux-routes).

#### Факты и почему так

| Команда | Действие |
|---|---|
| **`ifconfig`** | показать/настроить интерфейсы; `ifconfig eth0 172.16.31.1 netmask 255.255.0.0` |
| **`ip addr add 152.168.1.200/16 dev eth1`** | назначить IP (iproute2) |
| `ip link set eth0 up` | включить; **`ip link add link eth0 name eth0.10 type vlan id 10`** — VLAN |
| `ip route add default via 10.0.0.10` | шлюз; `route` — таблица маршрутов |
| **`ifup eth0`** / `ifdown` | **включить** / выключить интерфейс |
| `ping -c 4 -i 3 host` | 4 пакета, **интервал 3 с** (без `-c` — бесконечно) |
| **`traceroute`** | трасса; **`mtr`** — трасса + % потерь + задержки |
| `netstat -tulpn` / `ss` | соединения, слушающие порты, программы |
| `nslookup`, `dig`, `host` | DNS |
| `hostname` | имя хоста |
| **`nmap`** | **сканирование сети/портов** |
| **`iftop`** | трафик интерфейса сейчас |
| **`ntop`** | статистика трафика в реальном времени |
| **Nagios** | мониторинг сети, устройств, серверов |
| **`nmon`** | комплексный мониторинг (CPU, сеть, ФС…) |
| tcpdump, Wireshark | снифферы |

- `ifconfig` — старая (net-tools), `ip` — современная (iproute2); `/16` = 255.255.0.0. `netstat -tulpn`: TCP, UDP, listening, program, numeric.
- `ip link add link eth0 name eth0.10 type vlan id 10` — интерфейс поверх `eth0`, VLAN id 10.

Постоянная конфигурация: **`/etc/network/interfaces`** (Debian/старый Ubuntu), `/etc/netplan/*.yaml` (Ubuntu 18+), `/etc/resolv.conf` (DNS), `/etc/hosts`, `/etc/hostname`.

```
auto eth0
iface eth0 inet static
  address 10.0.0.100
  netmask 255.255.255.0
  gateway 10.0.0.10
```

`auto` — поднимать при загрузке; `inet static` — IPv4 вручную. `/etc/hosts` — имена без DNS.

#### Пример по шагам: временно настроить адрес

`eth1`: 152.168.1.200/16, шлюз 152.168.0.1 (маска 255.255.0.0 = /16):

```
ip addr add 152.168.1.200/16 dev eth1
ip link set eth1 up
ip route add default via 152.168.0.1
```

Проверка: `ip addr`, `ping -c 4 152.168.0.1`. До перезагрузки; навсегда — netplan или `/etc/network/interfaces`.

#### Ловушки на экзамене

- `ping -i 3` — **интервал 3 с**, не «3 пакета» (число — `-c`).
- «Skanowanie portów» — `nmap`; `netstat` показывает **свои** порты.
- `mtr` = traceroute + потери; `iftop` — трафик, не процессы.
- `/etc/resolv.conf` — DNS-серверы, не IP интерфейса.

#### Проверь себя

1. Что делает `ping -c 4 -i 3 host`?
2. Какие порты слушает этот компьютер и какие программы?
3. Где Ubuntu 22.04 хранит настройки сети?

<details><summary>Ответ</summary>

1. 4 пакета с интервалом 3 с.
2. `netstat -tulpn` (или `ss -tulpn`).
3. В `/etc/netplan/*.yaml`.

</details>

### Серверы

#### Простыми словами

Сервер — программа-демон (имя часто на `d`), ждущая запросов клиентов. Экзамен спрашивает «услуга → программа».

#### Факты и почему так

| Служба | Программа (демон) |
|---|---|
| WWW | **Apache** (`httpd`/`apache2`, `httpd.conf`, `Listen 8012` → `http://localhost:8012`), nginx |
| DNS | **BIND** (`named`) |
| DHCP | **`isc-dhcp-server`** (`sudo apt-get install isc-dhcp-server`, `dhcpd.conf`: `range 176.16.20.50 176.16.20.250;`) |
| Файлы/принтеры для Windows | **Samba**: **`smbd`** (файлы, принтеры), `nmbd` (NetBIOS); `/etc/samba/smb.conf` |
| Печать | CUPS |
| БД | MySQL (**`mysqld`** — сервер; `mysql` — клиент), MariaDB |
| FTP | vsftpd, ProFTPD |
| SSH | `sshd` (OpenSSH) |
| Firewall | iptables, nftables, ufw |
| LDAP | OpenLDAP (`sn` = **nazwisko**, `cn` = common name) |

- `Listen 8012` → открывать `http://localhost:8012`; без порта браузер идёт на 80. Практика: [Apache](#/doc/linux-apache), [DHCP](#/doc/linux-dhcp), [Samba](#/doc/linux-samba), [SSH](#/doc/linux-ssh).
- `range 176.16.20.50 176.16.20.250;` — пул адресов DHCP, `;` обязательна.

#### Пример по шагам: сайт на нестандартном порту

1. В конфиге Apache `Listen 80` → `Listen 8012`.
2. `sudo systemctl restart apache2`.
3. `http://localhost:8012`.

#### Ловушки на экзамене

- Демон Samba — `smbd`, не `sambad` и не `nmbd` (NetBIOS).
- DNS — BIND, не `dnsd`; DHCP — `isc-dhcp-server`.
- `mysqld` — сервер БД, `mysql` — клиент.

#### Проверь себя

1. Что означает `sn` в LDAP?
2. Какой демон Samba за общие папки?

<details><summary>Ответ</summary>

1. Фамилию (nazwisko).
2. `smbd`.

</details>

## Архивы и сжатие

#### Простыми словами

`tar` склеивает файлы в один архив (не уменьшает); сжатие (gzip/bzip2/xz) утрамбовывает один файл. `.tar.gz` = архив + сжатие.

#### Факты и почему так

| Команда | Действие |
|---|---|
| `tar -cvf arch.tar katalog` | создать архив (c — create, v — verbose, f — file) |
| **`tar -zcvf arch.tar.gz katalog`** | **сжатый gzip** |
| `tar -jcvf arch.tar.bz2 …` / `-J` | bzip2 (`.bz2`) / xz (`.xz`) |
| **`tar -xvf dane.tar`** (`tar -xf`) | **извлечь** |
| **`tar -xvjf wazne_pliki.tar.bz2`** | извлечь .tar.bz2 |
| `tar -tvf arch.tar` | список содержимого |
| **`gzip`**/`gunzip`, `bzip2`, `xz`, `zip`/`unzip` | сжатие |

- Действие: `c` создать, `x` извлечь, `t` список. `f` — имя архива, поэтому стоит последней. Сжатие: `z`=gzip, `j`=bzip2, `J`=xz.

#### Пример по шагам: собрать команду

Распаковать `wazne_pliki.tar.bz2`: `x` (extract) + `v` + `j` (bz2) + `f` имя → `tar -xvjf wazne_pliki.tar.bz2`. Порядок x/v/j не важен, после `f` — имя.

#### Ловушки на экзамене

- `tar -cvf` **не сжимает**; для «spakować i skompresować» нужен `z`/`j`/`J`.
- `c` и `x` противоположны.
- `gzip` сжимает один файл; каталог — через `tar`.

#### Проверь себя

1. Создать `kopia.tar.gz` из каталога `dane`?
2. Содержимое `arch.tar` без распаковки?

<details><summary>Ответ</summary>

1. `tar -zcvf kopia.tar.gz dane`.
2. `tar -tvf arch.tar`.

</details>

## Диски, монтирование, fstab

#### Простыми словами

Раздел «прикрепляют» к каталогу — монтирование (montowanie); автоподключение при загрузке — в `/etc/fstab`. Практика: [диски](#/doc/linux-disk).

#### Факты и почему так

| Команда | Действие |
|---|---|
| **`fdisk /dev/sda`**, `parted`, `gparted` | **таблица разделов** |
| `mkfs.ext4 /dev/sdb1`, `mkswap`, `swapon` | форматирование / swap |
| **`mount /dev/sda2 /mnt/flash`** | **подключить раздел к каталогу** (сначала «что», потом «куда») |
| `mount -t cifs //srv/dane /mnt/dane` | **сетевой ресурс** |
| `umount` | отмонтировать |
| `lsblk`, `blkid` | устройства, UUID |
| **`fsck`** | **проверка/ремонт ФС и bad-секторов** (аналог **chkdsk**), на отмонтированном разделе |
| **`dd if=/dev/sda of=obraz.img`** | **побитовая копия, образ носителя** |
| **`hdparm -T /dev/sda`** (`-t`) | **скорость чтения** (кэш / с диска) |
| `smartctl -a /dev/sda` | S.M.A.R.T. |

**/etc/fstab** — 6 полей:

```
UUID=…  /home  ext4  defaults  0  2
```

1. `<urządzenie>` (UUID или `/dev/sdb1`). 2. `<punkt montowania>`. 3. `<typ fs>`. 4. `<opcje>` (`defaults`). 5. `<dump>` — бэкап dump (0 — нет). 6. `<kolejność fsck>` — порядок проверки: 1 — корень, 2 — остальные, 0 — не проверять.

#### Пример по шагам: подключить флешку

1. `lsblk` → `sdb1`.
2. `sudo mkdir -p /mnt/flash`.
3. `sudo mount /dev/sdb1 /mnt/flash`.
4. Перед извлечением: `sudo umount /mnt/flash`.

#### Ловушки на экзамене

- Аналог `chkdsk` — **`fsck`**, не `fdisk` (тот про разделы).
- «Obraz nośnika, kopia bit po bicie» — **`dd`**, не `cp`.
- `sda` — SATA-диск; флешка тоже может быть `sdX`.
- Шестое поле fstab — порядок проверки fsck, не «номер раздела».

#### Проверь себя

1. Команда теста скорости чтения диска?
2. Что значат `if` и `of` в `dd`?
3. Шестое поле fstab для корня `/`?

<details><summary>Ответ</summary>

1. `hdparm -t /dev/sda` (`-T` — из кэша).
2. Input file и output file.
3. 1.

</details>

## Аппаратная информация

#### Простыми словами

Команды `ls*`-семейства читают данные ядра и BIOS без разборки корпуса.

#### Факты и почему так

- **`lshw`** — всё оборудование (лучше через `sudo`); **`lscpu`** — процессор; `lspci` — PCI/PCIe, `lsusb` — USB; **`dmidecode`** — данные из **BIOS (DMI/SMBIOS)**: плата, серийный номер, модули RAM; `cat /proc/cpuinfo`, `cat /proc/meminfo`.
- `ls` — **не** диагностика оборудования.

#### Пример по шагам

Слоты и модули RAM: `sudo dmidecode -t memory` (`-t` type) → блоки «Memory Device»: размер, тип, скорость.

#### Ловушки на экзамене

- `ls` — файлы, не оборудование (не путать с `lshw`).
- Данные **из BIOS** — `dmidecode`, не `lspci`.

#### Проверь себя

1. Модель процессора?
2. Подключённые USB-устройства?

<details><summary>Ответ</summary>

1. `lscpu` (или `cat /proc/cpuinfo`).
2. `lsusb`.

</details>

## Планировщик cron

#### Простыми словами

cron — будильник для команд: выполняет по расписанию без входа в систему.

#### Факты и почему так

- `crontab -e` (редактировать), `crontab -l` (список), `/etc/crontab`.
- Формат: `min godz dzień_mies miesiąc dzień_tyg polecenie` (от мелкого к крупному); `*` — любое, `*/15` — каждое 15-е; день недели: 0 (или 7) = воскресенье.
  - `30 2 * * 1 /backup.sh` — понедельник 2:30; `*/15 * * * *` — каждые 15 мин; `0 0 1 * *` — 1-го числа в полночь.
- `at 18:00` — однократно.

#### Пример по шагам: читаем `30 2 * * 1 /backup.sh`

`30` минут, `2` часа, любой день и месяц, день недели 1 → каждый понедельник в 2:30 запустить `/backup.sh`.

#### Ловушки на экзамене

- Первое поле — **минуты**: `2 30 * * *` — несуществующее время.
- 0 в дне недели — **воскресенье**.
- `*/15` — каждые 15 минут; «в 15 минут каждого часа» — `15`.

#### Проверь себя

1. Каждый день в 23:45?
2. Что значит `0 0 1 * *`?

<details><summary>Ответ</summary>

1. `45 23 * * * polecenie`.
2. 1-го числа каждого месяца в полночь.

</details>

## GRUB и графические среды

#### Простыми словами

GRUB — загрузчик (program rozruchowy): меню выбора ОС после BIOS/UEFI; настройки в `/etc/default/grub`, применяются `update-grub`.

#### Факты и почему так

- Загрузчики: **GRUB 2** (LILO — старый); меню выбора ОС настраивается в GRUB.
- **`/etc/default/grub`**: **`GRUB_TIMEOUT`** — время ожидания меню (напр. `=10` сек); **`GRUB_DEFAULT`** — ОС по умолчанию (номер пункта, счёт с нуля, или имя). Скрипты/порядок пунктов — **`/etc/grub.d/`** (`10_linux`, `30_os-prober`). После правки — `update-grub` (пересобирает `/boot/grub/grub.cfg`).
- Переустановили Windows → **`grub-install /dev/sda`** + `update-grub` (Windows затирает GRUB своим загрузчиком).
- Среды: GNOME (**GNOME Tweak Tool**), KDE Plasma, **XFCE (наименьшие требования к RAM)**, LXDE/LXQt. **Unity Tweak Tool / Narzędzia dostrajania** — **персонализация**.
- Мультимедиа: Banshee, Rhythmbox, VLC.

#### Пример по шагам: Windows по умолчанию, меню 5 секунд

1. `sudo nano /etc/default/grub`.
2. `GRUB_TIMEOUT=5`, `GRUB_DEFAULT=` номер/имя пункта Windows.
3. `sudo update-grub`, перезагрузить, проверить.

#### Ловушки на экзамене

- `GRUB_TIMEOUT` — время меню, `GRUB_DEFAULT` — ОС по умолчанию, не наоборот.
- Файл — `/etc/default/grub`, не `/boot/grub/menu.lst` (старый GRUB).
- «Najmniejsze wymagania» — XFCE (или LXDE), не KDE.

#### Проверь себя

1. Пропало меню выбора Linux после переустановки Windows?
2. Параметр времени ожидания меню?

<details><summary>Ответ</summary>

1. Загрузиться с Live USB: `grub-install /dev/sda` + `update-grub`.
2. `GRUB_TIMEOUT` в `/etc/default/grub`.

</details>

## Частые ловушки на экзамене

#### Простыми словами

Вопросы, где чаще всего ошибаются.

#### Список с пояснениями

- **chmod 541**: владелец **r-x**; **321**: -wx/-w-/--x. Считай по 4-2-1.
- **`chmod -R a+w`** — добавить запись всем, не трогая остальное; `chmod +x` — запуск всем.
- Хэши — **`/etc/shadow`**; если только `users/groups/passwd/password` — **passwd**; список — `cat /etc/passwd`.
- **`usermod -L`** — блокировка; **`usermod -s`** — оболочка; `useradd -D -b` — базовый каталог для новых.
- `>>` дописывает, `>` перезаписывает; **tee** — в stdout **и** файл.
- **`apt-get dist-upgrade`** — новое ядро/зависимости; `upgrade` — обычное.
- **fsck = chkdsk**; `dd` — образ носителя; **`df` — свободное место**, **`du` — размер каталога**.
- **`uptime`** — время, аптайм, пользователи, load; **`tty`** — терминал; **`id`** — UID.
- Samba — **smbd**; DNS — **BIND**; DHCP — **isc-dhcp-server**; WWW — **Apache**.
- `GRUB_TIMEOUT` — время, `GRUB_DEFAULT` — ОС по умолчанию; файл **`/etc/default/grub`**.

#### Проверь себя

1. Команда со временем работы и числом пользователей?
2. Аналог `chkdsk`?
3. Вывести на экран и в файл одновременно?

<details><summary>Ответ</summary>

1. `uptime`.
2. `fsck`.
3. `ls | tee lista.txt`.

</details>
