# Windows Server: RRAS VPN - pula adresów i połączenie Windows 11

W symulatorze VPN VPN jest budowany „według stanu”, jak na egzaminie: nie ma znaczenia, jakich kliknięć użyłeś, aby dojść do wyniku, ważna jest ostateczna konfiguracja serwera i klienta.

## 1. Rola na serwerze

**Menedżer serwera → Dodaj role i funkcje** i zainstaluj rolę **Dostęp zdalny** z usługą roli **DirectAccess i VPN (RAS)**.

## 2. Główny RRAS

Otwórz **Narzędzia → Routing i dostęp zdalny**, kliknij prawym przyciskiem myszy nazwę serwera → **Konfiguruj i włącz routing i dostęp zdalny**. W kreatorze wybierz:

1. **Dostęp zdalny (połączenie telefoniczne lub sieć VPN)**;
2. na stronie **Sieć** - interfejs sieci lokalnej;
3. na stronie **Przypisywanie adresów IP**:
- **Automatycznie** — adresy przydzielane są przez DHCP;
- **Z określonego zakresu adresów** - statyczna pula.

W przypadku puli statycznej ustaw **Początkowy adres IP** i **Końcowy adres IP** dokładnie tak, jak określono.

## 3. Klient Windows 11

Na kliencie otwórz **Ustawienia → Sieć i Internet → VPN → Dodaj połączenie VPN** i uzupełnij:

- **Nazwa połączenia** - nazwa z zadania;
- **Nazwa lub adres serwera** — adres IP serwera VPN;
- **Typ sieci VPN** - **Automatycznie**, **PPTP** lub **SSTP** według specyfikacji;
- nazwa użytkownika i hasło.

Następnie wybierz połączenie i naciśnij **Połącz**.

## 4. Sprawdź

Na kliencie połączenie musi pokazywać **Połączono** i otrzymany adres. Na serwerze **Routing i dostęp zdalny → Klienci dostępu zdalnego** musi zawierać nazwę komputera, użytkownika, adres puli i protokół PPTP/SSTP.

Typowe błędy: nie zainstalowano roli **DirectAccess i VPN (RAS)**, zamiast dostępu VPN wybrano NAT, pula nie pasuje do zadania, błąd w adresie serwera lub haśle użytkownika.

<!-- pack-e2 -->
## Zweryfikowane polecenia klienta

<!-- e2:cmd:vpnclient -->
```cmd
ipconfig /all # adresy i interfejs VPN
ping 192.168.5.1 # wewnętrzna kontrola zasobów
ipconfig # szybki podgląd
```

## Sprawdź przed dostawą

1. Rola **Dostęp zdalny** ma usługę **DirectAccess i VPN (RAS)**.
2. RRAS skonfigurowano i uruchomiony.
3. Na kliencie **Sieć i Internet → VPN** istnieje połączenie z poprawnym adresem serwera.
4. Po **Połącz** status jest połączony, a `ipconfig /all` pokazuje interfejs/adres VPN.
