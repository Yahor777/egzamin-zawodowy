// Reference solutions of win-settings and win-system (winsettings.ts); merged into SOLVE.
// GUI steps change the same state the Settings pages write (prefs.ts); command steps go through the real cmd engine.
import type { H, P } from './solutions'
import { exec } from '../pc/shell'
import { applyAttrs, featureList, prefsOf, setPrefs, type PcPrefs } from '../pc/prefs'

function runPc(h: H, line: string) {
  const pc = h.s.pc!
  const r = exec({ state: pc, network: { renew: () => null, ping: () => ({ ok: false }) }, kind: 'cmd', arp: new Set(), cwd: 'C:\\Users\\Administrator' }, line)
  h.s.pc = { ...r.state, history: [...pc.history] }
  h.cmd(line)
  return r.out.map((l) => l.t).join('\n')
}
const gui = (h: H, patch: Partial<PcPrefs>) => void (h.s.pc = setPrefs(h.s.pc!, patch))

export const WINSET_SOLVE: Record<string, (p: P, h: H) => Promise<void> | void> = {
  'win-settings'(p, h) {
    if (p.v === 0) {
      gui(h, { bg: { ...prefsOf(h.s.pc!).bg, kind: 'picture', picture: `E:\\PLIKI\\${p.img}` } })
      runPc(h, `powercfg /change monitor-timeout-ac ${p.min}`)
      gui(h, { tbAutoHide: true })
    } else if (p.v === 1) {
      gui(h, { bg: { kind: 'solid', color: String(p.chex) }, mode: 'dark' })
      gui(h, { mouseSpeed: Number(p.speed), mouseTrails: true, tbAlign: 'left' })
    } else {
      gui(h, { tcIndicator: true, tcColor: p.tc === 'zielony' ? '#00FF00' : '#FFFF00', tcThickness: Number(p.thick), mousePrimary: 'right' })
      runPc(h, `powercfg /change standby-timeout-ac ${p.sleep}`)
    }
  },
  'win-system'(p, h) {
    const x = String(p.X).padStart(2, '0')
    if (p.v === 0) {
      runPc(h, `net config server /srvcomment:"stacja_${x}_robocza"`)
      h.s.pc = { ...h.s.pc!, hostname: `stacja_${x}`, workgroup: 'INF02' }
      gui(h, { driveLetters: false })
    } else if (p.v === 1) {
      h.s.pc = { ...h.s.pc!, hostname: 'SERWIS' }
      runPc(h, `mkdir C:\\${p.dir}`)
      runPc(h, `copy E:\\PLIKI\\${p.file} C:\\${p.dir}`)
      runPc(h, `cipher /e C:\\${p.dir}\\${p.file}`)
      runPc(h, `cipher C:\\${p.dir}`)
      gui(h, { hideExt: false })
    } else {
      gui(h, { features: [...featureList(h.s.pc!), 'Microsoft-Windows-Subsystem-Linux'] })
      runPc(h, `tzutil /s "${p.tz}"`)
      h.s.pc = applyAttrs(h.s.pc!, `C:\\${p.dir}`, { enc: true }, 'all')
      gui(h, { showHidden: true })
    }
  },
}
