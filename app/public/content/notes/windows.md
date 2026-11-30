# Windows: администрирование клиентской ОС (System Windows)

Это урок, а не шпаргалка. В каждом разделе: «простыми словами», факты с объяснением, пример по шагам, ловушки теста и вопросы для самопроверки. Польские термины даны в скобках, названия окон и консолей — точно как в польской Windows 11.

Пошаговые инструкции для симулятора: [пользователи и группы](#/doc/windows-users), [сеть и ping](#/doc/windows-net), [пакетные файлы .bat](#/doc/windows-bat), [общие папки и NTFS](#/doc/winserver-shares).

## Редакции и лицензии

#### Простыми словами

Windows продаётся в нескольких редакциях (edycje): чем «старше» редакция, тем больше функций для фирм. Дома хватает Home, в школе и офисе нужна Pro, потому что только она умеет входить в домен. Лицензия — это договор: что ты можешь делать с программой (сколько ставить, можно ли переносить, платить ли). Названия лицензий на экзамене угадываются по английскому слову.

#### Факты и почему так

- Windows 10/11: **Home**, **Pro** (BitLocker, присоединение к домену, gpedit.msc, хост RDP, Hyper-V), Enterprise, Education.
- Windows 7: Starter, Home Basic/Premium, Professional, Enterprise, **Ultimate** (BitLocker — в Enterprise/Ultimate). **Aero** — прозрачный «стеклянный» интерфейс Vista/7.
- Требования Win 7/10: CPU 1 GHz, RAM **1 GB (32-bit) / 2 GB (64-bit)**, диск 16/20 GB. 32-bit видит ≤ 4 GB RAM.
- **DirectX 12** → Windows 10+.
- **HCL** (Hardware Compatibility List) — список совместимого оборудования Microsoft.

Почему так:

- В Home нет функций «для фирмы»: шифрования BitLocker, входа в домен (przyłączenie do domeny), редактора `gpedit.msc`, приёма подключений Pulpitu zdalnego (быть хостом RDP), виртуализации Hyper-V. Если вопрос про любую из них — нужна Pro или выше.
- 32-битная система адресует 2³² байт = 4 GB, поэтому больше 4 GB RAM она не «видит».
- Первая цифра требований: 1 GB для 32-bit и 2 GB для 64-bit; диск 16 GB (32-bit) и 20 GB (64-bit).
- HCL — проверить заранее, будет ли железо работать с этой версией Windows.

| Лицензия | Суть |
|---|---|
| **OEM** | привязана к ПК (**płycie głównej**); нельзя заменить исправную плату на лучшую с переносом лицензии |
| BOX / Retail | можно переносить на другой ПК |
| MOLP / Volume | корпоративные |
| **CAL** | Client Access License — доступ клиентов к услугам **Windows Server** |
| Freeware | бесплатно |
| **Shareware** | бесплатно **на время тестов** перед покупкой (WinRAR) |
| **Trialware** | полный функционал, но **ограниченное число запусков/время** |
| Demo / **Liteware** | урезанная функциональность по сравнению с платной |
| Adware | бесплатно с рекламой |
| **Donationware** | можно менять/распространять, **добровольное пожертвование** автору |
| **Postcardware** | плата — **открытка автору** |
| GNU GPL / **MPL** | открытые (Firefox — **Mozilla Public License**) |

Как узнавать по слову:

- OEM — Original Equipment Manufacturer: Windows, которая пришла вместе с компьютером. Она «живёт» на материнской плате (płyta główna) и умирает вместе с ней.
- BOX — коробочная версия, её можно перенести (сначала удалить со старого ПК).
- CAL — не Windows, а **право клиента пользоваться сервером**.
- Share — «поделиться попробовать», trial — «пробный срок/число запусков», lite — «облегчённая», ad — реклама, donation — пожертвование, postcard — открытка.
- Авторские имущественные права: **70 лет** после смерти (последнего живого соавтора). Публикация образа Windows 7 Home — нарушение.

#### Пример по шагам: какую лицензию выбрать

Вопрос: «Фирма хочет поставить на ПК программу бесплатно, проверить 30 дней и потом купить». Как решаем:

1. Есть ли ограничение функций? Нет — значит не Liteware и не Demo.
2. Ограничение — время проверки перед покупкой. Это Shareware (или Trialware, если в вопросе «ограниченное число запусков/дни, но полный функционал»).
3. Читаем варианты: выбираем тот, где ключевое слово совпадает с условием.

#### Ловушки на экзамене

- OEM **нельзя** перенести на новую плату, даже если старая исправна.
- CAL — это не лицензия на Windows клиента, а на доступ к **серверу**.
- Postcardware — открытка, а не «бесплатно с рекламой» (это Adware).
- BitLocker в Windows 7 — только Enterprise и Ultimate, не Professional.

#### Проверь себя

1. Можно ли перенести лицензию OEM на другой компьютер?
2. Сколько RAM видит 32-битная Windows?
3. Какой лицензии соответствует «автор просит прислать открытку»?

<details><summary>Ответ</summary>

1. Нет, она привязана к материнской плате.
2. Не больше 4 GB.
3. Postcardware.

</details>

## Файловые системы (systemy plików)

#### Простыми словами

Файловая система — это «оглавление и правила хранения» на разделе: как записываются файлы, какой может быть их максимальный размер, можно ли задать права. Старая FAT32 простая, но без прав и с пределом 4 GB на файл. NTFS — основная ФС Windows, умеет права, шифрование, квоты.

#### Факты и почему так

| ФС | Макс. файл | Особенности |
|---|---|---|
| FAT32 | **4 GB** | без прав и шифрования; Windows форматирует до 32 GB; сильно фрагментируется |
| exFAT | огромный | флешки, карты SDXC |
| **NTFS** | 16 TB+ | **права доступа (ACL)**, **EFS-шифрование**, сжатие, **przydziały dyskowe (квоты)**, журнал, хардлинки |
| ReFS | | серверы, устойчивость |
| ext2/3/4 | | Linux — **Windows по умолчанию не поддерживает** |

- Конвертация FAT32 → NTFS без потери данных: **`convert C: /fs:ntfs`** (обратно нельзя).
- Ограничить доступ к папкам/файлам/дискам пользователям — только на **NTFS**.

Почему так:

- FAT32 хранит размер файла в 32-битном поле, отсюда предел 4 GB. Фильм 5 GB на такую флешку не скопировать.
- exFAT придумали для флешек: нет предела 4 GB, но и прав нет.
- NTFS ведёт журнал (dziennik) — после сбоя питания быстро восстанавливается. ACL (Access Control List) — список «кто и что может» для каждого файла. Квоты (przydziały dyskowe) — лимит места на пользователя.
- `convert C: /fs:ntfs`: `C:` — какой диск, `/fs:ntfs` — в какую файловую систему (fs = file system). Обратной команды нет — только форматирование с потерей данных.

#### Пример по шагам: выбор ФС

Задача: флешка 64 GB для переноса фильма 8 GB между Windows-ПК, права не нужны.

1. Файл больше 4 GB → FAT32 отпадает.
2. Права не нужны, флешка → подходит exFAT (NTFS тоже работает, но для съёмных дисков обычно exFAT).
3. Если бы нужно было ограничить доступ пользователям → только NTFS.

#### Ловушки на экзамене

- «Szyfrowanie EFS / uprawnienia / przydziały» — только NTFS, не FAT32 и не exFAT.
- `convert` работает только в сторону NTFS.
- Windows сама не читает ext4 — нужна дополнительная программа.

#### Проверь себя

1. Почему на FAT32 не копируется файл 6 GB?
2. Как перевести диск `D:` с FAT32 на NTFS без потери данных?

<details><summary>Ответ</summary>

1. Максимальный размер файла в FAT32 — 4 GB.
2. `convert D: /fs:ntfs`.

</details>

## Права NTFS и общий доступ

#### Простыми словами

Есть две независимые «двери». Первая — права NTFS (uprawnienia NTFS, вкладка «Zabezpieczenia»): действуют всегда, и при входе за этим ПК, и по сети. Вторая — права udziału (общего доступа, «Udostępnianie zaawansowane → Uprawnienia»): действуют только при доступе по сети. Пользователь по сети проходит обе двери, поэтому получает то, что разрешают **обе** — более строгое. Подробная практика: [общие папки и NTFS](#/doc/winserver-shares).

#### Факты и почему так

| Право NTFS | Что даёт |
|---|---|
| **Pełna kontrola** | всё + смена прав и владельца |
| **Modyfikacja** | чтение, запись, **удаление**, **переименование** |
| Odczyt i wykonanie | чтение + запуск |
| Wyświetlanie zawartości folderu | только для папок |
| Odczyt | чтение |
| Zapis | создание/запись (без удаления) |

- **Удалить папку** → Pełna kontrola **или** Modyfikacja. **Переименовать** файл → Modyfikacja.
- **Dziedziczenie** — права переходят с родительского объекта на дочерний. **Odmowa (Deny) важнее Zezwalaj**.
- Права udziału (share): Odczyt, Zmiana, Pełna kontrola. При доступе по сети действует **более строгое** из share и NTFS.

Почему так:

- Права вложены друг в друга, как матрёшки: Odczyt ⊂ Odczyt i wykonanie ⊂ Modyfikacja ⊂ Pełna kontrola. Удаление и переименование впервые появляются на уровне Modyfikacja, поэтому «удалить/переименовать» = минимум Modyfikacja.
- Pełna kontrola добавляет к Modyfikacja только одно: менять права и владельца.
- Zapis без Modyfikacja позволяет создавать и дописывать, но **не удалять**.
- Dziedziczenie (наследование): права папки автоматически получают вложенные файлы. Поэтому серые (неактивные) галочки во вкладке «Zabezpieczenia» — унаследованные.
- Odmowa сильнее Zezwalaj: если хоть одна группа пользователя имеет «Odmów», доступа нет.

Инструменты и связанные понятия:

- Команды: **`icacls`** (просмотр/изменение ACL, напр. `icacls C:\Windows`), `takeown`, `cacls` (стар.).
- **Атрибуты**: `attrib +h -s +r +a plik` (h — ukryty, s — systemowy, r — tylko do odczytu, a — archiwalny). `ATTRIB -S +H TEST.TXT` → снять «системный», поставить «скрытый».
- **Ukryty udział**: имя заканчивается на **`$`** (dane$); административные C$, ADMIN$, IPC$.
- **UNC**: `\\nazwa_komputera\nazwa_zasobu`; профиль: `\\SERWER_2\egzamin$\%USERNAME%`.
- `net share test=C:\Dane` — общий доступ; `net use Z: \\srv\dane` — **mapowanie** (диск с буквой); `net view`.

Расшифровка:

- `icacls` — Integrity Control ACLs, показать и поменять права NTFS из командной строки. `takeown` — take ownership, стать владельцем. `cacls` — старая версия `icacls`.
- `attrib`: `+` поставить, `-` снять. h — hidden, s — system, r — read-only, a — archive. Атрибуты — это не права, а «пометки» файла: например, скрытый файл не виден в Eksploratorze plików, но доступен тому, кто знает имя.
- `$` в конце имени udziału прячет его из списка в «Sieć», но по точному пути `\\serwer\dane$` он открывается.
- UNC (Universal Naming Convention): два обратных слеша, имя компьютера, слеш, имя ресурса. `%USERNAME%` — переменная, вместо неё Windows подставит имя вошедшего.
- `net share ИМЯ=ПАПКА` — опубликовать папку. `net use Z: \\srv\dane` — подключить её как диск `Z:` (mapowanie). `net view` — показать компьютеры или ресурсы в сети.

#### Пример по шагам: какие права в итоге

Папка `D:\Dane` открыта в сеть. Udział: Wszyscy — Odczyt. NTFS: группа Kadry — Modyfikacja. Пользователь Anna в группе Kadry.

1. Anna открывает `\\PC1\Dane` по сети → действуют обе двери.
2. Share: Odczyt. NTFS: Modyfikacja.
3. Берём более строгое → **Odczyt**. Удалить файл она не может.
4. Если Anna сядет за сам `PC1` и откроет `D:\Dane` локально → share не участвует → **Modyfikacja**.
5. Чтобы по сети было «Modyfikacja», надо поднять share до **Zmiana** (или Pełna kontrola).

#### Ловушки на экзамене

- «Usunąć folder» → **Pełna kontrola или Modyfikacja**, а не «Zapis».
- «Zmienić nazwę pliku» → **Modyfikacja**, а не «Odczyt i wykonanie».
- Share Pełna kontrola + NTFS Odczyt → по сети только Odczyt. Share не «пересиливает» NTFS.
- Скрытый udział — `$` **в конце** имени, а не в начале.
- `attrib +h` — атрибут, а не право доступа.

#### Проверь себя

1. Какое минимальное право NTFS нужно, чтобы переименовать файл?
2. Share — Zmiana, NTFS — Odczyt. Что получит пользователь по сети?
3. Что сделает `ATTRIB -S +H TEST.TXT`?

<details><summary>Ответ</summary>

1. Modyfikacja.
2. Odczyt (более строгое из двух).
3. Снимет атрибут «systemowy» и поставит «ukryty».

</details>

## Учётные записи и UAC

#### Простыми словами

Каждый, кто садится за компьютер, входит под своей учётной записью (konto). Учётки собирают в группы, а права дают группам: так проще, чем каждому отдельно. UAC — «охранник у двери»: даже администратор работает с обычными правами, а для опасных действий Windows спрашивает подтверждение. Практика: [пользователи и группы](#/doc/windows-users).

#### Факты и почему так

- Встроенные: **Administrator** (по умолчанию отключён; после отключения **доступен в trybie awaryjnym**), **Gość** (Guest), DefaultAccount. Учётки «Admin» встроенной нет.
- Группы: Administratorzy, Użytkownicy, Goście, Użytkownicy zaawansowani, Operatorzy kopii zapasowych, Użytkownicy pulpitu zdalnego.
- **UAC** (User Account Control) — запрос подтверждения при действиях, требующих прав администратора.
- Инструменты: `lusrmgr.msc`, **`control userpasswords2`** (учётки, автологон), `netplwiz`.

Пояснения:

- Встроенный Administrator отключён по умолчанию из соображений безопасности: его имя все знают, его пробуют взломать первым. В trybie awaryjnym (Safe Mode) он остаётся доступен — запасной вход для ремонта.
- Gość — для случайного человека, без доступа к чужим файлам.
- Użytkownicy pulpitu zdalnego — кому можно подключаться по RDP. Operatorzy kopii zapasowych — могут делать копии, даже не имея прав на сами файлы.
- `lusrmgr.msc` — Local Users and Groups Manager, окно «Użytkownicy i grupy lokalne» (нет в Home). `control userpasswords2` и `netplwiz` открывают одно и то же окно «Konta użytkowników», где можно настроить вход без пароля (автологон).

#### Пример по шагам: дать Jan права администратора через GUI

1. `Win+R` → `lusrmgr.msc`.
2. Grupy → двойной щелчок по «Administratorzy».
3. «Dodaj…» → ввести `jan` → «Sprawdź nazwy» → OK.
4. Jan выйдет и войдёт снова — права применятся при новом входе.

#### Ловушки на экзамене

- Встроенной учётки «Admin» **нет**; есть «Administrator».
- UAC не антивирус и не брандмауэр, а запрос подтверждения.
- Отключённый Administrator всё равно доступен в trybie awaryjnym.

#### Проверь себя

1. Где можно войти под отключённым встроенным Administrator?
2. Какой командой открыть окно настройки автологона?

<details><summary>Ответ</summary>

1. В trybie awaryjnym (Safe Mode).
2. `control userpasswords2` (или `netplwiz`).

</details>

### net user / net accounts

#### Простыми словами

Те же действия с учётками можно сделать в cmd. `net user` работает с **одним пользователем** (создать, удалить, отключить). `net accounts` задаёт **общие правила для всех** (длина пароля, срок действия). Ключи пишутся после косой черты: `/add`, `/delete`, `/active:no` — по сути английские слова. Команды нужно запускать в cmd «Uruchom jako administrator».

#### Факты и почему так

| Команда | Действие |
|---|---|
| `net user egzamin qwerty /add` | создать пользователя с паролем |
| `net user GRACZ * /add` | **запросит ввод пароля** |
| `net user test /delete` | удалить |
| `net user test /active:no` | отключить |
| `net user Test /expires:12/31/2025` | **дата истечения** учётки |
| `net user test /logonpasswordchg:yes` | **сменить пароль при следующем входе** |
| `net user Gość` | показать сведения об учётке |
| `net localgroup Administratorzy jan /add` | добавить в группу |
| `net accounts /minpwlen:11` | **мин. длина пароля** = 11 |
| `net accounts /maxpwage:30` | **макс. срок действия** пароля (дни) |
| `net accounts /minpwage:1` | **мин. срок** — сменить можно через 1 день |
| `net accounts /uniquepw:5` | история паролей |
| `net accounts /lockoutthreshold:3` | блокировка после N попыток |
| `net accounts` | показать текущие правила |

Расшифровка ключей:

- Порядок в `net user`: имя, затем пароль, затем ключ. `*` вместо пароля — «спроси меня», пароль не будет виден на экране и в истории.
- `/active:no` — отключить (учётка остаётся, войти нельзя), `/active:yes` — включить.
- `/expires:` — дата, после которой учётка перестаёт работать. Формат даты зависит от региональных настроек (в примере — месяц/день/год).
- `/logonpasswordchg:yes` — logon password change: при следующем входе Windows потребует сменить пароль.
- `net localgroup ГРУППА ПОЛЬЗОВАТЕЛЬ /add` — сначала группа, потом кто.
- `net accounts`: `minpwlen` — minimum password length, `maxpwage` — maximum password age, `minpwage` — minimum password age, `uniquepw` — сколько старых паролей нельзя повторить, `lockoutthreshold` — порог блокировки.

Сложность и локальная политика:

- **Złożoność hasła** (complexity): **мин. 6 знаков**, 3 из 4 категорий (A-Z, a-z, 0-9, спецзнаки), не содержит имя пользователя.
- `secpol.msc` (Zasady zabezpieczeń lokalnych): zasady haseł, blokady konta, **przypisywanie praw użytkownika** (напр. **zmiana czasu systemowego**), audyt.

Сложность командой `net accounts` не включается — только в `secpol.msc`: Zasady konta → Zasady haseł → «Hasło musi spełniać wymagania co do złożoności».

#### Пример по шагам: лист CKE

Задание: «Utwórz konto `gracz`, hasło ma być podane przy tworzeniu, konto wygasa 31.12.2025, przy pierwszym logowaniu zmiana hasła, minimalna długość haseł 11».

1. Создать с запросом пароля:

```
net user gracz * /add
```

2. Срок действия:

```
net user gracz /expires:12/31/2025
```

3. Смена пароля при входе:

```
net user gracz /logonpasswordchg:yes
```

4. Мин. длина для всех:

```
net accounts /minpwlen:11
```

5. Проверка: `net user gracz` и `net accounts`.

#### Ловушки на экзамене

- `/maxpwage` — **максимальный** срок (через сколько дней пароль надо сменить), `/minpwage` — **минимальный** (раньше скольких дней сменить нельзя). Их часто путают.
- Длина пароля — `net accounts`, а не `net user`.
- Сложность пароля требует **минимум 6 знаков**, а не 8.
- `/active:no` отключает, а не удаляет. Удаление — `/delete`.

#### Проверь себя

1. Как сделать, чтобы пароль надо было менять каждые 30 дней?
2. Что делает `*` в `net user GRACZ * /add`?
3. Как запретить повторять 5 последних паролей?

<details><summary>Ответ</summary>

1. `net accounts /maxpwage:30`.
2. Просит ввести пароль с клавиатуры, не показывая его.
3. `net accounts /uniquepw:5`.

</details>

## Реестр (rejestr)

#### Простыми словами

Реестр — большая база настроек Windows и программ, устроенная как дерево папок. Верхние «папки» называются кустами (gałęzie, klucze główne). По названию куста можно догадаться, что там: CURRENT_USER — настройки того, кто сейчас вошёл, LOCAL_MACHINE — всего компьютера.

#### Факты и почему так

| Куст | Содержимое |
|---|---|
| **HKCR** (HKEY_CLASSES_ROOT) | **ассоциации типов файлов с приложениями**, COM |
| **HKCU** (HKEY_CURRENT_USER) | настройки **текущего пользователя** |
| **HKLM** (HKEY_LOCAL_MACHINE) | оборудование, ПО, настройки всей машины |
| HKU (HKEY_USERS) | профили всех пользователей |
| HKCC (HKEY_CURRENT_CONFIG) | текущий аппаратный профиль |

- `regedit`: **Eksportuj** — копия (.reg); **Importuj** — восстановление.
- Файлы кустов: `%SystemRoot%\System32\config`; профиль пользователя — `NTUSER.DAT`.
- Ассоциации из командной строки: **`assoc`** (.txt=txtfile), `ftype`.

Почему так:

- «Classes» — классы файлов: какое расширение какой программой открывать. Поэтому вопрос «skojarzenia plików z aplikacjami» → HKCR.
- HKCU — это на самом деле «окно» в часть HKU, принадлежащую вошедшему пользователю. На диске эта часть хранится в его `NTUSER.DAT`.
- Экспорт сохраняет выбранную ветку в текстовый файл `.reg`; импорт (или двойной клик по `.reg`) записывает её обратно.
- `assoc .txt` покажет `.txt=txtfile` — расширение связано с типом `txtfile`. `ftype txtfile` покажет, какая программа открывает этот тип.

#### Пример по шагам: резервная копия ветки перед правкой

1. `Win+R` → `regedit`.
2. Выделить нужный ключ (например, `HKEY_CURRENT_USER\Software`).
3. Plik → Eksportuj… → имя `kopia.reg` → Zapisz.
4. Делаем изменения.
5. Если что-то сломалось: Plik → Importuj… → `kopia.reg`.

#### Ловушки на экзамене

- Ассоциации файлов — **HKCR**, а не HKCU.
- Копия реестра — **Eksportuj**, а не «Zapisz jako».
- HKLM — для всех пользователей, HKCU — только для текущего.

#### Проверь себя

1. В каком кусте настройки только текущего пользователя?
2. Как восстановить ветку из файла `.reg`?

<details><summary>Ответ</summary>

1. HKEY_CURRENT_USER (HKCU).
2. В regedit: Plik → Importuj (или двойной клик по `.reg`).

</details>

## Консоли *.msc и утилиты

#### Простыми словами

В Windows много встроенных «панелей управления» для админа. Большинство из них — файлы `.msc` (Microsoft Saved Console), которые открывает программа `mmc`. Запускать их быстрее всего через `Win+R`. Название файла — сокращение английского имени: `devmgmt` = device management, `diskmgmt` = disk management, `eventvwr` = event viewer.

#### Факты и почему так

| Команда | Что открывает |
|---|---|
| `mmc` | пустая консоль для оснасток (przystawki) |
| **`devmgmt.msc`** | **Menedżer urządzeń** — список устройств, драйверы (обновить/откатить), конфликты IRQ/DMA/память; «!» = проблема |
| **`diskmgmt.msc`** | **Zarządzanie dyskami** — разделы, буквы, форматирование |
| `compmgmt.msc` | Zarządzanie komputerem (всё вместе) |
| **`services.msc`** | службы: запуск/остановка, тип запуска |
| **`eventvwr.msc`** | **Podgląd zdarzeń**: Aplikacja, **Zabezpieczenia (попытки входа, аудит)**, System |
| **`perfmon.msc`** / `perfmon` | **Monitor wydajności** (и niezawodności: `perfmon /rel`) |
| `gpedit.msc` | **Edytor lokalnych zasad grupy** (меню Start, панель задач, «Wszystkie programy») |
| `secpol.msc` | локальная политика безопасности |
| `lusrmgr.msc` | локальные пользователи и группы |
| `taskschd.msc` | **Harmonogram zadań** (запуск программы при входе, много триггеров) |
| `fsmgmt.msc` | общие папки |
| `wf.msc` | брандмауэр в режиме повышенной безопасности |
| `certmgr.msc` | сертификаты |
| `msconfig` | **Konfiguracja systemu**: опции загрузки (safe boot, лог), службы, автозапуск (Win 7) |
| `taskmgr` (Ctrl+Shift+Esc) | **Menedżer zadań**: процессы, нагрузка CPU/RAM, **завершить зависшее приложение**, автозапуск (Win 8+) |
| **`resmon`** | Monitor zasobów — влияние процессов на CPU, RAM, диск, сеть |
| `msinfo32` | сведения о системе |
| `systeminfo` | ОС, патчи, RAM, сеть (**число разделов не показывает**) |
| **`dxdiag`** | **DirectX** — параметры видеокарты, звука; проблемы игр/видео |
| `verifier` | **проверка драйверов** |
| `rstrui` | **Przywracanie systemu** (точка восстановления) |
| `cleanmgr`, `dfrgui`/`defrag` | очистка диска, дефрагментация |
| `powershell` | командлеты (cmdlet), объектная логика |
| `wuauclt` / `usoclient` | Windows Update из командной строки |

Как различать похожие:

- Menedżer urządzeń — всё про **устройства и драйверы**. Жёлтый «!» — драйвер не работает или конфликт ресурсов (IRQ — номер прерывания, DMA — канал прямого доступа к памяти).
- Zarządzanie dyskami — всё про **разделы**: создать, удалить, сменить букву, отформатировать.
- Zarządzanie komputerem — «сборник»: внутри есть и Menedżer urządzeń, и Zarządzanie dyskami, и Podgląd zdarzeń, и Usługi.
- Podgląd zdarzeń — журналы. Aplikacja — ошибки программ, System — ошибки Windows и драйверов, Zabezpieczenia — входы в систему и аудит.
- Monitor wydajności — графики нагрузки (liczniki). Monitor niezawodności (`perfmon /rel`) — индекс стабильности по дням.
- Monitor zasobów — какой процесс сколько ест CPU, RAM, диска и сети сейчас. Menedżer zadań — проще, и через него снимают зависшую программу («Zakończ zadanie»).
- `msconfig` — как будет загружаться Windows (tryb awaryjny, лог загрузки, службы). В Win 7 там же был автозапуск; с Win 8 автозапуск переехал в Menedżer zadań.
- `msinfo32` — окно «Informacje o systemie», `systeminfo` — то же текстом в cmd (без числа разделов).
- `dxdiag` — «Narzędzie diagnostyczne DirectX»: видеокарта, звук, версия DirectX.
- `gpedit.msc` — локальные политики: например, убрать «Wszystkie programy» из меню Start.

#### Пример по шагам: «принтер не работает после обновления драйвера»

1. Устройства и драйверы → `devmgmt.msc`.
2. Найти устройство с «!» → Właściwości.
3. Вкладка Sterownik → «Przywróć sterownik» (откатить).
4. Если нужна причина — `eventvwr.msc` → Dzienniki systemu Windows → System.

#### Ловушки на экзамене

- Новый раздел → **diskmgmt.msc**, а не `dsa.msc` (это Active Directory на сервере).
- `perfmon` — мониторинг, а не резервная копия.
- Попытки входа → журнал **Zabezpieczenia**, а не System.
- Конфликты IRQ/DMA → **Menedżer urządzeń**, а не Menedżer zadań.
- `systeminfo` не показывает число разделов.

#### Проверь себя

1. Какой консолью сменить букву диска?
2. Где посмотреть неудачные попытки входа?
3. Чем проверить параметры видеокарты для игры?

<details><summary>Ответ</summary>

1. `diskmgmt.msc` (Zarządzanie dyskami).
2. `eventvwr.msc` → журнал Zabezpieczenia.
3. `dxdiag`.

</details>

### Командная строка (cmd)

#### Простыми словами

cmd — текстовая консоль Windows. Ключи здесь пишутся через косую черту `/`, а не через минус, как в Linux. Многие ключи — первая буква английского слова: `/s` subdirectories, `/f` force или fix, `/r` restart или repair. Скрипты для cmd: [пакетные файлы .bat](#/doc/windows-bat).

#### Факты и почему так

| Команда | Действие |
|---|---|
| `md` / `mkdir`, `rd /s` | создать / удалить каталог |
| `copy`, **`xcopy c:\test f:\test /E`** | копирование, **/E — с подкаталогами (и пустыми)**, /S — без пустых |
| `robocopy` | надёжное копирование/зеркалирование |
| **`move`** | **перенос и переименование** файла; `ren` — только переименование |
| `del`, `dir`, `cd`, `tree`, `cls`, `type` | |
| `color 0A` | **временно** меняет цвет текста/фона окна cmd |
| `tasklist`, `taskkill /PID 123 /F`, `/IM app.exe` | процессы (кто ест память — tasklist) |
| `shutdown /s /r /t 0` | выключение / перезагрузка |
| `chkdsk C: /f /r` | исправление ошибок / поиск bad-секторов (логическая структура) |
| `sfc /scannow`, `DISM /RestoreHealth` | восстановление системных файлов |
| **`cipher`** | **EFS-шифрование** файлов/папок |
| `compact` / **`expand`** | сжатие NTFS / распаковка .cab |
| `whoami`, **`getmac`** | текущий пользователь / MAC-адреса |
| `gpupdate /force`, `gpresult /r` | применить GPO / итоговые политики |
| **`diskpart`** | list disk, select disk 1, clean, `convert gpt`/`convert mbr`, create partition primary, format fs=ntfs quick, assign letter=E |

Расшифровка:

- `md` — make directory, `rd` — remove directory; `/s` — вместе со всем содержимым (subtree).
- `xcopy`: `/E` — все подкаталоги, **даже пустые** (Empty); `/S` — подкаталоги, кроме пустых. `robocopy` (robust copy) — умеет повторы при сбоях и зеркалирование (`/MIR`).
- `move` может и переместить, и переименовать; `ren` (rename) — только переименовать.
- `del` — удалить файл, `dir` — список, `cd` — сменить каталог, `tree` — дерево, `cls` — очистить экран, `type` — показать текстовый файл.
- `color 0A`: первая цифра — фон (0 — чёрный), вторая — текст (A — светло-зелёный). Действует только до закрытия окна.
- `tasklist` — список процессов с памятью. `taskkill`: `/PID` — по номеру, `/IM` — по имени (image name), `/F` — force, принудительно.
- `shutdown`: `/s` — shutdown (выключить), `/r` — restart, `/t 0` — через 0 секунд.
- `chkdsk` (check disk): `/f` — fix, исправить ошибки; `/r` — найти bad-сектора и спасти данные (включает `/f`).
- `sfc` — System File Checker, `/scannow` — проверить сейчас. `DISM /RestoreHealth` — полная форма: `DISM /Online /Cleanup-Image /RestoreHealth`, чинит образ Windows, из которого берёт файлы `sfc`.
- `cipher /e` — зашифровать (encrypt) EFS, `cipher /d` — расшифровать.
- `compact /c` — сжать файлы NTFS. `expand` — достать файлы из архива `.cab`.
- `getmac` — MAC-адреса всех карт. `whoami` — кто я.
- `gpupdate /force` — применить политики заново прямо сейчас. `gpresult /r` — показать, какие политики реально применились (raport).

Пример `diskpart` по строкам (каждая строка — отдельная команда внутри diskpart):

```
diskpart
list disk
select disk 1
clean
convert gpt
create partition primary
format fs=ntfs quick
assign letter=E
```

1. `list disk` — показать диски. 2. `select disk 1` — выбрать второй (счёт с 0). 3. `clean` — стереть таблицу разделов. 4. `convert gpt` — сделать GPT (или `convert mbr`). 5. `create partition primary` — основной раздел на всё место. 6. `format fs=ntfs quick` — быстрое форматирование в NTFS. 7. `assign letter=E` — буква `E:`.

#### Пример по шагам: скопировать папку на флешку целиком

Задача: скопировать `C:\test` со всеми подпапками, включая пустые, на `F:\test`.

1. Копируем дерево → `xcopy` (простой `copy` подпапки не копирует).
2. Нужны и пустые подпапки → `/E`.
3. Итог:

```
xcopy c:\test f:\test /E
```

#### Ловушки на экзамене

- `xcopy /S` пропустит **пустые** папки, `/E` — нет.
- «Przenieść i zmienić nazwę» одной командой → `move`, а не `ren`.
- `color` меняет цвет **временно**, только в этом окне.
- `chkdsk` — логическая структура и bad-сектора, а не «дефрагментация».

#### Проверь себя

1. Как принудительно завершить `notepad.exe`?
2. Как перезагрузить ПК немедленно?
3. Какой командой зашифровать папку EFS?

<details><summary>Ответ</summary>

1. `taskkill /IM notepad.exe /F`.
2. `shutdown /r /t 0`.
3. `cipher /e folder`.

</details>

### Сетевые команды

#### Простыми словами

Когда «нет интернета», админ идёт от простого к сложному: что за адрес у меня (`ipconfig`), есть ли связь (`ping`), где по дороге обрыв (`tracert`), работает ли DNS (`nslookup`). Каждая команда отвечает на свой вопрос. Практика: [сеть и ping](#/doc/windows-net).

#### Факты и почему так

| Команда | Действие |
|---|---|
| `ipconfig /all` | полная конфигурация (MAC, **DNS**, DHCP) |
| `ipconfig /release` / **`/renew`** | освободить / **обновить аренду DHCP** |
| `ipconfig /flushdns` / **`/displaydns`** | очистить / показать **кэш DNS** |
| `ipconfig /registerdns` | обновить аренду и **зарегистрировать имя в DNS** |
| `ping -t -n 5 -l 1000 -a` | бесконечно / число / **размер пакета** / имя |
| **`tracert`** | **trasa pakietów, число маршрутизаторов** |
| `pathping` | трасса + потери |
| **`netstat`** `-a -n -o -r -e` | **активные соединения**; -r = таблица маршрутов; -e = статистика интерфейса |
| `route print` | таблица маршрутизации |
| `arp -a` | таблица ARP (IP ↔ MAC) |
| `nslookup` | запрос к DNS |
| **`netsh`** | конфигурация сетевых интерфейсов (DHCP → статический IP), Wi-Fi, firewall |

Расшифровка ключей:

- `ipconfig` без ключей — коротко (IP, маска, шлюз). `/all` — всё: MAC (Adres fizyczny), DHCP, DNS, время аренды.
- `/release` — отдать адрес DHCP-серверу, `/renew` — попросить новый. Так проверяют, работает ли DHCP.
- `/flushdns` — стереть кэш DNS (после смены записи на сервере). `/displaydns` — показать, что в кэше.
- `/registerdns` — заново зарегистрировать своё имя на DNS-сервере (и обновить аренду DHCP).
- `ping`: `-t` — до Ctrl+C, `-n 5` — 5 пакетов (number), `-l 1000` — размер 1000 байт (length), `-a` — показать имя по IP (address → name). В Windows по умолчанию 4 пакета.
- `tracert` — trace route: список маршрутизаторов до цели. `pathping` — то же плюс % потерь на каждом.
- `netstat`: `-a` — все соединения и слушающие порты, `-n` — цифрами, `-o` — PID процесса (owner), `-r` — таблица маршрутов, `-e` — статистика Ethernet.
- `route print` — таблица маршрутов (то же, что `netstat -r`). `arp -a` — какие MAC соответствуют каким IP в локальной сети.
- `netsh` — network shell, настраивает почти всё сетевое. Пример: статический адрес (`^` в cmd — перенос строки):

```
netsh interface ipv4 set address ^
 name="Ethernet" static ^
 192.168.1.10 255.255.255.0 ^
 192.168.1.1
```

Здесь `static`, затем IP, маска и шлюз.

#### Пример по шагам: читаем `ipconfig /all`

Сокращённый вывод (точки-заполнители убраны):

```
Adres fizyczny: 00-1A-2B-3C-4D-5E
DHCP włączone : Tak
Adres IPv4    : 192.168.1.15
Maska podsieci: 255.255.255.0
Brama domyślna: 192.168.1.1
Serwer DHCP   : 192.168.1.1
Serwery DNS   : 8.8.8.8
```

1. Adres fizyczny — MAC карты.
2. DHCP włączone: Tak → адрес получен автоматически; кто выдал — строка Serwer DHCP.
3. IP и маска → сеть 192.168.1.0/24.
4. Brama domyślna — куда идут пакеты в другие сети (в интернет).
5. Serwery DNS — у кого спрашивать имена.
6. Если бы Adres IPv4 был `169.254.x.x` — DHCP не ответил (APIPA), проверяем `ipconfig /renew` и кабель.

#### Ловушки на экзамене

- «Wyświetlić pamięć podręczną DNS» → `/displaydns`, «wyczyścić» → `/flushdns`.
- DNS-серверы видны только в `ipconfig /all`, не в простом `ipconfig`.
- `ping -l` — размер пакета, а не «число». Число — `-n`.
- «Liczba routerów na trasie» → `tracert`, а не `ping`.
- `netstat -r` — таблица маршрутов; `-e` — статистика интерфейса.

#### Проверь себя

1. Как получить новый адрес от DHCP?
2. Отправить 5 пакетов по 1000 байт на 10.0.0.1?
3. Как увидеть, какой процесс держит соединение?

<details><summary>Ответ</summary>

1. `ipconfig /release`, затем `ipconfig /renew`.
2. `ping -n 5 -l 1000 10.0.0.1`.
3. `netstat -a -n -o` (колонка PID), затем найти PID в `tasklist`.

</details>

## Загрузка и восстановление

#### Простыми словами

Если Windows не загружается или «падает», есть лестница инструментов от мягких к жёстким. Сначала tryb awaryjny (запуск с минимумом драйверов), потом среда восстановления WinRE (отдельная мини-система для ремонта), в конце — восстановление из образа. Главное правило: начинать с наименее вмешивающегося способа.

#### Факты и почему так

- **Tryb awaryjny** (Safe Mode) — минимальный набор драйверов; наименее инвазивная диагностика. Win 7: F8; Win 10: Shift + Uruchom ponownie / WinRE.
- Дополнительные варианты: **rejestrowanie rozruchu** (файл `ntbtlog.txt` со списком загруженных драйверов), **Ostatnia znana dobra konfiguracja**, **tryb debugowania** (устранение ошибок), wyłącz automatyczne ponowne uruchamianie.
- **WinRE** → wiersz poleceń: **`bootrec /fixmbr`** (MBR), `/fixboot`, `/rebuildbcd`, `/scanos`; `bcdedit`; **System Image Recovery** — восстановление из **образа системы**.
- **Shift + F10** во время установки → командная строка.
- Unattended install: файл ответов **`unattend.xml`/`autounattend.xml`** (в старых тестах — `unattend.txt`).
- Dual boot: переустановка Windows затирает загрузчик → **заново установить GRUB**.
- **STOP-ошибки (BSOD)**: `PAGE_FAULT_IN_NONPAGED_AREA` — обращение к неверным данным в памяти; `0xF3 DISORDERLY_SHUTDOWN` — **недостаточно виртуальной памяти**; `INACCESSIBLE_BOOT_DEVICE` — смена AHCI↔IDE; старые/повреждённые драйверы — частая причина.

Почему так:

- В trybie awaryjnym загружаются только базовые драйверы. Если в нём всё работает — виноват какой-то дополнительный драйвер или программа.
- Rejestrowanie rozruchu пишет `ntbtlog.txt` в папку Windows: видно, на каком драйвере загрузка остановилась.
- Ostatnia znana dobra konfiguracja (Win 7) — вернуть настройки реестра с последней удачной загрузки.
- Wyłącz automatyczne ponowne uruchamianie — чтобы при BSOD экран не исчезал сразу и можно было прочитать код ошибки.
- `bootrec`: `/fixmbr` — записать заново главную загрузочную запись (MBR), `/fixboot` — загрузочный сектор раздела, `/rebuildbcd` — пересобрать список систем (BCD), `/scanos` — найти установленные Windows. `bcdedit` — редактировать BCD вручную.
- `INACCESSIBLE_BOOT_DEVICE` после смены режима SATA в BIOS: Windows ставилась с драйвером IDE, а диск теперь в AHCI (или наоборот) — драйвер «не узнаёт» диск.
- Файл ответов (unattend) содержит ответы на вопросы установщика — установка идёт без человека.

Как попасть в tryb awaryjny в Windows 11: Ustawienia → System → Odzyskiwanie → Uruchamianie zaawansowane → «Uruchom ponownie teraz» → Rozwiązywanie problemów → Opcje zaawansowane → Ustawienia uruchamiania → Uruchom ponownie → F4.

#### Пример по шагам: «Windows не грузится после установки нового драйвера»

1. Самое мягкое: tryb awaryjny (F4 в Ustawieniach uruchamiania).
2. Загрузилось → `devmgmt.msc` → откатить или удалить драйвер.
3. Не загрузилось даже так → WinRE → Przywracanie systemu (точка восстановления).
4. Ошибка загрузчика («brak systemu operacyjnego») → WinRE → Wiersz polecenia → `bootrec /fixmbr`, `bootrec /rebuildbcd`.
5. Ничего не помогло → System Image Recovery из образа.

#### Ловушки на экзамене

- Повреждён MBR → **`bootrec /fixmbr`**, а не `chkdsk` и не `sfc`.
- Shift+F10 — командная строка **в установщике**, а не tryb awaryjny.
- `0xF3 DISORDERLY_SHUTDOWN` — нехватка **виртуальной** памяти, не перегрев.
- После переустановки Windows рядом с Linux пропал выбор ОС → переустановить **GRUB**, а не `bootrec`.

#### Проверь себя

1. В каком файле список драйверов, загруженных при старте?
2. Какой BSOD появляется после смены AHCI ↔ IDE?
3. Как открыть командную строку во время установки Windows?

<details><summary>Ответ</summary>

1. `ntbtlog.txt` (включается «rejestrowanie rozruchu»).
2. `INACCESSIBLE_BOOT_DEVICE`.
3. Shift + F10.

</details>

## Память и энергосбережение

#### Простыми словами

Когда физической RAM не хватает, Windows временно выносит часть данных на диск в файл `pagefile.sys` — это виртуальная память. А при гибернации (hibernacja) Windows «фотографирует» всю RAM в `hiberfil.sys` и выключает питание; при включении загружает снимок обратно.

#### Факты и почему так

- **`pagefile.sys`** — **plik wymiany** (виртуальная память). Сообщения о нехватке виртуальной памяти → увеличить RAM / plik stronicowania.
- **`hiberfil.sys`** — копия RAM при **hibernacji**. **Stan wstrzymania (sleep)** — быстрый возврат к работе.
- Размер файла подкачки — **не** персонализация. Персонализация: тема (**kompozycje** — фон, цвета, звуки, заставка), фон, **obszar powiadomień** (иконки на панели задач).

Почему так:

- Sleep (stan wstrzymania, uśpienie) держит данные в RAM под небольшим питанием — поэтому возврат за секунды, но при отключении тока данные пропадут. Hibernacja пишет всё на диск — питание не нужно, но просыпается дольше.
- Plik wymiany = plik stronicowania — два названия одного и того же.
- Размер файла подкачки меняют в: Ustawienia zaawansowane systemu → Wydajność → Ustawienia → Zaawansowane → Pamięć wirtualna. Это настройка производительности, а не внешнего вида.

#### Пример по шагам: «brak pamięci wirtualnej»

1. Причина: RAM + plik wymiany закончились.
2. Быстро: увеличить plik stronicowania (Pamięć wirtualna → Zmień).
3. Надёжно: добавить модуль RAM.

#### Ловушки на экзамене

- `hiberfil.sys` — гибернация, `pagefile.sys` — виртуальная память. Не наоборот.
- Размер pliku wymiany не относится к «Personalizacja».

#### Проверь себя

1. В каком файле хранится копия RAM при гибернации?
2. Что из этого персонализация: обои, размер pliku stronicowania, иконки в obszarze powiadomień?

<details><summary>Ответ</summary>

1. `hiberfil.sys`.
2. Обои и obszar powiadomień; plik stronicowania — нет.

</details>

## Копии и восстановление

#### Простыми словами

Есть два разных вида «спасения»: системы и личных файлов. Punkt przywracania возвращает Windows в прошлое (программы, драйверы, реестр), но твои документы не трогает. Historia plików и kopia zapasowa сохраняют сами документы. Нужно понимать, что именно ты хочешь вернуть.

#### Факты и почему так

- **Punkt przywracania** (System Restore, `rstrui`) — откатывает системные файлы, реестр, программы; **личные файлы не затрагивает**.
- **Historia plików** (Win 10) + **Kopia zapasowa** — восстановление личных файлов/папок.
- **Kopia zapasowa i przywracanie (Windows 7)** — образ системы; `wbadmin`.
- Удалённые файлы → программа recovery (Recuva); после удаления учётки без удаления папки — данные доступны только через recovery (по варианту CKE).
- FileCleaner — **не** восстанавливает из копии.

Почему так:

- Точка восстановления создаётся перед установкой программ и обновлений, чтобы откатить неудачное изменение. Документы специально не трогаются, чтобы не потерять свежую работу.
- Historia plików периодически копирует папки пользователя на другой диск и позволяет вернуть старую версию файла.
- «Kopia zapasowa i przywracanie (Windows 7)» сохранилась и в Win 10/11 под этим именем — она делает образ системы. `wbadmin` — то же из командной строки.
- Удалённый файл физически остаётся на диске, пока место не перезапишут, поэтому программы recovery (Recuva) могут его найти.

#### Пример по шагам: что выбрать

1. «После установки программы Windows работает с ошибками» → Punkt przywracania (`rstrui`).
2. «Случайно перезаписан отчёт, нужна вчерашняя версия» → Historia plików.
3. «Диск умер, нужна вся система» → образ (Kopia zapasowa i przywracanie / `wbadmin`).
4. «Файл удалён, копии нет» → программа recovery.

#### Ловушки на экзамене

- Punkt przywracania **не вернёт** удалённые документы.
- FileCleaner — очистка, а не восстановление.

#### Проверь себя

1. Затронет ли точка восстановления файлы в «Dokumenty»?
2. Какой командой запустить Przywracanie systemu?

<details><summary>Ответ</summary>

1. Нет, личные файлы не меняются.
2. `rstrui`.

</details>

## Обновления и защита

#### Простыми словами

Windows сама скачивает исправления безопасности (Windows Update) и защищает компьютер несколькими «слоями»: антивирус Defender, фильтр SmartScreen для скачанных программ, брандмауэр (zapora) для сети, шифрование диска BitLocker и шифрование отдельных файлов EFS.

#### Факты и почему так

- **Windows Update**: **godziny aktywnego użytkowania** (не перезагружать во время работы), **połączenie taryfowe** (лимитное), **aktualizacje opcjonalne** (драйверы, новое ПО Microsoft). Отключение автообновления — система сама не скачивает обновления.
- **Windows Defender** (антивирус в Win 10), **Windows SmartScreen** (предупреждение о нераспознанных приложениях из Интернета), Zapora systemu Windows, **BitLocker** (шифрование дисков; Pro/Enterprise/Ultimate), **EFS** (атрибут «zaszyfrowany» — конфиденциальность между пользователями одного ПК).
- Microsoft Security Essentials — нельзя в государственных/образовательных учреждениях (лицензия).

Почему так:

- Godziny aktywnego użytkowania — часы, когда ты обычно работаешь; в это время Windows не перезагрузится сама.
- Połączenie taryfowe (лимитное, например мобильный интернет) — Windows экономит трафик и не качает большие обновления.
- BitLocker шифрует **весь диск** — защищает от кражи ноутбука. EFS шифрует **отдельные файлы** — другой пользователь этого же ПК их не откроет.
- Microsoft Security Essentials по лицензии бесплатен только для дома и малых фирм.

#### Пример по шагам: защитить файлы от второго пользователя ПК

1. Файл → Właściwości → Ogólne → Zaawansowane.
2. Галочка «Szyfruj zawartość, aby zabezpieczyć dane».
3. OK → Zastosuj. Это EFS (то же делает `cipher /e`).

#### Ловушки на экзамене

- SmartScreen — не антивирус, а предупреждение о неизвестных программах из сети.
- BitLocker нет в Home.
- Połączenie taryfowe — не «быстрое соединение», а лимитное.

#### Проверь себя

1. Чем EFS отличается от BitLocker?
2. Что настраивают «godziny aktywnego użytkowania»?

<details><summary>Ответ</summary>

1. EFS шифрует отдельные файлы для пользователя, BitLocker — весь диск.
2. Время, когда Windows не будет перезагружаться для обновлений.

</details>

## Управление дисками

#### Простыми словами

Диск делят на разделы (partycje), как шкаф на полки. Обычный («podstawowy») диск хранит простые разделы. «Dynamiczny» диск умеет объединять несколько дисков в один том (wolumin): склеить, ускорить (RAID 0) или задублировать (RAID 1).

#### Факты и почему так

- Diski **podstawowe**: partycje podstawowe / rozszerzona / dyski logiczne (MBR — 4 первичных; GPT — 128).
- Diski **dynamiczne**: wolumin prosty, **łączony** (spanned), **rozłożony** (striped = RAID 0), **dublowany** (mirrored = RAID 1), RAID-5 (только Server, ≥ 3 диска).
- Defragmentacja HDD ускоряет; для SSD — TRIM/оптимизация.

Почему так:

- В MBR место только на 4 записи о разделах. Нужно больше — одну запись делают partycją rozszerzoną (расширенной), а внутри неё создают сколько угодно dysków logicznych. GPT по умолчанию позволяет 128 разделов.
- Łączony — диски «склеены» друг за другом: место суммируется, скорости и защиты нет.
- Rozłożony (RAID 0) — данные «нарезаются» поочерёдно на оба диска: быстро, но умер один диск — пропало всё.
- Dublowany (RAID 1) — одинаковая копия на двух дисках: один умер — данные целы.
- Дефрагментация собирает куски файлов вместе — помогает HDD с механической головкой. SSD не нужна (у него нет головки), для него TRIM.

#### Пример по шагам: 2 диска по 500 GB

1. Нужна максимальная скорость, данные не важны → rozłożony (RAID 0) → 1000 GB.
2. Нужна защита от отказа диска → dublowany (RAID 1) → 500 GB.
3. Просто «один большой диск» → łączony → 1000 GB, без ускорения.

#### Ловушки на экзамене

- Striped = **RAID 0** (без защиты), mirrored = **RAID 1**.
- RAID-5 программно — только на Windows Server и минимум 3 диска.
- На MBR не больше 4 первичных разделов.

#### Проверь себя

1. Какой wolumin защитит данные при отказе одного из двух дисков?
2. Сколько первичных разделов позволяет MBR?

<details><summary>Ответ</summary>

1. Dublowany (RAID 1).
2. 4 (или 3 первичных + 1 расширенный).

</details>

## Горячие клавиши Explorer

#### Простыми словами

Горячие клавиши экономят время и встречаются в тестах. Запоминай по смыслу: F2 — «переименовать» (самое частое действие с файлом после открытия), F5 — «освежить».

#### Факты и почему так

- **F5** — обновить окно, **F2** — переименовать, Win+E — Проводник, Win+R — Выполнить, Win+L — блокировка, Alt+Tab — переключение.

Пояснения: E — Explorer (Eksplorator plików), R — Run (Uruchamianie), L — Lock (zablokuj). Ctrl+Shift+Esc сразу открывает Menedżer zadań.

#### Пример по шагам

Нужно переименовать файл и сразу проверить в обновлённом списке:

1. Выделить файл → F2 → новое имя → Enter.
2. F5 — окно обновится.

#### Ловушки на экзамене

- F5 не «копировать» (так в Total Commander), а обновить окно в Eksploratorze.
- Win+L блокирует, а не выходит из системы.

#### Проверь себя

1. Какая клавиша переименовывает файл?
2. Как быстро заблокировать компьютер?

<details><summary>Ответ</summary>

1. F2.
2. Win + L.

</details>

## Частые ловушки на экзамене

#### Простыми словами

Сводка вопросов, где чаще всего ошибаются. После каждого пункта — короткая причина. Непонятно — вернись к разделу выше.

#### Список с пояснениями

- Новый раздел → **diskmgmt.msc** (dsa.msc — это AD Users and Computers!). Разделы — это диски, «d» в начале не значит «disk».
- **`perfmon` = Monitor wydajności**, а не резервная копия; стабильность — **Monitor niezawodności**.
- **HKCR** — связи типов файлов с программами; **HKCU** — текущий пользователь.
- Копия реестра — **Eksportuj**, восстановление — **Importuj**.
- `/MAXPWAGE` — макс. срок пароля; `net accounts /minpwlen:11` — мин. длина 11; сложность — **мин. 6 знаков**.
- `xcopy /E` — с подкаталогами; `move` — и перенос, и смена имени.
- Удалить папку: **Pełna kontrola или Modyfikacja**; переименовать: **Modyfikacja**; скрытый ресурс — **`$`**.
- Точка восстановления **не трогает личные файлы**; MBR → **`bootrec /fixmbr`**; Shift+F10 → cmd в установщике.
- Попытки входа — журнал **Zabezpieczenia**; конфликты IRQ/DMA — **Menedżer urządzeń**.
- `ipconfig /displaydns` — показать кэш DNS; `/flushdns` — очистить; `/registerdns` — регистрация в DNS.

#### Проверь себя

1. Какой консолью создать новый раздел?
2. Какое право NTFS нужно для удаления папки?
3. Как показать кэш DNS?

<details><summary>Ответ</summary>

1. `diskmgmt.msc`.
2. Modyfikacja (или Pełna kontrola).
3. `ipconfig /displaydns`.

</details>
