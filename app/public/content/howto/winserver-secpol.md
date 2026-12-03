# Windows: политика паролей, блокировка, secpol.msc (Zasady zabezpieczeń lokalnych)

Встречается в листах CKE: 2024-01-02, 2024-06-05, 2025-06-03/05/07, 2026-01-03/04, 2026-06-08, а в 2025-06-04 — то же самое через GPO домена.
Типичные формулировки: «ustaw opcję wymuszającą tworzenie haseł spełniających wymagania co do złożoności», «ustaw blokadę konta po 5 nieudanych próbach logowania», «włącz wymaganie logowania przez naciśnięcie klawiszy CTRL+ALT+DEL», «ustaw tekst komunikatu dla użytkowników próbujących się zalogować», «włącz rejestrowanie udanych i nieudanych zdarzeń logowania».

## Где это находится

Одно и то же дерево есть в трёх местах:

| Где | Как открыть | На что действует |
|---|---|---|
| **Zasady zabezpieczeń lokalnych** | Win+R → `secpol.msc` (или *Narzędzia systemu Windows*, на сервере *Menedżer serwera → Narzędzia*) | только этот компьютер |
| **Edytor lokalnych zasad grupy** | Win+R → `gpedit.msc` → *Konfiguracja komputera → Ustawienia systemu Windows → Ustawienia zabezpieczeń* | только этот компьютер (то же, что secpol) |
| **GPO домена** | `gpmc.msc` → ПКМ на GPO → *Edytuj* → *Konfiguracja komputera → Zasady → Ustawienia systemu Windows → Ustawienia zabezpieczeń* | все компьютеры в контейнере, к которому привязан GPO |

Дерево:

```
Ustawienia zabezpieczeń
├─ Zasady konta
│  ├─ Zasady haseł
│  └─ Zasady blokady konta
└─ Zasady lokalne
   ├─ Zasady inspekcji
   ├─ Przypisywanie praw użytkownika
   └─ Opcje zabezpieczeń
```

Двойной клик по строке → окно **Właściwości** с двумя вкладками: *Ustawienie zabezpieczeń lokalnych* (в GPO — *Ustawienie zasad zabezpieczeń*) и *Wyjaśnienie* (официальное описание — полезно читать).
В GPO сверху есть флажок **Zdefiniuj to ustawienie zasad**: без него значение не задано («Nie zdefiniowano») и GPO ничего не меняет.

## Zasady haseł — каждое поле

