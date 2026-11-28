# Linux: SSH (zdalny terminal)

## Как читать команду

```text
ssh -p 2222 administrator@localhost hostname
1   2  3    4                       5
```

1. программа: ssh = secure shell, безопасная удалённая оболочка
2. опция -p = порт SSH-сервера
3. ЗНАЧЕНИЕ опции -p: порт 2222
4. пользователь@host: войти как administrator на localhost
5. ЦЕЛЬ: команда, которую нужно выполнить на сервере

- `ssh` — клиент. Серверная служба называется `ssh`/`sshd`; окончание **d** = демон.
- Если вы не укажете `-p`, клиент будет использовать порт 22.
- Первая запись `administrator@localhost` — это логин и хост, а не один адрес электронной почты.

## Какую программу выбрать

| Задача | Программа | Что означает название |
|---|---|---|
| установить SSH-сервер | `apt` | advanced package tool — установщик пакетов |
| запустить сервер | `systemctl` | systemd control — управление службами |
| изменить конфигурацию сервера | `nano` | терминальный редактор |
| подключиться к серверу | `ssh` | secure shell — безопасная оболочка |
| проверить порт | `ss` | socket statistics — статистика сокетов |
| посмотреть журналы | `journalctl` | journal control — журнал systemd |

## Опции программ

| Программа | Опция | Что означает буква | Что делает | Пример |
|---|---|---|---|---|
| `ssh` | `-p` | **p**ort | выбирает порт сервера | `ssh -p 2222 user@host` |
| `ssh` | `-l` | **l**ogin | задаёт логин отдельно | `ssh -l administrator host` |
| `ss` | `-t` | **T**CP | TCP-сокеты | `ss -t` |
| `ss` | `-l` | **l**istening | только прослушиваемые порты | `ss -lt` |
| `ss` | `-n` | **n**umeric | номера портов | `ss -tln` |
| `journalctl` | `-u` | **u**nit | журналы юнитов | `journalctl -u ssh` |
| `journalctl` | `-n` | **n** lines | количество строк | `journalctl -u ssh -n 20` |

## 1. Установка и запуск

```bash
sudo apt install openssh-server                  # установите SSH-сервер или подтвердите, что он установлен
sudo systemctl enable --now ssh                  # включить автозапуск SSH и немедленно запустить службу
systemctl status ssh                             # показать статус службы SSH
ss -tln                                          # проверьте, какой TCP-порт прослушивает SSH
```

## 2. Полный `/etc/ssh/sshd_config` с комментарием к каждой строке

```bash
sudo nano /etc/ssh/sshd_config                   # откройте конфигурацию SSH-сервера от имени администратора
```

<!-- file: /etc/ssh/sshd_config -->
```sshconfig
# включить дополнительные файлы конфигурации из каталога sshd_config.d
Include /etc/ssh/sshd_config.d/*.conf
# порт, который должен прослушивать сервер; для изменения с 22 требуется -p на клиенте
Port 2222
# семейство адресов: any = IPv4 и IPv6
AddressFamily any
# прослушивать все адреса IPv4 сервера
ListenAddress 0.0.0.0
# запретить прямой вход в систему root
PermitRootLogin no
# разрешить вход по паролю; обычно требуется на экзамене
PasswordAuthentication yes
# отключить аутентификацию интерактивной клавиатуры, обычный пароль останется
KbdInteractiveAuthentication no
# использовать системные модули PAM для входа и учёта сессий
UsePAM yes
# разрешить перенаправление X11; не имеет решающего значения в INF.02
X11Forwarding yes
# не показывать сообщение motd после входа в систему
PrintMotd no
# принимать языковые переменные клиента
AcceptEnv LANG LC_*
# включить подсистему SFTP для передачи файлов
Subsystem sftp /usr/lib/openssh/sftp-server
# разрешить вход только для пользователя-администратора
AllowUsers administrator
```

Строки с `#` являются комментариями. В типичном файле Ubuntu многие строки начинаются с `#`, поэтому они показывают примерные значения, но не работают. Если вы хотите изменить значение, удалите `#` и оставьте одну активную строку.

```bash
sudo systemctl restart ssh                       # применить новую конфигурацию SSH
ss -tln                                          # проверьте, прослушивается ли порт 2222
sudo journalctl -u ssh -n 20                     # просмотреть последние журналы службы SSH
```

## 3. Подключение клиентом

```bash
ssh -p 2222 administrator@localhost hostname     # подключиться к локальному SSH-серверу и выполнить команду hostname
ssh -p 2222 -l administrator localhost hostname  # то же самое, но логин предоставляется отдельной опцией -l
```

При первом подключении клиент запрашивает ключ хоста. На экзаменационном компьютере введите `yes`, а затем пароль пользователя. Пароль не виден при его вводе.

## Частые ошибки

| Текст из симулятора | Почему | Как исправить |
|---|---|---|
| `ssh: connect to host localhost port 22: Connection refused` | сервис не работает или порт другой | `systemctl restart ssh`, проверьте `Port` и `ss -tln` |
| `ssh: connect to host 192.0.2.10 port 2222: Connection timed out` | хост не отвечает или неправильный адрес | проверьте IP и маршрут |
| `Host key verification failed.` | `yes` не был введен при первом подключении | подключитесь заново и введите точно `yes` |
| `Permission denied, please try again.` | неверный пароль или пользователь не имеет права на вход | проверьте логин, пароль и `AllowUsers` |
| `administrator@localhost: Permission denied (publickey,password).` | три неверные попытки или конфигурация запрещает вход | введите правильный пароль, исправьте `AllowUsers` и повторите попытку |
| `Unit ssh.service could not be found.` | Пакет SSH-сервера не установлен | `sudo apt install openssh-server` |

## Как проверить

```bash
systemctl is-active ssh                          # выводит active, если служба запущена
systemctl is-enabled ssh                         # выводит enabled, если автозапуск включён
ss -tln                                          # проверьте прослушиваемый порт SSH
ssh -p 2222 administrator@localhost hostname     # выполнить тестовую команду через SSH
```

Ожидаемый фрагмент:

```text
active
enabled
LISTEN ... *:2222
serwer
```

## Типичные формулировки CKE → какие команды

| Фрагмент листа по-польски | Что сделать |
|---|---|
| `zainstaluj i uruchom serwer SSH` | `sudo apt install openssh-server`, `systemctl enable --now ssh` |
| `zmień port nasłuchiwania` | `Port 2222` + restart + `ssh -p 2222` |
| `zabroń logowania użytkownika root` | `PermitRootLogin no` |
| `zezwól tylko wskazanym użytkownikom` | `AllowUsers administrator jkowalski` |
| `sprawdź działanie zdalnego dostępu` | `ssh -p PORT user@host hostname` |
