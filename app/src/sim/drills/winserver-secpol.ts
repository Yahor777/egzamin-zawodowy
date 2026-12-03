// Windows Server drills on security policy and roaming profiles (bench: switch + Windows Server 2022 DC + Windows 11
// joined to the domain), modelled on the CKE sheets 2024-01-02, 2025-06-03/04/05/07, 2026-06-08 (secpol / GPO
// password and lockout policy, Ctrl+Alt+Del, logon notice, logon auditing) and 2024-06-03, 2025-06-01/02/04/08,
// 2026-06-10 (profile$ share + roaming profile + sign-in at the station).
// ws-secpol: GPO with the password and lockout policy for the whole domain + local policy of the station + a real lockout.
// ws-roaming: profile$ share, Ścieżka profilu for two users, sign-in/sign-out at the station → <login>.V6 on the server.
// Reference solutions: solutions-secpol.ts.
import { D } from './docs'
import { SW_PORTS, ck, pcHist, task, type DrillDef } from './kit'
import type { LabSave } from '../labs/ctx'
import type { LabCtx } from '../labs/labs'
import { gpoOf } from '../pc/gpo'
import { isDir, readFile } from '../pc/fs'
import { adOf } from '../pc/server'
import { effSec, lockPolicyOf, pwPolicyOf } from '../pc/secpol'
import { expandUser } from '../pc/profiles'
import { EVERYONE, ntfsBits, tokenFor, userShares, WR } from '../pc/smb'
import { addAdUser, addOu, joinClient, promote, setStaticIp } from './srvkit'

const X = (r: { int: (a: number, b: number) => number }) => r.int(2, 19)
const BENCH_PORTS = { switch: SW_PORTS, server: ['eth0'], pc: ['eth0'] }
const CABLES: LabSave['links'] = [['server:eth0', 'switch:1'], ['pc:eth0', 'switch:2']]
const NAMES: [string, string][] = [['Jan', 'Kowalski'], ['Anna', 'Nowak'], ['Piotr', 'Wiśniewski'], ['Ewa', 'Lewandowska'], ['Marek', 'Zieliński'], ['Zofia', 'Kamińska']]
const ascii = (s: string) => s.toLowerCase().replace(/ś/g, 's').replace(/ń/g, 'n').replace(/ł/g, 'l').replace(/ó/g, 'o').replace(/ą/g, 'a').replace(/ę/g, 'e').replace(/ż|ź/g, 'z').replace(/ć/g, 'c')
export const SRV_HOST = 'WIN-7QK2L9M4P0D'

/** DC + users in an OU + a Windows 11 station joined to the domain (not signed in) */
export function secBench(s: LabSave, o: { X: number; domain: string; ou: string; users: [string, string, string][]; pw: string }): LabSave {
  const ip = `192.168.${o.X}.1`
  s.links = CABLES.map((l) => [...l] as [string, string])
  s.server = promote(setStaticIp(s.server!, ip, '255.255.255.0', '', ip), o.domain)
  s.server = addOu(s.server, o.ou)
  for (const [logon, first, last] of o.users) s.server = addAdUser(s.server, { logon, first, last, password: o.pw, ou: o.ou })
  s.pc = setStaticIp(s.pc!, `192.168.${o.X}.20`, '255.255.255.0', '', ip)
  const err = joinClient({ s, lab: { devices: {} } }, 'pc', o.domain, 'Administrator', 'ZAQ!2wsx')
  if (err) throw new Error(err)
  return s
}

const users2 = (r: { some: <T>(a: readonly T[], k: number) => T[] }): [string, string, string][] => r.some(NAMES, 2).map(([f, l]) => [ascii(`${f[0]}${l}`), f, l])
const num = (c: LabCtx, gpoName: string, id: string) => {
  const g = c.server ? gpoOf(c.server).gpos.find((x) => x.name === gpoName) : undefined
  const v = g?.settings[id]
  return v?.state === 'enabled' && v.v?.n !== undefined ? Number(v.v.n) : null
}

