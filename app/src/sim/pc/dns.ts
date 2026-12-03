// DNS server model (Menedżer DNS, nslookup, PowerShell): zones, records, name resolution. Pure, no React.
import { ipToInt, type DnsRecord, type DnsSoa, type DnsState, type DnsZone, type PcState } from '../net'
import { hasRole, srv } from './server'

export const serverFqdn = (st: PcState) => `${st.hostname.toLowerCase()}${srv(st).domain ? `.${srv(st).domain!.name}` : ''}`
export const serverIp = (st: PcState) => st.adapters.find((a) => !a.dhcp && ipToInt(a.ip) !== null)?.ip ?? st.adapters[0]?.lease?.ip ?? '127.0.0.1'

export function newZone(name: string, st: PcState, o: Partial<DnsZone> = {}): DnsZone {
  const host = `${serverFqdn(st)}.`
  const z: DnsZone = { name, ad: false, dynamic: 'none', records: [], ...o }
  // a secondary / stub zone has no data of its own until a transfer from the masters
  if (!isPrimary(z)) return z
  z.records = [
    { name: '@', type: 'SOA', data: `[1], ${host}, hostmaster.${name}.` },
    { name: '@', type: 'NS', data: host },
    ...z.records,
  ]
  return z
}

/** Zones present before the student touches anything: after AD DS promotion the domain zone and _msdcs exist. */
export function dnsOf(st: PcState): DnsState {
  const v = srv(st)
  if (v.dns) return v.dns
  const zones: DnsZone[] = []
  if (v.domain) {
    const d = v.domain.name
    zones.push(
      newZone(`_msdcs.${d}`, st, { ad: true, scope: 'forest', dynamic: 'secure' }),
      newZone(d, st, {
        ad: true,
        scope: 'domain',
        dynamic: 'secure',
        records: [
          { name: '@', type: 'A', data: serverIp(st), ts: 'statyczna' },
          { name: st.hostname.toLowerCase(), type: 'A', data: serverIp(st), ts: 'statyczna' },
        ],
      }),
    )
  }
  return { zones, forwarders: [] }
}

export const hasDns = (st: PcState) => hasRole(st, 'DNS')

/** "192.168.1", "192.168.1.", "192.168.1.0/24" → "1.168.192.in-addr.arpa" (null = invalid) */
export function reverseZoneName(netId: string): string | null {
  const m = /^((?:\d{1,3}\.){0,2}\d{1,3})(?:\.|(?:\.0)+)?(?:\/(8|16|24))?$/.exec(netId.trim())
  if (!m) return null
  let oct = m[1].split('.')
  if (m[2]) oct = oct.slice(0, Number(m[2]) / 8)
  if (!oct.length || oct.length > 3 || oct.some((o) => Number(o) > 255)) return null
  return `${[...oct].reverse().join('.')}.in-addr.arpa`
}
export const netIdOfReverse = (z: string) => `${z.replace('.in-addr.arpa', '').split('.').reverse().join('.')}.`
export const reverseOf = (ip: string) => ip.split('.').reverse().join('.')

export function zoneNameError(n: string, zones: DnsZone[]): string | null {
  if (!n.trim()) return 'Nazwa strefy jest wymagana.'
  if (!/^[a-z0-9_]([a-z0-9_-]*[a-z0-9_])?(\.[a-z0-9_]([a-z0-9_-]*[a-z0-9_])?)*$/i.test(n.trim())) return `Nazwa strefy „${n.trim()}” jest nieprawidłowa.`
  if (zones.some((z) => z.name.toLowerCase() === n.trim().toLowerCase())) return `Strefa o nazwie „${n.trim()}” już istnieje na tym serwerze.`
  return null
}

// ------------------------------------------------------------------ SOA («Adres startowy uwierzytelnień (SOA)»)
/** defaults of a new zone on Windows Server 2022: refresh 15 min, retry 10 min, expire 1 day, minimum TTL 1 h */
export function soaOf(z: DnsZone, primary = ''): DnsSoa {
  if (z.soa) return z.soa
  const m = /^\[(\d+)\],\s*([^,]+),\s*(\S+)/.exec(z.records.find((r) => r.type === 'SOA')?.data ?? '')
  return { serial: m ? Number(m[1]) : 1, primary: m?.[2] ?? primary, contact: m?.[3] ?? `hostmaster.${z.name}.`, refresh: 900, retry: 600, expire: 86400, minTtl: 3600, ttl: 3600 }
}
/** the SOA record data as the console shows it: "[serial], primary, contact" */
export const soaData = (s: DnsSoa) => `[${s.serial}], ${s.primary}, ${s.contact}`
/** a change of the zone data: the serial number goes up by one (as on the real server) */
export function bumpSerial(z: DnsZone): DnsZone {
  const soa = { ...soaOf(z), serial: soaOf(z).serial + 1 }
  return withSoa(z, soa)
}
export const withSoa = (z: DnsZone, soa: DnsSoa): DnsZone => ({ ...z, soa, records: z.records.map((r) => (r.type === 'SOA' ? { ...r, data: soaData(soa) } : r)) })

/** time units of the SOA tab: [value, unit] → seconds and back (largest unit that divides exactly) */
export const UNITS: [string, number][] = [['sekundy', 1], ['minuty', 60], ['godziny', 3600], ['dni', 86400]]
export function splitSecs(s: number): [number, string] {
  for (const [u, k] of [...UNITS].reverse()) if (s % k === 0 && s >= k) return [s / k, u]
  return [s, 'sekundy']
}
/** "0:1:0:0" — the TTL field (DDDDD:HH.MM.SS) */
export const fmtTtl = (s: number) => `${Math.floor(s / 86400)} :${Math.floor((s % 86400) / 3600)} :${Math.floor((s % 3600) / 60)} :${s % 60}`
export const isPrimary = (z: DnsZone) => (z.kind ?? 'primary') === 'primary'

