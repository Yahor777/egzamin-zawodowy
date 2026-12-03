// "Что не так?" — plain-Russian explanations of terminal errors for learners.
// The terminals themselves stay realistic; this help is shown next to them by the trainer.
// Pure functions (no React) so they can be tested headlessly.

export interface Help {
  title: string;
  text: string;
  /** Polish variants shown when the UI language is PL */
  title_pl?: string;
  text_pl?: string;
  /** suggested command to try, if we can guess it */
  fix?: string;
  /** doc slug under #/doc/<slug> */
  doc?: string;
}

const DOC_LX: [RegExp, string][] = [
  [
    /^(useradd|usermod|userdel|groupadd|groupmod|groupdel|addgroup|adduser|deluser|passwd|chage|gpasswd|id|getent|chpasswd)$/,
    "linux-users",
  ],
  [/^(chmod|chown|chgrp|stat|umask|setfacl|getfacl)$/, "linux-perms"],
  [
    /^(netplan|ping|hostnamectl|resolvectl|ip|ifconfig|networkctl)$/,
    "linux-netplan",
  ],
  [/^(route|traceroute|tracepath)$/, "linux-routes"],
  [/^(systemctl|service|crontab|journalctl)$/, "linux-services"],
  [
    /^(mount|umount|fdisk|mkfs|mkfs\.ext4|mkfs\.ext3|mkfs\.vfat|lsblk|blkid|df|du|parted|mkswap|swapon)$/,
    "linux-disk",
  ],
  [
    /^(tar|ln|cp|mv|rm|mkdir|rmdir|touch|find|grep|cat|head|tail|ls|cd|pwd|echo|gzip|gunzip|zip|unzip|wc|sort)$/,
    "linux-files",
  ],
  [/^(smbpasswd|testparm|smbclient|pdbedit)$/, "linux-samba"],
  [/^(ssh|scp|ssh-keygen|sshd)$/, "linux-ssh"],
  [/^(apache2ctl|a2ensite|a2dissite|a2enmod|curl|apachectl)$/, "linux-apache"],
  [/^(dhcpd|dhclient)$/, "linux-dhcp"],
  [/^nmcli$/, "linux-nmcli"],
  [/^(bash|sh)$/, "linux-script"],
];

const LX_COMMANDS = [
  "ls",
  "cd",
  "pwd",
  "cat",
  "echo",
  "mkdir",
  "rmdir",
  "touch",
  "cp",
  "mv",
  "rm",
  "ln",
  "find",
  "grep",
  "head",
  "tail",
  "less",
  "more",
  "nano",
  "vi",
  "vim",
  "chmod",
  "chown",
  "chgrp",
  "stat",
  "useradd",
  "usermod",
  "userdel",
  "groupadd",
  "groupmod",
  "groupdel",
  "adduser",
  "addgroup",
  "passwd",
  "chage",
  "gpasswd",
  "id",
  "getent",
  "whoami",
  "su",
  "sudo",
  "ip",
  "ping",
  "netplan",
  "hostname",
  "hostnamectl",
  "nmcli",
  "ss",
  "netstat",
  "traceroute",
  "route",
  "systemctl",
  "service",
  "journalctl",
  "crontab",
  "mount",
  "umount",
  "fdisk",
  "lsblk",
  "blkid",
  "df",
  "du",
  "mkfs",
  "tar",
  "gzip",
  "apt",
  "apt-get",
  "dpkg",
  "clear",
  "history",
  "man",
  "reboot",
  "shutdown",
  "exit",
  "smbpasswd",
  "testparm",
  "ssh",
  "apache2ctl",
  "a2ensite",
  "a2dissite",
  "curl",
  "wget",
  "dhcpd",
  "uname",
  "free",
  "top",
  "ps",
  "kill",
  "date",
  "wc",
  "sort",
  "tee",
];

const WIN_IN_LINUX: Record<string, string> = {
  ipconfig: "ip a",
  cls: "clear",
  dir: "ls -l",
  copy: "cp",
  move: "mv",
  del: "rm",
  type: "cat",
  tracert: "traceroute",
  md: "mkdir",
  ren: "mv",
  net: "useradd / usermod",
};

