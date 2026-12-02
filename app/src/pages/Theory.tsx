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
import type { DrillTopic } from '../sim/drills/kit'
import { NotFound } from '../components/NotFound'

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

type Area = {
  id: string
  ru: string
  pl: string
  sub_ru: string
  sub_pl: string
  notes: string[]
  docs: (slug: string) => boolean
  strip?: RegExp
  cheats: string[]
  drills: DrillTopic[]
}
const AREAS: Area[] = [
  { id: 'exam', ru: 'Как сдать экзамен', pl: 'Jak zdać egzamin', sub_ru: 'как устроен, баллы, 150 минут', sub_pl: 'budowa, punkty, 150 minut', notes: [], docs: (s) => s === 'start', cheats: ['cheat-exam-strategy', 'cheat-frequency'], drills: [] },
  { id: 'net', ru: 'Сеть и адресация', pl: 'Sieć i adresacja', sub_ru: 'IP, маски, подсети, OSI, кабели', sub_pl: 'IP, maski, podsieci, OSI, kable', notes: ['addressing', 'protocols', 'netdevices', 'cabling'], docs: (s) => s === 'subnets' || s === 'bench', cheats: [], drills: ['net'] },
  { id: 'devices', ru: 'Роутер и свитч', pl: 'Ruter i przełącznik', sub_ru: 'WAN, LAN, DHCP, Wi‑Fi, VLAN', sub_pl: 'WAN, LAN, DHCP, Wi‑Fi, VLAN', notes: [], docs: (s) => /^(router|switch|draytek)/.test(s), cheats: ['cheat-router-switch'], drills: ['router', 'switch'] },
  { id: 'linux', ru: 'Linux', pl: 'Linux', sub_ru: 'пользователи, права, сеть, службы', sub_pl: 'konta, uprawnienia, sieć, usługi', notes: ['linux'], docs: (s) => s.startsWith('linux-'), strip: /^Linux( Desktop)?:\s*/, cheats: ['cheat-linux-server'], drills: ['linux'] },
  { id: 'windows', ru: 'Windows', pl: 'Windows', sub_ru: 'сеть, пользователи, .bat, брандмауэр', sub_pl: 'sieć, konta, .bat, zapora', notes: ['windows'], docs: (s) => s.startsWith('windows-'), strip: /^Windows:\s*/, cheats: ['cheat-windows-client'], drills: ['windows'] },
  { id: 'winserver', ru: 'Windows Server', pl: 'Windows Server', sub_ru: 'роли, AD, DHCP, DNS, GPO, IIS', sub_pl: 'role, AD, DHCP, DNS, GPO, IIS', notes: ['winserver'], docs: (s) => s.startsWith('winserver-'), strip: /^Windows Server:\s*/, cheats: ['cheat-windows-server'], drills: ['winserver'] },
  { id: 'hardware', ru: 'Железо и смета', pl: 'Sprzęt i kosztorys', sub_ru: 'компьютер, периферия, принтеры', sub_pl: 'komputer, peryferia, drukarki', notes: ['hardware', 'peripherals', 'printers'], docs: (s) => s === 'hardware-ident' || s === 'kosztorys', cheats: ['cheat-hardware-cabling'], drills: [] },
  { id: 'other', ru: 'Безопасность, право, основы', pl: 'Bezpieczeństwo, prawo, podstawy', sub_ru: 'BHP, лицензии, системы счисления, английский', sub_pl: 'BHP, licencje, systemy liczbowe, angielski', notes: ['security', 'law_bhp', 'basics', 'english'], docs: () => false, cheats: [], drills: [] },
]

export function Theory() {
  const t = useT()
  const lang = useLang()
  const ru = lang === 'ru'
  return (
    <div className="page theory">
      <h1>{t('theory')}</h1>
      <p className="hint sec-hint">{ru ? 'Выбери тему. Внутри: объяснение, пошаговые инструкции к практике, шпаргалка и проверка себя.' : 'Wybierz temat: wyjaśnienia, instrukcje, ściąga i sprawdzian.'}</p>
      <TheorySearch ru={ru} lang={lang} />
      <div className="area-grid">
        {AREAS.map((a) => (
          <button key={a.id} className="area-card" onClick={() => go(`/area/${a.id}`)}>
            <span className="area-title">{ru ? a.ru : a.pl}</span>
            <span className="area-sub">{ru ? a.sub_ru : a.sub_pl}</span>
          </button>
        ))}
      </div>

      <details className="card flush doc-group more-tools">
        <summary>
          <span className="dg-title">{ru ? 'Инструменты: словарь, команды, калькуляторы' : 'Narzędzia: słowniczek, polecenia, kalkulatory'}</span>
        </summary>
        <div className="list">
          <Row title={t('glossary')} sub={t('glossaryHint')} onClick={() => go('/glossary')} />
          <Row title={t('commands')} sub={t('commandsHint')} onClick={() => go('/commands')} />
          {(Object.keys(GENERATORS) as GenId[]).map((id) => (
            <Row key={id} title={GENERATORS[id][lang]} sub={GENERATORS[id].sample} onClick={() => go(`/gen/${id}`)} />
          ))}
          {SCHOOL.map(([href, title, sub]) => (
            <a key={href} className="list-row" href={href} target="_blank" rel="noreferrer noopener">
              <span className="lr-main">
                <span className="lr-title">{title}</span>
                <span className="lr-sub">{ru ? 'сайт школы ZSE · ' : 'strona szkoły · '}{sub}</span>
              </span>
              <Icon name="chevron" size={18} />
            </a>
          ))}
        </div>
      </details>
    </div>
  )
}

