// Windows Server 2022: Zarządzanie zasadami grupy (gpmc.msc) i Edytor zarządzania zasadami grupy.
import { useState, type ReactNode } from 'react'
import type { Gpo, GpoDrive, GpoLink, GpoState, GpoVal } from '../net'
import { Act, ListView, Mmc } from './apps-sys'
import { moveLinkIn, gpoLinks, gpoOf, EDITOR_TREE, newGpo, POLICIES, polOf, polStateText, SCRIPT_KINDS, targetLabel, type Opt, type PolDef } from './gpo'
import { MiAdmPolicy, MiComputer, MiDisk as MiDiskIc, MiDomain, MiFilter as MiFilterIc, MiFolder, MiForest, MiGpmc, MiGpo, MiGroup as MiGroupIc, MiOu, MiPolicyDoc, MiSites, MiUser, MiWizardDoc } from './icons-mmc'
import { DBtn, Dlg } from './mmc-dlg'
import './gpo-mmc.css'
import { adOf, srv, withSrv } from './server'
import { Btn, Chk, Field, OkCancel, Radio, Sel, SvModal, TabbedBody, type Node } from './sv-common'
import { useMsg, usePc, type MenuItem, type WinProps } from './ui'
import { accountsOf, SEC_NODES, SecDialog, SecTable, type SecScope } from './apps-secpol'

const useGpoState = () => {
  const api = usePc()
  const g = gpoOf(api.state)
  const setG = (f: (g: GpoState) => GpoState) => api.update((s) => withSrv(s, (x) => ({ ...x, gpo: f(gpoOf(s)) })))
  const patch = (id: string, f: (g: Gpo) => Gpo) => setG((s) => ({ ...s, gpos: s.gpos.map((x) => (x.id === id ? f(x) : x)) }))
  return { api, g, setG, patch }
}

// =============================================================== GPMC
type Dlg = { k: 'new'; target?: string } | { k: 'link'; target: string } | { k: 'filter'; id: string }

