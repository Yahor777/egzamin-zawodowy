# Linux: диски (dyski), разделы (partycje), монтирование (montowanie), fstab

## Как читать команду

```text
sudo mount -t ext4 /dev/sdb1 /dane
1    2     3  4    5         6
```

1. нужны права администратора
2. программа: mount = монтировать устройство в каталог
3. опция -t = type, тип файловой системы
4. ЗНАЧЕНИЕ опции -t: файловая система ext4
5. ИСТОЧНИК: раздел /dev/sdb1
6. ЦЕЛЬ: каталог монтирования, точка монтирования

- `/dev/sdb` — весь диск, `/dev/sdb1` — первый раздел.
- Каталог `/dane` должен существовать **до** монтажа.
- После перезапуска ручное монтирование `mount` исчезает; постоянная запись находится в `/etc/fstab`.

## Какую программу выбрать

| Задача | Программа | Что означает название |
|---|---|---|
| посмотреть диски и разделы | `lsblk` | list block devices — устройства хранения |
| посмотреть таблицу разделов | `fdisk` | fixed disk — разметка диска |
| создать раздел в интерактивном режиме | `fdisk` | fixed disk — разметка диска |
| создать файловую систему ext4 | `mkfs.ext4` | make filesystem ext4 — создать ext4 |
| смонтировать раздел | `mount` | mount — смонтировать |
| размонтировать раздел | `umount` | unmount — отмонтировать |
| проверьте UUID и файловую систему | `blkid` | block id — UUID устройств |
| проверить занятое место | `df` | disk free — свободное место |
| смонтировать все из fstab | `mount -a` | all — смонтировать все записи fstab |

## Опции программ

| Программа | Опция | Что означает буква | Что делает | Пример |
|---|---|---|---|---|
| `lsblk` | `-f` | **f**ilesystem | показывает FSTYPE/UUID/точку монтирования | `lsblk -f` |
| `fdisk` | `-l` | **l**ist | он печатает только таблицу разделов | `fdisk -l /dev/sdb` |
| `mount` | `-t` | **t**ype | принудительно указывает тип файловой системы | `mount -t ext4 /dev/sdb1 /dane` |
| `mount` | `-a` | **a**ll | монтирует записи из `/etc/fstab` | `mount -a` |
| `df` | `-h` | **h**uman-readable | размеры в ГиБ/МиБ | `df -h /dane` |
| `mkfs.ext4` | нет вариантов | — | форматирует раздел как ext4 | `mkfs.ext4 /dev/sdb1` |
| `printf` | `%02d` в формате | в формате печати | печатает данные в канал/скрипт | `printf 'n\n' \| fdisk` |

## 1. Найди правильный диск

```bash
lsblk                                            # показать дерево дисков, разделов и точек монтирования
lsblk -f                                         # показать файловые системы и UUID раздела
sudo fdisk -l /dev/sdb                           # показать таблицу разделов вторичного диска SDB
```

Не форматируйте `/dev/sda` — там система. На листе новый диск обычно обозначается `/dev/sdb`.

## 2. Раздел на весь диск

В fdisk буквы являются не опциями `-x`, а командами меню:

| Клавиша в fdisk | Значение | Что делает |
|---|---|---|
| `g` | GPT | новая таблица разделов GPT |
| `n` | new — новый | новый раздел |
| `p` | print/primary | показать таблицу или выбрать основной тип, в зависимости от контекста |
| `w` | write — записать | сохранить изменения и выйти |
| `q` | quit — выйти | выйти без сохранения |

```bash
printf 'g\nn\n1\n\n\nw\n' | sudo fdisk /dev/sdb  # создать GPT и раздел 1 для всего диска без ручного диалога
sudo fdisk -l /dev/sdb                           # проверьте, создан ли раздел /dev/sdb1
```

Те же действия вручную: `g` → `n` → `1` → Enter → Enter → `w`.

## 3. Файловая система (system plików) и монтирование

```bash
sudo mkfs.ext4 /dev/sdb1                         # отформатируйте первый раздел как ext4; стирает данные на разделе
sudo mkdir /dane                                 # создайте пустой каталог, который будет точкой монтирования
sudo mount -t ext4 /dev/sdb1 /dane               # смонтируйте раздел sdb1 в каталоге /dane
df -h /dane                                      # проверьте размер и занимаемое пространство смонтированного раздела
lsblk -f                                         # проверьте, имеет ли sdb1 ext4 и точку монтирования /dane
```

