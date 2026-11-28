# Шпаргалка (ściąga): Linux Server INF.02

Вход в симулятор: `administrator` / `zaq1@WSX`. На реальном листе пароль вы найдете в тексте задания. Если на экзамене требуется ввести команду в таблицу, введите полную команду с параметрами и путями.

## Как читать команду

```text
sudo chmod -R 750 /home/zasob
1    2     3  4   5
```

1. выполнить от имени администратора через sudo
2. программа: chmod = change mode, изменение прав
3. опция -R = recursive, рекурсивно
4. ЗНАЧЕНИЕ: права в восьмеричной записи 750
5. ЦЕЛЬ: каталог или файл, к которому относится изменение

## Какую программу выбрать

| Задача в листе | Программа | Что означает название |
|---|---|---|
| проверить/настроить сеть Server | `ip`, `netplan` | internet protocol / network plan |
| конфигурация сети Desktop | `nmcli` | NetworkManager command line interface |
| маршруты | `ip route` | internet protocol + route — маршруты |
| DHCP | `dhcpd`, `systemctl` | DHCP daemon / systemd control |
| страница WWW | `apache2ctl`, `a2ensite` | Apache control / enable site |
| пользователи/группы | `useradd`, `usermod` | user add / user modify |
| права | `chmod`, `chown` | change mode / change owner — права/владелец |
| диски | `fdisk`, `mkfs`, `mount` | fixed disk / make filesystem / mount |
| службы | `systemctl` | systemd control — управление службами |
| автоматические задачи | `crontab` | cron table — таблица cron |
| SMB | `testparm`, `smbpasswd` | test parameters / SMB password |
| SSH | `ssh`, `sshd_config` | secure shell / конфигурация сервера |

## 1. Сеть — Server и Desktop

```bash
ip -br link                                      # кратко показать интерфейсы, MAC и статус
ip -br address                                   # кратко показать IPv4-адреса
ip route show                                    # показать шлюз и маршруты
resolvectl status                                # показать DNS-серверы
```

Сервер Ubuntu — netplan:

<!-- file: /etc/netplan/50-cloud-init.yaml -->
```yaml
# корень конфигурации сети
network:
  # формат netplan 2
  version: 2
  # сетевой сервис на сервере
  renderer: networkd
  # Раздел Ethernet-интерфейсов
  ethernets:
    # первый интерфейс: WAN/маршрутизатор
    enp0s3:
      # отключить автоматический DHCPv4
      dhcp4: false
      # адрес с маской префикса
      addresses: [90.90.0.3/29]
      # участок маршрута
      routes:
        # маршрут по умолчанию
        - to: default
          # шлюз по умолчанию
          via: 90.90.0.1
    # второй интерфейс: LAN без шлюза
    enp0s8:
      # отключить DHCPv4
      dhcp4: false
      # статический адрес локальной сети
      addresses: [10.80.0.2/24]
      # раздел DNS
      nameservers:
        # DNS-сервер
        addresses: [10.80.0.2]
```

```bash
sudo nano /etc/netplan/50-cloud-init.yaml        # изменить конфигурацию netplan
sudo netplan generate                            # проверьте синтаксис YAML
sudo netplan apply                               # применить конфигурацию
```

Рабочий стол Ubuntu — NetworkManager:

```bash
nmcli device status                              # показывать устройства и активные профили
nmcli connection show                            # показать имена профилей подключения
nmcli con mod "Wired connection 1" connection.id LAN  # переименуйте соединение в LAN
nmcli con mod LAN ipv4.method manual ipv4.addresses 10.0.10.11/24 ipv4.gateway 10.0.10.1 ipv4.dns 10.0.10.1  # установить статический IPv4
nmcli connection up LAN                          # активировать профиль локальной сети
nmcli con mod LAN ipv4.method auto ipv4.addresses "" ipv4.gateway "" ipv4.dns ""  # вернуться к DHCP
```

## 2. Маршруты

```bash
sudo ip route add 192.168.77.0/24 via 90.90.0.1  # добавить временный маршрут в сеть через шлюз
ip route get 192.168.77.20                       # проверить выбор маршрута для адреса
sudo ip route del 192.168.77.0/24 via 90.90.0.1  # удалить этот временный маршрут
```

Постоянные маршруты записывайте в netplan в `routes`, затем выполните `sudo netplan apply`.