function lev(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [
    i,
    ...Array(b.length).fill(0),
  ]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(
        d[i - 1][j] + 1,
        d[i][j - 1] + 1,
        d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
  return d[a.length][b.length];
}

function closest(word: string, list: string[]): string | undefined {
  let best: string | undefined;
  let bd = 3;
  for (const c of list) {
    const x = lev(word.toLowerCase(), c);
    if (x < bd) {
      bd = x;
      best = c;
    }
  }
  return best && best !== word ? best : undefined;
}

/** program name of a shell line, skipping sudo and env assignments */
export function programOf(line: string): {
  prog: string;
  args: string[];
  sudo: boolean;
} {
  const toks = line.trim().split(/\s+/).filter(Boolean);
  let sudo = false;
  while (toks.length && (toks[0] === "sudo" || /^\w+=/.test(toks[0]))) {
    if (toks[0] === "sudo") sudo = true;
    toks.shift();
    while (sudo && toks[0]?.startsWith("-")) toks.shift();
  }
  return { prog: toks[0] ?? "", args: toks.slice(1), sudo };
}

const docLx = (prog: string) => DOC_LX.find(([re]) => re.test(prog))?.[1];

export function explainLinux(line: string, out: string): Help | null {
  const o = out.replace(/\x1b\[[0-9;]*[A-Za-z]/g, "");
  if (!line.trim() || !o.trim()) return null;
  const { prog, args, sudo } = programOf(line);
  const doc = docLx(prog);

  if (
    /command not found|Command '[^']+' not found|nie znaleziono polecenia/i.test(
      o,
    )
  ) {
    const win = WIN_IN_LINUX[prog.toLowerCase()];
    if (win)
      return {
        title: `«${prog}» — это команда Windows`,
        title_pl: `„${prog}” — to polecenie Windows`,
        text: `В Linux такой команды нет. Аналог в Linux: ${win}.`,
        text_pl: `W Linuxie nie ma takiego polecenia. Odpowiednik: ${win}.`,
        fix: win.includes("/") ? undefined : win,
        doc: docLx(win.split(" ")[0]),
      };
    const near = closest(prog, LX_COMMANDS);
    if (near)
      return {
        title: "Опечатка в названии программы",
        title_pl: "Literówka w nazwie programu",
        text: `Программы «${prog}» нет. Скорее всего, ты имел в виду «${near}». Linux различает большие и маленькие буквы: «Ls» и «ls» — разные слова.`,
        text_pl: `Nie ma programu „${prog}”. Najpewniej chodziło o „${near}”. Linux rozróżnia wielkie i małe litery: „Ls” i „ls” to różne słowa.`,
        fix: line.replace(prog, near),
        doc: docLx(near),
      };
    return {
      title: "Такой программы нет",
      title_pl: "Nie ma takiego programu",
      text: `Linux не знает программу «${prog}». Проверь написание (маленькие буквы) или, если это служба/пакет, установи её: sudo apt install <пакет>.`,
      text_pl: `Linux nie zna programu „${prog}”. Sprawdź pisownię (małe litery) albo, jeśli to usługa/pakiet, zainstaluj ją: sudo apt install <pakiet>.`,
      doc,
    };
  }

  const inv =
    /(?:invalid option|unrecognized option|nieprawidłowa opcja)\s*(?:--\s*)?'?([^'\s]+)'?/i.exec(
      o,
    );
  if (inv) {
    const opt = inv[1].replace(/^-+/, "");
    if (prog === "useradd" && opt === "a")
      return {
        title: "useradd не умеет «добавить в группу»",
        title_pl: "useradd nie umie „dodać do grupy”",
        text: "useradd только СОЗДАЁТ нового пользователя, опции -a у него нет. Чтобы добавить существующего пользователя в группу, нужна программа usermod: сначала группа, потом пользователь. -a = append (добавить, не выкидывая из других групп), -G = дополнительная группа.",
        text_pl: "useradd tylko TWORZY nowego użytkownika, opcji -a nie ma. Żeby dodać istniejącego użytkownika do grupy, potrzebny jest usermod: najpierw grupa, potem użytkownik. -a = append (dodaj bez wyrzucania z innych grup), -G = grupa dodatkowa.",
        fix: (() => {
          const names = args.filter((a) => !a.startsWith("-"));
          return names.length >= 2
            ? `sudo usermod -aG ${names[names.length - 1]} ${names[0]}`
            : "sudo usermod -aG <grupa> <uzytkownik>";
        })(),
        doc: "linux-users",
      };
    return {
      title: `У «${prog}» нет опции -${opt}`,
      title_pl: `„${prog}” nie ma opcji -${opt}`,
      text: `Опция (минус + буква) должна быть из списка этой программы. Проверь букву и регистр: -g и -G — разные опции. Таблица опций — в инструкции.`,
      text_pl: `Opcja (minus + litera) musi być z listy tego programu. Sprawdź literę i wielkość: -g i -G to różne opcje. Tabela opcji — w instrukcji.`,
      doc,
    };
  }

  if (
    /Only root may|must be run as root|are you root|Permission denied|Brak dostępu|Operation not permitted|requires root|superuser/i.test(
      o,
    )
  ) {
    if (!sudo && !/^(cd|cat|ls|\.\/)/.test(prog))
      return {
        title: "Не хватает прав администратора",
        title_pl: "Brakuje uprawnień administratora",
        text: "Эту команду может выполнить только root. Поставь в начало sudo и введи пароль своего пользователя (символы при вводе не видны — это нормально).",
        text_pl: "To polecenie może wykonać tylko root. Dopisz na początku sudo i wpisz hasło swojego użytkownika (znaki przy wpisywaniu są niewidoczne — to normalne).",
        fix: `sudo ${line.trim()}`,
        doc,
      };
    return {
      title: "Нет прав на этот файл или каталог",
      title_pl: "Brak uprawnień do tego pliku lub katalogu",
      text: "Даже с sudo доступ может быть закрыт, если файл не исполняемый (для скрипта нужно chmod +x) или путь неверный. Посмотри права: ls -l <путь>.",
      text_pl: "Nawet z sudo dostęp może być zamknięty, jeśli plik nie jest wykonywalny (dla skryptu potrzebne chmod +x) albo ścieżka jest zła. Zobacz uprawnienia: ls -l <sciezka>.",
      doc: doc ?? "linux-perms",
    };
  }

  if (
    /Sorry, try again|incorrect password|Authentication failure|Niepoprawne hasło/i.test(
      o,
    )
  )
    return {
      title: "Неверный пароль",
      title_pl: "Złe hasło",
      text: "sudo спрашивает пароль ТВОЕГО пользователя (administrator), а не root. Пароль указан в условии задания. При вводе символы не отображаются.",
      text_pl: "sudo pyta o hasło TWOJEGO użytkownika (administrator), a nie root. Hasło jest podane w treści zadania. Przy wpisywaniu znaki się nie wyświetlają.",
    };

  const nf =
    /(?:user|group|użytkownik|grupa) '?([\w.-]+)'? does not exist|unknown (?:user|group) '?([\w.-]+)|group '([\w.-]+)' does not exist|no such user|invalid user/i.exec(
      o,
    );
  if (nf) {
    const name = nf[1] || nf[2] || nf[3] || "";
    return {
      title: `«${name || "имя"}» не существует`,
      title_pl: `„${name || "nazwa"}” nie istnieje`,
      text: "Такого пользователя или группы ещё нет. Сначала создай (groupadd / useradd -m), а потом используй. Проверь порядок слов: в usermod -aG сначала ГРУППА, потом ПОЛЬЗОВАТЕЛЬ; в adduser и gpasswd -a — наоборот. Проверка: getent group <имя>, id <пользователь>.",
      text_pl: "Takiego użytkownika lub grupy jeszcze nie ma. Najpierw utwórz (groupadd / useradd -m), a potem użyj. Sprawdź kolejność słów: w usermod -aG najpierw GRUPA, potem UŻYTKOWNIK; w adduser i gpasswd -a — odwrotnie. Sprawdzenie: getent group <nazwa>, id <uzytkownik>.",
      doc: "linux-users",
    };
  }
  if (/already exists|już istnieje/i.test(o))
    return {
      title: "Уже создано",
      title_pl: "Już utworzone",
      text: "Пользователь, группа или файл с таким именем уже есть. Это не всегда ошибка: проверь, что всё настроено как в задании (id <пользователь>, getent group <группа>, ls -l).",
      text_pl: "Użytkownik, grupa albo plik o takiej nazwie już istnieje. To nie zawsze błąd: sprawdź, czy wszystko jest ustawione jak w zadaniu (id <uzytkownik>, getent group <grupa>, ls -l).",
      doc,
    };

  if (/No such file or directory|nie ma takiego pliku/i.test(o))
    return {
      title: "Нет такого файла или каталога",
      title_pl: "Nie ma takiego pliku ani katalogu",
      text: "Путь указан неверно. Linux различает регистр (Dane ≠ dane), путь от корня начинается с /. Проверь, где ты: pwd, и что есть рядом: ls. Каталог создаётся командой mkdir -p <путь>.",
      text_pl: "Ścieżka jest podana źle. Linux rozróżnia wielkość liter (Dane ≠ dane), ścieżka od korzenia zaczyna się od /. Sprawdź, gdzie jesteś: pwd, i co jest obok: ls. Katalog tworzy polecenie mkdir -p <sciezka>.",
      doc: doc ?? "linux-files",
    };

  if (/missing operand|missing (?:file|destination)|brak operandu/i.test(o))
    return {
      title: "Команда не закончена",
      title_pl: "Polecenie nie jest dokończone",
      text: `Программе «${prog}» не хватает аргумента: что именно обработать (файл, пользователь, группа). Пример полной команды — в инструкции.`,
      text_pl: `Programowi „${prog}” brakuje argumentu: co dokładnie przetworzyć (plik, użytkownik, grupa). Przykład pełnego polecenia — w instrukcji.`,
      doc,
    };
  if (/^Usage:|^użycie:/im.test(o) && o.trim().split("\n").length < 40)
    return {
      title: "Программа показала, как её вызывать",
      title_pl: "Program pokazał, jak go wywołać",
      text: "Так бывает, когда команда неполная или аргументы в неправильном порядке. Сверь с примером из инструкции.",
      text_pl: "Tak jest, gdy polecenie jest niepełne albo argumenty w złej kolejności. Porównaj z przykładem z instrukcji.",
      doc,
    };

  if (/Unable to locate package|E: Nie można znaleźć pakietu/i.test(o))
    return {
      title: "Пакет не найден",
      title_pl: "Nie znaleziono pakietu",
      text: "Неверное имя пакета. Примеры правильных: apache2, isc-dhcp-server, samba, openssh-server.",
      text_pl: "Zła nazwa pakietu. Przykłady poprawnych: apache2, isc-dhcp-server, samba, openssh-server.",
      doc,
    };
  if (
    /Unit [\w.@-]+ not found|could not be found|nie znaleziono jednostki/i.test(
      o,
    )
  )
    return {
      title: "Служба не найдена",
      title_pl: "Nie znaleziono usługi",
      text: "Имя службы неверное или пакет не установлен. Примеры: apache2, smbd, isc-dhcp-server, ssh. Сначала sudo apt install <пакет>.",
      text_pl: "Nazwa usługi jest zła albo pakiet nie jest zainstalowany. Przykłady: apache2, smbd, isc-dhcp-server, ssh. Najpierw sudo apt install <pakiet>.",
      doc: "linux-services",
    };

  if (prog === "netplan" || /Invalid YAML|netplan/i.test(o)) {
    if (/tab/i.test(o))
      return {
        title: "В YAML нельзя использовать Tab",
        title_pl: "W YAML nie wolno używać Tab",
        text: "Отступы в файле netplan — только пробелами (обычно по 2). Открой файл снова и замени табуляцию пробелами.",
        text_pl: "Wcięcia w pliku netplan — tylko spacjami (zwykle po 2). Otwórz plik jeszcze raz i zamień tabulacje na spacje.",
        doc: "linux-netplan",
      };
    if (
      /Invalid YAML|Error in network definition|unknown key|expected/i.test(o)
    )
      return {
        title: "Ошибка в файле netplan",
        title_pl: "Błąd w pliku netplan",
        text: "Netplan показывает номер строки и колонки. Чаще всего: неверные отступы (у вложенного ключа больше пробелов, чем у родителя), опечатка в ключе (addresses, routes, nameservers), нет пробела после двоеточия.",
        text_pl: "Netplan pokazuje numer wiersza i kolumny. Najczęściej: złe wcięcia (klucz zagnieżdżony ma więcej spacji niż rodzic), literówka w kluczu (addresses, routes, nameservers), brak spacji po dwukropku.",
        doc: "linux-netplan",
      };
  }

  if (
    /Network is unreachable|Destination Host Unreachable|100% packet loss|Sieć jest niedostępna/i.test(
      o,
    )
  )
    return {
      title: "Нет связи",
      title_pl: "Brak łączności",
      text: "Проверь по порядку: кабель подключён и устройство включено (Стол), у интерфейса есть IP (ip a), адреса в одной подсети и маска правильная, для другой сети задан шлюз (ip r), брандмауэр на цели не блокирует ping.",
      text_pl: "Sprawdź po kolei: kabel podłączony i urządzenie włączone (Stanowisko), interfejs ma IP (ip a), adresy w jednej podsieci i maska poprawna, dla innej sieci ustawiona brama (ip r), zapora na celu nie blokuje ping.",
      doc: "linux-netplan",
    };

  if (/syntax error|unexpected end of file|błąd składni/i.test(o))
    return {
      title: "Ошибка в скрипте",
      title_pl: "Błąd w skrypcie",
      text: "bash пишет номер строки. Частые причины: нет пробелов внутри [ ], не закрыт if (fi) или for (done), лишняя/пропущенная кавычка.",
      text_pl: "bash podaje numer wiersza. Częste przyczyny: brak spacji wewnątrz [ ], niezamknięty if (fi) albo for (done), zbędny albo brakujący cudzysłów.",
      doc: "linux-script",
    };

  return null;
}

