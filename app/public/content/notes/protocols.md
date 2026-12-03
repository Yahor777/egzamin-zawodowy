# Сетевые модели и протоколы (Modele sieciowe i protokoły)

## Модель OSI (model ISO/OSI)
**Простыми словами.** OSI делит передачу на 7 уровней — так проще локализовать поломку.

Разработана **ISO** (International Organization for Standardization); 7 уровней (warstw). Протокол (protokół) — набор правил передачи информации.

### Уровни, PDU и устройства
| № | Уровень (warstwa) | PDU (jednostka danych) | Устройства |
|---|---|---|---|
| 7 | Прикладной (aplikacji) | данные (dane) | шлюз прикладной, прокси |
| 6 | Представления (prezentacji) | данные | — |
| 5 | Сеансовый (sesji) | данные | — |
| 4 | Транспортный (transportowa) | **сегмент** (segment) / датаграмма UDP | — |
| 3 | Сетевой (sieciowa) | **пакет** (pakiet) | **маршрутизатор (ruter)**, коммутатор L3 |
| 2 | Канальный (łącza danych) | **кадр** (ramka) | **коммутатор (przełącznik)**, **мост (most)**, сетевая карта, AP |
| 1 | Физический (fizyczna) | **бит** | **концентратор (hub)**, повторитель (wzmacniak/regenerator), кабели, модем |

Уровень устройства — до чего оно «читает»: hub — сигналы (1), коммутатор — MAC (2), роутер — IP (3).

### Протоколы и примеры по уровням
- **7 Прикладной:** HTTP(S), FTP, SMTP, POP3, IMAP, DNS, DHCP, SNMP, SSH, Telnet, RDP.
- **6 Представления:** кодирование, шифрование, сжатие (JPEG, ASCII, TLS частично).
- **5 Сеансовый:** управление сеансом (NetBIOS, RPC).
- **4 Транспортный:** **TCP, UDP**; порты, сегменты.
- **3 Сетевой:** **IP**, ICMP, IGMP, ARP*, IPsec, RIP/OSPF; путь между сетями.
- **2 Канальный:** Ethernet 802.3, Wi‑Fi 802.11, PPP; **MAC**, подуровни **LLC** и **MAC**; доставка внутри сети.
- **1 Физический:** сигналы, разъёмы, кодирование линии.

\* ARP связывает уровни 3 и 2 (IP → MAC).

### Инкапсуляция
- **Инкапсуляция (enkapsulacja)** — добавление заголовков уровней при движении вниз; декапсуляция — снятие при приёме.
- Заголовок кадра 802.3 — **MAC-адреса**; контроль ошибок — **CRC** (поле FCS).
- Мнемоника снизу вверх: «Please Do Not Throw Sausage Pizza Away» (Physical, Data link, Network, Transport, Session, Presentation, Application).

### Разбор: на каком уровне работает устройство
«Читает MAC, пересылает кадры» → коммутатор, 2; «путь по IP» → роутер, 3; «повторяет сигнал на все порты» → hub, 1.

**Ловушки на экзамене**
- Обычный коммутатор — уровень 2; уровень 3 — только «коммутатор L3».
- Hub — уровень 1: не знает MAC, шлёт всё во все порты.
- Пакет — 3, кадр — 2, сегмент — 4.
- CRC/FCS — проверка ошибок кадра (2), не шифрование.

**Проверь себя**
1. PDU канального уровня?
<details><summary>Ответ</summary>Кадр (ramka).</details>

2. Уровень OSI маршрутизатора?
<details><summary>Ответ</summary>3 — сетевой (sieciowa).</details>

3. Что такое инкапсуляция?
<details><summary>Ответ</summary>Добавление заголовка каждого уровня к данным при передаче вниз.</details>

## Модель TCP/IP (DoD)
**Простыми словами.** Рабочая модель Интернета (DoD) из 4 уровней: OSI 5–7 → прикладной, 1–2 → доступ к сети.

