// Services from the command line: sc query/qc/start/stop/config, net start/stop, and the PowerShell cmdlets
// Get-Service, Start-Service, Stop-Service, Restart-Service, Set-Service. Pure (state in, state out).
import type { PcState } from '../net'
import { ERR, allSvcStates, dependents, findSvc, findSvcAny, setStartType, startSvc, stopSvc, svcState, LOGON_ACCOUNT, type SvcDef, type SvcStart, type SvcState } from './services'
import { psParams, table, type ExecResult, type Line, type ShellCtx } from './shell'

const L = (...t: string[]): Line[] => t.map((x) => ({ t: x }))
const E = (...t: string[]): Line[] => t.map((x) => ({ t: x, k: 'err' as const }))
const unq = (s: string) => s.replace(/^["'„]|["'”]$/g, '')

// ---------------- sc ----------------
const SC_START: Record<SvcStart, string> = { auto: '2   AUTO_START', delayed: '2   AUTO_START  (DELAYED)', demand: '3   DEMAND_START', disabled: '4   DISABLED' }
const SC_STATE = (s: SvcState) => (s.paused ? '7  PAUSED' : s.run ? '4  RUNNING' : '1  STOPPED')

function scQueryBlock(s: SvcState): string[] {
  const d = s.def
  const flags = s.run ? `(${d.fixed ? 'NOT_STOPPABLE' : 'STOPPABLE'}, ${d.pause ? 'PAUSABLE' : 'NOT_PAUSABLE'}, ACCEPTS_SHUTDOWN)` : '(NOT_STOPPABLE, NOT_PAUSABLE, IGNORES_SHUTDOWN)'
  return [
    `NAZWA_USŁUGI: ${d.name}`,
    `        TYP                : ${d.exe.includes('svchost') ? '30  WIN32' : '10  WIN32_OWN_PROCESS'}`,
    `        STAN               : ${SC_STATE(s)}`,
    `                                ${flags}`,
    `        KOD_WYJŚCIA_WIN32  : ${s.run ? '0  (0x0)' : '1077  (0x435)'}`,
    '        KOD_WYJŚCIA_USŁUGI : 0  (0x0)',
    '        PUNKT_KONTROLNY    : 0x0',
    '        OCZEKIWANIE        : 0x0',
  ]
}

function scErr(op: string, code: number, msg: string): Line[] {
  return E(`[SC] ${op} NIEPOWODZENIE ${code}:`, '', msg, '')
}

function sc(ctx: ShellCtx, args: string[]): ExecResult {
  const st = ctx.state
  const ok = (out: Line[], state: PcState = st): ExecResult => ({ out, state })
  const sub = (args[0] ?? '').toLowerCase()
  const name = args[1] ? unq(args[1]) : ''
  if (!sub || sub === '/?' || sub === '-?')
    return ok(L('', 'OPIS:', '        SC to program wiersza polecenia używany do komunikacji z', '        Menedżerem sterowania usługami i usługami.', 'UŻYCIE:', '        sc <serwer> [polecenie] [nazwa usługi] <opcja1> <opcja2>...', '', '        query    — Wyświetla stan usługi.', '        qc       — Wyświetla konfigurację usługi.', '        start    — Uruchamia usługę.', '        stop     — Wysyła żądanie STOP do usługi.', '        pause    — Wysyła żądanie PAUSE do usługi.', '        continue — Wysyła żądanie CONTINUE do usługi.', '        config   — Zmienia konfigurację usługi (trwale).', '', 'Przykład: sc config Spooler start= disabled', ''))
  if (sub === 'query' || sub === 'queryex') {
    if (!name) {
      const list = allSvcStates(st).filter((s) => s.run)
      return ok(L('', ...list.flatMap((s) => [...scQueryBlock(s), ''])))
    }
    const d = findSvc(st, name)
    if (!d) return ok(scErr('EnumQueryServicesStatus:OpenService', 1060, ERR[1060]))
    return ok(L('', ...scQueryBlock(svcState(st, d)), ''))
  }
  if (sub === 'qc') {
    const d = findSvc(st, name)
    if (!d) return ok(scErr('OpenService', 1060, ERR[1060]))
    const s = svcState(st, d)
    return ok(
      L(
        '[SC] QueryServiceConfig POWODZENIE',
        '',
        `NAZWA_USŁUGI: ${d.name}`,
        `        TYP                : ${d.exe.includes('svchost') ? '20  WIN32_SHARE_PROCESS' : '10  WIN32_OWN_PROCESS'}`,
        `        TYP_STARTU         : ${SC_START[s.start]}`,
        '        KONTROLA_BŁĘDÓW    : 1   NORMAL',
        `        NAZWA_ŚCIEŻKI_BINARNEJ : ${d.exe}`,
        '        GRUPA_KOLEJNOŚCI_ŁADOWANIA :',
        '        TAG                : 0',
        `        NAZWA_WYŚWIETLANA  : ${d.display}`,
        `        ZALEŻNOŚCI         : ${(d.deps ?? []).join('\n                           : ')}`,
        `        NAZWA_STARTU_USŁUGI : ${LOGON_ACCOUNT[d.logon]}`,
        '',
      ),
    )
  }
  if (sub === 'start' || sub === 'stop' || sub === 'pause' || sub === 'continue') {
    const d = findSvc(st, name)
    const op = { start: 'StartService', stop: 'ControlService', pause: 'ControlService', continue: 'ControlService' }[sub]
    if (!d) return ok(scErr('OpenService', 1060, ERR[1060]))
    if (sub === 'start') {
      const r = startSvc(st, d.name)
      if (!r.ok) return ok(scErr(op, r.code, r.err))
      return ok(L('', ...scQueryBlock(svcState(r.st, d)).map((x) => x.replace('4  RUNNING', '2  START_PENDING')), `        PID                : ${1000 + d.name.length * 37}`, '        FLAGI              :', ''), r.st)
    }
    if (sub === 'stop') {
      const r = stopSvc(st, d.name)
      if (!r.ok) return ok(scErr(op, r.code, r.err))
      return ok(L('', ...scQueryBlock(svcState(r.st, d)).map((x) => x.replace('1  STOPPED', '3  STOP_PENDING')), ''), r.st)
    }
    const cur = svcState(st, d)
    if (!cur.run) return ok(scErr(op, 1062, ERR[1062]))
    if (!d.pause) return ok(scErr(op, 1052, ERR[1052]))
    const next = { ...st, services: { ...(st.services ?? {}), [d.name.toLowerCase()]: { ...(st.services?.[d.name.toLowerCase()] ?? {}), paused: sub === 'pause' } } }
    return ok(L('', ...scQueryBlock(svcState(next, d)), ''), next)
  }
  if (sub === 'config') {
    const d = findSvc(st, name)
    if (!d) return ok(scErr('OpenService', 1060, ERR[1060]))
    // "start= disabled": like the real sc, the space after "=" is required ("start=disabled" only prints the help)
    const rest = args.slice(2)
    let val = ''
    for (let i = 0; i < rest.length; i++) {
      const m = /^start=(.*)$/i.exec(rest[i])
      if (m && m[1]) return ok(L('OPIS:', '        Modyfikuje wartość wpisu usługi w rejestrze i w bazie danych Menedżera sterowania usługami.', 'UŻYCIE:', '        sc <serwer> config [nazwa usługi] <opcja1> <opcja2>...', '', 'OPCJE:', 'UWAGA: Nazwa opcji zawiera znak równości.', '      Między znakiem równości a wartością jest wymagana spacja.', ' start= <boot|system|auto|demand|disabled|delayed-auto>', ''))
      if (m) val = rest[i + 1] || ''
    }
    if (!val) return ok(L('[SC] ChangeServiceConfig: brak zmian. Użycie: sc config <usługa> start= <auto|demand|disabled|delayed-auto>', ''))
    const map: Record<string, SvcStart> = { auto: 'auto', 'delayed-auto': 'delayed', demand: 'demand', disabled: 'disabled' }
    const v = map[val.toLowerCase()]
    if (!v) return ok(E('[SC] ChangeServiceConfig NIEPOWODZENIE 87:', '', 'Parametr jest niepoprawny.', ''))
    const r = setStartType(st, d.name, v)
    if (!r.ok) return ok(scErr('ChangeServiceConfig', r.code, r.err))
    return ok(L('[SC] ChangeServiceConfig POWODZENIE', ''), r.st)
  }
  return ok(E(`[SC] Nieznane polecenie „${args[0]}”. Wpisz sc /? aby wyświetlić pomoc.`, ''))
}

// ---------------- net start / net stop ----------------
function netSvc(ctx: ShellCtx, sub: 'start' | 'stop' | 'pause' | 'continue', raw: string[]): ExecResult {
  const st = ctx.state
  const ok = (out: Line[], state: PcState = st): ExecResult => ({ out, state })
  const name = raw.map(unq).join(' ').trim()
  const HELP = (n: number) => `Aby uzyskać dodatkową pomoc, wpisz NET HELPMSG ${n}.`
  if (!name) {
    if (sub !== 'start') return ok(L('Składnia tego polecenia jest następująca:', '', `NET ${sub.toUpperCase()}`, 'usługa', ''))
    const list = allSvcStates(st).filter((s) => s.run).map((s) => `   ${s.def.display}`).sort((a, b) => a.localeCompare(b, 'pl'))
    return ok(L('Uruchomiono następujące usługi systemu Windows:', '', ...list, '', 'Polecenie zostało wykonane pomyślnie.', ''))
  }
  const d = findSvcAny(st, name)
  if (!d) return ok(L('Nazwa usługi jest nieprawidłowa.', '', HELP(2185), ''))
  const cur = svcState(st, d)
  if (sub === 'start') {
    if (cur.run) return ok(L('Żądana usługa została już uruchomiona.', '', HELP(2182), ''))
    const r = startSvc(st, d.name)
    if (!r.ok) return ok(r.code === 1058 ? L('Błąd systemu 1058.', '', ERR[1058], '') : L(`Usługa ${d.display} nie mogła zostać uruchomiona.`, '', r.err, '', HELP(3534), ''))
    return ok(L(...(r.started ?? [d]).flatMap((x) => [`Usługa ${x.display} jest uruchamiana.`, `Usługa ${x.display} została pomyślnie uruchomiona.`, '']), ''), r.st)
  }
  if (sub === 'stop') {
    if (!cur.run) return ok(L(`Usługa ${d.display} nie została uruchomiona.`, '', HELP(3521), ''))
    if (d.fixed) return ok(L('Nie można zatrzymać żądanej usługi.', '', HELP(2191), ''))
    const deps = dependents(st, d.name).filter((x) => svcState(st, x).run)
    const r = stopSvc(st, d.name, true)
    if (!r.ok) return ok(L(r.err, ''))
    const head = deps.length ? ['Następujące usługi są zależne od usługi ' + d.display + '.', 'Zatrzymanie usługi ' + d.display + ' spowoduje także zatrzymanie tych usług.', '', ...deps.map((x) => `   ${x.display}`), '', 'Czy chcesz kontynuować tę operację? (T/N) [N]: T', ''] : []
    return ok(L(...head, ...(r.stopped ?? [d]).flatMap((x) => [`Usługa ${x.display} jest zatrzymywana.`, `Usługa ${x.display} została pomyślnie zatrzymana.`, '']), ''), r.st)
  }
  if (!cur.run) return ok(L(`Usługa ${d.display} nie została uruchomiona.`, '', HELP(3521), ''))
  if (!d.pause) return ok(L('Nie można wstrzymać ani wznowić żądanej usługi.', '', HELP(2191), ''))
  const next = { ...st, services: { ...(st.services ?? {}), [d.name.toLowerCase()]: { ...(st.services?.[d.name.toLowerCase()] ?? {}), paused: sub === 'pause' } } }
  return ok(L(sub === 'pause' ? `Usługa ${d.display} została pomyślnie wstrzymana.` : `Usługa ${d.display} została pomyślnie wznowiona.`, ''), next)
}

// ---------------- PowerShell ----------------
const PS_STATUS = (s: SvcState) => (s.paused ? 'Paused' : s.run ? 'Running' : 'Stopped')
const PS_START: Record<SvcStart, string> = { auto: 'Automatic', delayed: 'Automatic', demand: 'Manual', disabled: 'Disabled' }

function psErr(cmd: string, msg: string, id: string): Line[] {
  return E(`${cmd} : ${msg}`, `    + CategoryInfo          : ObjectNotFound: (:) [${cmd}], ServiceCommandException`, `    + FullyQualifiedErrorId : ${id}`, '')
}

/** service objects named by -Name / positional (wildcards) or -DisplayName */
function pick(st: PcState, t: string[]): { defs: SvcDef[]; miss?: string; display?: boolean } {
  const { pos, p } = psParams(t)
  const dn = p.displayname
  const raw = dn ?? p.name ?? pos[0]
  if (!raw) return { defs: allSvcStates(st).map((s) => s.def) }
  const names = unq(raw).split(',').map((x) => unq(x.trim())).filter(Boolean)
  const out: SvcDef[] = []
  for (const n of names) {
    const re = new RegExp('^' + n.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$', 'i')
    const hit = allSvcStates(st).map((s) => s.def).filter((d) => (dn ? re.test(d.display) : re.test(d.name) || re.test(d.display)))
    if (!hit.length && !n.includes('*')) return { defs: [], miss: n, display: !!dn }
    out.push(...hit.filter((h) => !out.includes(h)))
  }
  return { defs: out }
}

function listTable(rows: SvcState[]): Line[] {
  return L(...table([['Status', 8], ['Name', 18], ['DisplayName', 40]], rows.map((s) => [PS_STATUS(s), s.def.name, s.def.display])))
}
function listFormat(rows: SvcState[]): Line[] {
  return L('', ...rows.flatMap((s) => [`Name                : ${s.def.name}`, `DisplayName         : ${s.def.display}`, `Status              : ${PS_STATUS(s)}`, `DependentServices   : {}`, `ServicesDependedOn  : {${(s.def.deps ?? []).join(', ')}}`, `CanPauseAndContinue : ${s.def.pause ? 'True' : 'False'}`, `CanStop             : ${s.run && !s.def.fixed ? 'True' : 'False'}`, `ServiceType         : Win32OwnProcess`, `StartType           : ${PS_START[s.start]}`, '']))
}

function psSvc(ctx: ShellCtx, t: string[], raw: string): ExecResult | null {
  const st = ctx.state
  const ok = (out: Line[], state: PcState = st): ExecResult => ({ out, state })
  // a pipeline: Get-Service X | Stop-Service / Start-Service / Set-Service … / Select-Object / Format-List
  const bar = raw.indexOf('|')
  if (bar > 0) {
    const left = raw.slice(0, bar).trim()
    const right = raw.slice(bar + 1).trim()
    const lt = left.split(/\s+/)
    if (!/^(get-service|gsv)$/i.test(lt[0])) return null
    const sel = pick(st, tokenizeSimple(left))
    if (sel.miss) return ok(psErr('Get-Service', `Nie można odnaleźć usługi o nazwie usługi „${sel.miss}”.`, 'NoServiceFoundForGivenName,Microsoft.PowerShell.Commands.GetServiceCommand'))
    const rc = right.split(/\s+/)[0].toLowerCase()
    if (/^(select-object|select|format-list|fl)$/.test(rc)) return ok(listFormat(sel.defs.map((d) => svcState(st, d))))
    if (/^(format-table|ft)$/.test(rc)) return ok(listTable(sel.defs.map((d) => svcState(st, d))))
    let s = st
    const out: Line[] = []
    for (const d of sel.defs) {
      const r = exec1(s, [right.split(/\s+/)[0], '-Name', d.name, ...tokenizeSimple(right).slice(1)])
      if (r) {
        s = r.state
        out.push(...r.out)
      }
    }
    return ok(out, s)
  }
  return exec1(st, t)
}

const tokenizeSimple = (s: string) => s.match(/"[^"]*"|'[^']*'|\S+/g) ?? []

function exec1(st: PcState, t: string[]): ExecResult | null {
  const c = t[0].toLowerCase()
  const ok = (out: Line[], state: PcState = st): ExecResult => ({ out, state })
  const { p } = psParams(t)
  const sel = () => pick(st, t)
  const notFound = (cmd: string, n: string, display?: boolean) =>
    ok(psErr(cmd, display ? `Nie można odnaleźć usługi o nazwie wyświetlanej „${n}”.` : `Nie można odnaleźć usługi o nazwie usługi „${n}”.`, `NoServiceFoundForGivenName,Microsoft.PowerShell.Commands.${cmd.replace('-', '')}Command`))
  switch (c) {
    case 'get-service':
    case 'gsv': {
      const s = sel()
      if (s.miss) return notFound('Get-Service', s.miss, s.display)
      return ok(listTable(s.defs.map((d) => svcState(st, d))))
    }
    case 'start-service':
    case 'sasv': {
      const s = sel()
      if (s.miss) return notFound('Start-Service', s.miss, s.display)
      let cur = st
      for (const d of s.defs) {
        if (svcState(cur, d).run) continue
        const r = startSvc(cur, d.name)
        if (!r.ok)
          return ok(E(`Start-Service : Usługa „${d.display} (${d.name})” nie może zostać uruchomiona z powodu następującego błędu: Nie można otworzyć usługi ${d.name} na komputerze „.”.`, `    + CategoryInfo          : OpenError: (System.ServiceProcess.ServiceController:ServiceController) [Start-Service], ServiceCommandException`, `    + FullyQualifiedErrorId : CouldNotStartService,Microsoft.PowerShell.Commands.StartServiceCommand`, `    (${r.err})`, ''), cur)
        cur = r.st
      }
      return ok([], cur)
    }
    case 'stop-service':
    case 'spsv': {
      const s = sel()
      if (s.miss) return notFound('Stop-Service', s.miss, s.display)
      const force = 'force' in p
      let cur = st
      for (const d of s.defs) {
        if (!svcState(cur, d).run) continue
        const r = stopSvc(cur, d.name, force)
        if (!r.ok) {
          if (r.code === 1051) return ok(E(`Stop-Service : Nie można zatrzymać usługi „${d.display} (${d.name})”, ponieważ ma ona usługi zależne. Można ją zatrzymać tylko wtedy, gdy jest ustawiona flaga Force.`, `    + FullyQualifiedErrorId : ServiceHasDependentServices,Microsoft.PowerShell.Commands.StopServiceCommand`, ''), cur)
          return ok(E(`Stop-Service : Usługa „${d.display} (${d.name})” nie może zostać zatrzymana z powodu następującego błędu: Nie można zatrzymać usługi ${d.name} na komputerze „.”.`, `    + FullyQualifiedErrorId : CouldNotStopService,Microsoft.PowerShell.Commands.StopServiceCommand`, ''), cur)
        }
        cur = r.st
      }
      return ok([], cur)
    }
    case 'restart-service': {
      const s = sel()
      if (s.miss) return notFound('Restart-Service', s.miss, s.display)
      let cur = st
      for (const d of s.defs) {
        if (svcState(cur, d).run) {
          const r = stopSvc(cur, d.name, 'force' in p)
          if (r.ok) cur = r.st
        }
        const r2 = startSvc(cur, d.name)
        if (!r2.ok) return ok(E(`Restart-Service : Nie można uruchomić usługi „${d.display} (${d.name})” na komputerze „.”.`, `    (${r2.err})`, ''), cur)
        cur = r2.st
      }
      return ok([], cur)
    }
    case 'set-service': {
      const s = sel()
      if (s.miss) return notFound('Set-Service', s.miss, s.display)
      let cur = st
      const stv = p.startuptype ?? p.starttype
      if (stv !== undefined) {
        const m: Record<string, SvcStart> = { automatic: 'auto', manual: 'demand', disabled: 'disabled', automaticdelayedstart: 'delayed' }
        const v = m[unq(stv).toLowerCase()]
        if (!v)
          return ok(E(`Set-Service : Nie można powiązać parametru „StartupType”. Nie można przekonwertować wartości „${unq(stv)}” na typ „System.ServiceProcess.ServiceStartMode”. Określ jedną z następujących wartości wyliczenia: Boot, System, Automatic, Manual, Disabled.`, '    + FullyQualifiedErrorId : CannotConvertArgumentNoMessage,Microsoft.PowerShell.Commands.SetServiceCommand', ''))
        for (const d of s.defs) {
          const r = setStartType(cur, d.name, v)
          if (r.ok) cur = r.st
        }
      }
      const status = p.status ? unq(p.status).toLowerCase() : ''
      for (const d of s.defs) {
        if (status === 'running' && !svcState(cur, d).run) {
          const r = startSvc(cur, d.name)
          if (!r.ok) return ok(E(`Set-Service : Nie można uruchomić usługi „${d.display} (${d.name})” na komputerze „.”.`, `    (${r.err})`, ''), cur)
          cur = r.st
        }
        if (status === 'stopped' && svcState(cur, d).run) {
          const r = stopSvc(cur, d.name, true)
          if (r.ok) cur = r.st
        }
      }
      return ok([], cur)
    }
  }
  return null
}

/** sc / net start|stop / *-Service; null = not a service command */
export function svcCmd(ctx: ShellCtx, t: string[], ps: boolean, raw: string): ExecResult | null {
  const c0 = t[0].toLowerCase()
  const c = c0.replace(/\.exe$/, '')
  // in PowerShell "sc" is the alias of Set-Content: the service tool must be called as sc.exe
  if (c0 === 'sc' && ps && t.length > 1)
    return { out: E(`Set-Content : Nie można odnaleźć parametru pozycyjnego, który akceptuje argument „${t[2] ?? t[1]}”.`, '    + CategoryInfo          : InvalidArgument: (:) [Set-Content], ParameterBindingException', '    + FullyQualifiedErrorId : PositionalParameterNotFound,Microsoft.PowerShell.Commands.SetContentCommand', '    (w PowerShell wpisz sc.exe)', ''), state: ctx.state }
  if (c === 'sc') return sc(ctx, t.slice(1))
  if (c === 'net' || c === 'net1') {
    const sub = (t[1] ?? '').toLowerCase()
    if (sub === 'start' || sub === 'stop' || sub === 'pause' || sub === 'continue') return netSvc(ctx, sub, t.slice(2))
    return null
  }
  if (ps && /^(get|start|stop|restart|set)-service$|^(gsv|sasv|spsv)$/i.test(c)) return psSvc(ctx, t, raw)
  return null
}