## 4. Полный `/etc/fstab` с комментарием к каждой строке

`/etc/fstab` имеет 6 полей в одной строке:

```text
<file system>  <mount point>  <type>  <options>  <dump>  <pass>
```

```bash
sudo nano /etc/fstab                             # откройте таблицу монтирования от имени администратора
```

<!-- file: /etc/fstab -->
```fstab
# корневая файловая система, монтируемая при запуске; оставляем как есть
/dev/mapper/ubuntu--vg-ubuntu--lv / ext4 defaults 0 1
# раздел /boot; не трогай его во время задания
/dev/sda2 /boot ext4 defaults 0 1
# файл подкачки; это не каталог, поэтому точка монтирования отсутствует
/swap.img none swap sw 0 0
# наш новый раздел /dev/sdb1 должен монтироваться в каталог /dane
/dev/sdb1 /dane ext4 defaults 0 2
```

Значение полей последней строки:

| Поле | Значение | Смысл |
|---|---|---|
| устройство/файловая система | `/dev/sdb1` | что монтируем |
| точка монтирования | `/dane` | куда монтируем |
| тип | `ext4` | файловая система |
| опции | `defaults` | обычные параметры rw,suid,dev,exec,auto,nouser,async |
| dump | `0` | не использовать утилиту dump для резервного копирования |
| pass | `2` | fsck проверяет после корневой файловой системы (`1`) |

```bash
sudo systemctl daemon-reload                     # уведомить systemd об изменении fstab
sudo umount /dane                                # отключите раздел в качестве теста перед проверкой fstab
sudo mount -a                                    # смонтируйте все записи fstab, включая /dane
df -h /dane                                      # убедиться, что /dane снова смонтирован
lsblk -f                                         # посмотреть точку монтирования /dane на sdb1
sudo blkid /dev/sdb1                             # показать UUID раздела, полезно вместо /dev/sdb1
```

В реальной Ubuntu вы часто вводите `UUID=...` с `blkid` вместо `/dev/sdb1`. В симуляторе работают обе нотации, но в листе безопаснее понимать обе.

## Частые ошибки

| Текст из симулятора | Почему | Как исправить |
|---|---|---|
| `mount: /dane: mount point does not exist.` | каталог `/dane` не создан | `sudo mkdir /dane` |
| `mount: /dane: wrong fs type, bad option, bad superblock on /dev/sdb1, missing codepage or helper program, or other error.` | раздел не отформатирован или неправильный тип | форматируйте `sudo mkfs.ext4 /dev/sdb1` только пустой новый раздел; иначе сначала сохраните данные |
| `mount: /dane: must be superuser to use mount.` | нет `sudo` | добавить `sudo` |
| `umount: /dane: target is busy.` | терминал или процесс находится в каталоге `/dane` | выйти из него, например `cd /home/administrator`, и повторить |
| `fdisk: cannot open /dev/sdb: Permission denied` | fdisk запустился без `sudo` | добавить `sudo` |
| `mount: /etc/fstab: parse error at line 2 -- ignored` | слишком мало полей или строка разорвана | одна запись fstab = одна строка, 6 полей |

## Как проверить

```bash
lsblk -f                                         # показать файловую систему и точку монтирования
df -h /dane                                      # показать свободное место на /dane
mount | grep /dane                               # показать активное монтирование /dane
```

Ожидаемый фрагмент:

```text
└─sdb1  ext4   1.0        <uuid>                 /dane
/dev/sdb1 ... /dane
/dev/sdb1 on /dane type ext4 (rw,relatime)
```

Экзаменатор проверяет конечное состояние: раздел занимает диск, имеет ext4, смонтирован в правильный каталог и возвращается после перезагрузки/fstab.

## Типичные формулировки CKE → какие команды

| Фрагмент листа по-польски | Что сделать |
|---|---|
| `utwórz na całej powierzchni dysku partycję podstawową` | `printf 'g\nn\n1\n\n\nw\n' \| sudo fdisk /dev/sdb` или вручную fdisk |
| `sformatuj partycję w systemie plików ext4` | `sudo mkfs.ext4 /dev/sdb1` |
| `zamontuj partycję w katalogu /dane` | `sudo mkdir /dane`, `sudo mount /dev/sdb1 /dane` |
| `partycja ma być montowana automatycznie` | запись в `/etc/fstab` + `sudo mount -a` |
| `przeprowadź test wydajności partycji` | в графической среде «Диски»/gnome-disks; сохранить параметры теста в лист |
