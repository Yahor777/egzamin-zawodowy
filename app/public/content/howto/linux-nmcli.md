# Linux Desktop: сеть (sieć) через NetworkManager (nmcli)

## Как читать команду

```text
nmcli -p connection show IP_PC
1     2  3          4    5
```

1. программа: nmcli = NetworkManager command line interface
2. опция -p = pretty; более красивый и читаемый результат
3. объект: connection = профиль соединения
4. действие: show = показать подробности
5. ЦЕЛЬ: профиль соединения с именем IP_PC

- NetworkManager работает с **профилями**. Профиль — это сохраненная конфигурация: имя, интерфейс, IP, шлюз, DNS.
- `connection` можно сократить до `con`; от `modify` до `mod`.
- Имя профиля через пробел должно быть в кавычках: `"Wired connection 1"`.
- На сервере Ubuntu обычно **нет** NetworkManager — там используется netplan.

## Какую программу выбрать

| Задача | Программа | Что означает название |
|---|---|---|
| управлять сетью на рабочем столе Ubuntu | `nmcli` | NetworkManager command line interface |
| см. интерфейсы и IP | `ip` | internet protocol — адреса, интерфейсы, маршруты |
| редактировать профиль в тексте | `nano` | терминальный редактор |
| Текстовое меню NetworkManager | `nmtui` | NetworkManager text user interface |

## Опции и сокращения `nmcli`

| Опция/слово | Что означает | Что делает | Пример |
|---|---|---|---|
| `-p` | **p**retty | более четкий результат | `nmcli -p con show IP_PC` |
| `-t` | **t**erse | машинный результат, коротко | `nmcli -t con show` |
| `con`, `connection` | connection | профиль подключения | `nmcli con show` |
| `dev`, `device` | device | физический интерфейс | `nmcli dev status` |
| `show` | show | показывать | `nmcli con show` |
| `mod`, `modify` | modify | изменить профиль | `nmcli con mod IP_PC ipv4.dns 8.8.8.8` |
| `up` | up | активировать профиль | `nmcli con up IP_PC` |
| `down` | down | деактивировать профиль | `nmcli con down IP_PC` |
| `add` | добавлять | добавить новый профиль | `nmcli con add ...` |
| `delete` | удалить | удалить профиль | `nmcli con delete IP_PC` |

## 1. Посмотри состояние и имя профиля (profil)

```bash
nmcli general                                    # показать общий NetworkManager и статус подключения
nmcli device status                              # показать интерфейсы, тип, состояние и активный профиль
nmcli connection show                            # список всех профилей подключения
ip -br address                                   # сравнить профили с фактическими IP-адресами
```

Профиль по умолчанию часто называют `Wired connection 1`. Это **не** имя интерфейса. Интерфейс — это, например, `enp0s3`.

## 2. Измени имя профиля и задай статический адрес (adres statyczny)

```bash
nmcli con mod "Wired connection 1" connection.id IP_PC           # переименуйте профиль в IP_PC
nmcli con mod IP_PC ipv4.method manual ipv4.addresses 192.168.16.15/24 ipv4.gateway 192.168.16.1 ipv4.dns "8.8.8.8 8.8.4.4"  # установить статический адрес, шлюз и DNS в профиле
nmcli connection up IP_PC                                        # активируйте профиль, чтобы применить настройки
ip -4 address show enp0s3                                        # проверьте адрес IPv4 на интерфейсе
ip route                                                         # проверьте шлюз по умолчанию
```

Значение полей:

| Поле | Значение |
|---|---|
| `connection.id` | имя профиля |
| `ipv4.method manual` | ручной/статический адрес |
| `ipv4.method auto` | адрес от DHCP |
| `ipv4.addresses` | IP-адрес с маской, например. `192.168.16.15/24` |
| `ipv4.gateway` | шлюз по умолчанию |
| `ipv4.dns` | DNS-серверы; несколько в кавычках через пробел |
| `+ipv4.dns` | добавить еще один DNS, не удаляя старые |
| `-ipv4.dns` | удалить указанный DNS |

## 3. Добавь и удали DNS

