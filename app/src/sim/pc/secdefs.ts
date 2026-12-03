// Ustawienia zabezpieczeń: the one catalogue behind secpol.msc, gpedit.msc and the GPO editor
// (Konfiguracja komputera → Zasady → Ustawienia systemu Windows → Ustawienia zabezpieczeń). Pure data, no React.
//
// A value is a GpoVal: bool → state 'enabled' (Włączony) / 'disabled' (Wyłączony); num → v.n;
// audit → v.s / v.f ('1' = Sukces / Niepowodzenie); rights → v.who (accounts joined with '|'); text → v.t.
import type { GpoVal } from '../net'
import type { PolDef } from './gpo'

export type SecUnit = 'pw' | 'days' | 'chars' | 'attempts' | 'min' | 'sec'
export interface SecSpec {
  kind: 'num' | 'bool' | 'audit' | 'rights' | 'text'
  /** label in front of the number field */
  label?: string
  unit?: SecUnit
  min?: number
  max?: number
  /** text: several lines (tekst komunikatu) */
  multiline?: boolean
}

const AUDIT_DESC = (what: string) =>
  `To ustawienie zabezpieczeń określa, czy system operacyjny przeprowadza inspekcję ${what}.\n\nJeśli to ustawienie zasad jest zdefiniowane, można określić, czy przeprowadzać inspekcję powodzeń, niepowodzeń, czy w ogóle nie przeprowadzać inspekcji tego typu zdarzeń. Inspekcje powodzeń generują wpis w dzienniku Zabezpieczenia, gdy operacja się powiedzie, a inspekcje niepowodzeń — gdy się nie powiedzie.\n\nAby ustawić tę wartość na Bez inspekcji, w oknie Właściwości dla tego ustawienia zasad zaznacz pole wyboru Zdefiniuj te ustawienia zasad i wyczyść pola wyboru Sukces i Niepowodzenie.`
const audit = (id: string, name: string, what: string): PolDef => ({ id: `audit.${id}`, node: 'c.audit', name, desc: AUDIT_DESC(what), sec: { kind: 'audit' } })
const right = (id: string, name: string, desc: string): PolDef => ({ id: `right.${id}`, node: 'c.rights', name, desc, sec: { kind: 'rights' } })
const opt = (id: string, name: string, desc: string, kind: SecSpec['kind'] = 'bool', extra: Partial<SecSpec> = {}): PolDef => ({ id: `opt.${id}`, node: 'c.secopt', name, desc, sec: { kind, ...extra } })

