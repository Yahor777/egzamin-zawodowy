// Reference solutions of ws-secpol and ws-roaming (winserver-secpol.ts), merged into SOLVE.
// Server side through srvkit (the same patches gpmc / the GPO editor / ADUC / Udostępnianie make),
// client side through the shell and the same sign-in / sign-out functions the lock screen uses.
import type { H, P } from './solutions'
import { mkdirs } from '../pc/fs'
import { gpoOf, moveLinkIn } from '../pc/gpo'
import { auditVal, boolVal, numVal, textVal } from '../pc/secdefs'
import { EVERYONE, FULL, grantNtfs } from '../pc/smb'
import { withSrv } from '../pc/server'
import { addGpo, clientRun, setLocalPolicy, setUserProfile, shareFolder, signInClient, signOutClient } from './srvkit'
import { SRV_HOST } from './winserver-secpol'

const NB = (p: P) => `${p.dom}${p.X}`.toUpperCase()

export const SECPOL_SOLVE: Record<string, (p: P, h: H) => Promise<void> | void> = {
  'ws-secpol'(p, h) {
    const { s } = h
    const name = String(p.gpo)
    const dur = Number(p.dur)
    // gpmc.msc: new GPO linked to the domain; Ustawienia zabezpieczeń → Zasady haseł / Zasady blokady konta
    s.server = addGpo(s.server!, name, {
      link: 'domain',
      settings: { 'pw.minlen': numVal(Number(p.minlen)), 'pw.complex': boolVal(true), 'lock.threshold': numVal(Number(p.thr)), 'lock.duration': numVal(dur), 'lock.reset': numVal(dur) },
    })
    // Połączone obiekty zasad grupy → Przenieś łącze na górę (above Default Domain Policy)
    const id = gpoOf(s.server).gpos.find((g) => g.name === name)!.id
    s.server = withSrv(s.server, (x) => ({ ...x, gpo: { ...gpoOf(s.server!), links: moveLinkIn(gpoOf(s.server!).links, 'domain', id, 'top') } }))
    // the station: secpol.msc
    s.pc = setLocalPolicy(s.pc!, { 'opt.nocad': boolVal(false), 'opt.msgtext': textVal(String(p.msg)), 'opt.msgtitle': textVal(`Egzamin ${p.X}`), 'audit.logon': auditVal(true, true) })
    const b = { s, lab: h.lab }
    clientRun(b, 'pc', 'gpupdate /force')
    clientRun(b, 'pc', 'net accounts')
    // the lock screen: wrong password N times
    const [[l1]] = p.users as [string, string, string][]
    for (let i = 0; i < Number(p.thr); i++) signInClient(b, 'pc', `${NB(p)}\\${l1}`, 'zle-haslo')
    const last = signInClient(b, 'pc', `${NB(p)}\\${l1}`, String(p.pw))
    if (!last || !/zablokowane/.test(last)) throw new Error(`ws-secpol: the account did not lock (${last})`)
  },

  'ws-roaming'(p, h) {
    const { s } = h
    const folder = `C:\\${p.dir}`
    const share = String(p.share)
    const users = p.users as [string, string, string][]
    s.server = mkdirs(s.server!, folder)
    s.server = shareFolder(s.server, { name: share, path: folder, perms: [{ who: EVERYONE, type: 'allow', level: 'full' }] })
    s.server = grantNtfs(s.server, folder, EVERYONE, FULL)
    for (const [login] of users) s.server = setUserProfile(s.server!, login, { profilePath: `\\\\${SRV_HOST}\\${share}\\%username%` })
    const b = { s, lab: h.lab }
    for (const [login] of users) {
      const e = signInClient(b, 'pc', `${NB(p)}\\${login}`, String(p.pw))
      if (e) throw new Error(`ws-roaming: ${e}`)
      signOutClient(b, 'pc')
    }
  },
}