```bash
nmcli con mod IP_PC +ipv4.dns 1.1.1.1            # добавить DNS-сервер 1.1.1.1 в существующий список
nmcli -p con show IP_PC                          # показывать детали профиля в читаемом формате
nmcli con mod IP_PC -ipv4.dns 1.1.1.1            # удалить DNS-сервер 1.1.1.1 из профиля
nmcli connection down IP_PC                      # деактивируйте профиль перед его повторным применением
nmcli connection up IP_PC                        # активировать профиль снова после изменений
```

## 4. Файл профиля NetworkManager

NetworkManager сохраняет профиль в `/etc/NetworkManager/system-connections/NAZWA.nmconnection`. Обычно вы не будете редактировать его вручную — редактирование через `nmcli` безопаснее.

```bash
sudo cat /etc/NetworkManager/system-connections/IP_PC.nmconnection  # показать сохраненный профиль IP_PC
```

Пример с комментариями для каждой строки:

```ini
# раздел, описывающий сам профиль подключения
[connection]
# имя профиля отображается в nmcli
id=IP_PC
# случайный идентификатор профиля
uuid=8d2d7f10-1111-4222-8333-abcdefabcdef
# проводной тип подключения
type=ethernet
# имя физического интерфейса
interface-name=enp0s3
# профиль должен активироваться автоматически
autoconnect=true
# Раздел IPv4
[ipv4]
# manual = ручная/статическая конфигурация
method=manual
# адрес с маской, а после запятой шлюз
address1=192.168.16.15/24,192.168.16.1
# DNS-серверы, разделенные точкой с запятой
dns=8.8.8.8;8.8.4.4;
```

Значения в файле имеют формат `klucz=wartość`. Раздел `[ipv4]` применим только к IPv4. DNS должен быть в разделе `[ipv4]`, а не в разделе `[connection]`.

## 5. Возврат к DHCP

```bash
nmcli con mod IP_PC ipv4.method auto ipv4.addresses "" ipv4.gateway "" ipv4.dns ""  # переключите профиль обратно на DHCP
nmcli connection up IP_PC                                        # активировать профиль после переключения на авто
nmcli device show enp0s3                                         # показать текущий IP, шлюз и DNS интерфейса
```

## Частые ошибки

| Текст из симулятора | Почему | Как исправить |
|---|---|---|
| `Command 'nmcli' not found, but can be installed with:` | это Ubuntu Server или нет NetworkManager | на сервере используйте netplan |
| `Error: unknown connection 'IP_PC'.` | опечатка или профиль ещё не переименован | точные имена смотрите в `nmcli con show` |
| `Error: Failed to modify connection: ipv4.addresses: this property cannot be empty for 'method=manual'` | выбран `manual`, но адрес не указан | добавить `ipv4.addresses IP/maska` |
| `Error: argument 'modyfikuj' not understood. Try passing --help instead.` | команда nmcli должна быть на английском языке | используйте `mod`, `show`, `up`, `down` |
| `Error: 'IP_PC' is not an active connection.`<br>`Error: no active connection provided.` | вы пробуете `down` в отключенном профиле | сначала посмотрите статус по `nmcli dev status` |

## Как проверить

```bash
nmcli device status                              # показать, подключен ли enp0s3 и имеет профиль IP_PC
nmcli -p con show IP_PC                          # показать сохраненные значения профиля
ip -4 address show enp0s3                        # показать фактически установленный адрес IPv4
ip route                                         # показать фактический шлюз по умолчанию
```

Ожидаемый фрагмент:

```text
enp0s3  ethernet  connected  IP_PC
ipv4.method: manual
inet 192.168.16.15/24
default via 192.168.16.1 dev enp0s3
```

## Типичные формулировки CKE → какие команды

| Фрагмент листа по-польски | Что сделать |
|---|---|
| `skonfiguruj przewodowy interfejs sieciowy` | `nmcli con mod ...` + `nmcli con up ...` |
| `ustaw nazwę połączenia LAN 3` | `nmcli con mod "Wired connection 1" connection.id "LAN 3"` |
| `adres IP, maska, brama i serwer DNS` | `ipv4.method manual ipv4.addresses ... ipv4.gateway ... ipv4.dns ...` |
| `adresowanie automatyczne` | `ipv4.method auto` и очистить адреса/шлюз/DNS |
| `wyświetl konfigurację interfejsu` | `nmcli device show enp0s3` или `ip -4 a show enp0s3` |