export const SEC_POLICIES: PolDef[] = [
  // --- Zasady konta → Zasady haseł
  { id: 'pw.complex', node: 'c.pw', name: 'Hasło musi spełniać wymagania co do złożoności', desc: 'To ustawienie zabezpieczeń określa, czy hasła muszą spełniać wymagania co do złożoności.\n\nJeśli te zasady są włączone, hasła muszą spełniać następujące minimalne wymagania:\n\n– nie mogą zawierać nazwy konta użytkownika ani części pełnej nazwy użytkownika, które przekraczają dwa kolejne znaki;\n– muszą mieć długość co najmniej sześciu znaków;\n– muszą zawierać znaki z trzech spośród czterech następujących kategorii: wielkie litery (od A do Z), małe litery (od a do z), cyfry (od 0 do 9), znaki inne niż alfanumeryczne (na przykład !, $, #, %).\n\nWymagania co do złożoności są wymuszane podczas zmiany lub tworzenia haseł.\n\nWartość domyślna: włączone na kontrolerach domeny, wyłączone na autonomicznych serwerach i stacjach roboczych.', sec: { kind: 'bool' } },
  { id: 'pw.maxage', node: 'c.pw', name: 'Maksymalny okres ważności hasła', desc: 'To ustawienie zabezpieczeń określa okres (w dniach), przez jaki można używać hasła, zanim system zażąda od użytkownika jego zmiany. Można ustawić wygasanie haseł po liczbie dni od 1 do 999 lub określić, że hasła nigdy nie wygasają, ustawiając liczbę dni na 0.\n\nWartość domyślna: 42.', sec: { kind: 'num', label: 'Hasło wygaśnie za:', unit: 'days', min: 0, max: 999 } },
  { id: 'pw.minage', node: 'c.pw', name: 'Minimalny okres ważności hasła', desc: 'To ustawienie zabezpieczeń określa okres (w dniach), przez jaki należy używać hasła, zanim użytkownik będzie mógł je zmienić. Można ustawić wartość od 1 do 998 dni lub zezwolić na natychmiastowe zmiany, ustawiając liczbę dni na 0.\n\nWartość domyślna: 1 na kontrolerach domeny, 0 na autonomicznych serwerach i stacjach roboczych.', sec: { kind: 'num', label: 'Hasło można zmienić po:', unit: 'days', min: 0, max: 998 } },
  { id: 'pw.minlen', node: 'c.pw', name: 'Minimalna długość hasła', desc: 'To ustawienie zabezpieczeń określa najmniejszą liczbę znaków, jaką może zawierać hasło konta użytkownika. Można ustawić wartość od 1 do 14 znaków lub określić, że hasło nie jest wymagane, ustawiając liczbę znaków na 0.\n\nWartość domyślna: 7 na kontrolerach domeny, 0 na autonomicznych serwerach i stacjach roboczych.', sec: { kind: 'num', label: 'Hasło musi mieć co najmniej:', unit: 'chars', min: 0, max: 14 } },
  { id: 'pw.history', node: 'c.pw', name: 'Wymuszaj tworzenie historii haseł', desc: 'To ustawienie zabezpieczeń określa liczbę unikatowych nowych haseł, które muszą zostać skojarzone z kontem użytkownika, zanim stare hasło będzie mogło zostać ponownie użyte. Wartość musi zawierać się w przedziale od 0 do 24 haseł.\n\nWartość domyślna: 24 na kontrolerach domeny, 0 na autonomicznych serwerach i stacjach roboczych.', sec: { kind: 'num', label: 'Zachowaj historię haseł dla:', unit: 'pw', min: 0, max: 24 } },
  { id: 'pw.reversible', node: 'c.pw', name: 'Zapisz hasła dla wszystkich użytkowników w domenie, korzystając z szyfrowania odwracalnego', desc: 'To ustawienie zabezpieczeń określa, czy system operacyjny przechowuje hasła przy użyciu szyfrowania odwracalnego. Przechowywanie haseł przy użyciu szyfrowania odwracalnego jest zasadniczo tym samym, co przechowywanie wersji haseł w postaci zwykłego tekstu. Z tego powodu tych zasad nie należy włączać, chyba że wymagania aplikacji są ważniejsze niż ochrona haseł.\n\nWartość domyślna: wyłączone.', sec: { kind: 'bool' } },
  // --- Zasady konta → Zasady blokady konta
  { id: 'lock.duration', node: 'c.lock', name: 'Czas trwania blokady konta', desc: 'To ustawienie zabezpieczeń określa liczbę minut, przez jaką zablokowane konto pozostaje zablokowane, zanim zostanie automatycznie odblokowane. Zakres dostępnych wartości to od 1 do 99 999 minut. Wartość 0 oznacza, że konto będzie zablokowane do momentu jawnego odblokowania go przez administratora.\n\nJeśli jest zdefiniowany próg blokady konta, czas trwania blokady konta musi być większy lub równy czasowi zerowania licznika.\n\nWartość domyślna: brak, ponieważ te ustawienia zasad mają znaczenie tylko wtedy, gdy jest określona wartość Próg blokady konta.', sec: { kind: 'num', label: 'Konto jest zablokowane przez:', unit: 'min', min: 0, max: 99999 } },
  { id: 'lock.threshold', node: 'c.lock', name: 'Próg blokady konta', desc: 'To ustawienie zabezpieczeń określa liczbę nieudanych prób logowania, po których konto użytkownika zostanie zablokowane. Zablokowanego konta nie można używać, dopóki nie zostanie ono zresetowane przez administratora lub dopóki nie upłynie czas trwania blokady konta. Można ustawić wartość od 0 do 999 nieudanych prób logowania. Jeśli ustawisz wartość 0, konto nigdy nie zostanie zablokowane.\n\nNieudane próby wprowadzenia hasła na stacjach roboczych lub serwerach członkowskich, które zostały zablokowane przy użyciu klawiszy CTRL+ALT+DELETE lub wygaszaczy ekranu chronionych hasłem, są liczone jako nieudane próby logowania.', sec: { kind: 'num', label: 'Konto zostanie zablokowane po:', unit: 'attempts', min: 0, max: 999 } },
  { id: 'lock.admin', node: 'c.lock', name: 'Zezwalaj na blokadę konta administratora', desc: 'To ustawienie zabezpieczeń określa, czy wbudowane konto Administrator podlega zasadom blokady konta. Blokada dotyczy logowania sieciowego i zdalnego — logowanie interakcyjne na konsoli komputera jest nadal możliwe.', sec: { kind: 'bool' } },
  { id: 'lock.reset', node: 'c.lock', name: 'Wyzeruj licznik blokady konta po', desc: 'To ustawienie zabezpieczeń określa liczbę minut, które muszą upłynąć po nieudanej próbie logowania, zanim licznik nieudanych prób logowania zostanie wyzerowany do 0. Dostępny zakres wynosi od 1 do 99 999 minut.\n\nJeśli jest zdefiniowany próg blokady konta, ten czas zerowania musi być mniejszy lub równy wartości Czas trwania blokady konta.', sec: { kind: 'num', label: 'Wyzeruj licznik blokady konta po:', unit: 'min', min: 1, max: 99999 } },
  // --- Zasady lokalne → Zasady inspekcji
  audit('acctlogon', 'Przeprowadź inspekcję zdarzeń logowania na kontach', 'każdego wystąpienia uwierzytelniania poświadczeń konta przez ten komputer (kontroler domeny lub komputer lokalny)'),
  audit('acctmgmt', 'Przeprowadź inspekcję zarządzania kontami', 'każdego zdarzenia zarządzania kontami na komputerze: utworzenia, zmiany lub usunięcia konta użytkownika lub grupy, zmiany nazwy, wyłączenia lub włączenia konta, ustawienia lub zmiany hasła'),
  audit('dsaccess', 'Przeprowadź inspekcję dostępu do usługi katalogowej', 'zdarzeń dostępu użytkownika do obiektu usługi Active Directory, który ma własną systemową listę kontroli dostępu (SACL)'),
  audit('logon', 'Przeprowadź inspekcję zdarzeń logowania', 'każdego wystąpienia logowania lub wylogowania użytkownika na tym komputerze'),
  audit('objaccess', 'Przeprowadź inspekcję dostępu do obiektów', 'zdarzeń dostępu użytkownika do obiektu (pliku, folderu, klucza rejestru, drukarki), który ma własną systemową listę kontroli dostępu (SACL)'),
  audit('policy', 'Przeprowadź inspekcję zmian zasad', 'każdego zdarzenia zmiany zasad przypisywania praw użytkownika, zasad inspekcji lub zasad zaufania'),
  audit('privuse', 'Przeprowadź inspekcję użycia uprawnień', 'każdego wystąpienia skorzystania przez użytkownika z prawa użytkownika'),
  audit('process', 'Przeprowadź inspekcję śledzenia procesu', 'szczegółowych informacji o śledzeniu zdarzeń, takich jak aktywacja programów, zakończenie procesu, duplikowanie dojść i pośredni dostęp do obiektu'),
  audit('system', 'Przeprowadź inspekcję zdarzeń systemowych', 'ponownego uruchomienia lub zamknięcia komputera przez użytkownika oraz zdarzeń, które mają wpływ na zabezpieczenia systemu lub dziennik zabezpieczeń'),
  // --- Zasady lokalne → Przypisywanie praw użytkownika
  right('network', 'Uzyskiwanie dostępu do tego komputera z sieci', 'To prawo użytkownika określa, którzy użytkownicy i które grupy mogą łączyć się z komputerem przez sieć (na przykład z udziałami SMB). Nie dotyczy usług pulpitu zdalnego.'),
  right('backup', 'Wykonywanie kopii zapasowych plików i katalogów', 'To prawo użytkownika określa, którzy użytkownicy mogą pomijać uprawnienia plików i katalogów, rejestru oraz innych trwałych obiektów w celu wykonania kopii zapasowej systemu.'),
  right('loaddriver', 'Ładowanie i usuwanie sterowników urządzeń', 'To prawo użytkownika określa, którzy użytkownicy mogą dynamicznie ładować i usuwać sterowniki urządzeń lub inny kod w trybie jądra.'),
  right('denynetwork', 'Odmowa dostępu do tego komputera z sieci', 'To ustawienie zabezpieczeń określa, którym użytkownikom zabrania się dostępu do komputera przez sieć. To ustawienie zasad zastępuje ustawienie Uzyskiwanie dostępu do tego komputera z sieci, jeśli konto użytkownika podlega obu zasadom.'),
  right('denylocal', 'Odmowa logowania lokalnego', 'To ustawienie zabezpieczeń określa, którzy użytkownicy nie mogą logować się na komputerze. To ustawienie zasad zastępuje ustawienie zasad Zezwalaj na logowanie lokalne, jeśli konto podlega obu zasadom.'),
  right('takeown', 'Przejęcie na własność plików lub innych obiektów', 'To prawo użytkownika określa, którzy użytkownicy mogą przejmować na własność dowolne zabezpieczane obiekty w systemie, w tym pliki i foldery.'),
  right('restore', 'Przywracanie plików i katalogów', 'To prawo użytkownika określa, którzy użytkownicy mogą pomijać uprawnienia plików, katalogów, rejestru i innych trwałych obiektów podczas przywracania plików i katalogów z kopii zapasowej.'),
  right('remoteshutdown', 'Wymuszanie zamknięcia z systemu zdalnego', 'To ustawienie zabezpieczeń określa, którzy użytkownicy mogą zamykać komputer z lokalizacji zdalnej w sieci.'),
  right('shutdown', 'Zamknij system', 'To ustawienie zabezpieczeń określa, którzy użytkownicy zalogowani lokalnie na komputerze mogą zamknąć system operacyjny za pomocą polecenia Zamknij.'),
  right('logonlocal', 'Zezwalaj na logowanie lokalne', 'To prawo użytkownika określa, którzy użytkownicy mogą logować się na komputerze.'),
  right('rdp', 'Zezwalaj na logowanie za pomocą usług pulpitu zdalnego', 'To ustawienie zabezpieczeń określa, którzy użytkownicy lub które grupy mają uprawnienia do logowania jako klient usług pulpitu zdalnego.'),
  right('systime', 'Zmień czas systemowy', 'To prawo użytkownika określa, którzy użytkownicy i grupy mogą zmieniać godzinę i datę na wewnętrznym zegarze komputera. Nie dotyczy strefy czasowej (zobacz Zmień strefę czasową).'),
  right('timezone', 'Zmień strefę czasową', 'To prawo użytkownika określa, którzy użytkownicy i grupy mogą zmieniać strefę czasową używaną przez komputer do wyświetlania czasu lokalnego.'),
  // --- Zasady lokalne → Opcje zabezpieczeń
  opt('admin', 'Konta: Stan konta administratora', 'To ustawienie zabezpieczeń określa, czy konto administratora lokalnego jest włączone, czy wyłączone.'),
  opt('guest', 'Konta: Stan konta Gość', 'To ustawienie zabezpieczeń określa, czy konto Gość jest włączone, czy wyłączone.\n\nWartość domyślna: wyłączone.'),
  opt('blankpw', 'Konta: Ogranicz używanie pustych haseł przez konta lokalne tylko do logowania do konsoli', 'To ustawienie zabezpieczeń określa, czy konta lokalne, które nie są chronione hasłem, mogą być używane do logowania z lokalizacji innych niż fizyczna konsola komputera.\n\nWartość domyślna: włączone.'),
  opt('renadmin', 'Konta: Zmień nazwę konta administratora', 'To ustawienie zabezpieczeń określa, czy z identyfikatorem zabezpieczeń (SID) konta Administrator ma zostać skojarzona inna nazwa konta.', 'text'),
  opt('renguest', 'Konta: Zmień nazwę konta gościa', 'To ustawienie zabezpieczeń określa, czy z identyfikatorem zabezpieczeń (SID) konta Gość ma zostać skojarzona inna nazwa konta.', 'text'),
  opt('nolastuser', 'Logowanie interakcyjne: Nie wyświetlaj ostatniej nazwy użytkownika', 'To ustawienie zabezpieczeń określa, czy na ekranie logowania systemu Windows jest wyświetlana nazwa ostatniego użytkownika, który zalogował się na komputerze.\n\nJeśli te zasady są włączone, nazwa ostatniego użytkownika, który się zalogował, nie jest wyświetlana.\n\nWartość domyślna: wyłączone.'),
  opt('nocad', 'Logowanie interakcyjne: Nie wymagaj naciśnięcia klawiszy CTRL+ALT+DEL', 'To ustawienie zabezpieczeń określa, czy przed zalogowaniem się użytkownika wymagane jest naciśnięcie klawiszy CTRL+ALT+DEL.\n\nJeśli te zasady są włączone na komputerze, użytkownik nie musi naciskać klawiszy CTRL+ALT+DEL, aby się zalogować. Brak konieczności naciskania klawiszy CTRL+ALT+DEL sprawia, że użytkownicy są narażeni na ataki, w których próbuje się przechwycić hasła użytkowników.\n\nJeśli te zasady są wyłączone, każdy użytkownik musi nacisnąć klawisze CTRL+ALT+DEL przed zalogowaniem się do systemu Windows.\n\nWartość domyślna w domenie: wyłączone. Wartość domyślna na autonomicznych stacjach roboczych: włączone.'),
  opt('inactivity', 'Logowanie interakcyjne: Limit nieaktywności komputera', 'System Windows wykrywa brak aktywności sesji logowania. Jeśli czas braku aktywności przekroczy limit nieaktywności, zostanie uruchomiony wygaszacz ekranu, który zablokuje sesję.', 'num', { label: 'Komputer zostanie zablokowany po:', unit: 'sec', min: 0, max: 599940 }),
  opt('msgtext', 'Logowanie interakcyjne: Tekst komunikatu dla użytkowników próbujących się zalogować', 'To ustawienie zabezpieczeń określa komunikat tekstowy, który jest wyświetlany użytkownikom próbującym się zalogować.\n\nTen tekst jest często używany ze względów prawnych, na przykład w celu ostrzeżenia użytkowników o konsekwencjach niewłaściwego używania informacji firmy lub w celu ostrzeżenia ich, że ich działania mogą być poddawane inspekcji.', 'text', { multiline: true }),
  opt('msgtitle', 'Logowanie interakcyjne: Tytuł komunikatu dla użytkowników próbujących się zalogować', 'To ustawienie zabezpieczeń umożliwia określenie tytułu, który pojawia się na pasku tytułu okna zawierającego tekst komunikatu dla użytkowników próbujących się zalogować.', 'text'),
  opt('shutdown', 'Zamknięcie: Zezwalaj na zamykanie systemu bez konieczności zalogowania', 'To ustawienie zabezpieczeń określa, czy można zamknąć komputer bez konieczności logowania się do systemu Windows.\n\nWartość domyślna na stacjach roboczych: włączone. Wartość domyślna na serwerach: wyłączone.'),
]

