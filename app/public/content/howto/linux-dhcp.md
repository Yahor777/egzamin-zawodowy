# Linux: DHCP-сервер (serwer DHCP)

## Как читать команду

```text
sudo dhcpd -t -cf /etc/dhcp/dhcpd.conf
1    2     3  4   5
```

1. выполнить от имени администратора
2. программа: dhcpd = DHCP daemon, служба DHCP
3. опция -t = test; проверить конфигурацию без запуска сервера
4. опция -cf = config file; буквы c + f вместе означают файл конфигурации
5. ЗНАЧЕНИЕ опции -cf: путь к файлу конфигурации

- Демон — это программа, работающая в фоновом режиме; окончание **d** в `dhcpd` означает **демон**.
- `-t` не имеет значения — это тестовый переключатель.
- `-cf` имеет значение — после пробела вы указываете файл.
- Сначала проверьте `dhcpd -t`, затем перезапустите службу.

## Какую программу выбрать

| Задача | Программа | Что означает название |
|---|---|---|
| установить DHCP-сервер | `apt` | advanced package tool — установщик пакетов |
| установить IP-адрес сервера | `netplan` | network plan — постоянная настройка сети Ubuntu |
| изменить конфигурацию DHCP | `nano` | терминальный редактор |
| проверьте синтаксис `dhcpd.conf` | `dhcpd` | DHCP daemon — служба DHCP |
| запустить/остановить службу | `systemctl` | systemd control — управление службами |
| посмотреть сервисные порты | `ss` | socket statistics — статистика сокетов |
| посмотреть ошибки сервиса | `journalctl` | journal control — журнал systemd |

## Опции программ

| Программа | Опция | Что означает буква | Что делает | Пример |
|---|---|---|---|---|
| `dhcpd` | `-t` | **t**est | тестирует конфигурацию | `dhcpd -t` |
| `dhcpd` | `-cf` | **c**onfig **f**ile | указывает на файл конфигурации | `dhcpd -t -cf /etc/dhcp/dhcpd.conf` |
| `systemctl` | `start` | start | запускает службу сейчас | `systemctl start isc-dhcp-server` |
| `systemctl` | `restart` | restart | останавливается и перезапускается | `systemctl restart isc-dhcp-server` |
| `systemctl` | `enable` | enable = включить | добавляет автозапуск после перезагрузки | `systemctl enable isc-dhcp-server` |
| `systemctl` | `--now` | сейчас = сейчас | вместе с `enable`: автозапуск и start немедленно | `systemctl enable --now ssh` |
| `ss` | `-t` | **T**CP | показывает TCP-сокеты | `ss -tln` |
| `ss` | `-u` | **U**DP | показывает UDP-сокеты | `ss -u` |
| `ss` | `-l` | **l**istening | только прослушиваемые порты | `ss -l` |
| `ss` | `-p` | **p**rocess | показывает процесс | `sudo ss -tulpn` |
| `journalctl` | `-u` | **u**nit | логи одного сервиса | `journalctl -u isc-dhcp-server` |
| `journalctl` | `-n` | **n** lines | количество последних строк | `journalctl -u ssh -n 20` |

## 1. DHCP-сервер не может получать адрес по DHCP

DHCP-сервер должен иметь **статический** адрес в сети, которую он обслуживает.

```bash
sudo apt install isc-dhcp-server                 # установить пакет DHCP-сервера; если есть, apt подтвердит это
ip -br link                                      # проверьте имена интерфейсов перед редактированием netplan
sudo nano /etc/netplan/50-cloud-init.yaml        # установить статический адрес интерфейса LAN
```

<!-- file: /etc/netplan/50-cloud-init.yaml -->
```yaml
# корень конфигурации сети
network:
  # версия формата netplan
  version: 2
  # проводные карты
  ethernets:
    # интерфейс к роутеру/Интернету
    enp0s3:
      # статический адрес вместо DHCP
      dhcp4: false
      # адрес сервера на стороне WAN с маской /29
      addresses: [90.90.0.3/29]
      # маршруты для этого интерфейса
      routes:
        # шлюз по умолчанию проходит через маршрутизатор
        - to: default
          # Адрес WAN-маршрутизатора
          via: 90.90.0.1
    # интерфейс для коммутатора и клиентов LAN
    enp0s8:
      # этот интерфейс также должен быть статическим
      dhcp4: false
      # Адрес DHCP-сервера в сети 10.80.0.0/24.
      addresses: [10.80.0.2/24]
      # DNS этого сервера, если этого требует лист.
      nameservers:
        # сам сервер DNS или сам указывает по задаче
        addresses: [10.80.0.2]
```

```bash
sudo netplan apply                               # используйте статические адреса перед запуском DHCP
ip -br address                                   # проверьте, существует ли 10.80.0.2/24 на enp0s8
```

## 2. Полный `/etc/dhcp/dhcpd.conf`

```bash
sudo nano /etc/dhcp/dhcpd.conf                   # откройте основной файл конфигурации DHCP
```

