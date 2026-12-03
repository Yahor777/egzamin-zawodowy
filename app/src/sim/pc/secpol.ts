// Zasady zabezpieczeń lokalnych and their effect: defaults of Windows 11 / Windows Server 2022, the value in force
// (local policy, overlaid by the domain's Group Policy on a DC or a member), password and lockout checks,
// Ctrl+Alt+Del and the logon notice, net accounts and secedit. Pure, no React.
import type { GpoLink, GpoVal, PcState } from '../net'
import { gpoOf, polOf, POLICIES } from './gpo'
import { auditText, auditVal, boolVal, numVal, rightsOf, rightsVal, SEC_POLICIES, textVal } from './secdefs'
import { groupsOf } from './model'
import { isServer, srv } from './server'

export const PW_POLICY_MSG = 'Hasło nie spełnia wymagań zasad haseł. Sprawdź minimalną długość hasła, złożoność hasła i wymagania dotyczące historii haseł.'
export const LOCKED_MSG = 'Konto, którego dotyczy odwołanie, jest obecnie zablokowane i nie można się na nie zalogować.'
export const LOGON_DENIED_MSG = 'Metoda logowania, której próbujesz użyć, jest niedozwolona. Aby uzyskać więcej informacji, skontaktuj się z administratorem sieci.'

const isDc = (pc: PcState) => isServer(pc) && !!srv(pc).domain
const isAccountPolicy = (id: string) => /^(pw|lock)\./.test(id)

const RIGHTS_WIN11: Record<string, string[]> = {
  network: ['Wszyscy', 'Administratorzy', 'Użytkownicy', 'Operatorzy kopii zapasowych'],
  backup: ['Administratorzy', 'Operatorzy kopii zapasowych'],
  loaddriver: ['Administratorzy'],
  denynetwork: ['Gość'],
  denylocal: ['Gość'],
  takeown: ['Administratorzy'],
  restore: ['Administratorzy', 'Operatorzy kopii zapasowych'],
  remoteshutdown: ['Administratorzy'],
  shutdown: ['Administratorzy', 'Operatorzy kopii zapasowych', 'Użytkownicy'],
  logonlocal: ['Goście', 'Administratorzy', 'Użytkownicy', 'Operatorzy kopii zapasowych'],
  rdp: ['Administratorzy', 'Użytkownicy pulpitu zdalnego'],
  systime: ['LOCAL SERVICE', 'Administratorzy'],
  timezone: ['LOCAL SERVICE', 'Administratorzy', 'Użytkownicy'],
}
const RIGHTS_SERVER: Record<string, string[]> = {
  ...RIGHTS_WIN11,
  shutdown: ['Administratorzy', 'Operatorzy kopii zapasowych'],
  logonlocal: ['Administratorzy', 'Operatorzy kopii zapasowych', 'Użytkownicy'],
}

/** what secpol.msc shows on a fresh machine (undefined = Nie zdefiniowano) */
export function localDefault(pc: PcState, id: string): GpoVal | undefined {
  const server = isServer(pc)
  const [kind, key] = id.split('.')
  if (kind === 'audit') return auditVal(false, false)
  if (kind === 'right') return rightsVal((server ? RIGHTS_SERVER : RIGHTS_WIN11)[key] ?? [])
  switch (id) {
    case 'pw.complex':
      return boolVal(false)
    case 'pw.reversible':
      return boolVal(false)
    case 'pw.maxage':
      return numVal(42)
    case 'pw.minage':
    case 'pw.minlen':
    case 'pw.history':
      return numVal(0)
    // Windows 11 22H2+: lockout on by default (10 attempts / 10 min); Windows Server 2022: no lockout
    case 'lock.threshold':
      return numVal(server ? 0 : 10)
    case 'lock.duration':
    case 'lock.reset':
      return server ? undefined : numVal(10)
    case 'lock.admin':
      return server ? undefined : boolVal(true)
    case 'opt.admin':
      return boolVal(true)
    case 'opt.guest':
      return boolVal(false)
    case 'opt.blankpw':
      return boolVal(true)
    case 'opt.renadmin':
      return textVal('Administrator')
    case 'opt.renguest':
      return textVal('Gość')
    case 'opt.nolastuser':
      return boolVal(false)
    case 'opt.nocad':
      return server ? boolVal(false) : undefined
    case 'opt.shutdown':
      return boolVal(!server)
  }
  return undefined
}

