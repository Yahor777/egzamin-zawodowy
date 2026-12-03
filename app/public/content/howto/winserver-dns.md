# Windows Server: DNS — зоны, записи A/CNAME/PTR, SOA, nslookup

DNS-сервер отвечает на вопрос «какой адрес у имени» (зона **прямого** просмотра, *strefa wyszukiwania do przodu*) и «какое имя у адреса» (зона **обратного** просмотра, *strefa wyszukiwania wstecznego*). Клиент спрашивает **только тот сервер, что указан у него в настройках DNS** — если там 8.8.8.8, твои записи он не увидит.

На экзамене (листы 2024-06-01, 2026-01-02, 2024-01-01) встречается: роль *Serwer DNS*, зона `egzamin.local` / `pracownia.local`, запись хоста (A), псевдоним (CNAME), обратная зона с PTR, интервалы SOA.

## 1. Порядок шагов

1. **Статический адрес сервера**, предпочитаемый DNS — `127.0.0.1` (*localhost*).
2. **Роль**: *Menedżer serwera* → *Zarządzaj* → *Dodaj role i funkcje* → *Serwer DNS* → *Dodaj funkcje* → *Zainstaluj*.
3. **Консоль**: *Narzędzia* → *DNS* (`dnsmgmt.msc`). Дерево: *ИМЯ_СЕРВЕРА* → *Strefy wyszukiwania do przodu*, *Strefy wyszukiwania wstecznego*, *Punkty zaufania*, *Usługi przesyłania dalej warunkowego*.
4. **Зона прямого просмотра** → записи **A**, **CNAME**, при необходимости **MX**.
5. **Зона обратного просмотра** → записи **PTR**.
6. **Свойства зоны** → вкладка SOA (интервалы), если требует лист.
7. **Клиент**: DNS = адрес сервера, проверка `nslookup`.

## 2. Kreator nowych stref — каждое поле

ПКМ на *Strefy wyszukiwania do przodu* (или *wstecznego*) → **Nowa strefa…**

| Страница мастера | Что выбрать | Что это значит |
|---|---|---|
| *Typ strefy* | **Strefa podstawowa** | основная зона: записи хранятся и меняются на этом сервере. Нужна почти всегда |
| | *Strefa pomocnicza* | копия зоны другого сервера (только чтение), данные приходят «transferem strefy» с *serwera głównego* |
| | *Strefa skrótowa* | копия только записей NS/SOA/A серверов имён — сервер не авторитетен для зоны |
| | *Przechowuj strefę w usłudze Active Directory* | галочка доступна только на **контроллере домена**; без домена — серая, зона хранится в файле |
| *Zakres replikacji strefy…* | (только с AD) *Do wszystkich serwerów DNS uruchomionych na kontrolerach domeny w tej domenie* | на какие DC копировать зону |
| *Nazwa strefy* (прямая) | `egzamin.local` | имя домена из листа, **без точки в конце** |
| *Nazwa strefy wyszukiwania wstecznego* | **Strefa wyszukiwania wstecznego IPv4** | обратная зона для IPv4 |
| | *Identyfikator sieci*: `192.168.1` | сеть **в обычном порядке**, только октеты сети (/24 → три октета). Имя зоны мастер построит сам: `1.168.192.in-addr.arpa` |
| *Plik strefy* | *Utwórz nowy plik o tej nazwie*: `egzamin.local.dns` | файл зоны в `%SystemRoot%\system32\dns` (нет на DC с AD) |
| *Aktualizacja dynamiczna* | **Nie zezwalaj na aktualizacje dynamiczne** | записи добавляешь только ты, вручную (для экзамена — так) |
| | *Zezwalaj na zabezpieczone oraz niezabezpieczone…* | любой клиент может сам регистрировать имя — небезопасно |
| | *Zezwalaj tylko na zabezpieczone…* | только для зон в AD |
| *Kończenie pracy…* | **Zakończ** | зона появляется в дереве, внутри уже есть записи **SOA** и **NS** |

## 3. Записи — каждое поле

ПКМ на зоне → нужный пункт.

**Nowy host (A lub AAAA)…**

| Поле | Пример | Пояснение |
|---|---|---|
| *Nazwa (jeżeli pole pozostanie puste, użyta zostanie nazwa domeny nadrzędnej)* | `pracownia` | только **короткое** имя, без зоны |
| *W pełni kwalifikowana nazwa domeny (FQDN)* | `pracownia.egzamin.local.` | заполняется само — проверь глазами |
| *Adres IP* | `172.16.0.2` | IPv4 → запись **A**, IPv6 → **AAAA** |
| *Utwórz skojarzony rekord wskaźnika (PTR)* | ☑ | сразу создаст PTR, **если обратная зона уже есть**; иначе предупреждение |
| кнопки | **Dodaj hosta**, потом **Gotowe** | окно не закрывается само — можно добавить следующий хост |

**Nowy alias (CNAME)…** — второе имя для существующего хоста.

| Поле | Пример | Пояснение |
|---|---|---|
| *Nazwa aliasu* | `INF02` / `www` | короткое имя псевдонима |
| *W pełni kwalifikowana nazwa domeny (FQDN) hosta docelowego* | `pracownia.egzamin.local.` | **полное** имя цели. Удобно: **Przeglądaj…** → выбрать хост. Голое `pracownia` превратится в `pracownia.` — такое имя не найдётся |

**Nowa usługa wymiany poczty (MX)…** — *Host lub domena podrzędna* (обычно пусто), *FQDN serwera poczty* (`poczta.egzamin.local.`), *Priorytet serwera poczty* (по умолчанию 10, меньше — важнее).

