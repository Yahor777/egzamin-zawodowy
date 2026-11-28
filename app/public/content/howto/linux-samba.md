# Linux: общая папка Samba (folder udostępniony, SMB)

## Как читать команду

```text
sudo smbpasswd -a egzamin
1    2         3  4
```

1. нужны права администратора
2. программа: smbpasswd = пароль пользователя Samba
3. опция -a = add, добавить пользователя в базу SMB
4. ЦЕЛЬ: пользователь Linux, которому нужно задать пароль Samba

- Пароль Linux и пароль Samba — это **две разные вещи**.
- Пользователь должен сначала существовать в Linux (`useradd`), а затем получить `smbpasswd -a`.
- Ресурс `[nazwa]` в `smb.conf` — это имя, которое отображается в сети как `\\serwer\nazwa`.

## Какую программу выбрать

| Задача | Программа | Что означает название |
|---|---|---|
| установить Samba | `apt` | advanced package tool — установщик пакетов |
| проверьте `smb.conf` | `testparm` | test parameters — проверить параметры |
| добавить пользователя SMB | `smbpasswd` | SMB password — пароль SMB |
| запустить службы | `systemctl` | systemd control — управление службами |
| создать каталог ресурсов | `mkdir` | make directory — создать каталог |
| установить права/владельца | `chmod`, `chown` | change mode / change owner — права/владелец |
| посмотреть порты 139/445 | `ss` | socket statistics — статистика сокетов |

## Опции программ

| Программа | Опция | Что означает буква | Что делает | Пример |
|---|---|---|---|---|
| `testparm` | `-s` | **s**uppress prompt | не ждет Enter | `testparm -s` |
| `smbpasswd` | `-a` | **a**dd | добавляет пользователя SMB | `smbpasswd -a egzamin` |
| `smbpasswd` | `-x` | delete/disable | удаляет пользователя SMB | `smbpasswd -x egzamin` |
| `chmod` | `-R` | **R**ecursive | рекурсивно | `chmod -R 770 /home/publiczny` |
| `chown` | `-R` | **R**ecursive | рекурсивный владелец/группа | `chown -R egzamin:egzamin katalog` |
| `ss` | `-t` | **T**CP | TCP-порты | `ss -tln` |
| `ss` | `-l` | **l**istening | только прослушиваемые порты | `ss -l` |
| `ss` | `-n` | **n**umeric | показывает номера портов | `ss -tln` |

## 1. Пользователь и каталог ресурса (zasób)

```bash
sudo apt install samba                           # установите пакет Samba или подтвердите, что он установлен
sudo useradd -m -s /bin/bash egzamin             # создать учётную запись Linux egzamin с домашним каталогом
sudo mkdir /home/publiczny                       # создать каталог, который будет общим
sudo chmod 770 /home/publiczny                   # установите rwx для владельца и группы, ничего для остальных
sudo chown egzamin:egzamin /home/publiczny       # установить владельца и группу egzamin для каталога
ls -ld /home/publiczny                           # проверь права и владельца каталога
```

## 2. Полный `/etc/samba/smb.conf` с комментарием к каждой строке

```bash
sudo nano /etc/samba/smb.conf                    # откройте основной файл конфигурации Samba
```

<!-- file: /etc/samba/smb.conf -->
```ini
# глобальный раздел применяется ко всему SMB-серверу
[global]
# рабочая группа обычно должна совпадать с клиентом Windows
workgroup = WORKGROUP
# описание сервера видно в сети; %h обозначает имя хоста
server string = %h server (Samba, Ubuntu)
# Samba работает как автономный сервер, а не контроллер домена.
server role = standalone server
# файлы журналов в каталоге Samba
log file = /var/log/samba/log.%m
# максимальный размер одного журнала в КиБ
max log size = 1000
# начало общедоступного ресурса, видимого как \\serwer\publiczny
[publiczny]
# комментарий/описание ресурса
comment = Zasob egzaminacyjny
# фактический каталог на диске Linux
path = /home/publiczny
# ресурс должен быть виден при просмотре сети
browseable = yes
# ресурс должен позволять писать
read only = no
# только аутентифицированные пользователи, без гостей
guest ok = no
# только указанный пользователь имеет доступ к ресурсу
valid users = egzamin
# права вновь созданных файлов
create mask = 0660
# права вновь созданных каталогов
directory mask = 0770
```