| TCP/IP | Соответствует OSI | Протоколы |
|---|---|---|
| Прикладной (aplikacji) | 5–7 | DNS, HTTP, FTP, SMTP, DHCP, SNMP, SSH |
| Транспортный (transportowa) | 4 | TCP, UDP |
| Интернета (Internetu / sieciowa) | 3 | **IP, ICMP, IGMP**, (банк: также **RIP**) |
| Доступа к сети (dostępu do sieci) | 1–2 | Ethernet, Wi‑Fi, ARP |

Пары из банка: «DNS – warstwa aplikacji», «ICMP – warstwa Internetu», «IGMP – warstwa Internetu», «RIP – warstwa internetu». Открытие страницы: **HTTP, TCP, IP**.

### Разбор: к какому уровню TCP/IP относится протокол
Служба (DNS, HTTP, FTP) → прикладной; TCP/UDP → транспортный; IP, ICMP, IGMP, RIP → Интернета; Ethernet, Wi‑Fi, ARP → доступа к сети.

**Ловушки на экзамене**
- Уровней представления и сеансового нет — они в прикладном.
- ICMP — уровень Интернета, не транспортный.
- RIP по банку — «warstwa internetu».

**Проверь себя**
1. Уровень TCP/IP для IGMP?
<details><summary>Ответ</summary>Интернета (warstwa Internetu).</details>

2. Три протокола при открытии страницы?
<details><summary>Ответ</summary>HTTP, TCP, IP.</details>

## TCP vs UDP
**Простыми словами.** TCP гарантирует доставку с подтверждениями; UDP быстрее, но без гарантий.

| | TCP (Transmission Control Protocol) | UDP (User Datagram Protocol) |
|---|---|---|
| Соединение | **с установлением соединения (połączeniowy)** | **без соединения (bezpołączeniowy)** |
| Надёжность | подтверждения ACK, повторы, порядок | нет гарантий доставки |
| Механизмы | **sequence number, acknowledgment number**, окно, флаги SYN/ACK/FIN/RST/PSH/URG | только порты, длина, **контрольная сумма (suma kontrolna)** |
| Скорость | медленнее, заголовок 20 B | быстрее, заголовок 8 B |
| Примеры | HTTP, FTP, SMTP, SSH, POP3, IMAP, RDP | DNS-запросы, DHCP, TFTP, SNMP, NTP, VoIP/RTP, стриминг |

### Как TCP обеспечивает надёжность
- Тройное рукопожатие (three-way handshake): **SYN → SYN-ACK → ACK**.
- Sequence number — порядок сборки; acknowledgment number — «получил всё до этого номера»; флаг **ACK** — подтверждение. Сегментация — транспортный уровень.
- UDP: порт источника, порт назначения, длина, **контрольная сумма** — только обнаруживает порчу, без повтора.

### Разбор: TCP или UDP
Файл без ошибок, терминал SSH → TCP; видеозвонок/VoIP, короткий запрос DNS → UDP. Потеря недопустима → TCP, задержка недопустима → UDP.

**Ловушки на экзамене**
- Контрольная сумма есть и в UDP; признак TCP — sequence/acknowledgment number и ACK.
- UDP не «с ошибками» — просто не проверяет доставку.
- Рукопожатие: SYN → SYN-ACK → ACK.

**Проверь себя**
1. Какой транспортный протокол использует номера последовательности?
<details><summary>Ответ</summary>TCP.</details>

2. Поля заголовка UDP?
<details><summary>Ответ</summary>Порт источника, порт назначения, длина, контрольная сумма.</details>

3. Второй шаг рукопожатия?
<details><summary>Ответ</summary>SYN-ACK.</details>

## Хорошо известные порты (porty dobrze znane, 0–1023)
**Простыми словами.** Порт выбирает программу на сервере; у стандартных служб он фиксирован.

