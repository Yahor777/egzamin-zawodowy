# Linux: файлы (pliki), архивы (archiwa), ссылки (dowiązania), перенаправления (przekierowania)

## Как читать команду

```text
tar -czf raport.tar.gz raport
1   234  5              6
```

1. программа: tar = tape archiver, архиватор
2. опция -c = create; создать архив
3. опция -z = gzip; сжатие .gz
4. опция -f = file; после неё должно быть имя архива
5. ЗНАЧЕНИЕ опции -f: имя создаваемого архива
6. ЦЕЛЬ: каталог или файл для упаковки

- В `-czf` есть три варианта вместе: `-c -z -f`.
- `-f` — последняя буква, потому что сразу за ней стоит ее значение `raport.tar.gz`.
- `>` сохраняет результат в файл и перезаписывает его; `>>` добавляет результат в конец файла.
- `|` передает результат одной команды в качестве входных данных следующей.

## Какую программу выбрать

| Задача | Программа | Что означает название |
|---|---|---|
| показать файлы | `ls` | list — список |
| создать каталог | `mkdir` | make directory — создать каталог |
| копировать | `cp` | copy — копировать |
| переместить/изменить имя | `mv` | move — переместить |
| удалить | `rm` | remove — удалить |
| создать пустой файл/изменить дату | `touch` | touch — создать пустой файл/обновить дату |
| показать весь файл | `cat` | concatenate — объединить/вывести |
| начало/конец файла | `head`, `tail` | head/tail — начало/конец файла |
| найти текст | `grep` | global regular expression print — поиск по шаблону |
| найти файл | `find` | find — найти |
| символическая ссылка | `ln` | link — ссылка |
| архив .tar/.tar.gz | `tar` | tape archiver — архиватор |
| сжатие одного файла | `gzip` | GNU zip — сжатие |

## Опции самых важных программ

| Программа | Опция | Что означает буква | Что делает | Пример |
|---|---|---|---|---|
| `ls` | `-l` | **l**ong | длинный формат: права, владелец, размер | `ls -l` |
| `ls` | `-a` | **a**ll | также скрытые файлы `.nazwa` | `ls -a` |
| `ls` | `-R` | **R**ecursive | рекурсивно подкаталоги | `ls -R katalog` |
| `mkdir` | `-p` | **p**arents | создайте также родительские каталоги | `mkdir -p a/b` |
| `cp` | `-r` | **r**ecursive | скопировать каталог с содержимым | `cp -r a b` |
| `rm` | `-r` | **r**ecursive | удалить каталог с содержимым | `rm -r a` |
| `rm` | `-f` | **f**orce | не спрашивает и не сообщает о несуществующем файле | `rm -f plik` |
| `ln` | `-s` | **s**ymbolic | символическая ссылка, а не жесткая ссылка | `ln -s cel skrot` |
| `grep` | `-i` | **i**gnore case | без учёта регистра | `grep -i error log` |
| `grep` | `-n` | **n**umber | номер строки | `grep -n root /etc/passwd` |
| `grep` | `-r` | **r**ecursive | искать в каталоге | `grep -r DocumentRoot /etc/apache2` |
| `find` | `-name` | имя = имя | фильтр имени файла | `find /etc -name '*.conf'` |
| `tar` | `-c` | **c**reate | создать архив | `tar -cf a.tar a` |
| `tar` | `-x` | е**x**tract | распаковать | `tar -xf a.tar` |
| `tar` | `-t` | **t**est/список | показать контент | `tar -tf a.tar` |
| `tar` | `-z` | gzip | сжатие .gz | `tar -czf a.tar.gz a` |
| `tar` | `-v` | **v**erbose | показывать имена файлов | `tar -xvf a.tar` |
| `tar` | `-f` | **f**ile | имя архива | `tar -tf a.tar` |
| `gzip` | `-d` | **d**ecompress | распаковать | `gzip -d plik.gz` |

## 1. Файлы и каталоги (katalogi)

```bash
pwd                                              # показать текущий рабочий каталог
mkdir -p ~/praca/raporty                         # создайте каталог отчетов вместе с родительским рабочим каталогом
cd ~/praca                                       # перейдите в рабочий каталог в вашем домашнем каталоге
echo "INF.02" > raporty/dane.txt                 # сохранить текст в новый файл, перезаписав его, если он существует
echo "druga linia" >> raporty/dane.txt           # добавить еще одну строку в конец файла
cat raporty/dane.txt                             # показать все содержимое файла
cp raporty/dane.txt raporty/kopia.txt            # скопируйте файл dane.txt под именем kopia.txt
mv raporty/kopia.txt raporty/kopia2.txt          # переименуйте файл kopia.txt в kopia2.txt
ls -l raporty                                    # показать детали файла в каталоге отчетов
```

