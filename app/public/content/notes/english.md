# Английский в ИТ (Język angielski w IT)

Отдельного экзамена по английскому на INF.02 нет, но английские слова
встречаются в вопросах постоянно: в сокращениях, сообщениях программ и
названиях функций. Хорошая новость: почти все термины «прозрачные» — если
знать перевод частей слова, смысл угадывается сам.

## Как это встречается на экзамене

**Простыми словами.** Аббревиатура — это сжатое описание того, что делает
технология. Если вы помните полную форму, ответ часто «написан» прямо в ней:
Dynamic Host Configuration Protocol — «протокол динамической настройки
хостов» — значит, DHCP раздаёт настройки автоматически.

- В банке вопросов INF.02 английские слова появляются в виде **расшифровок
  аббревиатур** (np. «ARP (Address Resolution Protocol)»), пометок «(ang. …)»,
  сообщений программ и BIOS («PAPER JAM», «403 Forbidden», «Display switch
  is set incorrectly») и названий функций устройств.
- Стратегия: знать **полную форму аббревиатуры** — по ней часто угадывается
  ответ (Dynamic Host **Configuration** → автоконфигурация; Trivial File
  **Transfer** → передача файлов).

**Пример.** Вопрос: «Który protokół służy do przesyłania plików?» Варианты:
SMTP, TFTP, SNMP, ICMP. Расшифровываем: Simple Mail **Transfer** — почта;
Trivial **File Transfer** — файлы; Simple **Network Management** —
управление; Internet **Control Message** — служебные сообщения. Ответ —
**TFTP**.

**Ловушки на экзамене**

- Слово «Transfer» есть и в SMTP, и в FTP, и в HTTP. Смотрите, **что** именно
  передаётся: Mail, File, Hypertext.
- «Simple» в названии не означает «небезопасный» или «устаревший».

**Проверь себя**

1. Как расшифровывается DHCP и что из этого следует?
   <details><summary>Ответ</summary>Dynamic Host Configuration Protocol — автоматическая настройка узлов (раздача IP-адресов).</details>
2. Что передаёт протокол с «Mail» в названии?
   <details><summary>Ответ</summary>Почту: SMTP — Simple Mail Transfer Protocol.</details>

## Расшифровки аббревиатур (najczęstsze skróty)

**Простыми словами.** Ниже сокращения сгруппированы по темам. Читайте
английскую расшифровку по словам — она объясняет смысл. Полезные
«кирпичики»: Protocol — протокол, Transfer — передача, Network — сеть,
Access — доступ, Service — служба, Control — управление, Secure — защищённый.

### Протоколы (protokoły)

| Аббревиатура | English | Polski | Русский |
|---|---|---|---|
| ARP / RARP | (Reverse) Address Resolution Protocol | protokół odwzorowania adresów | протокол разрешения адресов |
| DHCP | Dynamic Host Configuration Protocol | dynamiczna konfiguracja hostów | динамическая настройка узлов |
| DNS | Domain Name System | system nazw domenowych | система доменных имён |
| FTP / TFTP / FTPS | (Trivial) File Transfer Protocol (Secure) | protokół przesyłania plików | протокол передачи файлов |
| HTTP(S) | Hypertext Transfer Protocol (Secure) | protokół przesyłania hipertekstu | протокол передачи гипертекста |
| ICMP | Internet Control Message Protocol | protokół komunikatów kontrolnych | протокол управляющих сообщений |
| IGMP | Internet Group Management Protocol | zarządzanie grupami multicast | управление группами |
| SMTP | Simple Mail Transfer Protocol | protokół przesyłania poczty | простой протокол передачи почты |
| POP3 / IMAP | Post Office Protocol / Internet Message Access Protocol | odbieranie poczty | получение почты |
| SNMP | Simple Network Management Protocol | zarządzanie siecią | простой протокол управления сетью |
| SSH | Secure Shell | bezpieczna powłoka | защищённая оболочка |
| RDP | Remote Desktop Protocol | pulpit zdalny | удалённый рабочий стол |
| SIP / VoIP | Session Initiation Protocol / Voice over IP | telefonia internetowa | установление сеанса / голос по IP |
| TCP / UDP | Transmission Control / User Datagram Protocol | protokół sterowania transmisją / datagramów użytkownika | — |

Пояснения:

- **ARP** — по известному IP узнаёт MAC («Address Resolution» — «выяснение
  адреса»). RARP (Reverse) — наоборот.