**Nowy wskaźnik (PTR)…** (в обратной зоне) — *Adres IP hosta* (`192.168.1.101`), *Nazwa hosta* (`app.egzamin.local.`, кнопка *Przeglądaj…*). Другой путь: запись A → *Właściwości* → **Aktualizuj skojarzony rekord wskaźnika (PTR)**.

В списке записей: имя `(identyczny jak folder nadrzędny)` = сама зона (@); колонка *Sygnatura czasowa* = `statyczna` для ручных записей.

## 4. Свойства зоны: SOA, серверы имён, трансферы

ПКМ на зоне → **Właściwości**. Вкладки: *Ogólne*, **Adres startowy uwierzytelnienia (SOA)**, *Serwery nazw*, *WINS*, *Transfery stref*.

| Поле SOA | По умолчанию | Значение |
|---|---|---|
| *Numer seryjny* | 1 → растёт | версия зоны: каждое изменение записей увеличивает на 1 (кнопка *Zwiększ* — вручную) |
| *Serwer podstawowy* | `win-serwer.` | основной сервер зоны |
| *Osoba odpowiedzialna* | `hostmaster.egzamin.local.` | e-mail администратора, `@` заменён точкой |
| **Interwał odświeżania** | 15 minuty | как часто вторичный сервер проверяет номер серии |
| **Interwał ponawiania prób** | 10 minuty | через сколько повторить, если проверка не удалась |
| **Wygasa po** | 1 dni | через сколько вторичный сервер перестаёт отвечать без связи с основным |
| *Minimalny (domyślny) czas wygaśnięcia (TTL)* | 1 godziny | сколько клиенты кэшируют ответ |
| *Czas wygaśnięcia (TTL) dla tego rekordu* | `0 :1 :0 :0` | TTL самой записи SOA (DDDDD:GG.MM.SS) |

Число и **единица** — отдельно: «10 minut» = `10` + `minuty`, «12 godzin» = `12` + `godziny`. Частая ошибка — оставить `minuty` при «12 godzinach».

*Serwery nazw* — список NS (свой сервер уже есть, *Dodaj…* — ещё один). *Transfery stref* — *Zezwalaj na transfery stref*: *Do dowolnego serwera* / *Tylko do serwerów wymienionych na karcie Serwery nazw* / *Tylko do następujących serwerów*. *Ogólne* — тип зоны, файл, *Aktualizacje dynamiczne*.

## 5. Проверка с клиента

`ncpa.cpl` → *Ethernet* → *Właściwości* → *IPv4* → *Użyj następujących adresów serwerów DNS* → **адрес сервера**.

```
nslookup www.egzamin.local
nslookup 192.168.1.1
ping www.egzamin.local
```

| Ответ | Что значит |
|---|---|
| `Nazwa: serwer.egzamin.local` + `Aliases: www.egzamin.local` | CNAME работает: псевдоним → хост |
| `Nazwa: serwer.egzamin.local` на `nslookup 192.168.1.1` | PTR работает |
| `Serwer: UnKnown` | у самого DNS-сервера нет PTR для его адреса — не ошибка, но после обратной зоны пропадёт |
| `Non-existent domain` | сервер отвечает, но такой записи/зоны нет (опечатка, нет обратной зоны) |
| `DNS request timed out` | клиент спрашивает не тот сервер, нет роли DNS, нет связи |

`ping` по псевдониму показывает **настоящее** имя: `Badanie serwer.egzamin.local [192.168.1.1]`.

<!-- pack-e2 -->
## Проверенные команды PowerShell (сервер)

<!-- e2:ps:dns -->
```powershell
Add-DnsServerPrimaryZone -Name "egzamin.local" -ZoneFile "egzamin.local.dns" # зона прямого просмотра
Add-DnsServerResourceRecordA -ZoneName "egzamin.local" -Name "serwer" -IPv4Address "192.168.5.1" # запись A
Add-DnsServerResourceRecordCName -ZoneName "egzamin.local" -Name "www" -HostNameAlias "serwer.egzamin.local" # псевдоним
Add-DnsServerPrimaryZone -NetworkId "192.168.5.0/24" -ZoneFile "5.168.192.in-addr.arpa.dns" # обратная зона
Add-DnsServerResourceRecordPtr -ZoneName "5.168.192.in-addr.arpa" -Name "1" -PtrDomainName "serwer.egzamin.local" # PTR
Get-DnsServerResourceRecord -ZoneName "egzamin.local" # список записей
Resolve-DnsName www.egzamin.local # проверка имени
```

## Проверка перед сдачей

1. Роль *Serwer DNS* установлена, у сервера статический адрес.
2. Зона с **точным** именем из листа — *Strefa podstawowa*.
3. Записи A/CNAME/PTR: имя и адрес совпадают с листом, CNAME указывает на **FQDN** хоста.
4. Обратная зона — для **той** подсети, где адрес хоста.
5. SOA: числа **и единицы** совпадают с листом.
6. На клиенте DNS = сервер; `nslookup` даёт ответ, а не `Non-existent domain`.

| Типовая формулировка | Шаги |
|---|---|
| `utwórz nową strefę wyszukiwania do przodu` | *Strefy wyszukiwania do przodu → Nowa strefa… → Strefa podstawowa* |
| `ustaw nowy rekord hosta` | *Nowy host (A lub AAAA)…* |
| `ustaw nowy alias dla hosta docelowego` | *Nowy alias (CNAME)… → Przeglądaj…* |
| `utwórz strefę wyszukiwania wstecznego dla podsieci` | *Strefy wyszukiwania wstecznego → Nowa strefa… → IPv4 → Identyfikator sieci* |
| `dodaj rekord PTR` | *Nowy wskaźnik (PTR)…* или галочка PTR в записи A |
| `interwał odświeżania / ponawiania prób / wygasanie` | *Właściwości strefy → Adres startowy uwierzytelnienia (SOA)* |
