# Windows: администрирование клиентской ОС (System Windows)

Пошаговые инструкции для симулятора: [пользователи и группы](#/doc/windows-users), [сеть и ping](#/doc/windows-net), [пакетные файлы .bat](#/doc/windows-bat), [общие папки и NTFS](#/doc/winserver-shares).

## Редакции и лицензии

#### Простыми словами

Чем «старше» редакция, тем больше функций для фирм; только Pro и выше входит в домен. Лицензия — договор о том, что можно с программой.

#### Факты и почему так

- Windows 10/11: **Home**, **Pro** (BitLocker, присоединение к домену, gpedit.msc, хост RDP, Hyper-V), Enterprise, Education.
- Windows 7: Starter, Home Basic/Premium, Professional, Enterprise, **Ultimate** (BitLocker — Enterprise/Ultimate). **Aero** — «стеклянный» интерфейс Vista/7.
- Требования Win 7/10: CPU 1 GHz, RAM **1 GB (32-bit) / 2 GB (64-bit)**, диск 16/20 GB. 32-bit видит ≤ 4 GB RAM (2³² байт).
- **DirectX 12** → Windows 10+. **HCL** (Hardware Compatibility List) — список совместимого оборудования.

| Лицензия | Суть |
|---|---|
| **OEM** | привязана к ПК (**płycie głównej**); нельзя заменить исправную плату на лучшую с переносом лицензии |
| BOX / Retail | можно переносить на другой ПК |
| MOLP / Volume | корпоративные |
| **CAL** | Client Access License — доступ клиентов к услугам **Windows Server** |
| Freeware | бесплатно |
| **Shareware** | бесплатно **на время тестов** перед покупкой (WinRAR) |
| **Trialware** | полный функционал, но **ограниченное число запусков/время** |
| Demo / **Liteware** | урезанная функциональность |
| Adware | бесплатно с рекламой |
| **Donationware** | можно менять/распространять, **добровольное пожертвование** |
| **Postcardware** | плата — **открытка автору** |
| GNU GPL / **MPL** | открытые (Firefox — **Mozilla Public License**) |

- CAL — не лицензия на Windows клиента, а право пользоваться сервером. Авторские имущественные права: **70 лет** после смерти (последнего живого соавтора). Публикация образа Windows 7 Home — нарушение.

#### Пример по шагам: какую лицензию выбрать

«Поставить программу бесплатно, проверить 30 дней и купить»:

1. Функционал полный → не Liteware/Demo.
2. Ограничение — срок проверки → Shareware (Trialware — если «ограниченное число запусков/дни при полном функционале»).

#### Ловушки на экзамене

- OEM **нельзя** перенести на новую плату, даже исправную.
- CAL — доступ к **серверу**, не лицензия клиента.
- Postcardware — открытка; «бесплатно с рекламой» — Adware.
- BitLocker в Windows 7 — только Enterprise/Ultimate.

#### Проверь себя

1. Можно ли перенести OEM на другой компьютер?
2. Сколько RAM видит 32-битная Windows?
3. «Автор просит прислать открытку» — какая лицензия?

<details><summary>Ответ</summary>

1. Нет, привязана к материнской плате.
2. Не больше 4 GB.
3. Postcardware.

</details>

## Файловые системы (systemy plików)

#### Простыми словами

ФС — правила хранения на разделе: макс. размер файла, права, шифрование. FAT32 простая (без прав, ≤4 GB); NTFS — основная: права, EFS, квоты.

#### Факты и почему так

| ФС | Макс. файл | Особенности |
|---|---|---|
| FAT32 | **4 GB** | без прав и шифрования; Windows форматирует до 32 GB; фрагментируется |
| exFAT | огромный | флешки, карты SDXC; прав нет |
| **NTFS** | 16 TB+ | **права доступа (ACL)**, **EFS**, сжатие, **przydziały dyskowe (квоты)**, журнал, хардлинки |
| ReFS | | серверы, устойчивость |
| ext2/3/4 | | Linux — **Windows по умолчанию не поддерживает** |

- Конвертация FAT32 → NTFS без потери: **`convert C: /fs:ntfs`** (обратно нельзя — только форматирование).
- Права на папки/файлы/диски — только на **NTFS**. FAT32: предел 4 GB — размер файла в 32-битном поле. NTFS журналирует (dziennik) — быстрее восстанавливается после сбоя.

#### Пример по шагам: выбор ФС

Флешка 64 GB для фильма 8 GB между Windows-ПК, права не нужны:

1. Файл > 4 GB → не FAT32.
2. Права не нужны, флешка → exFAT (NTFS тоже работает).
3. Нужно ограничить доступ → только NTFS.

#### Ловушки на экзамене

- «Szyfrowanie EFS / uprawnienia / przydziały» — только NTFS.
- `convert` работает только в сторону NTFS.
- Windows сама не читает ext4.

#### Проверь себя

1. Почему на FAT32 не копируется файл 6 GB?
2. Перевести `D:` с FAT32 на NTFS без потери данных?

<details><summary>Ответ</summary>

1. Максимум файла в FAT32 — 4 GB.
2. `convert D: /fs:ntfs`.

</details>

## Права NTFS и общий доступ

#### Простыми словами

Две «двери»: NTFS («Zabezpieczenia») действует всегда; udział («Udostępnianie») — только по сети. По сети действует **более строгое** из двух. Практика: [общие папки и NTFS](#/doc/winserver-shares).

#### Факты и почему так

| Право NTFS | Что даёт |
|---|---|
| **Pełna kontrola** | всё + смена прав и владельца |
| **Modyfikacja** | чтение, запись, **удаление**, **переименование** |
| Odczyt i wykonanie | чтение + запуск |
| Wyświetlanie zawartości folderu | только для папок |
| Odczyt | чтение |
| Zapis | создание/запись (без удаления) |

- Иерархия: Odczyt ⊂ Odczyt i wykonanie ⊂ Modyfikacja ⊂ Pełna kontrola. **Удалить папку** → Pełna kontrola **или** Modyfikacja; **переименовать** → Modyfikacja.
- **Dziedziczenie** — права переходят с родителя на дочерние (серые галочки = унаследованные). **Odmowa (Deny) важнее Zezwalaj**.
- Права udziału: Odczyt, Zmiana, Pełna kontrola; по сети — **более строгое** из share и NTFS.
- Команды: **`icacls`** (просмотр/правка ACL), `takeown`, `cacls` (стар.).
- **Атрибуты** (не права, «пометки»): `attrib +h -s +r +a plik` (h — ukryty, s — systemowy, r — tylko do odczytu, a — archiwalny). `ATTRIB -S +H TEST.TXT` → снять «системный», поставить «скрытый».
- **Ukryty udział**: имя на **`$`** (dane$); административные C$, ADMIN$, IPC$.
- **UNC**: `\\nazwa_komputera\nazwa_zasobu`; профиль: `\\SERWER_2\egzamin$\%USERNAME%`.
- `net share test=C:\Dane` — общий доступ; `net use Z: \\srv\dane` — **mapowanie** диска; `net view` — компьютеры/ресурсы сети.

#### Пример по шагам: какие права в итоге

`D:\Dane` в сети: udział Wszyscy — Odczyt; NTFS группа Kadry — Modyfikacja; Anna в Kadry.

1. `\\PC1\Dane` по сети → обе двери.
2. Share Odczyt, NTFS Modyfikacja → **Odczyt** (удалить не может).
3. Локально на `PC1` → только NTFS → **Modyfikacja**.
4. Чтобы по сети была Modyfikacja — поднять share до **Zmiana**.

#### Ловушки на экзамене

- «Usunąć folder» → **Pełna kontrola или Modyfikacja**; «Zmienić nazwę» → **Modyfikacja**.
- Share Pełna kontrola + NTFS Odczyt → по сети только Odczyt.
- Скрытый udział — `$` **в конце** имени.
- `attrib +h` — атрибут, не право доступа.

#### Проверь себя

1. Минимальное право NTFS для переименования файла?
2. Share Zmiana + NTFS Odczyt — что по сети?
3. Что сделает `ATTRIB -S +H TEST.TXT`?

<details><summary>Ответ</summary>

1. Modyfikacja.
2. Odczyt (более строгое).
3. Снимет «systemowy», поставит «ukryty».

</details>

## Учётные записи и UAC

#### Простыми словами

Права дают группам. UAC — «охранник»: даже администратор работает с обычными правами, а для опасных действий Windows просит подтверждение. Практика: [пользователи](#/doc/windows-users).

#### Факты и почему так

- Встроенные: **Administrator** (по умолчанию отключён; **доступен в trybie awaryjnym**), **Gość**, DefaultAccount. Учётки «Admin» нет.
- Группы: Administratorzy, Użytkownicy, Goście, Użytkownicy zaawansowani, Operatorzy kopii zapasowych (копии без прав на сами файлы), Użytkownicy pulpitu zdalnego (RDP).
- **UAC** — запрос подтверждения при действиях с правами администратора.
- Инструменты: `lusrmgr.msc` (нет в Home), **`control userpasswords2`** / `netplwiz` (учётки, автологон).

#### Пример по шагам: дать Jan права администратора через GUI

1. `Win+R` → `lusrmgr.msc` → Grupy → «Administratorzy» → «Dodaj…» → `jan` → «Sprawdź nazwy» → OK.
2. Jan выходит и входит снова — права применяются при новом входе.

#### Ловушки на экзамене

- Встроенной учётки «Admin» **нет** — есть «Administrator».
- UAC — не антивирус и не брандмауэр.
- Отключённый Administrator доступен в trybie awaryjnym.

#### Проверь себя

1. Где войти под отключённым встроенным Administrator?
2. Какой командой открыть настройку автологона?

<details><summary>Ответ</summary>

1. В trybie awaryjnym (Safe Mode).
2. `control userpasswords2` (или `netplwiz`).

</details>

### net user / net accounts

#### Простыми словами

`net user` — действия с **одним** пользователем; `net accounts` — **общие правила для всех**. Ключи через `/`. Запускать «Uruchom jako administrator».

#### Факты и почему так

| Команда | Действие |
|---|---|
| `net user egzamin qwerty /add` | создать с паролем |
| `net user GRACZ * /add` | **запросит ввод пароля** (не виден) |
| `net user test /delete` | удалить |
| `net user test /active:no` | отключить (не удалить) |
| `net user Test /expires:12/31/2025` | **дата истечения** учётки |
| `net user test /logonpasswordchg:yes` | **сменить пароль при следующем входе** |
| `net user Gość` | сведения об учётке |
| `net localgroup Administratorzy jan /add` | добавить в группу (группа, потом кто) |
| `net accounts /minpwlen:11` | **мин. длина пароля** = 11 |
| `net accounts /maxpwage:30` | **макс. срок** пароля (дни) |
| `net accounts /minpwage:1` | **мин. срок** — сменить можно через 1 день |
| `net accounts /uniquepw:5` | история паролей |
| `net accounts /lockoutthreshold:3` | блокировка после N попыток |
| `net accounts` | текущие правила |

- **Złożoność hasła**: **мин. 6 знаков**, 3 из 4 категорий (A-Z, a-z, 0-9, спецзнаки), без имени пользователя. Включается только в `secpol.msc`: Zasady konta → Zasady haseł → «Hasło musi spełniać wymagania co do złożoności».
- `secpol.msc` (Zasady zabezpieczeń lokalnych): zasady haseł, blokady, **przypisywanie praw użytkownika** (напр. **zmiana czasu systemowego**), audyt.

#### Пример по шагам: лист CKE

«Utwórz konto `gracz`, hasło podane przy tworzeniu, konto wygasa 31.12.2025, przy pierwszym logowaniu zmiana hasła, minimalna długość haseł 11»:

```
net user gracz * /add
net user gracz /expires:12/31/2025
net user gracz /logonpasswordchg:yes
net accounts /minpwlen:11
```

Проверка: `net user gracz`, `net accounts`.

#### Ловушки на экзамене

- `/maxpwage` — **максимальный** срок, `/minpwage` — **минимальный**; путают.
- Длина пароля — `net accounts`, не `net user`.
- Сложность — **мин. 6 знаков**, не 8.
- `/active:no` отключает, не удаляет (`/delete`).

#### Проверь себя

1. Менять пароль каждые 30 дней?
2. Что делает `*` в `net user GRACZ * /add`?
3. Запретить повторять 5 последних паролей?

<details><summary>Ответ</summary>

1. `net accounts /maxpwage:30`.
2. Просит ввести пароль с клавиатуры.
3. `net accounts /uniquepw:5`.

</details>

## Реестр (rejestr)

#### Простыми словами

Реестр — база настроек Windows в виде дерева; верхние ветви — кусты (gałęzie).

#### Факты и почему так

| Куст | Содержимое |
|---|---|
| **HKCR** (HKEY_CLASSES_ROOT) | **ассоциации типов файлов с приложениями**, COM |
| **HKCU** (HKEY_CURRENT_USER) | настройки **текущего пользователя** (часть HKU, на диске — `NTUSER.DAT`) |
| **HKLM** (HKEY_LOCAL_MACHINE) | оборудование, ПО, вся машина |
| HKU (HKEY_USERS) | профили всех пользователей |
| HKCC (HKEY_CURRENT_CONFIG) | текущий аппаратный профиль |

- `regedit`: **Eksportuj** — копия ветки в `.reg`; **Importuj** (или двойной клик по `.reg`) — восстановление.
- Файлы кустов: `%SystemRoot%\System32\config`.
- Ассоциации из cmd: **`assoc`** (`.txt=txtfile`), `ftype` (какая программа открывает тип).

#### Пример по шагам: резервная копия ветки перед правкой

1. `Win+R` → `regedit`, выделить ключ (напр. `HKEY_CURRENT_USER\Software`).
2. Plik → Eksportuj… → `kopia.reg`.
3. При сбое: Plik → Importuj… → `kopia.reg`.

#### Ловушки на экзамене

- Ассоциации файлов — **HKCR**, не HKCU.
- Копия реестра — **Eksportuj**, не «Zapisz jako».
- HKLM — для всех, HKCU — только текущий.

#### Проверь себя

1. Куст настроек текущего пользователя?
2. Восстановить ветку из `.reg`?

<details><summary>Ответ</summary>

1. HKEY_CURRENT_USER (HKCU).
2. Plik → Importuj (или двойной клик по `.reg`).

</details>

## Консоли *.msc и утилиты

#### Простыми словами

`.msc` — панели админа, открываются через `mmc`, запуск — `Win+R`. Имя = сокращение: `devmgmt` = device management, `eventvwr` = event viewer.

#### Факты и почему так

| Команда | Что открывает |
|---|---|
| `mmc` | пустая консоль для оснасток (przystawki) |
| **`devmgmt.msc`** | **Menedżer urządzeń** — устройства, драйверы (обновить/откатить), конфликты IRQ/DMA; «!» = проблема |
| **`diskmgmt.msc`** | **Zarządzanie dyskami** — разделы, буквы, форматирование |
| `compmgmt.msc` | Zarządzanie komputerem (сборник: устройства, диски, события, службы) |
| **`services.msc`** | службы: запуск/остановка, тип запуска |
| **`eventvwr.msc`** | **Podgląd zdarzeń**: Aplikacja (программы), System (Windows/драйверы), **Zabezpieczenia (входы, аудит)** |
| **`perfmon.msc`** / `perfmon` | **Monitor wydajności** (liczniki); `perfmon /rel` — niezawodności |
| `gpedit.msc` | **Edytor lokalnych zasad grupy** (меню Start, панель задач, «Wszystkie programy») |
| `secpol.msc` | локальная политика безопасности |
| `lusrmgr.msc` | локальные пользователи и группы |
| `taskschd.msc` | **Harmonogram zadań** (программа при входе, триггеры) |
| `fsmgmt.msc` | общие папки |
| `wf.msc` | брандмауэр повышенной безопасности |
| `certmgr.msc` | сертификаты |
| `msconfig` | **Konfiguracja systemu**: загрузка (safe boot, лог), службы, автозапуск (Win 7) |
| `taskmgr` (Ctrl+Shift+Esc) | **Menedżer zadań**: процессы, CPU/RAM, **снять зависшее** («Zakończ zadanie»), автозапуск (Win 8+) |
| **`resmon`** | Monitor zasobów — CPU, RAM, диск, сеть по процессам |
| `msinfo32` | сведения о системе |
| `systeminfo` | ОС, патчи, RAM, сеть (**число разделов не показывает**) |
| **`dxdiag`** | **DirectX** — видеокарта, звук |
| `verifier` | **проверка драйверов** |
| `rstrui` | **Przywracanie systemu** |
| `cleanmgr`, `dfrgui`/`defrag` | очистка, дефрагментация |
| `powershell` | командлеты (cmdlet) |
| `wuauclt` / `usoclient` | Windows Update из cmd |

#### Пример по шагам: «принтер не работает после обновления драйвера»

1. `devmgmt.msc` → устройство с «!» → Właściwości → Sterownik → «Przywróć sterownik» (откат).
2. Причина: `eventvwr.msc` → Dzienniki systemu Windows → System.

#### Ловушки на экзамене

- Новый раздел → **diskmgmt.msc**, не `dsa.msc` (это AD на сервере).
- `perfmon` — мониторинг, не резервная копия.
- Попытки входа → журнал **Zabezpieczenia**, не System.
- Конфликты IRQ/DMA → **Menedżer urządzeń**, не Menedżer zadań.
- `systeminfo` не показывает число разделов.

#### Проверь себя

1. Консоль для смены буквы диска?
2. Где неудачные попытки входа?
3. Чем проверить видеокарту для игры?

<details><summary>Ответ</summary>

1. `diskmgmt.msc`.
2. `eventvwr.msc` → журнал Zabezpieczenia.
3. `dxdiag`.

</details>

### Командная строка (cmd)

#### Простыми словами

Ключи через `/`, не через `-` как в Linux: `/s` subdirectories, `/f` force/fix, `/r` restart/repair. Скрипты: [пакетные файлы .bat](#/doc/windows-bat).

#### Факты и почему так

| Команда | Действие |
|---|---|
| `md`/`mkdir`, `rd /s` | создать / удалить каталог (с содержимым) |
| `copy`, **`xcopy c:\test f:\test /E`** | /E — **с подкаталогами, и пустыми**; /S — без пустых |
| `robocopy` | надёжное копирование/зеркалирование (`/MIR`) |
| **`move`** | **перенос и переименование**; `ren` — только переименование |
| `del`, `dir`, `cd`, `tree`, `cls`, `type` | базовые |
| `color 0A` | **временно** цвет фона(0)/текста(A) окна cmd |
| `tasklist`, `taskkill /PID 123 /F`, `/IM app.exe` | процессы (память — tasklist; /F — принудительно) |
| `shutdown /s /r /t 0` | выключение / перезагрузка / через 0 с |
| `chkdsk C: /f /r` | исправить ошибки / bad-сектора (логическая структура; /r включает /f) |
| `sfc /scannow`, `DISM /RestoreHealth` | восстановление системных файлов / образа |
| **`cipher`** | **EFS-шифрование** (`/e` шифровать, `/d` расшифровать) |
| `compact /c` / **`expand`** | сжатие NTFS / распаковка .cab |
| `whoami`, **`getmac`** | текущий пользователь / MAC-адреса |
| `gpupdate /force`, `gpresult /r` | применить GPO сейчас / итоговые политики |
| **`diskpart`** | list disk, select disk 1, clean, `convert gpt`/`convert mbr`, create partition primary, format fs=ntfs quick, assign letter=E |

`diskpart` по строкам (сначала запустить `diskpart`):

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

`select disk 1` — второй диск (счёт с 0); `clean` — стереть таблицу разделов; `assign letter=E` — буква `E:`.

#### Пример по шагам: скопировать папку на флешку целиком

`C:\test` со всеми подпапками, включая пустые, на `F:\test` → `xcopy` (`copy` подпапки не копирует) с `/E`:

```
xcopy c:\test f:\test /E
```

#### Ловушки на экзамене

- `xcopy /S` пропустит **пустые** папки, `/E` — нет.
- «Przenieść i zmienić nazwę» одной командой → `move`, не `ren`.
- `color` — **временно**, только в этом окне.
- `chkdsk` — логическая структура и bad-сектора, не дефрагментация.

#### Проверь себя

1. Принудительно завершить `notepad.exe`?
2. Перезагрузить немедленно?
3. Зашифровать папку EFS?

<details><summary>Ответ</summary>

1. `taskkill /IM notepad.exe /F`.
2. `shutdown /r /t 0`.
3. `cipher /e folder`.

</details>

### Сетевые команды

#### Простыми словами

Диагностика «нет интернета» от простого к сложному: `ipconfig` (мой адрес), `ping` (связь), `tracert` (где обрыв), `nslookup` (DNS). Практика: [сеть и ping](#/doc/windows-net).

#### Факты и почему так

| Команда | Действие |
|---|---|
| `ipconfig /all` | полная конфигурация (MAC, **DNS**, DHCP, аренда) |
| `ipconfig /release` / **`/renew`** | освободить / **обновить аренду DHCP** |
| `ipconfig /flushdns` / **`/displaydns`** | очистить / показать **кэш DNS** |
| `ipconfig /registerdns` | обновить аренду и **зарегистрировать имя в DNS** |
| `ping -t -n 5 -l 1000 -a` | до Ctrl+C / число / **размер пакета** / имя по IP (по умолч. 4 пакета) |
| **`tracert`** | **trasa pakietów, число маршрутизаторов** |
| `pathping` | трасса + % потерь |
| **`netstat`** `-a -n -o -r -e` | **активные соединения** (-o — PID); -r — таблица маршрутов; -e — статистика интерфейса |
| `route print` | таблица маршрутов (= `netstat -r`) |
| `arp -a` | таблица ARP (IP ↔ MAC) |
| `nslookup` | запрос к DNS |
| **`netsh`** | настройка интерфейсов (DHCP → статика), Wi-Fi, firewall |

Статический адрес через `netsh` (`^` — перенос строки в cmd):

```
netsh interface ipv4 set address ^
 name="Ethernet" static ^
 192.168.1.10 255.255.255.0 ^
 192.168.1.1
```

#### Пример по шагам: читаем `ipconfig /all`

```
Adres fizyczny: 00-1A-2B-3C-4D-5E
DHCP włączone : Tak
Adres IPv4    : 192.168.1.15
Maska podsieci: 255.255.255.0
Brama domyślna: 192.168.1.1
Serwer DHCP   : 192.168.1.1
Serwery DNS   : 8.8.8.8
```

1. Adres fizyczny — MAC. 2. DHCP Tak + Serwer DHCP — кто выдал. 3. IP+маска → сеть /24. 4. Brama — в другие сети. 5. DNS — имена. 6. `169.254.x.x` — DHCP не ответил (APIPA) → `ipconfig /renew`, кабель.

#### Ловушки на экзамене

- «Wyświetlić pamięć podręczną DNS» → `/displaydns`; «wyczyścić» → `/flushdns`.
- DNS-серверы — только в `ipconfig /all`.
- `ping -l` — размер пакета; число — `-n`.
- «Liczba routerów» → `tracert`, не `ping`.
- `netstat -r` — маршруты; `-e` — статистика интерфейса.

#### Проверь себя

1. Получить новый адрес от DHCP?
2. 5 пакетов по 1000 байт на 10.0.0.1?
3. Какой процесс держит соединение?

<details><summary>Ответ</summary>

1. `ipconfig /release`, затем `ipconfig /renew`.
2. `ping -n 5 -l 1000 10.0.0.1`.
3. `netstat -a -n -o` (PID) → найти в `tasklist`.

</details>

## Загрузка и восстановление

#### Простыми словами

Лестница от мягкого к жёсткому: tryb awaryjny → WinRE → восстановление из образа.

#### Факты и почему так

- **Tryb awaryjny** (Safe Mode) — минимум драйверов; наименее инвазивная диагностика. Win 7: F8; Win 10/11: Shift + Uruchom ponownie / WinRE. Путь в Win 11: Ustawienia → System → Odzyskiwanie → Uruchamianie zaawansowane → Uruchom ponownie teraz → Rozwiązywanie problemów → Opcje zaawansowane → Ustawienia uruchamiania → Uruchom ponownie → F4.
- Варианты: **rejestrowanie rozruchu** (файл `ntbtlog.txt` — загруженные драйверы), **Ostatnia znana dobra konfiguracja** (Win 7), **tryb debugowania**, wyłącz automatyczne ponowne uruchamianie (прочитать код BSOD).
- **WinRE** → wiersz poleceń: **`bootrec /fixmbr`** (MBR), `/fixboot` (загрузочный сектор), `/rebuildbcd` (список систем BCD), `/scanos`; `bcdedit`; **System Image Recovery** — из **образа системы**.
- **Shift + F10** во время установки → командная строка.
- Unattended install: **`unattend.xml`/`autounattend.xml`** (старые тесты — `unattend.txt`).
- Dual boot: переустановка Windows затирает загрузчик → **переустановить GRUB**.
- **STOP (BSOD)**: `PAGE_FAULT_IN_NONPAGED_AREA` — неверные данные в памяти; `0xF3 DISORDERLY_SHUTDOWN` — **недостаточно виртуальной памяти**; `INACCESSIBLE_BOOT_DEVICE` — смена AHCI↔IDE; старые/повреждённые драйверы — частая причина.

#### Пример по шагам: «Windows не грузится после установки нового драйвера»

1. Tryb awaryjny (F4).
2. Загрузилось → `devmgmt.msc` → откатить/удалить драйвер.
3. Нет → WinRE → Przywracanie systemu.
4. «Brak systemu operacyjnego» → WinRE → wiersz polecenia → `bootrec /fixmbr`, `bootrec /rebuildbcd`.
5. Ничего не помогло → System Image Recovery.

#### Ловушки на экзамене

- Повреждён MBR → **`bootrec /fixmbr`**, не `chkdsk` и не `sfc`.
- Shift+F10 — cmd **в установщике**, не tryb awaryjny.
- `0xF3 DISORDERLY_SHUTDOWN` — нехватка **виртуальной** памяти.
- Пропал выбор ОС рядом с Linux → переустановить **GRUB**, не `bootrec`.

#### Проверь себя

1. Файл со списком загруженных драйверов?
2. BSOD после смены AHCI ↔ IDE?
3. Командная строка во время установки?

<details><summary>Ответ</summary>

1. `ntbtlog.txt` («rejestrowanie rozruchu»).
2. `INACCESSIBLE_BOOT_DEVICE`.
3. Shift + F10.

</details>

## Память и энергосбережение

#### Простыми словами

`pagefile.sys` — вынос данных на диск при нехватке RAM; `hiberfil.sys` — снимок всей RAM при гибернации.

#### Факты и почему так

- **`pagefile.sys`** — **plik wymiany = plik stronicowania** (виртуальная память). «Brak pamięci wirtualnej» → увеличить RAM / plik stronicowania.
- **`hiberfil.sys`** — копия RAM при **hibernacji** (питание не нужно). **Stan wstrzymania (sleep)** — RAM под питанием, быстрый возврат, при отключении тока данные пропадут.
- Размер файла подкачки — **не** персонализация (Ustawienia zaawansowane systemu → Wydajność → Pamięć wirtualna). Персонализация: **kompozycje** (фон, цвета, звуки, заставка), фон, **obszar powiadomień**.

#### Пример по шагам: «brak pamięci wirtualnej»

1. Причина: RAM + plik wymiany закончились.
2. Быстро: увеличить plik stronicowania (Pamięć wirtualna → Zmień).
3. Надёжно: добавить RAM.

#### Ловушки на экзамене

- `hiberfil.sys` — гибернация, `pagefile.sys` — виртуальная память, не наоборот.
- Размер pliku wymiany — не «Personalizacja».

#### Проверь себя

1. Где копия RAM при гибернации?
2. Что персонализация: обои, размер pliku stronicowania, obszar powiadomień?

<details><summary>Ответ</summary>

1. `hiberfil.sys`.
2. Обои и obszar powiadomień; plik stronicowania — нет.

</details>

## Копии и восстановление

#### Простыми словами

Два вида «спасения»: системы (Punkt przywracania — программы, драйверы, реестр, документы не трогает) и файлов (Historia plików, kopia zapasowa).

#### Факты и почему так

- **Punkt przywracania** (`rstrui`) — системные файлы, реестр, программы; **личные файлы не затрагивает**. Создаётся перед установкой программ/обновлений.
- **Historia plików** (Win 10) — старые версии личных файлов/папок.
- **Kopia zapasowa i przywracanie (Windows 7)** — образ системы; `wbadmin` — из cmd.
- Удалённые файлы → программа recovery (Recuva); после удаления учётки без удаления папки — данные только через recovery (вариант CKE).
- FileCleaner — **не** восстанавливает из копии.

#### Пример по шагам: что выбрать

1. «После установки программы ошибки» → Punkt przywracania (`rstrui`).
2. «Перезаписан отчёт, нужна вчерашняя версия» → Historia plików.
3. «Диск умер, нужна вся система» → образ / `wbadmin`.
4. «Файл удалён, копии нет» → recovery.

#### Ловушки на экзамене

- Punkt przywracania **не вернёт** удалённые документы.
- FileCleaner — очистка, не восстановление.

#### Проверь себя

1. Затронет ли точка восстановления файлы в «Dokumenty»?
2. Команда запуска Przywracanie systemu?

<details><summary>Ответ</summary>

1. Нет, личные файлы не меняются.
2. `rstrui`.

</details>

## Обновления и защита

#### Простыми словами

Слои защиты: Windows Update, Defender, SmartScreen, zapora (брандмауэр), BitLocker (диск), EFS (файлы).

#### Факты и почему так

- **Windows Update**: **godziny aktywnego użytkowania** (не перезагружать в рабочее время), **połączenie taryfowe** (лимитное — экономия трафика), **aktualizacje opcjonalne** (драйверы, ПО Microsoft). Отключение автообновления — сама не скачивает.
- **Windows Defender** (антивирус Win 10), **SmartScreen** (предупреждение о нераспознанных приложениях из сети), Zapora systemu Windows, **BitLocker** (весь диск; Pro/Enterprise/Ultimate), **EFS** (отдельные файлы — от других пользователей этого ПК; `cipher /e`).
- Microsoft Security Essentials — нельзя в гос./образовательных учреждениях (лицензия: дом и малые фирмы).

#### Пример по шагам: защитить файлы от второго пользователя ПК

1. Właściwości → Ogólne → Zaawansowane → «Szyfruj zawartość, aby zabezpieczyć dane» → Zastosuj. Это EFS (= `cipher /e`).

#### Ловушки на экзамене

- SmartScreen — не антивирус, а предупреждение о программах из сети.
- BitLocker нет в Home.
- Połączenie taryfowe — лимитное, не «быстрое».

#### Проверь себя

1. Чем EFS отличается от BitLocker?
2. Что настраивают «godziny aktywnego użytkowania»?

<details><summary>Ответ</summary>

1. EFS — отдельные файлы для пользователя, BitLocker — весь диск.
2. Время, когда Windows не перезагружается для обновлений.

</details>

## Управление дисками

#### Простыми словами

«Podstawowy» диск — простые разделы; «dynamiczny» — вумины из нескольких дисков (склейка, RAID 0, RAID 1).

#### Факты и почему так

- Diski **podstawowe**: partycje podstawowe / rozszerzona / dyski logiczne (MBR — 4 первичных записи; rozszerzona — внутри dyski logiczne; GPT — 128).
- Diski **dynamiczne**: wolumin prosty, **łączony** (spanned — место суммируется, без ускорения/защиты), **rozłożony** (striped = **RAID 0** — быстро, отказ диска = всё пропало), **dublowany** (mirrored = **RAID 1** — копия на двух), RAID-5 (только Server, ≥ 3 диска).
- Defragmentacja ускоряет HDD; для SSD — TRIM/оптимизация.

#### Пример по шагам: 2 диска по 500 GB

1. Макс. скорость, данные не важны → rozłożony (RAID 0) → 1000 GB.
2. Защита от отказа диска → dublowany (RAID 1) → 500 GB.
3. «Один большой диск» → łączony → 1000 GB без ускорения.

#### Ловушки на экзамене

- Striped = **RAID 0** (без защиты), mirrored = **RAID 1**.
- RAID-5 программно — только Server, минимум 3 диска.
- MBR — не больше 4 первичных разделов.

#### Проверь себя

1. Wolumin с защитой при отказе одного из двух дисков?
2. Сколько первичных разделов на MBR?

<details><summary>Ответ</summary>

1. Dublowany (RAID 1).
2. 4 (или 3 первичных + 1 расширенный).

</details>

## Горячие клавиши Explorer

#### Простыми словами

Запоминай по смыслу: E — Explorer, R — Run, L — Lock.

#### Факты и почему так

- **F5** — обновить окно, **F2** — переименовать, Win+E — Проводник, Win+R — Выполнить, Win+L — блокировка, Alt+Tab — переключение, Ctrl+Shift+Esc — Menedżer zadań.

#### Пример по шагам

1. Выделить файл → F2 → новое имя → Enter.
2. F5 — обновить список.

#### Ловушки на экзамене

- F5 — обновить окно в Eksploratorze (не «копировать» как в Total Commander).
- Win+L блокирует, не выходит из системы.

#### Проверь себя

1. Клавиша переименования файла?
2. Быстро заблокировать компьютер?

<details><summary>Ответ</summary>

1. F2.
2. Win + L.

</details>

## Частые ловушки на экзамене

#### Простыми словами

Вопросы, где чаще всего ошибаются.

#### Список с пояснениями

- Новый раздел → **diskmgmt.msc** (dsa.msc — AD Users and Computers!).
- **`perfmon` = Monitor wydajności**, не копия; стабильность — **Monitor niezawodności** (`perfmon /rel`).
- **HKCR** — связи типов файлов с программами; **HKCU** — текущий пользователь.
- Копия реестра — **Eksportuj**, восстановление — **Importuj**.
- `/MAXPWAGE` — макс. срок; `net accounts /minpwlen:11` — мин. длина 11; сложность — **мин. 6 знаков**.
- `xcopy /E` — с подкаталогами; `move` — перенос и смена имени.
- Удалить папку: **Pełna kontrola или Modyfikacja**; переименовать: **Modyfikacja**; скрытый ресурс — **`$`**.
- Точка восстановления **не трогает личные файлы**; MBR → **`bootrec /fixmbr`**; Shift+F10 → cmd в установщике.
- Попытки входа — журнал **Zabezpieczenia**; конфликты IRQ/DMA — **Menedżer urządzeń**.
- `ipconfig /displaydns` — показать кэш DNS; `/flushdns` — очистить; `/registerdns` — регистрация в DNS.

#### Проверь себя

1. Консоль для создания раздела?
2. Право NTFS для удаления папки?
3. Показать кэш DNS?

<details><summary>Ответ</summary>

1. `diskmgmt.msc`.
2. Modyfikacja (или Pełna kontrola).
3. `ipconfig /displaydns`.

</details>
