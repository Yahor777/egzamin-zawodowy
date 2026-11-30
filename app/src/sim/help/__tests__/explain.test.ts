// Run: node src/sim/help/__tests__/explain.test.ts
import { explainLinux, explainWindows } from '../explain.ts'

let failures = 0
function check(name: string, cond: boolean, extra = '') {
  if (cond) console.log('  ok   ' + name)
  else {
    failures++
    console.log('  FAIL ' + name + (extra ? ' — ' + extra : ''))
  }
}

const a = explainLinux('sudo useradd -a -g anowak ksiegowiec', "useradd: invalid option -- 'a'\nTry 'useradd --help' for more information.\n")
check('useradd -a → usermod -aG', !!a && a.fix === 'sudo usermod -aG ksiegowiec anowak' && a.doc === 'linux-users', JSON.stringify(a))
const b = explainLinux('addgroup ksiegowiec', 'fatal: Only root may add a user or group to the system.\n')
check('missing sudo', !!b && b.fix === 'sudo addgroup ksiegowiec', JSON.stringify(b))
const c = explainLinux('ipconfig', 'ipconfig: command not found\n')
check('windows command in linux', !!c && c.fix === 'ip a', JSON.stringify(c))
const d = explainLinux('usrmod -aG x y', "Command 'usrmod' not found, did you mean:\n  command 'usermod' from deb passwd\n")
check('typo', !!d && d.fix === 'usrmod -aG x y'.replace('usrmod', 'usermod'), JSON.stringify(d))
check('success → no help', explainLinux('ls', 'plik.txt\n') === null)
const e = explainLinux('sudo usermod -aG anowak ksiegowiec', "usermod: group 'anowak' does not exist\n")
check('reversed order hint', !!e && /ГРУППА/.test(e.text), JSON.stringify(e))
const w = explainWindows('ipconfg', "'ipconfg' nie jest rozpoznawane jako polecenie wewnętrzne lub zewnętrzne,\nprogram wykonywalny lub plik wsadowy.")
check('windows typo', !!w && w.fix === 'ipconfig', JSON.stringify(w))
const x = explainWindows('ls', "'ls' nie jest rozpoznawane jako polecenie wewnętrzne lub zewnętrzne,")
check('linux command in windows', !!x && /dir/.test(x.text), JSON.stringify(x))

// every Help must carry Polish text without Cyrillic
const CYR = /[А-Яа-яЁё]/
const helps = [a, b, c, d, e, w, x].filter((h) => h != null)
for (const [i, h] of helps.entries()) {
  check(`help ${i} has title_pl`, !!h!.title_pl && !CYR.test(h!.title_pl), h!.title_pl)
  check(`help ${i} has text_pl`, !!h!.text_pl && !CYR.test(h!.text_pl), h!.text_pl)
}
// broader sweep: representative error outputs across both explainers
const sweep = [
  ['lx', 'foo123', "foo123: command not found\n"],
  ['lx', 'chmod -z 1 f', "chmod: invalid option -- 'z'\n"],
  ['lx', 'cat f', 'cat: f: Permission denied\n'],
  ['lx', 'sudo ls', 'Sorry, try again.\n'],
  ['lx', 'id ghost', "id: 'ghost': no such user\n"],
  ['lx', 'useradd a', 'useradd: user a already exists\n'],
  ['lx', 'cat x', 'cat: x: No such file or directory\n'],
  ['lx', 'cp', 'cp: missing file operand\n'],
  ['lx', 'tar', 'Usage: tar [OPTION...] [FILE]...\n'],
  ['lx', 'apt install zzz', 'E: Unable to locate package zzz\n'],
  ['lx', 'systemctl start zzz', 'Unit zzz.service could not be found.\n'],
  ['lx', 'netplan apply', 'Invalid YAML at //etc/netplan/x.yaml line 3 column 5: found character \\t that cannot start any token\n'],
  ['lx', 'netplan apply', 'Error in network definition: unknown key addr\n'],
  ['lx', 'ping 8.8.8.8', 'Network is unreachable\n'],
  ['lx', './s.sh', './s.sh: line 2: syntax error\n'],
  ['win', 'whoamix', "'whoamix' nie jest rozpoznawane jako polecenie\n"],
  ['win', 'zzz', "'zzz' nie jest rozpoznawane jako polecenie\n"],
  ['win', 'net user', 'Wystąpił błąd systemowy 5.\nOdmowa dostępu.\n'],
  ['win', 'net user x', 'Nie można odnaleźć nazwy użytkownika.\n'],
  ['win', 'net user', 'Składnia polecenia jest niepoprawna.\n'],
  ['win', 'cd q:\\', 'Nie można odnaleźć określonej ścieżki.\n'],
  ['win', 'ping 1.1.1.1', 'Upłynął limit czasu żądania.\n'],
  ['win', 'net localgroup a b /add', 'Wystąpił błąd systemowy 1378.\n'],
  ['win', 'net localgroup a b /add', 'Wystąpił błąd systemowy 1332.\n'],
]
for (const [kind, line, out] of sweep) {
  const h = kind === 'lx' ? explainLinux(line, out) : explainWindows(line, out)
  check(`pl ${kind}: ${line}`, !!h && !!h.title_pl && !!h.text_pl && !CYR.test(h.title_pl) && !CYR.test(h.text_pl), JSON.stringify(h))
}

// no mixed-script words in learner texts
const src = (await import('node:fs')).readFileSync(new URL('../explain.ts', import.meta.url), 'utf8')
const mixed = (src.match(/[\p{L}]+/gu) ?? []).filter((t) => /[А-Яа-яЁё]/.test(t) && /[A-Za-z]/.test(t))
check('no mixed-script words', mixed.length === 0, mixed.join(' '))

console.log(failures ? `EXPLAIN: ${failures} failed` : 'EXPLAIN OK')
if (failures) process.exit(1)