<!-- file: /etc/dhcp/dhcpd.conf -->
```dhcpd
# сервер является авторитетным для данной сети; в листах CKE почти всегда требуется
authoritative;
# начало объявления сети, к которой применяется пул адресов
subnet 10.80.0.0 netmask 255.255.255.0 {
  # первый и последний адрес пула для клиентов
  range 10.80.0.10 10.80.0.30;
  # шлюз по умолчанию передается клиентам
  option routers 10.80.0.2;
  # DNS-серверы переданы клиентам
  option domain-name-servers 10.80.0.2;
  # суффикс домена передается клиентам; имя в кавычках
  option domain-name "egzamin.edu";
  # сетевой широковещательный адрес /24
  option broadcast-address 10.80.0.255;
  # обычное время аренды: 3600 секунд = 1 час
  default-lease-time 3600;
  # максимальное время аренды: 10800 секунд = 3 часа
  max-lease-time 10800;
# конец блока подсети
}
```

Каждая команда заканчивается точкой с запятой `;`, за исключением строк с `{` и `}`. `subnet ... {` открывает блок; все возможности для клиентов этой сети внутри. Не перемещайте `range` за пределы блока — тогда dhcpd не будет знать, к какой сети принадлежит пул.

## 3. На каком интерфейсе слушать

```bash
sudo nano /etc/default/isc-dhcp-server           # откройте файл настроек запуска DHCP
```

<!-- file: /etc/default/isc-dhcp-server -->
```sh
# файл читается при запуске службы isc-dhcp-server
# кавычки необходимы даже для одного имени
# здесь предоставляется интерфейс для клиентов локальной сети, а не интерфейс для маршрутизатора
INTERFACESv4="enp0s8"
# IPv6 не используется в типичном листе INF.02.
INTERFACESv6=""
```

```bash
grep INTERFACESv4 /etc/default/isc-dhcp-server   # проверьте, прослушивает ли служба enp0s8
```

## 4. Тест, запуск, автозапуск

```bash
sudo dhcpd -t -cf /etc/dhcp/dhcpd.conf           # протестируйте синтаксис dhcpd.conf без запуска сервера
sudo systemctl restart isc-dhcp-server           # перезапустите службу с новой конфигурацией
sudo systemctl enable isc-dhcp-server            # включить автозапуск службы после перезапуска сервера
systemctl status isc-dhcp-server                 # показать статус службы и последние журналы
ss -tulpn                                        # показывать прослушиваемые порты UDP/TCP; DHCP использует UDP 67
sudo journalctl -u isc-dhcp-server -n 20         # показать последние 20 служебных сообщений DHCP
```

## Частые ошибки

| Текст из симулятора | Почему | Как исправить |
|---|---|---|
| `/etc/dhcp/dhcpd.conf line 4: semicolon expected.` | нет `;` в конце строки, чаще всего после `range` | добавьте точку с запятой и сделайте `dhcpd -t` |
| `No subnet declaration for enp0s8 (10.80.0.2).` | в `dhcpd.conf` нет `subnet`, соответствующего адресу интерфейса | проверьте адрес интерфейса и сетевой адрес в `subnet` |
| `Not configured to listen on any interfaces!` | `INTERFACESv4` пусто или указывает на неправильный интерфейс. | установите `INTERFACESv4="enp0s8"` |
| `Job for isc-dhcp-server.service failed because the control process exited with error code.` | systemd не удалось запустить dhcpd | прочитайте `journalctl -u isc-dhcp-server` и исправьте конфигурацию |
| `Can't open /etc/dhcp/dhcpd.conf: Permission denied` | тестирование или редактирование без `sudo` | запустите редактор/тест через `sudo` |
| `authoritative` начинается с `#` | строка является комментарием и не работает | удалить `#` с самого начала |

## Как проверить

```bash
systemctl is-active isc-dhcp-server              # напечатайте слово active, если служба запущена
systemctl is-enabled isc-dhcp-server             # печать включена, если включен автозапуск
ss -u -l -n                                      # показать прослушиватель UDP; поиск 0.0.0.0:67
```

Ожидаемый фрагмент:

```text
active
enabled
udp UNCONN 0 0 0.0.0.0:67 0.0.0.0:*
```

В Windows клиент должен получить адрес с `10.80.0.10–10.80.0.30`, шлюзом `10.80.0.2`, DNS `10.80.0.2` и суффиксом `egzamin.edu`.

## Типичные формулировки CKE → какие команды

| Фрагмент листа по-польски | Что сделать |
|---|---|
| `uruchom serwer DHCP na interfejsie podłączonym do przełącznika` | `INTERFACESv4="enp0s8"` + `systemctl restart isc-dhcp-server` |
| `serwer DHCP ma być autorytatywny` | линия `authoritative;` без `#` |
| `pula adresów ..., maska ..., brama ..., DNS ...` | `range`, `option routers`, `option domain-name-servers` |
| `czas dzierżawy 1 godzina, maksymalny 3 godziny` | `default-lease-time 3600;`, `max-lease-time 10800;` |
| `adres rozgłoszeniowy` | `option broadcast-address 10.80.0.255;` |
| `nazwa domeny egzamin.edu` | `option domain-name "egzamin.edu";` |
