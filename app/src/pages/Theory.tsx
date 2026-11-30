import { Icon } from '../components/Icon'
import { Markdown, scrollToHeadingOnOpen } from '../components/Markdown'
import { useBank } from '../lib/bank'
import { useEffect, useState } from 'react'
import { CHEATS, loadText, useLocalizedMarkdown } from '../lib/content'
import { GENERATORS, type GenId } from '../lib/generators'
import { TOPIC_NAMES, useT } from '../lib/i18n'
import { useLang } from '../lib/store'
import { go } from '../router'
import { HOWTO } from '../sim/drills/docs'
import { DRILLS } from '../sim/drills'

type DocGroup = { id: string; ru: string; pl: string; test: (slug: string) => boolean; strip?: RegExp }
const DOC_GROUPS: DocGroup[] = [
  { id: 'start', ru: 'С чего начать', pl: 'Na początek', test: (s) => s === 'start' || s === 'bench' },
  { id: 'net', ru: 'Сеть: роутер, свитч, подсети', pl: 'Sieć: ruter, przełącznik, podsieci', test: (s) => /^(router|switch|draytek|subnets)/.test(s) },
  { id: 'linux', ru: 'Linux', pl: 'Linux', test: (s) => s.startsWith('linux-'), strip: /^Linux( Desktop)?:\s*/ },
  { id: 'win', ru: 'Windows 11', pl: 'Windows 11', test: (s) => s.startsWith('windows-'), strip: /^Windows:\s*/ },
  { id: 'srv', ru: 'Windows Server', pl: 'Windows Server', test: (s) => s.startsWith('winserver-'), strip: /^Windows Server:\s*/ },
  { id: 'hw', ru: 'Железо и смета', pl: 'Sprzęt i kosztorys', test: (s) => s === 'hardware-ident' || s === 'kosztorys' },
]

type SearchItem = { title: string; sub: string; to: string; text: string }