export const WS_SECPOL_DRILLS: DrillDef[] = [
  // ------------------------------------------------------------------ password / lockout policy, local policy
  {
    id: 'ws-secpol',
    topic: 'winserver',
    title_ru: 'Windows Server: политика паролей и блокировки (GPO домена) + secpol.msc на станции — проверка блокировкой',
    title_pl: 'Windows Server: zasady haseł i blokady konta, zasady zabezpieczeń lokalnych',
    goal_ru: 'Создать GPO с политикой паролей и блокировки и связать его с корнем домена так, чтобы он действительно действовал; на Windows 11 в secpol.msc включить Ctrl+Alt+Del, текст при входе и аудит входа; убедиться, что после N неверных паролей учётка блокируется.',
    goal_pl: 'Utwórz obiekt GPO z zasadami haseł i blokady konta i połącz go z domeną tak, aby rzeczywiście obowiązywał; na stacji Windows 11 w Zasadach zabezpieczeń lokalnych włącz wymóg Ctrl+Alt+Del, komunikat przy logowaniu i inspekcję logowania; sprawdź, że po N błędnych hasłach konto zostaje zablokowane.',
    minutes: 30,
    docs: [D.winserverSecpol, D.winserverGpo, D.winserverDomain],
    params: (r) => ({
      X: X(r),
      dom: r.pick(['szkola', 'firma', 'egzamin']),
      ou: r.pick(['Uczniowie', 'Pracownicy', 'Kadry']),
      users: users2(r),
      pw: r.pick(['Start#1234', 'Haslo!2027', 'Egzamin$12']),
      gpo: r.pick(['bezpieczna_szkola', 'polityka_hasel', 'zasady_kont']),
      minlen: r.pick([8, 9, 10]),
      thr: r.pick([3, 4, 5]),
      dur: r.pick([10, 15, 20]),
      msg: r.pick(['Uwaga! Logujesz się do komputera egzaminacyjnego!', 'Witamy na egzaminie', 'Dostęp tylko dla uprawnionych użytkowników']),
    }),
    build: (pp) => {
      const p = pp as { X: number; dom: string; ou: string; users: [string, string, string][]; pw: string; gpo: string; minlen: number; thr: number; dur: number; msg: string }
      const dom = `${p.dom}${p.X}.local`
      const nb = `${p.dom}${p.X}`.toUpperCase()
      const [[l1, f1, n1]] = p.users
      const gpo = (c: LabCtx) => (c.server ? gpoOf(c.server).gpos.find((x) => x.name === p.gpo) : undefined)
      const u1 = (c: LabCtx) => (c.server ? adOf(c.server).users.find((u) => u.logon === l1) : undefined)
      return {
        devices: { switch: {}, server: {}, pc: {} },
        ports: BENCH_PORTS,
        intro_pl: [
          `Domena ${dom} jest gotowa: serwer 192.168.${p.X}.1/24 jest kontrolerem domeny, stacja Windows 11 (192.168.${p.X}.20) jest dołączona do domeny. W jednostce ${p.ou} jest konto ${f1} ${n1} (${nb}\\${l1}), hasło ${p.pw}. Konto Administrator: hasło ZAQ!2wsx (serwer i stacja).`,
        ],
        prepare: (s) => secBench(s, { X: p.X, domain: dom, ou: p.ou, users: p.users, pw: p.pw }),
        tasks: [
          task('gpo', 'server', 'Serwer: zasady haseł i blokady konta dla domeny', [
            `utwórz obiekt zasad grupy o nazwie ${p.gpo} i połącz go z korzeniem domeny ${dom}`,
            `w obiekcie zdefiniuj zasady haseł: minimalna długość hasła ${p.minlen} znaków, hasło musi spełniać wymagania co do złożoności`,
            `w obiekcie zdefiniuj blokadę konta: po ${p.thr} nieudanych próbach logowania konto zostaje zablokowane na ${p.dur} minut`,
            'zadbaj, aby zasady obiektu rzeczywiście obowiązywały w domenie (kolejność łączy względem Default Domain Policy)',
          ], [
            ck('gpo', `GPO ${p.gpo} создан`, 'obiekt GPO', (c) => !!gpo(c)),
            ck('link', `GPO ${p.gpo} связан с доменом (включён)`, 'połączenie z domeną', (c) => !!gpo(c) && !!c.server && gpoOf(c.server).links.some((l) => l.gpo === gpo(c)!.id && l.target === 'domain' && l.enabled)),
            ck('minlen', `В GPO: Minimalna długość hasła = ${p.minlen}`, 'minimalna długość hasła', (c) => num(c, p.gpo, 'pw.minlen') === p.minlen),
            ck('complex', 'В GPO: Hasło musi spełniać wymagania co do złożoności = Włączony', 'złożoność haseł', (c) => gpo(c)?.settings['pw.complex']?.state === 'enabled'),
            ck('thr', `В GPO: Próg blokady konta = ${p.thr}`, 'próg blokady', (c) => num(c, p.gpo, 'lock.threshold') === p.thr),
            ck('dur', `В GPO: Czas trwania blokady konta = ${p.dur} min (Wyzeruj licznik ≤ ${p.dur})`, 'czas blokady', (c) => num(c, p.gpo, 'lock.duration') === p.dur && (num(c, p.gpo, 'lock.reset') ?? 999) <= p.dur),
            ck('eff', `Политика реально действует в домене (длина ${p.minlen}, порог ${p.thr}) — Default Domain Policy её не перекрывает`, 'zasady obowiązują', (c) => !!c.server && pwPolicyOf(c.server).minlen === p.minlen && lockPolicyOf(c.server).threshold === p.thr),
          ], `gpmc.msc → Las → Domeny → ПКМ на домене ${dom} → «Utwórz obiekt zasad grupy w tej domenie i umieść tu link…» → имя ${p.gpo} → ПКМ → Edytuj → Konfiguracja komputera → Zasady → Ustawienia systemu Windows → Ustawienia zabezpieczeń → Zasady konta → Zasady haseł / Zasady blokady konta (флажок «Zdefiniuj to ustawienie zasad»). После ввода порога Windows сам предложит 30/30 мин — исправь длительность на ${p.dur}. Важно: новое связывание получает «Kolejność łączy» 2, а Default Domain Policy (1) задаёт те же параметры и побеждает. Выдели свой GPO на вкладке «Połączone obiekty zasad grupy» → «Przenieś łącze na górę» (или включи «Wymuszone»). Проверка: net accounts на сервере.`, `gpmc.msc → Las → Domeny → PPM na domenie ${dom} → „Utwórz obiekt zasad grupy w tej domenie i umieść tu link…” → nazwa ${p.gpo} → PPM → Edytuj → Konfiguracja komputera → Zasady → Ustawienia systemu Windows → Ustawienia zabezpieczeń → Zasady konta → Zasady haseł / Zasady blokady konta (pole „Zdefiniuj to ustawienie zasad”). Po wpisaniu progu Windows zaproponuje 30/30 min — popraw czas trwania na ${p.dur}. Ważne: nowe łącze dostaje „Kolejność łączy” 2, a Default Domain Policy (1) definiuje te same ustawienia i wygrywa. Zaznacz swój GPO na karcie „Połączone obiekty zasad grupy” → „Przenieś łącze na górę” (albo „Wymuszone”). Sprawdzenie: net accounts na serwerze.`),
          task('local', 'pc', 'Stacja: zasady zabezpieczeń lokalnych', [
            'na stacji (konto Administrator) w Zasadach zabezpieczeń lokalnych włącz wymaganie logowania przez naciśnięcie klawiszy CTRL+ALT+DEL',
            `ustaw tekst komunikatu dla użytkowników próbujących się zalogować na: „${p.msg}”, tytuł komunikatu: „Egzamin ${p.X}”`,
            'włącz rejestrowanie udanych i nieudanych zdarzeń logowania użytkowników (inspekcja zdarzeń logowania: Sukces i Niepowodzenie)',
            'odśwież zasady grupy na stacji (gpupdate /force) i sprawdź poleceniem net accounts, że obowiązują zasady domeny',
          ], [
            ck('cad', 'Logowanie interakcyjne: Nie wymagaj naciśnięcia klawiszy CTRL+ALT+DEL = Wyłączony', 'Ctrl+Alt+Del', (c) => !!c.pc && effSec(c.pc, 'opt.nocad')?.state === 'disabled'),
            ck('msg', `Текст сообщения: «${p.msg}»`, 'tekst komunikatu', (c) => !!c.pc && (effSec(c.pc, 'opt.msgtext')?.v?.t ?? '').trim() === p.msg),
            ck('title', `Заголовок сообщения: «Egzamin ${p.X}»`, 'tytuł komunikatu', (c) => !!c.pc && (effSec(c.pc, 'opt.msgtitle')?.v?.t ?? '').trim() === `Egzamin ${p.X}`),
            ck('audit', 'Przeprowadź inspekcję zdarzeń logowania = Sukces, Niepowodzenie', 'inspekcja logowania', (c) => !!c.pc && effSec(c.pc, 'audit.logon')?.v?.s === '1' && effSec(c.pc, 'audit.logon')?.v?.f === '1'),
            ck('gpupdate', 'На станции выполнены gpupdate /force и net accounts', 'gpupdate i net accounts', (c) => pcHist(c, /^gpupdate(\s|$)/i) && pcHist(c, /^net accounts\s*$/i)),
            ck('applied', `Станция получила политику домена (порог блокировки ${p.thr})`, 'zasady domeny na stacji', (c) => !!c.pc && lockPolicyOf(c.pc).threshold === p.thr),
          ], 'Win+R → secpol.msc → Zasady lokalne → Opcje zabezpieczeń: «Logowanie interakcyjne: Nie wymagaj naciśnięcia klawiszy CTRL+ALT+DEL» → Wyłączony (именно «Wyłączony» — это и есть требование нажать Ctrl+Alt+Del); «…Tekst komunikatu…» и «…Tytuł komunikatu…». Zasady lokalne → Zasady inspekcji → «Przeprowadź inspekcję zdarzeń logowania» → флажки Sukces и Niepowodzenie. Потом cmd: gpupdate /force, net accounts (порог блокировки должен быть из GPO домена).', 'Win+R → secpol.msc → Zasady lokalne → Opcje zabezpieczeń: „Logowanie interakcyjne: Nie wymagaj naciśnięcia klawiszy CTRL+ALT+DEL” → Wyłączony (właśnie „Wyłączony” oznacza wymóg Ctrl+Alt+Del); „…Tekst komunikatu…” i „…Tytuł komunikatu…”. Zasady lokalne → Zasady inspekcji → „Przeprowadź inspekcję zdarzeń logowania” → pola Sukces i Niepowodzenie. Potem cmd: gpupdate /force, net accounts (próg blokady ma pochodzić z GPO domeny).'),
          task('lock', 'pc', 'Stacja: sprawdzenie blokady konta', [
            `wyloguj się ze stacji; na ekranie logowania (Inny użytkownik) spróbuj ${p.thr} razy zalogować się jako ${nb}\\${l1} z błędnym hasłem`,
            'sprawdź, że konto zostało zablokowane (komunikat „Konto, którego dotyczy odwołanie, jest obecnie zablokowane…”) — nie odblokowuj go',
          ], [
            ck('locked', `Учётка ${nb}\\${l1} заблокирована на контроллере домена`, 'konto zablokowane', (c) => u1(c)?.lockedAt !== undefined),
          ], `Start → konto → Wyloguj się → Ctrl+Alt+Del (в симуляторе — клик) → OK под сообщением → «Inny użytkownik» → ${nb}\\${l1} + неверный пароль ${p.thr} раз. Если не блокируется — значит в домене всё ещё порог 0 из Default Domain Policy (см. задачу 1: порядок связей). Разблокировать потом можно в dsa.msc → Właściwości → Konto → «Odblokuj konto».`, `Start → konto → Wyloguj się → Ctrl+Alt+Del (w symulatorze — kliknięcie) → OK pod komunikatem → „Inny użytkownik” → ${nb}\\${l1} + błędne hasło ${p.thr} razy. Jeśli konto się nie blokuje — w domenie nadal obowiązuje próg 0 z Default Domain Policy (zadanie 1: kolejność łączy). Odblokować można potem w dsa.msc → Właściwości → Konto → „Odblokuj konto”.`),
        ],
      }
    },
  },

  // ------------------------------------------------------------------ roaming profiles
  {
    id: 'ws-roaming',
    topic: 'winserver',
    title_ru: 'Windows Server: перемещаемые профили — udział profile$, путь профиля, вход на Windows 11',
    title_pl: 'Windows Server: profile mobilne użytkowników',
    goal_ru: 'Создать папку и скрытый ресурс для профилей с правами, указать двум доменным пользователям «Ścieżka profilu», войти ими на Windows 11 и выйти — на сервере появляются папки login.V6.',
    goal_pl: 'Utwórz folder i ukryty udział na profile z uprawnieniami, ustaw dwóm użytkownikom domeny „Ścieżka profilu”, zaloguj się nimi na stacji Windows 11 i wyloguj — na serwerze pojawiają się foldery login.V6.',
    minutes: 30,
    docs: [D.winserverRoaming, D.winserverShares, D.winserverDomain],
    params: (r) => {
      const [dir, share] = r.pick([['Profiles', 'profiles$'], ['ZSprofile', 'ZSprofile$'], ['profile', 'profile$']] as const)
      return { X: X(r), dom: r.pick(['szkola', 'firma', 'egzamin']), ou: r.pick(['Uczniowie', 'Pracownicy', 'Kadry']), users: users2(r), pw: r.pick(['Start#1234', 'Haslo!2027', 'Egzamin$12']), dir, share }
    },
    build: (pp) => {
      const p = pp as { X: number; dom: string; ou: string; users: [string, string, string][]; pw: string; dir: string; share: string }
      const dom = `${p.dom}${p.X}.local`
      const nb = `${p.dom}${p.X}`.toUpperCase()
      const ip = `192.168.${p.X}.1`
      const folder = `C:\\${p.dir}`
      const [[l1, f1, n1], [l2, f2, n2]] = p.users
      const unc = (login: string) => `\\\\${SRV_HOST}\\${p.share}\\${login}`
      const sh = (c: LabCtx) => (c.server ? userShares(c.server).find((x) => x.name.toLowerCase() === p.share.toLowerCase()) : undefined)
      const pathOk = (c: LabCtx, login: string) => {
        const u = c.server ? adOf(c.server).users.find((x) => x.logon === login) : undefined
        const v = u?.profilePath ? expandUser(u.profilePath, login).toLowerCase().replace(/\\+$/, '') : ''
        return [SRV_HOST, ip, `${SRV_HOST}.${dom}`].some((h) => v === `\\\\${h}\\${p.share}\\${login}`.toLowerCase())
      }
      const v6 = (login: string) => `${folder}\\${login}.V6`
      return {
        devices: { switch: {}, server: {}, pc: {} },
        ports: BENCH_PORTS,
        intro_pl: [
          `Domena ${dom} jest gotowa: serwer ${SRV_HOST} (192.168.${p.X}.1/24) jest kontrolerem domeny, stacja Windows 11 (192.168.${p.X}.20) jest dołączona do domeny. W jednostce ${p.ou} są konta ${f1} ${n1} (${nb}\\${l1}) i ${f2} ${n2} (${nb}\\${l2}), hasło obu: ${p.pw}. Konto Administrator: hasło ZAQ!2wsx.`,
        ],
        prepare: (s) => secBench(s, { X: p.X, domain: dom, ou: p.ou, users: p.users, pw: p.pw }),
        tasks: [
          task('share', 'server', 'Serwer: folder i udział na profile', [
            `utwórz folder ${folder} oraz udostępnij go pod nazwą zasobu ${p.share}`,
            `ustaw uprawnienia zasobu ${p.share}: Wszyscy – Pełna kontrola`,
            'ustaw zabezpieczenia folderu tak, aby użytkownicy domeny mogli tworzyć w nim swoje foldery profili (np. Wszyscy lub Użytkownicy uwierzytelnieni – Pełna kontrola)',
          ], [
            ck('dir', `Папка ${folder}`, 'folder', (c) => !!c.server && isDir(c.server, folder)),
            ck('share', `Udział ${p.share} → ${folder}`, 'udział', (c) => sh(c)?.path.toLowerCase() === folder.toLowerCase()),
            ck('sperm', `Права udziału: Wszyscy — Pełna kontrola`, 'uprawnienia udziału', (c) => !!sh(c)?.perms.some((x) => x.who === EVERYONE && x.type === 'allow' && x.level === 'full')),
            ck('ntfs', `NTFS: ${nb}\\${l1} может создавать папки в ${folder}`, 'zabezpieczenia NTFS', (c) => !!c.server && isDir(c.server, folder) && (ntfsBits(c.server, folder, tokenFor(c.server, `${nb}\\${l1}`)) & WR) === WR),
          ], `Eksplorator → C:\\ → Nowy → Folder ${p.dir}. Właściwości → Udostępnianie → Udostępnianie zaawansowane → «Udostępnij ten folder», имя ${p.share} (знак $ — скрытый ресурс) → Uprawnienia → Wszyscy: Pełna kontrola. Вкладка Zabezpieczenia → Edytuj → Dodaj «Wszyscy» (или Użytkownicy uwierzytelnieni) → Pełna kontrola. Либо: mkdir ${folder}; net share ${p.share}=${folder} /grant:Wszyscy,FULL; icacls ${folder} /grant Wszyscy:(OI)(CI)F.`, `Eksplorator → C:\\ → Nowy → Folder ${p.dir}. Właściwości → Udostępnianie → Udostępnianie zaawansowane → „Udostępnij ten folder”, nazwa ${p.share} (znak $ — udział ukryty) → Uprawnienia → Wszyscy: Pełna kontrola. Karta Zabezpieczenia → Edytuj → Dodaj „Wszyscy” (lub Użytkownicy uwierzytelnieni) → Pełna kontrola. Albo: mkdir ${folder}; net share ${p.share}=${folder} /grant:Wszyscy,FULL; icacls ${folder} /grant Wszyscy:(OI)(CI)F.`),
          task('paths', 'server', 'Serwer: profile mobilne użytkowników', [
            `użytkownikom ${l1} i ${l2} przypisz profil mobilny zlokalizowany w udostępnionym zasobie ${p.share} i folderze o nazwie zgodnej z nazwą użytkownika (\\\\${SRV_HOST}\\${p.share}\\%username%)`,
          ], [
            ck('p1', `Ścieżka profilu ${l1}: ${unc(l1)}`, `profil ${l1}`, (c) => pathOk(c, l1)),
            ck('p2', `Ścieżka profilu ${l2}: ${unc(l2)}`, `profil ${l2}`, (c) => pathOk(c, l2)),
          ], `dsa.msc → ${p.ou} → двойной клик по пользователю → вкладка Profil → «Ścieżka profilu»: \\\\${SRV_HOST}\\${p.share}\\%username% → Zastosuj (консоль сама подставит логин). Или: net user ${l1} /profilepath:${unc(l1)} (на сервере).`, `dsa.msc → ${p.ou} → dwuklik na użytkowniku → karta Profil → „Ścieżka profilu”: \\\\${SRV_HOST}\\${p.share}\\%username% → Zastosuj (konsola sama wstawi login). Albo: net user ${l1} /profilepath:${unc(l1)} (na serwerze).`),
          task('logon', 'pc', 'Stacja: logowanie i wylogowanie', [
            `na stacji zaloguj się jako ${nb}\\${l1}, a następnie wyloguj`,
            `zaloguj się jako ${nb}\\${l2}, a następnie wyloguj`,
            `sprawdź na serwerze, że w folderze ${folder} istnieją foldery z profilami utworzonych użytkowników`,
          ], [
            ck('v6a', `На сервере есть ${v6(l1)}`, `folder ${l1}.V6`, (c) => !!c.server && isDir(c.server, v6(l1))),
            ck('v6b', `На сервере есть ${v6(l2)}`, `folder ${l2}.V6`, (c) => !!c.server && isDir(c.server, v6(l2))),
            ck('out', `Профиль ${l1} сохранён при выходе (NTUSER.DAT в ${l1}.V6)`, 'wylogowanie', (c) => !!c.server && readFile(c.server, `${v6(l1)}\\NTUSER.DAT`) !== null),
          ], `Экран входа → «Inny użytkownik» → ${nb}\\${l1} → после рабочего стола: Start → значок пользователя → Wyloguj się. Папку ${l1}.V6 Windows 11 создаёт при первом входе (суффикс .V6 = профиль Windows 10/11), содержимое (NTUSER.DAT, Desktop…) копирует при выходе. Если папки нет: проверь путь в Profil, права udziału и NTFS (пользователь должен иметь право создавать папки). Администратор не увидит содержимое ${l1}.V6 — доступ там только у владельца и SYSTEM, это нормально.`, `Ekran logowania → „Inny użytkownik” → ${nb}\\${l1} → po pulpicie: Start → ikona użytkownika → Wyloguj się. Folder ${l1}.V6 Windows 11 tworzy przy pierwszym logowaniu (przyrostek .V6 = profil Windows 10/11), zawartość (NTUSER.DAT, Desktop…) kopiuje przy wylogowaniu. Jeśli folderu nie ma: sprawdź ścieżkę na karcie Profil, uprawnienia udziału i NTFS (użytkownik musi móc tworzyć foldery). Administrator nie zobaczy zawartości ${l1}.V6 — dostęp ma tylko właściciel i SYSTEM, to normalne.`),
        ],
      }
    },
  },
]