/** Polish plural: 1 → one, 2–4 (not 12–14) → few, else many */
export const plural = (n: number, one: string, few: string, many: string) => (n === 1 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many)

/** "42 dni", "8 znaków", "3 nieprawidłowe próby logowania" */
export function unitText(u: SecUnit | undefined, n: number): string {
  switch (u) {
    case 'days':
      return `${n} ${n === 1 ? 'dzień' : 'dni'}`
    case 'chars':
      return `${n} ${plural(n, 'znak', 'znaki', 'znaków')}`
    case 'pw':
      return `${n} ${plural(n, 'zapamiętane hasło', 'zapamiętane hasła', 'zapamiętanych haseł')}`
    case 'attempts':
      return `${n} ${plural(n, 'nieprawidłowa próba logowania', 'nieprawidłowe próby logowania', 'nieprawidłowych prób logowania')}`
    case 'min':
      return `${n} min`
    case 'sec':
      return `${n} ${plural(n, 'sekunda', 'sekundy', 'sekund')}`
    default:
      return String(n)
  }
}
/** the word after the number field of the dialog */
export const unitWord = (u: SecUnit | undefined) => ({ days: 'dni', chars: 'znaków', pw: 'zapamiętanych haseł', attempts: 'nieprawidłowych prób logowania', min: 'min', sec: 'sekund' })[u ?? 'min'] ?? ''