| Порт | Протокол | Транспорт | Назначение |
|---|---|---|---|
| **20** | FTP-data | TCP | передача данных FTP |
| **21** | FTP | TCP | **команды (sterowanie)** FTP |
| **22** | SSH / SFTP / SCP | TCP | шифрованный терминал |
| **23** | Telnet | TCP | нешифрованный терминал |
| **25** | SMTP | TCP | отправка почты (587 submission, 465 SMTPS) |
| **53** | DNS | UDP/TCP | имена → IP |
| **67/68** | DHCP (сервер/клиент) | UDP | автоконфигурация |
| 69 | TFTP | UDP | простая передача файлов |
| **80** | HTTP | TCP | WWW |
| **110** | POP3 | TCP | приём почты (995 POP3S) |
| 123 | NTP | UDP | синхронизация времени |
| 137–139 | NetBIOS | UDP/TCP | имена Windows |
| **143** | IMAP | TCP | приём почты (993 IMAPS) |
| **161/162** | SNMP / SNMP trap | UDP | управление устройствами |
| 389 / 636 | LDAP / LDAPS | TCP | каталог |
| **443** | HTTPS | TCP | WWW шифрованный (TLS) |
| 445 | SMB/CIFS | TCP | общие файлы Windows |
| 1194 | OpenVPN | UDP | VPN |
| 1723 | PPTP | TCP | VPN |
| 1812/1813 | RADIUS | UDP | аутентификация |
| 3306 | MySQL | TCP | БД |
| **3389** | **RDP** | TCP | удалённый рабочий стол Windows |
| 5060 | SIP | UDP/TCP | VoIP сигнализация |
| 5900 | VNC | TCP | удалённый экран |
| 8080 | HTTP-alt | TCP | прокси/альтернативный WWW |

«S» — шифрованная версия с другим портом: HTTP 80 → HTTPS 443, POP3 110 → POP3S 995, IMAP 143 → IMAPS 993.

### Порт в адресе и в настройках
- `http://www.adres_serwera.pl:22` — **порт, отличный от стандартного** для услуги. Без порта браузер берёт 80 (http) / 443 (https); Apache `Listen 8012` → `http://localhost:8012`.
- Блокировать/пропускать FTP — порты **20 и 21**.

### Разбор: какой порт открыть
«Pulpit zdalny» снаружи → RDP, TCP 3389; почтовый сервер принимает письма от серверов → SMTP, TCP 25; FTP через firewall → TCP 20 и 21.

**Ловушки на экзамене**
- 21 — команды FTP, 20 — данные.
- 22 — SSH (шифрует), 23 — Telnet (нет).
- DHCP: 67 — сервер, 68 — клиент, оба UDP.
- 110 — POP3, 143 — IMAP, 25 — SMTP.

**Проверь себя**
1. Порт HTTPS?
<details><summary>Ответ</summary>TCP 443.</details>

2. Что значит `:22` в `http://www.adres_serwera.pl:22`?
<details><summary>Ответ</summary>Порт, отличный от стандартного для HTTP.</details>

3. Порты SNMP?
<details><summary>Ответ</summary>UDP 161 (запросы) и 162 (trap).</details>

## DNS (Domain Name System)
**Простыми словами.** DNS переводит имена в IP-адреса.

### Что делает DNS
- Имена (nazw domenowych, mnemonicznych) → IP; порт 53; сервер в Linux — **BIND** (named).

### Записи
| Запись (rekord) | Назначение |
|---|---|
| **A** / **AAAA** | имя → IPv4 (32 бита) / IPv6 |
| **CNAME** | псевдоним (alias) для записи A |
| **MX** | почтовый сервер домена |
| **NS** | сервер имён; создаётся **автоматически** с зоной прямого просмотра (Windows Server) вместе с SOA |
| **PTR** | IP → имя (зона обратного просмотра, strefa wyszukiwania wstecznego) |
| **SOA** / SRV | начало полномочий зоны / службы (AD) |

