# Linux: веб-сервер Apache (serwer WWW)

## Как читать команду

```text
sudo tail -n 20 /var/log/apache2/error.log
1    2    3  4  5
```

1. выполнить от имени администратора, потому что журнал системный
2. ЦЕЛЬ: файл ошибок Apache
3. программа: tail = конец файла
4. опция -n = number of lines, число строк
5. ЗНАЧЕНИЕ опции -n: ровно 20 последних строк

- Apache — это сервис, а `apache2ctl` — инструмент управления.
- Чаще всего короткого `apache2ctl configtest` будет достаточно; `configtest` — это командное слово, а не опция.
- `-t` и `configtest` означают почти одно и то же: проверьте конфигурацию.
- Если вы редактируете файл в `/etc`, вам почти всегда понадобится `sudo`.

## Какую программу выбрать

| Задача | Программа | Что означает название |
|---|---|---|
| установить Apache | `apt` | advanced package tool — установщик пакетов |
| проверить конфигурацию | `apache2ctl` | Apache control — управление Apache |
| включить сайт | `a2ensite` | Apache2 enable site — включить сайт Apache |
| отключить сайт | `a2dissite` | Apache2 disable site — выключить сайт Apache |
| запустить службу | `systemctl` | systemd control — управление службами |
| загрузить страницу для проверки | `curl` | client URL — загрузка по URL |
| посмотреть порт 80 | `ss` | socket statistics — статистика сокетов |
| скопировать файл страницы | `cp` | copy — копировать |

## Опции программ

| Программа | Опция | Что означает буква | Что делает | Пример |
|---|---|---|---|---|
| `apache2ctl` | `-t` | **t**est | проверка синтаксиса | `apache2ctl -t` |
| `apache2ctl` | `configtest` | тест конфигурации | более читабельная версия теста | `apache2ctl configtest` |
| `curl` | `-I` | I = head | получает только заголовки HTTP | `curl -I localhost` |
| `curl` | `-s` | **s**ilent | не показывает прогресс | `curl -s localhost` |
| `cp` | `-r` | **r**ecursive | копирует каталог с его содержимым | `cp -r PLIKI /tmp/` |
| `ss` | `-t` | **T**CP | показывает TCP | `ss -t` |
| `ss` | `-l` | **l**istening | только прослушиваемые порты | `ss -lt` |
| `ss` | `-n` | **n**umeric | номера портов вместо имен | `ss -tln` |
| `systemctl` | `restart` | restart | перезагружает сервис после изменения | `systemctl restart apache2` |
| `tail` | `-n` | **n**umber | количество последних строк | `tail -n 20 /var/log/apache2/error.log` |

## 1. Установка и первый тест

```bash
sudo apt install apache2                         # установите HTTP-сервер Apache или убедитесь, что он уже существует
sudo apache2ctl configtest                       # проверьте синтаксис конфигурации Apache
systemctl status apache2                         # посмотрите, активна ли служба apache2 (работает)
curl -s localhost                                # загрузите тестовую страницу с вашего локального сервера
```

## 2. Где находится корень сайта

`DocumentRoot` — каталог, из которого Apache обслуживает файлы. В Ubuntu значением по умолчанию является `/var/www/html`.

```bash
grep -R DocumentRoot /etc/apache2/sites-enabled  # найти активный DocumentRoot на включенных сайтах
grep APACHE_RUN_USER /etc/apache2/envvars        # проверьте, что пользователь Apache работает как
grep APACHE_RUN_GROUP /etc/apache2/envvars       # проверьте группу процессов Apache
```

Ожидаемые значения: пользователь `www-data`, группа `www-data`.

## 3. Полный virtual host с комментарием к каждой строке

Пример: страница должна находиться в `/www`, а Apache должен прослушивать порт 80.

```bash
sudo mkdir /www                                  # создайте корень вашего сайта
echo "<h1>EGZAMIN INF.02</h1>" | sudo tee /www/index.html  # сохранить простую страницу от имени администратора
sudo nano /etc/apache2/sites-available/000-default.conf    # открыть сайт Apache по умолчанию
```

