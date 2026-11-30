# Windows: lokalni użytkownicy i grupy (konta i grupy lokalne)

Występuje w 54% arkuszy. Każde pole wyboru stanowi osobne kryterium T/N, dlatego przeczytaj linię arkusza do końca.

## 1. Przez GUI – `lusrmgr.msc`

`Win+R` → `lusrmgr.msc` (lub *Zarządzanie komputerem → Użytkownicy i grupy lokalne*).

1. **Użytkownicy** → PPM → **Nowy użytkownik…**: *Nazwa użytkownika* (login), *Pełna nazwa*, *Opis*, *Hasło* + *Potwierdź hasło*.
2. Checkboxy w tym samym oknie (a następnie w zakładce **Ogólne** właściwości):

| Arkusz wymagań (PL) | Pole wyboru |
|---|---|
| przy pierwszym logowaniu należy zmienić hasło | **Użytkownik musi zmienić hasło przy następnym logowaniu** (domyślnie włączone!) |
| użytkownik nie może zmienić hasła | **Użytkownik nie może zmienić hasła** |
| hasło nigdy nie wygasa | **Hasło nigdy nie wygasa** |
| konto wyłączone / zablokowane do odwołania | **Konto jest wyłączone** |

„Musi zmienić” jest niezgodne z „nie może zmienić” i „nigdy nie wygasa” - system Windows nie pozwoli na oznaczenie ich razem.

3. Członkostwo: właściwości użytkownika → zakładka **Członek grupy** → *Dodaj…* → wprowadź `Administratorzy` → *Sprawdź nazwę* → OK. Lub odwrotnie: **Grupy** → kliknij dwukrotnie grupę → *Dodaj…*.
4. Nowa grupa: **Grupy** → PKM → **Nowa grupa…** → *Nazwa grupy*, *Opis*, *Dodaj…* członkowie → *Utwórz*.

## 2. Poleceniami — `net user`, `net localgroup`

Jeśli w arkuszu jest „za pomocą polecenia systemowego” i „zapisz polecenie w tabeli” — wykonaj polecenie i przepisz je do tabeli.

```bat
net user jkowalski Egzamin12# /add /fullname:"Jan Kowalski" /comment:"Księgowość"
net user jkowalski /logonpasswordchg:yes rem musi zmienić hasło przy logowaniu
net user jkowalski /passwordchg:no rem nie może zmienić hasła
net user jkowalski /expires:31.12.2027            rem KONTO wygasa (data w formacie systemowym)
net user jkowalski /active:no rem konto wyłączone
net localgroup Projektanci /add /comment:"Pracownicy działu"
net localgroup Projektanci jkowalski anowak /add
net localgroup Administratorzy jkowalski /add
net localgroup "Użytkownicy pulpitu zdalnego" jkowalski /add
net user jkowalski                                rem sprawdzenie: wszystkie flagi i grupy
```

„Hasło nigdy nie wygasa” nie da się ustawić poleceniem `net user` - PowerShell:

```powershell
New-LocalUser -Name jkowalski -Password (ConvertTo-SecureString 'Egzamin12#' -AsPlainText -Force) -FullName 'Jan Kowalski' -PasswordNeverExpires -UserMayNotChangePassword
Set-LocalUser -Name jkowalski -PasswordNeverExpires $true -AccountExpires (Get-Date 2027-12-31)
Disable-LocalUser jkowalski
Add-LocalGroupMember -Group Administratorzy -Member jkowalski
```

## 3. Pułapki

- `/expires` to okres ważności **konta**, a nie hasła.
- Nazwa grupy ze spacją - w cudzysłowie: `"Użytkownicy pulpitu zdalnego"`.
- Nowy użytkownik sam trafia do **Użytkownicy**; do Administratorzy — tylko jeśli go dodasz.
- Sprawdź wynik: `net user LOGIN` pokazuje „Konto jest aktywne”, „Konto wygasa”, „Użytkownik może zmienić hasło”, „Członkostwo w grupach” - zrób zrzut ekranu.

<!-- pack-e2 -->
## Testowane polecenia symulatora

W przykładach komentarz po `#` stanowi jedynie wyjaśnienie. Nie wpisuj go do terminala.

<!-- e2:cmd:client -->
```cmd
net user # lista kont
net user jkowalski Egzamin12# /add /fullname:"Jan Kowalski" /comment:"Księgowość" # utworzy konto
net user jkowalski /logonpasswordchg:yes # obowiązkowa zmiana hasła przy logowaniu
net user jkowalski /passwordchg:no # zakaz zmiany hasła
net user jkowalski /expires:31.12.2027 # data ważności konta
net user jkowalski /active:no # konto wyłączone
net user jkowalski # sprawdzanie właściwości
net localgroup # lista grup
net localgroup Projektanci /add /comment:"Pracownicy działu" # utworzy grupę
net localgroup Projektanci jkowalski /add # doda członka
net localgroup Projektanci # pokaże członków
net user jkowalski /delete # usunie konto
net localgroup Projektanci /delete # usunie grupę
```

<!-- e2:ps:client -->
```powershell
Get-LocalUser # lista kont
New-LocalUser -Name anowak -Password (ConvertTo-SecureString "Start#1234" -AsPlainText -Force) -FullName "Anna Nowak" -PasswordNeverExpires # konto z hasłem, które nigdy nie wygasa
Set-LocalUser -Name anowak -Description "Recepcja" -PasswordNeverExpires $true # zmiana właściwości
Disable-LocalUser -Name anowak # wyłączenie
Enable-LocalUser -Name anowak # włączenie
Get-LocalGroup # lista grup
New-LocalGroup -Name Testerzy -Description "Grupa testowa" # nowa grupa
Add-LocalGroupMember -Group Testerzy -Member anowak # dodanie członka
Get-LocalGroupMember -Group Testerzy # sprawdzanie członków
Remove-LocalGroupMember -Group Testerzy -Member anowak # usunięcie członka
Remove-LocalUser -Name anowak # usunięcie konta
```

## Typowe stwierdzenia CKE → co robić

| Treść zadania | Kroki |
|---|---|
| `utwórz konto lokalne` | `lusrmgr.msc` → **Nowy użytkownik…** lub `net user … /add` |
| `użytkownik nie może zmienić hasła` | checkbox lub `/passwordchg:no` |
| `musi zmienić hasło przy następnym logowaniu` | checkbox lub `/logonpasswordchg:yes` |
| `konto wygasa` | `/expires:dd.mm.rrrr` |
| `dodaj konto do grupy` | **Członek grupy → Dodaj…** lub `net localgroup grupa login /add` |
| `za pomocą polecenia systemowego` | wpisz polecenie i przepisz je do tabeli dokumentacji |

Sprawdź: `net user login` pokazuje aktywność, datę ważności, możliwość zmiany hasła i grupy; `net localgroup grupa` pokazuje członków.
