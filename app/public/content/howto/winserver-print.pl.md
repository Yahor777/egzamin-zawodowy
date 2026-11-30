# Windows Server: serwer wydruku - Usługi kontroli i zarządzania dokumentami

Serwer wydruku utrzymuje **kolejkę** drukarki sieciowej: klienci nie drukują bezpośrednio na drukarce, ale na współdzielonym zasobie `\\SERWER\udział`, serwer sam wysyła zadania do drukarki poprzez protokół TCP/IP (port RAW 9100). W ten sposób realizowane są zadania nr 11 ZSE (*Serwer wydruku*) i CKE „zainstaluj i udostępnij drukarkę sieciową”.

## 1. Ustalenie roli

*Menedżer serwera* → **Dodaj role i funkcje** → *Typ instalacji* (oparta na rolach) → *Role serwera*: **Usługi drukowania i zarządzania dokumentami** → „Dodaj funkcje” (narzędzia) → *Usługi ról*: **Serwer wydruku** → **Zainstaluj**.

Po instalacji: *Narzędzia* → **Zarządzanie drukowaniem** (lub `printmanagement.msc` w „Uruchomie”).

## 2. Drzewo konsoli

| Węzeł | Co tam jest |
|---|---|
| Filtr alternatywny | gotowe filtry: *Wszystkie drukarki*, *Drukarki nie gotowe*, *Drukarki z zadaniami* |
| Serwer wydruku → `WIN-… (lokalny)` | sam serwer |
| → Sterowniki | zainstalowane sterowniki (typ 3 / typ 4) |
| → Formularz | rozmiary papieru (A4, A3...) |
| → Port | LPT1:, COM1:, FILE: i **Standardowy port TCP/IP** do drukarek sieciowych |
| → Drukarki | drukarki serwerowe i ich kolejki |

## 3. Kreator instalacji drukarki sieciowej

**PPM na „Drukarkach”** → **Dodaj drukarkę…**:

1. *Metoda instalacji*: **Dodaj drukarkę TCP/IP lub usługi sieci Web przy użyciu adresu IP lub nazwy hosta** (lub „Wyszukaj drukarkę w sieci” - znajdzie drukarkę, jeśli jest włączona i znajduje się w tej samej sieci).
2. *Adres drukarki*: typ *Autowykrywanie*, **Nazwa hosta lub adres IP** = IP drukarki (np. `192.168.1.200`). Nazwa portu zostanie zastąpiona.
3. *Sterownik*: jeśli drukarka odpowiedziała - „Użyj sterownika drukarki przez kreatora”, w przeciwnym razie **Zainstaluj nowy sterownik** → producent → model.
4. *Nazwa drukarki i udostępnianie*: nazwa, pole wyboru **Udostępnij tę drukarkę**, **Nazwa udziału** (klienci łączą się przez tę nazwę), lokalizacja, komentarz.
5. Dalej → **Zakończ** (możesz zaznaczyć „Wydrukuj stronę testową”).

Jeżeli drukarka nie odpowie na adres, kreator wyświetli „Wymagane dodatkowe informacje o porcie” – drukarka zostanie dodana, ale kolejka będzie **offline**: sprawdź kabel/zasilacz i adres drukarki.

## 4. Właściwości drukarki

PPM na drukarce → **Właściwości…**:

- **Udostępnianie** — włącz/wyłącz udostępnianie, zmień nazwę zasobu. Po włączeniu udostępniania serwer włącza „Udostępnianie plików i drukarek”.
- **Porty** — z którego portu korzysta drukarka; "włączenie buforowania drukarki" = pula kilku portów.
- **Zaawansowane** - „Dostępna od… do…” (godziny otwarcia), **Priorytet** 1–99, kierowca.
- **Zabezpieczenia** - prawa:

| Jasne | Co daje |
|---|---|
| **Drukuj** | podłącz i drukuj, zarządzaj dokumentami |
| **Zarządzaj dokumentami** | zawiesić/anulować zadania **innych osób** w kolejce |
| **Zarządzaj tą drukarką** | zmienić ustawienia, udostępnianie i prawa |

Domyślnie: *Wszyscy* - Drukuj, *TWÓRCA-WŁAŚCICIEL* - Zarządzaj dokumentami, *Administratorzy* - wszystko. Dodanie użytkownika następuje po kliknięciu **Dodaj…** → nazwa → *Sprawdź nazwę*. „Odmów” jest silniejszy od „Zezwalaja”.

## 5. Łączenie z Windows 11

*Ustawienia* → **Bluetooth i urządzenia** → **Drukarki i skanery** → **Dodaj urządzenie** → „Drukarki, których szukam, nie ma na liście” → **Dodaj nowe urządzenie ręcznie** → **Wybierz drukarkę udostępnioną według nazwy** → `\\WIN-SERWER\drukarka` (lub `\\192.168.1.1\drukarka`) → Dalej.

Jeśli serwer poprosi o zalogowanie, wprowadź konto serwera (`WIN-SERWER\jnowak`). Na liście pojawi się „drukarka **na** WIN-SERWER”. Otwórz → **Drukuj stronę testową** → zadanie pojawi się w kolejce na serwerze (*Zarządzanie drukowaniem* → PPM na drukarce → *Otwórz kolejkę drukarki*).

## 6. Typowe błędy

| Wiadomość | Powód |
|---|---|
| „Zastępcza drukarka i ponowne” | nieprawidłowa nazwa zasobu lub drukarka nie została udostępniona |
| „Odmowa dostępu” | nie ma prawa **Drukuj** (lub oznacza „Odmów”) |
| „Nie odnaleziono źródła prądu sieciowego” | brak połączenia z serwerem, niepoprawna nazwa/IP, zapora sieciowa blokuje SMB |
| Kolejka „w trybie offline” | serwer nie łączy się z drukarką poprzez IP (kabel, adres, inna sieć) |

<!-- pack-e2 -->
## Testowane polecenia komunikacyjne

<!-- e2:cmd:printclient -->
```cmd
ping 192.168.5.1 # sprawdzenie serwera
ipconfig # adres klienta
```

## Sprawdź przed dostawą

1. Rola **Usługi drukowania i zarządzania dokumentami** jest zainstalowana.
2. W `printmanagement.msc → Drukarki` drukarka istnieje.
3. We **Właściwości → Udostępnianie** zaznaczono udostępnienie i nazwa udziału zgadza się z zadaniem.
4. W **Zabezpieczenia** użytkownicy mają **Drukowanie**.
5. Na kliencie drukarka jest w **Bluetooth i urządzenia → Drukarki i skanery**.