/** value of the local policy (secpol.msc) */
export const localSec = (pc: PcState, id: string): GpoVal | undefined => (pc.secpol && id in pc.secpol ? pc.secpol[id] : localDefault(pc, id))

/** the domain's value on a domain controller: GPOs linked to the domain (account policies) and to Domain Controllers */
function dcSec(pc: PcState, id: string): GpoVal | undefined {
  const g = gpoOf(pc)
  let out: GpoVal | undefined
  // link order 1 wins (applied last); "Wymuszone" links win over everything, the higher container first
  const seq: GpoLink[] = []
  const enforced: GpoLink[] = []
  for (const t of isAccountPolicy(id) ? ['domain'] : ['domain', 'ou:Domain Controllers'])
    for (const l of g.links.filter((x) => x.target === t && x.enabled).reverse()) (l.enforced ? enforced : seq).push(l)
  for (const l of [...seq, ...enforced.reverse()]) {
    const v = g.gpos.find((x) => x.id === l.gpo)?.settings[id]
    if (v) out = v
  }
  return out
}
/** the value Group Policy put on a domain member at the last gpupdate / sign-in */
function memberSec(pc: PcState, id: string): GpoVal | undefined {
  const rec = pc.member?.active ? pc.applied?.policies[id] : undefined
  if (!rec) return undefined
  const { state, ...v } = rec
  return { state: state === 'disabled' ? 'disabled' : 'enabled', v }
}

/** does Group Policy of the domain decide this setting here (secpol.msc then cannot change it)? */
export const fromDomain = (pc: PcState, id: string): boolean => !!(isDc(pc) ? dcSec(pc, id) : memberSec(pc, id))

/** the setting in force on this machine */
export const effSec = (pc: PcState, id: string): GpoVal | undefined => (isDc(pc) ? dcSec(pc, id) : memberSec(pc, id)) ?? localSec(pc, id)

const num = (pc: PcState, id: string, def = 0) => {
  const v = effSec(pc, id)
  return v?.v?.n !== undefined ? Number(v.v.n) : def
}
const on = (pc: PcState, id: string, def = false) => {
  const v = effSec(pc, id)
  return v ? v.state === 'enabled' : def
}

export const setLocalSec = (pc: PcState, id: string, v: GpoVal | null): PcState => {
  const secpol = { ...(pc.secpol ?? {}) }
  if (v) secpol[id] = v
  else delete secpol[id]
  return { ...pc, secpol }
}

// ------------------------------------------------------------------ passwords
export interface PwPol {
  minlen: number
  complex: boolean
  history: number
  minage: number
  maxage: number
}
export const pwPolicyOf = (pc: PcState): PwPol => ({ minlen: num(pc, 'pw.minlen'), complex: on(pc, 'pw.complex'), history: num(pc, 'pw.history'), minage: num(pc, 'pw.minage'), maxage: num(pc, 'pw.maxage', 42) })

