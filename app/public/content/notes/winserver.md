# Windows Server: роли и службы (Windows Server)

Это урок, а не шпаргалка. В каждом разделе: «простыми словами», факты с объяснением, пример по шагам, ловушки теста и вопросы для самопроверки. Названия окон — точно как в польской Windows Server 2022.

Пошаговые инструкции для симулятора: [роли](#/doc/winserver-roles), [домен](#/doc/winserver-domain), [GPO](#/doc/winserver-gpo), [DHCP](#/doc/winserver-dhcp), [IIS](#/doc/winserver-iis), [FTP](#/doc/winserver-ftp), [общие папки](#/doc/winserver-shares), [печать](#/doc/winserver-print), [routing](#/doc/winserver-rras), [VPN](#/doc/winserver-vpn).

## Роли и компоненты (role i funkcje)

#### Простыми словами

Свежий Windows Server почти ничего не умеет «для сети». Ты сам выбираешь, кем ему быть: раздавать адреса (DHCP), хранить учётки (AD DS), показывать сайты (IIS) и т. д. Каждая такая «профессия» сервера называется роль (rola). Мелкие дополнения (например, программа резервного копирования) называются компонентами (funkcje). Как приложения в телефоне: ставишь только нужные. Практика: [роли](#/doc/winserver-roles).

#### Факты и почему так

Добавляются в **Menedżer serwera (Server Manager)** → Dodaj role i funkcje (или PowerShell `Install-WindowsFeature`).

| Роль (польск.) | Англ. | Назначение |
|---|---|---|
| **Usługi domenowe Active Directory** | AD DS | учётные записи пользователей, компьютеров, объектов; **централизованное управление тождествами и правами**; сервер = **kontroler domeny** |
| **Serwer DNS** | DNS | имена → IP; **обязателен для AD** |
| **Serwer DHCP** | DHCP | централизованная раздача IP и параметров |
| **Serwer sieci Web (IIS)** | IIS | WWW (HTTP/HTTPS) и **FTP** (FTP — часть IIS) |
| Usługi plików i magazynowania | File and Storage Services | общие папки, DFS, **FSRM**, дедупликация |
| Usługi drukowania i zarządzania dokumentami | Print and Document Services | serwer wydruku |
| **Hyper-V** | | **виртуализация** (2012, 2016, 2019, 2022) |
| **Usługi wdrażania systemu Windows** | **WDS** | **сетевая / удалённая установка ОС** на рабочие станции (PXE) |
| Usługi WSUS | WSUS | централизованные обновления Windows |
| **Dostęp zdalny / Usługi zasad i dostępu sieciowego** | RRAS / NPS | **routing**, NAT, VPN, RADIUS (NPS) — дать клиентам Интернет |
| Usługi pulpitu zdalnego | RDS | терминальный доступ (**RDP, порт 3389**, `mstsc`) |
| Usługi certyfikatów AD | AD CS | PKI, сертификаты |
| Usługi federacyjne AD | AD FS | единый вход (SSO) между организациями |
| AD LDS / AD RMS | | облегчённый каталог / управление правами на документы |
| Kopia zapasowa systemu Windows Server | Windows Server Backup (компонент) | резервное копирование |

Как узнавать роль по вопросу:

- «Centralne zarządzanie kontami / tożsamościami / domena / kontroler domeny» → AD DS.
- «Tłumaczenie nazw na adresy» → DNS. Без DNS AD не работает: клиенты ищут контроллер домена через DNS.
- «Automatyczne przydzielanie adresów IP» → DHCP.
- «Strona WWW» или «serwer FTP» → IIS. Отдельной роли «FTP» нет — FTP ставится как часть IIS.
- «Instalacja systemu przez sieć» → WDS. «Centralne aktualizacje» → WSUS.
- «Routing, NAT, VPN, udostępnienie Internetu klientom» → Dostęp zdalny (RRAS). NPS (Network Policy Server) — RADIUS, проверка, кому можно подключиться.
- «Pulpit zdalny dla wielu użytkowników» → RDS. Порт 3389, клиент `mstsc` (Microsoft Terminal Services Client).
- AD CS — выдаёт сертификаты; AD FS — один логин для сайтов разных фирм (SSO, Single Sign-On); AD RMS — запрет пересылки/печати документов.

Ещё факты раздела:

- Лицензия доступа клиентов: **CAL** (na użytkownika lub urządzenie). Редакции: Essentials, Standard, Datacenter; Server Core — без GUI.
- **ISA Server / TMG** — старый **firewall**/прокси Microsoft.
- **AppLocker** — **правила, разрешающие/запрещающие запуск приложений** для пользователей/групп.

Пояснения: CAL покупают либо на каждого пользователя, либо на каждое устройство — что выгоднее фирме. Server Core — сервер без окон, только командная строка: меньше обновлений и уязвимостей. AppLocker настраивается через GPO.

#### Пример по шагам: установка роли DHCP

1. Menedżer serwera → Zarządzaj → Dodaj role i funkcje.
2. Typ instalacji: «Instalacja oparta na rolach lub oparta na funkcjach».
3. Wybór serwera: этот сервер.
4. Role serwera: галочка «Serwer DHCP» → «Dodaj funkcje» (средства управления).
5. Dalej → Zainstaluj.
6. После установки — жёлтый флажок в Menedżerze serwera → «Ukończ konfigurację DHCP» (авторизация в AD).

То же в PowerShell (обратный апостроф `` ` `` — перенос строки):

```
Install-WindowsFeature DHCP `
  -IncludeManagementTools
```

`-IncludeManagementTools` — поставить и консоль управления, иначе роль будет без окна настройки.

#### Ловушки на экзамене

- Сервер FTP — **IIS (Serwer sieci Web)**, а не «Usługi plików».
- Установка ОС по сети — **WDS**, а не WSUS (тот про обновления).
- Маршрутизация/NAT — **Dostęp zdalny (RRAS)**, а не DHCP и не DNS.
- CAL — лицензия на **доступ клиента к серверу**, а не на сам Windows Server.
- AppLocker — запуск программ, а не блокировка учётки.

#### Проверь себя

1. Какую роль поставить, чтобы раздавать клиентам адреса IP?
2. Какую роль поставить, чтобы клиенты выходили в Интернет через сервер (NAT)?
3. Через какую роль создаётся сайт FTP?

<details><summary>Ответ</summary>

1. Serwer DHCP.
2. Dostęp zdalny (Routing i dostęp zdalny, RRAS).
3. Serwer sieci Web (IIS).

</details>

## Active Directory (AD DS)

#### Простыми словами

Active Directory — это «отдел кадров» сети фирмы. Вместо того чтобы на каждом ПК заводить отдельные учётки, все учётки хранятся на одном сервере — контроллере домена (kontroler domeny). Пользователь входит на любой ПК домена одним логином, а админ управляет всеми из одного места. Практика: [домен](#/doc/winserver-domain).

#### Факты и почему так

| Понятие | Польск. | Суть |
|---|---|---|
| Домен | domena | граница администрирования и безопасности (firma.local) |
| Дерево | drzewo | домены с общим непрерывным пространством имён |
| **Лес** | **las** | одно или несколько деревьев; **минимум одно drzewo domeny (один домен)** |
| **OU** | jednostka organizacyjna | контейнер для объектов; к OU привязывают GPO, делегируют права |
| Сайт | lokacja | физическое расположение (podsieci), репликация |
| **Kontroler domeny (DC)** | | хранит **базу AD (NTDS.dit)** — там учётки доменных пользователей |
| Wykaz globalny (GC) | Global Catalog | частичная копия всех объектов леса |
| Role FSMO | | 5 специальных ролей мастеров операций |

Объяснение через аналогию:

- Домен — одна фирма со своими правилами (`firma.local`).
- Дерево — фирма и её филиалы с «продолжением» имени: `firma.local`, `krakow.firma.local`.
- Лес — вся группа компаний, даже с разными именами. Первый же созданный домен сразу создаёт и дерево, и лес. Поэтому лес — **минимум одно дерево и один домен**.
- OU (jednostka organizacyjna) — «отдел» внутри фирмы: `Księgowość`, `Uczniowie`. На OU вешают GPO и дают кому-то права управлять только этим отделом.
- Lokacja (site) — физическое здание/подсеть: нужно, чтобы DC в разных городах обменивались данными (репликация) по расписанию.
- База AD — файл `NTDS.dit` на каждом DC. Там все доменные учётки.
- Wykaz globalny — «краткий телефонный справочник» всего леса для быстрого поиска.
- FSMO — пять задач, которые в лесу/домене выполняет только один DC (чтобы не было конфликтов).

Ещё факты:

- Установка AD DS требует **DNS** (записи SRV); клиент для присоединения к домену должен иметь в настройках **DNS = адрес DC** (напр. 10.0.0.1).
- Имя входа: UPN `jan@firma.local` (**может быть длиннее 100 байт**), pre-Windows 2000 (sAMAccountName) — до 20 знаков.
- Свойства учётки: профиль, домашняя папка, часы входа, срок действия, вкладка Dial-in (**номер для обратного звонка — oddzwanianie**).

Почему клиенту нужен DNS = DC: ПК ищет контроллер домена, спрашивая DNS «где `_ldap._tcp.firma.local`?». Такие записи SRV есть только на DNS-сервере домена. Если у клиента DNS = 8.8.8.8, Google про `firma.local` ничего не знает — присоединение не удастся.

UPN (User Principal Name) похож на e-mail. sAMAccountName — старое короткое имя для входа `FIRMA\jan`, оно ограничено 20 знаками.

#### Пример по шагам: создать домен и подключить клиента

1. Сервер: статический IP (например 10.0.0.1), DNS = 127.0.0.1 или 10.0.0.1.
2. Menedżer serwera → Dodaj role i funkcje → «Usługi domenowe Active Directory».
3. Флажок уведомлений → «Podnieś poziom tego serwera do kontrolera domeny».
4. «Dodaj nowy las» → nazwa domeny głównej `firma.local`.
5. Задать hasło DSRM (для режима восстановления AD) → Zainstaluj → перезагрузка.
6. Клиент: DNS = 10.0.0.1 → Ustawienia → System → Informacje → «Domena lub grupa robocza» → Zmień → Domena: `firma.local` → логин администратора домена → перезагрузка.

#### Ловушки на экзамене

- «Las musi zawierać co najmniej…» → **одно дерево (один домен)**, а не два.
- Учётки домена хранятся в **базе AD на DC**, а не в SAM каждого ПК.
- Клиент не присоединяется к домену → чаще всего **неверный DNS** у клиента.
- UPN может быть длиннее 100 байт; 20 знаков — это ограничение старого имени (sAMAccountName).

#### Проверь себя

1. Что минимально содержит лес?
2. Какой DNS должен стоять у клиента, чтобы он вошёл в домен?
3. Где задать номер для обратного звонка пользователю?

<details><summary>Ответ</summary>

1. Одно дерево с одним доменом.
2. Адрес контроллера домена (DNS-сервера домена).
3. Во вкладке Dial-in (Telefonowanie) свойств учётки — «oddzwanianie».

</details>

### Группы

#### Простыми словами

Права дают не людям по одному, а группам. У группы AD две характеристики. Тип (typ) — для чего она: права (zabezpieczeń) или только рассылка почты (dystrybucyjna). Область (zakres) — откуда в неё можно брать членов и где ей можно давать права. Представь клуб: «кого можно принять» и «в какие залы члены могут ходить».

#### Факты и почему так

**Типы**: **zabezpieczeń (security)** — для назначения прав; **dystrybucyjne** — только списки рассылки e-mail.

| Область (zakres) | Члены | Где используется |
|---|---|---|
| **Lokalna domeny** (domain local) | из любого домена леса | права **только в своём домене** |
| **Globalna** | только из **своего** домена | в любом домене леса |
| **Uniwersalna** | из любого домена леса | во всём лесу (хранится в GC) |
| Lokalna komputera | | только на одном компьютере (SAM) |

Как запомнить:

- Globalna — «свои люди, но их можно пустить куда угодно»: члены только из своего домена, использовать можно во всём лесу.
- Lokalna domeny — «чужих принимаем, но работают только у нас»: члены из любого домена, права только на ресурсы своего домена.
- Uniwersalna — «отовсюду и везде». Поэтому её список хранится в Wykazie globalnym.
- Lokalna komputera — обычная группа одного ПК (как в `lusrmgr.msc`), хранится в его базе SAM.

Стратегия и встроенные группы:

- Стратегия **AGDLP**: Account → Global → Domain Local → Permission.
- Встроенные: Administratorzy domeny, Użytkownicy domeny, Operatorzy kont, Operatorzy kopii zapasowych, **Wszyscy (Everyone) — наименьшие права**.

AGDLP по буквам: учётки (Account) кладём в группу глобальную (Global), её — в группу локальную домена (Domain Local), а уже ей даём права (Permission) на папку. Так при переходе человека в другой отдел меняют только членство, а права на папках не трогают.

Wszyscy — «все, кто вообще существует», поэтому такой группе дают минимум прав.

#### Пример по шагам: AGDLP для папки «Faktury»

1. Учётки бухгалтеров `anna`, `piotr` (A).
2. Создать группу globalna `G_Ksiegowosc`, добавить в неё `anna`, `piotr` (G).
3. Создать группу lokalna domeny `DL_Faktury_Zmiana`, добавить в неё `G_Ksiegowosc` (DL).
4. Папка Faktury → Zabezpieczenia → дать `DL_Faktury_Zmiana` право Modyfikacja (P).

#### Ловушки на экзамене

- **Lokalna domeny** — права **только в своём домене** (а члены из любого).
- **Globalna** — члены **только из своего** домена (а использовать можно везде).
- Dystrybucyjna группа **не может** получать права к папкам.
- Наименьшие права — **Wszyscy**, а не Goście.

#### Проверь себя

1. Из каких доменов можно добавлять членов в группу globalna?
2. Можно ли дать права к папке группе dystrybucyjnej?
3. Что значит буква P в AGDLP?

<details><summary>Ответ</summary>

1. Только из своего домена.
2. Нет, только группе zabezpieczeń.
3. Permission — права на ресурс.

</details>

### Команды AD (ds*)

#### Простыми словами

Всё, что делают мышкой в консоли «Użytkownicy i komputery usługi Active Directory», можно сделать командами. Почти все начинаются на `ds` (directory service), а дальше — английский глагол: add, mod (modify), rm (remove), query, get, move.

#### Факты и почему так

| Команда | Действие |
|---|---|
| **`dsadd`** user/group/ou/computer/contact | **добавить объекты** (пользователей, группы, компьютеры, контакты, OU) |
| `dsmod` | изменить |
| **`dsrm`** | **удалить объект/OU** |
| `dsquery`, `dsget` | поиск / свойства |
| `dsmove` | переместить/переименовать |
| **`redircmp`** | **контейнер (OU) по умолчанию для новых компьютеров** |
| `redirusr` | то же для пользователей |
| `csvde`, `ldifde` | импорт/экспорт |
| `netdom join`, `dcdiag`, `repadmin` | присоединение, диагностика, репликация |
| `dsa.msc` | Użytkownicy i komputery usługi AD |

Пояснения:

- `redircmp` — redirect computers: новые ПК, вошедшие в домен, по умолчанию попадают в контейнер `Computers`. Команда меняет его на нужную OU, чтобы на них сразу действовали GPO этой OU. `redirusr` — то же для пользователей.
- `csvde` — импорт/экспорт в CSV (таблица, удобно из Excel), `ldifde` — в формате LDIF, умеет и изменять объекты.
- `netdom join` — присоединить ПК к домену из командной строки. `dcdiag` — проверка здоровья DC. `repadmin` — проверка репликации между DC.
- Объекты в AD указываются «отличительным именем» (DN): `CN=` — имя объекта, `OU=` — подразделение, `DC=` — части имени домена.

#### Пример по шагам: создать OU и пользователя

1. Создать OU `Klasa` в домене `firma.local`:

```
dsadd ou "OU=Klasa,DC=firma,DC=local"
```

2. Создать в ней пользователя `jan` с паролем:

```
dsadd user ^
 "CN=jan,OU=Klasa,DC=firma,DC=local" ^
 -pwd Zaq12wsx
```

3. Удалить OU вместе с содержимым:

```
dsrm -subtree ^
 "OU=Klasa,DC=firma,DC=local"
```

`DC=firma,DC=local` — это `firma.local`, разбитое по точкам. `-pwd` — password, `-subtree` — со всем, что внутри.

#### Ловушки на экзамене

- Удаление OU — **`dsrm`**, а не `dsmod` и не `dsdel` (такой нет).
- OU по умолчанию для новых **компьютеров** — `redircmp`; для пользователей — `redirusr`.
- `dsa.msc` — консоль AD, не «Zarządzanie dyskami».

#### Проверь себя

1. Какой командой добавить контакт в AD?
2. Что делает `redircmp`?

<details><summary>Ответ</summary>

1. `dsadd contact …`.
2. Задаёт OU, куда по умолчанию попадают новые учётки компьютеров.

</details>

## Zasady grupy (GPO)

#### Простыми словами

GPO (obiekt zasad grupy) — это «приказ директора», который сервер сам рассылает на компьютеры и пользователям домена: поставь такие обои, запрети панель управления, подключи диск. Приказ привязывают (link) к домену или OU, и он действует на всех, кто там лежит. Практика: [GPO](#/doc/winserver-gpo).

#### Факты и почему так

- Управление: **konsola GPMC (`gpmc.msc`)**; редактирование: Edytor zarządzania zasadami grupy; локально — `gpedit.msc`.
- Порядок применения **LSDOU**: Lokalne → Lokacja (Site) → Domena → OU (последняя побеждает). Blokowanie dziedziczenia, **Wymuszone (Enforced)**.
- Две части: **Konfiguracja komputera** и **Konfiguracja użytkownika**.
- Применить сразу: **`gpupdate /force`**; результат: **`gpresult /r`** — **wynikowy zestaw zasad (RSoP)**.
- Задачи GPO: ярлык на рабочих столах всех пользователей домена (**самый быстрый способ**), установка ПО (.msi), перенаправление папок, скрипты входа, путь профиля, меню Start, ограничения, AppLocker, **аудит** (→ журнал **Zabezpieczenia**).

Почему так:

- GPMC (Group Policy Management Console) — окно «Zarządzanie zasadami grupy»: создать GPO, привязать, посмотреть, куда что действует.
- LSDOU — порядок, а не важность: сначала локальная политика ПК, затем сайта, домена, OU. Кто применился **последним**, тот и побеждает при конфликте. Поэтому GPO на OU сильнее GPO на домене.
- Blokowanie dziedziczenia (Zablokuj dziedziczenie) на OU — «не слушать приказы сверху». Wymuszone на GPO — «этот приказ выполнять, даже если внизу блокировка или противоположный приказ».
- Konfiguracja komputera действует на ПК, лежащие в OU (при загрузке). Konfiguracja użytkownika — на пользователей в OU (при входе). GPO с настройкой пользователя, привязанная к OU, где лежат только компьютеры, ничего не сделает.
- `gpupdate /force` — не ждать 90 минут планового обновления. `gpresult /r` — посмотреть, что реально применилось (RSoP — Resultant Set of Policy).

#### Пример по шагам: обои для учеников

1. `gpmc.msc` → Domena → OU `Uczniowie` → ПКМ → «Utwórz obiekt zasad grupy w tej domenie i umieść tu link...» → имя `Tapeta`.
2. ПКМ по `Tapeta` → Edytuj.
3. Konfiguracja użytkownika → Zasady → Szablony administracyjne → Pulpit → Pulpit → «Tapeta pulpitu» → Włączone → путь `\\serwer\tapety\t.jpg`.
4. На клиенте: `gpupdate /force`, выйти и войти.
5. Проверить: `gpresult /r` — в списке применённых должна быть `Tapeta`.

#### Ловушки на экзамене

- Порядок **L-S-D-OU**; побеждает **последний (OU)**, если нет «Wymuszone».
- `gpresult` — показать итог, `gpupdate` — применить. Не путать.
- Ярлык на рабочих столах **всех** пользователей домена — быстрее всего через **GPO**, а не вручную на каждом ПК.
- Результаты аудита смотрят в журнале **Zabezpieczenia**, а не System.

#### Проверь себя

1. GPO на домене запрещает Panel sterowania, GPO на OU разрешает. Что получит пользователь в OU?
2. Как немедленно применить новые политики на клиенте?
3. Что означает «Wymuszone»?

<details><summary>Ответ</summary>

1. Разрешение — OU применяется последней (если GPO домена не помечен «Wymuszone»).
2. `gpupdate /force`.
3. Настройки этого GPO нельзя перекрыть ниже и заблокировать наследованием.

</details>

### Политика паролей (Zasady haseł) и блокировки

#### Простыми словами

Правила паролей для всего домена задаются в одном месте — обычно в «Default Domain Policy»: Konfiguracja komputera → Zasady → Ustawienia systemu Windows → Ustawienia zabezpieczeń → Zasady konta → Zasady haseł. Это «правила игры» для всех учёток: какой длины пароль, как часто менять, сколько попыток до блокировки.

#### Факты и почему так

| Параметр | По умолчанию в домене |
|---|---|
| Wymuszaj tworzenie historii haseł | 24 |
| Maksymalny okres ważności hasła | 42 дня (0 = **пароль никогда не истекает**) |
| Minimalny okres ważności hasła | 1 день |
| Minimalna długość hasła | 7 |
| **Hasło musi spełniać wymagania co do złożoności** | вкл.: **≥ 6 знаков**, 3 из 4 категорий, без имени пользователя |
| Próg blokady konta / czas blokady | 0 / 30 мин |

- Локальные серверы: принудительная смена/длина → **zasady haseł w zasadach zabezpieczeń lokalnych** (`secpol.msc`).

Почему так:

- Historia haseł 24 — нельзя повторить ни один из 24 последних паролей.
- Minimalny okres 1 день нужен вместе с историей: иначе человек сменил бы пароль 24 раза подряд за минуту и вернулся к старому.
- Maksymalny okres 42 дня — через столько дней Windows заставит сменить пароль. 0 — выключить требование.
- Złożoność — сама по себе требует минимум 6 знаков и 3 из 4 групп: большие буквы, маленькие, цифры, спецзнаки. Без части имени пользователя.
- Próg blokady 0 — блокировка выключена. Если поставить 3, после 3 неверных попыток учётка блокируется на «czas blokady».

#### Пример по шагам: проверяем пароль на сложность

Пользователь `jkowal` придумывает пароли. Включена złożoność.

1. `kot12` — 5 знаков, меньше 6 → **нет**.
2. `kotek123` — 8 знаков, но только маленькие и цифры (2 группы) → **нет**.
3. `Kotek123` — большие, маленькие, цифры (3 группы), 8 знаков → **да**.
4. `Jkowal!2` — содержит имя пользователя `jkowal` → **нет**.

#### Ловушки на экзамене

- Сложность требует **минимум 6 знаков**, а не 8 и не 7. «7» — это отдельный параметр Minimalna długość hasła.
- Maksymalny okres **0** — пароль **никогда не истекает**, а не «истекает сразу».
- На отдельном (не доменном) сервере это настраивают в `secpol.msc`, а не в GPMC.

#### Проверь себя

1. Подходит ли `Abc12` при включённой сложности?
2. Что означает maksymalny okres ważności = 0?
3. Сколько последних паролей помнит домен по умолчанию?

<details><summary>Ответ</summary>

1. Нет: 3 группы есть, но только 5 знаков (нужно минимум 6).
2. Пароль никогда не истекает.
3. 24.

</details>

## Профили пользователей (profile)

#### Простыми словами

Профиль — это «личный рюкзак» пользователя: рабочий стол, документы, обои, настройки программ. Вопрос в том, где этот рюкзак лежит. Локальный — на одном ПК. Mobilny — на сервере, и пользователь «носит» его на любой ПК домена. Obowiązkowy — общий рюкзак, который в конце дня всегда возвращается в исходное состояние.

#### Факты и почему так

| Профиль | Где хранится | Особенность |
|---|---|---|
| **Lokalny** | на диске ПК (`C:\Users\…`) | создаётся при первом входе |
| **Mobilny (roaming)** | **на сервере**, копируется при входе/выходе | изменения сохраняются на сервере; доступен на любом ПК |
| **Obowiązkowy (mandatory)** | на сервере | **NTUSER.DAT → NTUSER.MAN**; изменения не сохраняются, меняет только админ |
| **Tymczasowy (temporary)** | локально, TEMP | загружается, **если профиль mobilny не удалось загрузить**; **удаляется после выхода**, изменения не сохраняются |

Почему так:

- Настройки пользователя хранятся в файле `NTUSER.DAT` внутри профиля. Если переименовать его в `NTUSER.MAN` (mandatory), Windows загружает профиль, но при выходе ничего не сохраняет. Удобно для школьных классов.
- Mobilny копируется с сервера при входе и обратно при выходе — поэтому на любом ПК всё «как у себя».
- Tymczasowy — аварийный: сервер недоступен, Windows всё равно пускает человека, но с пустым временным профилем и потом его стирает.

Ещё факты:

- Путь профиля в учётке: `\\serwer1\dane$\%username%` (`$` — скрытый ресурс). При политике «Ustaw ścieżkę profilu mobilnego» `\\serwer\profile` → профиль jkowal в `\profile\jkowal`.
- Folder redirection (Перенаправление папок), Folder macierzysty (home folder) — подключается буквой.

Пояснения: `%username%` при входе заменяется на имя пользователя, поэтому одна строка подходит всем. В политике путь указывают без имени — Windows сама добавит папку с логином. Перенаправление папок (Przekierowanie folderów) переносит, например, только «Dokumenty» на сервер. Folder macierzysty — личная папка на сервере, которая видна как диск (например `H:`).

#### Пример по шагам: профиль mobilny для jkowal

1. На сервере папка `D:\dane`, udział `dane$` (скрытый), права для Użytkownicy domeny.
2. `dsa.msc` → jkowal → Właściwości → вкладка Profil.
3. Ścieżka profilu: `\\serwer1\dane$\%username%`.
4. jkowal входит на ПК → при выходе профиль сохраняется в `\\serwer1\dane$\jkowal` (на Windows 10/11 с суффиксом версии, например `jkowal.V6`).
5. Сделать obowiązkowy: в папке профиля переименовать `NTUSER.DAT` → `NTUSER.MAN`.

#### Ловушки на экзамене

- **Mandatory = NTUSER.MAN**, а не `NTUSER.DAT` и не `.MDT`.
- Tymczasowy профиль появляется, **когда mobilny не загрузился**, и **удаляется после выхода**.
- Obowiązkowy хранится на сервере, но изменения пользователя не сохраняются.

#### Проверь себя

1. Какой файл делает профиль obowiązkowy?
2. Что будет с изменениями в профиле tymczasowy после выхода?
3. Политика «Ustaw ścieżkę profilu mobilnego» = `\\serwer\profile`. Где профиль `anowak`?

<details><summary>Ответ</summary>

1. `NTUSER.MAN`.
2. Пропадут — профиль удаляется.
3. В `\\serwer\profile\anowak`.

</details>

## DNS

#### Простыми словами

DNS — это телефонная книга сети: по имени (`www.firma.local`) находит номер (IP). Книга делится на зоны (strefy). В зоне хранятся записи (rekordy) разных типов: «имя → IPv4», «псевдоним», «почтовый сервер» и т. д.

#### Факты и почему так

| Запись | Назначение |
|---|---|
| **A** | имя → **IPv4 (32 бита)** |
| **AAAA** | имя → IPv6 |
| **CNAME** | **алиас** для записи A |
| **MX** | почтовый сервер домена |
| **NS** | авторитетный сервер имён (создаётся **автоматически** со strefą) |
| **SOA** | начало полномочий зоны (создаётся автоматически) |
| **PTR** | IP → имя (зона обратного просмотра, `in-addr.arpa`) |
| **SRV** | службы (AD: `_ldap._tcp`) |
| TXT | текст (SPF) |

Как запомнить:

- A — Address (IPv4 — 32 бита). AAAA — «четыре A», потому что IPv6 в 4 раза длиннее (128 бит).
- CNAME — Canonical NAME: второе имя для того же сервера (`www` → `serwer1`).
- MX — Mail eXchanger, куда слать почту для домена.
- NS — Name Server, SOA — Start Of Authority. Без них зона не может работать, поэтому Windows создаёт их **сама** при создании зоны.
- PTR — pointer, обратно: IP → имя. Лежит в зоне `…in-addr.arpa`.
- SRV — service: «где в этом домене служба LDAP/Kerberos». По ним клиенты находят DC.
- TXT — произвольный текст, например SPF (какие серверы могут слать почту от имени домена).

Зоны и клиент:

- Зоны: **strefa wyszukiwania do przodu** (имя → IP), **wsteczna** (IP → имя); podstawowa, pomocnicza, skrótowa, zintegrowana z AD.
- `nslookup nazwa` — запрос к зоне **прямого** просмотра; `nslookup -type=mx domena` — MX.
- Клиент: `ipconfig /flushdns`, `/displaydns`, `/registerdns`. Порт **53** UDP/TCP.

Типы зон: podstawowa (primary) — главная, её можно редактировать; pomocnicza (secondary) — копия только для чтения; skrótowa (stub) — только записи NS, «где спросить»; zintegrowana z AD — хранится в базе AD и копируется вместе с ней на все DC.

`-type=mx` в nslookup — спросить записи типа MX, а не A.

#### Пример по шагам: имя www для сервера

1. `dnsmgmt.msc` (Menedżer DNS) → Strefy wyszukiwania do przodu → ПКМ → Nowa strefa → podstawowa → `firma.local`. Записи SOA и NS появились сами.
2. ПКМ по зоне → «Nowy host (A lub AAAA)...» → nazwa `serwer1`, IP `10.0.0.1`.
3. ПКМ → «Nowy alias (CNAME)...» → alias `www`, docelowy host `serwer1.firma.local`.
4. На клиенте: `ipconfig /flushdns`, затем `nslookup www.firma.local` → получаем 10.0.0.1.

#### Ловушки на экзамене

- Имя → IPv4 = **A**, а не AAAA и не PTR.
- Новая зона прямого просмотра **сама** создаёт **SOA и NS**. Не A и не MX.
- Алиас — **CNAME**, а не «A2» и не PTR.
- PTR живёт в зоне **обратного** просмотра.

#### Проверь себя

1. Какая запись указывает почтовый сервер домена?
2. Какие записи создаются автоматически вместе с зоной?
3. Как узнать MX домена `firma.pl` из командной строки?

<details><summary>Ответ</summary>

1. MX.
2. SOA и NS.
3. `nslookup -type=mx firma.pl`.

</details>

## DHCP

#### Простыми словами

DHCP-сервер — «администратор гостиницы» для IP-адресов: новый компьютер приходит, получает «номер» (IP) на время (dzierżawa), а вместе с ним «карту города» — шлюз, DNS, имя домена. Можно оставить отдельным гостям постоянный номер — это zastrzeżenie (rezerwacja). Практика: [DHCP](#/doc/winserver-dhcp).

#### Факты и почему так

- Процесс **DORA**: Discover → Offer → Request → Acknowledge (UDP 67 сервер / 68 клиент).
- **Zakres (scope)** — пул адресов; **wykluczenia** — исключения; **zastrzeżenie (rezerwacja)** — **конкретный IP по MAC-адресу**; czas dzierżawy (аренда).
- Opcje: 003 Router (brama), 006 Serwery DNS, 015 Nazwa domeny.
- В домене сервер DHCP нужно **autoryzować** в AD. Неактивный zakres — значок с **красной стрелкой вниз**.
- Нет DHCP → **APIPA 169.254.0.1 – 169.254.255.254** (/16).
- Проверка работы DHCP на клиенте: `ipconfig /release` + `ipconfig /renew`. DHCP relay — агент для другой подсети.

Почему так:

- DORA: клиент кричит «есть DHCP?» (Discover, широковещательно — у него ещё нет адреса), сервер предлагает адрес (Offer), клиент просит именно его (Request), сервер подтверждает (Acknowledge).
- Wykluczenia — адреса внутри пула, которые нельзя раздавать (там уже стоят сервер, принтер, роутер).
- Zastrzeżenie привязывает IP к MAC-адресу: этот ПК всегда получит один и тот же адрес — удобно для принтера.
- Номера опций стандартные: 003 — шлюз, 006 — DNS, 015 — имя домена.
- Авторизация в AD защищает от «чужого» DHCP-сервера: неавторизованный Windows DHCP в домене не раздаёт адреса.
- APIPA — «самоназначенный» адрес из 169.254.0.0/16, когда никто не ответил. С ним нет связи с другими сетями — признак проблемы с DHCP.
- Broadcast Discover не проходит через роутер, поэтому для другой подсети нужен DHCP relay (агент пересылки).

#### Пример по шагам: zakres для 192.168.10.0/24

1. `dhcpmgmt.msc` → serwer → IPv4 → ПКМ → «Nowy zakres».
2. Начальный 192.168.10.100, конечный 192.168.10.200, maska 255.255.255.0.
3. Wykluczenia: при необходимости (например 192.168.10.150).
4. Czas dzierżawy: например 8 дней.
5. Opcje: 003 Router = 192.168.10.1, 006 DNS = 192.168.10.2, 015 = `firma.local`.
6. Aktywuj zakres. Если стоит красная стрелка вниз — zakres неактивен.
7. Сервер → ПКМ → Autoryzuj (в домене).
8. На клиенте: `ipconfig /release`, `ipconfig /renew`, `ipconfig /all`.

#### Ловушки на экзамене

- Постоянный IP для конкретного ПК по MAC → **zastrzeżenie**, а не wykluczenie (оно просто убирает адрес из пула).
- Адрес **169.254.x.x** → DHCP не ответил (APIPA), а не «адрес от роутера».
- Порты: сервер **67**, клиент **68**, UDP.
- Брама — опция **003**, DNS — **006**.

#### Проверь себя

1. Что означает первая буква в DORA?
2. Принтер должен всегда получать 192.168.10.50. Что настроить?
3. Клиент получил 169.254.12.7. Что это значит?

<details><summary>Ответ</summary>

1. Discover — клиент ищет DHCP-сервер.
2. Zastrzeżenie (rezerwację) по MAC-адресу принтера.
3. DHCP-сервер не ответил, сработал APIPA.

</details>

## IIS, FTP, WWW

#### Простыми словами

IIS (Internet Information Services) — веб-сервер Microsoft. В нём создаются сайты (witryny) WWW и FTP. У каждого сайта есть папка с файлами, порт и способ входа. Практика: [IIS](#/doc/winserver-iis), [FTP](#/doc/winserver-ftp).

#### Факты и почему так

- WWW: HTTP **80**, HTTPS **443**; FTP: **20 (dane), 21 (sterowanie)**; witryna FTP создаётся в **IIS (serwer sieci Web)**.
- FTP: tryb aktywny/pasywny; uwierzytelnianie anonimowe (выключено → нужен логин/пароль) / podstawowe; FTPS — шифрование.

Почему так:

- У FTP два канала: по 21 идут команды (sterowanie: «покажи список», «скачай файл»), по 20 — сами данные (в активном режиме).
- Tryb aktywny — сервер сам подключается к клиенту для передачи данных (часто блокирует брандмауэр клиента). Tryb pasywny — клиент подключается к серверу, поэтому он лучше проходит через NAT.
- Anonimowe — входить без пароля (логин `anonymous`). Выключили — работает только podstawowe (Basic): логин и пароль учётки Windows. Basic передаёт пароль открыто, поэтому для защиты используют FTPS (FTP поверх SSL/TLS).

#### Пример по шагам: сайт FTP только для пользователей

1. Dodaj role i funkcje → Serwer sieci Web (IIS) → Usługi ról: отметить «Serwer FTP».
2. Menedżer IIS (`inetmgr`) → Witryny → ПКМ → «Dodaj witrynę FTP...».
3. Nazwa `ftp`, ścieżka `C:\ftp`.
4. «Powiązanie i ustawienia protokołu SSL»: port 21, «Bez protokołu SSL» (для FTPS — с сертификатом SSL).
5. Uwierzytelnianie: только Podstawowe (anonimowe выключено).
6. Autoryzacja: указанные пользователи, uprawnienia Odczyt/Zapis.
7. Проверка с клиента: `ftp 10.0.0.1` в cmd.

#### Ловушки на экзамене

- FTP-сайт создаётся в роли **IIS**, а не «Usługi plików i magazynowania».
- Порты FTP — **20 и 21**; 80 — HTTP, 443 — HTTPS.
- Выключили anonimowe → без логина и пароля не войти.

#### Проверь себя

1. По какому порту FTP передаёт команды?
2. Какой режим FTP лучше работает через NAT?

<details><summary>Ответ</summary>

1. 21 (sterowanie).
2. Pasywny.

</details>

## Файловые службы

#### Простыми словами

Файловый сервер — общий «склад» папок для всей фирмы. Есть две двери (права udziału + права NTFS), инструменты для удобства (DFS — одно дерево из папок разных серверов) и контроль порядка (FSRM — квоты и запрет типов файлов). Практика: [общие папки](#/doc/winserver-shares).

#### Факты и почему так

- Udostępnianie: права udziału + NTFS (действует более строгое). Ukryty udział `nazwa$`. **Mapowanie** — `net use Z: \\serwer\dane` или GPO.
- **DFS**: przestrzenie nazw (единое дерево общих папок) + replikacja.
- **FSRM (Menedżer zasobów serwera plików)**:
  - **Przydziały (quotas)** на папку: **twardy** (запрещает запись сверх лимита) / **miękki** (только уведомление/мониторинг);
  - **Ekranowanie plików** — блокировка типов файлов (напр. .mp3, .exe);
  - **Raporty magazynu**.
- **Przydziały dyskowe NTFS** — на том и на пользователя (Właściwości dysku → Przydział).
- **Kopie w tle (Shadow Copies)** — предыдущие версии файлов.

Почему так:

- Более строгое из share и NTFS — потому что по сети нужно пройти обе двери (подробно в конспекте Windows, раздел «Права NTFS и общий доступ»).
- `net use Z: \\serwer\dane`: `Z:` — буква диска, `\\serwer\dane` — путь UNC.
- DFS Namespace: пользователь видит `\\firma.local\dane`, а папки внутри физически лежат на разных серверах. Replikacja копирует одинаковые папки между серверами.
- Квота FSRM — на **папку** (сколько можно хранить в ней всем вместе). Twardy — «стена»: больше записать нельзя. Miękki — «сигнализация»: записать можно, но придёт предупреждение.
- Przydziały dyskowe NTFS — на **том и пользователя**: сколько может занять каждый человек на всём диске.
- Kopie w tle — снимки тома по расписанию; пользователь сам возвращает старую версию: файл → Właściwości → Poprzednie wersje.

#### Пример по шагам: квота 100 MB и запрет MP3 на папке

1. Dodaj role i funkcje → Usługi plików i magazynowania → «Menedżer zasobów serwera plików».
2. Menedżer zasobów serwera plików → Zarządzanie przydziałami → Przydziały → Utwórz przydział.
3. Ścieżka `D:\Dane`, limit 100 MB, typ **twardy**.
4. Zarządzanie ekranowaniem plików → Ekrany plików → Utwórz ekran plików → ścieżka `D:\Dane` → grupa plików «Pliki audio i wideo» → aktywne ekranowanie.
5. Проверка: записать файл `.mp3` → отказ.

#### Ловушки на экзамене

- **Twardy** — запрещает запись сверх лимита, **miękki** — только предупреждает.
- Запрет типов файлов — **ekranowanie plików** (FSRM), а не права NTFS.
- Квоты FSRM — на папку, квоты NTFS — на том и пользователя.

#### Проверь себя

1. Какой przydział позволяет превысить лимит, но отправляет уведомление?
2. Как запретить пользователям хранить `.exe` в папке?

<details><summary>Ответ</summary>

1. Miękki.
2. Ekranowanie plików в FSRM.

</details>

## Серверы печати

#### Простыми словами

Принтер подключают к серверу, а сервер раздаёт его по сети. Так админ в одном месте управляет драйверами, очередью и правами: кто может печатать, кто может управлять чужими документами. Практика: [печать](#/doc/winserver-print).

#### Факты и почему так

- `printmanagement.msc` (Zarządzanie drukowaniem); развёртывание принтеров через GPO.
- Права: **Drukuj**, **Zarządzaj dokumentami**, **Zarządzaj drukarką**. Группа с «Zarządzaj dokumentami» не может печатать → дать **Drukuj**.
- Właściwości → Zaawansowane: доступность по часам, приоритет, пул принтеров.

Почему так:

- Drukuj — отправлять документы на печать. Zarządzaj dokumentami — приостанавливать, удалять **чужие** задания в очереди, но это право **не включает** печать. Zarządzaj drukarką — менять настройки самого принтера.
- Dostępność по часам — принтер принимает задания только, например, 8:00–16:00.
- Priorytet: два логических принтера на одно устройство с разным приоритетом — документы шефа печатаются раньше (99 выше 1).
- Pula drukarek — несколько одинаковых принтеров под одним именем; сервер отправляет задание на свободный.

#### Пример по шагам: секретарь управляет очередью и печатает

1. `printmanagement.msc` → Drukarki → принтер → Właściwości → Zabezpieczenia.
2. Добавить группу `Sekretariat`.
3. Отметить Zezwalaj: **Drukuj** и **Zarządzaj dokumentami**.
4. OK.

#### Ловушки на экзамене

- Zarządzaj dokumentami **без** Drukuj → печатать нельзя.
- Pula drukarek — несколько одинаковых устройств под одним логическим принтером (задание идёт на свободное). Priorytet — порядок печати. Это разные настройки.

#### Проверь себя

1. Группа имеет только «Zarządzaj dokumentami». Может ли она печатать?
2. Как сделать, чтобы принтер принимал задания только днём?

<details><summary>Ответ</summary>

1. Нет, нужно добавить право Drukuj.
2. Właściwości → Zaawansowane → «Dostępna od … do …».

</details>

## Hyper-V

#### Простыми словами

Hyper-V позволяет на одном физическом сервере запустить несколько «компьютеров в компьютере» — виртуальных машин (maszyny wirtualne). Каждая ВМ думает, что у неё свой процессор, диск и сеть. Виртуальный коммутатор (przełącznik wirtualny) — это «свитч внутри сервера», к которому подключаются ВМ.

#### Факты и почему так

- Гипервизор **типа 1** (bare-metal); требует **VT-x / AMD-V** (+ SLAT), 64-bit.
- Диски **VHD/VHDX**; **przełączniki wirtualne**: **zewnętrzny** (физическая сеть), **wewnętrzny** (ВМ + хост), **prywatny** (только ВМ); **punkty kontrolne (checkpoints)**; Generacja 1 (BIOS) / 2 (UEFI).
- Альтернативы на клиенте: VirtualBox, VMware (VirtualBox — **не** инструмент удалённого администрирования).

Почему так:

- Тип 1 работает прямо на железе (bare-metal), а Windows сама становится как бы первой ВМ. Тип 2 (VirtualBox) — обычная программа внутри ОС.
- VT-x (Intel) и AMD-V — аппаратная поддержка виртуализации в процессоре, включается в BIOS/UEFI. SLAT — ускорение работы с памятью ВМ.
- VHD — старый формат (до 2 TB), VHDX — новый (до 64 TB, устойчивее к сбоям).
- Przełącznik zewnętrzny — ВМ выходят в настоящую сеть через физическую карту. Wewnętrzny — ВМ видят друг друга и хост, но не сеть. Prywatny — ВМ видят только друг друга.
- Punkt kontrolny — «сохранение в игре»: можно откатить ВМ к этому моменту.
- Generacja 1 — эмулирует старый BIOS, Generacja 2 — UEFI, Secure Boot, загрузка по сети без старых устройств.

#### Пример по шагам: какой przełącznik выбрать

1. ВМ должна выходить в Интернет и быть видна в LAN → **zewnętrzny**.
2. Тестовая сеть ВМ + хост, без доступа в LAN → **wewnętrzny**.
3. Лаборатория из двух ВМ, изолированная даже от хоста → **prywatny**.

Создаётся в Menedżer funkcji Hyper-V → Menedżer przełącznika wirtualnego.

#### Ловушки на экзамене

- Hyper-V — **тип 1**, VirtualBox — тип 2.
- Без VT-x/AMD-V в BIOS роль не заработает.
- «Prywatny» не видит даже хост; «wewnętrzny» — видит хост.

#### Проверь себя

1. Какой przełącznik даёт связь ВМ только между собой?
2. Какая generacja ВМ использует UEFI?

<details><summary>Ответ</summary>

1. Prywatny.
2. Generacja 2.

</details>

## WDS и WSUS

#### Простыми словами

WDS — «установщик Windows по сети»: ПК без флешки и диска загружается по сети с сервера и ставит систему. WSUS — «склад обновлений»: сервер один раз скачивает обновления из Microsoft, админ решает, какие можно ставить, и все ПК берут их из локальной сети.

#### Факты и почему так

- **WDS**: установка ОС по сети через **PXE**; образы `boot.wim` (rozruchowy) и `install.wim` (instalacyjny); требует AD DS, **DHCP**, DNS. Карта сети с PXE позволяет загрузку без диска.
- **WSUS**: сервер скачивает обновления Microsoft, админ их **zatwierdza**, клиенты получают из LAN (настройка через GPO).

Почему так:

- PXE (Preboot eXecution Environment) — умение сетевой карты загрузиться по сети ещё до ОС. Карта получает адрес от DHCP и узнаёт, где сервер загрузки.
- `boot.wim` — маленькая система (Windows PE), которая запускает установку. `install.wim` — сам образ Windows, который ставится на диск.
- WSUS экономит интернет (обновление качается один раз, а не на каждый ПК) и даёт контроль: сначала проверить, потом zatwierdzić (одобрить). Клиентам адрес WSUS задают через GPO.

#### Пример по шагам: установка Windows на 20 ПК по сети

1. На сервере есть AD DS, DNS, DHCP.
2. Dodaj role i funkcje → Usługi wdrażania systemu Windows.
3. Konsola WDS → настроить сервер → добавить obraz rozruchowy `boot.wim` и obraz instalacyjny `install.wim` (из папки `sources` на DVD Windows).
4. На ПК в BIOS/UEFI включить загрузку по сети (PXE), нажать F12.
5. ПК загрузит `boot.wim` и начнёт установку из `install.wim`.

#### Ловушки на экзамене

- Установка ОС по сети — **WDS**, а не WSUS и не RDS.
- WDS не работает без **DHCP** (клиент PXE должен получить адрес).
- WSUS сам не ставит всё подряд: обновления **zatwierdza** администратор.

#### Проверь себя

1. Какой образ WDS запускает установку, а какой содержит систему?
2. Чем WSUS помогает фирме с медленным интернетом?

<details><summary>Ответ</summary>

1. `boot.wim` — загрузочный, `install.wim` — установочный.
2. Обновления скачиваются из Интернета один раз, а ПК берут их из LAN.

</details>

## Резервное копирование и RAID в Windows Server

#### Простыми словами

Копия (kopia zapasowa) спасает данные после ошибки человека, вируса или поломки. RAID — другое: он защищает от поломки **одного диска** прямо во время работы, но не от случайного удаления файла (удаление сразу «зеркалится»). Нужны оба.

#### Факты и почему так

- **Kopia zapasowa systemu Windows Server** (`wbadmin`): pełna, przyrostowa, **stan systemu (System State)**, **odtworzenie bare-metal**; восстановление AD — режим **DSRM**.
- Нельзя делать периодические копии на **DVD-ROM** (только чтение).
- RAID программно — **dyski dynamiczne** (`diskmgmt.msc`/diskpart):

| Wolumin | RAID | Мин. дисков | Ёмкость |
|---|---|---|---|
| prosty | — | 1 | |
| łączony (spanned) | JBOD | 2 | сумма |
| **rozłożony (striped)** | **RAID 0** | 2 | сумма, без защиты |
| **dublowany (mirrored)** | **RAID 1** | 2 | половина |
| **RAID-5** | RAID 5 | **3** | (n−1) × C — только Server |

- **Storage Spaces (Miejsca do magazynowania)**: simple, two-way/three-way mirror, parity.
- Надёжность + производительность на сервере → **RAID 1** (в вариантах CKE); hot-swap диски.

Почему так:

- Pełna — копирует всё. Przyrostowa (инкрементальная) — только то, что изменилось с прошлой копии: быстро и мало места.
- Stan systemu — реестр, база AD, загрузочные файлы: всё, что нужно, чтобы «оживить» роль сервера.
- Odtworzenie bare-metal — восстановить сервер на «голое» железо, даже на новый диск.
- DSRM (Directory Services Restore Mode) — особый режим загрузки DC, в котором база AD не запущена и её можно восстановить. Пароль DSRM задают при повышении сервера до DC.
- DVD-ROM — только чтение (Read Only Memory), записать на него нельзя.
- RAID 5: данные + контрольная сумма (parity) распределены по всем дискам. Один диск можно потерять. Ёмкость: (n−1) × C, где n — число дисков, C — ёмкость одного.
- Storage Spaces — современная замена: simple (как RAID 0), mirror (как RAID 1, две или три копии), parity (как RAID 5).
- Hot-swap — диск меняется без выключения сервера.

#### Пример по шагам: считаем ёмкость

Есть 4 диска по 2 TB.

1. Rozłożony (RAID 0): 4 × 2 = **8 TB**, защиты нет.
2. Dublowany (RAID 1): работает на 2 дисках → 2 TB (половина от 4 TB).
3. RAID-5: (4 − 1) × 2 = **6 TB**, выдерживает отказ одного диска.

#### Ловушки на экзамене

- RAID-5 — минимум **3** диска, а не 2.
- Striped (rozłożony) = RAID 0, **без защиты**.
- Восстановление AD — **DSRM**, а не tryb awaryjny.
- DVD-ROM не подходит для регулярных копий: на него нельзя записать.

#### Проверь себя

1. Какая ёмкость RAID-5 из 3 дисков по 1 TB?
2. Как называется копия только изменённых с прошлого раза данных?
3. В каком режиме восстанавливают базу AD?

<details><summary>Ответ</summary>

1. (3 − 1) × 1 TB = 2 TB.
2. Przyrostowa (инкрементальная).
3. DSRM.

</details>

## Мониторинг и удалённое управление

#### Простыми словами

Админ должен знать, что происходит на сервере (журналы, нагрузка, стабильность), и уметь управлять им, не сидя рядом (удалённо). Журналы — «чёрный ящик» сервера, мониторы — «приборная панель», RDP — «удалённые руки».

#### Факты и почему так

- **Podgląd zdarzeń → Zabezpieczenia** — **успешные/неудачные входы** и операции с файлами (после включения аудита).
- **Monitor niezawodności** — **indeks stabilności** (1–10); Monitor wydajności (`perfmon`); Menedżer zadań; Monitor zasobów.
- RDP (3389), PowerShell Remoting, RSAT; VNC (RealVNC — полный удалённый контроль).
- SNMP: менеджер ↔ агент; агент сам сообщает о событии сообщением **trap**.

Почему так:

- Входы и доступ к файлам пишутся в журнал Zabezpieczenia только если включён аудит (через GPO: Zasady inspekcji). Без аудита журнал пустой.
- Indeks stabilności — оценка от 1 до 10: чем больше сбоев за последние дни, тем ниже.
- RSAT (Remote Server Administration Tools) — консоли сервера на обычном Windows 11: админ управляет AD с рабочего ПК.
- SNMP (Simple Network Management Protocol): менеджер опрашивает агентов на устройствах. Trap — агент **сам** сразу сообщает о проблеме, не дожидаясь опроса.

#### Пример по шагам: кто пытался войти ночью

1. GPO → Konfiguracja komputera → Zasady → Ustawienia systemu Windows → Ustawienia zabezpieczeń → Zasady lokalne → Zasady inspekcji → «Przeprowadź inspekcję zdarzeń logowania» → Sukces i Niepowodzenie.
2. `gpupdate /force`.
3. `eventvwr.msc` → Dzienniki systemu Windows → Zabezpieczenia.
4. Фильтр по событиям 4624 (udane logowanie) и 4625 (nieudane).

#### Ловушки на экзамене

- Попытки входа — журнал **Zabezpieczenia**, а не System и не Aplikacja.
- Trap отправляет **агент**, а не менеджер.
- Indeks stabilności — в Monitorze niezawodności, а не в Menedżerze zadań.

#### Проверь себя

1. Где смотреть индекс стабильности сервера?
2. Как называется сообщение SNMP, которое агент шлёт сам?

<details><summary>Ответ</summary>

1. Monitor niezawodności (`perfmon /rel`).
2. Trap.

</details>

## Частые ловушки на экзамене

#### Простыми словами

Сводка вопросов, где ошибаются чаще всего. После каждого пункта — причина в одну фразу. Непонятно — вернись к разделу выше.

#### Список с пояснениями

- Лес = **минимум одно дерево (один домен)**; учётки домена хранятся в **базе данных DC**. Первый домен сразу образует и дерево, и лес.
- Перед AD DS нужен **DNS**; клиент в домен — его DNS должен указывать на DC. Иначе клиент не найдёт записи SRV.
- **Lokalna domeny** — права только в своём домене; **globalna** — члены только из своего домена; Wszyscy — наименьшие права.
- **Mandatory = NTUSER.MAN**; **tymczasowy** — когда mobilny не загрузился, удаляется после выхода.
- Новая зона прямого просмотра автоматически создаёт **SOA и NS**; имя → IPv4 = **A**, алиас = **CNAME**.
- Конкретный IP для ПК по MAC → **zastrzeżenie (rezerwacja) DHCP**; без DHCP → **169.254.x.x (APIPA)**.
- FTP-сайт создаётся в роли **IIS (serwer sieci Web)**; порты FTP **20 и 21**.
- Установка ОС по сети → **WDS**; маршрутизация → **Usługi zasad i dostępu sieciowego / Routing i dostęp zdalny**.
- **`dsrm`** удаляет OU; **`redircmp`** — OU по умолчанию для компьютеров; **`gpresult`** — итоговые политики.
- Сложность пароля → **минимум 6 знаков**; maks. okres 0 → пароль никогда не истекает.

#### Проверь себя

1. Какую роль нужно поставить до или вместе с AD DS?
2. Какой командой показать итоговые политики на клиенте?
3. Какой профиль появляется, если mobilny не загрузился?

<details><summary>Ответ</summary>

1. Serwer DNS.
2. `gpresult /r`.
3. Tymczasowy.

</details>