В `smb.conf` параметр имеет вид `klucz = wartość`. Раздел начинается с `[nazwa]` и переходит к следующему разделу. Отступы не обязательны, но они улучшают читабельность.

## 3. Проверка конфигурации, пароль SMB, запуск служб

```bash
sudo testparm -s                                 # проверьте синтаксис smb.conf, не спрашивая Enter
sudo smbpasswd -a egzamin                        # задать отдельный пароль Samba существующему пользователю egzamin
sudo systemctl restart smbd nmbd                 # перезапустите демон SMB и демон имен NetBIOS
sudo systemctl enable smbd nmbd                  # включить автозапуск обеих служб Samba
systemctl status smbd                            # показать статус главной службы SMB
ss -tln                                          # проверить прослушиватель TCP; Samba использует порты 139 и 445.
```

## 4. Как подключиться из Windows

На станции Windows используйте адрес `\\ADRES_SERWERA\publiczny` в Проводнике или подключите диск. Логин: `egzamin`; пароль: устанавливается с помощью `smbpasswd`, это не обязательно пароль для входа в Linux.

## Частые ошибки

| Текст из симулятора | Почему | Как исправить |
|---|---|---|
| `testparm: [global] section missing in /etc/samba/smb.conf` | нет раздела `[global]` | добавьте его в начало файла |
| `testparm: syntax error in /etc/samba/smb.conf line ...` | линия не является разделом или `klucz = wartość` | исправьте указанную строку |
| `testparm: parameter outside section in /etc/samba/smb.conf line ...` | параметр стоит перед первым разделом | переместите его в `[global]` или ресурс |
| `smbpasswd: user 'egzamin' does not exist.` | нет учётной записи Linux | сначала `sudo useradd -m egzamin` |
| `smbpasswd: Mismatch - password unchanged.` | два пароля введены по-разному | повторите точно такой же пароль |
| `Unit smbd.service could not be found.` | Пакет Samba не установлен | `sudo apt install samba` |
| клиент не видит ресурс | неверный `path`, служба не работает или не подходит `valid users` | `testparm -s`, `systemctl status smbd`, `ls -ld` |

## Как проверить

```bash
sudo testparm -s                                 # вывести загруженную конфигурацию без ошибок
systemctl is-active smbd                         # проверьте, активен ли демон SMB
systemctl is-enabled smbd                        # проверьте, включен ли автозапуск SMB
ls -ld /home/publiczny                           # проверьте каталог ресурсов
ss -tln                                          # проверьте TCP-порты 139 и 445
```

Ожидаемый фрагмент:

```text
Loaded services file OK.
active
enabled
drwxrwx--- ... egzamin egzamin ... /home/publiczny
LISTEN ... *:445
```

## Типичные формулировки CKE → какие команды

| Фрагмент листа по-польски | Что сделать |
|---|---|
| `skonfiguruj serwer Samba` | `smb.conf`, `testparm -s`, restart `smbd` |
| `udostępnij katalog ...` | `[nazwa]` + `path = katalog` |
| `zasób ma być dostępny do zapisu` | `read only = no` |
| `dostęp tylko dla użytkownika ...` | `valid users = login` + `smbpasswd -a login` |
| `grupa robocza WORKGROUP` | `workgroup = WORKGROUP` в `[global]` |
| `usługa ma uruchamiać się automatycznie` | `sudo systemctl enable smbd nmbd` |