- **TFTP** — «Trivial» = упрощённый: без паролей, используется для загрузки
  прошивок. FTPS — FTP с шифрованием (Secure).
- **ICMP** — служебные сообщения сети; его использует `ping`.
- **POP3** забирает почту с сервера, **IMAP** работает с ней прямо на сервере.
- **TCP** — с подтверждением доставки, **UDP** — без него («datagram»).

### Сети и коммутация (sieci i przełączanie)

| Аббревиатура | English | Polski | Русский |
|---|---|---|---|
| NAT | Network Address Translation | translacja adresów sieciowych | трансляция сетевых адресов |
| VPN | Virtual Private Network | wirtualna sieć prywatna | виртуальная частная сеть |
| VLAN | Virtual Local Area Network | wirtualna sieć lokalna | виртуальная ЛВС |
| STP / RSTP | (Rapid) Spanning Tree Protocol | protokół drzewa rozpinającego | протокол связующего дерева |
| QoS | Quality of Service | jakość usług | качество обслуживания |
| CSMA/CD, CSMA/CA | Carrier Sense Multiple Access with Collision Detection / Avoidance | wielodostęp z wykrywaniem / unikaniem kolizji | множественный доступ с обнаружением / избеганием коллизий |
| CRC | Cyclic Redundancy Check | cykliczna kontrola nadmiarowa | циклический избыточный код |
| MAC | Media Access Control | adres fizyczny (sprzętowy) | управление доступом к среде |
| LLC | Logical Link Control | sterowanie łączem logicznym | управление логическим каналом |
| TTL | Time To Live | czas życia pakietu | время жизни |
| SSID | Service Set Identifier | identyfikator sieci bezprzewodowej | имя беспроводной сети |
| IBSS | Independent Basic Service Set | sieć ad-hoc | независимый набор услуг |
| RMON | Remote Network Monitoring | zdalne monitorowanie sieci | удалённый мониторинг |

Пояснения:

- **CSMA/CD**: Carrier Sense — «слушаю несущую», Multiple Access — общий
  доступ, Collision Detection — обнаружение коллизий (Ethernet). CA —
  Avoidance, избегание (Wi‑Fi).
- **TTL** — «время жизни»: каждый роутер уменьшает его на 1.
- **SSID** — имя Wi‑Fi сети, которое видно в списке сетей.
- **MAC** в сетях — физический адрес карты; в расшифровке это ещё и
  подуровень «Media Access Control» канального уровня (вместе с LLC).

### Кабели и стандарты (okablowanie i normy)

| Аббревиатура | English | Polski | Русский |
|---|---|---|---|
| MDF / FD / BD / CD | Main Distribution Frame / Floor / Building / Campus Distributor | punkt dystrybucyjny główny / kondygnacyjny / budynkowy / kampusowy | распределительный пункт |
| NEXT | Near End Crosstalk | przenik zbliżny | переходная помеха на ближнем конце |
| PoE | Power over Ethernet | zasilanie przez Ethernet | питание по Ethernet |
| ISO / IEEE / IETF / ANSI | International Organization for Standardization / Institute of Electrical and Electronics Engineers / Internet Engineering Task Force / American National Standards Institute | organizacje normalizacyjne | организации стандартизации |
| RFC | Request For Comments | dokumenty standardów Internetu | документы стандартов Интернета |

Пояснения:

- **F**loor = этаж, **B**uilding = здание, **C**ampus = территория,
  **M**ain = главный.
- **NEXT**: Near End = ближний конец, Crosstalk = перекрёстная помеха.
- **RFC** («просьба о комментариях») — так исторически называются документы
  стандартов Интернета; их публикует IETF.

### Безопасность, лицензии, Windows (bezpieczeństwo, licencje, Windows)

| Аббревиатура | English | Polski | Русский |
|---|---|---|---|
| OEM / CAL | Original Equipment Manufacturer / Client Access License | licencja OEM / dostępowa | — |
| DDoS | Distributed Denial of Service | rozproszona odmowa usługi | распределённый отказ в обслуживании |
| AES / DES | Advanced / Data Encryption Standard | szyfrowanie symetryczne | симметричное шифрование |
| UNC | Universal Naming Convention (`\\serwer\udział`) | ścieżka sieciowa | сетевой путь |
| IIS | Internet Information Services | serwer WWW Microsoft | веб-сервер Microsoft |
| AD DS | Active Directory Domain Services | usługi domenowe AD | доменные службы AD |
| WDS | Windows Deployment Services | usługi wdrażania systemu | службы развёртывания |
| SMB / NFS | Server Message Block / Network File System | udostępnianie plików | общий доступ к файлам |