<!-- file: /etc/apache2/sites-available/000-default.conf -->
```apache
# начало прослушивания сайта по всем адресам, порт 80
<VirtualHost *:80>
    # адрес администратора виден в сообщениях сервера
    ServerAdmin webmaster@localhost
    # каталог, из которого Apache отдаёт файлы
    DocumentRoot /www
    # начало правил доступа к каталогу /www
    <Directory /www>
        # разрешить Apache читать файлы всем HTTP-клиентам
        Require all granted
    # конец правил каталога
    </Directory>
    # файл ошибок; переменная пути определена в envvars
    ErrorLog ${APACHE_LOG_DIR}/error.log
    # журнал доступа в комбинированном формате
    CustomLog ${APACHE_LOG_DIR}/access.log combined
# конец определения сайта
</VirtualHost>
```

В Apache отступы не меняют смысл, как в YAML, но мы делаем их для удобства чтения. Каждый блок `<VirtualHost ...>` должен иметь замыкание `</VirtualHost>`. Каждый `<Directory ...>` должен иметь `</Directory>`.

```bash
sudo apache2ctl configtest                       # проверьте виртуальный хост на наличие синтаксической ошибки
sudo systemctl restart apache2                   # применить новую конфигурацию через сервис restart
curl -s localhost                                # проверьте, возвращает ли Apache новую страницу
ss -tln                                          # проверьте, прослушивает ли сервер порт 80
```

## 4. Каталог для копий с правами 750

```bash
sudo mkdir /kopie_strony                         # создать каталог для копий сайта
sudo chmod 750 /kopie_strony                     # установить права: владельцу rwx, группе r-x, остальным ничего
sudo chown www-data:www-data /kopie_strony       # установить владельца и группу процесса Apache
ls -ld /kopie_strony                             # проверьте права, владельца и группу каталога
```

## 5. Включение и выключение отдельного сайта

```bash
sudo a2ensite 000-default                        # включить сайт из sites-available в sites-enabled
sudo systemctl reload apache2                    # перезагрузить Apache, не останавливая службу
sudo a2dissite 000-default                       # отключить сайт; в реальной работе просто сделайте это для другого сайта
sudo a2ensite 000-default                        # после упражнения снова включите сайт по умолчанию
sudo systemctl reload apache2                    # применить изменение ссылки на сайт
```

## Частые ошибки

| Текст из симулятора | Почему | Как исправить |
|---|---|---|
| `AH00526: Syntax error on line 3 of /etc/apache2/sites-available/010-www.conf:` | опечатка или неверная строка в файле Apache | откройте указанную строку и исправьте директиву |
| `Invalid command 'DocumentRot', perhaps misspelled or defined by a module not included in the server configuration` | `DocumentRoot` сохранено с ошибкой | исправьте название директивы |
| `<VirtualHost> was not closed.` | отсутствует `</VirtualHost>` или `</Directory>` | добавить замыкание блока |
| `Job for apache2.service failed because the control process exited with error code.` | systemd не удалось запустить Apache после неправильного изменения. | выполните `apache2ctl configtest` и исправьте файл |
| `403 Forbidden` | Apache не имеет доступа к каталогу или отсутствует `Require all granted`. | добавьте `<Directory>` и проверьте права `755/750` |
| `curl: (7) Failed to connect to localhost port 80` | сервис не работает или порт другой | `systemctl restart apache2`, затем `ss -tln` |

## Как проверить

```bash
systemctl is-active apache2                      # выводит active, если служба запущена
sudo apache2ctl configtest                       # выводит Syntax OK для правильной конфигурации
curl -s -I localhost                             # показывать заголовки HTTP без загрузки всей страницы
ls -ld /kopie_strony                             # проверьте каталог копирования и его права
```

Ожидаемый фрагмент:

```text
active
Syntax OK
HTTP/1.1 200 OK
drwxr-x--- 2 www-data www-data ... /kopie_strony
```

Экзаменатор обычно проверяет: страница открывается в браузере, `DocumentRoot` записан в лист, сервис запущен, каталог имеет правильного владельца и права.

## Типичные формулировки CKE → какие команды

| Фрагмент листа по-польски | Что сделать |
|---|---|
| `serwer HTTP jest zainstalowany w systemie` | `systemctl status apache2`, `curl localhost` |
| `odnajdź i zapisz ścieżkę katalogu, w którym znajduje się strona` | `grep -R DocumentRoot /etc/apache2/sites-enabled` |
| `zamień zawartość strony internetowej` | скопировать новый `index.html` в `DocumentRoot` |
| `uruchom usługę serwera HTTP` | `sudo systemctl restart apache2` |
| `wyświetl opublikowaną stronę` | `curl -s localhost` или браузер на станции |
| `pełne prawa dla użytkownika i grupy serwera HTTP` | `sudo chown www-data:www-data ...` + `sudo chmod ...` |
