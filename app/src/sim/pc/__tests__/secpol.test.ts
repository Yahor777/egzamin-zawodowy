// Zasady zabezpieczeń lokalnych / GPO security settings and roaming profiles: the effects the simulator models.
// Run: node --import ./src/sim/labs/__tests__/register.mjs src/sim/pc/__tests__/secpol.test.ts
import { defaultPcState, type PcState } from '../../net'
import { defaultSwitchState } from '../../switch/defaults'
import { buildModel, defaultServerState, type LabSave } from '../../labs/ctx'
import { addAdUser, addGpo, addOu, addRoles, joinClient, promote, setLocalPolicy, setStaticIp, setUserProfile, shareFolder, signInClient, signOutClient, gpupdateClient } from '../../drills/srvkit'
import { exec } from '../shell'
import { mkdirs, isDir, readFile } from '../fs'
import { gpoOf, moveLinkIn } from '../gpo'
import { auditVal, boolVal, numVal, textVal } from '../secdefs'
import { cadRequired, effSec, localSec, localSignIn, lockPolicyOf, logonNotice, mayLogonLocally, pwPolicyOf, seceditExport, seceditImport } from '../secpol'
import { withSrv, adOf } from '../server'
import { EVERYONE, FULL, grantNtfs, effAcl, mappedDrives } from '../smb'
import type { PcNetwork } from '../model'

let failures = 0
const ok = (name: string, cond: unknown, extra = '') => {
  if (!cond) {
    failures++
    console.log(`FAIL ${name}${extra ? ' — ' + extra : ''}`)
  }
}
const lab = { devices: {} }
const fresh = (): LabSave => ({ v: 1, switch: defaultSwitchState(), pc: defaultPcState(), server: defaultServerState(), links: [['server:eth0', 'switch:1'], ['pc:eth0', 'switch:2']], startedAt: null, checked: null })
const netOf = (s: LabSave, key: 'pc' | 'server'): PcNetwork => ({ renew: () => null, ping: () => ({ ok: false }), bench: { model: buildModel(lab, s), key, setServer: (f) => (s.server = f(s.server!)) } })
const run = (s: LabSave, line: string, key: 'pc' | 'server' = 'pc', kind: 'cmd' | 'ps' = 'cmd') => {
  const r = exec({ state: s[key]!, network: netOf(s, key), kind, arp: new Set() }, line)
  s[key] = r.state
  return r.out.map((x) => x.t).join('\n')
}
function domain(): LabSave {
  const s = fresh()
  const ip = '192.168.5.1'
  s.server = promote(addRoles(setStaticIp(s.server!, ip, '255.255.255.0', '', ip), ['ADDS', 'DNS']), 'firma.local')
  s.server = addOu(s.server, 'Pracownicy')
  s.server = addAdUser(s.server, { logon: 'anowak', first: 'Anna', last: 'Nowak', password: 'Start#1234', ou: 'Pracownicy' })
  s.pc = setStaticIp(s.pc!, '192.168.5.20', '255.255.255.0', '', ip)
  const e = joinClient({ s, lab }, 'pc', 'firma.local', 'Administrator', 'ZAQ!2wsx')
  if (e) throw new Error(e)
  return s
}

// ---------------- 1. defaults of a workstation and a server
{
  const pc = defaultPcState()
  const sv = defaultServerState()
  ok('win11: lockout 10 attempts by default (22H2+)', lockPolicyOf(pc).threshold === 10)
  ok('server: no lockout by default', lockPolicyOf(sv).threshold === 0)
  ok('win11 standalone: no Ctrl+Alt+Del', !cadRequired(pc))
  ok('server: Ctrl+Alt+Del required', cadRequired(sv))
  ok('win11: Nie wymagaj CTRL+ALT+DEL is "Nie zdefiniowano"', localSec(pc, 'opt.nocad') === undefined)
  ok('win11: audit logon "Bez inspekcji"', effSec(pc, 'audit.logon')?.v?.s === '0')
  ok('win11: Users may log on locally', mayLogonLocally(pc, ['jan', 'Użytkownicy']))
}

