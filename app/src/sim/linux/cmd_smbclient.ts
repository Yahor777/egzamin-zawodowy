// smbclient (samba 4.19 on Ubuntu 24.04): `-L host` share list and an interactive `smb: \>` session
// against the local smbd (shares from /etc/samba/smb.conf, accounts from smbpasswd).
import { register, fmtDate } from './shell.ts'
import { canAccess, normPath, tryLookup, children, joinPath } from './vfs.ts'
import { userByName, checkPassword, credFor } from './users.ts'
import { parseSmbConf, passdb } from './cmd_samba.ts'
import type { FsNode } from './model.ts'

const HELP = [
  '?', 'allinfo', 'altname', 'archive', 'backup', 'blocksize', 'cancel', 'case_sensitive', 'cd', 'chmod', 'chown', 'close', 'del', 'deltree', 'dir', 'du', 'echo', 'exit', 'get',
  'getfacl', 'geteas', 'hardlink', 'help', 'history', 'iosize', 'lcd', 'link', 'lock', 'lowercase', 'ls', 'l', 'mask', 'md', 'mget', 'mkdir', 'mkfifo', 'more', 'mput', 'newer',
  'notify', 'open', 'posix', 'posix_encrypt', 'posix_open', 'posix_mkdir', 'posix_rmdir', 'posix_unlink', 'posix_whoami', 'print', 'prompt', 'put', 'pwd', 'q', 'queue', 'quit',
  'readdir', 'rd', 'recurse', 'reget', 'rename', 'reput', 'rm', 'rmdir', 'showacls', 'setea', 'setmode', 'scopy', 'stat', 'symlink', 'tar', 'tarmode', 'timeout', 'translate',
  'unlock', 'volume', 'vuid', 'wdel', 'logon', 'listconnect', 'showconnect', 'tcon', 'tdis', 'tid', 'utimes', 'logoff', '..', '!',
]

