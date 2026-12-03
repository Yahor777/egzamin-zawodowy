# FIDELITY — сверка симуляторов с реальными интерфейсами (Фаза C)

Дата сверки: 2026-11-25. Материалы: `work/refs/` (скриншоты и тексты только для сравнения; в приложение ничего оттуда не копировалось).
Список URL: `work/refs/URLS.md`.

## Что оказалось доступным

| Источник | Что есть | Чего нет |
|---|---|---|
| emulator.tp-link.com | **TL-WR841N v10 (FW 3.16.9 Build 150310)** — полный живой эмулятор, 43 страницы сняты (скриншоты + тексты + поля + списки значений); TL-WR841ND v8 | эмуляторов TL-WR840N и TL-SG108E / Easy Smart **нет** (ни в обычном, ни в `?type=smb`) |
| tp-link.com/document | Руководства: TL-WR840N **V4 / V5 / V6 / V7**, Easy Smart Switch UG (SG108E/SG1016PE…), по ним сверены меню, названия страниц, поля | скриншотов в текстовом виде нет |
| learn.microsoft.com/pl-pl | Текст пошаговых инструкций с польскими названиями страниц мастеров (Server Manager, Add Roles, AD DS, DHCP, DNS, GPMC, FSRM) | скриншотов почти нет (современные статьи) |
| zse.rzeszow.pl | **Публичные ćwiczenia школы** (Windows Server 2022/2019, Ubuntu 24.04, PSK: switch/VLAN/DrayTek) с польским интерфейсом | — |

Прошивки: эмулятор WR841N v10 = 3.16.9 (2015, UI «зелёный баннер, тёмное меню, help справа»); наш симулятор моделирует WR840N v4 (FW 0.9.1 4.16 v0001.0 Build 170622) — меню и тексты совпадают с руководствами V4/V5.

## Роутер (TL-WR840N-like) — `src/sim/router/*`

Источники: эмулятор WR841N v10, UG WR840N V4/V5/V6, строки локализации эмулятора (сообщения об ошибках).

| Область | Различие | Статус |
|---|---|---|
| Дерево меню | Совпадает с V4/V5 (Status, Quick Setup, Network, Wireless, Guest Network, DHCP, Forwarding, Security, Parental Controls, Access Control, Advanced Routing, Bandwidth Control, IP & MAC Binding, Dynamic DNS, IPv6, System Tools). WPS: в V4 пункт верхнего уровня, в V5+ внутри Wireless — у нас V5-вариант. «Operation Mode» (V5+) vs «Working Mode» (V4) — у нас V5-вариант | оставлено: версии, обе реальны |
| Bandwidth Control → «Rules List» | в V4/V10 называется **Rule List** (заголовок «Bandwidth Control Rule List») | **исправлено** |
| Status → Wireless → «Operation Mode: Access Point» в режиме роутера | ошибка: должно быть значение режима («Wireless Router Mode», как на странице Operation Mode) | **исправлено** |
| System Tools → Password, подсказка | реальный текст: «Username and password can contain between 1 - 15 characters and may not include spaces.» | **исправлено** |
| System Tools → Reboot / Factory Defaults | реальные тексты: «Click this button to reboot this device.», «Are you sure to reboot this device?», «Any settings you have saved will be lost if you restore Factory Defaults. Are you sure to continue?» | **исправлено** |
| DHCP Settings, lease out of range | реальное: «Address lease time is out of range (1 ~ 2880). Please input another time!» | **исправлено** |
| Network → LAN, подтверждение | реальное: «Modification of LAN Settings will result in the rebooting of this device, OK?» | **исправлено** |
| WAN: поля Detect, Host Name, Get IP with Unicast DHCP, BigPond, MTU 576–1500 («Bad MTU…») | в симуляторе MTU только для чтения, нет Detect/BigPond (в V5/V6 BigPond тоже есть, в V4 — есть) | оставлено: не встречается в листах CKE (WAN = Dynamic/Static/PPPoE) |
| Тексты ошибок валидации (Please input…, illegal characters, password less than 8) | у нас свои формулировки («Invalid X, please input another one.») по смыслу те же | оставлено: на экзамене важен результат, не текст алерта |
| Цвета/вёрстка | реальный UI WR841N v10: зелёный баннер, тёмно-серое меню, help-панель справа; наш — синий банер, светлое меню, help по «?» | оставлено: приблизительно (по заданию), структура страниц и порядок полей совпадают |
| Bandwidth Control Rule List: колонки Description / Egress Min/Max / Ingress Min/Max | у нас IP Range / Port Range / Max | оставлено: не в листах CKE |

## Коммутатор (TL-SG108E / Easy Smart) — `src/sim/switch/*`

Источник: **Easy Smart Switch User Guide** (текст, глава System/Switching/Monitoring/VLAN/QoS). Эмулятора нет.