const DOC_WIN: [RegExp, string][] = [
  [/^(net|wmic|lusrmgr)$/i, "windows-users"],
  [
    /^(ipconfig|ping|netsh|tracert|nslookup|arp|route|getmac|hostname|test-connection|get-netipaddress|new-netipaddress)$/i,
    "windows-net",
  ],
  [/^(icacls|takeown|attrib)$/i, "winserver-shares"],
  [/^(gpupdate|gpresult)$/i, "winserver-gpo"],
  [/^(ftp)$/i, "winserver-ftp"],
  [/^(secedit|secpol)$/i, "winserver-secpol"],
  [/\.bat$|^(echo|set|if|for|goto|call|pause)$/i, "windows-bat"],
];
const WIN_COMMANDS = [
  "ipconfig",
  "ping",
  "netsh",
  "tracert",
  "nslookup",
  "net",
  "icacls",
  "gpupdate",
  "gpresult",
  "hostname",
  "whoami",
  "dir",
  "cd",
  "md",
  "mkdir",
  "copy",
  "xcopy",
  "robocopy",
  "del",
  "ren",
  "type",
  "echo",
  "cls",
  "arp",
  "getmac",
  "shutdown",
  "systeminfo",
  "tasklist",
  "ftp",
  "attrib",
  "set",
  "help",
];
const LINUX_IN_WIN: Record<string, string> = {
  ls: "dir",
  clear: "cls",
  cat: "type",
  cp: "copy",
  mv: "move",
  rm: "del",
  ifconfig: "ipconfig",
  ip: "ipconfig",
  traceroute: "tracert",
  sudo: "(не нужен — запусти cmd от имени администратора)",
};

