// Zasady zabezpieczeń lokalnych (secpol.msc), Edytor lokalnych zasad grupy (gpedit.msc) and the security-settings
// dialog they share with the GPO editor of Windows Server (Konfiguracja komputera → … → Ustawienia zabezpieczeń).
import { useState } from 'react'
import type { GpoVal, PcState } from '../net'
import { Act, ListView, Mmc } from './apps-sys'
import { polOf, type PolDef } from './gpo'
import { IcShield } from './icons'
import { MiComputer, MiFolder, MiPolicyDoc as MiPolicyIc, MiSecPolicy, MiShieldDoc, MiUser } from './icons-mmc'
import { BUILTIN_GROUPS, groupsOf } from './model'
import { auditVal, boolVal, numVal, rightsOf, rightsVal, secValueText, textVal, unitText, unitWord } from './secdefs'
import { effSec, fromDomain, localSec, secPolicies, setLocalSec } from './secpol'
import { adOf, srv } from './server'
import { Btn, Chk, Field, OkCancel, Radio, SvModal, TabbedBody, type Node } from './sv-common'
import { useMsg, usePc, type MenuItem, type WinProps } from './ui'

/** where the values live: the local policy of this machine or a GPO of the domain */
export interface SecScope {
  mode: 'local' | 'gpo'
  get: (id: string) => GpoVal | undefined
  set: (id: string, v: GpoVal | null) => void
  /** the value comes from the domain and cannot be changed here */
  locked?: (id: string) => boolean
  /** accounts the "Dodaj użytkownika lub grupę" box accepts */
  accounts: string[]
}

export const SEC_NODES = ['c.pw', 'c.lock', 'c.audit', 'c.rights', 'c.secopt']

/** the second column of the list: "Nie dotyczy" for the lockout times while the threshold is 0 (local view) */
export function secCell(d: PolDef, scope: SecScope): string {
  if (scope.mode === 'local' && (d.id === 'lock.duration' || d.id === 'lock.reset') && Number(scope.get('lock.threshold')?.v?.n ?? 0) === 0) return 'Nie dotyczy'
  return secValueText(d, scope.get(d.id))
}

/** accounts the rights dialog can add on this machine (local users and groups, the domain's when it is a DC) */
export function accountsOf(pc: PcState): string[] {
  const out = ['Wszyscy', 'Użytkownicy uwierzytelnieni', 'LOCAL SERVICE', 'NETWORK SERVICE', 'SYSTEM', 'Gość', ...BUILTIN_GROUPS.map(([n]) => n), ...groupsOf(pc).map((g) => g.name), ...pc.users.map((u) => u.name)]
  const d = srv(pc).domain
  if (d) for (const x of [...adOf(pc).users.map((u) => u.logon), ...adOf(pc).groups.filter((g) => g.ou !== 'Builtin').map((g) => g.name)]) out.push(`${d.netbios}\\${x}`)
  return [...new Set(out)]
}

// ------------------------------------------------------------------ Właściwości: <zasada>
type Suggest = { id: string; now: string; next: GpoVal }