// ---------------- 2. local password policy: net user, New-LocalUser, net accounts, secedit
{
  const s = fresh()
  ok('no policy: short password accepted', /pomyślnie/.test(run(s, 'net user jan abc /add')))
  s.pc = setLocalPolicy(s.pc!, { 'pw.minlen': numVal(8), 'pw.complex': boolVal(true) })
  ok('minlen 8: weak password → 2245', /NET HELPMSG 2245/.test(run(s, 'net user ewa abc /add')) && !s.pc!.users.some((u) => u.name === 'ewa'))
  ok('complexity: password with the login → rejected', /2245/.test(run(s, 'net user marek Marek#12345 /add')))
  ok('complexity: good password accepted', /pomyślnie/.test(run(s, 'net user ewa Silne#Haslo1 /add')))
  ok('changing a password goes through the policy', /2245/.test(run(s, 'net user ewa krotkie')))
  ok('PowerShell New-LocalUser: policy error', /nie spełnia wymagań zasad haseł/.test(run(s, 'New-LocalUser -Name piotr -Password (ConvertTo-SecureString "abc" -AsPlainText -Force)', 'pc', 'ps')))
  const na = run(s, 'net accounts')
  ok('net accounts shows the minimum length', /Minimalna długość hasła:\s+8/.test(na), na)
  ok('net accounts: Próg blokady 10 on Windows 11', /Próg blokady:\s+10/.test(na))
  run(s, 'net accounts /lockoutthreshold:3 /lockoutduration:15 /lockoutwindow:15')
  ok('net accounts /lockoutthreshold sets the local policy', lockPolicyOf(s.pc!).threshold === 3 && lockPolicyOf(s.pc!).duration === 15)
  ok('secedit /export writes the template', /Zadanie zostało ukończone/.test(run(s, 'secedit /export /cfg C:\\sec.inf')) && /MinimumPasswordLength = 8/.test(readFile(s.pc!, 'C:\\sec.inf') ?? ''))
  // round trip into a fresh machine
  const pc2 = seceditImport(defaultPcState(), seceditExport(setLocalPolicy(s.pc!, { 'audit.logon': auditVal(true, true), 'opt.nocad': boolVal(false) })))
  ok('secedit /configure: values come back', pwPolicyOf(pc2).minlen === 8 && lockPolicyOf(pc2).threshold === 3 && effSec(pc2, 'audit.logon')?.v?.f === '1' && cadRequired(pc2))
}

// ---------------- 3. local lockout at the sign-in screen, logon notice, logon rights
{
  let pc: PcState = setLocalPolicy(defaultPcState({ users: [{ name: 'Administrator', admin: true, password: 'ZAQ!2wsx' }, { name: 'uczen', admin: false, password: 'Uczen#123' }] }), { 'lock.threshold': numVal(3), 'lock.duration': numVal(30) })
  for (let i = 0; i < 3; i++) pc = localSignIn(pc, 'uczen', 'zle').pc
  const r = localSignIn(pc, 'uczen', 'Uczen#123')
  ok('local account locked after 3 bad passwords (even the right one is refused)', !r.ok && /zablokowane/.test(r.msg))
  ok('Administrator is not locked out at the console', localSignIn(pc, 'Administrator', 'ZAQ!2wsx').ok)
  const after = localSignIn(pc, 'uczen', 'Uczen#123', Date.now() + 31 * 60000)
  ok('lockout expires after Czas trwania blokady', after.ok && after.pc.signedIn?.endsWith('\\uczen'))
  pc = setLocalPolicy(pc, { 'opt.msgtext': textVal('Uwaga! Logujesz się do komputera egzaminacyjnego!'), 'opt.msgtitle': textVal('Egzamin') })
  ok('logon notice', logonNotice(pc)?.text.startsWith('Uwaga!') && logonNotice(pc)?.title === 'Egzamin')
  pc = setLocalPolicy(pc, { 'right.denylocal': { state: 'enabled', v: { who: 'Gość|uczen' } } })
  const d = localSignIn(pc, 'uczen', 'Uczen#123', Date.now() + 31 * 60000)
  ok('Odmowa logowania lokalnego blocks the account', !d.ok && /niedozwolona/.test(d.msg))
}

// ---------------- 4. domain: GPO link order, lockout of a domain account, disabled values reach the member
{
  const s = domain()
  s.server = addGpo(s.server!, 'bezpieczna_szkola', { link: 'domain', settings: { 'pw.minlen': numVal(10), 'lock.threshold': numVal(3), 'lock.duration': numVal(15), 'lock.reset': numVal(15), 'opt.nocad': boolVal(true) } })
  ok('Default Domain Policy (link order 1) still wins', pwPolicyOf(s.server!).minlen === 7 && lockPolicyOf(s.server!).threshold === 0)
  const id = gpoOf(s.server!).gpos.find((g) => g.name === 'bezpieczna_szkola')!.id
  s.server = withSrv(s.server!, (x) => ({ ...x, gpo: { ...gpoOf(s.server!), links: moveLinkIn(gpoOf(s.server!).links, 'domain', id, 'top') } }))
  ok('after "Przenieś łącze na górę" the new GPO wins', pwPolicyOf(s.server!).minlen === 10 && lockPolicyOf(s.server!).threshold === 3)
  ok('net user on the DC: 9 characters refused', /2245/.test(run(s, 'net user ewa Silne#Ha1 /add', 'server')))
  const b = { s, lab }
  for (let i = 0; i < 3; i++) signInClient(b, 'pc', 'FIRMA\\anowak', 'zle')
  ok('domain account locked on the DC', adOf(s.server!).users.find((u) => u.logon === 'anowak')?.lockedAt !== undefined)
  ok('locked: the right password is refused', /zablokowane/.test(signInClient(b, 'pc', 'FIRMA\\anowak', 'Start#1234') ?? ''))
  gpupdateClient(b, 'pc')
  ok('member gets the GPO value (Nie wymagaj CTRL+ALT+DEL = Włączony → no CAD)', !cadRequired(s.pc!) && lockPolicyOf(s.pc!).threshold === 3)
  s.server = withSrv(s.server!, (x) => ({ ...x, gpo: { ...gpoOf(s.server!), gpos: gpoOf(s.server!).gpos.map((g) => (g.id === id ? { ...g, settings: { ...g.settings, 'opt.nocad': boolVal(false) } } : g)) } }))
  gpupdateClient(b, 'pc')
  ok('a Wyłączony value from the GPO reaches the member (CAD required)', cadRequired(s.pc!) && effSec(s.pc!, 'opt.nocad')?.state === 'disabled')
  // unlock in ADUC
  s.server = withSrv(s.server!, (x) => ({ ...x, ad: { ...adOf(s.server!), users: adOf(s.server!).users.map((u) => (u.logon === 'anowak' ? { ...u, lockedAt: undefined, badPw: undefined } : u)) } }))
  ok('after Odblokuj konto the user signs in', signInClient(b, 'pc', 'FIRMA\\anowak', 'Start#1234') === null)
}