export function explainWindows(line: string, out: string): Help | null {
  if (!line.trim() || !out.trim()) return null;
  const prog = line.trim().split(/\s+/)[0];
  const doc = DOC_WIN.find(([re]) => re.test(prog))?.[1];
  if (
    /nie jest rozpoznawane jako polecenie|nie jest rozpoznawana jako nazwa polecenia|Następujące polecenie nie zostało znalezione/i.test(
      out,
    )
  ) {
    const lx = LINUX_IN_WIN[prog.toLowerCase()];
    if (lx) {
      const lx_pl =
        prog.toLowerCase() === "sudo"
          ? "(nie trzeba — uruchom cmd jako administrator)"
          : lx;
      return {
        title: `«${prog}» — это команда Linux`,
        title_pl: `„${prog}” — to polecenie Linuxa`,
        text: `В Windows её нет. Аналог: ${lx}.`,
        text_pl: `W Windows go nie ma. Odpowiednik: ${lx_pl}.`,
      };
    }
    const near = closest(prog, WIN_COMMANDS);
    if (near)
      return {
        title: "Опечатка в названии команды",
        title_pl: "Literówka w nazwie polecenia",
        text: `Команды «${prog}» нет. Скорее всего, ты имел в виду «${near}».`,
        text_pl: `Nie ma polecenia „${prog}”. Najpewniej chodziło o „${near}”.`,
        fix: line.replace(prog, near),
        doc: DOC_WIN.find(([re]) => re.test(near))?.[1],
      };
    return {
      title: "Такой команды нет",
      title_pl: "Nie ma takiego polecenia",
      text: `Windows не знает «${prog}». Проверь написание. В PowerShell и cmd набор команд немного разный.`,
      text_pl: `Windows nie zna „${prog}”. Sprawdź pisownię. W PowerShell i cmd zestaw poleceń trochę się różni.`,
      doc,
    };
  }
  if (
    /Odmowa dostępu|Access is denied|Wystąpił błąd systemowy 5\b|wymaga podniesienia uprawnień|Requested operation requires elevation/i.test(
      out,
    )
  )
    return {
      title: "Нужны права администратора",
      title_pl: "Potrzebne uprawnienia administratora",
      text: "Открой cmd/PowerShell «Uruchom jako administrator» (правая кнопка по значку) или войди как Administrator. Обычный пользователь не может менять пользователей, сеть и права.",
      text_pl: "Otwórz cmd/PowerShell „Uruchom jako administrator” (prawy przycisk na ikonie) albo zaloguj się jako Administrator. Zwykły użytkownik nie może zmieniać użytkowników, sieci i uprawnień.",
      doc,
    };
  if (
    /Nie można odnaleźć nazwy użytkownika|Nazwa użytkownika nie może zostać odnaleziona|Określona grupa lokalna nie istnieje/i.test(
      out,
    )
  )
    return {
      title: "Пользователь или группа не найдены",
      title_pl: "Nie znaleziono użytkownika ani grupy",
      text: "Сначала создай: net user <имя> <hasło> /add, net localgroup <grupa> /add. Порядок в net localgroup: сначала ГРУППА, потом пользователь: net localgroup <grupa> <użytkownik> /add. Имена с пробелами — в кавычках.",
      text_pl: "Najpierw utwórz: net user <nazwa> <haslo> /add, net localgroup <grupa> /add. Kolejność w net localgroup: najpierw GRUPA, potem użytkownik: net localgroup <grupa> <użytkownik> /add. Nazwy ze spacjami — w cudzysłowach.",
      doc: "windows-users",
    };
  if (
    /Składnia polecenia jest niepoprawna|niepoprawną liczbę argumentów|Parametr jest niepoprawny|Nieprawidłowy parametr|Invalid parameter/i.test(
      out,
    )
  )
    return {
      title: "Неверная запись команды",
      title_pl: "Zły zapis polecenia",
      text: "Проверь ключи (в cmd они начинаются с /, например /add, /all), пробелы между частями, и кавычки вокруг имён с пробелами. Пример правильной записи — в инструкции.",
      text_pl: "Sprawdź przełączniki (w cmd zaczynają się od /, np. /add, /all), spacje między częściami i cudzysłowy wokół nazw ze spacjami. Przykład poprawnego zapisu — w instrukcji.",
      doc,
    };
  if (
    /Nie można odnaleźć określonej ścieżki|Nie można odnaleźć określonego pliku|nie istnieje/i.test(
      out,
    )
  )
    return {
      title: "Нет такого пути",
      title_pl: "Nie ma takiej ścieżki",
      text: "Проверь путь: буква диска (C:\\), обратные косые черты \\, кавычки для путей с пробелами. dir покажет, что есть в текущем каталоге.",
      text_pl: "Sprawdź ścieżkę: litera dysku (C:\\), odwrotne ukośniki \\, cudzysłowy dla ścieżek ze spacjami. dir pokaże, co jest w bieżącym katalogu.",
      doc,
    };
  if (
    /Upłynął limit czasu żądania|Host docelowy jest nieosiągalny|Request timed out|Destination host unreachable|Ogólna awaria/i.test(
      out,
    )
  )
    return {
      title: "Нет связи",
      title_pl: "Brak łączności",
      text: "Проверь по порядку: кабель и питание (Стол), IP и маска в ipconfig, одна подсеть с целью, шлюз для другой сети, брандмауэр на цели (по умолчанию Windows не отвечает на ping — нужно разрешить ICMP).",
      text_pl: "Sprawdź po kolei: kabel i zasilanie (Stanowisko), IP i maska w ipconfig, jedna podsieć z celem, brama dla innej sieci, zapora na celu (domyślnie Windows nie odpowiada na ping — trzeba zezwolić na ICMP).",
      doc: "windows-net",
    };
  if (/Wystąpił błąd systemowy 1378/i.test(out))
    return {
      title: "Пользователь уже в группе",
      title_pl: "Użytkownik już jest w grupie",
      text: "Это не страшно: пользователь уже состоит в этой группе. Проверь: net localgroup <grupa>.",
      text_pl: "To nic strasznego: użytkownik już należy do tej grupy. Sprawdź: net localgroup <grupa>.",
      doc: "windows-users",
    };
  if (/Wystąpił błąd systemowy 1332/i.test(out))
    return {
      title: "Неизвестное имя",
      title_pl: "Nieznana nazwa",
      text: "Windows не нашёл такое имя пользователя/группы. Проверь написание и создай объект перед использованием.",
      text_pl: "Windows nie znalazł takiej nazwy użytkownika/grupy. Sprawdź pisownię i utwórz obiekt przed użyciem.",
      doc: "windows-users",
    };
  return null;
}