/** null = the password passes the policy; else why not (for the learner's hint, not shown by Windows) */
export function pwProblem(pol: Pick<PwPol, 'minlen' | 'complex'>, pw: string, user = '', full = ''): string | null {
  if (pw.length < pol.minlen) return `za krótkie: wymagane co najmniej ${pol.minlen} znaków`
  if (!pol.complex) return null
  const classes = [/[a-ząćęłńóśźż]/, /[A-ZĄĆĘŁŃÓŚŹŻ]/, /\d/, /[^A-Za-z0-9ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/].filter((r) => r.test(pw)).length
  if (pw.length < 6) return 'złożoność: co najmniej 6 znaków'
  if (classes < 3) return 'złożoność: znaki z 3 z 4 kategorii (wielkie litery, małe litery, cyfry, znaki specjalne)'
  const low = pw.toLowerCase()
  if (user.length > 2 && low.includes(user.toLowerCase())) return 'złożoność: hasło zawiera nazwę konta'
  for (const part of full.split(/[\s,.\-_#\t]+/)) if (part.length > 2 && low.includes(part.toLowerCase())) return 'złożoność: hasło zawiera część pełnej nazwy'
  return null
}

// ------------------------------------------------------------------ account lockout
export interface LockPol {
  threshold: number
  /** minutes; 0 = until an administrator unlocks the account */
  duration: number
  reset: number
}
export const lockPolicyOf = (pc: PcState): LockPol => ({ threshold: num(pc, 'lock.threshold'), duration: num(pc, 'lock.duration', 30), reset: num(pc, 'lock.reset', 30) })

type Lockable = { badPw?: number; lockedAt?: number }
export const lockedNow = (u: Lockable, pol: LockPol, now = Date.now()) => u.lockedAt !== undefined && (pol.duration === 0 || now - u.lockedAt < pol.duration * 60000)
/** a wrong password: count it, lock the account when the threshold is reached */
export function afterBadPassword<T extends Lockable>(u: T, pol: LockPol, now = Date.now()): T {
  if (pol.threshold <= 0) return u
  const bad = (u.badPw ?? 0) + 1
  return bad >= pol.threshold ? { ...u, badPw: bad, lockedAt: now } : { ...u, badPw: bad }
}
/** a good password (or "Odblokuj konto"): the counter and the lockout are gone */
export function unlocked<T extends Lockable>(u: T): T {
  if (u.badPw === undefined && u.lockedAt === undefined) return u
  const next = { ...u }
  delete next.badPw
  delete next.lockedAt
  return next
}

/** the sign-in screen with a local account (the tiles of a computer outside a domain): password, lockout, logon right */
export function localSignIn(pc: PcState, name: string, pw: string, now = Date.now()): { ok: true; pc: PcState } | { ok: false; msg: string; pc: PcState } {
  const u = pc.users.find((x) => x.name.toLowerCase() === name.toLowerCase())
  if (!u) return { ok: false, msg: 'Nazwa użytkownika lub hasło jest niepoprawne. Spróbuj ponownie.', pc }
  const pol = lockPolicyOf(pc)
  const isAdmin = u.name === 'Administrator'
  const put = (x: typeof u) => ({ ...pc, users: pc.users.map((y) => (y === u ? x : y)) })
  if (!isAdmin && lockedNow(u, pol, now)) return { ok: false, msg: LOCKED_MSG, pc }
  if (u.password !== pw) return { ok: false, msg: 'Hasło jest niepoprawne. Spróbuj ponownie.', pc: isAdmin ? pc : put(afterBadPassword(u.lockedAt !== undefined ? unlocked(u) : u, pol, now)) }
  if (u.disabled) return { ok: false, msg: 'Twoje konto zostało wyłączone. Skontaktuj się z administratorem systemu.', pc }
  const groups = groupsOf(pc).filter((g) => g.members.some((m) => m.toLowerCase() === u.name.toLowerCase())).map((g) => g.name)
  if (!mayLogonLocally(pc, [u.name, `${pc.hostname}\\${u.name}`, ...groups])) return { ok: false, msg: LOGON_DENIED_MSG, pc }
  const next = put(unlocked(u))
  return { ok: true, pc: { ...next, signedIn: isAdmin ? undefined : `${pc.hostname}\\${u.name}` } }
}

// ------------------------------------------------------------------ sign-in screen
/** Ctrl+Alt+Del before the sign-in (Logowanie interakcyjne: Nie wymagaj naciśnięcia klawiszy CTRL+ALT+DEL) */
export function cadRequired(pc: PcState): boolean {
  const v = effSec(pc, 'opt.nocad')
  if (v) return v.state === 'disabled'
  return isServer(pc) || !!pc.member?.active
}
/** the notice shown before the sign-in (tytuł + tekst komunikatu dla użytkowników próbujących się zalogować) */
export function logonNotice(pc: PcState): { title: string; text: string } | null {
  const text = effSec(pc, 'opt.msgtext')?.v?.t?.trim() ?? ''
  const title = effSec(pc, 'opt.msgtitle')?.v?.t?.trim() ?? ''
  return text || title ? { title, text } : null
}
export const hideLastUser = (pc: PcState) => on(pc, 'opt.nolastuser')

const strip = (s: string) => s.toLowerCase().replace(/^builtin\\/, '')
const matches = (entry: string, who: string[]) => {
  const e = strip(entry)
  return who.some((w) => strip(w) === e || (e.includes('\\') && e.split('\\')[1] === strip(w)) || (w.includes('\\') && strip(w).split('\\')[1] === e && !e.includes('\\')))
}
/** Zezwalaj na logowanie lokalne / Odmowa logowania lokalnego for an account and its groups */
export function mayLogonLocally(pc: PcState, who: string[]): boolean {
  const all = [...who, 'Wszyscy', 'Użytkownicy uwierzytelnieni']
  if (rightsOf(effSec(pc, 'right.denylocal')).some((e) => matches(e, all))) return false
  return rightsOf(effSec(pc, 'right.logonlocal')).some((e) => matches(e, all))
}

// ------------------------------------------------------------------ net accounts
const pad = (s: string) => s.padEnd(52)
export function netAccountsText(pc: PcState): string[] {
  const p = pwPolicyOf(pc)
  const l = lockPolicyOf(pc)
  const role = isDc(pc) ? 'PODSTAWOWY' : isServer(pc) ? 'SERWER' : 'STACJA ROBOCZA'
  return [
    `${pad('Wymuszaj wylogowanie, gdy upłynie czas?:')}Nigdy`,
    `${pad('Minimalny okres ważności hasła (dni):')}${p.minage}`,
    `${pad('Maksymalny okres ważności hasła (dni):')}${p.maxage === 0 ? 'Bez ograniczeń' : p.maxage}`,
    `${pad('Minimalna długość hasła:')}${p.minlen}`,
    `${pad('Długość historii haseł:')}${p.history === 0 ? 'Brak' : p.history}`,
    `${pad('Próg blokady:')}${l.threshold === 0 ? 'Nigdy' : l.threshold}`,
    `${pad('Czas trwania blokady (minuty):')}${l.duration}`,
    `${pad('Okno obserwacji blokady (minuty):')}${l.reset}`,
    `${pad('Rola komputera:')}${role}`,
  ]
}
/** net accounts /minpwlen:8 /lockoutthreshold:3 …: the local policy; null = a bad option (the syntax help is printed) */
export function netAccountsSet(pc: PcState, flags: string[]): PcState | null {
  let next = pc
  for (const f of flags) {
    const m = /^\/([a-z]+)(?::(.*))?$/i.exec(f)
    if (!m) return null
    const k = m[1].toLowerCase()
    const raw = (m[2] ?? '').toLowerCase()
    if (k === 'domain' || k === 'forcelogoff') continue
    const n = raw === 'unlimited' ? 0 : Number(raw)
    if (!/^\d+$/.test(raw) && raw !== 'unlimited') return null
    const id = ({ minpwlen: 'pw.minlen', maxpwage: 'pw.maxage', minpwage: 'pw.minage', uniquepw: 'pw.history', lockoutthreshold: 'lock.threshold', lockoutduration: 'lock.duration', lockoutwindow: 'lock.reset' } as Record<string, string>)[k]
    if (!id) return null
    const s = polOf(id).sec!
    if (n < (s.min ?? 0) || n > (s.max ?? 99999)) return null
    next = setLocalSec(next, id, numVal(n))
  }
  return next
}

// ------------------------------------------------------------------ secedit (/export, /configure)
const SIDS: Record<string, string> = { administratorzy: '*S-1-5-32-544', użytkownicy: '*S-1-5-32-545', goście: '*S-1-5-32-546', 'operatorzy kopii zapasowych': '*S-1-5-32-551', 'użytkownicy pulpitu zdalnego': '*S-1-5-32-555', wszyscy: '*S-1-1-0', 'local service': '*S-1-5-19' }
const PRIV: Record<string, string> = { network: 'SeNetworkLogonRight', backup: 'SeBackupPrivilege', loaddriver: 'SeLoadDriverPrivilege', denynetwork: 'SeDenyNetworkLogonRight', denylocal: 'SeDenyInteractiveLogonRight', takeown: 'SeTakeOwnershipPrivilege', restore: 'SeRestorePrivilege', remoteshutdown: 'SeRemoteShutdownPrivilege', shutdown: 'SeShutdownPrivilege', logonlocal: 'SeInteractiveLogonRight', rdp: 'SeRemoteInteractiveLogonRight', systime: 'SeSystemtimePrivilege', timezone: 'SeTimeZonePrivilege' }
const ACCESS: [string, string][] = [['MinimumPasswordAge', 'pw.minage'], ['MaximumPasswordAge', 'pw.maxage'], ['MinimumPasswordLength', 'pw.minlen'], ['PasswordComplexity', 'pw.complex'], ['PasswordHistorySize', 'pw.history'], ['LockoutBadCount', 'lock.threshold'], ['ResetLockoutCount', 'lock.reset'], ['LockoutDuration', 'lock.duration'], ['AllowAdministratorLockout', 'lock.admin'], ['ClearTextPassword', 'pw.reversible'], ['EnableAdminAccount', 'opt.admin'], ['EnableGuestAccount', 'opt.guest']]
const AUDITS: [string, string][] = [['AuditSystemEvents', 'audit.system'], ['AuditLogonEvents', 'audit.logon'], ['AuditObjectAccess', 'audit.objaccess'], ['AuditPrivilegeUse', 'audit.privuse'], ['AuditPolicyChange', 'audit.policy'], ['AuditAccountManage', 'audit.acctmgmt'], ['AuditProcessTracking', 'audit.process'], ['AuditDSAccess', 'audit.dsaccess'], ['AuditAccountLogon', 'audit.acctlogon']]
const SYS = 'MACHINE\\Software\\Microsoft\\Windows\\CurrentVersion\\Policies\\System\\'

/** secedit /export /cfg plik.inf: the local policy as a security template */
export function seceditExport(pc: PcState): string {
  const v = (id: string) => localSec(pc, id)
  const out = ['[Unicode]', 'Unicode=yes', '[System Access]']
  for (const [k, id] of ACCESS) {
    const x = v(id)
    if (!x) continue
    out.push(`${k} = ${polOf(id).sec!.kind === 'bool' ? (x.state === 'enabled' ? 1 : 0) : (x.v?.n ?? 0)}`)
  }
  out.push(`NewAdministratorName = "${v('opt.renadmin')?.v?.t ?? 'Administrator'}"`, `NewGuestName = "${v('opt.renguest')?.v?.t ?? 'Gość'}"`, '[Event Audit]')
  for (const [k, id] of AUDITS) {
    const x = v(id)
    out.push(`${k} = ${(x?.v?.s === '1' ? 1 : 0) + (x?.v?.f === '1' ? 2 : 0)}`)
  }
  out.push('[Registry Values]')
  const cad = v('opt.nocad')
  if (cad) out.push(`${SYS}DisableCAD=4,${cad.state === 'enabled' ? 1 : 0}`)
  out.push(`${SYS}DontDisplayLastUserName=4,${v('opt.nolastuser')?.state === 'enabled' ? 1 : 0}`)
  out.push(`${SYS}LegalNoticeCaption=1,"${v('opt.msgtitle')?.v?.t ?? ''}"`, `${SYS}LegalNoticeText=7,${(v('opt.msgtext')?.v?.t ?? '').replace(/\n/g, ',')}`)
  out.push('[Privilege Rights]')
  for (const p of SEC_POLICIES.filter((d) => d.node === 'c.rights')) {
    const who = rightsOf(v(p.id))
    out.push(`${PRIV[p.id.slice(6)]} = ${who.map((w) => SIDS[w.toLowerCase()] ?? w).join(',')}`)
  }
  out.push('[Version]', 'signature="$CHICAGO$"', 'Revision=1')
  return out.join('\r\n') + '\r\n'
}

/** secedit /configure /cfg plik.inf: read the template back into the local policy */
export function seceditImport(pc: PcState, text: string): PcState {
  let next = pc
  let sect = ''
  const sidName = Object.fromEntries(Object.entries(SIDS).map(([n, s]) => [s.toLowerCase(), POLICY_NAME_CASE[n] ?? n]))
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim()
    if (!line || line.startsWith(';')) continue
    const sm = /^\[(.+)\]$/.exec(line)
    if (sm) {
      sect = sm[1].toLowerCase()
      continue
    }
    const eq = line.indexOf('=')
    if (eq < 0) continue
    const k = line.slice(0, eq).trim()
    const val = line.slice(eq + 1).trim()
    if (sect === 'system access') {
      const hit = ACCESS.find(([a]) => a.toLowerCase() === k.toLowerCase())
      if (hit) next = setLocalSec(next, hit[1], polOf(hit[1]).sec!.kind === 'bool' ? boolVal(val === '1') : numVal(Number(val) || 0))
      if (/^newadministratorname$/i.test(k)) next = setLocalSec(next, 'opt.renadmin', textVal(val.replace(/^"|"$/g, '')))
      if (/^newguestname$/i.test(k)) next = setLocalSec(next, 'opt.renguest', textVal(val.replace(/^"|"$/g, '')))
    } else if (sect === 'event audit') {
      const hit = AUDITS.find(([a]) => a.toLowerCase() === k.toLowerCase())
      if (hit) next = setLocalSec(next, hit[1], auditVal((Number(val) & 1) === 1, (Number(val) & 2) === 2))
    } else if (sect === 'registry values') {
      const name = k.split('\\').pop()!.toLowerCase()
      const data = val.slice(val.indexOf(',') + 1)
      if (name === 'disablecad') next = setLocalSec(next, 'opt.nocad', boolVal(data === '1'))
      if (name === 'dontdisplaylastusername') next = setLocalSec(next, 'opt.nolastuser', boolVal(data === '1'))
      if (name === 'legalnoticecaption') next = setLocalSec(next, 'opt.msgtitle', textVal(data.replace(/^"|"$/g, '')))
      if (name === 'legalnoticetext') next = setLocalSec(next, 'opt.msgtext', textVal(data.replace(/,/g, '\n')))
    } else if (sect === 'privilege rights') {
      const key = Object.entries(PRIV).find(([, p]) => p.toLowerCase() === k.toLowerCase())?.[0]
      if (key) next = setLocalSec(next, `right.${key}`, rightsVal(val.split(',').map((x) => x.trim()).filter(Boolean).map((x) => sidName[x.toLowerCase()] ?? x)))
    }
  }
  return next
}
const POLICY_NAME_CASE: Record<string, string> = { administratorzy: 'Administratorzy', użytkownicy: 'Użytkownicy', goście: 'Goście', 'operatorzy kopii zapasowych': 'Operatorzy kopii zapasowych', 'użytkownicy pulpitu zdalnego': 'Użytkownicy pulpitu zdalnego', wszyscy: 'Wszyscy', 'local service': 'LOCAL SERVICE' }

/** auditing in force for a category: Sukces / Niepowodzenie */
export const auditOf = (pc: PcState, id: string) => {
  const v = effSec(pc, id)
  return { success: v?.v?.s === '1', failure: v?.v?.f === '1', text: auditText(v) }
}

export const secPolicies = (node: string) => POLICIES.filter((p) => p.node === node && p.sec).sort((a, b) => a.name.localeCompare(b.name, 'pl'))