### Зоны и Active Directory
- Зона прямого просмотра (strefa wyszukiwania do przodu): имя → IP, проверка `nslookup host.domena.com`; обратная — «чей это IP?» (PTR).
- Active Directory **требует DNS**: у клиента домена DNS = IP контроллера домена.

### Команды Windows
- `ipconfig /displaydns` — кэш DNS; `/flushdns` — очистить; `/registerdns` — обновить аренду DHCP и перерегистрировать имена в DNS.

### Разбор: какая запись нужна
www → тот же сервер, что firma.pl → CNAME; почта @firma.pl → MX; имя → 2001:db8::10 → AAAA; 192.168.1.10 → имя → PTR (обратная зона).

**Ловушки на экзамене**
- A — IPv4, AAAA — IPv6.
- PTR — в **обратной** зоне.
- NS (и SOA) создаются с зоной; A и MX — вручную.
- DNS клиента домена — контроллер домена, не публичный DNS.

**Проверь себя**
1. Запись почтового сервера?
<details><summary>Ответ</summary>MX.</details>

2. Запись, создаваемая автоматически с прямой зоной?
<details><summary>Ответ</summary>NS (вместе с SOA).</details>

3. Очистить кэш DNS в Windows?
<details><summary>Ответ</summary>ipconfig /flushdns.</details>

## DHCP (Dynamic Host Configuration Protocol)
**Простыми словами.** DHCP автоматически выдаёт сетевые настройки.

- UDP 67 (сервер) / 68 (клиент); IP, маска, шлюз, DNS, время аренды.
- **DORA**: **D**iscover (клиент, broadcast) → **O**ffer (сервер) → **R**equest (клиент) → **A**cknowledge (сервер, DHCPACK).
- Область/пул (zakres, scope), исключения (wykluczenia), **резервирование по MAC (zastrzeżenie)**, аренда (dzierżawa), опции (brama, DNS).

### Windows Server и Linux
- Windows Server: роль «Serwer DHCP»; красная стрелка на области — **область неактивна**, адреса не выдаются, пока не активируешь.
- Linux: `sudo apt-get install isc-dhcp-server`, конфиг `dhcpd.conf` (`range 176.16.20.50 176.16.20.250;`).
- Проверка: `ipconfig /release` + `ipconfig /renew`.

### Разбор: порядок DORA
1 Discover (клиент, broadcast) → 2 Offer (сервер предлагает) → 3 Request (клиент просит) → 4 Ack (сервер подтверждает).

**Ловушки на экзамене**
- DHCP — UDP, не TCP.
- Последний шаг — DHCPACK от сервера.
- Красная стрелка вниз — область не активна, а не «сервер выключен».

**Проверь себя**
1. Первое сообщение клиента?
<details><summary>Ответ</summary>Discover (broadcast).</details>

2. Порты DHCP?
<details><summary>Ответ</summary>UDP 67 (сервер) и 68 (клиент).</details>

## HTTP / HTTPS
**Простыми словами.** HTTP передаёт страницы; HTTPS — тот же HTTP внутри TLS.

- HTTP (Hypertext Transfer Protocol) — гипертекст, порт 80; сервер WWW (Apache, IIS, nginx).
- HTTPS — HTTP поверх **TLS/SSL**, порт **443**, шифрование.
- Коды: 200 OK, 301/302 перенаправление, 400 Bad Request, 401 Unauthorized, **403 Forbidden — нет прав к ресурсу**, 404 Not Found, 500 ошибка сервера. 2xx — успех, 3xx — «иди в другое место», 4xx — ошибка клиента, 5xx — сервера.

### Разбор: что значит код
Страница переехала → 301; нет файла → 404; файл есть, доступа нет → 403; сломался скрипт на сервере → 500.

**Ловушки на экзамене**
- 401 — «не вошёл», 403 — «вошёл, но нельзя».
- HTTPS — HTTP внутри TLS, не другой протокол.