| Область | Различие | Статус |
|---|---|---|
| Меню System/Switching/Monitoring/VLAN/QoS | страницы и названия совпадают (System Info, IP Setting, User Account, Port Setting, IGMP Snooping, LAG, Port Statistics, Port Mirror, Cable Test, Loop Prevention, MTU/Port Based/802.1Q VLAN, 802.1Q PVID Setting, QoS Basic, Bandwidth Control, Storm Control). В реальном UI Backup/Reboot/Reset/Firmware сгруппированы в подменю **System Tools**; у нас лежат плоско в System | оставлено: 3-й уровень меню в DeviceLayout не поддерживается; пути в заданиях те же страницы |
| User Account | реальные поля: **New Username, Current Password, New Password, Confirm Password** (у нас были User Name / Old Password) | **исправлено** |
| MTU VLAN | реальное поле «Change Uplink Port» | **исправлено** |
| Port Based VLAN | колонка/поле **Member** (было «VLAN Member Ports») | **исправлено** |
| Storm Control | реальные: Status, **Total Rate (Kbit/sec)**, **Included Storm Type** (UL-Frame / Multicast / Broadcast) | **исправлено** (названия и порядок значений; нет отдельного Status) |
| Port Mirror | реально таблица по портам: Mirrored Port / Ingress / Egress (чекбоксы); у нас select «Direction» | оставлено: логика (mirroring port + набор mirrored ports + направление) та же |
| QoS Basic | реально ниже «Global Config» есть «Port-based Priority Setting» (очередь 1–4 на порт) | оставлено: не встречается в листах |
| IGMP Snooping | реально есть «Report Message Suppression» и таблица групп | оставлено |
| System Info | реально «Device Description» редактируется (Apply) | оставлено |
| Port Based VLAN по умолчанию | по UG: Enable, VLAN 1 = все порты; у нас стартует Disable (режим выбирается явно) | оставлено: совместимость с состоянием и заданиями |

## Windows Server 2022 / Windows 11 — `src/sim/pc/*`

Источники: Microsoft Learn pl-pl (текст), ZSE Rzeszów — уроки на Windows Server 2022 (польский интерфейс!), `work/refs/zse/pages/*.txt`.

Исправленная терминология (старые варианты — из WS2012/2016 или нашей выдумки):

| Было | Стало | Источник |
|---|---|---|
| DHCP: узел «Rezerwacje», «Nowa rezerwacja…», «Nazwa rezerwacji» | **Zastrzeżenia**, **Nowe zastrzeżenie…**, **Nazwa zastrzeżenia** | ZSE lekcja 07 (WS2022) |
| Мастер New Scope: не было страницы WINS | добавлена страница **Serwery WINS** (2-я итерация сверки: страница активации названа по скриншотам школы — см. «Сверка по скриншотам ZSE» ниже) | ZSE lekcja 07 |
| Add Roles: в боковом списке и заголовке первой страницы | **Zanim rozpoczniesz** (первая итерация ошибочно ставила «Przed rozpoczęciem» по MS Learn; в WS2022 pl-PL на скриншотах школы — «Zanim rozpoczniesz») | скриншоты ZSE урок 02/07/08 |
| AD DS: «Usługi domenowe w usłudze Active Directory» | **Usługi domenowe Active Directory** | ZSE lekcja 02 (WS2022), MS Learn |
| AD DS: «Podwyższ poziom tego serwera do poziomu kontrolera domeny» | **Podnieś poziom tego serwera do kontrolera domeny** | ZSE lekcja 02 |
| AD DS DC-wizard: «Przegląd opcji» | **Przeglądanie opcji** | MS Learn install-adds |
| Server Manager (flag): «Ukończ konfigurację DHCP» | **Dokończ konfigurację funkcji DHCP** | ZSE lekcja 07 |
| GPMC: «Utwórz obiekt GPO w tej domenie i umieść tu link…», «Połącz istniejący obiekt GPO…», «Nowy GPO», «Starter GPO» | **Utwórz obiekt zasad grupy w tej domenie i umieść tu link…** (так же в листах CKE; первая итерация по MS Learn («…i połącz go tutaj») была неверна для WS2022), **Połącz z istniejącym obiektem zasad grupy…**, **Nowy obiekt zasad grupy** (поле «Źródłowy początkowy obiekt zasad grupy»), **Początkowe obiekty zasad grupy** | скриншоты ZSE урок 15, листы CKE |

Сверено без расхождений (проверено по текстам): Add Roles wizard (Typ instalacji / Wybór serwera / Role serwera / Funkcje / Potwierdzenie / Wyniki), AD DS wizard (Konfiguracja wdrożenia, Opcje kontrolera domeny, Opcje DNS, Opcje dodatkowe, Ścieżki, Sprawdzanie wymagań wstępnych), New Zone wizard (Typ strefy, Strefa wyszukiwania do przodu/wstecznego, Aktualizacja dynamiczna), FSRM (Zarządzanie przydziałami, Szablony przydziałów, Utwórz przydział…), NTFS/«Udostępnianie zaawansowane»/«Zaawansowane ustawienia zabezpieczeń», IPv4 properties (Win11, ncpa.cpl: все подписи), IIS («Dodaj witrynę sieci Web», «Edytuj powiązania», «Dodaj witrynę FTP»).

Оставлено / не проверено:
- Скриншоты Microsoft Learn почти отсутствуют; сверка по картинкам ZSE (30–60 на урок) выполнена для ключевых диалогов — см. раздел ниже.
- Не воспроизведено (не нужно для листов): Dostęp zdalny → «Wdróż DirectAccess», реальное прохождение VPN-трафика по туннелю (PPTP/SSTP — симуляция по состоянию), IPv6 в RRAS, профили NFS/«Udział SMB — aplikacje» в мастере нового udziału (выбор возможен, поведение как у «szybki»), Kreator interfejsu wybierania numeru, DFS, пользователи-списки «Rola»/«Czasowniki» в URL Authorization.

