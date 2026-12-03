// Windows Server drill on the DNS server (ZSE Windows Server 2022, lekcja 9; CKE sheets 2024-06-01 — zone + A + alias,
// 2026-01-02 — A + reverse zone + PTR, 2024-01-01 — SOA intervals of the zone):
// ws-dns (role Serwer DNS → Menedżer DNS: forward zone, two host records, an alias, SOA intervals, a reverse lookup zone with PTR;
// Windows 11 uses the server as its DNS server and checks the names with nslookup).
// Checked on the final state: the zone data of the server and real lookups from the station through its DNS settings.
// Reference solution: solutions-srv.ts.
import { D } from './docs'
import { SW_PORTS, ck, pcAd, pcHist, task, type DrillDef } from './kit'
import type { LabSave } from '../labs/ctx'
import type { LabCtx } from '../labs/labs'
import { dnsLookup, dnsReverse } from '../domain'
import type { NetworkModel } from '../net'
import { dnsOf, isPrimary, resolveIp, resolveName, soaOf } from '../pc/dns'
import { hasRole } from '../pc/server'
import { setStaticIp } from './srvkit'

const CABLES: LabSave['links'] = [['server:eth0', 'switch:1'], ['pc:eth0', 'switch:2']]
const M24 = '255.255.255.0'
export const DNS_HOST = 'WIN-SERWER'

const low = (s: string) => s.toLowerCase().replace(/\.$/, '')
const model = (c: LabCtx) => ({ switch: c.switch, pc: c.pc, server: c.server, links: c.links }) as NetworkModel