**Проверь себя**
1. Код «нет прав к ресурсу»?
<details><summary>Ответ</summary>403 Forbidden.</details>

2. Порт HTTPS по умолчанию?
<details><summary>Ответ</summary>443.</details>

## FTP, TFTP, FTPS, SFTP
**Простыми словами.** FTP передаёт файлы по двум каналам: команды (21) и данные (20).

- FTP (File Transfer Protocol) — клиент-сервер, порты **21 (команды)** и **20 (данные)**; режимы **активный и пассивный** (канал данных открывает сервер / клиент). Адрес `ftp://ftp.nazwa.pl/`.
- Анонимно нельзя, с логином можно → **отключена анонимная аутентификация**.
- Windows Server: FTP — в роли **Serwer sieci Web (IIS)**.
- **TFTP** — без соединения (UDP 69), без аутентификации (например, прошивка коммутатора).
- **FTPS** — FTP + SSL/TLS; **SFTP** — передача файлов поверх SSH (порт 22).

### Разбор: какой протокол выбрать
Через SSH (22) → SFTP; FTP + сертификат TLS → FTPS; без логина, по UDP → TFTP.

**Ловушки на экзамене**
- SFTP — через SSH; «FTP + SSL/TLS» — FTPS.
- FTP на Windows Server — в роли IIS, не «Serwer plików».
- TFTP — UDP, FTP — TCP.

**Проверь себя**
1. Анонимно на FTP нельзя, с логином можно. Почему?
<details><summary>Ответ</summary>Отключена анонимная аутентификация.</details>

2. Передача файлов поверх SSH?
<details><summary>Ответ</summary>SFTP.</details>

## Почта: SMTP, POP3, IMAP
**Простыми словами.** SMTP отправляет почту; POP3 и IMAP принимают (IMAP оставляет письма на сервере).

- **SMTP** (Simple Mail Transfer Protocol, 25) — **отправка** и пересылка между серверами.
- **POP3** (Post Office Protocol, 110) — **приём**: загружает письма (обычно удаляет с сервера).
- **IMAP** (143) — приём с синхронизацией (одинаково на телефоне и ПК); сначала **только заголовки**, тело и вложения — при открытии.

### Разбор: какой протокол
Отправить → SMTP; скачать и удалить с сервера → POP3; синхронно на устройствах, сначала заголовки → IMAP.

**Ловушки на экзамене**
- SMTP только отправляет и пересылает.
- «Сначала заголовки» — IMAP.

**Проверь себя**
1. Протокол отправки почты?
<details><summary>Ответ</summary>SMTP (порт 25).</details>

2. Порт POP3?
<details><summary>Ответ</summary>110.</details>

## Удалённый доступ: SSH, Telnet, RDP, VNC
**Простыми словами.** SSH/Telnet — удалённый терминал, RDP/VNC — удалённый рабочий стол; SSH шифрует, Telnet нет.

- **SSH** (Secure Shell, 22) — **шифрованный** терминал; семейство SSH, SCP, SFTP.
- **Telnet** (23) — терминал **без шифрования**, пароль открытым текстом.
- **RDP** (Remote Desktop Protocol, 3389) — Pulpit zdalny Windows.
- **VNC** (RealVNC, TightVNC) — любая ОС; нужен **IP-адрес** и порт (5900).

### Разбор: что выбрать
Безопасно настроить Linux-сервер → SSH; рабочий стол Windows → RDP; рабочий стол любой ОС → VNC.

**Ловушки на экзамене**
- «Безопасный» доступ — SSH, не Telnet.
- RDP — 3389, не 3306 (MySQL).

**Проверь себя**
1. Шифрующий протокол удалённого терминала?
<details><summary>Ответ</summary>SSH (порт 22).</details>

2. Что нужно для подключения VNC?
<details><summary>Ответ</summary>IP-адрес компьютера (и порт, обычно 5900).</details>

## Служебные протоколы
**Простыми словами.** Поддерживают работу сети: ARP, ICMP, NTP, SNMP.