## 2. Конвейер, фильтр и число строк

```bash
cat /etc/passwd | grep administrator             # найдите строки, содержащие администратора, в файле passwd
grep -n root /etc/passwd                         # показывать строки из корня с номерами строк
cat /etc/passwd | grep bash | wc -l              # подсчитывать пользователей с bash в строке их учетной записи
head -3 /etc/passwd                              # показать первые 3 строки файла passwd
tail -n 2 /etc/passwd                            # показать последние 2 строки файла passwd
```

## 3. Ссылки

```bash
ln -s ~/praca/raporty/dane.txt ~/dane-link       # создайте символическую ссылку на файл dane.txt
ls -l ~/dane-link                                # посмотреть стрелку ссылка -> цель в длинном списке
readlink ~/dane-link                             # перечислить назначение символической ссылки
cat ~/dane-link                                  # прочитать файл по ссылке
```

Символическая ссылка похожа на ярлык в Windows. Если удалить оригинал, ссылка останется, но перестанет работать.

## 4. Архив tar.gz

```bash
tar -czf raporty.tar.gz raporty                  # упаковать каталог raporty в архив gzip
tar -tzf raporty.tar.gz                          # просмотреть содержимое архива без распаковки
rm -r raporty                                    # Удалите каталог для проверки распаковки.
tar -xzf raporty.tar.gz                          # распаковать архив обратно в текущий каталог
cat raporty/dane.txt                             # проверьте, имеет ли распакованный файл то же содержимое
```

## 5. gzip одного файла

```bash
cp raporty/dane.txt raporty/dane-do-gzip.txt     # подготовить копию файла для сжатия
gzip raporty/dane-do-gzip.txt                    # сожмите файл и замените его на dane-do-gzip.txt.gz
ls -l raporty/dane-do-gzip.txt.gz                # посмотрите полученный файл .gz
gzip -d raporty/dane-do-gzip.txt.gz              # разархивируйте .gz обратно в обычный файл
```

## Частые ошибки

| Текст из симулятора | Почему | Как исправить |
|---|---|---|
| `cp: cannot stat 'plik': No such file or directory` | источник не существует или в названии опечатка | проверьте `ls` и путь |
| `rm: cannot remove 'katalog': Is a directory` | `rm` не удаляет каталог без рекурсии | используйте `rm -r`, только если точно разрешено удалить каталог |
| `mkdir: cannot create directory ‘/etc/x’: Permission denied` | запись в системный каталог без `sudo` | используйте `sudo` или работайте в своем домашнем каталоге |
| `bash: /etc/plik: Permission denied` | перенаправление `>` выполняется обычной оболочкой, а не `sudo` | используйте `echo ... \| sudo tee /etc/plik` |
| `tar: raporty: Cannot stat: No such file or directory` | заархивированный каталог не существует | проверьте текущий каталог с помощью `pwd` и `ls` |
| `ls: cannot access 'plik': No such file or directory` | нет такого файла | исправьте имя; Linux чувствителен к регистру |

## Как проверить

```bash
ls -l raporty                                    # показать окончательные файлы, права и размеры
cat raporty/dane.txt                             # показать окончательное содержимое файла
tar -tzf raporty.tar.gz                          # проверить, какие файлы в архиве
```

Ожидаемый фрагмент:

```text
INF.02
druga linia
raporty/
raporty/dane.txt
```

## Типичные формулировки CKE → какие команды

| Фрагмент листа по-польски | Что сделать |
|---|---|
| `utwórz katalog ...` | `mkdir` или `mkdir -p` для родительского пути |
| `utwórz plik ... zawierający wpis ...` | `echo "tekst" > plik` |
| `skopiuj plik ...` | `cp źródło cel` |
| `utwórz dowiązanie symboliczne` | `ln -s cel nazwa_linku` |
| `spakuj katalog do archiwum` | `tar -czf archiwum.tar.gz katalog` |
| `zapisz wynik działania polecenia do pliku` | `polecenie > plik` или `polecenie >> plik` |