export function Gpmc(_p: WinProps) {
  const { api, g, setG, patch } = useGpoState()
  const st = api.state
  const v = srv(st)
  const domain = v.domain?.name ?? ''
  const ad = adOf(st)
  const [node, setNode] = useState('dom')
  const [sel, setSel] = useState<string | null>(null)
  const [tab, setTab] = useState(0)
  const [dlg, setDlg] = useState<Dlg | null>(null)
  const [msg, show] = useMsg()

  if (!domain)
    return (
      <Mmc title="Zarządzanie zasadami grupy" nodes={[{ id: 'root', label: 'Zarządzanie zasadami grupy', icon: <MiGpmc />, depth: 0 }]} cur="root" onNode={() => {}} actions={null} actionsPane={false} windowMenu>
        <p className="mmc-empty">Nie można połączyć się z domeną: ten serwer nie jest jeszcze kontrolerem domeny. Podnieś poziom serwera do kontrolera domeny w Menedżerze serwera.</p>
      </Mmc>
    )

  const gname = (id: string) => g.gpos.find((x) => x.id === id)?.name ?? id
  const ouKids = (parent: string, depth: number): Node[] =>
    ad.ous.filter((o) => o.parent === parent).flatMap((o) => [{ id: `ou:${o.name}`, label: o.name, icon: <MiOu />, depth, kids: true }, ...linkNodes(`ou:${o.name}`, depth + 1), ...ouKids(o.name, depth + 1)])
  const linkNodes = (target: string, depth: number): Node[] => gpoLinks(g, target).map((l) => ({ id: `lk:${target}|${l.gpo}`, label: gname(l.gpo), icon: <MiGpo link />, depth }))
  const nodes: Node[] = [
    { id: 'root', label: 'Zarządzanie zasadami grupy', icon: <MiGpmc />, depth: 0 },
    { id: 'forest', label: `Las: ${domain}`, icon: <MiForest />, depth: 1 },
    { id: 'domains', label: 'Domeny', icon: <MiDomain />, depth: 2 },
    { id: 'dom', label: domain, icon: <MiDomain />, depth: 3 },
    ...linkNodes('domain', 4),
    { id: 'ou:Domain Controllers', label: 'Domain Controllers', icon: <MiOu />, depth: 4, kids: true },
    ...linkNodes('ou:Domain Controllers', 5),
    ...ouKids('', 4),
    { id: 'gpos', label: 'Obiekty zasad grupy', icon: <MiFolder />, depth: 4, closed: true },
    ...g.gpos.map((x) => ({ id: `gpo:${x.id}`, label: x.name, icon: <MiGpo />, depth: 5 })),
    { id: 'wmi', label: 'Filtry usługi WMI', icon: <MiFolder />, depth: 4, kids: true, closed: true },
    { id: 'starter', label: 'Początkowe obiekty zasad grupy', icon: <MiFolder />, depth: 4, kids: true, closed: true },
    { id: 'sites', label: 'Lokacje', icon: <MiSites />, depth: 2, kids: true, closed: true },
    { id: 'gpm', label: 'Modelowanie zasad grupy', icon: <MiWizardDoc />, depth: 1 },
    { id: 'gpr', label: 'Wyniki zasad grupy', icon: <MiPolicyDoc />, depth: 1 },
  ]

  const isCont = node === 'dom' || node.startsWith('ou:')
  const target = node === 'dom' ? 'domain' : node
  const lk = node.startsWith('lk:') ? { target: node.slice(3).split('|')[0], gpo: node.slice(3).split('|')[1] } : null
  const gpoId = lk ? lk.gpo : node.startsWith('gpo:') ? node.slice(4) : null
  const cur = gpoId ? g.gpos.find((x) => x.id === gpoId) : undefined
  const go = (n: string) => {
    setNode(n)
    setSel(null)
    setTab(0)
  }
  const edit = (id: string) => api.open('gpedit', id)

  const createHere = (name: string, tgt?: string) => {
    const n = newGpo(g.next, name)
    setG((s) => ({ ...s, next: s.next + 1, gpos: [...s.gpos, n], links: tgt ? [...s.links, { gpo: n.id, target: tgt, enabled: true, enforced: false }] : s.links }))
    if (tgt) go(`lk:${tgt}|${n.id}`)
  }
  // Kolejność łączy: order 1 (top of the list) has the highest precedence in the container
  const moveLink = (t: string, id: string, to: 'top' | 'up' | 'down' | 'bottom') => setG((s) => ({ ...s, links: moveLinkIn(s.links, t, id, to) }))
  const patchLink = (t: string, id: string, f: (l: GpoLink) => GpoLink) => setG((s) => ({ ...s, links: s.links.map((l) => (l.target === t && l.gpo === id ? f(l) : l)) }))
  const delLink = async (t: string, id: string) => {
    if ((await show('Zarządzanie zasadami grupy', 'Czy na pewno chcesz usunąć link do obiektu zasad grupy? Sam obiekt GPO nie zostanie usunięty.', 'warn', ['OK', 'Anuluj'])) === 'OK') {
      setG((s) => ({ ...s, links: s.links.filter((l) => !(l.target === t && l.gpo === id)) }))
      go(t === 'domain' ? 'dom' : t)
    }
  }
  const delGpo = async (x: Gpo) => {
    if (/^Default /.test(x.name)) return void show('Zarządzanie zasadami grupy', 'Nie można usunąć domyślnego obiektu zasad grupy.', 'error')
    if ((await show('Zarządzanie zasadami grupy', `Czy na pewno chcesz usunąć ten obiekt zasad grupy „${x.name}” i wszystkie jego linki?`, 'warn', ['Tak', 'Nie'])) === 'Tak') {
      setG((s) => ({ ...s, gpos: s.gpos.filter((y) => y.id !== x.id), links: s.links.filter((l) => l.gpo !== x.id) }))
      go('gpos')
    }
  }
  const gpUpdate = () => void show('Aktualizacja usługi Zasady grupy', `Aktualizacja zasad grupy zostanie zlecona wszystkim komputerom w kontenerze „${targetLabel(target, domain)}”.\n\nZasady zostaną zastosowane przy następnym odświeżeniu lub po wykonaniu polecenia gpupdate /force.`, 'info')

  const linkMenu = (t: string, id: string): MenuItem[] => {
    const l = g.links.find((x) => x.target === t && x.gpo === id)!
    return [
      { label: 'Edytuj', onClick: () => edit(id) },
      { label: 'Wymuszone', icon: l.enforced ? '✓' : undefined, onClick: () => patchLink(t, id, (x) => ({ ...x, enforced: !x.enforced })) },
      { label: 'Link włączony', icon: l.enabled ? '✓' : undefined, onClick: () => patchLink(t, id, (x) => ({ ...x, enabled: !x.enabled })) },
      { sep: true },
      { label: 'Zapisz raport...', onClick: () => {} },
      { sep: true },
      { label: 'Usuń', onClick: () => void delLink(t, id) },
      { label: 'Zmień nazwę', disabled: true },
      { label: 'Odśwież', onClick: () => {} },
    ]
  }
  const contMenu: MenuItem[] = [
    { label: 'Utwórz obiekt zasad grupy w tej domenie i umieść tu link...', onClick: () => setDlg({ k: 'new', target }) },
    { label: 'Połącz z istniejącym obiektem zasad grupy...', onClick: () => setDlg({ k: 'link', target }) },
    { label: 'Zablokuj dziedziczenie', onClick: () => {} },
    { label: 'Aktualizacja zasad grupy...', onClick: gpUpdate },
    { sep: true },
    { label: 'Kreator modelowania zasad grupy...', onClick: () => {} },
    { label: 'Nowa jednostka organizacyjna', disabled: true },
    { sep: true },
    { label: 'Widok', sub: [{ label: 'Nowe okno z tego miejsca', onClick: () => {} }] },
    { label: 'Nowe okno z tego miejsca', onClick: () => {} },
    { sep: true },
    { label: 'Usuń', disabled: true },
    { label: 'Zmień nazwę', disabled: true },
    { label: 'Odśwież', onClick: () => {} },
    { sep: true },
    { label: 'Właściwości', onClick: () => {} },
    { sep: true },
    { label: 'Pomoc', onClick: () => {} },
  ]
  const gpoMenu = (x: Gpo): MenuItem[] => [
    { label: 'Edytuj...', bold: true, onClick: () => edit(x.id) },
    { label: 'Stan obiektu GPO', sub: [{ label: 'Włączone', icon: '•', onClick: () => {} }, { label: 'Ustawienia konfiguracji użytkownika wyłączone', onClick: () => {} }, { label: 'Ustawienia konfiguracji komputera wyłączone', onClick: () => {} }, { label: 'Wszystkie ustawienia wyłączone', onClick: () => {} }] },
    { sep: true },
    { label: 'Utwórz kopię zapasową...', onClick: () => {} },
    { label: 'Przywróć z kopii zapasowej...', disabled: true },
    { label: 'Importuj ustawienia...', onClick: () => {} },
    { label: 'Zapisz raport...', onClick: () => {} },
    { sep: true },
    { label: 'Widok', sub: [{ label: 'Nowe okno z tego miejsca', onClick: () => {} }] },
    { label: 'Nowe okno z tego miejsca', onClick: () => {} },
    { sep: true },
    { label: 'Kopiuj', onClick: () => {} },
    { label: 'Usuń', onClick: () => void delGpo(x) },
    { label: 'Zmień nazwę', disabled: true },
    { label: 'Odśwież', onClick: () => {} },
    { sep: true },
    { label: 'Pomoc', onClick: () => {} },
  ]
  const nodeMenu = (id: string): MenuItem[] => {
    if (id === 'dom' || id.startsWith('ou:')) return contMenu
    if (id.startsWith('lk:')) return linkMenu(id.slice(3).split('|')[0], id.slice(3).split('|')[1])
    if (id.startsWith('gpo:')) {
      const x = g.gpos.find((y) => y.id === id.slice(4))
      return x ? gpoMenu(x) : []
    }
    if (id === 'gpos') return [{ label: 'Nowy', onClick: () => setDlg({ k: 'new' }) }, { label: 'Utwórz kopię zapasową wszystkich...', onClick: () => {} }, { label: 'Zarządzaj kopiami zapasowymi...', onClick: () => {} }, { label: 'Otwórz edytor tabeli migracji', onClick: () => {} }, { sep: true }, { label: 'Widok', sub: [{ label: 'Nowe okno z tego miejsca', onClick: () => {} }] }, { label: 'Odśwież', onClick: () => {} }, { sep: true }, { label: 'Pomoc', onClick: () => {} }]
    return [{ label: 'Odśwież', onClick: () => {} }, { sep: true }, { label: 'Pomoc', onClick: () => {} }]
  }
  const head = (t: string) => <div className="gp-head">{t}</div>

  const actions = (
    <>
      <div className="mmc-act-g">{isCont ? (node === 'dom' ? domain : node.slice(3)) : cur?.name ?? nodes.find((n) => n.id === node)?.label ?? ''}</div>
      {isCont && contMenu.filter((m) => !m.sep && !m.disabled).map((m) => <Act key={m.label} onClick={m.onClick}>{m.label}</Act>)}
      {node === 'gpos' && <Act onClick={() => setDlg({ k: 'new' })}>Nowy</Act>}
      {cur && !lk && gpoMenu(cur).filter((m) => !m.sep).map((m) => <Act key={m.label} onClick={m.onClick}>{m.label}</Act>)}
      {cur && lk && linkMenu(lk.target, lk.gpo).filter((m) => !m.sep).map((m) => <Act key={m.label} onClick={m.onClick}>{m.label}</Act>)}
      {sel?.startsWith('l:') && isCont && (
        <>
          <div className="mmc-act-g sel">{gname(sel.slice(2))}</div>
          {linkMenu(target, sel.slice(2)).filter((m) => !m.sep).map((m) => <Act key={m.label} onClick={m.onClick}>{m.label}</Act>)}
        </>
      )}
    </>
  )

  // --- right-hand views
  const tabs = (names: string[]) => (
    <div className="w-tabs mm-tabs" role="tablist">
      {names.map((n, i) => (
        <button key={n} role="tab" aria-selected={tab === i} className={tab === i ? 'on' : ''} onClick={() => setTab(i)}>
          {n}
        </button>
      ))}
    </div>
  )
  const chain = (t: string): string[] => {
    if (t === 'domain') return ['domain']
    const name = t.slice(3)
    const parent = ad.ous.find((o) => o.name === name)?.parent
    return [...(parent ? chain(`ou:${parent}`) : ['domain']), t]
  }
  const contView = () => {
    const links = gpoLinks(g, target)
    return (
      <div className="mm-col">
        {head(node === 'dom' ? domain : node.slice(3))}
        {tabs(['Powiązane obiekty zasad grupy', 'Dziedziczenie zasad grupy', 'Delegowanie'])}
        {tab === 0 && (
          <div className="gp-linked">
            <div className="gp-arrows" aria-label="Kolejność łączy">
              {(
                [
                  ['top', 'Przenieś łącze na górę', 'M2 1.5h10M7 3.5l-5 5h3v4h4v-4h3z'],
                  ['up', 'Przenieś łącze w górę', 'M7 2l-5 5h3v5h4V7h3z'],
                  ['down', 'Przenieś łącze w dół', 'M7 12l-5-5h3V2h4v5h3z'],
                  ['bottom', 'Przenieś łącze na dół', 'M2 12.5h10M7 10.5l-5-5h3v-4h4v4h3z'],
                ] as const
              ).map(([k, t, d]) => (
                <button key={k} className="mmc-tbtn" title={t} aria-label={t} disabled={!sel?.startsWith('l:')} onClick={() => sel && moveLink(target, sel.slice(2), k)}>
                  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                    <path d={d} fill="#9fb4cc" stroke="#4f6b8a" strokeWidth=".8" />
                  </svg>
                </button>
              ))}
            </div>
            <ListView
              cols={['Kolejność linków', 'Obiekt zasad grupy', 'Wymuszone', 'Link włączony', 'Stan GPO', 'Filtr WMI', 'Zmodyfikowano', 'Domena']}
              widths={[100, 190, 80, 90, 80, 70, 110, 120]}
              sortable={false}
              rows={links.map((l, i) => ({ key: `l:${l.gpo}`, icon: <MiGpo link />, cells: [String(i + 1), gname(l.gpo), l.enforced ? 'Tak' : 'Nie', l.enabled ? 'Tak' : 'Nie', 'Włączone', 'Brak', g.gpos.find((x) => x.id === l.gpo)?.created ?? '', domain], menu: linkMenu(target, l.gpo) }))}
              sel={sel}
              onSel={setSel}
              onOpen={(k) => edit(k.slice(2))}
              onBlankMenu={contMenu}
              empty=""
            />
          </div>
        )}
        {tab === 1 && (
          <ListView
            cols={['Pierwszeństwo', 'Obiekt zasad grupy', 'Lokalizacja', 'Stan GPO']}
            rows={[...chain(target)].reverse().flatMap((t) => gpoLinks(g, t).filter((l) => l.enabled).map((l) => ({ ...l, t }))).map((l, i) => ({ key: `i:${i}`, icon: <MiGpo link />, cells: [String(i + 1), gname(l.gpo), targetLabel(l.t, domain), 'Włączone'], menu: [] }))}
            sel={sel}
            onSel={setSel}
            onOpen={() => {}}
            onBlankMenu={[]}
          />
        )}
        {tab === 2 && (
          <div className="mm-pane">
            <p>Następujące grupy i użytkownicy mają określone uprawnienia do tego kontenera:</p>
            <ListView
              cols={['Nazwa', 'Ustawienie', 'Dziedziczone z']}
              widths={[220, 200, 120]}
              rows={[
                ['Administratorzy domeny', 'Łączenie obiektów GPO', 'Nie'],
                ['Administratorzy przedsiębiorstwa', 'Łączenie obiektów GPO', 'Nie'],
                ['SYSTEM', 'Łączenie obiektów GPO', 'Nie'],
              ].map((c) => ({ key: c[0], icon: <MiGroupIc />, cells: c, menu: [] }))}
              sel={null}
              onSel={() => {}}
              onOpen={() => {}}
              onBlankMenu={[]}
            />
          </div>
        )}
      </div>
    )
  }
  const gpoView = (x: Gpo) => {
    const all = g.links.filter((l) => l.gpo === x.id)
    return (
      <div className="mm-col">
        {head(x.name)}
        {tabs(['Zakres', 'Szczegóły', 'Ustawienia', 'Delegowanie'])}
        <div className="mm-pane gp-scope">
          {tab === 0 && (
            <>
              <h4>Łącza</h4>
              <div className="gp-inl">
                <span>Wyświetlaj łącza w tej lokalizacji:</span>
                <select className="w-input" value={domain} onChange={() => {}} aria-label="Lokalizacja">
                  <option>{domain}</option>
                </select>
              </div>
              <p>Następujące lokacje, domeny i jednostki organizacyjne są połączone z tym obiektem GPO:</p>
              <div className="gp-box">
                <ListView
                  cols={['Lokalizacja', 'Wymuszone', 'Link włączony', 'Ścieżka']}
                  widths={[180, 80, 90, 200]}
                  rows={all.map((l) => ({ key: `sl:${l.target}`, icon: l.target === 'domain' ? <MiDomain /> : <MiOu />, cells: [targetLabel(l.target, domain), l.enforced ? 'Tak' : 'Nie', l.enabled ? 'Tak' : 'Nie', l.target === 'domain' ? domain : `${domain}/${l.target.slice(3)}`], menu: linkMenu(l.target, x.id) }))}
                  sel={null}
                  onSel={() => {}}
                  onOpen={(k) => go(k.slice(3) === 'domain' ? 'dom' : k.slice(3))}
                  onBlankMenu={[]}
                  empty=""
                />
              </div>
              <h4>Filtrowanie zabezpieczeń</h4>
              <p>Ustawienia tego obiektu GPO mogą być stosowane tylko do następujących grup, użytkowników i komputerów:</p>
              <div className="gp-box small">
                <ListView cols={['Nazwa']} widths={[360]} rows={x.filter.map((f) => ({ key: f, icon: /Użytkownicy uwierzytelnieni|grup|Administrator|domeny|Komputery/i.test(f) || ad.groups.some((gg) => gg.name === f) ? <MiGroupIc /> : <MiUser />, cells: [f], menu: [] }))} sel={sel} onSel={setSel} onOpen={() => {}} onBlankMenu={[]} empty="" />
              </div>
              <div className="mm-btnrow">
                <DBtn onClick={() => setDlg({ k: 'filter', id: x.id })}>Dodaj...</DBtn>
                <DBtn disabled={!sel || !x.filter.includes(sel)} onClick={() => (patch(x.id, (y) => ({ ...y, filter: y.filter.filter((f) => f !== sel) })), setSel(null))}>
                  Usuń
                </DBtn>
                <DBtn disabled>Właściwości</DBtn>
              </div>
              <h4>Filtrowanie usługi WMI</h4>
              <p>Ten obiekt GPO jest połączony z następującym filtrem usługi WMI:</p>
              <div className="gp-inl">
                <select className="w-input" value="<brak>" onChange={() => {}} aria-label="Filtr WMI">
                  <option>&lt;brak&gt;</option>
                </select>
                <DBtn disabled>Otwórz</DBtn>
              </div>
            </>
          )}
          {tab === 1 && (
            <div className="gp-details">
              {[
                ['Domena:', domain],
                ['Właściciel:', `${v.domain?.netbios ?? ''}\\Administratorzy domeny`],
                ['Utworzono:', x.created],
                ['Zmodyfikowano:', x.created],
                ['Wersja użytkownika:', `${x.drives.length + Object.keys(x.settings).filter((k) => polOf(k)?.node.startsWith('u')).length} (usługa AD), ${x.drives.length + Object.keys(x.settings).filter((k) => polOf(k)?.node.startsWith('u')).length} (folder Sysvol)`],
                ['Wersja komputera:', `${Object.keys(x.settings).filter((k) => polOf(k)?.node.startsWith('c')).length} (usługa AD), ${Object.keys(x.settings).filter((k) => polOf(k)?.node.startsWith('c')).length} (folder Sysvol)`],
                ['Unikatowy identyfikator:', `{${x.id.toUpperCase()}}`],
              ].map(([a, b]) => (
                <div key={a}>
                  <span>{a}</span>
                  <span>{b}</span>
                </div>
              ))}
              <div>
                <span>Stan obiektu GPO:</span>
                <select className="w-input" value="Włączone" onChange={() => {}} aria-label="Stan obiektu GPO">
                  <option>Włączone</option>
                  <option>Ustawienia konfiguracji użytkownika wyłączone</option>
                  <option>Ustawienia konfiguracji komputera wyłączone</option>
                  <option>Wszystkie ustawienia wyłączone</option>
                </select>
              </div>
              <div>
                <span>Komentarz:</span>
                <span />
              </div>
            </div>
          )}
          {tab === 2 && <GpoReport x={x} domain={domain} />}
          {tab === 3 && (
            <>
              <p>Następujące grupy i użytkownicy mają określone uprawnienia do tego obiektu GPO</p>
              <div className="gp-box">
                <ListView
                  cols={['Nazwa', 'Dozwolone uprawnienia', 'Dziedziczone']}
                  widths={[220, 260, 90]}
                  rows={[
                    ['Administratorzy domeny', 'Edytowanie ustawień, usuwanie, modyfikowanie zabezpieczeń', 'Nie'],
                    ['Administratorzy przedsiębiorstwa', 'Edytowanie ustawień, usuwanie, modyfikowanie zabezpieczeń', 'Nie'],
                    ['ENTERPRISE DOMAIN CONTROLLERS', 'Odczyt', 'Nie'],
                    ['SYSTEM', 'Edytowanie ustawień, usuwanie, modyfikowanie zabezpieczeń', 'Nie'],
                    ['Użytkownicy uwierzytelnieni', 'Odczyt (z filtrowania zabezpieczeń)', 'Nie'],
                  ].map((c) => ({ key: c[0], icon: <MiGroupIc />, cells: c, menu: [] }))}
                  sel={null}
                  onSel={() => {}}
                  onOpen={() => {}}
                  onBlankMenu={[]}
                />
              </div>
              <div className="mm-btnrow">
                <DBtn>Dodaj...</DBtn>
                <DBtn disabled>Usuń</DBtn>
                <DBtn disabled>Właściwości</DBtn>
                <span className="mm-flex" />
                <DBtn>Zaawansowane</DBtn>
              </div>
            </>
          )}
        </div>
      </div>
    )
  }

  return (
    <Mmc title="Zarządzanie zasadami grupy" nodes={nodes} cur={node} onNode={go} actions={actions} actionsPane={false} windowMenu nodeMenu={nodeMenu} onProps={() => {}} onDelete={lk ? () => void delLink(lk.target, lk.gpo) : cur ? () => void delGpo(cur) : undefined}>
      {isCont && contView()}
      {cur && gpoView(cur)}
      {node === 'gpos' && (
        <ListView
          cols={['Nazwa', 'Stan GPO', 'Zmodyfikowano', 'Właściciel']}
          rows={g.gpos.map((x) => ({ key: `gpo:${x.id}`, icon: <MiGpo />, cells: [x.name, 'Włączone', x.created, 'Administratorzy domeny'], menu: gpoMenu(x) }))}
          sel={sel}
          onSel={setSel}
          onOpen={(k) => go(k)}
          onBlankMenu={[{ label: 'Nowy', onClick: () => setDlg({ k: 'new' }) }]}
        />
      )}
      {(node === 'root' || node === 'forest' || node === 'domains') && (
        <ListView cols={['Nazwa']} rows={(node === 'root' ? [`Las: ${domain}`] : node === 'forest' ? ['Domeny', 'Lokacje'] : [domain]).map((n) => ({ key: n, icon: node === 'root' ? <MiForest /> : node === 'forest' ? <MiFolder /> : <MiDomain />, cells: [n], menu: [] }))} sel={sel} onSel={setSel} onOpen={() => go(node === 'root' ? 'forest' : node === 'forest' ? 'domains' : 'dom')} onBlankMenu={[]} />
      )}
      {['sites', 'wmi', 'starter', 'gpm', 'gpr'].includes(node) && <p className="mmc-empty">Nie ma żadnych elementów do pokazania w tym widoku.</p>}
      {dlg?.k === 'new' && <NewGpoDlg domain={domain} names={g.gpos.map((x) => x.name)} where={dlg.target ? targetLabel(dlg.target, domain) : ''} onClose={() => setDlg(null)} onOk={(n) => createHere(n, dlg.target)} />}
      {dlg?.k === 'link' && (
        <SvModal title="Wybieranie obiektu GPO" buttons={<OkCancel onOk={() => (sel && g.gpos.some((x) => x.id === sel) && !g.links.some((l) => l.target === dlg.target && l.gpo === sel) ? setG((s) => ({ ...s, links: [...s.links, { gpo: sel, target: dlg.target, enabled: true, enforced: false }] })) : null, setDlg(null))} onCancel={() => setDlg(null)} />}>
          <p>Obiekty zasad grupy w domenie {domain}:</p>
          <div className="sv-lb" style={{ height: 130 }}>
            {g.gpos.map((x) => (
              <div key={x.id} className={sel === x.id ? 'on' : ''} onClick={() => setSel(x.id)}>
                {x.name}
              </div>
            ))}
          </div>
        </SvModal>
      )}
      {dlg?.k === 'filter' && <AddFilter ad={ad} onClose={() => setDlg(null)} onOk={(n) => patch(dlg.id, (y) => (y.filter.includes(n) ? y : { ...y, filter: [...y.filter, n] }))} />}
      {msg}
    </Mmc>
  )
}