export const WS_DNS_DRILLS: DrillDef[] = [
  {
    id: 'ws-dns',
    topic: 'winserver',
    title_ru: 'Windows Server: DNS — зона, записи A и CNAME, интервалы SOA, обратная зона с PTR, проверка nslookup с Windows 11',
    title_pl: 'Windows Server: serwer DNS — strefy, rekordy A, CNAME, PTR i SOA',
    goal_ru: 'Поставить роль «Serwer DNS», в «Menedżer DNS» создать зону прямого просмотра с двумя записями хоста и псевдонимом, задать интервалы SOA, создать зону обратного просмотра с записью PTR — и проверить имена с Windows 11 командой nslookup.',
    goal_pl: 'Zainstaluj rolę „Serwer DNS”, w „Menedżerze DNS” utwórz strefę wyszukiwania do przodu z dwoma rekordami hosta i aliasem, ustaw interwały SOA, utwórz strefę wyszukiwania wstecznego z rekordem PTR — i sprawdź nazwy ze stacji Windows 11 poleceniem nslookup.',
    minutes: 25,
    docs: [D.winserverDns, D.winserverRoles, D.windowsNet],
    params: (r) => ({
      X: r.int(2, 19),
      zone: r.pick(['egzamin.local', 'pracownia.local', 'firma.local', 'szkola.local']),
      srv: r.pick(['serwer', 'app', 'srv']),
      host: r.pick(['pracownia', 'stacja', 'komputer']),
      alias: r.pick(['www', 'inf02', 'intranet']),
      refresh: r.pick([10, 20, 30]),
      retry: r.pick([5, 10]),
      expire: r.pick([12, 24, 48]),
    }),
    build: (p) => {
      const X = p.X
      const zone = String(p.zone)
      const ip = `192.168.${X}.1`
      const st = `192.168.${X}.20`
      const srvName = String(p.srv)
      const host = String(p.host)
      const alias = String(p.alias)
      const fq = (n: string) => `${n}.${zone}`
      const rev = `${X}.168.192.in-addr.arpa`
      const z = (c: LabCtx) => (c.server ? dnsOf(c.server).zones.find((x) => low(x.name) === zone && !x.reverse) : undefined)
      const a = (c: LabCtx, name: string, want: string) => !!c.server && !!resolveName(c.server, `${fq(name)}.`)?.ips.includes(want)
      const soa = (c: LabCtx) => (z(c) ? soaOf(z(c)!) : undefined)
      const pcDns = (c: LabCtx) => {
        const ad = c.pc?.adapters[0]
        return !!ad && (ad.dhcp ? ad.lease?.dns[0] === ip : ad.dns1 === ip)
      }
      return {
        devices: {
          switch: {},
          pc: { hostname: 'DESKTOP-STACJA', adapters: [pcAd('eth0', 'Ethernet', '08-00-27-44-09-02')] },
          server: { hostname: DNS_HOST, adapters: [pcAd('eth0', 'Ethernet', '08-00-27-44-09-01')] },
        },
        ports: { switch: SW_PORTS, server: ['eth0'], pc: ['eth0'] },
        requiredLinks: CABLES,
        schema_ru: ['Przełącznik: port 1 — serwer Windows Server 2022, port 2 — stacja Windows 11'],
        intro_pl: [
          `Serwer ${DNS_HOST}: adres ${ip}/24, serwer DNS: localhost (127.0.0.1). Stacja Windows 11 (DESKTOP-STACJA): ${st}/24, serwer DNS 8.8.8.8. Kable są podłączone.`,
          `Zadanie: serwer ma obsługiwać strefę ${zone}; stacja ma rozpoznawać nazwy z tej strefy przez serwer.`,
        ],
        prepare: (s) => ({
          ...s,
          links: CABLES.map((l) => [...l] as [string, string]),
          server: setStaticIp(s.server!, ip, M24, '', '127.0.0.1'),
          pc: setStaticIp(s.pc!, st, M24, '', '8.8.8.8'),
        }),
        tasks: [
          task('role', 'server', 'Serwer: rola Serwer DNS', ['zainstaluj na serwerze rolę Serwer DNS'], [ck('role', 'Роль «Serwer DNS» установлена', 'rola Serwer DNS', (c) => !!c.server && hasRole(c.server, 'DNS'))], 'Menedżer serwera → Zarządzaj → Dodaj role i funkcje → Serwer DNS → Dodaj funkcje → Zainstaluj. Konsola: Narzędzia → DNS (dnsmgmt.msc).', 'Menedżer serwera → Zarządzaj → Dodaj role i funkcje → Serwer DNS → Dodaj funkcje → Zainstaluj. Konsola: Narzędzia → DNS (dnsmgmt.msc).'),
          task(
            'zone',
            'server',
            'Strefa wyszukiwania do przodu',
            [
              `utwórz nową strefę wyszukiwania do przodu (strefa podstawowa) o nazwie: ${zone}`,
              `ustaw w tej strefie rekord hosta (A) o nazwie ${srvName} z adresem IP ${ip}`,
              `ustaw w tej strefie rekord hosta (A) o nazwie ${host} z adresem IP ${st}`,
              `ustaw nowy alias (CNAME) o nazwie ${alias} dla hosta docelowego ${srvName}.${zone}`,
              `skonfiguruj właściwości strefy: interwał odświeżania ${p.refresh} minut, interwał ponawiania prób ${p.retry} minut, wygasanie po ${p.expire} godzinach`,
            ],
            [
              ck('zone', `Зона прямого просмотра ${zone} (основная)`, `strefa ${zone}`, (c) => !!z(c) && isPrimary(z(c)!)),
              ck('a1', `Запись A ${fq(srvName)} → ${ip}`, `rekord A ${srvName}`, (c) => a(c, srvName, ip)),
              ck('a2', `Запись A ${fq(host)} → ${st}`, `rekord A ${host}`, (c) => a(c, host, st)),
              ck('cname', `Псевдоним ${fq(alias)} → ${fq(srvName)} (CNAME, разрешается в ${ip})`, `alias ${alias}`, (c) => !!z(c)?.records.some((r) => r.type === 'CNAME' && low(r.name) === alias) && !!c.server && !!resolveName(c.server, `${fq(alias)}.`)?.aliases.length && a(c, alias, ip)),
              ck('soa', `SOA: обновление ${p.refresh} мин, повтор ${p.retry} мин, истечение ${p.expire} ч`, 'interwały SOA', (c) => soa(c)?.refresh === (p.refresh as number) * 60 && soa(c)?.retry === (p.retry as number) * 60 && soa(c)?.expire === (p.expire as number) * 3600),
            ],
            'dnsmgmt.msc → ПКМ «Strefy wyszukiwania do przodu» → Nowa strefa… → Strefa podstawowa → имя зоны → Utwórz nowy plik… → Nie zezwalaj na aktualizacje dynamiczne → Zakończ. ПКМ на зоне → Nowy host (A lub AAAA)… (имя + IP → Dodaj hosta), Nowy alias (CNAME)… (имя псевдонима + FQDN цели — кнопка Przeglądaj… или полное имя с точкой зоны). ПКМ на зоне → Właściwości → вкладка «Adres startowy uwierzytelnienia (SOA)»: Interwał odświeżania / ponawiania prób / Wygasa po (выбери единицу: minuty / godziny).',
            'dnsmgmt.msc → PPM „Strefy wyszukiwania do przodu” → Nowa strefa… → Strefa podstawowa → nazwa strefy → Utwórz nowy plik… → Nie zezwalaj na aktualizacje dynamiczne → Zakończ. PPM na strefie → Nowy host (A lub AAAA)… (nazwa + IP → Dodaj hosta), Nowy alias (CNAME)… (nazwa aliasu + FQDN hosta docelowego — przycisk Przeglądaj… lub pełna nazwa ze strefą). PPM na strefie → Właściwości → karta „Adres startowy uwierzytelnienia (SOA)”: Interwał odświeżania / ponawiania prób / Wygasa po (wybierz jednostkę: minuty / godziny).',
          ),
          task(
            'rev',
            'server',
            'Strefa wyszukiwania wstecznego',
            [`utwórz strefę wyszukiwania wstecznego dla podsieci 192.168.${X}.0/24`, `do utworzonej strefy dodaj rekord PTR dla nazwy hosta ${srvName}.${zone} powiązany z adresem IP ${ip}`],
            [
              ck('zone', `Обратная зона ${rev}`, 'strefa wyszukiwania wstecznego', (c) => !!c.server && dnsOf(c.server).zones.some((x) => x.reverse && isPrimary(x) && x.name === rev)),
              ck('ptr', `PTR ${ip} → ${fq(srvName)}`, 'rekord PTR', (c) => !!c.server && low(resolveIp(c.server, ip) ?? '') === fq(srvName)),
            ],
            `ПКМ «Strefy wyszukiwania wstecznego» → Nowa strefa… → Strefa podstawowa → Strefa wyszukiwania wstecznego IPv4 → Identyfikator sieci: 192.168.${X} → … → Zakończ. PTR: в зоне → Nowy wskaźnik (PTR)… (IP + имя хоста), или в записи A ${srvName} → Właściwości → «Aktualizuj skojarzony rekord wskaźnika (PTR)», или сразу при создании хоста — «Utwórz skojarzony rekord wskaźnika (PTR)» (обратная зона должна уже существовать).`,
            `PPM „Strefy wyszukiwania wstecznego” → Nowa strefa… → Strefa podstawowa → Strefa wyszukiwania wstecznego IPv4 → Identyfikator sieci: 192.168.${X} → … → Zakończ. PTR: w strefie → Nowy wskaźnik (PTR)… (IP + nazwa hosta) albo w rekordzie A ${srvName} → Właściwości → „Aktualizuj skojarzony rekord wskaźnika (PTR)”, albo od razu przy tworzeniu hosta — „Utwórz skojarzony rekord wskaźnika (PTR)” (strefa wsteczna musi już istnieć).`,
          ),
          task(
            'client',
            'pc',
            'Stacja: DNS i nslookup',
            [`na stacji Windows 11 ustaw preferowany serwer DNS: ${ip}`, `poleceniem nslookup sprawdź rozpoznawanie nazwy ${alias}.${zone} oraz adresu ${ip} (wyszukiwanie wsteczne)`],
            [
              ck('dns', `DNS станции = ${ip}`, 'DNS stacji', pcDns),
              ck('fwd', `nslookup ${fq(alias)} со станции → ${ip} (через сервер)`, `nslookup ${alias}.${zone}`, (c) => !!dnsLookup(model(c), 'pc', fq(alias))?.ips?.includes(ip) && pcHist(c, new RegExp(`^nslookup\\s+${alias}(\\.|\\s|$)`, 'i'))),
              ck('rev', `nslookup ${ip} со станции → ${fq(srvName)}`, `nslookup ${ip}`, (c) => low(dnsReverse(model(c), 'pc', ip)?.name ?? '') === fq(srvName) && pcHist(c, new RegExp(`^nslookup\\s+${ip.replace(/\./g, '\\.')}`, 'i'))),
            ],
            `ncpa.cpl → Ethernet → Właściwości → IPv4 → «Użyj następujących adresów serwerów DNS»: ${ip}. Потом cmd: nslookup ${alias}.${zone} (в ответе: Nazwa = ${srvName}.${zone}, Aliases = ${alias}.${zone}) и nslookup ${ip}. «Non-existent domain» — нет записи; «DNS request timed out» — DNS станции не сервер или нет роли.`,
            `ncpa.cpl → Ethernet → Właściwości → IPv4 → „Użyj następujących adresów serwerów DNS”: ${ip}. Następnie cmd: nslookup ${alias}.${zone} (w odpowiedzi: Nazwa = ${srvName}.${zone}, Aliases = ${alias}.${zone}) oraz nslookup ${ip}. „Non-existent domain” — brak rekordu; „DNS request timed out” — DNS stacji to nie serwer albo brak roli.`,
          ),
        ],
      }
    },
  },
]
