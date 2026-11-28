# Linux: сеть (sieć) через netplan (Ubuntu Server)

## Как читать команду

```text
sudo ip -br address show dev enp0s3
1    2  3   4       5    6   7
```

1. выполнить от имени администратора (спросит пароль administrator)
2. программа: ip — управляет адресами, интерфейсами и маршрутами
3. опция: -br = brief, кратко; минус + буква
4. объект: address = адреса IP
5. действие: show = показать
6. ключевое слово «dev» = device, устройство
7. ЦЕЛЬ: только интерфейс enp0s3

- **Программа** — первое слово после `sudo`: `ip`, `netplan`, `hostnamectl`.
- **Опция** — минус + буква: `-br`, `-4`. Иногда после неё идёт значение.
- **Объект и действие** — в `ip` сначала объект (`address`, `link`, `route`), затем действие (`show`, `add`, `del`).
- Цель (`dev enp0s3`) почти всегда идет последней.
- Буквы чувствительны к регистру; `enp0s3` необходимо переписать в точности из результата `ip -br link`.

## Какую программу выбрать

| Задача | Программа | Что означает название |
|---|---|---|
| посмотреть интерфейсы и адреса | `ip` | internet protocol — адреса, интерфейсы, маршруты |
| изменить адрес навсегда | `netplan` | network plan — постоянная настройка сети Ubuntu |
| отредактируйте файл конфигурации | `nano` | терминальный редактор |
| применить конфигурацию | `netplan apply` | apply — применить |
| проверка на ошибки без изменений | `netplan generate` | generate — проверить/сгенерировать конфигурацию |
| изменить имя хоста | `hostnamectl` | hostname control — имя хоста |
| проверить подключение | `ping` | проверка доступности ICMP echo |

## Программа `ip`

| Опция/элемент | За что отвечает буква/слово | Что делает | Пример |
|---|---|---|---|
| `-4` | IPv**4** | показывает только IPv4 | `ip -4 a` |
| `-br` | **br**ief | более короткий результат | `ip -br a` |
| `a`, `address` | address | IP-адреса | `ip address show` |
| `l`, `link` | link | уровень интерфейса: up/down, MAC | `ip link show` |
| `r`, `route` | route | маршруты/шлюз | `ip route show` |
| `dev` | device | выбирает устройство | `dev enp0s3` |
| `set ... up/down` | up/down | включает/отключает интерфейс | `sudo ip link set enp0s8 down` |

## Программа `netplan`

| Команда | Значение | Что делает |
|---|---|---|
| `netplan generate` | generate = генерировать | проверяет YAML и выдает ошибку без смены сети |
| `netplan apply` | apply = применить | применяет файл с `/etc/netplan` |
| `sudo nano plik.yaml` | редактор | сохраняет файл конфигурации |

## 1. Сначала имена интерфейсов (interfejsy)

```bash
ip -br link                                      # кратко показать интерфейсы, статус MAC и UP/DOWN
ip -br address                                   # покажите кратко, какой интерфейс уже имеет какой IPv4-адрес
ls /etc/netplan                                  # показать имя файла netplan, обычно 50-cloud-init.yaml
```

Не угадывайте имя. `enp0s3` и `enp0s8` — это всего лишь пример: в VirtualBox обычно первая сетевая карта — `enp0s3`, вторая — `enp0s8`.

## 2. Полный файл netplan с комментарием к каждой строке

```bash
sudo nano /etc/netplan/50-cloud-init.yaml        # откройте файл netplan от имени администратора
```

