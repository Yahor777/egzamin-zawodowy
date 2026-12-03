# Windows Server: перемещаемые профили (profile mobilne) и домашняя папка

Встречается в листах CKE: 2024-06-03, 2025-06-01/02/04/08, 2026-06-10.
Типичная формулировка: «utwórz folder C:\Profiles i udostępnij go pod nazwą zasobu profiles$… użytkownikowi anowak przypisz profil mobilny zlokalizowany w udostępnionym zasobie profiles$ i folderze o nazwie zgodnej z nazwą użytkownika… zaloguj się na użytkownika anowak, a następnie wyloguj».

**Перемещаемый профиль** — рабочий стол, документы, настройки пользователя хранятся на сервере. На какой бы ПК домена он ни вошёл, Windows скачивает профиль с сервера, а при выходе — закачивает обратно.

## Шаг 1. Папка и скрытый ресурс (на сервере)

1. Eksplorator → `C:\` → ПКМ → *Nowy → Folder* → `Profiles` (имя — как в листе).
2. ПКМ на папке → *Właściwości* → вкладка **Udostępnianie** → **Udostępnianie zaawansowane…**
   - **Udostępnij ten folder** — флажок;
   - **Nazwa udziału**: `profiles$` — знак `$` в конце делает ресурс **скрытым** (не виден в `\\SERWER`, но открывается по полному имени);
   - **Uprawnienia** → *Wszyscy* → **Pełna kontrola** (права ресурса = доступ по сети).
3. Вкладка **Zabezpieczenia** (NTFS = права на диске) → *Edytuj…* → пользователи домена должны иметь право **создавать папки** в `C:\Profiles`:
   - простой вариант из листа 2025-06-04: *Wszyscy* (или *Użytkownicy uwierzytelnieni*) → **Pełna kontrola**;
   - вариант 2026-06-10: *Administratorzy – Pełna kontrola*, *Użytkownicy uwierzytelnieni – Tworzenie folderów* (*Zaawansowane → Dotyczy: tylko ten folder*).

Итоговый доступ по сети = **пересечение** прав ресурса и NTFS: нужно разрешить и там, и там.

То же командами (на сервере):

<!-- e2:cmd:shares -->
```cmd
mkdir C:\Profiles # папка для профилей
net share profiles$=C:\Profiles /grant:Wszyscy,FULL # скрытый ресурс, права ресурса
icacls C:\Profiles /grant Wszyscy:(OI)(CI)F # NTFS: Wszyscy — Pełna kontrola
net user jkowalski /profilepath:\\WIN-7QK2L9M4P0D\profiles$\jkowalski # путь профиля доменной учётки
```

## Шаг 2. Путь профиля у пользователя

`dsa.msc` (*Użytkownicy i komputery usługi Active Directory*) → OU → двойной клик по пользователю → вкладка **Profil**:

| Поле | Что писать | Пояснение |
|---|---|---|
| **Ścieżka profilu** | `\\SERWER\profiles$\%username%` | путь UNC: два обратных слэша, имя сервера (или его IP), имя ресурса **с $**, папка пользователя. `%username%` консоль сама заменит на логин после *Zastosuj* |
| **Skrypt logowania** | `logon.bat` | имя скрипта из `\\домен\NETLOGON` (если в листе нет — пусто) |
| **Folder macierzysty → Ścieżka lokalna** | `C:\Dane` | локальная папка на том ПК, куда вошёл пользователь (редко) |
| **Folder macierzysty → Połącz … z:** | `Z:` и `\\SERWER\home$\%username%` | домашняя папка на сервере, подключается буквой диска при каждом входе |

Для «Połącz» консоль сама **создаёт** папку пользователя на сервере и даёт ему *Pełna kontrola* (ресурс `home$` должен существовать заранее, иначе предупреждение «Nie utworzono folderu macierzystego…»).

Имя сервера: *Menedżer serwera → Serwer lokalny → Nazwa komputera* или команда `hostname`. Вместо имени можно IP: `\\192.168.1.1\profiles$\%username%`.

## Шаг 3. Вход и выход на Windows 11

1. Станция должна быть в домене (*sysdm.cpl → Zmień… → Domena*).
2. Экран входа → **Inny użytkownik** → `DOMENA\anowak` + пароль.
3. При **первом входе** Windows 10/11 создаёт на сервере папку **`anowak.V6`** — суффикс `.V6` означает версию профиля Windows 10/11 (Windows 7 писала без суффикса, 8.1 — `.V4`).
4. Start → значок пользователя → **Wyloguj się**: профиль (NTUSER.DAT, Desktop, Documents, AppData…) копируется в `anowak.V6`.
5. Домашний диск `Z:` появляется в *Ten komputer* при входе и исчезает при выходе.

## Частые ошибки

- В пути забыли `$`: `\\SERWER\profiles\anowak` — такого ресурса нет, Windows входит с локальным профилем, папка на сервере не появляется.
- Написали путь с `.V6` сами (`…\anowak.V6`) — получится `anowak.V6.V6`. Пишется **без** суффикса.
- Права ресурса дали, а NTFS — нет (или наоборот): пользователь не может создать свою папку.
- Ищут папку профиля, но не выходили из системы — папка создаётся при входе, **содержимое** — только при выходе.
- Администратор открывает `C:\Profiles\anowak.V6` и получает «Odmowa dostępu» — это **нормально**: Windows даёт доступ к папке профиля только владельцу и SYSTEM.
- Путь вписан в поле *Skrypt logowania* или *Folder macierzysty* вместо *Ścieżka profilu*.

## Как проверить

1. На сервере: Eksplorator → `C:\Profiles` → есть папки `логин.V6` для каждого, кто входил.
2. `net user anowak` (на сервере) → строка *Profil użytkownika* показывает путь.
3. На клиенте после входа: `set username`, `whoami`; диск из *Folder macierzysty* — `net use`.
4. После *Wyloguj się* в `логин.V6` должен быть файл NTUSER.DAT (смотреть от имени этого пользователя или проверить размер папки).