## Школа (ZSE Rzeszów) — ключевые находки

- Школа публикует полные ćwiczenia: Windows Server **2022** (лекции 01–15: VMware/VirtualBox, AD, пользователи/OU, клиент в домен, группы, скрипты, DHCP, RRAS, DNS, файловый сервер/FSRM, печать, MMC/RDP, IIS, FTP, GPO), Ubuntu Server 24.04, сети (теория zip), PSK.
- Оборудование PSK: **роутеры DrayTek Vigor** (сброс до заводских, DHCP, статическая аренда, VLAN на роутере, Wi-Fi) и **управляемый коммутатор** с веб-интерфейсом «System → System IP → Management VLAN», «VLAN → Port config (режимы ACCESS/GENERAL/TRUNK)», «VLAN config → CREATE» — это **не** TL-SG108E (Easy Smart); адрес по умолчанию 192.168.0.1, admin/admin. Если у школы экзамен на этом оборудовании, нужен отдельный симулятор (DrayTek + этот коммутатор).
- Ссылки добавлены на страницу «Теория» (блок «Материалы школы»).

## Сверка по скриншотам ZSE (WS2022, Фаза C2) — Windows

Скриншоты скачивались только в рабочую папку (в репозиторий и приложение не копировались); Playwright 1280 / iPhone 14 нашего симулятора сравнивались со скриншотами уроков 02, 03, 04, 07, 08, 09, 10, 13, 15.

### Подтверждено / исправлено термины (были «не подтверждены»)

| Термин | Итог | Источник |
|---|---|---|
| «Sprawdź przy zamykaniu poprawność ustawień» (IPv4) | **исправлено** → «Sprawdź przy zakończeniu poprawność ustawień» | скриншот урока 04, свойства TCP/IPv4 |
| «Kreator nowej strefy» vs «Kreator nowych stref» | **«Kreator nowych stref»** (заголовок окна, «Kreator nowych stref - Zapraszamy!», «Kończenie pracy Kreatora nowych stref»); пункт меню — «Nowa strefa…» | урок 09 |
| «Usługi plików i magazynowania» | **подтверждено** (список ролей: «…(Zainstalowano 2 z 12)», пункт меню навигации) | уроки 02, 08, 10 |
| «Kreator tworzenia folderów udostępnionych» | **«Kreator tworzenia folderu udostępnionego»** (единственное число, как в заголовке окна и в тексте урока 10); стартовая страница «… — Zapraszamy!» | урок 10 |

### Исправления, найденные при сверке

| Область | Было | Стало (по скриншотам WS2022 pl) |
|---|---|---|
| Add Roles: заголовки страниц | «Wybierz typ instalacji», «Wybierz serwer docelowy», «Wybierz role serwera», «Wybierz funkcje», «Potwierdź wybrane opcje instalacji»; пункт «Wybór serwera» | **Wybieranie typu instalacji / serwera docelowego / ról serwera / funkcji**, **Wybieranie usług ról**, **Potwierdzanie opcji instalacji**; пункт навигации **Wybieranie serwera** |
| Add Roles: список ролей | 20 ролей в произвольном порядке, нестандартные имена | **19 ролей в польском алфавитном порядке** (Dostęp zdalny, Hyper-V, Serwer DHCP, … Windows Server Update Services), имена: «Usługa Ochrona hosta», «Usługi federacyjne Active Directory (AD FS)», «Usługi LDS w usłudze Active Directory», «Usługi zarządzania prawami dostępu w usłudze Active Directory», «Usługi aktywacji zbiorczej», «Windows Deployment Services»; убран «Attestation kondycji urządzeń»; «Zdalny dostęp» → **Dostęp zdalny**; пометка **(Zainstalowano)** с заглавной |
| Add Roles: служебные окна | «Dodać funkcje wymagane dla X?»; чекбокс «W razie potrzeby automatycznie uruchom ponownie…» | **«Czy dodać funkcje wymagane przez funkcję X?»** (+ «Nie można zainstalować funkcji X, jeśli nie zostaną zainstalowane również…», «Dołącz narzędzia do zarządzania (jeśli dotyczy)»); **«Automatycznie uruchom ponownie serwer docelowy, jeśli będzie to potrzebne»** + предупреждение «Jeśli jest wymagane ponowne uruchomienie… Tak/Nie» |
| Add Roles: страницы ролей | у IIS подэлементы (FTP) были прямо в списке ролей; не было страницы «Usługi ról» | как в WS2022: страница роли (**«Dostęp zdalny»**, **«Rola Serwer sieci Web (IIS)»**) → **Wybieranie usług ról** (Routing + диалог «Dodaj funkcje», IIS: Wspólne funkcje HTTP/Przekierowanie HTTP, Zabezpieczenia/Autoryzacja adresów URL, Serwer FTP/Usługa FTP) |
| Server Manager: приветствие | «WITAMY W MENEDŻERZE SERWERA», синий блок | **«MENEDŻER SERWERA — ZAPRASZAMY!»**, оранжевые блоки SZYBKI START / CO NOWEGO / DOWIEDZ SIĘ WIĘCEJ слева, «1 Konfiguruj ten serwer lokalny»; разделитель «•» в строке «Menedżer serwera • Pulpit nawigacyjny» |
| DHCP: мастер зон | «Kreator nowego zakresu», «Dodawanie wykluczeń i opóźnienia», «Konfigurowanie opcji DHCP», «Aktywowanie zakresu», поле router/DNS одиночное | **«Kreator nowych zakresów»** (+ «… - Zapraszamy!», «Kończenie pracy Kreatora nowych zakresów»), **«Dodaj wykluczenia i opóźnienie»**, **«Konfiguruj opcje DHCP»**, **«Uaktywnij zakres»**, router и DNS — **списки с кнопками «Dodaj» / «Usuń»** (школа: «pamiętaj kliknąć Dodaj, a dopiero potem Dalej»: набранный, но не добавленный адрес не сохраняется) |
| DNS: мастер | «Kreator nowej strefy…» | **«Kreator nowych stref»**, чекбокс «Przechowuj strefę w usłudze Active Directory (dostępne, jeśli serwer DNS jest zapisywalnym kontrolerem domeny)», тексты страниц |
| GPMC | см. таблицу выше | «umieść tu link…», «Połącz z istniejącym obiektem zasad grupy…», «Źródłowy początkowy obiekt zasad grupy:» (тексты в quiz/howto/drill обновлены) |
| ADUC → новый пользователь | заголовок «Nowy obiekt — Użytkownik», не было «Inicjały» | **«Nowy obiekt - Użytkownik»**, поле **Inicjały** (в «Pełna nazwa»: «James JB. Bond») |
| IIS: «Dodawanie witryny sieci Web» | «Uruchom witrynę sieci Web natychmiast», не было подписей | **«Natychmiast uruchom witrynę sieci Web»**, «Uwierzytelnianie przekazywane», «Przykład: www.contoso.com lub marketing.contoso.com», пункты «Zarządzanie witryną sieci Web › Zatrzymaj/Uruchom/Ustawienia zaawansowane…»; FTP-мастер: «Bez protokołu SSL» |
| Nowy udział (Menedżer serwera) | трёхшаговый мини-мастер | **«Kreator nowego udziału»**: Wybieranie profilu → Lokalizacja udziału (wolumin / ścieżka niestandardowa, Przeglądaj…) → Nazwa udziału → Inne ustawienia (4 флажка) → Uprawnienia (+ «Dostosowywanie uprawnień…» = Zaawansowane ustawienia zabezpieczeń) → Potwierdzenie → Wyniki; профиль **Udział SMB — zaawansowany** добавляет страницы **Właściwości zarządzania udziałami** и **Klasyfikacja udziału** (FSRM-прототипы) |

