# Windows Server: общие папки — udział, права NTFS, net use, FSRM

## 1. Две независимые «двери»

Чтобы клиент по сети открыл папку, должны пустить **обе**:

1. **Uprawnienia udziału** (права на сетевой доступ) — Pełna kontrola / Zmiana / Odczyt, Zezwalaj или Odmów.
2. **Uprawnienia NTFS** (вкладка *Zabezpieczenia*) — Pełna kontrola, Modyfikacja, Odczyt i wykonanie, Wyświetlanie zawartości folderu, Odczyt, Zapis.

Итоговый доступ = **пересечение** (самое строгое из двух). **Odmów (Deny) всегда сильнее Zezwalaj.** Локально (за самим сервером) работают только права NTFS.

| Udział | NTFS | Что может клиент |
|---|---|---|
| Wszyscy — Pełna kontrola | Administratorzy — Pełna kontrola, grupa — Modyfikacja | группа читает и пишет, остальные — «Odmowa dostępu» |
| grupa — Odczyt | grupa — Modyfikacja | только читает (самое строгое) |
| Wszyscy — Pełna kontrola | Użytkownicy — **Zapis** (без Odczyt) | можно создать файл, но нельзя ни открыть список, ни прочитать |

В листах CKE почти всегда так: *«uprawnienia sieciowe: Wszyscy – Pełna kontrola; zabezpieczenia: Administratorzy – Pełna kontrola, Użytkownicy – Zapis; wyłączone dziedziczenie»*. Имя со знаком `$` (например `wspolny$`) — скрытый udział: в списке `\\SERWER` не виден, но по имени открывается.

## 2. Создать папку и udział в графике

1. *Eksplorator plików* → `C:\` → ПКМ → **Nowy → Folder** (или `mkdir C:\Dane`).
2. ПКМ на папке → **Właściwości** → вкладка **Udostępnianie**.
   * *Udostępnij…* — простой мастер: выбираешь пользователя/группу и «Odczyt» или «Odczyt/zapis» (создаёт udział с Wszyscy — Pełna kontrola и дописывает NTFS).
   * **Udostępnianie zaawansowane…** — как на экзамене: ☑ **Udostępnij ten folder**, *Nazwa udziału*, *Limit użytkowników*, кнопка **Uprawnienia** (по умолчанию Wszyscy — Odczyt!) → *Dodaj…* → окно **Wybieranie: Użytkownicy lub Grupy**.
3. Окно выбора: впиши имя (например `FIRMA\Ksiegowi`, `Wszyscy`, `Administratorzy`) → **Sprawdź nazwy** (имя подчеркнётся) → OK. Доменные пользователи и группы берутся из Active Directory (`dsa.msc`).
4. Первый udział сам включает правило брандмауэра **«Udostępnianie plików i drukarek (SMB — ruch przychodzący)»** (`wf.msc` → Reguły przychodzące). Без него клиент получает «Nie znaleziono ścieżki sieciowej».

## 3. Права NTFS и «Wyłącz dziedziczenie»

Новая папка в `C:\` **наследует** от диска: `SYSTEM`, `Administratorzy` (Pełna kontrola), `Użytkownicy` (Odczyt i wykonanie), `Użytkownicy uwierzytelnieni` (Modyfikacja). Поэтому, если в задании «uprawnienia **tylko dla** …», нужно отключить наследование:

1. *Właściwości* → **Zabezpieczenia** → **Zaawansowane**.
2. **Wyłącz dziedziczenie** → окно *Blokowanie dziedziczenia*:
   * **Konwertuj odziedziczone uprawnienia na jawne** — записи остаются, их можно править/удалять по одной;
   * **Usuń wszystkie odziedziczone uprawnienia** — список пустеет, добавляешь только нужное.
3. *Dodaj* (**Wybierz podmiot**, Typ *Zezwalaj/Odmów*, галочки) или в простом окне **Edytuj…** → *Dodaj…*.
4. Вкладка **Dostęp efektywny** в *Zaawansowane* показывает, что реально получит выбранный пользователь.
5. Владелец (*Właściciel*) меняется кнопкой *Zmień*.

Галочки «Zezwalaj»: *Modyfikacja* включает Odczyt i wykonanie + Zapis; *Zapis* сам по себе не даёт читать.

## 4. Командная строка и PowerShell

```
mkdir C:\Dane
net share Dane=C:\Dane /grant:Wszyscy,FULL /remark:"Dokumenty"
net share                      :: список (C$, ADMIN$, IPC$ — административные)
net share Dane /delete