function NewGpoDlg({ domain, names, where, onClose, onOk }: { domain: string; names: string[]; where: string; onClose: () => void; onOk: (n: string) => void }) {
  const [name, setName] = useState('')
  const [err, setErr] = useState('')
  const ok = () => {
    const n = name.trim()
    if (!n) return setErr('Wprowadź nazwę obiektu GPO.')
    if (names.some((x) => x.toLowerCase() === n.toLowerCase())) return setErr('Obiekt GPO o takiej nazwie już istnieje w tej domenie.')
    onOk(n)
    onClose()
  }
  return (
    <SvModal title="Nowy obiekt zasad grupy" buttons={<OkCancel onOk={ok} onCancel={onClose} />}>
      <p>Nazwa:</p>
      <input id="gpo-name" className="w-input" autoFocus value={name} onChange={(e) => setName(e.target.value)} />
      <p>Źródłowy początkowy obiekt zasad grupy:</p>
      <Sel value="(brak)" onChange={() => {}} options={['(brak)']} />
      <p className="sv-sub">{where ? `Obiekt GPO zostanie utworzony w domenie ${domain} i połączony z: ${where}.` : `Obiekt GPO zostanie utworzony w domenie ${domain}.`}</p>
      {err && <p className="sv-err">{err}</p>}
    </SvModal>
  )
}

