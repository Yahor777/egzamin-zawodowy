// Windows Server 2022 IIS Manager: dialogs and wizards (classic Win32 look, texts as in the Polish IIS 10).
import { useState, type ReactNode } from 'react'
import type { IisBinding, IisFtpRule, IisPool, IisSite, IisState } from '../net'
import { bindingConflict, bindingError, REDIRECT_CODES } from './iis'
import { allDirs } from './fs'
import { IcIisBigGlobe } from './icons-iis'
import { useMsg, usePc } from './ui'

type Msg = ReturnType<typeof useMsg>[1]

// ---------------- base dialog ----------------
export function IisDlg({ title, children, buttons, onClose, onOk, w = 460, cls = '' }: { title: string; children: ReactNode; buttons: ReactNode; onClose: () => void; onOk?: () => void; w?: number; cls?: string }) {
  return (
    <div
      className="w-modal-veil iis-veil"
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation()
          onClose()
        } else if (e.key === 'Enter' && onOk) {
          const t = e.target as HTMLElement
          if (t.tagName === 'BUTTON' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT') return
          e.preventDefault()
          onOk()
        }
      }}
    >
      <div className={`iis-dlg ${cls}`} role="dialog" aria-label={title} style={{ width: `min(${w}px, 100%)` }}>
        <div className="iis-dlg-t">
          <span>{title}</span>
          <button className="iis-dlg-cap" aria-label="Pomoc" tabIndex={-1}>
            ?
          </button>
          <button className="iis-dlg-cap" aria-label="Zamknij" onClick={onClose}>
            <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
              <path d="M.5.5l9 9M9.5.5l-9 9" stroke="currentColor" strokeWidth="1.1" />
            </svg>
          </button>
        </div>
        <div className="iis-dlg-b">{children}</div>
        <div className="iis-dlg-f">{buttons}</div>
      </div>
    </div>
  )
}

export const B = ({ children, onClick, disabled, def, id }: { children: ReactNode; onClick?: () => void; disabled?: boolean; def?: boolean; id?: string }) => (
  <button id={id} className={`iis-btn ${def ? 'def' : ''}`} onClick={onClick} disabled={disabled}>
    {children}
  </button>
)
const OkCancel = ({ onOk, onCancel, disabled }: { onOk: () => void; onCancel: () => void; disabled?: boolean }) => (
  <>
    <B def onClick={onOk} disabled={disabled}>
      OK
    </B>
    <B onClick={onCancel}>Anuluj</B>
  </>
)
export const Fs = ({ legend, children, cls = '' }: { legend: string; children: ReactNode; cls?: string }) => (
  <fieldset className={`iis-fs ${cls}`}>
    <legend>{legend}</legend>
    {children}
  </fieldset>
)
/** a label above its control (IIS dialogs put labels on top) */
export const L = ({ label, children, cls = '', dis }: { label: string; children: ReactNode; cls?: string; dis?: boolean }) => (
  <label className={`iis-l ${cls} ${dis ? 'dis' : ''}`}>
    <span>{label}</span>
    {children}
  </label>
)
export const Ck = ({ on, onChange, children, disabled, id }: { on: boolean; onChange: (v: boolean) => void; children: ReactNode; disabled?: boolean; id?: string }) => (
  <label className={`iis-ck ${disabled ? 'dis' : ''}`}>
    <input id={id} type="checkbox" checked={on} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
    <span>{children}</span>
  </label>
)
export const Rd = ({ name, on, onChange, children, disabled }: { name: string; on: boolean; onChange: () => void; children: ReactNode; disabled?: boolean }) => (
  <label className={`iis-ck ${disabled ? 'dis' : ''}`}>
    <input type="radio" name={name} checked={on} disabled={disabled} onChange={onChange} />
    <span>{children}</span>
  </label>
)

const expand = (p: string) => p.replace(/%SystemDrive%/gi, 'C:')

// ---------------- folder picker ("...") ----------------
function FolderPicker({ start, onClose, onOk }: { start: string; onClose: () => void; onOk: (p: string) => void }) {
  const st = usePc().state
  const dirs = [...new Set(['C:\\', ...allDirs(st).map((d) => d.replace(/\\$/, ''))])].filter((d) => /^[a-z]:/i.test(d)).sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()))
  const [sel, setSel] = useState<string>(dirs.find((d) => d.toLowerCase() === expand(start).toLowerCase()) ?? 'C:\\')
  const ok = () => (onOk(sel), onClose())
  return (
    <IisDlg title="Przeglądanie w poszukiwaniu folderu" w={360} onClose={onClose} onOk={ok} buttons={<OkCancel onOk={ok} onCancel={onClose} />}>
      <p className="iis-p">Wybierz folder fizyczny dla tej witryny:</p>
      <div className="iis-lbox iis-ftree" role="tree">
        {dirs.map((d) => {
          const depth = d === 'C:\\' ? 0 : d.split('\\').length - 1
          const name = d === 'C:\\' ? 'Dysk lokalny (C:)' : d.slice(d.lastIndexOf('\\') + 1)
          return (
            <div key={d} role="treeitem" aria-selected={sel === d} className={sel === d ? 'on' : ''} style={{ paddingLeft: 6 + depth * 14 }} onClick={() => setSel(d)} onDoubleClick={ok}>
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="iis-svg">
                <path d="M1 3.5h5l1.5 1.5H15v9H1z" fill="#dcae3c" stroke="#9a7420" strokeWidth=".8" />
                <path d="M1 6.5h14v7.5H1z" fill="#f4cf62" stroke="#9a7420" strokeWidth=".8" />
              </svg>
              {name}
            </div>
          )
        })}
      </div>
      <p className="iis-p iis-dim">Folder: {sel}</p>
    </IisDlg>
  )
}