export const TYPE_LABEL: Record<DnsRecord['type'], string> = {
  A: 'Host (A)',
  AAAA: 'Host IPv6 (AAAA)',
  CNAME: 'Alias (CNAME)',
  MX: 'Usługa wymiany poczty (MX)',
  PTR: 'Wskaźnik (PTR)',
  NS: 'Serwer nazw (NS)',
  SOA: 'Adres startowy uwierzytelnienia (SOA)',
  SRV: 'Lokalizator usługi (SRV)',
  TXT: 'Tekst (TXT)',
}
export const recData = (r: DnsRecord) => (r.type === 'MX' ? `[${r.pref ?? 10}]  ${r.data}` : r.data)
export const absName = (zone: string, name: string) => (name === '@' ? zone : `${name}.${zone}`)
/** user-typed target → FQDN with the trailing dot used by DNS data */
export const dotted = (s: string) => (s.endsWith('.') ? s : `${s}.`)

/** the reverse zone covering an IPv4 address (longest match) */
export function reverseZoneFor(zones: DnsZone[], ip: string): { zone: DnsZone; rel: string } | null {
  const rev = `${reverseOf(ip)}.in-addr.arpa`
  const z = zones.filter((x) => x.reverse && isPrimary(x) && rev.endsWith(`.${x.name}`)).sort((a, b) => b.name.length - a.name.length)[0]
  return z ? { zone: z, rel: rev.slice(0, rev.length - z.name.length - 1) } : null
}

/** add PTR for host/ip when a matching reverse zone exists; returns the zones and whether PTR was created */
export function addPtr(zones: DnsZone[], hostFqdn: string, ip: string): { zones: DnsZone[]; ok: boolean } {
  const t = reverseZoneFor(zones, ip)
  if (!t) return { zones, ok: false }
  return {
    ok: true,
    zones: zones.map((z) => (z === t.zone ? bumpSerial({ ...z, records: [...z.records.filter((r) => !(r.type === 'PTR' && r.name === t.rel)), { name: t.rel, type: 'PTR' as const, data: dotted(hostFqdn), ts: 'statyczna' }] }) : z)),
  }
}

/** forward lookup: follows CNAME chains; zones searched by longest suffix */
export function resolveName(st: PcState, raw: string): { name: string; ips: string[]; aliases: string[] } | null {
  const { zones } = dnsOf(st)
  const suffix = srv(st).domain?.name
  const cands = raw.endsWith('.') ? [raw.slice(0, -1)] : [raw, ...(suffix && !raw.includes('.') ? [`${raw}.${suffix}`] : [])]
  for (const c of cands) {
    let cur = c.toLowerCase()
    const aliases: string[] = []
    for (let i = 0; i < 8; i++) {
      const z = zones.filter((x) => !x.reverse && isPrimary(x) && (cur === x.name.toLowerCase() || cur.endsWith(`.${x.name.toLowerCase()}`))).sort((a, b) => b.name.length - a.name.length)[0]
      if (!z) break
      const rel = cur === z.name.toLowerCase() ? '@' : cur.slice(0, cur.length - z.name.length - 1)
      const recs = z.records.filter((r) => r.name.toLowerCase() === rel)
      const ips = recs.filter((r) => r.type === 'A').map((r) => r.data)
      if (ips.length) return { name: cur, ips, aliases }
      const cn = recs.find((r) => r.type === 'CNAME')
      if (!cn) break
      aliases.push(i === 0 ? c : cur)
      cur = cn.data.replace(/\.$/, '').toLowerCase()
    }
  }
  return null
}

export function resolveIp(st: PcState, ip: string): string | null {
  const t = reverseZoneFor(dnsOf(st).zones, ip)
  const r = t?.zone.records.find((x) => x.type === 'PTR' && x.name === t.rel)
  return r ? r.data.replace(/\.$/, '') : null
}

// ------------------------------------------------------------------ state changes (the same patches the dialogs make)
const setDnsSt = (st: PcState, f: (d: DnsState) => DnsState): PcState => ({ ...st, server: { ...srv(st), dns: f(dnsOf(st)) } })

/** Kreator nowych stref (primary, file-backed unless `ad`) */
export function createZone(st: PcState, name: string, o: Partial<DnsZone> = {}): PcState {
  return setDnsSt(st, (d) => ({ ...d, zones: [...d.zones, newZone(name.toLowerCase(), st, o)] }))
}

/** Nowy host / Nowy alias / Nowy wskaźnik …: one record in `zone` (+ PTR for an A record when `ptr`) */
export function createRecord(st: PcState, zone: string, r: DnsRecord, ptr = false): PcState {
  return setDnsSt(st, (d) => {
    let zones = d.zones.map((z) => (z.name === zone ? bumpSerial({ ...z, records: [...z.records, { ts: 'statyczna', ...r }] }) : z))
    if (ptr && r.type === 'A') zones = addPtr(zones, absName(zone, r.name), r.data).zones
    return { ...d, zones }
  })
}

/** Właściwości strefy → SOA (partial: only the fields given; a change without an explicit serial bumps it) */
export function setSoa(st: PcState, zone: string, p: Partial<DnsSoa>): PcState {
  return setDnsSt(st, (d) => ({ ...d, zones: d.zones.map((z) => (z.name === zone ? withSoa(z, { ...soaOf(z), ...p, serial: p.serial ?? soaOf(z).serial + 1 }) : z)) }))
}
