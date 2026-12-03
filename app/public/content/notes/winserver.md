# Windows Server: роли и службы (Windows Server)

Пошаговые инструкции для симулятора: [роли](#/doc/winserver-roles), [домен](#/doc/winserver-domain), [GPO](#/doc/winserver-gpo), [DHCP](#/doc/winserver-dhcp), [IIS](#/doc/winserver-iis), [FTP](#/doc/winserver-ftp), [общие папки](#/doc/winserver-shares), [печать](#/doc/winserver-print), [routing](#/doc/winserver-rras), [VPN](#/doc/winserver-vpn).

## Роли и компоненты (role i funkcje)

#### Простыми словами

Роль (rola) — «профессия» сервера: DHCP, AD DS, IIS…; компоненты (funkcje) — мелкие дополнения. Ставится в **Menedżer serwera (Server Manager)** → Dodaj role i funkcje (или `Install-WindowsFeature`). Практика: [роли](#/doc/winserver-roles).

#### Факты и почему так

| Роль | Назначение |
|---|---|
| **Usługi domenowe Active Directory (AD DS)** | учётки пользователей/компьютеров; **централизованное управление тождествами и правами**; сервер = **kontroler domeny** (2012, 2016, 2019, 2022) |
| **Serwer DNS** | имена → IP; **обязателен для AD** |
| **Serwer DHCP** | централизованная раздача IP и параметров |
| **Serwer sieci Web (IIS)** | WWW (HTTP/HTTPS) и **FTP** (FTP — часть IIS) |
| Usługi plików i magazynowania | общие папки, DFS, **FSRM**, дедупликация |
| Usługi drukowania i zarządzania dokumentami | serwer wydruku |
| **Hyper-V** | **виртуализация** |
| **Usługi wdrażania systemu Windows (WDS)** | **сетевая/удалённая установка ОС** (PXE) |
| Usługi WSUS | централизованные обновления Windows |
| **Dostęp zdalny / Usługi zasad i dostępu sieciowego** | **routing**, NAT, VPN, RADIUS (NPS) — Интернет клиентам |
| Usługi pulpitu zdalnego (RDS) | терминальный доступ (**RDP, порт 3389**, `mstsc`) |
| Usługi certyfikatów AD (AD CS) | PKI, сертификаты |
| Usługi federacyjne AD (AD FS) | SSO между организациями |
| AD LDS / AD RMS | облегчённый каталог / права на документы |
| Kopia zapasowa systemu Windows Server | резервное копирование (компонент) |

- «Centralne zarządzanie kontami/domena/kontroler» → AD DS; «nazwy na adresy» → DNS; «adresy IP» → DHCP; «strona/serwer FTP» → IIS (отдельной роли FTP нет); «instalacja przez sieć» → WDS; «aktualizacje» → WSUS; «routing/NAT/VPN» → Dostęp zdalny; «pulpit dla wielu» → RDS.
- **CAL** — лицензия доступа клиентов (na użytkownika lub urządzenie). Редакции: Essentials, Standard, Datacenter; **Server Core** — без GUI.
- **ISA Server / TMG** — старый firewall/прокси Microsoft. **AppLocker** — **правила разрешения/запрета запуска приложений** (через GPO).

#### Пример по шагам: установка роли DHCP

1. Menedżer serwera → Zarządzaj → Dodaj role i funkcje → «Instalacja oparta na rolach» → этот сервер.
2. Галочка «Serwer DHCP» → «Dodaj funkcje» → Zainstaluj.
3. Жёлтый флажок → «Ukończ konfigurację DHCP» (авторизация в AD).

PowerShell (`` ` `` — перенос строки):

```
Install-WindowsFeature DHCP `
  -IncludeManagementTools
```

`-IncludeManagementTools` — и консоль управления, иначе роль без окна настройки.

#### Ловушки на экзамене

- Сервер FTP — **IIS (Serwer sieci Web)**, не «Usługi plików».
- Установка ОС по сети — **WDS**, не WSUS.
- Маршрутизация/NAT — **Dostęp zdalny (RRAS)**, не DHCP и не DNS.
- CAL — на **доступ клиента к серверу**, не на Windows Server.
- AppLocker — запуск программ, не блокировка учётки.

#### Проверь себя

1. Роль для раздачи адресов IP?
2. Роль для выхода клиентов в Интернет (NAT)?
3. Через какую роль сайт FTP?

<details><summary>Ответ</summary>

1. Serwer DHCP.
2. Dostęp zdalny (RRAS).
3. Serwer sieci Web (IIS).

</details>

## Active Directory (AD DS)

#### Простыми словами

Все учётки фирмы на одном сервере — kontroler domeny: вход на любом ПК домена одним логином. Практика: [домен](#/doc/winserver-domain).

#### Факты и почему так

| Понятие | Польск. | Суть |
|---|---|---|
| Домен | domena | граница администрирования (`firma.local`) |
| Дерево | drzewo | домены с общим пространством имён |
| **Лес** | **las** | одно+ деревьев; **минимум одно drzewo domeny (один домен)** |
| **OU** | jednostka organizacyjna | контейнер (`Księgowość`, `Uczniowie`); к нему привязывают GPO, делегируют права |
| Сайт | lokacja | физическое место (podsieci), репликация |
| **Kontroler domeny (DC)** | | хранит **базу AD (NTDS.dit)** — доменные учётки |
| Wykaz globalny (GC) | Global Catalog | частичная копия всех объектов леса |
| Role FSMO | | 5 ролей мастеров операций (по одному DC) |

- AD DS требует **DNS** (записи SRV); у клиента **DNS = адрес DC** (напр. 10.0.0.1) — иначе не найдёт `_ldap._tcp.firma.local` (8.8.8.8 про `firma.local` не знает). Дерево: `firma.local`, `krakow.firma.local`.
- Имя входа: UPN `jan@firma.local` (**может быть длиннее 100 байт**); sAMAccountName `FIRMA\jan` (pre-Windows 2000) — до 20 знаков.
- Свойства учётки: профиль, домашняя папка, часы входа, срок, вкладка Dial-in (**номер для обратного звонка — oddzwanianie**).

#### Пример по шагам: создать домен и подключить клиента

1. Сервер: статический IP 10.0.0.1, DNS = 127.0.0.1/10.0.0.1.
2. Dodaj role i funkcje → «Usługi domenowe Active Directory» → «Podnieś poziom tego serwera do kontrolera domeny».
3. «Dodaj nowy las» → `firma.local` → hasło DSRM → Zainstaluj → перезагрузка.
4. Клиент: DNS = 10.0.0.1 → Ustawienia → System → Informacje → Domena lub grupa robocza → Domena: `firma.local` → перезагрузка.

#### Ловушки на экзамене

- «Las musi zawierać co najmniej…» → **одно дерево (один домен)**.
- Учётки домена — в **базе AD на DC**, не в SAM ПК.
- Клиент не присоединяется → чаще всего **неверный DNS**.
- UPN > 100 байт; 20 знаков — sAMAccountName.

#### Проверь себя

1. Что минимально содержит лес?
2. Какой DNS у клиента для входа в домен?
3. Где номер для обратного звонка?

<details><summary>Ответ</summary>

1. Одно дерево с одним доменом.
2. Адрес контроллера домена.
3. Вкладка Dial-in (Telefonowanie) — «oddzwanianie».

</details>

### Группы

#### Простыми словами

Тип (typ): **zabezpieczeń (security)** — для прав, **dystrybucyjna** — только рассылка e-mail. Область (zakres): откуда члены и где действуют права.

#### Факты и почему так

| Область | Члены | Где используется |
|---|---|---|
| **Lokalna domeny** | из любого домена леса | права **только в своём домене** |
| **Globalna** | только из **своего** домена | в любом домене леса |
| **Uniwersalna** | из любого домена леса | во всём лесу (в GC) |
| Lokalna komputera | | только на одном ПК (SAM, `lusrmgr.msc`) |

- Стратегия **AGDLP**: Account → Global → Domain Local → Permission (учётки в globalna, её — в lokalna domeny, ей — права на папку).
- Встроенные: Administratorzy domeny, Użytkownicy domeny, Operatorzy kont, Operatorzy kopii zapasowych, **Wszyscy (Everyone) — наименьшие права**.

#### Пример по шагам: AGDLP для папки «Faktury»

1. Учётки `anna`, `piotr` (A) в globalna `G_Ksiegowosc` (G).
2. `G_Ksiegowosc` в lokalna domeny `DL_Faktury_Zmiana` (DL).
3. Faktury → Zabezpieczenia → `DL_Faktury_Zmiana` = Modyfikacja (P).

#### Ловушки на экзамене

- **Lokalna domeny** — права **только в своём домене**; **Globalna** — члены **только из своего**.
- Dystrybucyjna **не может** получать права к папкам.
- Наименьшие права — **Wszyscy**, не Goście.

#### Проверь себя

1. Из каких доменов члены globalna?
2. Можно ли права группе dystrybucyjnej?
3. Буква P в AGDLP?

<details><summary>Ответ</summary>

1. Только из своего.
2. Нет, только zabezpieczeń.
3. Permission — права на ресурс.

</details>

### Команды AD (ds*)

#### Простыми словами

Команды на `ds` (directory service) делают то же, что консоль AD: add, mod, rm, query, get, move.

#### Факты и почему так

| Команда | Действие |
|---|---|
| **`dsadd`** user/group/ou/computer/contact | **добавить объекты** |
| `dsmod` | изменить |
| **`dsrm`** | **удалить объект/OU** |
| `dsquery`, `dsget` | поиск / свойства |
| `dsmove` | переместить/переименовать |
| **`redircmp`** | **OU по умолчанию для новых компьютеров** (вместо контейнера Computers → GPO) |
| `redirusr` | то же для пользователей |
| `csvde`, `ldifde` | импорт/экспорт (CSV / LDIF) |
| `netdom join`, `dcdiag`, `repadmin` | присоединение, диагностика DC, репликация |
| `dsa.msc` | Użytkownicy i komputery usługi AD |

- DN: `CN=` имя объекта, `OU=` подразделение, `DC=` части домена.

#### Пример по шагам: создать OU и пользователя

```
dsadd ou "OU=Klasa,DC=firma,DC=local"
dsadd user ^
 "CN=jan,OU=Klasa,DC=firma,DC=local" ^
 -pwd Zaq12wsx
```

Удалить OU вместе с содержимым:

```
dsrm -subtree ^
 "OU=Klasa,DC=firma,DC=local"
```

`DC=firma,DC=local` = `firma.local`; `-pwd` — пароль; `-subtree` — с содержимым.

#### Ловушки на экзамене

- Удаление OU — **`dsrm`**, не `dsmod` и не `dsdel`.
- OU для новых **компьютеров** — `redircmp`; пользователей — `redirusr`.
- `dsa.msc` — консоль AD, не «Zarządzanie dyskami».

#### Проверь себя

1. Добавить контакт в AD?
2. Что делает `redircmp`?

<details><summary>Ответ</summary>

1. `dsadd contact …`.
2. Задаёт OU по умолчанию для учёток компьютеров.

</details>

## Zasady grupy (GPO)

#### Простыми словами

GPO — «приказ», привязанный (link) к домену или OU и действующий на всех внутри. Практика: [GPO](#/doc/winserver-gpo).

#### Факты и почему так

- Управление: **konsola GPMC (`gpmc.msc`)**; редактирование — Edytor zarządzania zasadami grupy; локально — `gpedit.msc`.
- Порядок **LSDOU**: Lokalne → Lokacja → Domena → OU — **последняя побеждает**. Blokowanie dziedziczenia и **Wymuszone (Enforced)**.
- Две части: **Konfiguracja komputera** (на ПК при загрузке) и **Konfiguracja użytkownika** (на пользователей при входе).
- Применить: **`gpupdate /force`** (не ждать 90 минут); результат: **`gpresult /r`** — **wynikowy zestaw zasad (RSoP)**.
- Задачи: ярлык на рабочих столах всех пользователей домена (**самый быстрый способ**), установка .msi, перенаправление папок, скрипты входа, меню Start, AppLocker, **аудит** (→ журнал **Zabezpieczenia**).

#### Пример по шагам: обои для учеников

1. `gpmc.msc` → Domena → OU `Uczniowie` → «Utwórz obiekt zasad grupy w tej domenie i umieść tu link…» → имя `Tapeta` → Edytuj.
2. Konfiguracja użytkownika → Zasady → Szablony administracyjne → Pulpit → Pulpit → «Tapeta pulpitu» → Włączone → `\\serwer\tapety\t.jpg`.
3. На клиенте: `gpupdate /force`, перелогон; проверка — `gpresult /r`.

#### Ловушки на экзамене

- Порядок **L-S-D-OU**; побеждает **последний (OU)** без «Wymuszone».
- `gpresult` — показать итог, `gpupdate` — применить.
- Ярлык для **всех** пользователей домена — через **GPO**.
- Аудит смотрят в **Zabezpieczenia**.

#### Проверь себя

1. GPO домена запрещает Panel sterowania, GPO OU разрешает — итог?
2. Применить политики немедленно?
3. Что значит «Wymuszone»?

<details><summary>Ответ</summary>

1. Разрешение — OU последняя (если доменная не «Wymuszone»).
2. `gpupdate /force`.
3. Настройки нельзя перекрыть ниже и заблокировать наследованием.

</details>

### Политика паролей (Zasady haseł) и блокировки

#### Простыми словами

Правила паролей домена — в Default Domain Policy: Konfiguracja komputera → Ustawienia zabezpieczeń → Zasady konta → Zasady haseł.

#### Факты и почему так

| Параметр | По умолчанию |
|---|---|
| Historia haseł | 24 |
| Maksymalny okres ważności hasła | 42 дня (**0 = никогда не истекает**) |
| Minimalny okres ważności | 1 день |
| Minimalna długość hasła | 7 |
| **Hasło musi spełniać wymagania co do złożoności** | вкл.: **≥ 6 знаков**, 3 из 4 категорий, без имени пользователя |
| Próg blokady / czas blokady | 0 / 30 мин |

- Локально (не домен): `secpol.msc` → zasady haseł w zasadach zabezpieczeń lokalnych.

#### Пример по шагам: проверяем пароль на сложность

`jkowal`, złożoność вкл.: `kot12` — 5 знаков → нет; `kotek123` — 2 группы → нет; `Kotek123` — 3 группы, 8 знаков → да; `Jkowal!2` — имя пользователя → нет.

#### Ловушки на экзамене

- Сложность — **мин. 6 знаков** («7» — отдельный параметр Minimalna długość).
- Maksymalny okres **0** — **никогда не истекает**.
- Не доменный сервер — `secpol.msc`, не GPMC.

#### Проверь себя

1. Подходит ли `Abc12` при сложности?
2. Maksymalny okres = 0?
3. Сколько последних паролей помнит домен?

<details><summary>Ответ</summary>

1. Нет: только 5 знаков.
2. Никогда не истекает.
3. 24.

</details>

## Профили пользователей (profile)

#### Простыми словами

Профиль — «рюкзак» пользователя: рабочий стол, документы, настройки. Локальный — на ПК, mobilny — на сервере (следует за человеком), obowiązkowy — общий, всегда сбрасывается.

#### Факты и почему так

| Профиль | Где | Особенность |
|---|---|---|
| **Lokalny** | `C:\Users\…` | при первом входе |
| **Mobilny (roaming)** | **на сервере**, копируется при входе/выходе | изменения сохраняются; на любом ПК |
| **Obowiązkowy (mandatory)** | на сервере | **NTUSER.DAT → NTUSER.MAN**; изменения не сохраняются |
| **Tymczasowy (temporary)** | локально, TEMP | **если профиль mobilny не удалось загрузить**; **удаляется после выхода** |

- Путь: `\\serwer1\dane$\%username%` (`$` — скрытый ресурс). Политика «Ustaw ścieżkę profilu mobilnego» `\\serwer\profile` → профиль в `\profile\jkowal`.
- Folder redirection (Przekierowanie folderów), Folder macierzysty — личная папка на сервере буквой диска (напр. `H:`).

#### Пример по шагам: профиль mobilny для jkowal

1. Папка `D:\dane`, udział `dane$`, права для Użytkownicy domeny.
2. `dsa.msc` → jkowal → Profil → Ścieżka profilu: `\\serwer1\dane$\%username%`.
3. При выходе профиль сохраняется в `\\serwer1\dane$\jkowal` (Win 10/11: суффикс `jkowal.V6`).
4. Obowiązkowy: `NTUSER.DAT` → `NTUSER.MAN`.

#### Ловушки на экзамене

- **Mandatory = NTUSER.MAN**, не `NTUSER.DAT` и не `.MDT`.
- Tymczasowy — **когда mobilny не загрузился**, **удаляется после выхода**.
- Obowiązkowy — на сервере, изменения не сохраняются.

#### Проверь себя

1. Файл для obowiązkowy?
2. Что с изменениями tymczasowy после выхода?
3. Политика `\\serwer\profile` — где профиль `anowak`?

<details><summary>Ответ</summary>

1. `NTUSER.MAN`.
2. Пропадут — профиль удаляется.
3. `\\serwer\profile\anowak`.

</details>

## DNS

#### Простыми словами

DNS — телефонная книга: имя → IP; зоны (strefy) с записями разных типов.

#### Факты и почему так

| Запись | Назначение |
|---|---|
| **A** | имя → **IPv4 (32 бита)** |
| **AAAA** | имя → IPv6 (128 бит) |
| **CNAME** | **алиас** для записи A |
| **MX** | почтовый сервер домена |
| **NS** | авторитетный сервер имён (создаётся **автоматически** со strefą) |
| **SOA** | начало полномочий (автоматически) |
| **PTR** | IP → имя (зона обратного просмотра, `…in-addr.arpa`) |
| **SRV** | службы (AD: `_ldap._tcp`) |
| TXT | текст (SPF) |

- Зоны: **strefa wyszukiwania do przodu** (имя → IP), **wsteczna** (IP → имя); podstawowa (редактируемая), pomocnicza (копия для чтения), skrótowa (только NS), zintegrowana z AD (копируется на все DC).
- `nslookup nazwa` — прямой запрос; `nslookup -type=mx domena` — MX. Порт **53** UDP/TCP. Клиент: `ipconfig /flushdns`, `/displaydns`, `/registerdns`, `ipconfig /all`.

#### Пример по шагам: имя www для сервера

1. `dnsmgmt.msc` → Strefy wyszukiwania do przodu → Nowa strefa → podstawowa → `firma.local` (SOA и NS сами).
2. «Nowy host (A lub AAAA)…» → `serwer1` = 10.0.0.1; «Nowy alias (CNAME)…» → `www` → `serwer1.firma.local`.
3. Клиент: `ipconfig /flushdns`, `nslookup www.firma.local` → 10.0.0.1.

#### Ловушки на экзамене

- Имя → IPv4 = **A**; алиас = **CNAME**; PTR — в **обратной** зоне.
- Новая зона прямая **сама** создаёт **SOA и NS**.

#### Проверь себя

1. Запись почтового сервера домена?
2. Какие записи создаются с зоной?
3. MX для `firma.pl` из cmd?

<details><summary>Ответ</summary>

1. MX.
2. SOA и NS.
3. `nslookup -type=mx firma.pl`.

</details>

## DHCP

#### Простыми словами

DHCP выдаёт IP на время (dzierżawa) вместе со шлюзом, DNS, доменом; zastrzeżenie — постоянный IP по MAC. Практика: [DHCP](#/doc/winserver-dhcp).

#### Факты и почему так

- Процесс **DORA**: Discover → Offer → Request → Acknowledge (UDP 67 сервер / 68 клиент; Discover широковещательный — нужен DHCP relay для другой подсети).
- **Zakres (scope)** — пул; **wykluczenia** — адреса вне раздачи; **zastrzeżenie (rezerwacja)** — **конкретный IP по MAC-адресу**; czas dzierżawy.
- Опции: **003 Router** (brama), **006 DNS**, **015 Nazwa domeny**.
- В домене сервер **autoryzować** в AD (иначе не раздаёт). Неактивный zakres — **красная стрелка вниз**.
- Нет DHCP → **APIPA 169.254.0.1 – 169.254.255.254** (169.254.0.0/16).
- Проверка на клиенте: `ipconfig /release` + `/renew`.

#### Пример по шагам: zakres для 192.168.10.0/24

1. `dhcpmgmt.msc` → IPv4 → «Nowy zakres»: 192.168.10.100–192.168.10.200, maska 255.255.255.0.
2. Wykluczenia при необходимости (напр. 192.168.10.150); czas dzierżawy.
3. Opcje: 003 = 192.168.10.1, 006 = 192.168.10.2, 015 = `firma.local`.
4. Aktywuj zakres; serwer → Autoryzuj (в домене).
5. Клиент: `ipconfig /release`, `ipconfig /renew`, `ipconfig /all`.

#### Ловушки на экзамене

- Постоянный IP по MAC → **zastrzeżenie**, не wykluczenie.
- **169.254.x.x** → APIPA (DHCP не ответил).
- Порты: сервер **67**, клиент **68**, UDP. Брама — **003**, DNS — **006**.

#### Проверь себя

1. Первая буква DORA?
2. Принтер всегда 192.168.10.50 — что настроить?
3. Клиент получил 169.254.12.7 — что это?

<details><summary>Ответ</summary>

1. Discover — поиск DHCP-сервера.
2. Zastrzeżenie по MAC принтера.
3. APIPA — DHCP не ответил.

</details>

## IIS, FTP, WWW

#### Простыми словами

IIS — веб-сервер Microsoft: сайты (witryny) WWW и FTP. Практика: [IIS](#/doc/winserver-iis), [FTP](#/doc/winserver-ftp).

#### Факты и почему так

- WWW: HTTP **80**, HTTPS **443**; FTP: **20 (dane), 21 (sterowanie)**; witryna FTP — в **IIS**.
- FTP: tryb aktywny (сервер сам подключается для данных — блокирует брандмауэр клиента) / pasywny (лучше через NAT); uwierzytelnianie anonimowe (логин `anonymous`; выключено → логин/пароль) / podstawowe (пароль открыто → FTPS для защиты).

#### Пример по шагам: сайт FTP только для пользователей

1. Dodaj role i funkcje → IIS → Usługi ról: «Serwer FTP».
2. `inetmgr` → Witryny → «Dodaj witrynę FTP…» → `ftp`, ścieżка `C:\ftp`.
3. Port 21, «Bez protokołu SSL» (FTPS — с сертификатом).
4. Uwierzytelnianie: только Podstawowe (anonimowe выкл.); Autoryzacja: пользователи + Odczyt/Zapis.
5. Клиент: `ftp 10.0.0.1`.

#### Ловушки на экзамене

- FTP-сайт — в **IIS**, не «Usługi plików».
- Порты FTP — **20 и 21**.
- Anonimowe выкл. → нужен логин/пароль.

#### Проверь себя

1. Порт команд FTP?
2. Какой режим через NAT?

<details><summary>Ответ</summary>

1. 21 (sterowanie).
2. Pasywny.

</details>

## Файловые службы

#### Простыми словами

Общий «склад» папок: две двери (udział + NTFS, строже), DFS (одно дерево), FSRM (квоты и запрет типов). Практика: [общие папки](#/doc/winserver-shares).

#### Факты и почему так

- Udostępnianie: udział + NTFS → более строгое; ukryty udział `nazwa$`; **Mapowanie** — `net use Z: \\serwer\dane` или GPO.
- **DFS**: przestrzenie nazw (`\\firma.local\dane` — папки на разных серверах) + replikacja.
- **FSRM (Menedżer zasobów serwera plików)**: **Przydziały (quotas)** на папку — **twardy** (запрет записи сверх лимита) / **miękki** (только уведомление); **ekranowanie plików** — блок типов (.mp3, .exe); **Raporty magazynu**.
- **Przydziały dyskowe NTFS** — на том и пользователя (Właściwości dysku → Przydział).
- **Kopie w tle (Shadow Copies)** — предыдущие версии (Właściwości → Poprzednie wersje).

#### Пример по шагам: квота 100 MB и запрет MP3 на папке

1. Dodaj role i funkcje → Usługi plików i magazynowania → «Menedżer zasobów serwera plików».
2. Zarządzanie przydziałami → Utwórz przydział: `D:\Dane`, 100 MB, **twardy**.
3. Zarządzanie osłonami plików → Osłony plików → Utwórz osłonę plików: `D:\Dane`, «Pliki audio i wideo», aktywne.
4. Проверка: записать `.mp3` → отказ.

#### Ловушки на экзамене

- **Twardy** — запрет записи, **miękki** — только уведомляет.
- Запрет типов — **ekranowanie plików** (FSRM), не права NTFS.
- Квоты FSRM — на папку; квоты NTFS — на том и пользователя.

#### Проверь себя

1. Какой przydział уведомляет, но позволяет превысить?
2. Запретить `.exe` в папке?

<details><summary>Ответ</summary>

1. Miękki.
2. Ekranowanie plików в FSRM.

</details>

## Серверы печати

#### Простыми словами

Принтер на сервере раздаётся по сети: драйверы, очередь и права в одном месте. Практика: [печать](#/doc/winserver-print).

#### Факты и почему так

- `printmanagement.msc` (Zarządzanie drukowaniem); развёртывание через GPO.
- Права: **Drukuj**, **Zarządzaj dokumentami** (чужие задания в очереди — **не включает печать**), **Zarządzaj drukarką** (настройки принтера).
- Zaawansowane: доступность по часам (напр. 8:00–16:00), приоритет (99 > 1), пул принтеров (одинаковые устройства под одним именем → задание на свободное).

#### Пример по шагам: секретарь управляет очередью и печатает

1. `printmanagement.msc` → Drukarki → Właściwości → Zabezpieczenia.
2. Добавить `Sekretariat` → Zezwalaj: **Drukuj** + **Zarządzaj dokumentami**.

#### Ловушки на экзамене

- Zarządzaj dokumentami **без** Drukuj → печатать нельзя.
- Pula — устройства под одним именем (свободное); priorytet — порядок печати.

#### Проверь себя

1. Только «Zarządzaj dokumentami» — печатает?
2. Принтер принимает задания только днём?

<details><summary>Ответ</summary>

1. Нет, нужно Drukuj.
2. Zaawansowane → «Dostępna od … do …».

</details>

## Hyper-V

#### Простыми словами

«Компьютеры в компьютере»; wirtualny przełącznik — свитч внутри сервера для ВМ.

#### Факты и почему так

- Гипервизор **типа 1** (bare-metal); требует **VT-x / AMD-V** (+ SLAT), 64-bit.
- Диски **VHD/VHDX** (VHD ≤2 TB, VHDX ≤64 TB); **przełączniki wirtualne**: **zewnętrzny** (физическая сеть), **wewnętrzny** (ВМ + хост), **prywatny** (только ВМ); **punkty kontrolne (checkpoints)**; Generacja 1 (BIOS) / 2 (UEFI, Secure Boot).
- VirtualBox — тип 2, **не** инструмент удалённого администрирования.

#### Пример по шагам: какой przełącznik выбрать

1. ВМ в Интернет и LAN → **zewnętrzny**. 2. ВМ + хост, без LAN → **wewnętrzny**. 3. Только ВМ между собой → **prywatny**.

#### Ловушки на экзамене

- Hyper-V — **тип 1**, VirtualBox — тип 2.
- Без VT-x/AMD-V в BIOS не работает.
- «Prywatny» не видит хост; «wewnętrzny» — видит.

#### Проверь себя

1. Связь ВМ только между собой?
2. Какая generacja использует UEFI?

<details><summary>Ответ</summary>

1. Prywatny.
2. Generacja 2.

</details>

## WDS и WSUS

#### Простыми словами

WDS — установка Windows по сети; WSUS — локальный склад обновлений Microsoft.

#### Факты и почему так

- **WDS**: установка ОС через **PXE** (загрузка сетевой картой до ОС); образы `boot.wim` (rozruchowy, Windows PE) и `install.wim` (instalacyjny); требует AD DS, **DHCP**, DNS.
- **WSUS**: обновления качаются один раз, админ их **zatwierdza**, клиенты берут из LAN (адрес через GPO).

#### Пример по шагам: установка Windows на 20 ПК по сети

1. Сервер: AD DS, DNS, DHCP + роль Usługi wdrażania systemu Windows.
2. Konsola WDS → добавить `boot.wim` и `install.wim` (из `sources` на DVD Windows).
3. На ПК: PXE в BIOS → F12 → загружается `boot.wim`, установка из `install.wim`.

#### Ловушки на экзамене

- Установка ОС по сети — **WDS**, не WSUS и не RDS.
- WDS не работает без **DHCP**.
- WSUS: обновления **zatwierdza** администратор, не всё подряд.

#### Проверь себя

1. Какой образ запускает установку, а какой содержит систему?
2. Чем WSUS помогает при медленном интернете?

<details><summary>Ответ</summary>

1. `boot.wim` — загрузочный, `install.wim` — установочный.
2. Обновления качаются один раз, ПК берут их из LAN.

</details>

## Резервное копирование и RAID в Windows Server

#### Простыми словами

Kopia zapasowa спасает от ошибок/вирусов/поломки; RAID — от отказа **одного диска** во время работы (не от удаления файла). Нужны оба.

#### Факты и почему так

- **Kopia zapasowa systemu Windows Server** (`wbadmin`): pełna, przyrostowa (только изменённое), **stan systemu (System State)** — реестр, база AD, загрузка; **odtworzenie bare-metal**; восстановление AD — режим **DSRM** (пароль задают при повышении до DC).
- Периодические копии нельзя на **DVD-ROM** (только чтение).
- RAID программно — **dyski dynamiczne** (`diskmgmt.msc`/diskpart):

| Wolumin | RAID | Мин. дисков | Ёмкость |
|---|---|---|---|
| prosty | — | 1 | |
| łączony (spanned) | JBOD | 2 | сумма |
| **rozłożony (striped)** | **RAID 0** | 2 | сумма, без защиты |
| **dublowany (mirrored)** | **RAID 1** | 2 | половина |
| **RAID-5** | RAID 5 | **3** | (n−1) × C — только Server |

- **Storage Spaces (Miejsca do magazynowania)**: simple (~RAID 0), two-way/three-way mirror (~RAID 1), parity (~RAID 5). Hot-swap — замена без выключения.
- Надёжность + производительность (CKE) → **RAID 1**.

#### Пример по шагам: считаем ёмкость

4 диска по 2 TB: RAID 0 → 8 TB; RAID 1 → 2 TB; RAID-5 → (4−1)×2 = **6 TB**.

#### Ловушки на экзамене

- RAID-5 — минимум **3** диска.
- Striped = RAID 0, **без защиты**.
- Восстановление AD — **DSRM**, не tryb awaryjny.
- DVD-ROM — только чтение, не для копий.

#### Проверь себя

1. Ёмкость RAID-5 из 3×1 TB?
2. Копия только изменённых данных?
3. Режим восстановления базы AD?

<details><summary>Ответ</summary>

1. 2 TB.
2. Przyrostowa.
3. DSRM.

</details>

## Мониторинг и удалённое управление

#### Простыми словами

Журналы — «чёрный ящик», мониторы — «приборная панель», RDP — удалённое управление.

#### Факты и почему так

- **Podgląd zdarzeń → Zabezpieczenia** — входы и операции с файлами (**только при включённом аудите**: GPO → Zasady lokalne → Zasady inspekcji).
- **Monitor niezawodności** — **indeks stabilności** (1–10); Monitor wydajności (`perfmon`); Menedżer zadań; Monitor zasobów.
- RDP (3389), PowerShell Remoting, **RSAT** (консоли сервера на клиентском ПК); VNC (RealVNC — полный удалённый контроль).
- SNMP: менеджер опрашивает агентов; **trap** — агент **сам** сообщает о событии.

#### Пример по шагам: кто пытался войти ночью

1. GPO → Konfiguracja komputera → Ustawienia zabezpieczeń → Zasady lokalne → Zasady inspekcji → «Przeprowadź inspekcję zdarzeń logowania» → Sukces + Niepowodzenie.
2. `gpupdate /force`; `eventvwr.msc` → Zabezpieczenia → фильтр 4624 (udane) / 4625 (nieudane).

#### Ловушки на экзамене

- Попытки входа — **Zabezpieczenia**, не System.
- Trap шлёт **агент**, не менеджер.
- Indeks stabilności — Monitor niezawodności, не Menedżer zadań.

#### Проверь себя

1. Где индекс стабильности?
2. Сообщение SNMP от агента само — название?

<details><summary>Ответ</summary>

1. Monitor niezawodności (`perfmon /rel`).
2. Trap.

</details>

## Частые ловушки на экзамене

#### Простыми словами

Вопросы, где чаще всего ошибаются.

#### Список с пояснениями

- Лес = **минимум одно дерево (один домен)**; учётки — в **базе данных DC**.
- Перед AD DS нужен **DNS**; у клиента DNS → DC, иначе не найдёт SRV.
- **Lokalna domeny** — права только в своём домене; **globalna** — члены только из своего; Wszyscy — наименьшие права.
- **Mandatory = NTUSER.MAN**; **tymczasowy** — когда mobilny не загрузился, удаляется после выхода.
- Новая зона создаёт **SOA и NS**; имя → IPv4 = **A**, алиас = **CNAME**.
- IP по MAC → **zastrzeżenie DHCP**; без DHCP → **169.254.x.x (APIPA)**.
- FTP-сайт — в **IIS**; порты FTP **20 и 21**.
- ОС по сети → **WDS**; маршрутизация → **Usługi zasad i dostępu sieciowego / Routing i dostęp zdalny**.
- **`dsrm`** удаляет OU; **`redircmp`** — OU для компьютеров; **`gpresult`** — итоговые политики.
- Сложность → **мин. 6 знаков**; maks. okres 0 → никогда не истекает.

#### Проверь себя

1. Какую роль до/вместе с AD DS?
2. Команда итоговых политик на клиенте?
3. Профиль, если mobilny не загрузился?

<details><summary>Ответ</summary>

1. Serwer DNS.
2. `gpresult /r`.
3. Tymczasowy.

</details>
