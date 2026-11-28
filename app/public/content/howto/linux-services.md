# Linux: службы (usługi, systemd) и cron

## Как читать команду

```text
sudo systemctl enable --now cron
1    2         3      4     5
```

1. нужны права администратора
2. программа: systemctl = systemd control, управление службами
3. действие: enable = включить автозапуск
4. опция --now = также запустить сейчас, а не только после перезапуска
5. ЦЕЛЬ: юнит/служба cron

- `systemctl` сначала выполняет **действие**, затем **имя службы**: `systemctl restart apache2`.
- Имена `ssh` и `ssh.service` обычно означают одно и то же.
- `enable` не запускает службу без `--now`; `start` не добавляет автозапуск.

## Какую программу выбрать

| Задача | Программа | Что означает название |
|---|---|---|
| запустить/остановить службу | `systemctl` | systemd control — управление службами |
| посмотреть статус службы | `systemctl status` | status — состояние службы |
| включить автозапуск | `systemctl enable` | enable — автозапуск |
| посмотреть журналы службы | `journalctl` | journal control — журнал systemd |
| запланировать задачу пользователя | `crontab` | cron table — таблица cron |
| увидеть процессы | `ps` | processes — процессы |
| устаревший сервисный интерфейс | `service` | service — служба |

## Опции программ

| Программа | Опция/действие | Что означает | Что делает | Пример |
|---|---|---|---|---|
| `systemctl` | `start` | start — запустить | запускает сейчас | `systemctl start ssh` |
| `systemctl` | `stop` | stop — остановить | останавливает | `systemctl stop cron` |
| `systemctl` | `restart` | restart — перезапустить | перезапускает | `systemctl restart apache2` |
| `systemctl` | `reload` | reload — перечитать | загружает конфигурацию без полного перезапуска | `systemctl reload apache2` |
| `systemctl` | `enable` | enable — включить | включает автозапуск | `systemctl enable ssh` |
| `systemctl` | `disable` | disable — выключить | отключает автозапуск | `systemctl disable cron` |
| `systemctl` | `is-active` | is active — активна ли | выводит active/inactive | `systemctl is-active ssh` |
| `systemctl` | `is-enabled` | is enabled — включена ли | выводит enabled/disabled | `systemctl is-enabled ssh` |
| `systemctl` | `--now` | now — сейчас | enable + start одной командой | `systemctl enable --now ssh` |
| `journalctl` | `-u` | **u**nit | логи одного сервиса | `journalctl -u ssh` |
| `journalctl` | `-n` | **n** lines | количество последних строк | `journalctl -u ssh -n 20` |
| `crontab` | `-e` | **e**dit | редактировать задачи | `crontab -e` |
| `crontab` | `-l` | **l**ist | показать задачи | `crontab -l` |
| `crontab` | `-r` | **r**emove | удалить все пользовательские задачи | `crontab -r` |
| `crontab` | `-u` | **u**ser | чужой crontab как root | `sudo crontab -u uczen -l` |

## 1. Состояние службы

```bash
systemctl status ssh                             # показать статус службы SSH, ее PID и последние журналы
systemctl is-active ssh                          # выводит только active или inactive
systemctl is-enabled ssh                         # выводит только enabled или disabled
systemctl list-unit-files                        # показать список юнитов и статус их автозапуска
```

## 2. Запуск, перезапуск, автозапуск (autostart)

```bash
sudo systemctl restart ssh                       # перезапустите службу SSH после изменения конфигурации
sudo systemctl enable --now cron                 # включите автозапуск cron и сразу запустите его
systemctl is-active cron                         # проверьте, работает ли cron
sudo systemctl stop cron                         # остановите cron в качестве проверки
systemctl is-active cron                         # посмотреть inactive после остановки
sudo systemctl start cron                        # запустить cron обратно
systemctl is-active cron                         # подтвердить активность после запуска
sudo journalctl -u ssh -n 20                     # показать последние 20 журналов службы SSH
```

## 3. Формат crontab

В crontab пользователя есть 5 полей времени, затем команда:

```text
┌ минута (0–59)
│ ┌ час (0–23)
│ │ ┌ день месяца (1–31)
│ │ │ ┌ месяц (1–12)
│ │ │ │ ┌ день недели (0–7, воскресенье = 0 или 7)
│ │ │ │ │
* * * * * команда
```

Полный пример файла crontab с комментариями для каждой строки:

```cron
# оболочка, используемая для команд cron
SHELL=/bin/sh
# путь программы для задач cron
PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
# каждый понедельник в 02:30 запускайте скрипт копирования
30 2 * * 1 /home/administrator/kopia.sh
# каждый день в 06:15 сохранять список пользователей в файл
15 6 * * * /usr/bin/getent passwd > /home/administrator/uzytkownicy.txt
# каждый раз при запуске системы запускайте скрипт запуска
@reboot /home/administrator/start.sh
```

В `/etc/crontab` между временем и командой есть дополнительное поле **user**. У пользователя `crontab -e` это поле **не существует**, поскольку задача принадлежит текущему пользователю.

## 4. Добавь crontab без редактора

```bash
mkdir -p ~/skrypty                               # создать каталог для пользовательских скриптов
printf '#!/bin/bash\n/bin/date >> /home/administrator/cron-test.log\n' > ~/skrypty/cron-test.sh  # создать простой тестовый скрипт
chmod 700 ~/skrypty/cron-test.sh                 # предоставить права на выполнение скрипта только владельцу
b=$(mktemp)                                    # создайте уникальный пустой файл для копии старого crontab
n=$(mktemp)                                    # создайте уникальный пустой файл для новой версии crontab
crontab -l > "$b" 2>/dev/null || true            # сохранять существующие задачи, не перезаписывая чужие файлы
cp "$b" "$n"                                     # скопировать старые задачи в новую версию crontab
printf '30 2 * * 1 /home/administrator/skrypty/cron-test.sh\n' >> "$n"  # добавлять практические задания, не удаляя старые
crontab "$n"                                     # установить собранную версию crontab
crontab -l                                       # показать установленные задачи crontab
crontab "$b"                                     # восстановить предыдущие задачи после тренировки
rm "$b" "$n"                                     # удалить уникальные временные файлы упражнений
```

## Частые ошибки

| Текст из симулятора | Почему | Как исправить |
|---|---|---|
| `Unit ssh.service could not be found.` | пакет/сервис не установлен или опечатка | проверьте `apt list --installed` и имя службы |
| `Failed to restart ssh.service: Access denied` | нет прав администратора | используйте `sudo` |
| `ssh.service is not active, cannot reload.` | reload работает только с активной услугой | используйте `start` или `restart` |
| `no crontab for administrator` | у пользователя еще нет задач | добавьте с помощью `crontab -e` или установите файл с помощью `crontab plik` |
| `bad minute` | первое поле cron имеет неправильное значение | минута должна быть 0–59 или `*` |
| `bad command` | слишком мало полей; cron не видит команду | после 5 полей времени добавьте команду |
| `errors in crontab file, can't install.` | файл имеет синтаксическую ошибку | исправьте указанную строку и установите заново |

## Как проверить

```bash
systemctl is-active ssh                          # проверьте, активен ли SSH
systemctl is-enabled ssh                         # проверьте, включен ли SSH
systemctl is-active cron                         # проверьте, активен ли cron
crontab -l                                       # показать задачи cron, если они установлены
```

Ожидаемый фрагмент:

```text
active
enabled
active
30 2 * * 1 /home/administrator/skrypty/cron-test.sh
```

## Типичные формулировки CKE → какие команды

| Фрагмент листа по-польски | Что сделать |
|---|---|
| `uruchom usługę ...` | `sudo systemctl start nazwa` |
| `włącz automatyczne uruchamianie usługi` | `sudo systemctl enable nazwa` или `enable --now` |
| `zrestartuj usługę po zmianie konfiguracji` | `sudo systemctl restart nazwa` |
| `sprawdź status usługi` | `systemctl status nazwa` |
| `zadanie ma być wykonywane cyklicznie` | запись в `crontab` с 5 полями времени |
| `zapisz polecenie z wszystkimi opcjami` | введите точно, например `sudo systemctl enable --now cron` |