register(
  'smbclient',
  async (c) => {
    const args = [...c.args]
    let list = ''
    let user = c.p.user
    let anon = false
    const rest: string[] = []
    for (let i = 0; i < args.length; i++) {
      const a = args[i]
      if (a === '-L' || a === '--list') list = args[++i] ?? ''
      else if (a.startsWith('-L')) list = a.slice(2)
      else if (a === '-U' || a === '--user') user = args[++i] ?? user
      else if (a.startsWith('-U')) user = a.slice(2)
      else if (a.startsWith('--user=')) user = a.slice(7)
      else if (a === '-N' || a === '--no-pass') anon = true
      else rest.push(a)
    }
    let password: string | undefined
    if (user.includes('%')) {
      const i = user.indexOf('%')
      password = user.slice(i + 1)
      user = user.slice(0, i)
    }
    user = user.replace(/^.*[\\/]/, '')
    const target = list || rest[0]
    if (!target) {
      c.err('Usage: smbclient [-?EgqBNPkV] [-?|--help] [--usage] [-M|--message=HOST] [-I|--ip-address=IP] [-E|--stderr] [-L|--list=HOST] [-T|--tar=<c|x>IXFvgbNan] [-D|--directory=DIR] [-c|--command=STRING] [-U|--user=[DOMAIN/]USERNAME[%PASSWORD]] [-N|--no-pass] [OPTIONS] service <password>\n')
      return 1
    }
    const m = /^(?:\/\/|\\\\)?([^/\\]+)(?:[/\\]([^/\\]+))?/.exec(target)
    const host = m?.[1] ?? target
    const share = list ? '' : (m?.[2] ?? '')
    if (!list && !share) {
      c.err(`\n${target}: Not enough '\\' characters in service\n`)
      return 1
    }
    const local = ['localhost', '127.0.0.1', c.st.hostname, ...c.st.ifaces.flatMap((i) => i.addrs.map((a) => a.cidr.split('/')[0]))].includes(host)
    if (!local || c.st.services.smbd?.active !== 'active') {
      c.err(`do_connect: Connection to ${host} failed (Error NT_STATUS_${local ? 'CONNECTION_REFUSED' : 'HOST_UNREACHABLE'})\n`)
      return 1
    }
    const conf = parseSmbConf(tryLookup(c.st, '/etc/samba/smb.conf')?.c ?? '').shares
    const wg = (conf.global?.workgroup || 'WORKGROUP').toUpperCase()
    if (!anon && password === undefined) {
      const pw = await c.ask(`Password for [${wg}\\${user}]:`, true)
      if (pw === null) return 1
      c.outln('')
      password = pw
    }
    const db = passdb(c)
    let guest = anon || password === ''
    if (!guest) {
      if (!db[user]) {
        // "map to guest = bad user": an unknown account becomes the guest
        if ((conf.global?.['map to guest'] || '').toLowerCase() === 'bad user') guest = true
        else {
          c.err('session setup failed: NT_STATUS_LOGON_FAILURE\n')
          return 1
        }
      } else if (!checkPassword(password ?? '', db[user])) {
        c.err('session setup failed: NT_STATUS_LOGON_FAILURE\n')
        return 1
      }
    }
    const yes = (v?: string) => /^(yes|true|1)$/i.test(v ?? '')
    const no = (v?: string) => /^(no|false|0)$/i.test(v ?? '')
    if (list) {
      if (guest) c.outln('Anonymous login successful')
      c.outln('\n\tSharename       Type      Comment\n\t---------       ----      -------')
      for (const [name, kv] of Object.entries(conf)) {
        if (name === 'global' || name === 'homes' || name === 'printers' || no(kv.browseable) || no(kv.browsable)) continue
        c.outln(`\t${name.padEnd(15)} Disk      ${kv.comment ?? ''}`)
      }
      c.outln(`\tIPC$            IPC       IPC Service (${(conf.global?.['server string'] || 'Samba').replace('%h', c.st.hostname)})`)
      if (conf.homes && !guest) c.outln(`\t${user.padEnd(15)} Disk      ${conf.homes.comment ?? 'Home Directories'}`)
      c.outln('SMB1 disabled -- no workgroup available')
      return 0
    }
    const key = Object.keys(conf).find((k) => k.toLowerCase() === share.toLowerCase() && k !== 'global')
    let def = key ? conf[key] : undefined
    let path = def?.path
    if (!def && conf.homes && share === user && !guest) {
      def = conf.homes
      path = userByName(c.st, user)?.home
    }
    if (!def || !path) {
      c.err('tree connect failed: NT_STATUS_BAD_NETWORK_NAME\n')
      return 1
    }
    const cred = credFor(c.st, guest ? 'nobody' : user)
    const groupNames = (c.st.fs['/etc/group']?.c ?? '')
      .split('\n')
      .filter((l) => l && cred.groups.includes(+l.split(':')[2]))
      .map((l) => l.split(':')[0])
    const valid = (def['valid users'] || '').split(/[\s,]+/).filter(Boolean)
    const allowed = valid.length ? !guest && valid.some((v) => v === user || (v.startsWith('@') && groupNames.includes(v.slice(1)))) : !guest || yes(def['guest ok']) || yes(def.public)
    if (!allowed) {
      c.err('tree connect failed: NT_STATUS_ACCESS_DENIED\n')
      return 1
    }
    c.outln('Try "help" to get a list of possible commands.')
    let cwd = ''
    const bs = (p: string) => (p ? p.replace(/\//g, '\\') + '\\' : '')
    const asc = (t: number) => fmtDate(new Date(t)).replace(' UTC', '')
    const row = (name: string, n: FsNode) => `  ${name.padEnd(30)}${(n.t === 'd' ? 'D' : 'N').padStart(7)} ${String(n.t === 'd' ? 0 : (n.c?.length ?? 0)).padStart(8)}  ${asc(n.mtime)}`
    for (;;) {
      const line = await c.ask(`smb: \\${bs(cwd)}> `)
      if (line === null) {
        c.outln('')
        return 0
      }
      const [cmd, ...a] = line.trim().split(/\s+/)
      if (!cmd) continue
      if (cmd === 'exit' || cmd === 'quit' || cmd === 'q' || cmd === 'bye') return 0
      if (cmd === 'help' || cmd === '?') {
        for (let i = 0; i < HELP.length; i += 5) c.outln(HELP.slice(i, i + 5).map((h) => h.padEnd(15)).join(''))
        continue
      }
      if (cmd === 'pwd') {
        c.outln(`Current directory is \\\\${host}\\${share}\\${bs(cwd)}`)
        continue
      }
      const dirAbs = normPath(cwd || '.', path)
      if (cmd === 'cd') {
        const t = (a[0] ?? '').replace(/\\/g, '/')
        if (!t) {
          c.outln(`Current directory is \\${bs(cwd)}`)
          continue
        }
        const next = normPath(t, '/' + cwd).replace(/^\//, '')
        const n = tryLookup(c.st, normPath(next || '.', path))
        if (!n || n.t !== 'd') c.outln(`cd \\${bs(cwd)}${t}\\: NT_STATUS_OBJECT_NAME_NOT_FOUND`)
        else cwd = next
        continue
      }
      if (cmd === 'ls' || cmd === 'dir' || cmd === 'l') {
        const d = tryLookup(c.st, dirAbs)
        if (!d || !canAccess(d, cred, 4) || !canAccess(d, cred, 1)) {
          c.outln(`NT_STATUS_ACCESS_DENIED listing \\${bs(cwd)}*`)
          continue
        }
        c.outln(row('.', d))
        c.outln(row('..', tryLookup(c.st, normPath('..', dirAbs)) ?? d))
        for (const ch of children(c.st, dirAbs).sort()) {
          const n = c.st.fs[joinPath(dirAbs, ch)]
          if (n && !ch.startsWith('.')) c.outln(row(ch, n))
        }
        c.outln('\n\t\t11758760 blocks of size 1024. 6558510 blocks available')
        continue
      }
      c.outln(`${cmd}: command not found`)
    }
  },
  '/usr/bin',
  'smbclient',
)
