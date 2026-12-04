// Own inline SVG icons for the IIS Manager (drawn after the shapes and colours of the real ones, no Microsoft image files).
import type { ReactNode } from 'react'

const S = ({ size = 16, vb = 16, children }: { size?: number; vb?: number; children: ReactNode }) => (
  <svg width={size} height={size} viewBox={`0 0 ${vb} ${vb}`} aria-hidden="true" focusable="false" className="iis-svg">
    {children}
  </svg>
)

// ---------------- small primitives (32-unit grid) ----------------
const Globe = ({ x = 16, y = 16, r = 10 }: { x?: number; y?: number; r?: number }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill="#2f7fd0" stroke="#1b4f8a" strokeWidth={r > 6 ? 1 : 0.6} />
    <path d={`M${x - r * 0.75} ${y - r * 0.35}c${r * 0.35} ${-r * 0.35} ${r * 0.55} ${-r * 0.1} ${r * 0.6} ${r * 0.2}s${r * 0.45} ${r * 0.1} ${r * 0.2} ${r * 0.6}s${-r * 0.5} ${r * 0.1} ${-r * 0.3} ${r * 0.7}c${-r * 0.3} ${-r * 0.1} ${-r * 0.6} ${-r * 0.55} ${-r * 0.5} ${-r * 1.5}z`} fill="#4caf3d" />
    <path d={`M${x + r * 0.2} ${y - r * 0.85}c${r * 0.3} ${r * 0.1} ${r * 0.6} ${r * 0.35} ${r * 0.65} ${r * 0.75}c${-r * 0.25} ${r * 0.05} ${-r * 0.5} ${-r * 0.1} ${-r * 0.6} ${-r * 0.4}z`} fill="#4caf3d" />
    <ellipse cx={x - r * 0.3} cy={y - r * 0.45} rx={r * 0.45} ry={r * 0.25} fill="#fff" opacity=".35" />
  </g>
)
const Page = ({ x = 7, y = 3, w = 17, h = 23, fold = 5, fill = '#fff' }: { x?: number; y?: number; w?: number; h?: number; fold?: number; fill?: string }) => (
  <g>
    <path d={`M${x} ${y}h${w - fold}l${fold} ${fold}v${h - fold}h${-w}z`} fill={fill} stroke="#7a7a7a" />
    <path d={`M${x + w - fold} ${y}v${fold}h${fold}`} fill="#e3e3e3" stroke="#7a7a7a" />
  </g>
)
const Lines = ({ x, y, n, w, gap = 3, color = '#8a8a8a' }: { x: number; y: number; n: number; w: number; gap?: number; color?: string }) => (
  <g stroke={color} strokeWidth="1.2">
    {Array.from({ length: n }, (_, i) => (
      <path key={i} d={`M${x} ${y + i * gap}h${w}`} />
    ))}
  </g>
)
const Lock = ({ x = 18, y = 16, s = 1 }: { x?: number; y?: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M3 6V4a4 4 0 0 1 8 0v2" fill="none" stroke="#8a6d1a" strokeWidth="2" />
    <rect x="0.5" y="6" width="13" height="10" rx="1.5" fill="#f2c230" stroke="#a87b10" />
    <rect x="2" y="7.5" width="10" height="2" fill="#fbe08a" />
    <circle cx="7" cy="11.5" r="1.4" fill="#7a5a0a" />
  </g>
)
const Person = ({ x = 8, y = 6, s = 1, shirt = '#3d6fa8' }: { x?: number; y?: number; s?: number; shirt?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 22c0-6 3-9 8-9s8 3 8 9z" fill={shirt} stroke="#244a75" />
    <circle cx="8" cy="7" r="5.5" fill="#e8b48a" stroke="#9a6a45" />
    <path d="M2.6 6.2c.4-3.6 2.6-5.4 5.6-5.4s5 2 5.2 5c-1.6-1.6-3.6-2.4-5.6-1.9-2 .5-3.6 1.4-5.2 2.3z" fill="#4a3424" />
  </g>
)
const Server = ({ x = 6, y = 3, w = 11, h = 24 }: { x?: number; y?: number; w?: number; h?: number }) => (
  <g>
    <path d={`M${x} ${y + 3}l3 -3h${w}v${h - 3}l-3 3h${-w}z`} fill="#9aa3ad" stroke="#59616b" />
    <rect x={x} y={y + 3} width={w} height={h - 3} fill="#c8ced5" stroke="#59616b" />
    <Lines x={x + 2} y={y + 7} n={4} w={w - 4} gap={3} color="#59616b" />
    <circle cx={x + w - 3} cy={y + h - 3} r="1" fill="#3bb54a" />
  </g>
)
const Ftp = () => (
  <g>
    <rect x="15.5" y="21.5" width="16" height="9" fill="#fff" stroke="#222" />
    <text x="23.5" y="28.6" textAnchor="middle" fontSize="7" fontFamily="Segoe UI, Arial, sans-serif" fontWeight="700" fill="#111">
      FTP
    </text>
  </g>
)
const MinusCircle = ({ x, y, r = 4 }: { x: number; y: number; r?: number }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill="#d83b2b" stroke="#8c1d12" strokeWidth=".8" />
    <path d={`M${x - r * 0.55} ${y}h${r * 1.1}`} stroke="#fff" strokeWidth="1.6" />
  </g>
)
const CheckCircle = ({ x, y, r = 4, fill = '#3aa845', stroke = '#1d6a26' }: { x: number; y: number; r?: number; fill?: string; stroke?: string }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={fill} stroke={stroke} strokeWidth=".8" />
    <path d={`M${x - r * 0.5} ${y}l${r * 0.35} ${r * 0.4} ${r * 0.65} ${-r * 0.8}`} stroke="#fff" strokeWidth="1.3" fill="none" />
  </g>
)
const Magnifier = ({ x, y }: { x: number; y: number }) => (
  <g>
    <circle cx={x} cy={y} r="4.5" fill="#dff0ff" stroke="#3b3b3b" strokeWidth="1.4" />
    <path d={`M${x + 3.2} ${y + 3.2}l4 4`} stroke="#3b3b3b" strokeWidth="2.4" strokeLinecap="round" />
  </g>
)
const Notebook = () => (
  <g>
    <rect x="9" y="3" width="15" height="25" rx="1" fill="#3f6fb6" stroke="#203f73" />
    <rect x="12" y="4" width="11" height="23" fill="#7ba3dc" />
    <path d="M12 6h11M12 9h11M12 12h11M12 15h11M12 18h11M12 21h11M12 24h11" stroke="#e8f0fb" strokeWidth=".8" />
    <g fill="#d0d0d0" stroke="#555" strokeWidth=".6">
      {[5, 9, 13, 17, 21, 25].map((y) => (
        <ellipse key={y} cx="9.5" cy={y} rx="2" ry="1" />
      ))}
    </g>
  </g>
)
const Wall = () => (
  <g>
    <rect x="4" y="12" width="22" height="15" fill="#b5462d" stroke="#6e2414" />
    <path d="M4 17h22M4 22h22M10 12v5M18 12v5M14 17v5M22 17v5M8 22v5M17 22v5" stroke="#e7b49c" strokeWidth="1" />
  </g>
)
const Gears = () => (
  <g>
    <circle cx="16" cy="16" r="10" fill="#2f7fd0" stroke="#1b4f8a" />
    <path d="M9 11a9 9 0 0 1 14 0" fill="none" stroke="#f08a1c" strokeWidth="3.2" />
    <path d="M22 8l2 4-4 .5" fill="#f08a1c" />
    <path d="M23 21a9 9 0 0 1-14 0" fill="none" stroke="#f08a1c" strokeWidth="3.2" />
    <path d="M10 24l-2-4 4-.5" fill="#f08a1c" />
    <path d="M11 15c2-3 5-3 7-1s3 3 0 5-5 1-7-1z" fill="#4caf3d" />
  </g>
)

// ---------------- 32 px feature icons ----------------
export type FeatIconId =
  | 'output-cache'
  | 'certs'
  | 'default-doc'
  | 'req-filter'
  | 'compression'
  | 'handlers'
  | 'modules'
  | 'headers'
  | 'workers'
  | 'dir-browse'
  | 'redirect'
  | 'authz'
  | 'logging'
  | 'errors'
  | 'mime'
  | 'auth'
  | 'ssl'
  | 'delegation'
  | 'config-editor'
  | 'shared-config'
  | 'isapi'
  | 'ftp-sessions'
  | 'ftp-filter'
  | 'ftp-isolation'
  | 'ftp-messages'
  | 'ftp-firewall'
  | 'ftp-ip'
  | 'ftp-logon'
  | 'ftp-browse'
  | 'ftp-authz'
  | 'ftp-logging'
  | 'ftp-ssl'
  | 'ftp-auth'

const BASE: Record<string, () => ReactNode> = {
  'output-cache': () => (
    <>
      <Server x={4} y={4} w={10} h={22} />
      <rect x="16" y="9" width="11" height="9" rx="1" fill="#e9f3fc" stroke="#3a74b4" />
      <path d="M18 12h7M18 15h5" stroke="#3a74b4" />
      <path d="M14 22h8l-2.5-2.5M22 22l-2.5 2.5" stroke="#2f7fd0" strokeWidth="1.6" fill="none" />
      <circle cx="25" cy="23" r="3.5" fill="#2f7fd0" stroke="#1b4f8a" />
    </>
  ),
  certs: () => (
    <>
      {[0, 3, 6].map((d) => (
        <g key={d}>
          <rect x={3 + d} y={6 + d} width="20" height="14" fill="#fbf3dc" stroke="#a08a55" />
          <path d={`M${6 + d} ${10 + d}h10M${6 + d} ${13 + d}h8`} stroke="#c2ab73" />
        </g>
      ))}
      <circle cx="24" cy="23" r="3" fill="#d6463a" stroke="#8c1d12" />
    </>
  ),
  'default-doc': () => (
    <>
      <Page x={7} y={2} w={17} h={24} />
      <circle cx="21" cy="24" r="6" fill="#1c1c1c" />
      <path d="M18 24l2.2 2.4L24.2 21" stroke="#fff" strokeWidth="1.8" fill="none" />
    </>
  ),
  'req-filter': () => (
    <>
      <Page x={8} y={2} w={18} h={25} />
      <Lines x={17} y={10} n={5} w={6} gap={3.2} />
      <CheckCircle x={12} y={10} r={3.6} />
      <MinusCircle x={12} y={18} r={3.6} />
    </>
  ),
  compression: () => (
    <>
      <rect x="9" y="3" width="13" height="5" rx="1" fill="#a8b0b8" stroke="#4d555d" />
      <path d="M15.5 8v6" stroke="#4d555d" strokeWidth="2" />
      <path d="M8 14h15v4H8z" fill="#c9cfd5" stroke="#4d555d" />
      <path d="M10 18c-1 4 1 7 5.5 7S22 22 21 18" fill="#dfe4e9" stroke="#4d555d" />
      <path d="M6 27h20" stroke="#4d555d" strokeWidth="2" />
    </>
  ),
  handlers: () => (
    <>
      <path d="M12 6l3-3h13v18l-3 3z" fill="#9cc4ea" stroke="#2c5f99" />
      <rect x="12" y="6" width="13" height="18" fill="#cfe3f6" stroke="#2c5f99" />
      <path d="M3 12h11l-3-3M3 12l3 0" stroke="#2f7fd0" strokeWidth="2.4" fill="none" />
      <path d="M22 19H9l3 3M9 19l3-3" stroke="#3aa845" strokeWidth="2.4" fill="none" />
    </>
  ),
  modules: () => (
    <>
      <rect x="19" y="3" width="4" height="25" fill="#9b4fc2" stroke="#5d2a7a" />
      <rect x="24" y="3" width="4" height="25" fill="#c23f9a" stroke="#7a2361" />
      <path d="M3 10h13l-3-3M3 10" stroke="#3aa845" strokeWidth="2.6" fill="none" />
      <path d="M17 20H4l3 3" stroke="#2f7fd0" strokeWidth="2.6" fill="none" />
    </>
  ),
  headers: () => (
    <>
      <Page x={10} y={2} w={17} h={24} />
      <Lines x={14} y={10} n={5} w={9} gap={3} />
      <path d="M4 14h12" stroke="#3aa845" strokeWidth="3" />
      <path d="M3 14l5-5v10z" fill="#3aa845" />
    </>
  ),
  workers: () => <Gears />,
  'dir-browse': () => (
    <>
      <rect x="3" y="4" width="23" height="20" fill="#fff" stroke="#6b6b6b" />
      <rect x="3" y="4" width="23" height="4" fill="#cdd6df" stroke="#6b6b6b" />
      <Lines x={6} y={12} n={4} w={9} gap={3} />
      <Magnifier x={20} y={17} />
    </>
  ),
  redirect: () => (
    <>
      <Page x={4} y={3} w={13} h={17} fold={4} />
      <Page x={15} y={11} w={13} h={17} fold={4} />
      <path d="M10 22c0 4 3 5 6 5" stroke="#2f7fd0" strokeWidth="2.2" fill="none" />
      <circle cx="12" cy="12" r="3" fill="#3aa845" />
      <circle cx="23" cy="21" r="3" fill="#2f7fd0" />
    </>
  ),
  authz: () => (
    <>
      <Page x={5} y={2} w={16} h={22} />
      <Lines x={8} y={9} n={4} w={9} gap={3} />
      <Lock x={15} y={13} s={1} />
    </>
  ),
  logging: () => <Notebook />,
  errors: () => (
    <>
      <rect x="3" y="7" width="26" height="20" fill="#fff" stroke="#6b6b6b" />
      <rect x="3" y="7" width="26" height="3" fill="#cdd6df" />
      <path d="M16 11l7 10H9z" fill="#f5c518" stroke="#8a6d00" strokeLinejoin="round" />
      <path d="M16 14v4" stroke="#222" strokeWidth="1.6" />
      <text x="16" y="26" textAnchor="middle" fontSize="5.5" fontFamily="Segoe UI, Arial, sans-serif" fontWeight="700" fill="#222">
        404
      </text>
    </>
  ),
  mime: () => (
    <>
      <rect x="13" y="6" width="16" height="13" fill="#e9f3fc" stroke="#3a74b4" />
      <path d="M14 17l5-6 4 4 3-3 3 5z" fill="#3aa845" />
      <path d="M8 6v16" stroke="#1d5fa8" strokeWidth="2" />
      <path d="M8 6l7 2v4l-7-2z" fill="#1d5fa8" />
      <ellipse cx="5.5" cy="23" rx="3.5" ry="2.6" fill="#1d5fa8" />
    </>
  ),
  auth: () => (
    <>
      <Person x={11} y={2} s={1} />
      <Lock x={3} y={14} s={0.9} />
    </>
  ),
  ssl: () => <Lock x={8} y={4} s={1.6} />,
  delegation: () => (
    <>
      <Server x={4} y={2} w={10} h={20} />
      <Page x={13} y={10} w={13} h={17} fold={4} />
      <Lock x={18} y={16} s={0.75} />
    </>
  ),
  'config-editor': () => (
    <>
      <rect x="6" y="3" width="20" height="25" fill="#f4f6f8" stroke="#6b6b6b" />
      <rect x="9" y="6" width="14" height="19" fill="#fff" stroke="#9a9a9a" />
      <Lines x={11} y={9} n={5} w={10} gap={3.2} color="#6f8fb3" />
    </>
  ),
  'shared-config': () => (
    <>
      <rect x="6" y="3" width="20" height="25" fill="#fff" stroke="#6b6b6b" />
      <rect x="6" y="3" width="20" height="4" fill="#5b8fcf" />
      {[11, 16, 21].map((y) => (
        <g key={y}>
          <rect x="9" y={y - 2} width="3" height="3" fill="#fff" stroke="#555" strokeWidth=".7" />
          <path d={`M9.6 ${y - 0.6}l1 1 1.6-2`} stroke="#2f7fd0" fill="none" />
          <path d={`M14 ${y}h9`} stroke="#8a8a8a" strokeWidth="1.2" />
        </g>
      ))}
    </>
  ),
  isapi: () => (
    <>
      <Page x={6} y={2} w={18} h={25} />
      <Lines x={9} y={9} n={5} w={11} gap={3} />
      <MinusCircle x={21} y={22} r={4.5} />
    </>
  ),
  'ftp-sessions': () => (
    <>
      <Person x={3} y={4} s={0.85} shirt="#4f7f3a" />
      <Person x={12} y={2} s={0.9} />
    </>
  ),
  'ftp-isolation': () => (
    <>
      <rect x="4" y="2" width="20" height="21" fill="#d8e6f3" stroke="#56718d" />
      <Person x={8} y={4} s={0.75} />
      <Lock x={3} y={12} s={0.7} />
    </>
  ),
  'ftp-messages': () => (
    <>
      <Page x={6} y={2} w={18} h={24} fill="#fffbe6" />
      <Lines x={9} y={8} n={5} w={10} gap={3} color="#c9a21f" />
    </>
  ),
  'ftp-firewall': () => (
    <>
      <Wall />
      <Globe x={21} y={11} r={7} />
    </>
  ),
  'ftp-ip': () => (
    <>
      <rect x="12" y="3" width="15" height="11" fill="#cfe3f6" stroke="#3a3a3a" />
      <rect x="14" y="5" width="11" height="7" fill="#3a74b4" />
      <path d="M18 14v3h-3h9" stroke="#3a3a3a" strokeWidth="1.4" fill="none" />
      <Server x={3} y={6} w={8} h={18} />
      <MinusCircle x={9} y={19} r={4} />
    </>
  ),
  'ftp-logon': () => (
    <>
      <Globe x={15} y={13} r={10} />
      <Lock x={15} y={13} s={0.75} />
    </>
  ),
  'ftp-authz': () => (
    <>
      <circle cx="10" cy="8" r="5.5" fill="none" stroke="#8e8e8e" strokeWidth="2.4" />
      <path d="M13 12l9 10M18 17l2-2M20.5 19.5l2-2" stroke="#8e8e8e" strokeWidth="2.6" />
      <Lock x={3} y={11} s={0.75} />
    </>
  ),
}
const FTP_BASE: Record<string, string> = { 'ftp-filter': 'req-filter', 'ftp-browse': 'dir-browse', 'ftp-logging': 'logging', 'ftp-ssl': 'ssl', 'ftp-auth': 'auth' }

/** a 32 px icon of the Features View (FTP features get the black-framed "FTP" badge) */
export function FeatIcon({ id, size = 32 }: { id: FeatIconId; size?: number }) {
  const ftp = id.startsWith('ftp-')
  const draw = BASE[FTP_BASE[id] ?? id] ?? BASE['config-editor']
  return (
    <S size={size} vb={32}>
      <g transform={ftp ? 'translate(-1 -2) scale(.9)' : undefined}>{draw()}</g>
      {ftp && <Ftp />}
    </S>
  )
}

// ---------------- 16 px tree / toolbar / action icons ----------------
const G16 = () => <Globe x={8} y={8} r={6.5} />
export const IcIisSite = ({ size = 16 }: { size?: number }) => (
  <S size={size}>
    <G16 />
  </S>
)
/** server node: a grey tower with a small globe (also the window icon) */
export const IcIisServer = ({ size = 16 }: { size?: number }) => (
  <S size={size}>
    <path d="M1.5 3.5l2-2h6v11l-2 2h-6z" fill="#b8c0c8" stroke="#4d555d" strokeWidth=".8" />
    <rect x="1.5" y="3.5" width="6" height="11" fill="#d7dce1" stroke="#4d555d" strokeWidth=".8" />
    <path d="M3 6h3M3 8h3M3 10h3" stroke="#4d555d" strokeWidth=".8" />
    <Globe x={11} y={6} r={4.3} />
  </S>
)
export const IcIisStart = ({ size = 16 }: { size?: number }) => (
  <S size={size}>
    <rect x="1" y="5" width="8" height="10" fill="#d7dce1" stroke="#4d555d" strokeWidth=".8" />
    <path d="M2.5 8h5M2.5 10h5M2.5 12h5" stroke="#4d555d" strokeWidth=".8" />
    <Globe x={10.5} y={5.5} r={4.8} />
  </S>
)
export const IcIisPools = ({ size = 16 }: { size?: number }) => (
  <S size={size}>
    <rect x="2" y="2" width="11" height="12" fill="#fff" stroke="#6b6b6b" strokeWidth=".8" />
    <path d="M4 5h7M4 7h5" stroke="#9a9a9a" strokeWidth=".8" />
    <circle cx="10" cy="11" r="4" fill="#2f7fd0" stroke="#1b4f8a" strokeWidth=".7" />
    <path d="M7.6 10.2a2.6 2.6 0 0 1 4.6-.6M12.4 11.8a2.6 2.6 0 0 1-4.6.6" stroke="#f08a1c" strokeWidth="1.3" fill="none" />
  </S>
)
export const IcIisFolder = ({ size = 16, globe }: { size?: number; globe?: boolean }) => (
  <S size={size}>
    <path d="M1 3.5h5l1.5 1.5H15v9H1z" fill="#dcae3c" stroke="#9a7420" strokeWidth=".8" />
    <path d="M1 6.5h14v7.5H1z" fill="#f4cf62" stroke="#9a7420" strokeWidth=".8" />
    {globe && <Globe x={8.5} y={10} r={3.3} />}
  </S>
)
export const IcIisVdir = ({ size = 16 }: { size?: number }) => (
  <S size={size}>
    <path d="M1 3.5h5l1.5 1.5H15v9H1z" fill="#dcae3c" stroke="#9a7420" strokeWidth=".8" />
    <path d="M1 6.5h14v7.5H1z" fill="#f4cf62" stroke="#9a7420" strokeWidth=".8" />
    <path d="M5 8.5l3 4 3-4" fill="none" stroke="#2f7fd0" strokeWidth="1.4" />
  </S>
)
export const IcIisFile = ({ size = 16 }: { size?: number }) => (
  <S size={size}>
    <path d="M3 1.5h7l3 3v10H3z" fill="#fff" stroke="#7a7a7a" strokeWidth=".8" />
    <path d="M10 1.5v3h3" fill="#e3e3e3" stroke="#7a7a7a" strokeWidth=".8" />
    <path d="M5 7h6M5 9h6M5 11h4" stroke="#9a9a9a" strokeWidth=".8" />
  </S>
)
/** toolbar & actions */
export const IcIisRefresh = ({ size = 16 }: { size?: number }) => (
  <S size={size}>
    <rect x="1" y="1" width="14" height="14" rx="1.5" fill="#3aa845" stroke="#1d6a26" strokeWidth=".8" />
    <path d="M4.2 7.2a4 4 0 0 1 7-1.6M11.8 8.8a4 4 0 0 1-7 1.6" stroke="#fff" strokeWidth="1.4" fill="none" />
    <path d="M11.8 3.4v2.8H9" fill="none" stroke="#fff" strokeWidth="1.2" />
    <path d="M4.2 12.6V9.8H7" fill="none" stroke="#fff" strokeWidth="1.2" />
  </S>
)
export const IcIisRestart = ({ size = 16 }: { size?: number }) => (
  <S size={size}>
    <path d="M3 7a5 5 0 0 1 9-2.4" stroke="#3aa845" strokeWidth="2" fill="none" />
    <path d="M13.5 2v4h-4z" fill="#3aa845" />
    <path d="M13 9a5 5 0 0 1-9 2.4" stroke="#3aa845" strokeWidth="2" fill="none" />
    <path d="M2.5 14v-4h4z" fill="#3aa845" />
  </S>
)
export const IcIisStartArrow = ({ size = 16, off }: { size?: number; off?: boolean }) => (
  <S size={size}>
    <path d="M5 3.5l6.5 4.5L5 12.5z" fill={off ? '#a8a8a8' : '#3aa845'} />
  </S>
)
export const IcIisStopSq = ({ size = 16, off }: { size?: number; off?: boolean }) => (
  <S size={size}>
    <rect x="4" y="4" width="8" height="8" fill={off ? '#a8a8a8' : '#262626'} />
  </S>
)
export const IcIisStopX = ({ size = 16 }: { size?: number }) => (
  <S size={size}>
    <rect x="1" y="1" width="14" height="14" rx="1.5" fill="#e4e6e8" stroke="#a0a4a8" strokeWidth=".8" />
    <path d="M5 5l6 6M11 5l-6 6" stroke="#a0a4a8" strokeWidth="1.6" />
  </S>
)
export const IcIisHome = ({ size = 16 }: { size?: number }) => (
  <S size={size}>
    <path d="M2 8l6-5.5L14 8" fill="none" stroke="#6b7680" strokeWidth="1.4" />
    <path d="M4 7v7h3v-4h2v4h3V7" fill="#e8ecf0" stroke="#6b7680" strokeWidth=".9" />
  </S>
)
export const IcIisHelp = ({ size = 16 }: { size?: number }) => (
  <S size={size}>
    <circle cx="8" cy="8" r="6.8" fill="#2f6fbf" stroke="#1b4f8a" strokeWidth=".8" />
    <path d="M6 6.2a2 2 0 1 1 2.8 1.8c-.6.3-.8.7-.8 1.4" stroke="#fff" strokeWidth="1.5" fill="none" />
    <circle cx="8" cy="11.6" r=".95" fill="#fff" />
  </S>
)
export const IcIisDelete = ({ size = 16 }: { size?: number }) => (
  <S size={size}>
    <path d="M3 3l10 10M13 3L3 13" stroke="#d23b2b" strokeWidth="2.6" strokeLinecap="round" />
  </S>
)
export const IcIisExplore = ({ size = 16 }: { size?: number }) => (
  <S size={size}>
    <path d="M2 2.5h7l3 3V14H2z" fill="#fbe8a6" stroke="#a08020" strokeWidth=".8" />
    <circle cx="9" cy="9" r="2.6" fill="#e8f3ff" stroke="#3b3b3b" strokeWidth="1" />
    <path d="M10.8 10.8l3 3" stroke="#3b3b3b" strokeWidth="1.6" />
  </S>
)
export const IcIisSettings = ({ size = 16 }: { size?: number }) => (
  <S size={size}>
    <rect x="1.5" y="2.5" width="13" height="11" fill="#fff" stroke="#6b6b6b" strokeWidth=".8" />
    <rect x="1.5" y="2.5" width="13" height="2.5" fill="#9fb4ca" />
    <path d="M4 7.5h8M4 9.5h8M4 11.5h5" stroke="#8a8a8a" strokeWidth=".8" />
  </S>
)
export const IcIisBrowse = ({ size = 16 }: { size?: number }) => (
  <S size={size}>
    <rect x="1.5" y="2.5" width="13" height="11" fill="#fff" stroke="#6b6b6b" strokeWidth=".8" />
    <rect x="1.5" y="2.5" width="13" height="2.5" fill="#9fb4ca" />
    <Globe x={8} y={9.5} r={3.2} />
  </S>
)
export const IcIisDownload = ({ size = 16 }: { size?: number }) => (
  <S size={size}>
    <circle cx="8" cy="8" r="6" fill="#e2701a" stroke="#9a4a0e" strokeWidth=".8" />
    <path d="M8 4.5v5M5.8 7.6L8 10l2.2-2.4" stroke="#fff" strokeWidth="1.4" fill="none" />
  </S>
)
export const IcIisArrow = ({ size = 16, dir, off }: { size?: number; dir: 'up' | 'down'; off?: boolean }) => (
  <S size={size}>
    <path d={dir === 'up' ? 'M8 2l5 5.5H10V14H6V7.5H3z' : 'M8 14l5-5.5H10V2H6v6.5H3z'} fill={off ? '#b8b8b8' : '#2f78c8'} />
  </S>
)
export const IcIisAddSite = ({ size = 16 }: { size?: number }) => (
  <S size={size}>
    <Globe x={7.5} y={8.5} r={6} />
    <path d="M13 0.8l.9 1.9 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z" fill="#f2c230" stroke="#a87b10" strokeWidth=".5" />
  </S>
)
export const IcIisConnect = ({ size = 16 }: { size?: number }) => (
  <S size={size}>
    <Globe x={7} y={8} r={6.2} />
    <path d="M11 11h4M13 9v4" stroke="#1d6a26" strokeWidth="1.8" />
  </S>
)
export const IcIisDisconnect = ({ size = 16 }: { size?: number }) => (
  <S size={size}>
    <Globe x={8} y={7} r={6} />
    <circle cx="11.5" cy="11.5" r="3.6" fill="#d23b2b" stroke="#8c1d12" strokeWidth=".6" />
    <path d="M9.9 9.9l3.2 3.2M13.1 9.9l-3.2 3.2" stroke="#fff" strokeWidth="1.1" />
  </S>
)
export const IcIisSave = ({ size = 16, off }: { size?: number; off?: boolean }) => (
  <S size={size}>
    <rect x="2" y="2" width="12" height="12" rx="1" fill={off ? '#c4c8cc' : '#3a74b4'} stroke={off ? '#9aa0a6' : '#1b4f8a'} strokeWidth=".8" />
    <rect x="4.5" y="2.5" width="7" height="4" fill="#fff" />
    <rect x="4" y="9" width="8" height="4.5" fill={off ? '#e2e4e6' : '#d6e6f7'} />
  </S>
)
export const IcIisUp = ({ size = 16, off }: { size?: number; off?: boolean }) => (
  <S size={size}>
    <path d="M1 3.5h5l1.5 1.5H15v9H1z" fill={off ? '#d6d6d6' : '#dcae3c'} stroke={off ? '#a0a0a0' : '#9a7420'} strokeWidth=".8" />
    <path d="M1 6.5h14v7.5H1z" fill={off ? '#e6e6e6' : '#f4cf62'} stroke={off ? '#a0a0a0' : '#9a7420'} strokeWidth=".8" />
    <path d="M8 13V8.5M5.8 10.6L8 8.3l2.2 2.3" stroke={off ? '#a0a0a0' : '#2f8a3a'} strokeWidth="1.5" fill="none" />
  </S>
)
export const IcIisFeatures = ({ size = 16 }: { size?: number }) => (
  <S size={size}>
    <rect x="1.5" y="1.5" width="13" height="13" fill="#fff" stroke="#6b6b6b" strokeWidth=".8" />
    <path d="M3.5 4h3v3h-3zM9.5 4h3v3h-3zM3.5 9h3v3h-3zM9.5 9h3v3h-3z" fill="#9fb4ca" stroke="#4d6d8f" strokeWidth=".6" />
  </S>
)
export const IcIisContent = ({ size = 16 }: { size?: number }) => (
  <S size={size}>
    <path d="M1 4h4.5l1.5 1.5H12V14H1z" fill="#f4cf62" stroke="#9a7420" strokeWidth=".8" />
    <path d="M7 2.5h6l2 2V12H7z" fill="#fff" stroke="#7a7a7a" strokeWidth=".8" />
    <path d="M8.5 6h4.5M8.5 8h4.5M8.5 10h3" stroke="#9a9a9a" strokeWidth=".8" />
  </S>
)
export const IcIisViews = ({ size = 16 }: { size?: number }) => (
  <S size={size}>
    <rect x="1.5" y="2.5" width="13" height="11" fill="#fff" stroke="#6b6b6b" strokeWidth=".8" />
    <path d="M3 5h4v3H3zM9 5h4v3H9zM3 9.5h4v2.5H3zM9 9.5h4v2.5H9z" fill="#c6d3e0" />
  </S>
)
export const IcIisFilterFunnel = ({ size = 16, off }: { size?: number; off?: boolean }) => (
  <S size={size}>
    <path d="M2 3h12l-4.5 5v5l-3-1.5V8z" fill={off ? '#d8d8d8' : '#cfe3f6'} stroke={off ? '#a8a8a8' : '#3a74b4'} strokeWidth=".9" />
  </S>
)
export const IcIisShowAll = ({ size = 16 }: { size?: number }) => (
  <S size={size}>
    <rect x="1.5" y="3.5" width="10" height="9" fill="#fff" stroke="#6b6b6b" strokeWidth=".8" />
    <path d="M3 6h7M3 8h7M3 10h5" stroke="#8a8a8a" strokeWidth=".8" />
    <path d="M12 6l3 2.5-3 2.5z" fill="#2f7fd0" />
  </S>
)
export const IcIisNavArrow = ({ dir, off }: { dir: 'left' | 'right'; off?: boolean }) => (
  <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" focusable="false" className="iis-svg">
    <circle cx="11" cy="11" r="10" fill={off ? '#e9ecef' : '#dbe6f3'} stroke={off ? '#c3c8cd' : '#7f9cbf'} />
    <path d={dir === 'left' ? 'M15 11H7M10.5 7.2L6.8 11l3.7 3.8' : 'M7 11h8M11.5 7.2l3.7 3.8-3.7 3.8'} stroke={off ? '#b5bbc1' : '#2c5b93'} strokeWidth="1.8" fill="none" />
  </svg>
)
/** a small padlock (the window-corner status icon is a server + globe) */
export const IcIisWarnTri = ({ size = 16 }: { size?: number }) => (
  <S size={size}>
    <path d="M8 1.5l7 12.5H1z" fill="#f5c518" stroke="#8a6d00" strokeWidth=".8" strokeLinejoin="round" />
    <path d="M8 5.5v4" stroke="#222" strokeWidth="1.4" />
    <circle cx="8" cy="11.8" r=".9" fill="#222" />
  </S>
)
export const IcIisInfo = ({ size = 16 }: { size?: number }) => (
  <S size={size}>
    <circle cx="8" cy="8" r="6.8" fill="#2f6fbf" stroke="#1b4f8a" strokeWidth=".8" />
    <path d="M8 7v5" stroke="#fff" strokeWidth="1.6" />
    <circle cx="8" cy="4.6" r="1" fill="#fff" />
  </S>
)
/** the page-title icon of the wizard dialogs (a big globe) */
export const IcIisBigGlobe = ({ size = 40 }: { size?: number }) => (
  <S size={size} vb={32}>
    <Globe x={16} y={16} r={14} />
  </S>
)
/** header icon of the Home pages (server with globe, 32 px) */
export const IcIisServer32 = ({ size = 32 }: { size?: number }) => (
  <S size={size} vb={32}>
    <Server x={4} y={4} w={12} h={25} />
    <Globe x={21} y={11} r={8} />
  </S>
)
