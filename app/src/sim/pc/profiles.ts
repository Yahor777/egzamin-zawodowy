// Profil tab of a domain account (Użytkownicy i komputery usługi AD): roaming profile, logon script and home folder,
// and what a Windows 11 member does with them at sign-in / sign-out. Pure, no React.
//   - Ścieżka profilu \\SERWER\profile$\%username% → at the first sign-in Windows 10/11 creates the folder
//     <login>.V6 in the share (owner: the user; only the user and SYSTEM get access) and fills it at sign-out.
//   - Folder macierzysty "Połącz Z: z \\SERWER\home$\%username%" → ADUC creates the folder (the user gets
//     Pełna kontrola) and the client maps Z: at every sign-in.
import type { AdUser, PcState } from '../net'
import type { BenchLink } from '../domain'
import { isDir, mkdirs, writeFile } from './fs'
import { can, connectUnc, findShare, fullPath, parseUnc, FULL, SYSTEM, WR, type Unc } from './smb'
import { adOf, srv } from './server'

const low = (s: string) => s.toLowerCase()

/** %username% → the login (ADUC does it when the dialog is applied, Windows at sign-in) */
export const expandUser = (path: string, logon: string) => path.replace(/%username%/gi, logon)

/** the folder Windows 10/11 really uses for a roaming profile path: the path + ".V6" */
export const profileFolder = (path: string, logon: string) => `${expandUser(path, logon).replace(/\\+$/, '')}.V6`

/** the share of `unc` when it points at this very server (hostname, FQDN, its IP or localhost) */
export function localShareOf(server: PcState, unc: Unc): { path: string } | null {
  const h = low(unc.host)
  const d = srv(server).domain
  const ips = server.adapters.map((a) => (a.dhcp ? a.lease?.ip : a.ip)).filter(Boolean).map((x) => String(x))
  const me = h === low(server.hostname) || (d && h === low(`${server.hostname}.${d.name}`)) || h === 'localhost' || h === '127.0.0.1' || ips.includes(h)
  if (!me) return null
  const sh = findShare(server, unc.share)
  if (!sh || !sh.path) return null
  return { path: fullPath(sh, unc.rel) }
}

/** the folder of a user (profile or home folder) the way Windows creates it: the user is the owner */
function ownFolder(server: PcState, path: string, who: string, inherit: boolean): PcState {
  const next = mkdirs(server, path)
  const key = low(path)
  const acl = { ...(srv(next).acl ?? {}) }
  acl[key] = inherit ? { inherit: true, aces: [{ who, type: 'allow', bits: FULL }], owner: who } : { inherit: false, aces: [{ who, type: 'allow', bits: FULL }, { who: SYSTEM, type: 'allow', bits: FULL }], owner: who }
  return { ...next, server: { ...srv(next), acl } }
}

/** ADUC → Profil → Folder macierzysty → Połącz: create the home folder of the user (null error = done or nothing to do) */
export function createHomeFolder(server: PcState, u: AdUser): { next: PcState; err: string | null } {
  if (!u.homeDrive || !u.homeDirectory?.startsWith('\\\\')) return { next: server, err: null }
  const d = srv(server).domain
  const unc = parseUnc(u.homeDirectory)
  const target = unc?.share ? localShareOf(server, unc) : null
  if (!target) return { next: server, err: `Nie utworzono folderu macierzystego ${u.homeDirectory}, ponieważ nie można odnaleźć ścieżki sieciowej. Konto użytkownika zostało zaktualizowane, ale folder macierzysty należy utworzyć ręcznie.` }
  if (isDir(server, target.path)) return { next: server, err: null }
  if (!isDir(server, target.path.slice(0, target.path.lastIndexOf('\\')) || target.path)) return { next: server, err: `Nie utworzono folderu macierzystego ${u.homeDirectory}, ponieważ nie można odnaleźć określonej ścieżki. Konto użytkownika zostało zaktualizowane.` }
  return { next: ownFolder(server, target.path, d ? `${d.netbios}\\${u.logon}` : u.logon, true), err: null }
}

/** what the sign-in of a domain user changes: the roaming profile folder on the server, the home drive on the client */
export function profileLogon(b: BenchLink, pc: PcState): { pc: PcState; server?: (s: PcState) => PcState } {
  const dc = b.model.server
  const login = pc.signedIn?.split('\\')[1]
  if (!dc || !login || !pc.member?.active) return { pc }
  const u = adOf(dc).users.find((x) => low(x.logon) === low(login))
  if (!u) return { pc }
  let next = pc
  // home folder → drive letter
  if (u.homeDrive && u.homeDirectory?.startsWith('\\\\')) next = { ...next, mapped: { ...(next.mapped ?? {}), [u.homeDrive.replace(':', '').toUpperCase()]: { unc: expandUser(u.homeDirectory, u.logon), persistent: false, home: true } } }
  if (!u.profilePath?.startsWith('\\\\')) return { pc: next }
  const folder = parseUnc(profileFolder(u.profilePath, u.logon))
  if (!folder?.share || !folder.rel) return { pc: next }
  const c = connectUnc(b, next, `\\\\${folder.host}\\${folder.share}`)
  if (!c.ok || !c.o) return { pc: next }
  const o = c.o
  const path = fullPath(o.share, folder.rel)
  if (isDir(o.server, path)) return { pc: next }
  const parent = path.slice(0, path.lastIndexOf('\\'))
  if (!isDir(o.server, parent) || !can(o, parent, WR)) return { pc: next }
  return { pc: next, server: (s) => (isDir(s, path) ? s : ownFolder(s, path, o.token.name, false)) }
}

const PROFILE_DIRS = ['AppData\\Roaming', 'Contacts', 'Desktop', 'Documents', 'Downloads', 'Favorites', 'Links', 'Music', 'Pictures', 'Saved Games', 'Searches', 'Videos']

/** sign-out: the profile is copied to <login>.V6 on the server, the home drive goes away */
export function profileLogoff(b: BenchLink | undefined, pc: PcState): { pc: PcState; server?: (s: PcState) => PcState } {
  const mapped = Object.fromEntries(Object.entries(pc.mapped ?? {}).filter(([, v]) => !v.home))
  const next: PcState = { ...pc, signedIn: undefined, ...(pc.mapped ? { mapped } : {}) }
  const dc = b?.model.server
  const login = pc.signedIn?.split('\\')[1]
  const u = dc && login ? adOf(dc).users.find((x) => low(x.logon) === low(login)) : undefined
  if (!b || !u?.profilePath?.startsWith('\\\\')) return { pc: next }
  const folder = parseUnc(profileFolder(u.profilePath, u.logon))
  if (!folder?.share || !folder.rel) return { pc: next }
  const c = connectUnc(b, pc, `\\\\${folder.host}\\${folder.share}`)
  if (!c.ok || !c.o) return { pc: next }
  const o = c.o
  const path = fullPath(o.share, folder.rel)
  if (!isDir(o.server, path) || !can(o, path, WR)) return { pc: next }
  return {
    pc: next,
    server: (s) => {
      if (!isDir(s, path)) return s
      let x = s
      for (const d of PROFILE_DIRS) x = mkdirs(x, `${path}\\${d}`)
      x = writeFile(x, `${path}\\NTUSER.DAT`, '', false, 786432)
      return writeFile(x, `${path}\\ntuser.ini`, '\r\n')
    },
  }
}