icacls C:\Dane /inheritance:r /grant Administratorzy:(OI)(CI)F /grant FIRMA\Ksiegowi:(OI)(CI)M
icacls C:\Dane                 :: показать список
icacls C:\Dane /deny FIRMA\Stazysci:(OI)(CI)W
icacls C:\Dane /remove Wszyscy
```

Права в `icacls`: **F** Pełna kontrola, **M** Modyfikacja, **RX** Odczyt i wykonanie, **R** Odczyt, **W** Zapis; `(OI)(CI)` — наследуют вложенные файлы и папки; `/inheritance:r` — убрать унаследованное, `:d` — отключить с копированием, `:e` — включить.

```powershell
New-SmbShare -Name Dane -Path C:\Dane -FullAccess "Wszyscy" -Description "Dokumenty"
New-SmbShare -Name Raporty -Path C:\Raporty -ChangeAccess "FIRMA\Ksiegowi" -ReadAccess "FIRMA\Kadra"
Grant-SmbShareAccess -Name Dane -AccountName "FIRMA\Ksiegowi" -AccessRight Change -Force
Revoke-SmbShareAccess -Name Dane -AccountName "Wszyscy" -Force
Get-SmbShare
Get-SmbShareAccess -Name Dane
Remove-SmbShare -Name Dane -Force
```

## 5. Клиент: как открыть и записать

* Eksplorator → в строке адреса `\\192.168.0.1\Dane` или `\\SERWER\Dane`; **Win+R** → `\\192.168.0.1\Dane`.
* cmd: `dir \\192.168.0.1\Dane`, `net use Z: \\192.168.0.1\Dane`, `net use Z: \\SERWER\Dane /user:FIRMA\jkowalski Haslo!123`, `net use` (список), `net use Z: /delete`, `net view \\192.168.0.1`.
* Eksplorator → *Ten komputer* → **Mapuj dysk sieciowy…**.
* Запись: Notatnik → *Zapisz jako* → `Z:\plik.txt`, `echo test > Z:\plik.txt`, `copy plik.txt Z:\`.

**Чьи учётные данные используются.** Клиент в домене, вошедший доменным пользователем — его собственные (SSO). Клиент **не в домене** (или вошёл локальным Administrator) → Windows показывает окно **«Wprowadź poświadczenia sieciowe»**: впиши `DOMENA\użytkownik` и пароль (в cmd — ключ `/user:`).

| Что вижу | Причина |
|---|---|
| **Nie znaleziono ścieżki sieciowej** (ошибка 53, `0x80070035`) | нет кабеля/адреса, неверное имя (DNS), сервер выключен, **закрыт порт 445** (нет правила брандмауэра / нет ни одного udziału) |
| **Nie można odnaleźć nazwy sieciowej** (67) | такого udziału нет на сервере (опечатка в имени, udział не создан) |
| **Nazwa użytkownika lub hasło jest niepoprawne** (1326) | неверные данные / забыл `DOMENA\` |
| **Odmowa dostępu** (5) | udział или NTFS не дают доступа этому пользователю (проверь пересечение прав и Deny) |
| каталог открылся, но создать файл нельзя | Udział = Odczyt, либо NTFS без Zapis/Modyfikacja |

Диск, назначенный **GPO** (*Preferencje → Mapowania dysków*), на клиенте подключается сам при входе: если udziału нет или нет доступа — в Eksploratorze он с **красным крестиком** (*rozłączony*).

## 6. FSRM — квоты и экраны файлов

Роль: *Dodaj role i funkcje* → **Usługi plików i magazynowania → Usługi plików i iSCSI → Menedżer zasobów serwera plików**. Консоль: *Narzędzia* → **Menedżer zasobów serwera plików** (`fsrm.msc`).

**Квота** (*Zarządzanie przydziałami → Przydziały → Utwórz przydział…*):

* *Ścieżka przydziału*: папка (например `C:\Dane`).
* «**Utwórz przydział w ścieżce**» — одна квота на папку; «**Automatycznie zastosuj szablon i utwórz przydziały dla istniejących i nowych podfolderów**» — отдельная квота каждому подкаталогу (папки пользователей).
* «**Utwórz właściwości pochodne od tego szablonu przydziału (zalecane)**» (например **100 MB Limit**; встроенные шаблоны *Szablony przydziałów* и в польской системе называются по-английски: 10 GB Limit, 100 MB Limit, 2 GB Limit, 200 MB Limit Reports to User, 200 MB Limit with 50 MB Extension, 250 MB Extended Limit, Monitor 500 MB Share …) или «**Zdefiniuj właściwości niestandardowe przydziału**» → кнопка *Właściwości niestandardowe…*: *Limit* + **Przydział sztywny** (блокирует) / **Przydział elastyczny** (только отчёт). После *Utwórz* система предложит *Zapisz właściwości niestandardowe jako szablon*.
* Клиент превышает жёсткий лимит → **«Brak wystarczającej ilości miejsca na dysku»**. Мягкий лимит запись пропускает.

**Экран файлов** (*Zarządzanie osłonami plików → Osłony plików → Utwórz osłonę plików…*): папка, шаблон (*Blokuj pliki audio i wideo*, *Blokuj pliki wykonywalne*…) или *Zdefiniuj właściwości niestandardowe osłony plików* → *Właściwości niestandardowe…*: **Aktywne osłanianie** (блокирует — клиент видит «Odmowa dostępu») / **Pasywne osłanianie** (только журнал), галочки групп (*Pliki audio i wideo*, *Pliki wykonywalne*, *Pliki obrazów*…).

```
dirquota quota add /Path:C:\Dane /Limit:100mb /Type:Hard
dirquota quota list
```
```powershell
New-FsrmQuota -Path C:\Dane -Size 100MB
New-FsrmQuota -Path C:\Dane -Template "Limit 100 MB"
New-FsrmFileScreen -Path C:\Dane -IncludeGroup "Pliki audio i wideo" -Active
Get-FsrmQuota ; Get-FsrmFileScreen
```

Тестовый большой файл без реального содержимого: `fsutil file createnew Z:\duzy.dat 5242880` (5 MB).

> Не путай с **przydziałami dyskowymi NTFS** (*Właściwości dysku → Przydział* — на пользователя, на весь том): это другой механизм (в симуляторе пока не реализован). FSRM — по **папке**.

## 7. Типичные ошибки на экзамене

* Создал udział, но забыл NTFS (по умолчанию наследуются «Użytkownicy uwierzytelnieni — Modyfikacja»: доступ шире, чем просили!) или наоборот: оставил udział = Odczyt (по умолчанию) и клиент «не может записать».
* «Tylko dla…» без *Wyłącz dziedziczenie* — лишние записи SYSTEM / Użytkownicy остаются.
* Ввёл логин без домена (`jkowalski` вместо `FIRMA\jkowalski`) на клиенте не из домена.
* Проверяешь с самого сервера (`C:\Dane`) — это NTFS без udziału; проверка должна идти **с клиента** по `\\IP\udział`.

## Menedżer serwera → Nowy udział… («Kreator nowego udziału»)

*Menedżer serwera* → **Usługi plików i magazynowania** → **Udziały** → *Zadania* → **Nowy udział…**. Страницы мастера: **Wybieranie profilu** (*Udział SMB — szybki* — нужный; NFS без роли *Serwer NFS* недоступен) → **Lokalizacja udziału** (*Wybierz według woluminu* — папка `C:\Shares\имя` создаётся сама, либо **Wpisz ścieżkę niestandardową**) → **Nazwa udziału** (nazwa, opis; «ścieżka zdalna» `\\SERWER\nazwa`; `$` в конце = скрытый) → **Inne ustawienia** (*wyliczanie oparte na dostępie*, *buforowanie*, *BranchCache*, *szyfrowanie danych*) → **Uprawnienia** (кнопка **Dostosowywanie uprawnień…** = «Zaawansowane ustawienia zabezpieczeń»: *Wyłącz dziedziczenie* → *Dodaj* → *Wybierz podmiot zabezpieczeń*) → **Potwierdzenie** → **Utwórz** → **Wyniki**.

## Zarządzanie komputerem → Foldery udostępnione

`compmgmt.msc` (*Narzędzia → Zarządzanie komputerem*) → *Narzędzia systemowe* → **Foldery udostępnione**:

* **Udziały** — список: администрати­вные **ADMIN$**, **C$**, **IPC$** (и ваши), колонка *Liczba połączeń klienta*. ПКМ → **Nowy udział…** (мастер *Kreator tworzenia folderu udostępnionego*: **Ścieżka folderu** → если папки нет, «Czy chcesz ją utworzyć?» → **Nazwa, opis i ustawienia** → **Uprawnienia do folderu udostępnionego**: 4 готовых варианта + *Dostosowywanie uprawnień*). ПКМ на udziale → **Właściwości**: *Ogólne* (**Limit użytkowników**: *Zezwalaj tylu użytkownikom*), *Publikowanie* (*Publikuj ten udział w usłudze Active Directory*), *Uprawnienia udziału*, *Zabezpieczenia* (NTFS). **Zatrzymaj udostępnianie** — снять общий доступ.
* **Sesje** — кто сейчас подключён (*Użytkownik, Komputer, Typ, Liczba otwartych plików, Czas połączenia*). Сессия появляется, когда клиент открыл `\\сервер\udział` в Проводнике (или диск подключён по `net use`). **Otwarte pliki** — какие файлы открыты (например, файл открыт в Notatniku через udział).

<!-- pack-e2 -->
## Проверенные команды общих ресурсов

<!-- e2:cmd:shares -->
```cmd
mkdir C:\Dane # папка
net share Dane=C:\Dane /grant:Wszyscy,FULL /remark:"Dane firmowe" # открытие общего доступа
net share # список общих ресурсов
icacls C:\Dane # проверка NTFS
icacls C:\Dane /grant "FIRMA01\jkowalski:M" # разрешение modyfikacja пользователю
icacls C:\Dane /inheritance:d # отключение наследования
net share Dane /delete # удаление общего ресурса
```

<!-- e2:ps:shares -->
```powershell
Get-SmbShare # список общих ресурсов
mkdir C:\Raporty # физическая папка
New-SmbShare -Name Raporty -Path C:\Raporty -FullAccess Wszyscy # новый общий ресурс
Get-SmbShareAccess -Name Raporty # разрешения общего ресурса
Revoke-SmbShareAccess -Name Raporty -AccountName Wszyscy -Force # удаление доступа
Remove-SmbShare -Name Raporty -Force # удаление общего ресурса
```

<!-- e2:cmd:shareclient -->
```cmd
net use P: \\192.168.5.1\Dane /user:FIRMA01\jkowalski Start#1234 /persistent:no # подключение диска
net view \\192.168.5.1 # список ресурсов после сохранения учётных данных
dir P:\ # проверка чтения
echo test > P:\klient.txt # проверка записи
type P:\klient.txt # проверка файла
net use P: /delete # отключение
```

<!-- e2:cmd:fsrm -->
```cmd
dirquota quota add /Path:C:\Dane /Limit:10MB /Type:Hard # лимит 10 МБ
dirquota quota list # список лимитов
fsutil file createnew C:\Dane\duzy.dat 20971520 # намеренно слишком большой тестовый файл
dirquota quota delete /Path:C:\Dane # удаление лимита
```

## Проверка перед сдачей

1. `net share` показывает имя и путь общего ресурса.
2. `icacls` показывает точные учётные записи/группы и уровни NTFS.
3. Клиент выполняет проверку чтения/записи по заданию.
4. Имя скрытого ресурса заканчивается на `$`.
5. Лимит/osłona FSRM видна в `fsrm.msc` или `dirquota quota list`.