/** Title + headings of every note, doc and cheat sheet, loaded once when the search is first used. */
function useSearchIndex(enabled: boolean, lang: 'ru' | 'pl') {
  const [items, setItems] = useState<SearchItem[] | null>(null)
  useEffect(() => {
    if (!enabled || items) return
    let alive = true
    const pl = lang === 'pl'
    const src: { title: string; to: string; path: string }[] = [
      ...Object.keys(TOPIC_NAMES)
        .filter((id) => id !== 'other')
        .map((id) => ({ title: TOPIC_NAMES[id][lang], to: `/notes/${id}`, path: `content/notes/${id}.md` })),
      ...HOWTO.map((d) => ({ title: pl ? d.pl : d.ru, to: `/${d.to}`, path: `content/howto/${d.to.replace('doc/', '')}.md` })),
      ...CHEATS.map((c) => ({ title: c[lang], to: `/practice/${c.slug}`, path: `content/practice/${c.slug}.md` })),
    ]
    Promise.all(
      src.map((x) =>
        loadText(x.path)
          .then((md) => {
            const heads = md
              .split('\n')
              .filter((l) => /^#{2,3} /.test(l))
              .map((l) => l.replace(/^#+\s*/, '').replace(/[`*]/g, ''))
            return [{ title: x.title, sub: '', to: x.to, text: x.title.toLowerCase() }, ...heads.map((h) => ({ title: h, sub: x.title, to: x.to, text: h.toLowerCase() }))]
          })
          .catch(() => [{ title: x.title, sub: '', to: x.to, text: x.title.toLowerCase() }]),
      ),
    ).then((r) => alive && setItems(r.flat()))
    return () => {
      alive = false
    }
  }, [enabled, items, lang])
  return items
}

function TheorySearch({ ru, lang }: { ru: boolean; lang: 'ru' | 'pl' }) {
  const [q, setQ] = useState('')
  const [used, setUsed] = useState(false)
  const items = useSearchIndex(used, lang)
  const words = q.toLowerCase().split(/\s+/).filter(Boolean)
  const hits = words.length && items ? items.filter((i) => words.every((w) => i.text.includes(w))).slice(0, 30) : []
  return (
    <div className="th-search">
      <input
        type="search"
        className="search-input"
        placeholder={ru ? 'Поиск: VLAN, chmod, DHCP, маска…' : 'Szukaj: VLAN, chmod, DHCP, maska…'}
        aria-label={ru ? 'Поиск по теории' : 'Szukaj w teorii'}
        value={q}
        onFocus={() => setUsed(true)}
        onChange={(e) => setQ(e.target.value)}
      />
      {words.length > 0 && (
        <div className="list card flush search-hits">
          {!items && <p className="hint pad">{ru ? 'Загрузка…' : 'Ładowanie…'}</p>}
          {items && hits.length === 0 && <p className="hint pad">{ru ? 'Ничего не найдено.' : 'Nic nie znaleziono.'}</p>}
          {hits.map((h, i) => (
            <button
              key={h.to + h.title + i}
              className="list-row"
              onClick={() => {
                if (h.sub) scrollToHeadingOnOpen(h.title)
                go(h.to)
              }}
            >
              <span className="lr-main">
                <span className="lr-title">{h.title}</span>
                {h.sub && <span className="lr-sub">{h.sub}</span>}
              </span>
              <Icon name="chevron" size={18} />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function Row({ title, sub, onClick }: { title: string; sub?: string; onClick: () => void }) {
  return (
    <button className="list-row" onClick={onClick}>
      <span className="lr-main">
        <span className="lr-title">{title}</span>
        {sub && <span className="lr-sub">{sub}</span>}
      </span>
      <Icon name="chevron" size={18} />
    </button>
  )
}

export function Theory() {
  const t = useT()
  const lang = useLang()
  const ru = lang === 'ru'
  const bank = useBank()
  const topics = Object.keys(TOPIC_NAMES)
    .filter((id) => id !== 'other')
    .map((id) => ({ id, n: bank ? bank.filter((q) => q.topics.includes(id)).length : 0 }))
    .sort((a, b) => b.n - a.n)
  return (
    <div className="page theory">
      <h1>{t('theory')}</h1>
      <TheorySearch ru={ru} lang={lang} />

      <h2 className="sec">{ru ? 'Конспекты' : 'Notatki'}</h2>
      <p className="hint sec-hint">{ru ? 'Темы письменного экзамена: объяснение простыми словами, примеры, ловушки, «Проверь себя».' : 'Tematy części pisemnej: wyjaśnienia, przykłady, pułapki, sprawdzian.'}</p>
      <div className="list card flush">
        {topics.map(({ id, n }) => (
          <Row key={id} title={TOPIC_NAMES[id][lang]} sub={n > 0 ? `${n} ${ru ? 'вопросов в базе' : 'pytań w bazie'}` : undefined} onClick={() => go(`/notes/${id}`)} />
        ))}
      </div>

      <h2 className="sec">{ru ? 'Инструкции к практике' : 'Instrukcje do praktyki'}</h2>
      <p className="hint sec-hint">{ru ? 'Пошагово: какие окна и команды, что значит каждое поле и каждая буква. На них ведут подсказки в заданиях.' : 'Krok po kroku: okna, polecenia, znaczenie każdego pola.'}</p>
      <div className="doc-groups">
        {DOC_GROUPS.map((g) => {
          const docs = HOWTO.filter((d) => g.test(d.to.replace('doc/', '')))
          return (
            <details key={g.id} className="card flush doc-group" open={g.id === 'start'}>
              <summary>
                <span className="dg-title">{ru ? g.ru : g.pl}</span>
                <span className="dg-count">{docs.length}</span>
              </summary>
              <div className="list">
                {docs.map((d) => {
                  const title = ru ? d.ru : d.pl
                  return <Row key={d.to} title={g.strip ? title.replace(g.strip, '') : title} onClick={() => go(`/${d.to}`)} />
                })}
              </div>
            </details>
          )
        })}
      </div>

      <h2 className="sec">{t('cheatSheets')}</h2>
      <div className="list card flush">
        {CHEATS.map((c) => (
          <Row key={c.slug} title={c[lang]} onClick={() => go(`/practice/${c.slug}`)} />
        ))}
      </div>

      <h2 className="sec">{ru ? 'Тренажёры и справочники' : 'Trenażery i słowniki'}</h2>
      <div className="list card flush">
        <Row title={t('commands')} sub={t('commandsHint')} onClick={() => go('/commands')} />
        <Row title={t('glossary')} sub={t('glossaryHint')} onClick={() => go('/glossary')} />
        {(Object.keys(GENERATORS) as GenId[]).map((id) => (
          <Row key={id} title={GENERATORS[id][lang]} sub={GENERATORS[id].sample} onClick={() => go(`/gen/${id}`)} />
        ))}
      </div>

      <h2 className="sec">{ru ? 'Материалы школы (ZSE Жешув)' : 'Materiały szkoły (ZSE Rzeszów)'}</h2>
      <p className="hint sec-hint">
        {ru
          ? 'Публичные упражнения вашей школы — пошаговые инструкции со скриншотами польского интерфейса. Ссылки открываются на сайте школы.'
          : 'Publiczne ćwiczenia pracowni — krok po kroku, ze zrzutami ekranu.'}
      </p>
      <div className="list card flush">
        {[
          ['https://zse.rzeszow.pl/windows/lista-cwiczen', 'Windows Server 2022 / 2019', ru ? 'AD, DHCP, DNS, pliki, IIS, FTP, GPO' : 'AD, DHCP, DNS, pliki, IIS, FTP, GPO'],
          ['https://zse.rzeszow.pl/ubuntu/lista-cwiczen', 'Ubuntu Server 24.04 / 20.04', 'netplan, DHCP, DNS, Samba, FTP, SSH'],
          ['https://zse.rzeszow.pl/psk/lista-cwiczen', ru ? 'Pracownia sieci (PSK): switch, VLAN, router' : 'Pracownia sieci (PSK): przełącznik, VLAN, ruter', ru ? 'switch, VLAN, trunk, router, Wi-Fi' : 'przełącznik, VLAN, trunk, ruter, Wi-Fi'],
          ['https://zse.rzeszow.pl/sieci/materialy', 'Sieci komputerowe', ru ? 'теория: OSI, TCP/IP, адресация, подсети' : 'teoria: OSI, TCP/IP, adresacja, podsieci'],
        ].map(([href, title, sub]) => (
          <a key={href} className="list-row" href={href} target="_blank" rel="noreferrer noopener">
            <span className="lr-main">
              <span className="lr-title">{title}</span>
              <span className="lr-sub">{sub}</span>
            </span>
            <Icon name="chevron" size={18} />
          </a>
        ))}
      </div>
    </div>
  )
}

/** A page of our practical documentation (public/content/howto). */
export function Doc({ slug }: { slug: string }) {
  const lang = useLang()
  const [text, err] = useLocalizedMarkdown(`content/howto/${slug}.md`, lang === 'pl')
  const drills = DRILLS.filter((d) => d.docs.some((x) => x.to === `doc/${slug}`))
  return (
    <div className="page reading">
      <button className="back-link" onClick={() => history.length > 1 ? history.back() : go('/topics')}>
        <Icon name="back" size={18} /> {lang === 'ru' ? 'Назад' : 'Wróć'}
      </button>
      {err && <p className="hint">{lang === 'ru' ? 'Страница не найдена.' : 'Nie znaleziono.'}</p>}
      {!text && !err && <p className="hint">…</p>}
      {text && <Markdown text={text} />}
      {drills.length > 0 && (
        <section className="doc-drills">
          <h2>{lang === 'ru' ? 'Потренироваться' : 'Ćwiczenia'}</h2>
          <div className="list card flush">
            {drills.map((d) => (
              <button key={d.id} className="list-row" onClick={() => go(`/drill/${d.id}`)}>
                <span className="lr-main">
                  <span className="lr-title">{lang === 'ru' ? d.title_ru : d.title_pl}</span>
                  <span className="lr-sub">{d.goal_ru}</span>
                </span>
                <Icon name="chevron" size={18} />
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

export function Note({ id }: { id: string }) {
  const t = useT()
  const lang = useLang()
  const [text, err] = useLocalizedMarkdown(`content/notes/${id}.md`, lang === 'pl')
  return (
    <div className="page reading">
      <button className="back-link" onClick={() => go('/topics')}>
        <Icon name="back" size={18} /> {t('theory')}
      </button>
      {err && <p className="hint">{t('comingSoon')}</p>}
      {!text && !err && <p className="hint">{t('loading')}</p>}
      {text && <Markdown text={text} />}
      {TOPIC_NAMES[id] && (
        <button className="btn primary btn-wide" onClick={() => go(`/learn/${id}`)}>
          {t('learnTopic')}: {TOPIC_NAMES[id][lang]}
        </button>
      )}
    </div>
  )
}