// ---------------- pool picker ("Wybierz...") ----------------
const clrText = (p: IisPool) => (p.clr ? `.NET CLR w wersji: ${p.clr === 'v2.0' ? '2.0.50727' : '4.0.30319'}` : 'Brak kodu zarządzanego')
function PoolPicker({ pools, cur, onClose, onOk }: { pools: IisPool[]; cur: string; onClose: () => void; onOk: (p: string) => void }) {
  const [sel, setSel] = useState(pools.some((p) => p.name === cur) ? cur : (pools.find((p) => p.name === 'DefaultAppPool')?.name ?? pools[0]?.name ?? ''))
  const p = pools.find((x) => x.name === sel)
  const ok = () => (onOk(sel), onClose())
  return (
    <IisDlg title="Wybieranie puli aplikacji" w={380} onClose={onClose} onOk={ok} buttons={<OkCancel onOk={ok} onCancel={onClose} />}>
      <L label="Pula aplikacji:">
        <select id="pool-pick" className="w-input" value={sel} onChange={(e) => setSel(e.target.value)}>
          {pools.map((x) => (
            <option key={x.name}>{x.name}</option>
          ))}
        </select>
      </L>
      <p className="iis-p">Właściwości:</p>
      <div className="iis-lbox" style={{ height: 52 }}>
        <div>{p ? clrText(p) : ''}</div>
        <div>{p ? `Tryb potoku: ${p.pipeline}` : ''}</div>
      </div>
    </IisDlg>
  )
}

