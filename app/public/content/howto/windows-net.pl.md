# Windows: karta sieciowa, IPv4, ping, zapora sieciowa

## Gdzie skonfigurować

`Win+R` → `ncpa.cpl` → **Połączenia sieciowe**.

- **Zmiana nazwy połączenia**: PPM po karcie → *Zmień nazwę* → np. `LAN_S`.
- **Wyłączenie/włączenie karty**: PPM → *Wyłącz* / *Włącz*.
- **IPv4**: PPM → *Właściwości* → *Protokół internetowy w wersji 4 (TCP/IPv4)* → *Właściwości*:
 - „*Uzyskaj adres IP automatycznie*” + „*Uzyskaj adres serwera DNS automatycznie*” = DHCP;
- „*Użyj następującego adresu IP*”: *Adres IP*, *Maska podsieci*, *Brama domyślna*; poniżej *Preferowany / Alternatywny serwer DNS*.
- "DNS: localhost" = `127.0.0.1`. „Brama: brak” – zostaw pole puste.

## Która karta jest która

Jeżeli są dwie karty: `ipconfig /all` → każda ma *Adres fizyczny* (MAC). Porównaj z MAC z arkusza.

## Wiersz poleceń (cmd)

```
ipconfig            adres, maska, brama
ipconfig /all       + MAC, DHCP, DNS, nazwa hosta
ipconfig /release   podaj adres DHCP
ipconfig /renew     weź adres jeszcze raz
ping 192.168.0.1    sprawdź połączenie
getmac              MAC-adresy
netsh interface set interface name="Ethernet" newname="LAN_S"
netsh interface ip set address name="LAN_S" static 192.168.1.10 255.255.255.0 192.168.1.1
netsh interface ipv4 set address name="LAN_S" source=dhcp
```

## Odpowiedz na polecenie ping (zapora ogniowa)

Fabrycznie Windows **nie odpowiada** na ping. Włączenie:

`Win+R` → `wf.msc` → *Reguły przychodzące* → „*Udostępnianie plików i drukarek (Żądanie echa — ruch przychodzący ICMPv4)*” → PPM → *Włącz regułę*.

Sprawdzenie: z innego urządzenia `ping adres_PC` — są odpowiedzi.

## Jeśli nie ma połączenia

1. `ipconfig`: czy w ogóle jest adres? `169.254.x.x` — DHCP nie odpowiedział (brak kabla, brak serwera).
2. Adres i maska w tej samej sieci co drugie urządzenie?
3. Czy kabel jest podłączony do właściwego portu?
4. Czy zapora drugiego urządzenia odpowiada na ping?

<!-- pack-e2 -->
## Testowane polecenia symulatora

`dhcp` w `set address` zapisuje się w pełni jako `source=dhcp` — tak rozumieją zarówno prawdziwy netsh, jak i nasz terminal.

<!-- e2:cmd:client -->
```cmd
ipconfig # konfiguracja podstawowa
ipconfig /all # pełna konfiguracja, MAC, DHCP i DNS
ipconfig /release # zwolnienie dzierżawy DHCP
ipconfig /renew # odnowienie dzierżawy DHCP
ping -n 2 192.168.1.1 # tylko 2 żądania
tracert 192.168.1.1 # trasa pakietu
arp -a # tabela ARP
getmac # adresy fizyczne
netsh interface show interface # nazwy i status kart
netsh interface set interface name="Ethernet" newname="LAN_S" # zmiana nazwy
netsh interface ipv4 set address name="LAN_S" static 192.168.1.10 255.255.255.0 192.168.1.1 # adres statyczny
netsh interface ipv4 set dnsservers name="LAN_S" static 192.168.1.1 primary # statyczny DNS
netsh interface ipv4 set address name="LAN_S" source=dhcp # powrót do DHCP
netsh interface ipv4 set dnsservers name="LAN_S" source=dhcp # DNS automatycznie
netsh interface set interface name="LAN_S" admin=disabled # wyłączenie karty
netsh interface set interface name="LAN_S" admin=enabled # włączenie karty
netsh advfirewall firewall add rule name="pingi" dir=in action=allow protocol=icmpv4 # zezwolenie na ping
netsh advfirewall firewall show rule name="pingi" # sprawdzanie reguł
```

<!-- e2:ps:client -->
```powershell
Get-NetAdapter # lista kart
Rename-NetAdapter -Name "Ethernet" -NewName "LAN_PS" # zmiana nazwy
New-NetIPAddress -InterfaceAlias "LAN_PS" -IPAddress 192.168.2.10 -PrefixLength 24 -DefaultGateway 192.168.2.1 # statyczny IPv4
Set-DnsClientServerAddress -InterfaceAlias "LAN_PS" -ServerAddresses 192.168.2.1 # DNS
Set-NetIPInterface -InterfaceAlias "LAN_PS" -Dhcp Enabled # DHCP
Set-DnsClientServerAddress -InterfaceAlias "LAN_PS" -ResetServerAddresses # automatyczny DNS
Test-NetConnection 192.168.2.1 # sprawdzenie połączenia
```

## Typowe stwierdzenia CKE → co robić

| Treść zadania | Kroki |
|---|---|
| `zmień nazwę połączenia Ethernet na LAN_S` | `ncpa.cpl` → PPM → **Zmień nazwę** lub `netsh … newname` |
| `skonfiguruj statyczny adres IP` | IPv4 → **Użyj następującego adresu IP** lub `netsh … static` |
| `adres IP ma być pobierany automatycznie` | obie opcje `automatycznie`, potem `ipconfig /renew` |
| `wyłącz drugi interfejs sieciowy` | `ncpa.cpl` → PPM → **Wyłącz** |
| `w razie potrzeby zmień ustawienia zapory` | `wf.msc` → reguła ICMPv4 |

Sprawdź: `ipconfig /all` pokazuje wymagany adres, maskę, bramę i DNS; `ping` bramy daje `Odpowiedź z …`.