## Закрыто в Фазе C2 (бывший список «кандидатов»)

| Экран | Что сделано |
|---|---|
| **Routing i dostęp zdalny** | роль **Dostęp zdalny** → служба ролей **Routing**; флаг «Otwórz kreatora Wprowadzenie» («Wdróż tylko sieć VPN» → консоль); консоль `rrasmgmt.msc` (Narzędzia): ПКМ на сервере → «Konfiguruj i włącz routing i dostęp zdalny», «Kreator instalacji serwera routingu i dostępu zdalnego» (Dostęp zdalny / **Translator adresów sieciowych** / VPN+NAT / Bezpieczne połączenie / **Konfiguracja niestandardowa**; «Połączenie internetowe NAT» с выбором публичного интерфейса; «Kończenie pracy…», «Uruchamianie Routing i dostęp zdalny»), IPv4 → Ogólne / **Trasy statyczne** («Nowa trasa statyczna»: Interfejs, Miejsce docelowe, Maska sieci, Brama, Metryka) / IGMP / **NAT** (Nowy interfejs…, Właściwości: prywatny/publiczny), «Wyłącz…», Uruchom/Zatrzymaj, Właściwości. **Маршрутизация в `net.ts` требует настроенного и запущенного RRAS** (роль + служба Routing + мастер + Routing LAN); статические маршруты сервера участвуют в `canPing`; NAT: клиенты за сервером достигают «внешней» стороны (ответ идёт на публичный адрес). Лаба 26-06-10 и её эталонное решение обновлены |
| **RRAS: dostęp zdalny VPN** | вариант мастера **«Dostęp zdalny (połączenie telefoniczne lub sieć VPN)»**, страницы **Sieć** и **Przypisywanie adresów IP** (Automatycznie / Z określonego zakresu adresów), узел **Klienci dostępu zdalnego** (Nazwa / Użytkownik / Adres IP / Protokół / Czas trwania), вкладка IPv4 со статическим пулом; Windows 11: **Ustawienia → Sieć i Internet → VPN → Dodaj połączenie VPN**, поля Dostawca usługi VPN / Nazwa połączenia / Nazwa lub adres serwera / Typ sieci VPN / Typ informacji logowania / Zapamiętaj moje informacje logowania; подключение PPTP/SSTP по состоянию с проверкой сервера, роли, RRAS, логина и свободного адреса пула |
| **Zarządzanie komputerem → Foldery udostępnione** | Udziały (ADMIN$, C$, IPC$ + свои, «Liczba połączeń klienta»; Nowy udział…, Zatrzymaj udostępnianie, Właściwości: Ogólne/limit, Publikowanie, Uprawnienia udziału, Zabezpieczenia), **Kreator tworzenia folderu udostępnionego** (4 пресета разрешений), **Sesje** и **Otwarte pliki** — реальные сессии клиентов из SMB-модели (Проводник на `\\сервер\udział`/сетевой диск, Notatnik с файлом на udziale) |
| **IIS: Przekierowanie HTTP** | служба роли `Web-Http-Redirect`; плитка и форма (adres docelowy, «dokładne miejsce docelowe», «tylko zawartość w tym katalogu», 301/302/307); Edge клиента показывает содержимое цели (на том же сервере) либо страницу с адресом и кодом |
| **IIS: Autoryzacja adresów URL** | служба роли `Web-Url-Auth`; список правил, «Dodaj regułę zezwalania/odmowy…» (wszyscy / anonimowi / role / użytkownicy); Edge без логина получает **401.2** при правиле «Odmów — anonimowi» |
| **IIS: Dodaj publikację FTP…** | на существующем сайте (2 страницы мастера), привязка ftp + раздел FTP (Uwierzytelnianie FTP / Reguły autoryzacji FTP) на странице сайта |
| Служба ролей в мастере Add Roles | «Dostęp zdalny → Routing», IIS «Przekierowanie HTTP», «Autoryzacja adresów URL» — **требуются** для соответствующих функций |