export const auditText = (v?: GpoVal) => {
  const s = v?.v?.s === '1'
  const f = v?.v?.f === '1'
  return s && f ? 'Sukces, Niepowodzenie' : s ? 'Sukces' : f ? 'Niepowodzenie' : 'Bez inspekcji'
}
export const rightsOf = (v?: GpoVal): string[] => (v?.v?.who ? v.v.who.split('|').filter(Boolean) : [])

/** what the list view shows in the second column */
export function secValueText(d: PolDef, val?: GpoVal): string {
  if (!val || !d.sec) return 'Nie zdefiniowano'
  switch (d.sec.kind) {
    case 'bool':
      return val.state === 'enabled' ? 'Włączony' : 'Wyłączony'
    case 'num':
      return unitText(d.sec.unit, Number(val.v?.n ?? 0))
    case 'audit':
      return auditText(val)
    case 'rights':
      return rightsOf(val).join(', ')
    case 'text':
      return (val.v?.t ?? '').replace(/\s*\n\s*/g, ' ')
  }
}

export const numVal = (n: number): GpoVal => ({ state: 'enabled', v: { n: String(n) } })
export const auditVal = (s: boolean, f: boolean): GpoVal => ({ state: 'enabled', v: { s: s ? '1' : '0', f: f ? '1' : '0' } })
export const rightsVal = (who: string[]): GpoVal => ({ state: 'enabled', v: { who: who.join('|') } })
export const textVal = (t: string): GpoVal => ({ state: 'enabled', v: { t } })
export const boolVal = (on: boolean): GpoVal => ({ state: on ? 'enabled' : 'disabled' })