function AddFilter({ ad, onClose, onOk }: { ad: ReturnType<typeof adOf>; onClose: () => void; onOk: (n: string) => void }) {
  const [name, setName] = useState('')
  const [err, setErr] = useState('')
  const all = [...ad.groups.map((g) => g.name), ...ad.users.map((u) => u.full)]
  const ok = () => {
    const hit = all.find((a) => a.toLowerCase() === name.trim().toLowerCase())
    if (!hit) return setErr(`Nie znaleziono nazwy „${name}”. Sprawdź nazwę i spróbuj ponownie.`)
    onOk(hit)
    onClose()
  }
  return (
    <SvModal title="Wybieranie: Użytkownik, Komputer lub Grupa" buttons={<OkCancel onOk={ok} onCancel={onClose} />}>
      <p>Wprowadź nazwę obiektu do zaznaczenia:</p>
      <input id="flt-name" className="w-input" autoFocus list="flt-list" value={name} onChange={(e) => setName(e.target.value)} />
      <datalist id="flt-list">
        {all.map((a) => (
          <option key={a} value={a} />
        ))}
      </datalist>
      {err && <p className="sv-err">{err}</p>}
    </SvModal>
  )
}

/** „Ustawienia” tab: the HTML report of the GPO, sections that can be hidden */
function GpoReport({ x, domain }: { x: Gpo; domain: string }) {
  const [hidden, setHidden] = useState<Set<string>>(new Set(['filt', 'deleg']))
  const sec = (id: string, title: string, body: ReactNode, cls = '') => (
    <div className={`gr-sec ${cls}`} key={id}>
      <div className="gr-h">
        <span>{title}</span>
        <button className="gr-link" onClick={() => setHidden((h) => (h.has(id) ? new Set([...h].filter((y) => y !== id)) : new Set([...h, id])))}>
          {hidden.has(id) ? 'pokaż' : 'ukryj'}
        </button>
      </div>
      {!hidden.has(id) && <div className="gr-b">{body}</div>}
    </div>
  )
  const part = (pfx: 'c' | 'u') => {
    const items = Object.entries(x.settings).filter(([id]) => polOf(id)?.node.startsWith(pfx))
    const drives = pfx === 'u' ? x.drives : []
    if (!items.length && !drives.length) return <p className="gr-none">Brak zdefiniowanych ustawień.</p>
    const groups = new Map<string, [string, GpoVal][]>()
    for (const it of items) {
      const n = polOf(it[0]).node
      // path below „Szablony administracyjne”, e.g. System/Opcje klawisza Ctrl+Alt+Del
      const i = EDITOR_TREE.findIndex((t) => t.id === n)
      const chain: string[] = []
      for (let k = i, d = EDITOR_TREE[i]?.depth ?? 0; k >= 0 && d > 3; k--) if (EDITOR_TREE[k].depth === d) (chain.unshift(EDITOR_TREE[k].label), d--)
      const key = polOf(it[0]).sec ? 'Ustawienia systemu Windows/Ustawienia zabezpieczeń' : `Szablony administracyjne|${chain.join('/')}`
      groups.set(key, [...(groups.get(key) ?? []), it])
    }
    return (
      <>
        {sec(`${pfx}-z`, 'Zasady', (
          <>
            {[...groups].map(([k, list]) =>
              sec(`${pfx}-${k}`, k.split('|')[0], (
                <>
                {k.includes('|') && <p className="gr-none">Definicje zasad (pliki ADMX) pobrane z komputera lokalnego.</p>}
                {sec(`${pfx}-${k}-p`, k.split('|')[1] ?? k, (
                <table className="gr-t">
                  <thead>
                    <tr>
                      <th>Zasady</th>
                      <th>Ustawienie</th>
                      <th>Komentarz</th>
                    </tr>
                  </thead>
                  <tbody>
                    {list.map(([id, val]) => (
                      <tr key={id}>
                        <td className="gr-pol">{polOf(id).name}</td>
                        <td>
                          {polStateText(polOf(id), val)}
                          {val.v?.path ? ` (${val.v.path})` : ''}
                        </td>
                        <td />
                      </tr>
                    ))}
                  </tbody>
                </table>
                ), 'sub')}
                </>
              ), 'sub'),
            )}
          </>
        ), 'lvl')}
        {drives.length > 0 &&
          sec(`${pfx}-p`, 'Preferencje', (
            <table className="gr-t">
              <tbody>
                {drives.map((d, i) => (
                  <tr key={i}>
                    <td className="gr-pol">Mapowania dysków — {d.letter}:</td>
                    <td>{d.path}</td>
                    <td>{d.label}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ), 'lvl')}
      </>
    )
  }
  return (
    <div className="gr">
      <div className="gr-title">{x.name}</div>
      <div className="gr-sub">Dane zebrane: {new Date().toLocaleString('pl-PL')}</div>
      {sec('gen', 'Ogólne', (
        <table className="gr-t">
          <tbody>
            <tr>
              <td>Domena</td>
              <td>{domain}</td>
            </tr>
            <tr>
              <td>Utworzono</td>
              <td>{x.created}</td>
            </tr>
            <tr>
              <td>Stan obiektu GPO</td>
              <td>Włączone</td>
            </tr>
          </tbody>
        </table>
      ))}
      {sec('links', 'Łącza', (
        <p className="gr-none">Lokalizacja, wymuszone i stan łączy — zobacz kartę Zakres.</p>
      ))}
      {sec('filt', 'Filtrowanie zabezpieczeń', <p className="gr-none">{x.filter.join(', ')}</p>)}
      {sec('deleg', 'Delegacja', <p className="gr-none">Administratorzy domeny, Administratorzy przedsiębiorstwa, SYSTEM — edytowanie ustawień, usuwanie, modyfikowanie zabezpieczeń</p>)}
      {sec('comp', 'Konfiguracja komputera (włączone)', part('c'), 'cfg')}
      {sec('user', 'Konfiguracja użytkownika (włączone)', part('u'), 'cfg')}
    </div>
  )
}

// =============================================================== Edytor zarządzania zasadami grupy
type EDlg = { k: 'pol'; id: string } | { k: 'script'; node: string; kind: string } | { k: 'drive'; edit?: number }

export function GpEditor({ arg }: WinProps) {
  const { api, g, patch } = useGpoState()
  const st = api.state
  const gpo = g.gpos.find((x) => x.id === arg)
  const domain = srv(st).domain?.name ?? ''
  const [node, setNode] = useState('root')
  const [sel, setSel] = useState<string | null>(null)
  const [dlg, setDlg] = useState<EDlg | null>(null)
  const [view, setView] = useState<'ext' | 'std'>('ext')
  const [msg] = useMsg()
  if (!gpo) return <p className="mmc-empty">Obiekt zasad grupy nie istnieje (został usunięty).</p>
  const set = (id: string, val: GpoVal | null) =>
    patch(gpo.id, (x) => {
      const s = { ...x.settings }
      if (val) s[id] = val
      else delete s[id]
      return { ...x, settings: s }
    })
  const iconOf = (id: string) => (id === 'c' ? <MiComputer /> : id === 'u' ? <MiUser /> : <MiFolder />)
  const hasKids = (k: number) => k + 1 < EDITOR_TREE.length && EDITOR_TREE[k + 1].depth > EDITOR_TREE[k].depth
  const nodes: Node[] = [
    { id: 'root', label: `Zasady ${gpo.name} [${st.hostname.toUpperCase()}.${domain.toUpperCase()}]`, icon: <MiGpo />, depth: 0 },
    ...EDITOR_TREE.map((t, k) => ({ id: t.id, label: t.label, icon: iconOf(t.id), depth: t.depth, closed: hasKids(k) && t.depth >= 2 })),
  ]
  const tn = EDITOR_TREE.find((t) => t.id === node)
  const pols = POLICIES.filter((p) => p.node === node)
  const secNode = SEC_NODES.includes(node)
  const secScope: SecScope = { mode: 'gpo', get: (id) => gpo.settings[id], set, accounts: accountsOf(st) }
  const scriptKinds = SCRIPT_KINDS[node]
  const selPol = sel && POLICIES.find((p) => p.id === sel)
  const addDrive = (d: GpoDrive) => patch(gpo.id, (x) => ({ ...x, drives: [...x.drives, d] }))
  const delDrive = (i: number) => patch(gpo.id, (x) => ({ ...x, drives: x.drives.filter((_, j) => j !== i) }))
  const newMenu: MenuItem[] = [{ label: 'Nowy', sub: [{ label: 'Zamapowany dysk', onClick: () => setDlg({ k: 'drive' }) }] }, { sep: true }, { label: 'Widok', sub: [{ label: 'Szczegóły', onClick: () => {} }] }, { label: 'Odśwież', onClick: () => {} }, { sep: true }, { label: 'Pomoc', onClick: () => {} }]
  const polCell = (p: PolDef) => polStateText(p, gpo.settings[p.id])
  // children of the current node (folders listed in the right pane)
  const idx = node === 'root' ? -1 : EDITOR_TREE.findIndex((t) => t.id === node)
  const kids = (() => {
    const base = idx < 0 ? 0 : EDITOR_TREE[idx].depth
    const out: typeof EDITOR_TREE = []
    for (let k = idx + 1; k < EDITOR_TREE.length && (idx < 0 || EDITOR_TREE[k].depth > base); k++) if (EDITOR_TREE[k].depth === (idx < 0 ? 1 : base + 1)) out.push(EDITOR_TREE[k])
    return out
  })()
  const nodeLabel = node === 'root' ? nodes[0].label : tn?.label ?? ''

  const actions = (
    <>
      <div className="mmc-act-g">{tn?.label ?? 'Zasady'}</div>
      {node === 'u.drives' && <Act onClick={() => setDlg({ k: 'drive' })}>Nowy ▸ Zamapowany dysk</Act>}
      {node === 'u.drives' && sel?.startsWith('d:') && <Act onClick={() => delDrive(Number(sel.slice(2)))}>Usuń</Act>}
      {selPol && (
        <>
          <div className="mmc-act-g sel">{selPol.name}</div>
          <Act onClick={() => setDlg({ k: 'pol', id: selPol.id })}>Edytuj</Act>
        </>
      )}
    </>
  )
  const polMenu = (p: PolDef): MenuItem[] => [{ label: 'Edytuj', bold: true, onClick: () => setDlg({ k: 'pol', id: p.id }) }, { label: 'Filtruj włączone', disabled: true }, { label: 'Opcje filtru...', onClick: () => {} }, { sep: true }, { label: 'Wszystkie zadania', sub: [{ label: 'Edytuj', onClick: () => setDlg({ k: 'pol', id: p.id }) }] }, { sep: true }, { label: 'Pomoc', onClick: () => {} }]
  const folderList = (
    <ListView
      cols={['Nazwa']}
      widths={[420]}
      rows={(node === 'root' ? EDITOR_TREE.filter((t) => t.depth === 1) : kids).map((k) => ({ key: k.id, icon: iconOf(k.id), cells: [k.label], menu: [] }))}
      sel={sel}
      onSel={setSel}
      onOpen={(k) => (setNode(k), setSel(null))}
      onBlankMenu={[]}
      empty="Brak elementów do wyświetlenia w tym widoku."
    />
  )
  const status = pols.length && !secNode ? `Liczba ustawień: ${pols.length}` : secNode ? '' : ''
  return (
    <Mmc
      title="Edytor zarządzania zasadami grupy"
      nodes={nodes}
      cur={node}
      onNode={(n) => {
        setNode(n)
        setSel(null)
      }}
      actions={actions}
      actionsPane={false}
      status={status}
      tools={[{ icon: <MiFilterIc />, title: 'Opcje filtru', onClick: () => {} }]}
      onProps={selPol ? () => setDlg({ k: 'pol', id: selPol.id }) : undefined}
    >
      <div className="mm-col gpe">
        {secNode && (
          <div style={{ flex: 1, minHeight: 0 }}>
            <SecTable node={node} scope={secScope} sel={sel} onSel={setSel} onOpen={(k) => setDlg({ k: 'pol', id: k })} />
          </div>
        )}
        {pols.length > 0 && !secNode && view === 'ext' && (
          <div className="gpe-desc-h top">
            <MiFolder /> {nodeLabel}
          </div>
        )}
        {pols.length > 0 && !secNode && (
          <div className="gpe-main">
            {view === 'ext' && (
              <div className="gpe-desc">
                {selPol ? (
                  <>
                    <b>{selPol.name}</b>
                    {selPol.supported && (
                      <p>
                        <b>Wymagania:</b>
                        <br />
                        {selPol.supported}
                      </p>
                    )}
                    <p>
                      <b>Opis:</b>
                      <br />
                      {selPol.desc}
                    </p>
                  </>
                ) : (
                  <p>Zaznacz element, aby wyświetlić jego opis.</p>
                )}
              </div>
            )}
            <div className="gpe-list">
              <ListView
                cols={['Ustawienie', 'Stan', 'Komentarz']}
                widths={[340, 120, 100]}
                rows={[
                  ...kids.map((k) => ({ key: `n:${k.id}`, icon: <MiFolder />, cells: [k.label, '', ''], menu: [] as MenuItem[] })),
                  ...pols.map((p) => ({ key: p.id, icon: <MiAdmPolicy />, cells: [p.name, polCell(p), 'Nie'], menu: polMenu(p) })),
                ]}
                sel={sel}
                onSel={setSel}
                onOpen={(k) => (k.startsWith('n:') ? (setNode(k.slice(2)), setSel(null)) : setDlg({ k: 'pol', id: k }))}
                onBlankMenu={[]}
              />
            </div>
          </div>
        )}
        {scriptKinds && (
          <div className="gpe-main">
            {view === 'ext' && (
              <div className="gpe-desc">
                <div className="gpe-desc-h">
                  <MiFolder /> {nodeLabel}
                </div>
                <p>
                  {sel ? (
                    <>
                      <b>{scriptKinds.find(([k]) => k === sel)?.[1]}</b>
                      <br />
                      Wyświetl <button className="svc-link" onClick={() => setDlg({ k: 'script', node, kind: sel })}>Właściwości</button>
                    </>
                  ) : (
                    'Zaznacz element, aby wyświetlić jego opis.'
                  )}
                </p>
              </div>
            )}
            <div className="gpe-list">
              <ListView
                cols={['Nazwa']}
                widths={[300]}
                rows={scriptKinds.map(([k, l]) => ({ key: k, icon: <MiPolicyDoc />, cells: [l], menu: [{ label: 'Właściwości', bold: true, onClick: () => setDlg({ k: 'script', node, kind: k }) }, { sep: true }, { label: 'Pomoc', onClick: () => {} }] }))}
                sel={sel}
                onSel={setSel}
                onOpen={(k) => setDlg({ k: 'script', node, kind: k })}
                onBlankMenu={[]}
              />
            </div>
          </div>
        )}
        {node === 'u.drives' && (
          <ListView
            cols={['Nazwa', 'Kolejność', 'Akcja', 'Ścieżka', 'Etykieta']}
            widths={[90, 80, 90, 220, 120]}
            rows={gpo.drives.map((d, i) => ({ key: `d:${i}`, icon: <MiDiskIc />, cells: [`${d.letter}:`, String(i + 1), { C: 'Utwórz', R: 'Zamień', U: 'Aktualizuj', D: 'Usuń' }[d.action], d.path, d.label], menu: [{ label: 'Właściwości', bold: true, onClick: () => {} }, { sep: true }, { label: 'Usuń', onClick: () => delDrive(i) }] }))}
            sel={sel}
            onSel={setSel}
            onOpen={() => {}}
            onBlankMenu={newMenu}
            empty="Brak elementów do wyświetlenia w tym widoku."
          />
        )}
        {!pols.length && !scriptKinds && !secNode && node !== 'u.drives' && folderList}
        {(pols.length > 0 || scriptKinds) && !secNode && (
          <div className="svc-tabs gpe-tabs">
            <button className={view === 'ext' ? 'on' : ''} onClick={() => setView('ext')}>
              Rozszerzony
            </button>
            <button className={view === 'std' ? 'on' : ''} onClick={() => setView('std')}>
              Standardowy
            </button>
          </div>
        )}
      </div>
      {dlg?.k === 'pol' && (polOf(dlg.id).sec ? <SecDialog def={polOf(dlg.id)} scope={secScope} onClose={() => setDlg(null)} /> : <PolDlg def={polOf(dlg.id)} siblings={POLICIES.filter((p) => p.node === polOf(dlg.id).node && !p.sec)} val={gpo.settings} onClose={() => setDlg(null)} set={set} open={(id) => setDlg({ k: 'pol', id })} />)}
      {dlg?.k === 'script' && <ScriptsDlg name={SCRIPT_KINDS[dlg.node].find(([k]) => k === dlg.kind)![1]} gpo={gpo} kind={dlg.kind} onClose={() => setDlg(null)} onOk={(list) => patch(gpo.id, (x) => ({ ...x, scripts: { ...x.scripts, [dlg.kind]: list } }))} />}
      {dlg?.k === 'drive' && <DriveDlg onClose={() => setDlg(null)} onOk={addDrive} />}
      {msg}
    </Mmc>
  )
}

// --- Szablony administracyjne: Nie skonfigurowano / Włączone / Wyłączone
function PolDlg({ def, siblings, val, onClose, set, open }: { def: PolDef; siblings: PolDef[]; val: Record<string, GpoVal>; onClose: () => void; set: (id: string, v: GpoVal | null) => void; open: (id: string) => void }) {
  const cur = val[def.id]
  const redir = def.id.startsWith('redir.')
  const [state, setState] = useState<'nc' | 'enabled' | 'disabled'>(cur?.state ?? 'nc')
  const [opts, setOpts] = useState<Record<string, string>>(() => ({ ...Object.fromEntries((def.opts ?? []).map((o) => [o.id, o.def ?? ''])), ...cur?.v }))
  const [dirty, setDirty] = useState(false)
  const apply = () => {
    set(def.id, state === 'nc' ? null : { state, v: state === 'enabled' && def.opts ? opts : undefined })
    setDirty(false)
  }
  const i = siblings.findIndex((p) => p.id === def.id)
  const nav = (d: number) => {
    apply()
    open(siblings[i + d].id)
  }
  const field = (o: Opt): ReactNode => (
    <div key={o.id} className="gpd-opt">
      <label htmlFor={`opt-${o.id}`}>{o.label}</label>
      {o.type === 'select' ? (
        <select id={`opt-${o.id}`} className="w-input" disabled={state !== 'enabled'} value={opts[o.id]} onChange={(e) => (setOpts({ ...opts, [o.id]: e.target.value }), setDirty(true))}>
          {o.choices!.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      ) : (
        <input id={`opt-${o.id}`} className="w-input" disabled={state !== 'enabled'} value={opts[o.id] ?? ''} onChange={(e) => (setOpts({ ...opts, [o.id]: e.target.value }), setDirty(true))} />
      )}
    </div>
  )
  const radio = (k: 'nc' | 'enabled' | 'disabled', l: string) => (
    <label className="w-radio mm-chk">
      <input type="radio" name="gps" checked={state === k} onChange={() => (setState(k), setDirty(true))} /> {l}
    </label>
  )
  if (redir)
    return (
      <Dlg title={`Właściwości: ${def.name}`} width={440} onEsc={onClose} onEnter={() => (apply(), onClose())} buttons={<><DBtn def onClick={() => (apply(), onClose())}>OK</DBtn><DBtn onClick={onClose}>Anuluj</DBtn><DBtn disabled={!dirty} onClick={apply}>Zastosuj</DBtn></>}>
        <div className="mm-page" style={{ minHeight: 0 }}>
          <div className="gpd-inl">
            <span>Ustawienie:</span>
            <select id="redir-mode" className="w-input" value={state === 'enabled' ? 'b' : 'n'} onChange={(e) => (setState(e.target.value === 'b' ? 'enabled' : 'nc'), setDirty(true))}>
              <option value="n">Nie skonfigurowano</option>
              <option value="b">Podstawowe — przekieruj folder wszystkich do tej samej lokalizacji</option>
            </select>
          </div>
          {def.opts && <fieldset className="mm-box" disabled={state !== 'enabled'}><legend>Lokalizacja folderu docelowego</legend>{def.opts.map(field)}</fieldset>}
          <p className="mm-note">{def.desc}</p>
        </div>
      </Dlg>
    )
  return (
    <Dlg title={def.name} width={680} help={false} onEsc={onClose} onEnter={() => (apply(), onClose())} className="gpd" buttons={<><DBtn def onClick={() => (apply(), onClose())}>OK</DBtn><DBtn onClick={onClose}>Anuluj</DBtn><DBtn disabled={!dirty} onClick={apply}>Zastosuj</DBtn></>}>
      <div className="gpd-top">
        <span className="gpd-name">
          <MiAdmPolicy /> {def.name}
        </span>
        <span className="mm-flex" />
        <DBtn disabled={i <= 0} onClick={() => nav(-1)}>
          Poprzednie ustawienie
        </DBtn>
        <DBtn disabled={i < 0 || i >= siblings.length - 1} onClick={() => nav(1)}>
          Następne ustawienie
        </DBtn>
      </div>
      <div className="gpd-mid">
        <div className="gpd-radios">
          {radio('nc', 'Nie skonfigurowano')}
          {radio('enabled', 'Włączone')}
          {radio('disabled', 'Wyłączone')}
        </div>
        <div className="gpd-right">
          <div className="gpd-inl">
            <span>Komentarz:</span>
            <textarea className="w-input" aria-label="Komentarz" rows={3} />
          </div>
          <div className="gpd-inl">
            <span>Obsługiwane w:</span>
            <textarea className="w-input" aria-label="Obsługiwane w" readOnly rows={2} value={def.supported ?? 'Co najmniej system Windows 2000'} />
          </div>
        </div>
      </div>
      <div className="gpd-panes">
        <div>
          <span>Opcje:</span>
          <div className="gpd-box">{def.opts ? <fieldset disabled={state !== 'enabled'}>{def.opts.map(field)}</fieldset> : null}</div>
        </div>
        <div>
          <span>Pomoc:</span>
          <div className="gpd-box gpd-help">{def.desc}</div>
        </div>
      </div>
    </Dlg>
  )
}

// --- Skrypty
function ScriptsDlg({ name, gpo, kind, onClose, onOk }: { name: string; gpo: Gpo; kind: string; onClose: () => void; onOk: (l: { name: string; params: string }[]) => void }) {
  const [list, setList] = useState(gpo.scripts[kind] ?? [])
  const [sel, setSel] = useState<number | null>(null)
  const [add, setAdd] = useState<{ i: number | null } | null>(null)
  return (
    <>
      <SvModal title={`Właściwości: ${name}`} wide buttons={<OkCancel onOk={() => (onOk(list), onClose())} onCancel={onClose} />}>
        <TabbedBody tabs={['Skrypty', 'Skrypty programu PowerShell']}>
          {(i) =>
            i === 1 ? (
              <p className="sv-sub">Skrypty programu PowerShell dla: {name}. Brak skryptów.</p>
            ) : (
              <div className="sv-2col">
                <div>
                  <p>Skrypty dla obiektu {gpo.name}:</p>
                  <table className="fw-table">
                    <thead>
                      <tr>
                        <th>Nazwa</th>
                        <th>Parametry</th>
                      </tr>
                    </thead>
                    <tbody>
                      {list.map((s, j) => (
                        <tr key={j} className={sel === j ? 'sel' : ''} onClick={() => setSel(j)}>
                          <td>{s.name}</td>
                          <td>{s.params}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="sv-btncol">
                  <Btn onClick={() => setAdd({ i: null })}>Dodaj...</Btn>
                  <Btn disabled={sel === null} onClick={() => setAdd({ i: sel })}>
                    Edytuj...
                  </Btn>
                  <Btn disabled={sel === null} onClick={() => (setList(list.filter((_, j) => j !== sel)), setSel(null))}>
                    Usuń
                  </Btn>
                  <Btn disabled>Pokaż pliki...</Btn>
                </div>
              </div>
            )
          }
        </TabbedBody>
      </SvModal>
      {add && <ScriptItem init={add.i === null ? undefined : list[add.i]} onClose={() => setAdd(null)} onOk={(s) => setList(add.i === null ? [...list, s] : list.map((x, j) => (j === add.i ? s : x)))} />}
    </>
  )
}
function ScriptItem({ init, onClose, onOk }: { init?: { name: string; params: string }; onClose: () => void; onOk: (s: { name: string; params: string }) => void }) {
  const [name, setName] = useState(init?.name ?? '')
  const [params, setParams] = useState(init?.params ?? '')
  return (
    <SvModal title={init ? 'Edytowanie skryptu' : 'Dodawanie skryptu'} buttons={<OkCancel onOk={() => name.trim() && (onOk({ name: name.trim(), params }), onClose())} onCancel={onClose} disabled={!name.trim()} />}>
      <p>Nazwa skryptu:</p>
      <div className="sv-fillrow">
        <input id="scr-name" className="w-input" autoFocus value={name} onChange={(e) => setName(e.target.value)} />
        <Btn disabled>Przeglądaj...</Btn>
      </div>
      <p>Parametry skryptu:</p>
      <input id="scr-params" className="w-input" value={params} onChange={(e) => setParams(e.target.value)} />
    </SvModal>
  )
}

// --- Preferencje: mapowanie dysku
const DRIVE_ACTIONS: [GpoDrive['action'], string][] = [['C', 'Utwórz'], ['R', 'Zamień'], ['U', 'Aktualizuj'], ['D', 'Usuń']]
const LETTERS = 'DEFGHIJKLMNOPQRSTUVWXYZ'.split('')
function DriveDlg({ onClose, onOk }: { onClose: () => void; onOk: (d: GpoDrive) => void }) {
  const [action, setAction] = useState<GpoDrive['action']>('C')
  const [path, setPath] = useState('')
  const [reconnect, setReconnect] = useState(false)
  const [label, setLabel] = useState('')
  const [first, setFirst] = useState(false)
  const [letter, setLetter] = useState('Z')
  const [err, setErr] = useState('')
  const ok = () => {
    if (!path.trim()) return setErr('Wprowadź lokalizację (ścieżkę UNC), np. \\\\serwer\\udział.')
    if (!path.trim().startsWith('\\\\')) return setErr('Lokalizacja musi być ścieżką UNC w formacie \\\\serwer\\udział.')
    onOk({ action, path: path.trim(), label, letter: first ? 'D' : letter, reconnect })
    onClose()
  }
  return (
    <SvModal title="Nowe właściwości dysku" wide buttons={<OkCancel onOk={ok} onCancel={onClose} />}>
      <TabbedBody tabs={['Ogólne', 'Typowe']}>
        {(i) =>
          i === 1 ? (
            <p className="sv-sub">Opcje typowe: Zatrzymaj przetwarzanie elementów w tym rozszerzeniu w razie wystąpienia błędu; Uruchom w kontekście zabezpieczeń zalogowanego użytkownika; Usuń ten element, jeśli nie jest już stosowany.</p>
          ) : (
            <>
              <Field label="Akcja:">
                <select id="drv-action" className="w-input" value={action} onChange={(e) => setAction(e.target.value as GpoDrive['action'])}>
                  {DRIVE_ACTIONS.map(([k, l]) => (
                    <option key={k} value={k}>
                      {l}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Lokalizacja:">
                <input id="drv-path" className="w-input" autoFocus value={path} onChange={(e) => setPath(e.target.value)} />
              </Field>
              <Chk on={reconnect} onChange={setReconnect}>
                Połącz ponownie
              </Chk>
              <Field label="Etykieta jako:">
                <input id="drv-label" className="w-input" value={label} onChange={(e) => setLabel(e.target.value)} />
              </Field>
              <Radio name="dl" on={first} onChange={() => setFirst(true)}>
                Użyj pierwszej dostępnej, zaczynając od: D
              </Radio>
              <Radio name="dl" on={!first} onChange={() => setFirst(false)}>
                Użyj:
              </Radio>
              <Sel id="drv-letter" value={letter} onChange={setLetter} options={LETTERS} />
              {err && <p className="sv-err">{err}</p>}
            </>
          )
        }
      </TabbedBody>
    </SvModal>
  )
}