// ---------------- binding row (Typ / Adres IP / Port) ----------------
function BindingRow({ b, set, ips, types, noType }: { b: IisBinding; set: (b: IisBinding) => void; ips: string[]; types: IisBinding['type'][]; noType?: boolean }) {
  return (
    <div className="iis-row iis-bind">
      {!noType && (
        <L label="Typ:" cls="iis-bt">
          <select id="b-type" className="w-input" value={b.type} onChange={(e) => {
            const t = e.target.value as IisBinding['type']
            set({ ...b, type: t, port: t === 'https' ? 443 : t === 'ftp' ? 21 : 80 })
          }}>
            {types.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </L>
      )}
      <L label="Adres IP:" cls="iis-bip">
        <select id="b-ip" className="w-input" value={b.ip} onChange={(e) => set({ ...b, ip: e.target.value })}>
          <option value="*">Wszystkie nieprzypisane</option>
          {ips.map((i) => (
            <option key={i}>{i}</option>
          ))}
        </select>
      </L>
      <L label="Port:" cls="iis-bport">
        <input id="b-port" className="w-input" inputMode="numeric" value={String(b.port || '')} onChange={(e) => set({ ...b, port: Number(e.target.value.replace(/\D/g, '').slice(0, 5)) })} />
      </L>
    </div>
  )
}
const HostField = ({ b, set }: { b: IisBinding; set: (b: IisBinding) => void }) => (
  <>
    <L label="Nazwa hosta:">
      <input id="b-host" className="w-input" value={b.host} onChange={(e) => set({ ...b, host: e.target.value.trim() })} autoCapitalize="off" spellCheck={false} />
    </L>
    <p className="iis-p iis-dim">Przykład: www.contoso.com lub marketing.contoso.com</p>
  </>
)
const dupMsg = (b: IisBinding) => `Powiązanie „${b.ip}:${b.port}:${b.host}” jest przypisane do innej witryny. W przypadku przypisania tego samego powiązania do tej witryny będzie można uruchomić tylko jedną z tych witryn. Czy na pewno chcesz dodać to zduplikowane powiązanie?`
/** the Powiązanie column of the Witryny list: *:80 (http), 192.168.1.1:21: (ftp) */
export const bindingLabel = (b: IisBinding) => `${b.ip}:${b.port}${b.type === 'ftp' || b.host ? `:${b.host}` : ''} (${b.type})`

// ---------------- Dodawanie witryny sieci Web ----------------
export function AddWebsite({ iis, serverIp, onClose, onOk, show, types }: { iis: IisState; serverIp: string; onClose: () => void; onOk: (s: IisSite, pool: string | null, failedStart: boolean) => void; show: Msg; types: IisBinding['type'][] }) {
  const [name, setName] = useState('')
  const [pool, setPool] = useState('')
  const [path, setPath] = useState('')
  const [b, setB] = useState<IisBinding>({ type: 'http', ip: '*', port: 80, host: '' })
  const [startNow, setStartNow] = useState(true)
  const [sub, setSub] = useState<'pool' | 'dir' | null>(null)
  const T = 'Dodawanie witryny sieci Web'
  const autoPool = name.trim()
  const ok = async () => {
    const n = name.trim()
    if (!n) return void show(T, 'Nazwa witryny nie może być pusta.', 'error')
    if (iis.sites.some((s) => s.name.toLowerCase() === n.toLowerCase())) return void show(T, `Witryna o nazwie „${n}” już istnieje.`, 'error')
    if (!path.trim()) return void show(T, 'Ścieżka fizyczna nie może być pusta.', 'error')
    const e = bindingError(b)
    if (e) return void show(T, e, 'error')
    const clash = bindingConflict(iis.sites, null, { ...b })
    const used = iis.sites.some((s) => s.bindings.some((o) => o.port === b.port && o.host.toLowerCase() === b.host.toLowerCase() && (o.ip === b.ip || o.ip === '*' || b.ip === '*') && o.type !== 'ftp'))
    if ((clash || used) && (await show(T, dupMsg(b), 'question', ['Tak', 'Nie'])) !== 'Tak') return
    const id = iis.next
    const usePool = pool || autoPool
    onOk({ id, name: n, kind: 'http', pool: usePool, path: path.trim(), bindings: [b], running: startNow && !clash && !used, docs: ['Default.htm', 'Default.asp', 'index.htm', 'index.html', 'iisstart.htm'], dirBrowse: false, auth: { anonymous: true, basic: false, windows: false } }, pool ? null : usePool, (clash || used) && startNow)
    onClose()
  }
  return (
    <>
      <IisDlg title={T} w={560} onClose={onClose} onOk={() => void ok()} buttons={<OkCancel onOk={() => void ok()} onCancel={onClose} />} cls="iis-addsite">
        <div className="iis-row">
          <L label="Nazwa witryny:" cls="grow">
            <input id="site-name" className="w-input" autoFocus value={name} onChange={(e) => setName(e.target.value)} />
          </L>
          <L label="Pula aplikacji:" cls="grow" dis>
            <input id="site-pool" className="w-input" readOnly disabled value={pool || autoPool} />
          </L>
          <B onClick={() => setSub('pool')}>Wybierz...</B>
        </div>
        <Fs legend="Katalog zawartości">
          <L label="Ścieżka fizyczna:">
            <span className="iis-row tight">
              <input id="site-path" className="w-input grow" value={path} onChange={(e) => setPath(e.target.value)} autoCapitalize="off" spellCheck={false} />
              <B onClick={() => setSub('dir')}>...</B>
            </span>
          </L>
          <p className="iis-p">Uwierzytelnianie przekazywane</p>
          <div className="iis-row tight">
            <B disabled={!path.trim()}>Połącz jako...</B>
            <B disabled={!path.trim()}>Testuj ustawienia...</B>
          </div>
        </Fs>
        <Fs legend="Powiązanie">
          <BindingRow b={b} set={setB} ips={serverIp ? [serverIp] : []} types={types.filter((t) => t !== 'ftp')} />
          <HostField b={b} set={setB} />
        </Fs>
        <div className="iis-spacer" />
        <Ck on={startNow} onChange={setStartNow}>
          Natychmiast uruchom witrynę sieci Web
        </Ck>
      </IisDlg>
      {sub === 'pool' && <PoolPicker pools={iis.pools} cur={pool} onClose={() => setSub(null)} onOk={setPool} />}
      {sub === 'dir' && <FolderPicker start={path} onClose={() => setSub(null)} onOk={setPath} />}
    </>
  )
}

// ---------------- Powiązania witryny ----------------
export function Bindings({ site, serverIp, types, onClose, onOk, onBrowse }: { site: IisSite; serverIp: string; types: IisBinding['type'][]; onClose: () => void; onOk: (b: IisBinding[]) => void; onBrowse: (b: IisBinding) => void }) {
  const [list, setList] = useState(site.bindings)
  const [sel, setSel] = useState<number | null>(null)
  const [edit, setEdit] = useState<{ i: number | null; b: IisBinding } | null>(null)
  const [msg, show] = useMsg()
  const ftp = site.kind === 'ftp'
  const save = (b: IisBinding) => {
    const e = bindingError(b)
    if (e) return e
    setList(edit!.i === null ? [...list, b] : list.map((x, i) => (i === edit!.i ? b : x)))
    setEdit(null)
    return null
  }
  const close = () => (onOk(list), onClose())
  const remove = async () => {
    if ((await show('Powiązania witryny', 'Czy na pewno chcesz usunąć wybrane powiązanie?', 'question', ['Tak', 'Nie'])) !== 'Tak') return
    setList(list.filter((_, i) => i !== sel))
    setSel(null)
  }
  return (
    <>
      <IisDlg title="Powiązania witryny" w={560} onClose={close} cls="iis-binds" buttons={<B onClick={close}>Zamknij</B>}>
        <div className="iis-row stretch">
          <div className="iis-lbox iis-grid grow" role="grid">
            <table>
              <thead>
                <tr>
                  <th style={{ width: 50 }}>Typ</th>
                  <th style={{ width: 110 }}>Nazwa hosta</th>
                  <th style={{ width: 50 }}>Port</th>
                  <th style={{ width: 100 }}>Adres IP</th>
                  <th style={{ width: 140 }}>Informacje o powiązaniu</th>
                </tr>
              </thead>
              <tbody>
                {list.map((b, i) => (
                  <tr key={i} className={sel === i ? 'on' : ''} onClick={() => setSel(i)} onDoubleClick={() => setEdit({ i, b })}>
                    <td>{b.type}</td>
                    <td>{b.host}</td>
                    <td>{b.port}</td>
                    <td>{b.ip}</td>
                    <td></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="iis-btncol">
            <B onClick={() => setEdit({ i: null, b: { type: ftp ? 'ftp' : 'http', ip: '*', port: ftp ? 21 : 80, host: '' } })}>Dodaj...</B>
            <B disabled={sel === null} onClick={() => setEdit({ i: sel, b: list[sel!] })}>
              Edytuj...
            </B>
            <B disabled={sel === null || list.length < 2} onClick={() => void remove()}>
              Usuń
            </B>
            <B disabled={sel === null || list[sel]?.type === 'ftp'} onClick={() => sel !== null && onBrowse(list[sel])}>
              Przeglądaj
            </B>
          </div>
        </div>
      </IisDlg>
      {edit && <BindingEdit add={edit.i === null} init={edit.b} ips={serverIp ? [serverIp] : []} types={types} onClose={() => setEdit(null)} onOk={save} />}
      {msg}
    </>
  )
}
function BindingEdit({ add, init, ips, types, onClose, onOk }: { add: boolean; init: IisBinding; ips: string[]; types: IisBinding['type'][]; onClose: () => void; onOk: (b: IisBinding) => string | null }) {
  const [b, setB] = useState(init)
  const [err, setErr] = useState('')
  const ok = () => setErr(onOk(b) ?? '')
  return (
    <IisDlg title={add ? 'Dodawanie powiązania witryny' : 'Edytowanie powiązań witryny'} w={500} onClose={onClose} onOk={ok} buttons={<OkCancel onOk={ok} onCancel={onClose} />}>
      <BindingRow b={b} set={setB} ips={ips} types={types} />
      {b.type !== 'ftp' && <HostField b={b} set={setB} />}
      {b.type === 'ftp' && (
        <L label="Nazwa hosta:">
          <input id="b-host" className="w-input" value={b.host} onChange={(e) => setB({ ...b, host: e.target.value.trim() })} />
        </L>
      )}
      {b.type === 'https' && (
        <L label="Certyfikat SSL:">
          <span className="iis-row tight">
            <select className="w-input grow" disabled>
              <option>Nie wybrano</option>
            </select>
            <B disabled>Wybierz...</B>
            <B disabled>Wyświetl...</B>
          </span>
        </L>
      )}
      {err && <p className="iis-err">{err}</p>}
    </IisDlg>
  )
}

// ---------------- Edytowanie witryny (Ustawienia podstawowe) ----------------
export function BasicSettings({ site, pools, onClose, onOk }: { site: IisSite; pools: IisPool[]; onClose: () => void; onOk: (pool: string, path: string) => void }) {
  const [pool, setPool] = useState(site.pool)
  const [path, setPath] = useState(site.path)
  const [sub, setSub] = useState<'pool' | 'dir' | null>(null)
  const ok = () => path.trim() && (onOk(pool, path.trim()), onClose())
  return (
    <>
      <IisDlg title="Edytowanie witryny" w={520} onClose={onClose} onOk={ok} buttons={<OkCancel onOk={ok} onCancel={onClose} />}>
        <div className="iis-row">
          <L label="Nazwa witryny:" cls="grow" dis>
            <input id="bs-name" className="w-input" disabled value={site.name} />
          </L>
          {site.kind === 'http' && (
            <>
              <L label="Pula aplikacji:" cls="grow" dis>
                <input className="w-input" disabled value={pool} />
              </L>
              <B onClick={() => setSub('pool')}>Wybierz...</B>
            </>
          )}
        </div>
        <L label="Ścieżka fizyczna:">
          <span className="iis-row tight">
            <input id="bs-path" className="w-input grow" value={path} onChange={(e) => setPath(e.target.value)} autoCapitalize="off" spellCheck={false} />
            <B onClick={() => setSub('dir')}>...</B>
          </span>
        </L>
        <p className="iis-p">Uwierzytelnianie przekazywane</p>
        <div className="iis-row tight">
          <B>Połącz jako...</B>
          <B>Testuj ustawienia...</B>
        </div>
      </IisDlg>
      {sub === 'pool' && <PoolPicker pools={pools} cur={pool} onClose={() => setSub(null)} onOk={setPool} />}
      {sub === 'dir' && <FolderPicker start={path} onClose={() => setSub(null)} onOk={setPath} />}
    </>
  )
}

// ---------------- Dodawanie dokumentu domyślnego ----------------
export function AddDoc({ onClose, onOk }: { onClose: () => void; onOk: (n: string) => void }) {
  const [n, setN] = useState('')
  const ok = () => n.trim() && (onOk(n.trim()), onClose())
  return (
    <IisDlg title="Dodawanie dokumentu domyślnego" w={320} onClose={onClose} onOk={ok} buttons={<OkCancel onOk={ok} onCancel={onClose} disabled={!n.trim()} />}>
      <L label="Nazwa:">
        <input id="doc-name" className="w-input" autoFocus value={n} onChange={(e) => setN(e.target.value)} autoCapitalize="off" spellCheck={false} />
      </L>
    </IisDlg>
  )
}

// ---------------- Dodawanie puli aplikacji ----------------
const CLR = ['Środowisko .NET CLR w wersji v4.0.30319', 'Środowisko .NET CLR w wersji v2.0.50727', 'Brak kodu zarządzanego']
export function AddPool({ pools, onClose, onOk, show }: { pools: IisPool[]; onClose: () => void; onOk: (p: IisPool) => void; show: Msg }) {
  const [name, setName] = useState('')
  const [clr, setClr] = useState(CLR[0])
  const [pipe, setPipe] = useState<IisPool['pipeline']>('Zintegrowany')
  const [run, setRun] = useState(true)
  const ok = () => {
    const n = name.trim()
    if (!n) return void show('Dodawanie puli aplikacji', 'Nazwa puli aplikacji nie może być pusta.', 'error')
    if (pools.some((p) => p.name.toLowerCase() === n.toLowerCase())) return void show('Dodawanie puli aplikacji', 'Pula aplikacji o tej nazwie już istnieje.', 'error')
    onOk({ name: n, clr: clr === CLR[2] ? '' : clr.includes('v2') ? 'v2.0' : 'v4.0', pipeline: pipe, running: run })
    onClose()
  }
  return (
    <IisDlg title="Dodawanie puli aplikacji" w={380} onClose={onClose} onOk={ok} buttons={<OkCancel onOk={ok} onCancel={onClose} />}>
      <L label="Nazwa:">
        <input id="pool-name" className="w-input" autoFocus value={name} onChange={(e) => setName(e.target.value)} />
      </L>
      <L label="Wersja środowiska .NET CLR:">
        <select className="w-input" value={clr} onChange={(e) => setClr(e.target.value)}>
          {CLR.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </L>
      <L label="Tryb potoku zarządzanego:">
        <select className="w-input" value={pipe} onChange={(e) => setPipe(e.target.value as IisPool['pipeline'])}>
          <option>Zintegrowany</option>
          <option>Klasyczny</option>
        </select>
      </L>
      <Ck on={run} onChange={setRun}>
        Natychmiast uruchom pulę aplikacji
      </Ck>
    </IisDlg>
  )
}

// ---------------- Ustawienia zaawansowane (property grid) ----------------
export function AdvancedSettings({ site, onClose }: { site: IisSite; onClose: () => void }) {
  const ftp = site.kind === 'ftp'
  const rows: [string, string, string, boolean?][] = [
    ['(Ogólne)', '', '', true],
    ['Identyfikator', String(site.id), '[id] Unikatowy identyfikator witryny.'],
    ['Nazwa', site.name, '[name] Unikatowa nazwa witryny.'],
    ...(ftp ? [] : ([['Pula aplikacji', site.pool, '[applicationPool] Nazwa puli aplikacji, z której korzysta aplikacja.']] as [string, string, string][])),
    ['Poświadczenia ścieżki fizycznej', '', '[userName, password] Poświadczenia używane do uzyskiwania dostępu do ścieżki fizycznej.'],
    ['Powiązania', site.bindings.map((b) => `${b.type}:${b.ip}:${b.port}:${b.host}`).join(','), '[bindings] Powiązania witryny.'],
    ['Ścieżka fizyczna', site.path, '[physicalPath] Ścieżka fizyczna do zawartości aplikacji.'],
    ['Typ logowania poświadczeń ścieżki fizycznej', 'ClearText', '[logonMethod] Typ logowania używany dla poświadczeń ścieżki fizycznej.'],
    ['Uruchom automatycznie', 'True', '[serverAutoStart] Określa, czy witryna ma być uruchamiana automatycznie.'],
    ...(ftp ? [] : ([['Włączone wstępne ładowanie', 'False', '[preloadEnabled] Określa, czy wstępne ładowanie jest włączone.']] as [string, string, string][])),
    ['Zachowanie', '', '', true],
    ...(ftp ? ([['Obsługa plików', '', ''], ['Połączenia', '', '']] as [string, string, string][]) : ([['HSTS', '', ''], ['Limity', '', ''], ['Włączone protokoły', [...new Set(site.bindings.map((b) => (b.type === 'https' ? 'http' : b.type)))].join(','), '[enabledProtocols] Protokoły włączone dla witryny.']] as [string, string, string][])),
  ]
  const [sel, setSel] = useState('Nazwa')
  const cur = rows.find((r) => r[0] === sel)
  return (
    <IisDlg title="Ustawienia zaawansowane" w={480} onClose={onClose} onOk={onClose} buttons={<OkCancel onOk={onClose} onCancel={onClose} />}>
      <div className="iis-pgrid" role="grid">
        {rows.map(([k, v, , cat]) =>
          cat ? (
            <div key={k} className="cat">
              <span>⌄</span> {k}
            </div>
          ) : (
            <div key={k} className={`row ${sel === k ? 'on' : ''}`} onClick={() => setSel(k)}>
              <span className="k">{k}</span>
              <span className="v">{v}</span>
            </div>
          ),
        )}
      </div>
      <div className="iis-pdesc">
        <b>{cur?.[0]}</b>
        <div>{cur?.[2]}</div>
      </div>
    </IisDlg>
  )
}

// ---------------- Przekierowywanie HTTP (feature page body, controlled) ----------------
export interface RedirectDraft {
  on: boolean
  url: string
  exact: boolean
  child: boolean
  code: 301 | 302 | 307
}
export const redirectDraftOf = (s: IisSite): RedirectDraft => ({ on: !!s.redirect?.url, url: s.redirect?.url ?? '', exact: s.redirect?.exact ?? false, child: s.redirect?.childOnly ?? false, code: s.redirect?.status ?? 302 })
export function RedirectBody({ d, set }: { d: RedirectDraft; set: (d: RedirectDraft) => void }) {
  return (
    <div className="iis-fpage-body">
      <Ck id="rd-on" on={d.on} onChange={(v) => set({ ...d, on: v })}>
        Przekieruj żądania do tego miejsca docelowego:
      </Ck>
      <input id="rd-url" className="w-input iis-wide" disabled={!d.on} value={d.url} onChange={(e) => set({ ...d, url: e.target.value })} autoCapitalize="off" spellCheck={false} />
      <p className="iis-p iis-dim">Przykład: http://www.contoso.com/sales</p>
      <Fs legend="Zachowanie przekierowania">
        <Ck on={d.exact} disabled={!d.on} onChange={(v) => set({ ...d, exact: v })}>
          Przekieruj wszystkie żądania do dokładnego miejsca docelowego (zamiast względnego do miejsca docelowego)
        </Ck>
        <Ck on={d.child} disabled={!d.on} onChange={(v) => set({ ...d, child: v })}>
          Przekieruj tylko żądania dotyczące zawartości w tym katalogu (nie podkatalogów)
        </Ck>
        <L label="Kod stanu:" dis={!d.on}>
          <select id="rd-code" className="w-input iis-mid" disabled={!d.on} value={d.code} onChange={(e) => set({ ...d, code: Number(e.target.value) as 301 | 302 | 307 })}>
            {REDIRECT_CODES.map(([c, t]) => (
              <option key={c} value={c}>
                {t}
              </option>
            ))}
          </select>
        </L>
      </Fs>
    </div>
  )
}

// ---------------- Dodaj regułę autoryzacji (URL and FTP) ----------------
export type UrlRule = NonNullable<IisSite['urlAuth']>[number]
export function UrlRuleDlg({ type, onClose, onOk }: { type: 'allow' | 'deny'; onClose: () => void; onOk: (r: UrlRule) => void }) {
  const [who, setWho] = useState<'all' | 'anon' | 'roles' | 'users'>('all')
  const [roles, setRoles] = useState('')
  const [users, setUsers] = useState('')
  const [verbs, setVerbs] = useState(false)
  const v = who === 'roles' ? roles : users
  const bad = (who === 'roles' || who === 'users') && !v.trim()
  const ok = () => {
    if (bad) return
    onOk({ type, who, ...(who === 'roles' || who === 'users' ? { value: v.trim() } : {}) })
    onClose()
  }
  return (
    <IisDlg title={type === 'allow' ? 'Dodaj regułę autoryzacji Zezwalaj' : 'Dodaj regułę autoryzacji Odmów'} w={420} onClose={onClose} onOk={ok} buttons={<OkCancel onOk={ok} onCancel={onClose} disabled={bad} />}>
      <p className="iis-p">{type === 'allow' ? 'Zezwalaj na dostęp do tej zawartości następującym użytkownikom:' : 'Odmów dostępu do tej zawartości następującym użytkownikom:'}</p>
      <WhoRadios who={who} setWho={setWho} roles={roles} setRoles={setRoles} users={users} setUsers={setUsers} name="ur" />
      <Ck on={verbs} onChange={setVerbs}>
        Określ tę regułę dla określonych czasowników:
      </Ck>
      <input className="w-input iis-indent" disabled={!verbs} />
      <p className="iis-p iis-dim iis-indent">Przykład: GET, POST</p>
    </IisDlg>
  )
}
function WhoRadios({ who, setWho, roles, setRoles, users, setUsers, name }: { who: string; setWho: (w: 'all' | 'anon' | 'roles' | 'users') => void; roles: string; setRoles: (v: string) => void; users: string; setUsers: (v: string) => void; name: string }) {
  return (
    <div className="iis-who">
      <Rd name={name} on={who === 'all'} onChange={() => setWho('all')}>
        Wszyscy użytkownicy
      </Rd>
      <Rd name={name} on={who === 'anon'} onChange={() => setWho('anon')}>
        Wszyscy użytkownicy anonimowi
      </Rd>
      <Rd name={name} on={who === 'roles'} onChange={() => setWho('roles')}>
        Określone role lub grupy użytkowników:
      </Rd>
      <input id={`${name}-roles`} className="w-input iis-indent" disabled={who !== 'roles'} value={roles} onChange={(e) => setRoles(e.target.value)} />
      <p className="iis-p iis-dim iis-indent">Przykład: Administratorzy, Goście</p>
      <Rd name={name} on={who === 'users'} onChange={() => setWho('users')}>
        Określeni użytkownicy:
      </Rd>
      <input id={`${name}-name`} className="w-input iis-indent" disabled={who !== 'users'} value={users} onChange={(e) => setUsers(e.target.value)} autoCapitalize="off" spellCheck={false} />
      <p className="iis-p iis-dim iis-indent">Przykład: Użytkownik1, Użytkownik2</p>
    </div>
  )
}

export function FtpRuleDlg({ deny, onClose, onOk }: { deny?: boolean; onClose: () => void; onOk: (r: IisFtpRule) => void }) {
  const [who, setWho] = useState<'all' | 'anon' | 'roles' | 'users'>('users')
  const [roles, setRoles] = useState('')
  const [users, setUsers] = useState('')
  const [rd, setRd] = useState(false)
  const [wr, setWr] = useState(false)
  const v = who === 'roles' ? roles : users
  const bad = ((who === 'roles' || who === 'users') && !v.trim()) || (!rd && !wr)
  const ok = () => {
    if (bad) return
    const perm = [rd && 'Odczyt', wr && 'Zapis'].filter(Boolean).join(', ')
    const w = who === 'all' ? 'Wszyscy użytkownicy' : who === 'anon' ? 'Wszyscy użytkownicy anonimowi' : v.trim()
    onOk({ who: w, perm, ...(deny ? { deny: true } : {}), ...(who === 'roles' ? { role: true } : {}) })
    onClose()
  }
  return (
    <IisDlg title={deny ? 'Dodaj regułę autoryzacji Odmów' : 'Dodaj regułę autoryzacji Zezwalaj'} w={400} onClose={onClose} onOk={ok} buttons={<OkCancel onOk={ok} onCancel={onClose} disabled={bad} />}>
      <p className="iis-p">{deny ? 'Odmów dostępu do tej zawartości następującym użytkownikom:' : 'Zezwalaj na dostęp do tej zawartości następującym użytkownikom:'}</p>
      <WhoRadios who={who} setWho={setWho} roles={roles} setRoles={setRoles} users={users} setUsers={setUsers} name="fr" />
      <p className="iis-p">Uprawnienia</p>
      <div className="iis-indent">
        <Ck on={rd} onChange={setRd}>
          Odczyt
        </Ck>
        <Ck on={wr} onChange={setWr}>
          Zapis
        </Ck>
      </div>
    </IisDlg>
  )
}

// ---------------- Dodaj witrynę FTP / Dodaj publikację witryny FTP ----------------
const WHO = ['Wszyscy użytkownicy', 'Użytkownicy anonimowi', 'Określone role lub grupy użytkowników', 'Określeni użytkownicy']
const SSL = ['Bez protokołu SSL', 'Zezwalaj na użycie protokołu SSL', 'Wymagaj protokołu SSL']
export function AddFtp({ iis, serverIp, onClose, onOk, existing }: { iis: IisState; serverIp: string; onClose: () => void; onOk: (s: IisSite) => void; existing?: IisSite }) {
  const first = existing ? 1 : 0
  const [step, setStep] = useState(first)
  const [name, setName] = useState('')
  const [path, setPath] = useState('')
  const [b, setB] = useState<IisBinding>({ type: 'ftp', ip: '*', port: 21, host: '' })
  const [vhost, setVhost] = useState(false)
  const [auto, setAuto] = useState(true)
  const [ssl, setSsl] = useState(SSL[0])
  const [anon, setAnon] = useState(false)
  const [basic, setBasic] = useState(false)
  const [who, setWho] = useState('')
  const [uname, setUname] = useState('')
  const [rd, setRd] = useState(false)
  const [wr, setWr] = useState(false)
  const [err, setErr] = useState('')
  const [sub, setSub] = useState(false)
  const specific = who === WHO[2] || who === WHO[3]
  const next = () => {
    setErr('')
    if (step === 0) {
      if (!name.trim()) return setErr('Nazwa witryny nie może być pusta.')
      if (iis.sites.some((s) => s.name.toLowerCase() === name.trim().toLowerCase())) return setErr(`Witryna o nazwie „${name.trim()}” już istnieje.`)
      if (!path.trim()) return setErr('Ścieżka fizyczna nie może być pusta.')
    }
    if (step === 1) {
      const e = bindingError(b)
      if (e) return setErr(e)
    }
    setStep(step + 1)
  }
  const perm = [rd && 'Odczyt', wr && 'Zapis'].filter(Boolean).join(', ')
  const finishBad = step !== 2 || (specific && !uname.trim()) || (!!who && !perm)
  const finish = () => {
    if (finishBad) return
    const bind = { ...b, host: vhost ? b.host : '' }
    const clash = bindingConflict(iis.sites, existing?.id ?? null, bind)
    const rules: IisFtpRule[] = who ? [{ who: specific ? uname.trim() : who, perm, ...(who === WHO[2] ? { role: true } : {}) }] : []
    if (existing) {
      onOk({ ...existing, bindings: [...existing.bindings.filter((x) => x.type !== 'ftp'), bind], ftp: { ssl, auth: { anonymous: anon, basic }, rules } })
      return onClose()
    }
    onOk({ id: iis.next, name: name.trim(), kind: 'ftp', pool: '', path: path.trim(), bindings: [bind], running: auto && !clash, docs: [], dirBrowse: false, auth: { anonymous: anon, basic, windows: false }, rules, ssl })
    onClose()
  }
  const titles = ['Informacje o witrynie', 'Ustawienia powiązań i protokołu SSL', 'Informacje dotyczące uwierzytelniania i autoryzacji']
  return (
    <>
      <IisDlg
        title={existing ? 'Dodaj publikację witryny FTP' : 'Dodaj witrynę FTP'}
        w={600}
        cls="iis-wiz"
        onClose={onClose}
        onOk={() => (step < 2 ? next() : finish())}
        buttons={
          <>
            <B disabled={step === first} onClick={() => (setErr(''), setStep(step - 1))}>
              Poprzedni
            </B>
            <B def={step < 2} disabled={step >= 2} onClick={next}>
              Dalej
            </B>
            <B def={step === 2} disabled={finishBad} onClick={finish}>
              Zakończ
            </B>
            <B onClick={onClose}>Anuluj</B>
          </>
        }
      >
        <div className="iis-wiz-h">
          <IcIisBigGlobe size={40} />
          <b>{titles[step]}</b>
        </div>
        <div className="iis-wiz-b">
          {step === 0 && (
            <>
              <L label="Nazwa witryny FTP:">
                <input id="ftp-name" className="w-input iis-mid" autoFocus value={name} onChange={(e) => setName(e.target.value)} />
              </L>
              <Fs legend="Katalog zawartości">
                <L label="Ścieżka fizyczna:">
                  <span className="iis-row tight">
                    <input id="ftp-path" className="w-input grow" value={path} onChange={(e) => setPath(e.target.value)} autoCapitalize="off" spellCheck={false} />
                    <B onClick={() => setSub(true)}>...</B>
                  </span>
                </L>
              </Fs>
            </>
          )}
          {step === 1 && (
            <>
              <Fs legend="Powiązanie">
                <BindingRow b={b} set={setB} ips={serverIp ? [serverIp] : []} types={['ftp']} noType />
                <Ck on={vhost} onChange={setVhost}>
                  Włącz nazwy hosta wirtualnego:
                </Ck>
                <L label="Host wirtualny (przykład: ftp.contoso.com):" cls="iis-indent" dis={!vhost}>
                  <input id="ftp-vhost" className="w-input" disabled={!vhost} value={b.host} onChange={(e) => setB({ ...b, host: e.target.value.trim() })} />
                </L>
              </Fs>
              <Ck on={auto} onChange={setAuto}>
                Uruchom automatycznie witrynę FTP
              </Ck>
              <Fs legend="SSL">
                {SSL.map((o) => (
                  <Rd key={o} name="ssl" on={ssl === o} onChange={() => setSsl(o)}>
                    {o}
                  </Rd>
                ))}
                <L label="Certyfikat SSL:" dis={ssl === SSL[0]}>
                  <span className="iis-row tight">
                    <select className="w-input grow" disabled={ssl === SSL[0]}>
                      <option>Nie wybrano</option>
                    </select>
                    <B disabled={ssl === SSL[0]}>Wybierz...</B>
                    <B disabled>Wyświetl...</B>
                  </span>
                </L>
              </Fs>
            </>
          )}
          {step === 2 && (
            <>
              <Fs legend="Uwierzytelnianie">
                <Ck id="ftp-anon" on={anon} onChange={setAnon}>
                  Anonimowe
                </Ck>
                <Ck id="ftp-basic" on={basic} onChange={setBasic}>
                  Podstawowe
                </Ck>
              </Fs>
              <Fs legend="Autoryzacja">
                <L label="Zezwalaj na dostęp do:">
                  <select id="ftp-who" className="w-input iis-mid" value={who} onChange={(e) => setWho(e.target.value)}>
                    <option value=""></option>
                    {WHO.map((w) => (
                      <option key={w}>{w}</option>
                    ))}
                  </select>
                </L>
                <input id="ftp-user" className="w-input iis-mid" disabled={!specific} value={uname} onChange={(e) => setUname(e.target.value)} autoCapitalize="off" spellCheck={false} aria-label="Nazwa użytkownika lub grupy" />
                <p className="iis-p">Uprawnienia</p>
                <Ck on={rd} disabled={!who} onChange={setRd}>
                  Odczyt
                </Ck>
                <Ck on={wr} disabled={!who} onChange={setWr}>
                  Zapis
                </Ck>
              </Fs>
            </>
          )}
          {err && <p className="iis-err">{err}</p>}
        </div>
      </IisDlg>
      {sub && <FolderPicker start={path} onClose={() => setSub(false)} onOk={setPath} />}
    </>
  )
}

/** inline rename / confirm helpers used by the manager */
export function RenameInput({ init, onDone }: { init: string; onDone: (v: string | null) => void }) {
  const [v, setV] = useState(init)
  return (
    <input
      className="iis-rename"
      autoFocus
      value={v}
      onChange={(e) => setV(e.target.value)}
      onFocus={(e) => e.currentTarget.select()}
      onClick={(e) => e.stopPropagation()}
      onBlur={() => onDone(v.trim() || null)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') onDone(v.trim() || null)
        if (e.key === 'Escape') onDone(null)
      }}
    />
  )
}
