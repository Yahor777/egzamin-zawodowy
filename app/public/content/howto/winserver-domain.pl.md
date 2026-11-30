# Windows Server: kontroler domeny, DNS, dołączenie klienta

Klient znajduje domenę **poprzez DNS**. Dlatego pierwsza zasada brzmi: *preferowany DNS klienta = adres IP kontrolera domeny*. Adres rutera lub 8.8.8.8 nie są tutaj odpowiednie - nie znają nazwy domeny.

## 1. Kontroler domeny (serwer)

1. `ncpa.cpl`: statyczny adres IP, **DNS = własny adres** (po zwiększeniu roli DNS na tym samym serwerze).
2. Zmień nazwę serwera przed promocją (opcjonalnie): `sysdm.cpl` → *Zmień…*.
3. *Dodaj role i funkcje* → **Usługi domenowe w usłudze Active Directory** → *Dodaj funkcje* → *Zainstaluj*.
4. Checkbox ⚑ → *Podnieś ten poziom serwera do kontrolera domeny* → **Dodaj nowy las** → nazwa domeny głównej (np. `firma.local`) → Hasło DSRM → NetBIOS (`FIRMA`) → *Zainstaluj*. Serwer sam się zrestartuje.
5. Po zalogowaniu się do `dsa.msc` (*Użytkownicy i komputery usług Active Directory*):
- PPM w domenie → *Nowy* → *Jednostka organizacyjna* (OU);
- PPM na OU → *Nowy* → *Użytkownik*: imię, nazwisko, **nazwa logowania**, hasło (domyślna polityka: 7+ znaków, 3 z 4 klas), flaga *Użytkownik musi zmienić hasło przy uruchamianiu logowania*.

## 2. Klient (Windows 11)

1. `ncpa.cpl` → IPv4: adres z tej samej sieci, **Preferowany DNS serwera = IP kontrolera**.
2. Sprawdź: `nslookup firma.local` powinien zwrócić adres serwera. Serwer `ping` działa tylko wtedy, gdy na serwerze włączona jest reguła echa.
3. `sysdm.cpl` → *Zmień…* → **Członek: Domeny** → `firma.local` → OK → Okno „Zabezpieczenia systemu Windows”: **Administrator** / hasło → „Witamy w domenie firma.local” → **wymagany restart**.
4. Ekran logowania → **Inny użytkownik** → `FIRMA\jkowalski` (lub `jkowalski@firma.local`). Przy pierwszym logowaniu system poprosi Cię o **zmianę hasła** (nowe hasło musi spełniać wymogi polityki domeny).
5. Komputer pojawił się w `dsa.msc` → kontenerze **Computers**.

## 3. Błędy i ich znaczenie

| Wiadomość | Powód |
|---|---|
| *Nie można skontaktować się z kontrolerem domeny Active Directory (AD DC) dla domeny…* | Klient DNS nie wskazuje DC / literówka w nazwie / DC jest wyłączony / brak kabla |
| *Nieznana nazwa użytkownika lub hasło* | Nieprawidłowe dane konta podczas dołączania |
| *Hasło użytkownika musi pozostać…* | pierwsze logowanie: zmień hasło na ekranie logowania |
| *Twoje konto członkowskie* | Konto ADUC wyłączone |
| Nie widzę opcji „Inny użytkownik” | komputer jeszcze nie ponownie uruchomiony po dołączeniu |

## 4. To samo z wiersza poleceń

```
netdom join %computername% /domain:firma.local /userd:FIRMA\Administrator /passwordd:ZAQ!2wsx
Add-Computer -DomainName firma.local -Credential FIRMA\Administrator     # PowerShell, poprosi o hasło
whoami # firma\jkowalski
gpresult /r
```

<!-- pack-e2 -->
## Sprawdzone polecenia łączenia

<!-- e2:cmd:domain -->
```cmd
netdom join %computername% /domain:firma01.local /userd:FIRMA01\Administrator /passwordd:ZAQ!2wsx # połączenie klienta
gpupdate /force # aktualizacja zasad po zalogowaniu
gpresult /r # weryfikacja zastosowanych GPO
```

<!-- e2:ps:domain -->
```powershell
Add-Computer -DomainName firma01.local -Credential FIRMA01\Administrator # podłączenie komputera
```

## Typowe stwierdzenia CKE → co robić

| Treść zadania | Kroki |
|---|---|
| `serwer ma pełnić rolę kontrolera domeny` | AD DS → **Podnieś poziom tego serwera do kontrolera domeny** |
| `utwórz jednostkę organizacyjną` | `dsa.msc` → **Nowy → Jednostka organizacyjna** |
| `utwórz konto użytkownika` | OU → **Nowy → Użytkownik** |
| `grupę globalną` | OU → **Nowy → Grupa** → **Globalna** + **Zabezpieczenia** |
| `dołącz stację roboczą do domeny` | DNS klienta na serwer, potem `sysdm.cpl` lub `netdom` |

Sprawdź: klient pokazuje **Domena: firma01.local** w `sysdm.cpl`, a `whoami` po zalogowaniu pokazuje `FIRMA01\login`.
