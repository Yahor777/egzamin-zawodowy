// "Что не так?" — plain-Russian explanations of terminal errors for learners.
// The terminals themselves stay realistic; this help is shown next to them by the trainer.
// Pure functions (no React) so they can be tested headlessly.

export interface Help {
  title: string;
  text: string;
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
        text: `В Linux такой команды нет. Аналог в Linux: ${win}.`,
        fix: win.includes("/") ? undefined : win,
        doc: docLx(win.split(" ")[0]),
      };
    const near = closest(prog, LX_COMMANDS);
    if (near)
      return {
        title: "Опечатка в названии программы",
        text: `Программы «${prog}» нет. Скорее всего, ты имел в виду «${near}». Linux различает большие и маленькие буквы: «Ls» и «ls» — разные слова.`,
        fix: line.replace(prog, near),
        doc: docLx(near),
      };
    return {
      title: "Такой программы нет",
      text: `Linux не знает программу «${prog}». Проверь написание (маленькие буквы) или, если это служба/пакет, установи её: sudo apt install <пакет>.`,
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
        text: "useradd только СОЗДАЁТ нового пользователя, опции -a у него нет. Чтобы добавить существующего пользователя в группу, нужна программа usermod: сначала группа, потом пользователь. -a = append (добавить, не выкидывая из других групп), -G = дополнительная группа.",
        fix: (() => {
          const names = args.filter((a) => !a.startsWith("-"));
          return names.length >= 2
            ? `sudo usermod -aG ${names[names.length - 1]} ${names[0]}`
            : "sudo usermod -aG <группа> <пользователь>";
        })(),
        doc: "linux-users",
      };
    return {
      title: `У «${prog}» нет опции -${opt}`,
      text: `Опция (минус + буква) должна быть из списка этой программы. Проверь букву и регистр: -g и -G — разные опции. Таблица опций — в инструкции.`,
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
        text: "Эту команду может выполнить только root. Поставь в начало sudo и введи пароль своего пользователя (символы при вводе не видны — это нормально).",
        fix: `sudo ${line.trim()}`,
        doc,
      };
    return {
      title: "Нет прав на этот файл или каталог",
      text: "Даже с sudo доступ может быть закрыт, если файл не исполняемый (для скрипта нужно chmod +x) или путь неверный. Посмотри права: ls -l <путь>.",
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
      text: "sudo спрашивает пароль ТВОЕГО пользователя (administrator), а не root. Пароль указан в условии задания. При вводе символы не отображаются.",
    };

  const nf =
    /(?:user|group|użytkownik|grupa) '?([\w.-]+)'? does not exist|unknown (?:user|group) '?([\w.-]+)|group '([\w.-]+)' does not exist|no such user|invalid user/i.exec(
      o,
    );
  if (nf) {
    const name = nf[1] || nf[2] || nf[3] || "";
    return {
      title: `«${name || "имя"}» не существует`,
      text: "Такого пользователя или группы ещё нет. Сначала создай (groupadd / useradd -m), а потом используй. Проверь порядок слов: в usermod -aG сначала ГРУППА, потом ПОЛЬЗОВАТЕЛЬ; в adduser и gpasswd -a — наоборот. Проверка: getent group <имя>, id <пользователь>.",
      doc: "linux-users",
    };
  }
  if (/already exists|już istnieje/i.test(o))
    return {
      title: "Уже создано",
      text: "Пользователь, группа или файл с таким именем уже есть. Это не всегда ошибка: проверь, что всё настроено как в задании (id <пользователь>, getent group <группа>, ls -l).",
      doc,
    };

  if (/No such file or directory|nie ma takiego pliku/i.test(o))
    return {
      title: "Нет такого файла или каталога",
      text: "Путь указан неверно. Linux различает регистр (Dane ≠ dane), путь от корня начинается с /. Проверь, где ты: pwd, и что есть рядом: ls. Каталог создаётся командой mkdir -p <путь>.",
      doc: doc ?? "linux-files",
    };

  if (/missing operand|missing (?:file|destination)|brak operandu/i.test(o))
    return {
      title: "Команда не закончена",
      text: `Программе «${prog}» не хватает аргумента: что именно обработать (файл, пользователь, группа). Пример полной команды — в инструкции.`,
      doc,
    };
  if (/^Usage:|^użycie:/im.test(o) && o.trim().split("\n").length < 40)
    return {
      title: "Программа показала, как её вызывать",
      text: "Так бывает, когда команда неполная или аргументы в неправильном порядке. Сверь с примером из инструкции.",
      doc,
    };

  if (/Unable to locate package|E: Nie można znaleźć pakietu/i.test(o))
    return {
      title: "Пакет не найден",
      text: "Неверное имя пакета. Примеры правильных: apache2, isc-dhcp-server, samba, openssh-server.",
      doc,
    };
  if (
    /Unit [\w.@-]+ not found|could not be found|nie znaleziono jednostki/i.test(
      o,
    )
  )
    return {
      title: "Служба не найдена",
      text: "Имя службы неверное или пакет не установлен. Примеры: apache2, smbd, isc-dhcp-server, ssh. Сначала sudo apt install <пакет>.",
      doc: "linux-services",
    };

  if (prog === "netplan" || /Invalid YAML|netplan/i.test(o)) {
    if (/tab/i.test(o))
      return {
        title: "В YAML нельзя использовать Tab",
        text: "Отступы в файле netplan — только пробелами (обычно по 2). Открой файл снова и замени табуляцию пробелами.",
        doc: "linux-netplan",
      };
    if (
      /Invalid YAML|Error in network definition|unknown key|expected/i.test(o)
    )
      return {
        title: "Ошибка в файле netplan",
        text: "Netplan показывает номер строки и колонки. Чаще всего: неверные отступы (у вложенного ключа больше пробелов, чем у родителя), опечатка в ключе (addresses, routes, nameservers), нет пробела после двоеточия.",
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
      text: "Проверь по порядку: кабель подключён и устройство включено (Стол), у интерфейса есть IP (ip a), адреса в одной подсети и маска правильная, для другой сети задан шлюз (ip r), брандмауэр на цели не блокирует ping.",
      doc: "linux-netplan",
    };

  if (/syntax error|unexpected end of file|błąd składni/i.test(o))
    return {
      title: "Ошибка в скрипте",
      text: "bash пишет номер строки. Частые причины: нет пробелов внутри [ ], не закрыт if (fi) или for (done), лишняя/пропущенная кавычка.",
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
    if (lx)
      return {
        title: `«${prog}» — это команда Linux`,
        text: `В Windows её нет. Аналог: ${lx}.`,
      };
    const near = closest(prog, WIN_COMMANDS);
    if (near)
      return {
        title: "Опечатка в названии команды",
        text: `Команды «${prog}» нет. Скорее всего, ты имел в виду «${near}».`,
        fix: line.replace(prog, near),
        doc: DOC_WIN.find(([re]) => re.test(near))?.[1],
      };
    return {
      title: "Такой команды нет",
      text: `Windows не знает «${prog}». Проверь написание. В PowerShell и cmd набор команд немного разный.`,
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
      text: "Открой cmd/PowerShell «Uruchom jako administrator» (правая кнопка по значку) или войди как Administrator. Обычный пользователь не может менять пользователей, сеть и права.",
      doc,
    };
  if (
    /Nie można odnaleźć nazwy użytkownika|Nazwa użytkownika nie może zostać odnaleziona|Określona grupa lokalna nie istnieje/i.test(
      out,
    )
  )
    return {
      title: "Пользователь или группа не найдены",
      text: "Сначала создай: net user <имя> <hasło> /add, net localgroup <grupa> /add. Порядок в net localgroup: сначала ГРУППА, потом пользователь: net localgroup <grupa> <użytkownik> /add. Имена с пробелами — в кавычках.",
      doc: "windows-users",
    };
  if (
    /Składnia polecenia jest niepoprawna|niepoprawną liczbę argumentów|Parametr jest niepoprawny|Nieprawidłowy parametr|Invalid parameter/i.test(
      out,
    )
  )
    return {
      title: "Неверная запись команды",
      text: "Проверь ключи (в cmd они начинаются с /, например /add, /all), пробелы между частями, и кавычки вокруг имён с пробелами. Пример правильной записи — в инструкции.",
      doc,
    };
  if (
    /Nie można odnaleźć określonej ścieżki|Nie można odnaleźć określonego pliku|nie istnieje/i.test(
      out,
    )
  )
    return {
      title: "Нет такого пути",
      text: "Проверь путь: буква диска (C:\\), обратные косые черты \\, кавычки для путей с пробелами. dir покажет, что есть в текущем каталоге.",
      doc,
    };
  if (
    /Upłynął limit czasu żądania|Host docelowy jest nieosiągalny|Request timed out|Destination host unreachable|Ogólna awaria/i.test(
      out,
    )
  )
    return {
      title: "Нет связи",
      text: "Проверь по порядку: кабель и питание (Стол), IP и маска в ipconfig, одна подсеть с целью, шлюз для другой сети, брандмауэр на цели (по умолчанию Windows не отвечает на ping — нужно разрешить ICMP).",
      doc: "windows-net",
    };
  if (/Wystąpił błąd systemowy 1378/i.test(out))
    return {
      title: "Пользователь уже в группе",
      text: "Это не страшно: пользователь уже состоит в этой группе. Проверь: net localgroup <grupa>.",
      doc: "windows-users",
    };
  if (/Wystąpił błąd systemowy 1332/i.test(out))
    return {
      title: "Неизвестное имя",
      text: "Windows не нашёл такое имя пользователя/группы. Проверь написание и создай объект перед использованием.",
      doc: "windows-users",
    };
  return null;
}