## Pack U2 — консоли Windows Server 2022 (сверка 2026-12-02)

| Экран | Различие по ZSE / Microsoft Learn pl-pl | Статус |
|---|---|---|
| ADUC: дерево i zapytania | «Zapisane kwerendy» вместо «Zapisane zapytania»; описания контейнеров отличались языком | Исправлено |
| ADUC: Nowy użytkownik | Неполная подпись старого имени входа | Исправлено |
| ADUC: Właściwości użytkownika | Не было реальных вкладок, полей Ogólne, Konto, Członek grup, кнопки Zastosuj/Pomoc | Исправлено |
| ADUC: Konto → Godziny logowania | Не было таблицы 7×24 и сохранения ограничения | Исправлено |
| ADUC: Konto → Zaloguj do | Не было диалога «Logowanie na stacjach roboczych» | Исправлено |
| DHCP: menu zakresu | Неполный набор команд контекстного меню | **Исправлено** (2026-12-03): Wyświetl statystyki… (Statystyka zakresu), Zaawansowane…, Uzgodnij… (Weryfikuj → «Baza danych jest spójna.»), Dezaktywuj/Aktywuj (с подтверждением), Konfiguruj przełączanie awaryjne…, Usuń, Odśwież, Eksportuj listę…, Właściwości (вкладки Ogólne / DNS / Zaawansowane: «Przypisz adresy IP dynamicznie do klientów: Tylko DHCP / Tylko BOOTP / Oba», «Nieograniczony»). Меню узлов: сервер — *Dezautoryzuj/Autoryzuj* (ZSE л.7), IPv4 — *Nowy zakres…*, *Uzgodnij wszystkie zakresy…*; *Pula adresów* — **Nowy zakres wykluczeń…** (диалог «Dodawanie wykluczenia», Dodaj/Zamknij); *Zastrzeżenia* — **Nowe zastrzeżenie…** (в реальной консоли этого пункта нет в меню самого zakresu — он на узле Zastrzeżenia, так и оставлено); *Opcje zakresu* — **Konfiguruj opcje…** (вкладки Ogólne/Zaawansowane, 003 Router, 006 Serwery DNS, 015 Nazwa domeny DNS, W górę/W dół). Добавлены узлы *Zasady*, *Filtry*. Состояние: `DhcpScope.serve` (BOOTP-only зона не раздаёт DHCP), `unlimited`, `ddns`; несколько адресов 003 — шлюз первый |
| DHCP: Zastrzeżenia | Отсутствовал выбор «Obsługiwane typy» DHCP/BOOTP/Oba | **Исправлено**: «Obsługiwane typy: Oba / Tylko DHCP / Tylko BOOTP» (по умолчанию Oba, ZSE л.7), окно остаётся открытым после «Dodaj» как в оригинале; Właściwości резервирования; «Tylko BOOTP» не выдаётся клиенту DHCP (тест) |
| DNS: rekordy i strefy | Неточные подписи MX/SOA, динамических обновлений, времени «statyczna» | **Исправлено** по скриншотам ZSE л.9 (Windows Server 2022 PL): мастер зон (Strefa podstawowa / pomocnicza / skrótowa с описаниями, «Przechowuj strefę w usłudze Active Directory (dostępne, jeśli serwer DNS jest zapisywalnym kontrolerem domeny)», zakres replikacji с 4 вариантами, IPv4/IPv6, Identyfikator sieci, Plik strefy, Serwery główne для pomocniczej/skrótowej, Aktualizacja dynamiczna с описаниями, итоговая страница); «(identyczny jak folder nadrzędny)», «statyczna», «Adres startowy uwierzytelnienia (SOA)», «Nowa usługa wymiany poczty (MX)…», меню зоны (Aktualizuj plik danych serwera, Załaduj ponownie, Nowa domena…, Nowe delegowanie…, DNSSEC…); диалоги Nowy host (Dodaj hosta → Gotowe), Nowy alias (CNAME) с «Przeglądaj…», MX с priorytetem, PTR; Właściwości rekordu A с «Aktualizuj skojarzony rekord wskaźnika (PTR)»; Właściwości strefy: Ogólne, **SOA** (Numer seryjny/Zwiększ, Serwer podstawowy, Osoba odpowiedzialna, Interwał odświeżania, Interwał ponawiania prób, Wygasa po, Minimalny (domyślny) czas wygaśnięcia (TTL), TTL rekordu), Serwery nazw (Dodaj → NS), WINS, Transfery stref. Модель: `DnsZone.soa/kind/masters/xfer/ns`; каждое изменение увеличивает серийный номер; pomocnicza/skrótowa без второго сервера — «Nie załadowano» и не отвечает. `ping` псевдонима показывает каноническое имя (как в ZSE л.9) |
| GPO: drzewo ADMX | Укороченная подпись ADMX и отличающееся «Przekierowanie folderu» | Частично: подпись ADMX исправлена |
| IIS: strona główna i płytki | «Strona główna», «Błędy», «Przekierowanie HTTP» и неполный набор FTP | Исправлено |
| IIS: publikacja FTP | Неточные заголовок, WHO, кнопки и подписи виртуального hosta | Частично: основные строки исправлены |
| Zarządzanie drukowaniem | «Drukarki nie gotowe» вместо «Drukarki niegotowe» | **Исправлено**: «Drukarki niegotowe»; узлы Filtry niestandardowe показывают число элементов, как оригинал: «Wszystkie drukarki (N)», «Wszystkie sterowniki (N)», «Drukarki niegotowe (N)», «Drukarki z zadaniami (N)»; меню узла фильтров «Dodaj nowy filtr drukarki… / sterownika…» |
| RRAS | Названия страниц мастера совпадают; различия только в описаниях | Не требует изменения |
| FSRM | Дерево, przydziały и osłanianie требуют полной сверки диалогов | **Исправлено** по скриншотам ZSE л.10: «Tworzenie przydziału» (Utwórz przydział w ścieżce / Automatycznie zastosuj szablon…, «Utwórz właściwości pochodne od tego szablonu przydziału (zalecane)», «Zdefiniuj właściwości niestandardowe przydziału» + «Właściwości niestandardowe…» → «Właściwości przydziału dla …» с Kopiuj, Limit miejsca, **Przydział sztywny / elastyczny**, Progi powiadomień, Wyłącz przydział; после Utwórz — «Zapisywanie właściwości niestandardowych jako szablonu»), «Podsumowanie właściwości przydziału» с порогами шаблона; колонки «Dopasuj szablon», тип «Sztywny/Elastyczny». **Встроенные шаблоны квот в польской системе — английские** (на скриншоте ZSE: 10 GB Limit, 100 MB Limit, 2 GB Limit, 200 MB Limit Reports to User, 200 MB Limit with 50 MB Extension …) — польские названия из задания («Limit 100 MB»…) не использованы. Узел — «Zarządzanie osłonami plików» (так на скриншоте, не «osłanianiem»), + «Wyjątki osłon plików»; «Tworzenie osłony plików» с «Aktywne / Pasywne osłanianie» |