## 3. DHCP

<!-- file: /etc/dhcp/dhcpd.conf -->
```dhcpd
# авторитетный сервер
authoritative;
# подсеть, обслуживаемая DHCP
subnet 10.80.0.0 netmask 255.255.255.0 {
  # пул адресов
  range 10.80.0.10 10.80.0.30;
  # клиентский шлюз
  option routers 10.80.0.2;
  # DNS-сервер клиента
  option domain-name-servers 10.80.0.2;
  # срок аренды
  default-lease-time 3600;
  # максимальное время
  max-lease-time 10800;
# конец подсети
}
```

<!-- file: /etc/default/isc-dhcp-server -->
```sh
# интерфейс IPv4, на котором слушает DHCP
INTERFACESv4="enp0s8"
# IPv6 не используется
INTERFACESv6=""
```

```bash
sudo nano /etc/dhcp/dhcpd.conf                   # изменить конфигурацию DHCP
sudo nano /etc/default/isc-dhcp-server           # выберите интерфейс службы DHCP
sudo dhcpd -t -cf /etc/dhcp/dhcpd.conf           # проверьте синтаксис DHCP
sudo systemctl restart isc-dhcp-server           # перезапустить DHCP
sudo systemctl enable isc-dhcp-server            # включить автозапуск DHCP
```

## 4. WWW Apache

<!-- file: /etc/apache2/sites-available/010-www.conf -->
```apache
# сайт на порту 80
<VirtualHost *:80>
    # каталог веб-сайта
    DocumentRoot /www
    # правила каталога
    <Directory /www>
        # разрешить чтение всем клиентам
        Require all granted
    # конец каталога
    </Directory>
# конец VirtualHost
</VirtualHost>
```

```bash
sudo mkdir /www                                  # создать каталог сайта
printf '<h1>INF.02</h1>\n' | sudo tee /www/index.html  # создать простую тестовую страницу
sudo nano /etc/apache2/sites-available/010-www.conf  # изменить определение сайта
sudo a2ensite 010-www                            # включить сайт
sudo a2dissite 000-default                       # отключить сайт по умолчанию
sudo apache2ctl -t                               # проверьте синтаксис Apache
sudo systemctl reload apache2                    # перезагрузить Apache без разрыва соединений
curl -s http://localhost/                        # загрузить страницу для проверки
```

## 5. Пользователи, группы, права

```bash
sudo useradd -m -s /bin/bash jkowalski           # создать пользователя с домашним каталогом и оболочкой bash
sudo passwd jkowalski                            # установить пароль пользователя
sudo groupadd -g 1111 informatycy                # создать группу с GID 1111
sudo usermod -aG informatycy jkowalski           # добавить пользователя в дополнительную группу
sudo chmod 770 /home/publiczny                   # установите rwx для владельца и группы
sudo chown jkowalski:informatycy /home/publiczny # установить владельца и группу
stat -c %a /home/publiczny                       # показать разрешения в цифрах
```

Права в восьмеричной записи: `r=4`, `w=2`, `x=1`; порядок `właściciel-grupa-inni`. В каталог без `x` войти нельзя.

## 6. Диск и монтирование

<!-- file: /etc/fstab -->
```fstab
# устройство  точка-монтирования  тип  опции  dump  pass
/dev/sdb1 /dane ext4 defaults 0 2
```

```bash
sudo fdisk -l /dev/sdb                           # показать разделы диска SDB
printf 'g\nn\n1\n\n\nw\n' | sudo fdisk /dev/sdb  # создать GPT и один раздел на весь диск
sudo mkfs.ext4 /dev/sdb1                         # отформатируйте раздел как ext4
sudo mkdir /dane                                 # создать точку монтирования
sudo mount /dev/sdb1 /dane                       # смонтировать раздел сейчас
sudo nano /etc/fstab                             # добавить постоянное монтирование
sudo findmnt --verify                            # проверьте fstab
sudo umount /dane                                # размонтировать в качестве теста
sudo mount -a                                    # смонтировать все из fstab
df -hT /dane                                     # проверьте файловую систему и место
```

## 7. Службы, cron, журналы