// ---------------- 5. roaming profile + home folder
{
  const s = domain()
  s.server = shareFolder(mkdirs(s.server!, 'C:\\Profiles'), { name: 'profiles$', path: 'C:\\Profiles', perms: [{ who: EVERYONE, type: 'allow', level: 'full' }] })
  s.server = grantNtfs(s.server, 'C:\\Profiles', EVERYONE, FULL)
  s.server = shareFolder(mkdirs(s.server!, 'C:\\Home'), { name: 'home$', path: 'C:\\Home', perms: [{ who: EVERYONE, type: 'allow', level: 'full' }] })
  s.server = setUserProfile(s.server!, 'anowak', { profilePath: '\\\\WIN-7QK2L9M4P0D\\profiles$\\%username%', homeDrive: 'Z:', homeDirectory: '\\\\WIN-7QK2L9M4P0D\\home$\\%username%' })
  const u = adOf(s.server!).users.find((x) => x.logon === 'anowak')!
  ok('%username% replaced when applied', u.profilePath === '\\\\WIN-7QK2L9M4P0D\\profiles$\\anowak')
  ok('ADUC created the home folder with Pełna kontrola for the user', isDir(s.server!, 'C:\\Home\\anowak') && effAcl(s.server!, 'C:\\Home\\anowak').some((a) => a.who === 'FIRMA\\anowak' && a.bits === FULL))
  const b = { s, lab }
  ok('sign-in works', signInClient(b, 'pc', 'FIRMA\\anowak', 'Start#1234') === null)
  ok('anowak.V6 created at the first sign-in', isDir(s.server!, 'C:\\Profiles\\anowak.V6'))
  ok('profile folder: owner + SYSTEM only', effAcl(s.server!, 'C:\\Profiles\\anowak.V6').every((a) => a.who === 'FIRMA\\anowak' || a.who === 'SYSTEM'))
  ok('home drive Z: mapped', mappedDrives(s.pc!).Z?.unc === '\\\\WIN-7QK2L9M4P0D\\home$\\anowak')
  signOutClient(b, 'pc')
  ok('sign-out uploads the profile (NTUSER.DAT, Desktop)', readFile(s.server!, 'C:\\Profiles\\anowak.V6\\NTUSER.DAT') !== null && isDir(s.server!, 'C:\\Profiles\\anowak.V6\\Desktop'))
  ok('sign-out removes the home drive', !mappedDrives(s.pc!).Z && !s.pc!.signedIn)
  // no share → nothing on the server, the sign-in still works
  const t = domain()
  t.server = setUserProfile(t.server!, 'anowak', { profilePath: '\\\\WIN-7QK2L9M4P0D\\brak$\\%username%' })
  ok('missing share: sign-in still works (local profile)', signInClient({ s: t, lab }, 'pc', 'FIRMA\\anowak', 'Start#1234') === null && !isDir(t.server!, 'C:\\brak\\anowak.V6'))
  // net user /profilepath on the DC
  const v = domain()
  ok('net user /profilepath on the DC', /pomyślnie/.test(run(v, 'net user anowak /profilepath:\\\\WIN-7QK2L9M4P0D\\profile$\\anowak', 'server')) && adOf(v.server!).users.find((x) => x.logon === 'anowak')?.profilePath === '\\\\WIN-7QK2L9M4P0D\\profile$\\anowak')
}

if (failures) {
  console.log(`${failures} failure(s)`)
  process.exit(1)
}
console.log('SECPOL OK')