export function SecDialog({ def, scope, onClose }: { def: PolDef; scope: SecScope; onClose: () => void }) {
  const s = def.sec!
  const cur = scope.get(def.id)
  const gpo = scope.mode === 'gpo'
  const locked = scope.locked?.(def.id) ?? false
  const naLock = !gpo && (def.id === 'lock.duration' || def.id === 'lock.reset') && Number(scope.get('lock.threshold')?.v?.n ?? 0) === 0
  const [define, setDefine] = useState(!!cur)
  const [n, setN] = useState(cur?.v?.n ?? (def.id === 'lock.threshold' ? '0' : def.id === 'lock.duration' || def.id === 'lock.reset' ? '30' : String(s.min ?? 0)))
  const [flag, setFlag] = useState<'enabled' | 'disabled' | null>(cur ? cur.state : gpo ? 'enabled' : null)
  const [succ, setSucc] = useState(cur?.v?.s === '1')
  const [fail, setFail] = useState(cur?.v?.f === '1')
  const [list, setList] = useState<string[]>(rightsOf(cur))
  const [pick, setPick] = useState<string | null>(null)
  const [text, setText] = useState(cur?.v?.t ?? '')
  const [adding, setAdding] = useState(false)
  const [err, setErr] = useState('')
  const [suggest, setSuggest] = useState<{ head: string; rows: Suggest[]; value: GpoVal } | null>(null)
  const off = locked || naLock || (gpo && !define)

  const value = (): GpoVal | null | 'bad' => {
    if (gpo && !define) return null
    switch (s.kind) {
      case 'num': {
        const x = Number(n)
        if (!/^\d+$/.test(n.trim()) || x < (s.min ?? 0) || x > (s.max ?? 99999)) {
          setErr(`Wprowadź liczbę z zakresu od ${s.min ?? 0} do ${s.max ?? 99999}.`)
          return 'bad'
        }
        return numVal(x)
      }
      case 'bool':
        return flag ? boolVal(flag === 'enabled') : null
      case 'audit':
        return auditVal(succ, fail)
      case 'rights':
        return rightsVal(list)
      case 'text':
        return textVal(text)
    }
  }
  /** "Sugerowane zmiany wartości": the lockout settings depend on each other */
  const suggestions = (v: GpoVal): Suggest[] => {
    const x = Number(v.v?.n ?? 0)
    const num = (id: string) => (scope.get(id)?.v?.n !== undefined ? Number(scope.get(id)!.v!.n) : null)
    const thr = num('lock.threshold') ?? 0
    const out: Suggest[] = []
    const add = (id: string, next: number) => out.push({ id, now: thr === 0 && !gpo ? 'Nie dotyczy' : secValueText(polOf(id), scope.get(id)), next: numVal(next) })
    if (def.id === 'lock.threshold' && x > 0) {
      const d = num('lock.duration')
      const r = num('lock.reset')
      if (d === null || thr === 0) add('lock.duration', 30)
      if (r === null || thr === 0) add('lock.reset', 30)
    }
    if (def.id === 'lock.duration' && x > 0 && thr > 0) {
      const r = num('lock.reset')
      if (r === null || r > x) add('lock.reset', x)
    }
    if (def.id === 'lock.reset' && thr > 0) {
      const d = num('lock.duration')
      if (d === null || (d !== 0 && d < x)) add('lock.duration', x)
    }
    return out
  }
  const ok = () => {
    setErr('')
    if (locked || naLock) return onClose()
    const v = value()
    if (v === 'bad') return
    if (v && s.kind === 'num') {
      const rows = suggestions(v)
      if (rows.length) return setSuggest({ head: `Ponieważ wartość ustawienia ${def.name} wynosi teraz ${unitText(s.unit, Number(v.v!.n))}, ustawienia dla następujących elementów zostaną zmienione na wartości sugerowane.`, rows, value: v })
    }
    if (v || gpo) scope.set(def.id, v)
    onClose()
  }

  const body = () => {
    switch (s.kind) {
      case 'num':
        return (
          <Field label={s.label ?? ''}>
            <span className="sv-fillrow">
              <input id="sec-n" className="w-input" inputMode="numeric" disabled={off} value={naLock ? '' : n} onChange={(e) => setN(e.target.value.replace(/[^\d]/g, ''))} style={{ maxWidth: 110 }} />
              <span>{unitWord(s.unit)}</span>
            </span>
          </Field>
        )
      case 'bool':
        return (
          <>
            <Radio name="secb" on={flag === 'enabled'} disabled={off} onChange={() => setFlag('enabled')}>
              Włączony
            </Radio>
            <Radio name="secb" on={flag === 'disabled'} disabled={off} onChange={() => setFlag('disabled')}>
              Wyłączony
            </Radio>
          </>
        )
      case 'audit':
        return (
          <>
            <p>Przeprowadź inspekcję tych prób:</p>
            <div className="sec-audit">
              <label className={`w-check ${off ? 'dis' : ''}`}>
                <input type="checkbox" checked={succ} disabled={off} onChange={(e) => setSucc(e.target.checked)} />
                <span>Sukces</span>
              </label>
              <label className={`w-check ${off ? 'dis' : ''}`}>
                <input type="checkbox" checked={fail} disabled={off} onChange={(e) => setFail(e.target.checked)} />
                <span>Niepowodzenie</span>
              </label>
            </div>
          </>
        )
      case 'rights':
        return (
          <>
            <div className="sv-lb" style={{ height: 130 }} role="listbox" aria-label="Konta">
              {list.map((w) => (
                <div key={w} role="option" aria-selected={pick === w} className={pick === w ? 'on' : ''} onClick={() => !off && setPick(w)}>
                  {w}
                </div>
              ))}
            </div>
            <div className="sv-btnrow">
              <Btn disabled={off} onClick={() => setAdding(true)}>
                Dodaj użytkownika lub grupę...
              </Btn>
              <Btn disabled={off || !pick} onClick={() => (setList(list.filter((x) => x !== pick)), setPick(null))}>
                Usuń
              </Btn>
            </div>
          </>
        )
      case 'text':
        return s.multiline ? (
          <textarea id="sec-t" className="w-input" rows={5} style={{ width: '100%', boxSizing: 'border-box' }} disabled={off} value={text} onChange={(e) => setText(e.target.value)} />
        ) : (
          <input id="sec-t" className="w-input" style={{ width: '100%', boxSizing: 'border-box' }} disabled={off} value={text} onChange={(e) => setText(e.target.value)} />
        )
    }
  }

  return (
    <>
      <SvModal title={`Właściwości: ${def.name}`} wide buttons={<OkCancel onOk={ok} onCancel={onClose} />}>
        <TabbedBody tabs={[gpo ? 'Ustawienie zasad zabezpieczeń' : 'Ustawienie zabezpieczeń lokalnych', 'Wyjaśnienie']}>
          {(i) =>
            i === 1 ? (
              <>
                <p>
                  <b>{def.name}</b>
                </p>
                <div className="gp-help">{def.desc}</div>
              </>
            ) : (
              <>
                <p className="sec-head">
                  <IcShield size={20} />
                  <b>{def.name}</b>
                </p>
                {gpo && (
                  <Chk on={define} onChange={setDefine}>
                    {s.kind === 'audit' || s.kind === 'rights' ? 'Zdefiniuj te ustawienia zasad' : 'Zdefiniuj to ustawienie zasad'}
                  </Chk>
                )}
                {body()}
                {locked && <p className="sv-sub">To ustawienie jest zdefiniowane przez obiekt zasad grupy domeny i nie można go zmienić lokalnie.</p>}
                {naLock && <p className="sv-sub">Nie dotyczy: wartość Próg blokady konta wynosi 0 (konto nigdy nie jest blokowane).</p>}
                {err && <p className="sv-err">{err}</p>}
              </>
            )
          }
        </TabbedBody>
      </SvModal>
      {adding && (
        <AddAccount
          accounts={scope.accounts}
          onClose={() => setAdding(false)}
          onOk={(names) => {
            setList([...list, ...names.filter((x) => !list.some((y) => y.toLowerCase() === x.toLowerCase()))])
            setAdding(false)
          }}
        />
      )}
      {suggest && (
        <SvModal
          title="Sugerowane zmiany wartości"
          wide
          buttons={
            <OkCancel
              onOk={() => {
                scope.set(def.id, suggest.value)
                for (const r of suggest.rows) scope.set(r.id, r.next)
                setSuggest(null)
                onClose()
              }}
              onCancel={() => setSuggest(null)}
            />
          }
        >
          <p>{suggest.head}</p>
          <table className="fw-table">
            <thead>
              <tr>
                <th>Zasada</th>
                <th>Ustawienie zasad</th>
                <th>Sugerowane ustawienie</th>
              </tr>
            </thead>
            <tbody>
              {suggest.rows.map((r) => (
                <tr key={r.id}>
                  <td>{polOf(r.id).name}</td>
                  <td>{r.now}</td>
                  <td>{secValueText(polOf(r.id), r.next)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </SvModal>
      )}
    </>
  )
}

function AddAccount({ accounts, onClose, onOk }: { accounts: string[]; onClose: () => void; onOk: (names: string[]) => void }) {
  const [txt, setTxt] = useState('')
  const [err, setErr] = useState('')
  const resolve = (): string[] | null => {
    const out: string[] = []
    for (const raw of txt.split(';').map((x) => x.trim()).filter(Boolean)) {
      const t = raw.toLowerCase().replace(/^builtin\\/, '')
      const hit = accounts.find((a) => a.toLowerCase() === t) ?? accounts.find((a) => a.includes('\\') && a.split('\\')[1].toLowerCase() === t)
      if (!hit) {
        setErr(`Nie znaleziono obiektu (Użytkownik, Grupa lub Wbudowany podmiot zabezpieczeń) o następującej nazwie: „${raw}”.\n\nSprawdź nazwy obiektów.`)
        return null
      }
      out.push(hit)
    }
    if (!out.length) {
      setErr('Wprowadź nazwę obiektu do wybrania.')
      return null
    }
    setErr('')
    return out
  }
  return (
    <SvModal
      wide
      title="Wybieranie: Użytkownicy, Konta usług lub Grupy"
      buttons={
        <OkCancel
          onOk={() => {
            const r = resolve()
            if (r) onOk(r)
          }}
          onCancel={onClose}
        />
      }
    >
      <p>Wybierz ten typ obiektu:</p>
      <p className="sv-sub">Użytkownicy, Konta usług, Grupy lub Wbudowane podmioty zabezpieczeń</p>
      <p>Wprowadź nazwy obiektów do wybrania (przykłady):</p>
      <textarea id="sec-acct" className="w-input" rows={2} autoFocus spellCheck={false} autoCapitalize="off" autoCorrect="off" value={txt} onChange={(e) => setTxt(e.target.value)} />
      <div className="sv-btnrow">
        <Btn
          onClick={() => {
            const r = resolve()
            if (r) setTxt(r.join('; '))
          }}
        >
          Sprawdź nazwy
        </Btn>
      </div>
      {err && <p className="sv-err" style={{ whiteSpace: 'pre-line' }}>{err}</p>}
    </SvModal>
  )
}

// ------------------------------------------------------------------ the list of one node
export function SecTable({ node, scope, sel, onSel, onOpen }: { node: string; scope: SecScope; sel: string | null; onSel: (k: string) => void; onOpen: (id: string) => void }) {
  const pols = secPolicies(node)
  return (
    <ListView
      cols={[node === 'c.audit' || node === 'c.rights' || node === 'c.secopt' || node === 'c.pw' || node === 'c.lock' ? 'Zasada' : 'Nazwa', scope.mode === 'gpo' ? 'Ustawienie zasad' : 'Ustawienie zabezpieczeń']}
      widths={[360, 220]}
      rows={pols.map((p) => ({ key: p.id, icon: <MiSecPolicy />, cells: [p.name, secCell(p, scope)], menu: [{ label: 'Właściwości', bold: true, onClick: () => onOpen(p.id) }, { sep: true }, { label: 'Pomoc', onClick: () => onOpen(p.id) }] }))}
      sel={sel}
      onSel={onSel}
      onOpen={onOpen}
      onBlankMenu={[]}
    />
  )
}

// ------------------------------------------------------------------ secpol.msc / gpedit.msc
type T = { id: string; label: string; depth: number; sec?: boolean }
const SEC_TREE = (d: number): T[] => [
  { id: 'c.acct', label: 'Zasady konta', depth: d },
  { id: 'c.pw', label: 'Zasady haseł', depth: d + 1, sec: true },
  { id: 'c.lock', label: 'Zasady blokady konta', depth: d + 1, sec: true },
  { id: 'c.local', label: 'Zasady lokalne', depth: d },
  { id: 'c.audit', label: 'Zasady inspekcji', depth: d + 1, sec: true },
  { id: 'c.rights', label: 'Przypisywanie praw użytkownika', depth: d + 1, sec: true },
  { id: 'c.secopt', label: 'Opcje zabezpieczeń', depth: d + 1, sec: true },
  { id: 'c.fw', label: 'Zapora Windows Defender z zabezpieczeniami zaawansowanymi', depth: d },
  { id: 'c.nlm', label: 'Zasady menedżera listy sieci', depth: d },
  { id: 'c.pk', label: 'Zasady kluczy publicznych', depth: d },
  { id: 'c.srp', label: 'Zasady ograniczeń oprogramowania', depth: d },
  { id: 'c.applock', label: 'Zasady sterowania aplikacjami', depth: d },
  { id: 'c.ipsec', label: 'Zasady zabezpieczeń IP na Komputer lokalny', depth: d },
  { id: 'c.adv', label: 'Konfiguracja zaawansowanych zasad inspekcji', depth: d },
]
const GPEDIT_TREE: T[] = [
  { id: 'root', label: 'Zasady Komputer lokalny', depth: 0 },
  { id: 'c', label: 'Konfiguracja komputera', depth: 1 },
  { id: 'c.sw', label: 'Ustawienia oprogramowania', depth: 2 },
  { id: 'c.win', label: 'Ustawienia systemu Windows', depth: 2 },
  { id: 'c.nrpt', label: 'Zasady rozpoznawania nazw', depth: 3 },
  { id: 'c.scripts', label: 'Skrypty (uruchamianie/zamykanie)', depth: 3 },
  { id: 'c.printers', label: 'Wdrożone drukarki', depth: 3 },
  { id: 'c.sec', label: 'Ustawienia zabezpieczeń', depth: 3 },
  ...SEC_TREE(4),
  { id: 'c.qos', label: 'Zasady oparte na przydziałach QoS', depth: 3 },
  { id: 'c.adm', label: 'Szablony administracyjne', depth: 2 },
  { id: 'u', label: 'Konfiguracja użytkownika', depth: 1 },
  { id: 'u.sw', label: 'Ustawienia oprogramowania', depth: 2 },
  { id: 'u.win', label: 'Ustawienia systemu Windows', depth: 2 },
  { id: 'u.adm', label: 'Szablony administracyjne', depth: 2 },
]
const SECPOL_TREE: T[] = [{ id: 'c.sec', label: 'Ustawienia zabezpieczeń', depth: 0 }, ...SEC_TREE(1)]

/** secpol.msc (arg empty) or gpedit.msc (arg 'gpedit') */
export function SecPolApp({ arg }: WinProps) {
  const api = usePc()
  const st = api.state
  const gpedit = arg === 'gpedit'
  const tree = gpedit ? GPEDIT_TREE : SECPOL_TREE
  const [node, setNode] = useState('c.pw')
  const [sel, setSel] = useState<string | null>(null)
  const [dlg, setDlg] = useState<string | null>(null)
  const [msg] = useMsg()
  const scope: SecScope = {
    mode: 'local',
    get: (id) => (fromDomain(st, id) ? effSec(st, id) : localSec(st, id)),
    set: (id, v) => api.update((s) => setLocalSec(s, id, v)),
    locked: (id) => fromDomain(st, id),
    accounts: accountsOf(st),
  }
  const nodes: Node[] = tree.map((t) => ({ id: t.id, label: t.label, icon: t.id === 'c.sec' ? <MiShieldDoc /> : t.id === 'root' ? <MiPolicyIc /> : t.id === 'c' ? <MiComputer /> : t.id === 'u' ? <MiUser /> : <MiFolder />, depth: t.depth }))
  const cur = tree.find((t) => t.id === node)
  const kids = (() => {
    const i = tree.findIndex((t) => t.id === node)
    const out: T[] = []
    for (let j = i + 1; j < tree.length && tree[j].depth > tree[i].depth; j++) if (tree[j].depth === tree[i].depth + 1) out.push(tree[j])
    return out
  })()
  const selPol = sel ? secPolicies(node).find((p) => p.id === sel) : undefined
  const menu: MenuItem[] = []
  return (
    <Mmc
      title={gpedit ? 'Edytor lokalnych zasad grupy' : 'Zasady zabezpieczeń lokalnych'}
      actionsPane={false}
      onProps={selPol ? () => setDlg(selPol.id) : undefined}
      nodes={nodes}
      cur={node}
      onNode={(n) => {
        setNode(n)
        setSel(null)
      }}
      actions={
        <>
          <div className="mmc-act-g">{cur?.label ?? ''}</div>
          <Act onClick={() => {}}>Odśwież</Act>
          {selPol && (
            <>
              <div className="mmc-act-g sel">{selPol.name}</div>
              <Act onClick={() => setDlg(selPol.id)}>Właściwości</Act>
            </>
          )}
        </>
      }
    >
      {cur?.sec ? (
        <div className="mm-col">
          <div style={{ flex: 1, minHeight: 0 }}>
            <SecTable node={node} scope={scope} sel={sel} onSel={setSel} onOpen={setDlg} />
          </div>
        </div>
      ) : kids.length ? (
        <ListView cols={['Nazwa']} widths={[420]} rows={kids.map((k) => ({ key: k.id, icon: k.id === 'c.sec' ? <MiShieldDoc /> : <MiFolder />, cells: [k.label], menu }))} sel={sel} onSel={setSel} onOpen={(k) => (setNode(k), setSel(null))} onBlankMenu={[]} />
      ) : (
        <p className="mmc-empty">Nie ma żadnych elementów do pokazania w tym widoku.</p>
      )}
      {dlg && <SecDialog def={polOf(dlg)} scope={scope} onClose={() => setDlg(null)} />}
      {msg}
    </Mmc>
  )
}