Пояснения:

- **DDoS**: Distributed = распределённая (с многих адресов), Denial of
  Service = отказ в обслуживании.
- **UNC** — путь вида `\\serwer\udział` в Проводнике или `net use`.
- **WDS** — установка Windows по сети на много компьютеров.

### Оборудование (sprzęt)

| Аббревиатура | English | Polski | Русский |
|---|---|---|---|
| MTBF | Mean Time Between Failures | średni czas między awariami | средняя наработка на отказ |
| UPS | Uninterruptible Power Supply | zasilacz awaryjny | ИБП |
| FPU / ALU | Floating Point Unit / Arithmetic Logic Unit | jednostka zmiennoprzecinkowa / arytmetyczno-logiczna | — |
| SLI | Scalable Link Interface | łączenie dwóch kart graficznych | связка видеокарт |
| BSOD | Blue Screen of Death | niebieski ekran | синий экран |

Пояснения:

- **MTBF** — чем больше, тем надёжнее устройство (дольше работает между
  поломками).
- **UPS**: Uninterruptible = «непрерываемое» питание.

**Ловушки на экзамене**

- MAC в вопросах про адреса — физический адрес; не путайте с macOS.
- RFC публикует **IETF**, а не IEEE (IEEE — стандарты 802.x).
- AES и DES — симметричные (один ключ).

**Проверь себя**

1. Как расшифровывается NAT?
   <details><summary>Ответ</summary>Network Address Translation — translacja adresów sieciowych.</details>
2. Что означает буква D в DDoS?
   <details><summary>Ответ</summary>Distributed — распределённая атака с многих адресов.</details>
3. Какой протокол по IP-адресу находит MAC-адрес?
   <details><summary>Ответ</summary>ARP (Address Resolution Protocol).</details>

## Слова и фразы (słownictwo)

**Простыми словами.** Это слова, которые встречаются в вопросах, в меню
устройств и в сообщениях об ошибках. Под каждой группой — пример фразы,
в которой слово реально встречается.

### Сеть (sieć)

| English | Polski | Русский |
|---|---|---|
| access point | punkt dostępu | точка доступа |
| acknowledgment (ACK) | potwierdzenie | подтверждение |
| bandwidth / throughput | pasmo / przepustowość | полоса / пропускная способность |
| bridge | most | мост |
| broadcast storm | burza rozgłoszeniowa | широковещательный шторм |
| collision domain | domena kolizyjna | домен коллизий |
| default gateway | brama domyślna | шлюз по умолчанию |
| hub | koncentrator | концентратор |
| router | ruter | маршрутизатор |
| switch | przełącznik | коммутатор |
| store and forward | zapamiętaj i prześlij | с промежуточным хранением |
| subnet mask | maska podsieci | маска подсети |
| token | żeton | маркер |
| trunk | łącze trunkowe | магистральный порт |
| wireless | bezprzewodowy | беспроводной |
| loopback | pętla zwrotna | петля |
| sniffer | analizator pakietów | сниффер |
| trap (SNMP) | pułapka, powiadomienie | ловушка (уведомление) |

Примеры употребления:

- «Configure the **default gateway** on the client.» — укажите шлюз по
  умолчанию (адрес роутера) на клиенте.
- «**Bandwidth**» — теоретическая полоса канала, «**throughput**» — реальная
  пропускная способность, которая получилась.
- «**Loopback**» — адрес 127.0.0.1, «петля» обратно на свой же компьютер.
- «SNMP **trap**» — сообщение, которое агент сам отправляет менеджеру.

### Кабели и монтаж (okablowanie)

| English | Polski | Русский |
|---|---|---|
| crimping tool | zaciskarka | обжимной инструмент |
| punch-down tool | narzędzie uderzeniowe | ударный инструмент |
| crosstalk | przesłuch, przenik | перекрёстная помеха |
| patch panel | panel krosowy | коммутационная панель |
| twisted pair | skrętka | витая пара |
| cable tester | tester okablowania | кабельный тестер |
| fiber optic | światłowód | оптоволокно |
| crossover cable | kabel skrosowany | перекрёстный кабель |
| straight-through cable | kabel prosty | прямой кабель |
| outlet / socket | gniazdo | розетка / гнездо |

Примеры употребления:

- «Use a **crimping tool** to attach the RJ45 plug.» — обжать вилку.
- «Use a **punch-down tool** to terminate wires in the **patch panel**.» —
  забить жилы в патч-панель ударным инструментом.

### Безопасность (bezpieczeństwo)

| English | Polski | Русский |
|---|---|---|
| firewall | zapora sieciowa | межсетевой экран |
| keylogger | rejestrator klawiszy | клавиатурный шпион |
| malicious software (malware) | złośliwe oprogramowanie | вредоносное ПО |
| phishing | wyłudzanie danych | фишинг |
| authentication | uwierzytelnianie | аутентификация |
| encryption | szyfrowanie | шифрование |
| permission | uprawnienie | право доступа |
| Forbidden (403) | zabroniony, brak uprawnień | запрещено, нет прав |

Примеры употребления:

- «**Access denied**: you do not have **permission**.» — нет права доступа.
- «**403 Forbidden**» в браузере — сервер понял запрос, но доступ запрещён.

### Система и службы (system i usługi)

| English | Polski | Русский |
|---|---|---|
| device driver | sterownik urządzenia | драйвер устройства |
| plug-in | wtyczka, dodatek | плагин |
| update / upgrade | aktualizacja / uaktualnienie | обновление / модернизация |
| troubleshooting | rozwiązywanie problemów | устранение неисправностей |
| backup | kopia zapasowa | резервная копия |
| restore point | punkt przywracania | точка восстановления |
| safe mode | tryb awaryjny | безопасный режим |
| settings | ustawienia | настройки |
| shortcut | skrót | ярлык |
| share | udział, udostępniać | общий ресурс, делиться |
| user account | konto użytkownika | учётная запись |
| disk partition | partycja dysku | раздел диска |
| file system | system plików | файловая система |
| lease | dzierżawa (DHCP) | аренда |
| lease time | czas dzierżawy | время аренды |
| reservation | zastrzeżenie (rezerwacja) | резервирование |
| forward lookup zone | strefa wyszukiwania do przodu | зона прямого просмотра |
| domain controller | kontroler domeny | контроллер домена |
| group policy | zasady grupy | групповая политика |

Примеры употребления:

- «**Update**» — обновление той же версии (исправления), «**upgrade**» —
  переход на новую версию или более мощное железо.
- «DHCP **lease**» — адрес выдаётся «в аренду» на **lease time**;
  «**reservation**» — один и тот же адрес всегда для конкретного MAC.
- «Start Windows in **Safe Mode**» — запуск с минимумом драйверов, чтобы
  найти неисправность.

### Оборудование и принтеры (sprzęt i drukarki)

| English | Polski | Русский |
|---|---|---|
| power supply | zasilacz | блок питания |
| motherboard | płyta główna | материнская плата |
| heatsink / fan | radiator / wentylator | радиатор / вентилятор |
| hard drive | dysk twardy | жёсткий диск |
| overclocking | podkręcanie | разгон |
| unlocked multiplier | odblokowany mnożnik | разблокированный множитель |
| hot-plug / hot-swap | podłączanie „na gorąco” | горячее подключение |
| ink cartridge | pojemnik z tuszem | картридж с чернилами |
| toner | toner | тонер |
| drum | bęben | барабан |
| fuser | zespół utrwalający | узел термозакрепления |
| feed / tray | podajnik / zasobnik | подача / лоток |
| paper jam | zacięcie papieru | замятие бумаги |

Примеры употребления:

- «**PAPER JAM** in **tray** 2» — замятие бумаги в лотке 2.
- «Replace the **toner** cartridge», «the **drum** is worn» — тонер
  закончился, барабан изношен (лазерный принтер).
- «**Unlocked multiplier**» — процессор можно разгонять (у Intel —
  модели с буквой K).

### Документы (dokumenty)

| English | Polski | Русский |
|---|---|---|
| warranty | gwarancja | гарантия |
| license agreement | umowa licencyjna | лицензионное соглашение |

- «By installing, you accept the **license agreement** (EULA).» — устанавливая,
  вы принимаете лицензионное соглашение.

**Ловушки на экзамене**

- «Trap» — не «ловушка-атака», а уведомление SNMP.
- «Share» в Windows — общий ресурс (udział), а не «поделиться в соцсети».
- «Token» в сетях — маркер Token Ring, а не «токен входа».

**Проверь себя**

1. Как по-польски «subnet mask»?
   <details><summary>Ответ</summary>Maska podsieci.</details>