### ARP, ICMP, IGMP
- **ARP** (Address Resolution Protocol) — **IP → MAC** (48 бит); `arp -a` — таблица ARP. **RARP** — MAC → IP.
- **ICMP** (Internet Control Message Protocol) — контроль и ошибки IP; **ping**, tracert. TTL уменьшается роутером на 1; TTL = 0 → пакет отброшен + ICMP Time Exceeded (так работает tracert).
- **IGMP** — хосты сообщают роутеру о вступлении/выходе из **группы multicast**.

### Управление и время
- **SNMP** (Simple Network Management Protocol, UDP 161/162) — мониторинг и конфигурация; менеджер ↔ агент, база **MIB**; **trap** — агент сам сообщает о событии; SNMPv3 — с шифрованием; MRTG — графики трафика.
- **NTP** (123) — **синхронизация времени** (логи, вход в домен).

### Каталоги и аутентификация
- **LDAP** (389) — службы каталогов (AD, OpenLDAP): `cn`, **`sn` — фамилия (nazwisko)**, `givenName` — имя, `ou`, `dc` — компонент домена, `uid`.
- **RADIUS** — централизованная аутентификация (WPA2-Enterprise, 802.1X): каждый со своим логином.

### Файлы, голос и прочее
- **SMB** (Server Message Block) — общие файлы/принтеры; в Linux — **Samba** (smbd, smb.conf). NFS — Unix. **NetBEUI** — только сети Microsoft.
- **SIP** (Session Initiation Protocol) — установление сеансов **VoIP**; RTP — голос; PSTN-телефон → **шлюз VoIP (bramka VoIP)**.
- **QoS** (Quality of Service) — приоритизация трафика (VoIP выше).
- IRC — чат; BitTorrent — P2P; X.25 — старая пакетная сеть ≤ 2 Мбит/с; **IETF** публикует **RFC**.

### Разбор: какой протокол
MAC по IP → ARP; ping, tracert → ICMP; вступить в группу multicast → IGMP; устройство само шлёт тревогу → SNMP trap; выровнять часы → NTP.

**Ловушки на экзамене**
- ARP: IP → MAC; RARP: MAC → IP.
- ping — ICMP, не TCP/UDP.
- IGMP — multicast, не DNS/nslookup.
- LDAP `sn` — фамилия, не «serial number».

**Проверь себя**
1. Команда таблицы ARP?
<details><summary>Ответ</summary>arp -a.</details>

2. Что делает роутер с пакетом при TTL = 0?
<details><summary>Ответ</summary>Отбрасывает и шлёт отправителю ICMP Time Exceeded.</details>

3. База данных SNMP?
<details><summary>Ответ</summary>MIB.</details>

## VPN (Virtual Private Network)
**Простыми словами.** Зашифрованный туннель через публичную сеть.

- Защищённый **туннель (tunelowanie)** через публичную сеть; узлы прозрачны для пакетов.
- **site-to-site** (сеть-сеть, два офиса постоянно), **remote access / client-to-site** (сотрудник с ноутбука).
- **PPTP** (аутентификация по незащищённому каналу, затем шифрование; инкапсуляция IP), L2TP/IPsec, SSTP, IKEv2, OpenVPN, WireGuard. **SNMP — не VPN-протокол**.

### Разбор: какой вид VPN
Два офиса постоянно → site-to-site; сотрудник из дома → remote access (client-to-site).

**Ловушки на экзамене**
- SNMP в списке «протоколы VPN» — лишний (управление устройствами).
- PPTP аутентифицирует по незащищённому каналу — слабый.

**Проверь себя**
1. VPN, соединяющий две сети?
<details><summary>Ответ</summary>Site-to-site.</details>

2. Не VPN: PPTP, L2TP, SNMP, OpenVPN?
<details><summary>Ответ</summary>SNMP.</details>