<!-- file: /etc/netplan/50-cloud-init.yaml -->
```yaml
# корень файла: все о сети
network:
  # версия формата netplan; на сервере Ubuntu всегда 2
  version: 2
  # Секция проводной карты Ethernet
  ethernets:
    # имя первого интерфейса точно так же, как в ip -br link
    enp0s3:
      # false = не получать адрес автоматически через DHCP
      dhcp4: false
      # список адресов; /29 — это сетевая маска, а не номер хоста.
      addresses:
        # адрес сервера с маской /29
        - 90.90.0.3/29
      # статический список маршрутов
      routes:
        # default = маршрут по умолчанию, т.е. шлюз по умолчанию
        - to: default
          # адрес шлюза должен находиться в той же сети, что и 90.90.0.3/29
          via: 90.90.0.1
    # имя второго интерфейса; часто ведёт к коммутатору/LAN
    enp0s8:
      # второй интерфейс также имеет статический адрес
      dhcp4: false
      # запись в одну строку означает то же самое, что список с тире
      addresses: [10.80.0.2/24]
      # DNS-серверы только на интерфейсе локальной сети, если этого требует лист.
      nameservers:
        # один DNS-сервер; без шлюза, потому что второй интерфейс не ведет в интернет
        addresses: [10.80.0.2]
```

YAML читает отступы как дерево. Используйте **только пробелы**, обычно 2 пробела на уровень. `enp0s3` и `enp0s8` находятся на одном уровне. `dhcp4`, `addresses`, `routes` принадлежат интерфейсу, поэтому они на 2 позиции глубже. Если в строке слишком много пробелов, `netplan` сообщит об ошибке или ключ перейдет к неправильному родителю.

```bash
sudo netplan generate                            # проверить синтаксис YAML без внесения изменений
sudo netplan apply                               # применять новые адреса и маршруты
ip -br address                                   # проверьте, видны ли оба адреса
ip route                                         # проверить маршрут по умолчанию и подключенные сети
ping -c 2 90.90.0.1                              # отправить 2 тестовых пакета на шлюз; -c = количество
```

## 3. Только один интерфейс и DNS

```bash
sudo ip link set enp0s8 down                     # отключить второй интерфейс до перезапуска, если этого требует лист
sudo hostnamectl set-hostname serwer             # установить имя хоста serwer
hostnamectl                                      # показать имя хоста и версию системы
```

## Частые ошибки

| Текст из симулятора | Почему | Как исправить |
|---|---|---|
| `Error in network definition: unknown key 'adresses'` | опечатка: `adresses` вместо `addresses` | исправьте ключ и снова выполните `netplan generate` |
| `50-cloud-init.yaml:13:0: Invalid YAML: found character that cannot start any token` | есть вкладка в YAML | заменить табуляцию пробелами |
| `Invalid YAML: mapping values are not allowed in this context` | неправильный отступ или отсутствие пробела после двоеточия | выровняйте отступы, как в примере |
| `Error: Nexthop has invalid gateway.` | шлюз `via` не находится в адресной сети интерфейса | посчитайте сеть/маску и исправьте шлюз |
| `Device "enp0s9" does not exist.` | выбран интерфейс, которого не существует | посмотреть имена через `ip -br link` |
| `RTNETLINK answers: Operation not permitted` | изменение интерфейса без `sudo` | добавить `sudo` |

## Как проверить

```bash
ip -br address                                   # показывать адреса после настройки
ip route                                         # показать шлюз и маршруты по умолчанию
hostnamectl                                      # показать имя хоста
```

Ожидаемый фрагмент результата:

```text
enp0s3           UP             90.90.0.3/29
enp0s8           UP             10.80.0.2/24
default via 90.90.0.1 dev enp0s3 proto static
10.80.0.0/24 dev enp0s8 proto kernel scope link src 10.80.0.2
Static hostname: serwer
```

Экзаменатор смотрит на окончательное состояние: адрес, маску, шлюз, DNS и имя хоста, а не на то, использовали ли вы `nano` или другой редактор.

## Типичные формулировки CKE → какие команды

| Фрагмент листа по-польски | Что сделать |
|---|---|
| `Skonfiguruj interfejsy sieciowe serwera w systemie Linux` | `ip -br link`, netplan YAML, `sudo netplan apply` |
| `adres IP, maska, brama domyślna i serwer DNS` | `addresses: [IP/maska]`, `routes: - to: default via ...`, `nameservers:` |
| `interfejs LAN ... pozostałe interfejsy wyłączone` | правильный интерфейс в netplan, затем в `sudo ip link set ... down` |
| `ustaw nazwę hosta` | `sudo hostnamectl set-hostname NAZWA` |
| `wyświetl konfigurację interfejsu sieciowego` | `ip -br address` или полный `ip address` |