Ещё не сверено в пакете U2 (2026-12-03): названия **шаблонов osłon plików** и **grup plików** оставлены польскими («Blokuj pliki audio i wideo», «Pliki audio i wideo»…) — на скриншотах ZSE их нет; если и они в реальной системе английские (как шаблоны квот), их нужно заменить вместе с проверками ws-quota. Вкладки уведомлений FSRM, «Starzenie…», «Powiadom…», DNSSEC, Zasady/Filtry DHCP — только интерфейс без модели. Трансфер зоны pomocniczej невозможен — на стенде один DNS-сервер.

## Что осталось

1. Роутер: скриншотное сравнение при реальных данных школы (какой именно WR840N — V4/V5/V6/V7 — и какой DrayTek).
2. Коммутатор: подтвердить по реальному железу школы модель (см. выше), при необходимости — отдельный стиль.
3. Windows: сверка остальных диалогов школы (точные записи на вкладке Inspekcja и редактирование аудита, FSRM-уведомления/правила классификации, серверы печати/lekcja 11, MMC-RDP/lekcja 12) — по скриншотам из `https://zse.rzeszow.pl/windows/2022/…`.
4. FTP-клиент (`ftp 192.168…`, браузер `ftp://`) в симуляторе клиента отсутствует: FTP-сайты и публикации только настраиваются.
5. Прогон 3 листов на реальном оборудовании (пункт 3 фазы C) — не выполнялся.

## Ubuntu Server 24.04 — terminal (`src/sim/linux/*`, Фаза U3)

Дата сверки: 2026-12-02. Источники: официальная документация Ubuntu/man-pages, вывод реальных утилит Ubuntu 24.04 (noble, util-linux 2.39, iproute2 6.1, systemd 255, samba 4.19, OpenSSH 9.6, nano 7.2), уроки ZSE `zse.rzeszow.pl/ubuntu`.

Сверено без расхождений (вывод идентичен или отличается только динамическими значениями): приглашение `user@host:~$` с цветами PS1, `ip a`/`ip r`/`ip link` (proto dhcp/kernel, metric 100, valid_lft), `ss -tuln`, `df -h`, `lsblk`, `fdisk -l` (gpt, «Disk model: VBOX HARDDISK»), `systemctl status` (●/×, Loaded/Active/Docs/CGroup, journal-строки `Dec  2 18:24:01 serwer systemd[1]:`), `apt update`/`apt install` (Get/Fetched/Unpacking/Setting up/Processing triggers, lock-файлы без root: `E: Could not open lock file …`), `ping`, `passwd` (Change password / updated successfully), `useradd`/`usermod`/`userdel` (Usage-тексты, `cannot lock /etc/passwd`), `chmod`/`chown` (`invalid mode`, `cannot access`), `ls -l`, `mount`, `hostnamectl`, `os-release` (noble), `free -h`, `uptime`, polkit-диалоги `==== AUTHENTICATING FOR org.freedesktop.systemd1.manage-units ====`, `command not found` / `Command 'X' not found, but can be installed with: sudo apt install …` для net-tools/at, `sudo -l` (Matching Defaults entries … `(ALL : ALL) ALL`), `dhcpd -t` (ISC 4.4.3-P1 banner), `netplan apply/get/status` (PermissionError [Errno 13] без root — файлы netplan 600 root:root), ошибки YAML netplan с номером строки и `^`.