| Zasada | Что значит | Значение в листе |
|---|---|---|
| **Hasło musi spełniać wymagania co do złożoności** | Włączony = пароль ≥ 6 знаков, символы из 3 из 4 групп (A–Z, a–z, 0–9, !#$…), без имени учётки | «wymagania co do złożoności» → Włączony |
| **Maksymalny okres ważności hasła** | через сколько дней пароль «протухает» (0 = никогда) | «hasło wygasa po 30 dniach» → 30 |
| **Minimalny okres ważności hasła** | сколько дней нельзя менять пароль после смены | «minimalna liczba dni między zmianami» → 4 |
| **Minimalna długość hasła** | минимум знаков (0–14) | «minimalna długość hasła 8 znaków» → 8 |
| **Wymuszaj tworzenie historii haseł** | сколько последних паролей нельзя повторить | «pamiętaj 5 haseł» → 5 |
| **Zapisz hasła dla wszystkich użytkowników w domenie, korzystając z szyfrowania odwracalnego** | хранить пароль почти открытым текстом — всегда Wyłączony | — |

Политика проверяется **при создании и смене пароля**: `net user`, *lusrmgr.msc*, ADUC, PowerShell.
Если пароль слабый, Windows пишет одно и то же:

```
Hasło nie spełnia wymagań zasad haseł. Sprawdź minimalną długość hasła, złożoność hasła i wymagania dotyczące historii haseł.
```

Старые пароли политика не трогает — она не «перепроверяет» уже созданные учётки.

## Zasady blokady konta — каждое поле

| Zasada | Что значит |
|---|---|
| **Próg blokady konta** | после скольких **неверных** паролей подряд учётка блокируется (0 = никогда) |
| **Czas trwania blokady konta** | на сколько минут блокируется (0 = пока администратор не разблокирует) |
| **Wyzeruj licznik blokady konta po** | через сколько минут счётчик ошибок обнуляется (должно быть ≤ *Czas trwania*) |
| **Zezwalaj na blokadę konta administratora** | касается ли блокировка встроенного Administrator (на консоли его не блокирует) |

Когда задаёшь порог, Windows сам открывает окно **Sugerowane zmiany wartości**: «Ponieważ wartość ustawienia Próg blokady konta wynosi teraz 5 nieprawidłowych prób logowania, ustawienia dla następujących elementów zostaną zmienione na wartości sugerowane» — *Czas trwania blokady konta 30 min*, *Wyzeruj licznik… 30 min*. Нажми OK, а потом **поправь время**, если в листе другое («zablokowane na 15 minut» → Czas trwania = 15, Wyzeruj ≤ 15).

Пока порог = 0, в secpol обе строки времени показывают «Nie dotyczy».
В Windows 11 (22H2 и новее) блокировка уже включена по умолчанию: 10 попыток / 10 минут. На Windows Server 2022 по умолчанию её нет.

Как выглядит блокировка: на экране входа после N ошибок — «Konto, którego dotyczy odwołanie, jest obecnie zablokowane i nie można się na nie zalogować.» Даже правильный пароль не помогает, пока не пройдёт время или администратор не разблокирует:
- локально: *lusrmgr.msc* → свойства учётки;
- в домене: `dsa.msc` → учётка → *Właściwości* → *Konto* → **Odblokuj konto** (или ПКМ → *Resetuj hasło…* → *Odblokuj konto użytkownika*).

## Zasady inspekcji (аудит)

Каждая строка — категория событий; в окне два флажка: **Sukces** (удачные) и **Niepowodzenie** (неудачные). Пустые флажки = «Bez inspekcji».

| Фраза в листе | Zasada |
|---|---|
| «rejestrowanie udanych i nieudanych zdarzeń logowania użytkowników» | **Przeprowadź inspekcję zdarzeń logowania** → Sukces + Niepowodzenie |
| «inspekcja logowania na kontach» (проверка пароля контроллером домена) | **Przeprowadź inspekcję zdarzeń logowania na kontach** |
| «zmiany kont użytkowników» | **Przeprowadź inspekcję zarządzania kontami** |
| «dostęp do plików i folderów» | **Przeprowadź inspekcję dostępu do obiektów** (+ SACL на самой папке) |

Не путай «zdarzeń logowania» (вход **на этот** компьютер) и «zdarzeń logowania na kontach» (проверка учётных данных — обычно на контроллере домена). Если в листе просто «zdarzenia logowania» — бери первую.

## Przypisywanie praw użytkownika

Каждая строка — список учёток и групп. В окне: список, кнопки **Dodaj użytkownika lub grupę…** и **Usuń**.

| Право | Пример из листа |
|---|---|
| **Zamknij system** | «tylko Administratorzy mogą zamykać system» → оставить только *Administratorzy* |
| **Zmień czas systemowy** | «wyłącz możliwość zmiany czasu dla grupy Użytkownicy» → убрать *Użytkownicy* |
| **Zmień strefę czasową** | «wyłącz możliwość zmiany strefy czasowej dla grupy Użytkownicy» (2024-06-05) → убрать *Użytkownicy* |
| **Zezwalaj na logowanie lokalne** | кто вообще может входить с клавиатуры этого ПК |
| **Odmowa logowania lokalnego** | кому вход запрещён (сильнее, чем «Zezwalaj») |

Если учётке запрещён вход, экран входа пишет: «Metoda logowania, której próbujesz użyć, jest niedozwolona…».

## Opcje zabezpieczeń — важные строки

| Zasada | Что ставить |
|---|---|
| **Logowanie interakcyjne: Nie wymagaj naciśnięcia klawiszy CTRL+ALT+DEL** | «włącz wymaganie CTRL+ALT+DEL» → **Wyłączony** (двойное отрицание: «не требовать» выключено = требовать) |
| **Logowanie interakcyjne: Tekst komunikatu dla użytkowników próbujących się zalogować** | текст из листа, дословно |
| **Logowanie interakcyjne: Tytuł komunikatu dla użytkowników próbujących się zalogować** | заголовок окна сообщения |
| **Logowanie interakcyjne: Nie wyświetlaj ostatniej nazwy użytkownika** | Włączony = на экране входа не видно, кто входил последним |
| **Konta: Stan konta Gość** | Włączony / Wyłączony — включить/выключить учётку Gość |
| **Konta: Zmień nazwę konta administratora** | новое имя для Administrator |

Проверка: Start → *Wyloguj się* → на экране блокировки надпись «Naciśnij klawisze Ctrl+Alt+Del, aby się zalogować.» → после неё окно с твоим заголовком и текстом → OK → вход.

## Локально или в домене: кто побеждает

1. На компьютере в домене настройки из GPO **перекрывают** локальные. В secpol такие строки не изменить — значение приходит с контроллера домена после `gpupdate /force` или входа.
2. Политика паролей и блокировки **для доменных учёток** берётся только из GPO, привязанных **к домену** (не к OU).
3. К домену уже привязан **Default Domain Policy** с «Kolejność łączy» = 1. В нём заданы длина 7, сложность, порог 0. Новый GPO, привязанный к домену, получает порядок 2 и **проигрывает** — его значения не действуют!
   Решение: `gpmc.msc` → домен → вкладка *Połączone obiekty zasad grupy* → выдели свой GPO → **Przenieś łącze na górę** (или ПКМ → *Wymuszone*). Либо меняй параметры прямо в Default Domain Policy.

## Команды

<!-- e2:cmd:client -->
```cmd
net accounts # текущая политика паролей и блокировки
net accounts /minpwlen:8 /lockoutthreshold:5 /lockoutduration:15 /lockoutwindow:15 # задать локально
secedit /export /cfg C:\zasady.inf # сохранить локальную политику в файл (шаблон .inf)
gpupdate /force # применить GPO сразу
```

- `net accounts` показывает: *Minimalna długość hasła*, *Długość historii haseł*, *Próg blokady* («Nigdy» = 0), *Czas trwania blokady (minuty)*, *Okno obserwacji blokady (minuty)* (= Wyzeruj licznik).
- `secedit /configure /db secedit.sdb /cfg C:\zasady.inf` — загрузить политику из файла (так переносят настройки между ПК).
- `/minpwlen` — Minimalna długość hasła, `/maxpwage` — Maksymalny okres ważności, `/minpwage` — Minimalny okres, `/uniquepw` — historia haseł, `/lockoutthreshold` — próg, `/lockoutduration` — czas trwania, `/lockoutwindow` — wyzeruj licznik po.

## Частые ошибки

- Поставил «Nie wymagaj naciśnięcia CTRL+ALT+DEL» = **Włączony** — это наоборот **выключает** требование.
- Задал порог блокировки, но оставил предложенные 30 минут, а в листе 15.
- GPO с политикой паролей привязал к **OU** — для доменных учёток не действует, нужен домен.
- GPO привязан к домену, но стоит ниже Default Domain Policy — значения не применяются (проверь `net accounts` на сервере).
- Аудит: отметил только «Sukces», а в листе «udanych **i nieudanych**» — нужны оба флажка.
- Изменил политику в GPO и сразу проверяешь на клиенте — сначала `gpupdate /force` или повторный вход.

## Как проверить

1. `secpol.msc` — колонка *Ustawienie zabezpieczeń* показывает действующие значения (на ПК в домене — уже из GPO).
2. `net accounts` — длина пароля и порог блокировки, которые реально действуют.
3. Попробуй создать учётку со слабым паролем: `net user test abc /add` → ошибка 2245 значит, политика работает.
4. Блокировка: на экране входа N раз неверный пароль → сообщение о блокировке; в `dsa.msc` у учётки на вкладке *Konto* становится активен флажок *Odblokuj konto*.
5. CTRL+ALT+DEL и сообщение — выйди из системы и посмотри на экран входа.
