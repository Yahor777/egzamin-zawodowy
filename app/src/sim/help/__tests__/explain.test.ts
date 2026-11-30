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

// no mixed-script words in learner texts
const src = (await import('node:fs')).readFileSync(new URL('../explain.ts', import.meta.url), 'utf8')
const mixed = (src.match(/[\p{L}]+/gu) ?? []).filter((t) => /[А-Яа-яЁё]/.test(t) && /[A-Za-z]/.test(t))
check('no mixed-script words', mixed.length === 0, mixed.join(' '))

console.log(failures ? `EXPLAIN: ${failures} failed` : 'EXPLAIN OK')
if (failures) process.exit(1)