| Экран/команда | Различие | Статус |
|---|---|---|
| MOTD | не было секции обновлений/ESM | **исправлено**: `Expanded Security Maintenance for Applications is not enabled.`, `0 updates can be applied immediately.`, `Enable ESM Apps…`, `See https://ubuntu.com/esm or run: sudo pro status` |
| `systemctl --failed` | показывал все юниты вместо только упавших и без итоговой строки | **исправлено**: фильтр `failed`, строка `N loaded units listed.` (добавлена и к `systemctl list-units`) |
| `systemctl enable/disable` | для любых юнитов печатал и SysV-синхронизацию, и `Created symlink`/`Removed` смешанно; повторный enable ничего не выводил | **исправлено**: SysV-юниты (isc-dhcp-server, apache2, smbd, nmbd, vsftpd — поле `sysv` в `services.ts`) печатают `Synchronizing state … / Executing: …systemd-sysv-install enable|disable` всегда; нативные юниты — `Created symlink … → /usr/lib/systemd/system/X.service.` только при реальном создании |
| `testparm` | `Server role: STANDALONE_SERVER`, не было строки про GnuTLS | **исправлено**: `Server role: ROLE_STANDALONE` (+ маппинг MEMBER_SERVER→`ROLE_DOMAIN_MEMBER`, AD DC→`ROLE_ACTIVE_DIRECTORY_DC`), строка `Weak crypto is allowed by GnuTLS (e.g. NTLM as a compatibility fallback)` |
| `ip route add` (без аргументов) | падал с внутренней ошибкой (`Cannot read properties of undefined`) | **исправлено**: `Error: either "to" is duplicate, or "Nexthop" is a garbage.` |
| `ip route add <prefix>` без nexthop/dev | `Error: Device for nexthop is not up.` | **исправлено** → `Error: Nexthop device is not up.` (формулировка iproute2) |
| `ssh host`: authenticity-подтверждение | `host (host)` вместо IP; фиктивный fingerprint `SIMULATED…`; не было `Warning: Permanently added` | **исправлено**: резолв `localhost→127.0.0.1` / hostname→свой адрес; правдоподобный `SHA256:`-отпечаток (43 символа, детерминированный от hostname); `Warning: Permanently added 'X' (ED25519) to the list of known hosts.`; запись в `~/.ssh/known_hosts` |
| `nano` (экран редактора) | нижняя панель: только кнопки `^O Zapisz`/`^X Wyjdź` по-польски; промпты Tak/Nie/Anuluj | **исправлено**: реальные два ряда подсказок nano 7.2 — `^G Help ^O Write Out ^W Where Is ^K Cut ^T Execute ^C Location` / `^X Exit ^R Read File ^\ Replace ^U Paste ^J Justify ^/ Go To Line`; промпт `Save modified buffer? (Answering No will DISCARD changes)` с `Y Yes`/`N No`/`^C Cancel`; `File Name to Write:` с `^T To Files` |
| `ssh` после логина | печатает короткое приветствие и возвращается в локальный shell — интерактивной удалённой сессии нет | оставлено: localhost — та же машина; удалённые команды `ssh host cmd` работают |
| `netplan set` | выдаёт подсказку «edytuj plik» вместо записи в YAML | оставлено: в листах конфигурация идёт через nano; текст помечен как подсказка симулятора |
| `ip route add` / `del` без аргументов (del) | текст `…"Nexthop" is a garbage.` — принят как для add | оставлено: краевой случай |


## Пакет U1 (2026-12-02): базовая оболочка Windows Server 2022 (PL)

Аудит экранов `app/src/sim/pc/{PcSim,apps-server,apps-net,apps-sys,apps-files,settings,shell*,ui}.tsx`
по Microsoft Learn pl-pl и урокам ZSE Rzeszów.