## Маршрутизация (routing, trasowanie)
**Простыми словами.** Выбор пути пакета; маршруты статические или динамические.

- Статическая (вручную) — проще и безопаснее в малой сети; динамическая сама перестраивает пути.
- IGP — внутри автономной системы (AS, сеть под одним управлением); EGP — между AS.

| Протокол | Тип | Метрика | Примечание |
|---|---|---|---|
| **RIP** (Routing Information Protocol) | IGP, **вектор расстояний (distance vector)** | число переходов (hop count), макс. 15 | вся таблица соседям каждые 30 с, UDP 520 |
| **OSPF** (Open Shortest Path First) | IGP, **состояние канала (link-state)** | стоимость (cost) | алгоритм Дейкстры, области (area 0) |
| **EIGRP** | IGP, гибридный (Cisco) | пропускная способность+задержка | быстрая сходимость |
| **BGP** (Border Gateway Protocol) | **EGP**, вектор путей | атрибуты пути | связывает **провайдеров/автономные системы** в Интернете |

- Коды Cisco: **C** — connected, **S** — static, **R — RIP**, **O — OSPF**, **D — EIGRP**, **B — BGP**.

### Разбор: какой протокол по описанию
«Число переходов, максимум 15» → RIP; «Дейкстра, area 0» → OSPF; «между провайдерами» → BGP; код «D» → EIGRP.

**Ловушки на экзамене**
- RIP — вектор расстояний, OSPF — состояние канала.
- BGP — внешний (EGP).
- D — EIGRP, не «default» и не «DHCP».

**Проверь себя**
1. Метрика RIP?
<details><summary>Ответ</summary>Число переходов (hop count), максимум 15.</details>

2. Протокол между автономными системами?
<details><summary>Ответ</summary>BGP.</details>

3. Буква O в таблице Cisco?
<details><summary>Ответ</summary>Маршрут по OSPF.</details>

## Расчёты передачи
**Простыми словами.** Скорость — в битах, файлы — в байтах: байты × 8 = биты.

- 1 байт = 8 бит; время = размер в битах / скорость.

### Разбор по шагам
- 2 MB при 4 Mb/s: 2·8 = 16 Mb → 16/4 = **4 s**.
- 8 Mb/s × 6 s = 48 Mb → 48 / 8 = **6 MB**.

**Ловушки на экзамене**
- Без ×8 ответ в 8 раз меньше (0,5 s вместо 4 s).
- 4 Mb/s ≠ 4 MB/s.

**Проверь себя**
1. 10 MB при 20 Mb/s — секунд?
<details><summary>Ответ</summary>10 · 8 = 80 Mb; 80 / 20 = 4 s.</details>

2. MB за 10 s при 16 Mb/s?
<details><summary>Ответ</summary>160 Mb / 8 = 20 MB.</details>

## Частые ловушки на экзамене
**Простыми словами.** Пары, которые путают чаще всего.

- FTP: **21 = команды**, **20 = данные**; блокировать оба.
- POP3, IMAP — **приём**; SMTP — **отправка**; «сначала заголовки» = **IMAP**.
- TCP — соединение и подтверждения; UDP — без них.
- Сетевой → **пакет**, канальный → **кадр**, транспортный → **сегмент**.
- ping — **ICMP**.
- CNAME = псевдоним; A = IPv4; AAAA = IPv6; MX = почта; NS — автоматически.
- SSH шифрует, Telnet нет; RDP = 3389.
- RIP = вектор расстояний, OSPF = состояние канала, BGP = между провайдерами.
- SNMP — не VPN; IGMP — multicast, не nslookup.
- ARP: IP → MAC; RARP: MAC → IP.

**Проверь себя**
1. Порты для блокировки FTP?
<details><summary>Ответ</summary>20 и 21.</details>

2. Протокол ping?
<details><summary>Ответ</summary>ICMP.</details>

3. PDU транспортного уровня?
<details><summary>Ответ</summary>Сегмент.</details>