```bash
sudo systemctl restart ssh                       # перезапустите службу SSH
sudo systemctl enable --now cron                 # включите и запустите cron
systemctl is-active cron                         # проверьте, работает ли cron
printf '30 2 * * 1 root /sbin/reboot\n' | sudo tee /etc/cron.d/reboot-test  # добавить отдельную задачу root, не удаляя crontab
sudo cat /etc/cron.d/reboot-test                 # проверить содержимое файла задания
sudo journalctl -u ssh -n 20                     # показать последние журналы SSH
```

## 8. Samba

<!-- file: /etc/samba/smb.conf -->
```ini
# глобальный раздел
[global]
# рабочая группа
workgroup = WORKGROUP
# роль сервера
server role = standalone server
# ресурс publiczny
[publiczny]
# путь к каталогу
path = /home/publiczny
# видно в сети
browseable = yes
# разрешить запись
read only = no
# доступ только для egzamin
valid users = egzamin
```

```bash
sudo apt install samba                           # установить Samba
sudo useradd -m -s /bin/bash egzamin             # создать пользователя Linux egzamin
sudo mkdir /home/publiczny                       # создать каталог ресурсов
sudo chown egzamin:egzamin /home/publiczny       # установить владельца ресурса
sudo chmod 770 /home/publiczny                   # установить права на ресурсы
sudo nano /etc/samba/smb.conf                    # изменить конфигурацию Samba
sudo testparm -s                                 # проверить конфигурацию Samba
sudo smbpasswd -a egzamin                        # установить отдельный пароль SMB
sudo systemctl restart smbd nmbd                 # перезапустить службы Samba
```

## 9. SSH

<!-- file: /etc/ssh/sshd_config -->
```sshconfig
# порт сервера
Port 2222
# запретить вход root
PermitRootLogin no
# разрешить пароли
PasswordAuthentication yes
# разрешить только пользователю administrator
AllowUsers administrator
```

```bash
sudo apt install openssh-server                  # установить SSH-сервер
sudo nano /etc/ssh/sshd_config                   # изменить конфигурацию SSH
sudo systemctl restart ssh                       # применить конфигурацию SSH
ss -tln                                          # проверьте порт прослушивания
ssh -p 2222 administrator@localhost hostname     # выполнить тестовую команду через SSH
```

## 10. Скрипты

<!-- file: /home/administrator/skrypty_admina/konta.sh -->
```bash-file
#!/bin/bash                                      # интерпретатор bash
for i in {1..5}                                  # повторять 1..5
do                                               # начало цикла
  useradd -m -d /home/${2}${i} -s /bin/bash ${1}${i}  # создать аккаунт по параметрам
done                                             # конец цикла
```

```bash
mkdir ~/skrypty_admina                           # создать каталог скриптов
nano ~/skrypty_admina/konta.sh                   # создать скрипт konta.sh
chmod 710 ~/skrypty_admina/konta.sh              # предоставить необходимые разрешения 710
cd ~/skrypty_admina                              # перейти в каталог скриптов
sudo ./konta.sh uczen 3TI                        # запустить скрипт с параметрами uczen и 3TI
tail -5 /etc/passwd                              # проверьте созданные вами аккаунты
```

## Самые частые тексты ошибок

| Текст из симулятора | Быстрое исправление |
|---|---|
| `command not found` | установите пакет или исправьте опечатку |
| `Permission denied` | добавьте `sudo` или исправьте `chmod`/`chown` |
| `No such file or directory` | проверьте путь с помощью `ls` и `pwd` |
| `invalid option` | проверьте минус и букву опции |
| `Incorrect indentation` | в YAML используйте пробелы, а не табуляции |
| `Syntax error on line ...` | в Apache исправьте указанный номер строки |
| `bad minute` / `errors in crontab file` | исправить пять временных полей cron |
| `you must specify a filesystem type` | добавьте `-t ext4` или тип в записи fstab |
| `must be superuser` | запустить с `sudo` |

## Как проверить перед сдачей снимков

```bash
ip -br address                                   # показать адреса IP
ip route show                                    # показать шлюз и маршруты
systemctl is-active ssh cron apache2             # показать состояние ключевых служб
ls -l /home                                      # показать каталоги и права
sudo crontab -l                                  # показать задания cron
df -hT                                           # показать смонтированные файловые системы
```

На снимке экрана должны быть показаны **команда и результат**. Если результат длинный, используйте `-br`, `-n`, `tail` или `grep`, но не скрывайте саму команду.