| Экран | Разница | Статус |
|---|---|---|
| Kreator dodawania ról i funkcji — левая навигация | «Wybieranie serwera» | **«Wybór serwera» — исправлено** |
| Pulpit nawigacyjny — плитки SZYBKI START | «1 Konfiguruj ten serwer lokalny» | **«Skonfiguruj ten serwer lokalny» — исправлено** |
| Server Manager: меню Narzędzia | не хватало инструментов | **добавлены: Monitor zasobów, Menedżer funkcji Hyper-V, Menedżer klastra trybu failover, Menedżer równoważenia obciążenia sieciowego, Serwer zasad sieciowych, Usługi wdrażania systemu Windows, Kopia zapasowa systemu Windows Server, Windows PowerShell (x86)** — видны по установленным ролям/функциям, как в реальном |
| Диалоги «Dodaj funkcje» | «(jeśli ma zastosowanie)» | **«(jeśli dotyczy)» — исправлено** |
| ncpa.cpl — контекстное меню адаптера | порядок «Wyłącz, Stan, …» | **«Stan, Wyłącz/Włącz, Diagnozuj, Połączenia mostkowe, Utwórz skrót, Usuń, Zmień nazwę, Właściwości» — исправлено** |
| ncpa.cpl — панель команд | лишняя кнопка «Organizuj» (Windows 7) | **убрана — исправлено** |
| Właściwości: TCP/IPv4 | «Sprawdź przy zakończeniu poprawność ustawień» | **«Sprawdź poprawność ustawień przy zakończeniu» — исправлено** |
| Zaawansowane TCP/IP — заголовок | «Zaawansowane ustawienia TCP/IP» | **«Zaawansowane ustawienia protokołu TCP/IP» — исправлено** |
| Właściwości zapory (профили) | «Włączony/Wyłączony (zalecane)» | **«Włączone (zalecane)» / «Wyłączone» — исправлено** |
| Win+X | «Menedżer urządzeń» открывал Zarządzanie komputerem | **открывает devmgmt.msc — исправлено** |
| cmd на сервере | баннер клиента «Version 10.0.22631» | **«Microsoft Windows [Version 10.0.20348.2227]» — исправлено** |
| Ekran blokady / logowanie | Ctrl+Alt+Del, «Hasło egzaminacyjne jest już wpisane — naciśnij →», «Niepoprawna nazwa użytkownika lub hasło…» | ok |
| Zarządzaj | Dodaj role i funkcje / Usuń role i funkcje / Dodaj serwery / Utwórz grupę serwerów / Właściwości Menedżera serwera | ok |
| Страницы мастера | Zanim rozpoczniesz → Typ instalacji → Wybór serwera → Role → (Usługi ról) → Funkcje → Potwierdzenie → Wyniki, «Dalej/Wstecz/Zainstaluj/Anuluj», «Automatycznie uruchom ponownie serwer docelowy…» | ok |
| Serwer lokalny — Właściwości | все ссылки (Nazwa komputera, Grupa robocza/Domena, Zapora, Zdalne zarządzanie, Pulpit zdalny, NIC Teaming, Ethernet, Wersja, Sprzęt, Aktualizacje, Defender AV, IE ESC, Strefa czasowa, RAM, Dysk, Zainstalowane role) | ok |
| Karta «Stan» адаптера | Połączenie/Aktywność, Właściwości/Wyłącz/Diagnozuj/Zamknij, «Szczegóły…» | ok |
| Zarządzanie komputerem | дерево Narzędzia systemowe (Podgląd zdarzeń, Foldery udostępnione, Użytkownicy i grupy lokalne, Menedżer urządzeń) + Zarządzanie dyskami + Usługi i aplikacje; вкладки пользователя Ogólne/Członek grupy/Profil | ok; **Zarządzanie dyskami и Usługi — сделано (2026-12-03)**: Magazyn → Zarządzanie dyskami, Usługi i aplikacje → Usługi |
| Zapora z zabezpieczeniami zaawansowanymi | Reguły przychodzące/wychodzące/zabezpieczeń połączeń/Monitorowanie, мастер Nowa reguła (Typ reguły → Protokół i porty → Akcja → Profil → Nazwa), обзор профилей | ok |
| Panel sterowania / Ustawienia / Eksplorator | вид категорий, Udostępnianie/Zabezpieczenia во Właściwości папки, меню Plik/Akcja/Widok/Pomoc в MMC | ok |
| PowerShell | баннер «Windows PowerShell / Copyright (C)… / Zainstaluj najnowszą wersję… aka.ms/PSWindows» | ok |

Сделано (2026-12-03): «Zarządzanie dyskami» (diskmgmt.msc, Win+X, compmgmt → Magazyn) — список томов (Wolumin, Układ, Typ,
System plików, Stan, Pojemność, Wolne miejsce, % wolnego), карта дисков (Dysk 0 / Dysk 1, Podstawowy/Nieznany, Online /
Nie zainicjowano, Nieprzydzielone), окно «Inicjowanie dysku» (MBR / GPT), Kreator nowych woluminów prostych, Zmień literę
dysku i ścieżki, Formatuj, Rozszerz / Zmniejsz wolumin, Usuń wolumin, Oznacz partycję jako aktywną, Konwertuj na dysk
GPT/MBR; diskpart (list/select/clean/convert/create partition primary/format/assign/active/extend/delete) и Get-Disk,
Get-Volume, Get-Partition, Initialize-Disk. «Usługi» (services.msc, compmgmt → Usługi i aplikacje → Usługi, Menedżer serwera
→ Narzędzia → Usługi): Nazwa, Opis, Stan, Typ uruchomienia, Logowanie jako; Właściwości (Ogólne / Logowanie / Odzyskiwanie /
Zależności); sc query/qc/start/stop/config, net start/stop, Get/Start/Stop/Restart/Set-Service. Службы ролей связаны
с реальным состоянием (W3SVC, ftpsvc, DNS, DHCPServer, Spooler, LanmanServer; RemoteAccess = состояние RRAS).
Не проверено по живой системе: точные польские строки вывода `sc` (NAZWA_USŁUGI, POWODZENIE/NIEPOWODZENIE) и подписи
«Automatyczny (opóźnione uruchomienie)» — взяты по памяти, сверить на ПК в ZSE.