2. Что означает «hot-swap»?
   <details><summary>Ответ</summary>«Горячее» подключение или замена — без выключения устройства.</details>
3. Чем отличаются update и upgrade?
   <details><summary>Ответ</summary>Update — обновление (aktualizacja), upgrade — модернизация, переход на новую версию (uaktualnienie).</details>

## 10 примеров предложений

**Простыми словами.** Типичные фразы из инструкций и сообщений. Читайте
английский вариант вслух, затем проверьте себя по переводу. Выделенные
слова — из словаря выше.

1. **The router forwards packets between different networks.** — Ruter
   przekazuje pakiety między różnymi sieciami. — Маршрутизатор пересылает
   пакеты между разными сетями.
2. **A switch creates a separate collision domain on each port.** —
   Przełącznik tworzy osobną domenę kolizyjną na każdym porcie. — Коммутатор
   создаёт отдельный домен коллизий на каждом порту.
3. **DHCP automatically assigns IP addresses to client computers.** — DHCP
   automatycznie przydziela adresy IP komputerom klienckim. — DHCP
   автоматически назначает IP-адреса клиентским компьютерам.
4. **Disable SSID broadcast and enable WPA2 encryption.** — Wyłącz
   rozgłaszanie SSID i włącz szyfrowanie WPA2. — Отключите вещание SSID и
   включите шифрование WPA2.
5. **The user does not have permission to access the requested resource.** —
   Użytkownik nie ma uprawnień do żądanego zasobu. — У пользователя нет прав
   на запрошенный ресурс (ошибка 403).
6. **Remove the jammed paper before restarting the printer.** — Usuń zacięty
   papier przed ponownym uruchomieniem drukarki. — Удалите замятую бумагу
   перед перезапуском принтера.
7. **Wear an antistatic wrist strap when installing memory modules.** — Załóż
   opaskę antystatyczną podczas montażu modułów pamięci. — Надевайте
   антистатический браслет при установке модулей памяти.
8. **Back up your data regularly to an external drive or the cloud.** —
   Regularnie wykonuj kopię zapasową danych na dysk zewnętrzny lub w chmurze.
   — Регулярно делайте резервную копию на внешний диск или в облако.
9. **Update the device driver to fix the display problem.** — Zaktualizuj
   sterownik urządzenia, aby usunąć problem z wyświetlaniem. — Обновите
   драйвер устройства, чтобы устранить проблему с изображением.
10. **The ping command uses ICMP to test connectivity between two hosts.** —
    Polecenie ping używa ICMP do testowania łączności między dwoma hostami. —
    Команда ping использует ICMP для проверки связи между двумя хостами.

Обратите внимание на грамматику инструкций: они начинаются с глагола в
повелительном наклонении — Disable, Enable, Remove, Wear, Update. Это помогает
быстро понять, **что сделать**.

**Проверь себя**

1. Переведите: «Disable SSID broadcast».
   <details><summary>Ответ</summary>Wyłącz rozgłaszanie SSID — отключите вещание имени сети.</details>
2. Какое слово в предложении 7 означает «браслет»?
   <details><summary>Ответ</summary>Wrist strap (antistatic wrist strap — opaska antystatyczna).</details>

## Частые ловушки на экзамене

**Простыми словами.** Здесь собраны слова, которые на экзамене часто
понимают неправильно, потому что у них есть «бытовое» значение.

- «Store and forward» — режим работы **моста/коммутатора**, а не
  концентратора: устройство сначала принимает кадр целиком, потом
  пересылает.
- «Trap» в SNMP — **уведомление агента менеджеру**, а не атака.
- «Forbidden 403» — нет прав; «Not Found 404» — нет ресурса.
- «Malware» включает keylogger, exploit, scumware, но **не CAM (computer
  aided manufacturing)**.
- «Plug-ins» — расширения браузера (например, VPN, поддержка не-HTML
  документов).
- «Hot-plug» — устройство работает **сразу после подключения без
  перезагрузки**.
- «Token» — маркер в топологии **кольца**; «overclocking» у Intel —
  процессоры с буквой **K**.
- «Display switch is set incorrectly» (Award BIOS) — **неверный режим
  отображения**.

**Проверь себя**

1. Что означает ошибка 404 Not Found?
   <details><summary>Ответ</summary>Запрошенного ресурса нет на сервере (403 — ресурс есть, но нет прав).</details>
2. Является ли CAM вредоносным ПО?
   <details><summary>Ответ</summary>Нет, это легальные программы для управления производством.</details>