const SCHOOL: [string, string, string][] = [
  ['https://zse.rzeszow.pl/windows/lista-cwiczen', 'Windows Server 2022 / 2019', 'AD, DHCP, DNS, IIS, FTP, GPO'],
  ['https://zse.rzeszow.pl/ubuntu/lista-cwiczen', 'Ubuntu Server 24.04 / 20.04', 'netplan, DHCP, DNS, Samba, FTP, SSH'],
  ['https://zse.rzeszow.pl/psk/lista-cwiczen', 'Pracownia sieci (PSK)', 'switch, VLAN, router, Wi-Fi'],
  ['https://zse.rzeszow.pl/sieci/materialy', 'Sieci komputerowe', 'OSI, TCP/IP, adresacja'],
]

/** One theory area: read → how-to → cheat sheet → check yourself. */
export function AreaPage({ id }: { id: string }) {
  const lang = useLang()
  const ru = lang === 'ru'
  const bank = useBank()
  const a = AREAS.find((x) => x.id === id)
  if (!a) return <NotFound back="/topics" />
  const docs = HOWTO.filter((d) => a.docs(d.to.replace('doc/', '')))
  const drills = DRILLS.filter((d) => a.drills.includes(d.topic))
  const qn = (topic: string) => (bank ? bank.filter((q) => q.topics.includes(topic)).length : 0)
  return (
    <div className="page theory">
      <button className="back-link" onClick={() => go('/topics')}>
        <Icon name="back" size={18} /> {ru ? 'Теория' : 'Teoria'}
      </button>
      <h1>{ru ? a.ru : a.pl}</h1>

      {a.notes.length > 0 && (
        <>
          <h2 className="sec">
            <span className="sec-n">1</span>
            {ru ? 'Прочитать и понять' : 'Przeczytaj i zrozum'}
          </h2>
          <div className="list card flush">
            {a.notes.map((n) => (
              <Row key={n} title={TOPIC_NAMES[n]?.[lang] ?? n} sub={ru ? 'конспект: простыми словами, примеры, ловушки' : 'notatka: wyjaśnienia, przykłady, pułapki'} onClick={() => go(`/notes/${n}`)} />
            ))}
          </div>
        </>
      )}

      {docs.length > 0 && (
        <>
          <h2 className="sec">
            <span className="sec-n">{a.notes.length ? 2 : 1}</span>
            {ru ? 'Как сделать на практике' : 'Jak to zrobić w praktyce'}
          </h2>
          <div className="list card flush">
            {docs.map((d) => {
              const title = ru ? d.ru : d.pl
              const t2 = a.strip ? title.replace(a.strip, '') : title
              return <Row key={d.to} title={t2.charAt(0).toUpperCase() + t2.slice(1)} onClick={() => go(`/${d.to}`)} />
            })}
          </div>
        </>
      )}

      {a.cheats.length > 0 && (
        <>
          <h2 className="sec">{ru ? 'Шпаргалка' : 'Ściąga'}</h2>
          <div className="list card flush">
            {CHEATS.filter((c) => a.cheats.includes(c.slug)).map((c) => (
              <Row key={c.slug} title={c[lang]} onClick={() => go(`/practice/${c.slug}`)} />
            ))}
          </div>
        </>
      )}

      {(a.notes.length > 0 || drills.length > 0) && (
        <>
          <h2 className="sec">{ru ? 'Проверь себя' : 'Sprawdź się'}</h2>
          <div className="list card flush">
            {a.notes.map((n) =>
              qn(n) ? <Row key={n} title={`${ru ? 'Вопросы теста' : 'Pytania testu'}: ${TOPIC_NAMES[n]?.[lang] ?? n}`} sub={`${qn(n)} ${ru ? 'вопросов из экзаменов CKE' : 'pytań z egzaminów CKE'}`} onClick={() => go(`/learn/${n}`)} /> : null,
            )}
            {drills.length > 0 && (
              <Row
                title={ru ? `Задания на симуляторе (${drills.length})` : `Zadania na symulatorze (${drills.length})`}
                sub={ru ? 'по 10–25 минут, с автопроверкой' : '10–25 minut, z oceną'}
                onClick={() => go('/drills')}
              />
            )}
          </div>
        </>
      )}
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
