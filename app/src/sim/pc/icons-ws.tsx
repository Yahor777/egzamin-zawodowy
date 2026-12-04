// Small 16 px icons of the Windows Server 2022 consoles (DHCP, DNS, FSRM, Zarządzanie drukowaniem, Routing i dostęp zdalny).
// Drawn for the simulator to resemble the shapes and colours of the real MMC icons — no Microsoft artwork is copied.
import type { ReactNode } from 'react'

type P = { size?: number }
const S = ({ size = 16, children }: { size?: number; children: ReactNode }) => (
  <svg className="wsi" width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" focusable="false" shapeRendering="geometricPrecision">
    {children}
  </svg>
)

// ---------------------------------------------------------------- building blocks
/** the pale-yellow MMC folder (Windows 10/Server 2022 style) */
const folder = (
  <>
    <path d="M1.5 3h4.6l1.2 1.3h7.2v9.2H1.5z" fill="#e9be5a" stroke="#c4962b" strokeWidth="1" strokeLinejoin="round" />
    <path d="M1.5 5.6h13.1v7.9H1.5z" fill="#fbdd8c" stroke="#c4962b" strokeWidth="1" strokeLinejoin="round" />
  </>
)
/** a grey tower server */
const tower = (x = 4) => (
  <>
    <rect x={x + 0.5} y="0.5" width="6.5" height="15" rx="0.6" fill="#c9ccd0" stroke="#6d7277" />
    <rect x={x + 1.6} y="2" width="4.3" height="1.2" fill="#5d6166" />
    <rect x={x + 1.6} y="4" width="4.3" height="1.2" fill="#5d6166" />
    <rect x={x + 1.6} y="6" width="4.3" height="0.7" fill="#8e9398" />
    <rect x={x + 1.6} y="7.4" width="4.3" height="0.7" fill="#8e9398" />
    <circle cx={x + 3.75} cy="12.6" r="0.9" fill="#3fa34d" />
  </>
)
const badgeOk = (
  <g>
    <circle cx="11.6" cy="11.6" r="4" fill="#2f9e44" stroke="#fff" strokeWidth="0.9" />
    <path d="M9.6 11.7l1.4 1.4 2.6-2.8" fill="none" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
  </g>
)
const badgeDown = (
  <g>
    <circle cx="11.6" cy="11.6" r="4" fill="#d13438" stroke="#fff" strokeWidth="0.9" />
    <path d="M11.6 9.2v4.3M9.8 11.8l1.8 1.9 1.8-1.9" fill="none" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
  </g>
)
const badgeUp = (
  <g>
    <circle cx="11.6" cy="11.6" r="4" fill="#2f9e44" stroke="#fff" strokeWidth="0.9" />
    <path d="M11.6 14v-4.3M9.8 11.6l1.8-1.9 1.8 1.9" fill="none" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
  </g>
)
/** white sheet with blue lines (resource record, list) */
const sheet = (x = 3, y = 1, w = 10, h = 14) => (
  <>
    <rect x={x + 0.5} y={y + 0.5} width={w - 1} height={h - 1} fill="#fff" stroke="#5a7fa8" />
    <rect x={x + 0.5} y={y + 0.5} width="1.6" height={h - 1} fill="#9fbbdb" />
    {Array.from({ length: Math.floor((h - 3) / 2) }, (_, i) => (
      <path key={i} d={`M${x + 3} ${y + 2.5 + i * 2}h${w - 4.5}`} stroke="#5a7fa8" strokeWidth="0.8" />
    ))}
  </>
)
const monitor = (
  <>
    <rect x="1.5" y="2.5" width="11" height="8" rx="0.5" fill="#dfe9f5" stroke="#4d6f96" />
    <rect x="3" y="4" width="8" height="5" fill="#3b8fd9" />
    <path d="M5 13.5h4M7 10.5v3" stroke="#4d6f96" strokeWidth="1.2" />
  </>
)
const printer = (
  <>
    <rect x="4" y="1.5" width="8" height="5" fill="#fff" stroke="#6d7277" />
    <rect x="1.5" y="6" width="13" height="6" rx="1" fill="#b9bec4" stroke="#5d6166" />
    <rect x="4" y="10" width="8" height="4.5" fill="#fff" stroke="#6d7277" />
    <path d="M5.5 12h5M5.5 13.4h3.5" stroke="#9aa0a6" strokeWidth="0.7" />
    <circle cx="12.6" cy="8" r="0.7" fill="#3fa34d" />
  </>
)
/** small "router" box with two arrows (RRAS nodes) */
const routerBox = (
  <>
    <rect x="1.5" y="5.5" width="13" height="6" rx="1" fill="#dfe6ee" stroke="#4d6f96" />
    <path d="M3.5 8.5h4M6 7l1.5 1.5L6 10" fill="none" stroke="#2f7dd1" strokeWidth="1.1" />
    <path d="M12.5 8.5h-4M10 7L8.5 8.5 10 10" fill="none" stroke="#2f9e44" strokeWidth="1.1" />
  </>
)

// ---------------------------------------------------------------- generic
export const WsFolder = ({ size }: P) => <S size={size}>{folder}</S>
/** an inactive DHCP scope / stopped item: folder with a red down arrow */
export const WsFolderDown = ({ size }: P) => <S size={size}>{folder}{badgeDown}</S>
export const WsServer = ({ size }: P) => <S size={size}>{tower()}</S>
export const WsServerOk = ({ size }: P) => <S size={size}>{tower(1)}{badgeOk}</S>
export const WsServerDown = ({ size }: P) => <S size={size}>{tower(1)}{badgeDown}</S>
export const WsServerUp = ({ size }: P) => <S size={size}>{tower(1)}{badgeUp}</S>
export const WsSheet = ({ size }: P) => <S size={size}>{sheet()}</S>
export const WsInfo = ({ size = 32 }: P) => (
  <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
    <circle cx="16" cy="16" r="14.5" fill="#1d6fd1" stroke="#0f4f9e" />
    <circle cx="16" cy="9" r="2.2" fill="#fff" />
    <rect x="14" y="13" width="4" height="12" rx="1" fill="#fff" />
  </svg>
)
/** folder with a small picture in its lower right corner */
const FolderWith = ({ size, children }: P & { children: ReactNode }) => (
  <S size={size}>
    {folder}
    <g>{children}</g>
  </S>
)

// ---------------------------------------------------------------- DHCP
/** the DHCP snap-in root (golden cup on a stand, like the real one) */
export const WsDhcpRoot = ({ size }: P) => (
  <S size={size}>
    <path d="M3 1.5h10v3.2a5 5 0 0 1-10 0z" fill="#f2c335" stroke="#a37b12" />
    <path d="M3 3H1.5v1.2A2.2 2.2 0 0 0 3.6 6.4M13 3h1.5v1.2a2.2 2.2 0 0 1-2.1 2.2" fill="none" stroke="#a37b12" />
    <rect x="7" y="9.5" width="2" height="2.5" fill="#8e9398" />
    <rect x="4" y="12" width="8" height="3" rx="0.5" fill="#b9bec4" stroke="#5d6166" />
    <circle cx="8" cy="4.5" r="1.6" fill="#3b8fd9" />
  </S>
)
export const WsPoolFolder = ({ size }: P) => (
  <FolderWith size={size}>
    <rect x="8" y="7" width="6" height="7.5" fill="#e48b2a" stroke="#9c5a12" />
    <path d="M9.5 8.5h3M9.5 10h3M9.5 11.5h3" stroke="#fde3c2" strokeWidth="0.7" />
  </FolderWith>
)
export const WsLeaseFolder = ({ size }: P) => (
  <FolderWith size={size}>
    <circle cx="11.3" cy="11.3" r="3.8" fill="#fff" stroke="#4d6f96" />
    <path d="M11.3 9.2v2.3l1.6 1" fill="none" stroke="#1d1d1d" strokeWidth="0.9" />
  </FolderWith>
)
export const WsResFolder = ({ size }: P) => (
  <FolderWith size={size}>
    <rect x="8" y="8" width="6.5" height="6" fill="#fff" stroke="#4d6f96" />
    <rect x="9" y="9" width="2" height="1.6" fill="#3fa34d" />
    <rect x="11.6" y="9" width="2" height="1.6" fill="#3b8fd9" />
    <rect x="9" y="11.4" width="2" height="1.6" fill="#3b8fd9" />
    <rect x="11.6" y="11.4" width="2" height="1.6" fill="#3fa34d" />
  </FolderWith>
)
export const WsOptFolder = ({ size }: P) => (
  <FolderWith size={size}>
    <rect x="9" y="7.5" width="5.5" height="7" fill="#fff" stroke="#6d7277" />
    <path d="M10.2 9.3h1M10.2 11h1M10.2 12.7h1" stroke="#2f7dd1" strokeWidth="1" />
    <path d="M11.8 9.3h1.6M11.8 11h1.6M11.8 12.7h1.6" stroke="#6d7277" strokeWidth="0.7" />
  </FolderWith>
)
export const WsPolicyFolder = ({ size }: P) => (
  <FolderWith size={size}>
    <path d="M8.5 7.5h5.5v7h-5.5z" fill="#f3f0e3" stroke="#8a7a4a" />
    <path d="M9.7 9.5h3M9.7 11h3M9.7 12.5h2" stroke="#8a7a4a" strokeWidth="0.7" />
  </FolderWith>
)
export const WsFilterFolder = ({ size }: P) => (
  <FolderWith size={size}>
    <path d="M7.8 7.5h7l-2.7 3.3v3.7l-1.6-0.9v-2.8z" fill="#8e9398" stroke="#4b4f54" strokeLinejoin="round" />
  </FolderWith>
)
export const WsFilterAllow = ({ size }: P) => (
  <FolderWith size={size}>
    <circle cx="11.5" cy="11.3" r="3.4" fill="#2f9e44" stroke="#fff" strokeWidth="0.8" />
    <path d="M9.9 11.4l1.1 1.1 2-2.2" fill="none" stroke="#fff" strokeWidth="1.1" />
  </FolderWith>
)
export const WsFilterDeny = ({ size }: P) => (
  <FolderWith size={size}>
    <circle cx="11.5" cy="11.3" r="3.4" fill="#d13438" stroke="#fff" strokeWidth="0.8" />
    <path d="M10.2 10l2.6 2.6M12.8 10l-2.6 2.6" stroke="#fff" strokeWidth="1.1" />
  </FolderWith>
)
/** Pula adresów: "Zakres adresów do rozpowszechniania" (green up/down arrows + range bar) */
export const WsPoolRange = ({ size }: P) => (
  <S size={size}>
    <path d="M3 1.5v13M1 4l2-2.5L5 4M1 12l2 2.5L5 12" fill="none" stroke="#2f9e44" strokeWidth="1.3" strokeLinejoin="round" />
    <rect x="6.5" y="5.5" width="8.5" height="5" fill="#fff" stroke="#5d6166" />
    <path d="M9.3 5.5v5M12.1 5.5v5" stroke="#5d6166" strokeWidth="0.8" />
  </S>
)
/** Pula adresów: "Adresy IP wykluczone z rozpowszechniania" (sheet with a red cross) */
export const WsExclRange = ({ size }: P) => (
  <S size={size}>
    <rect x="1.5" y="3.5" width="13" height="9" fill="#fff" stroke="#5d6166" />
    <path d="M5.5 3.5v9" stroke="#5d6166" strokeWidth="0.8" />
    <path d="M2.8 6.5h1.6M2.8 8h1.6M2.8 9.5h1.6" stroke="#9aa0a6" strokeWidth="0.7" />
    <path d="M8.5 6l4 4M12.5 6l-4 4" stroke="#d13438" strokeWidth="1.5" />
  </S>
)
export const WsLease = ({ size }: P) => <S size={size}>{monitor}</S>
export const WsReservation = ({ size }: P) => (
  <S size={size}>
    {monitor}
    <circle cx="12.5" cy="12.2" r="3" fill="#f2c335" stroke="#a37b12" />
    <path d="M12.5 10.8v2.6M11.3 12.1h2.4" stroke="#7a5a08" strokeWidth="0.9" />
  </S>
)
export const WsOption = ({ size }: P) => (
  <S size={size}>
    <rect x="2.5" y="1.5" width="11" height="13" fill="#fff" stroke="#6d7277" />
    <rect x="4" y="3.5" width="3" height="2" fill="#2f7dd1" />
    <rect x="4" y="7" width="3" height="2" fill="#3fa34d" />
    <rect x="4" y="10.5" width="3" height="2" fill="#2f7dd1" />
    <path d="M8 4.5h4M8 8h4M8 11.5h4" stroke="#6d7277" strokeWidth="0.8" />
  </S>
)

// ---------------------------------------------------------------- DNS
/** DNS snap-in root (three linked computers) */
export const WsDnsRoot = ({ size }: P) => (
  <S size={size}>
    <rect x="5" y="0.8" width="6" height="4.4" fill="#dfe9f5" stroke="#4d6f96" />
    <path d="M8 5.2v3M3.5 8.2h9M3.5 8.2v2M12.5 8.2v2" stroke="#4d6f96" strokeWidth="1" fill="none" />
    <rect x="0.8" y="10.2" width="5.4" height="4.6" fill="#dfe9f5" stroke="#4d6f96" />
    <rect x="9.8" y="10.2" width="5.4" height="4.6" fill="#dfe9f5" stroke="#4d6f96" />
    <rect x="6.2" y="2" width="3.6" height="2" fill="#3b8fd9" />
  </S>
)
/** a primary zone: folder with a sheet */
export const WsZone = ({ size }: P) => (
  <FolderWith size={size}>
    <rect x="7" y="6.5" width="5.5" height="7.5" fill="#fff" stroke="#5a7fa8" />
    <path d="M8.2 8.5h3.2M8.2 10h3.2M8.2 11.5h3.2" stroke="#5a7fa8" strokeWidth="0.7" />
  </FolderWith>
)
/** a zone that is not loaded (secondary without transfer, paused) */
export const WsZoneOff = ({ size }: P) => (
  <FolderWith size={size}>
    <rect x="6" y="6.5" width="5" height="7" fill="#fff" stroke="#5a7fa8" />
    <circle cx="12" cy="12" r="3.2" fill="#d13438" stroke="#fff" strokeWidth="0.8" />
    <path d="M10.8 10.8l2.4 2.4M13.2 10.8l-2.4 2.4" stroke="#fff" strokeWidth="1" />
  </FolderWith>
)
export const WsRecord = ({ size }: P) => <S size={size}>{sheet(3, 1, 10, 14)}</S>
export const WsTrust = ({ size }: P) => (
  <FolderWith size={size}>
    <circle cx="10.4" cy="10.7" r="2.2" fill="#f2c335" stroke="#a37b12" />
    <path d="M12.2 11.6l2.4 2.4M13.6 13l0.9-0.9" stroke="#a37b12" strokeWidth="1.1" />
  </FolderWith>
)
export const WsForward = ({ size }: P) => (
  <FolderWith size={size}>
    <path d="M8 11h4.5M10.5 8.8l2.4 2.2-2.4 2.2" fill="none" stroke="#2f7dd1" strokeWidth="1.4" />
  </FolderWith>
)
export const WsRootHints = ({ size }: P) => (
  <S size={size}>
    {sheet(2, 1, 10, 14)}
    <circle cx="11.8" cy="11.8" r="3.6" fill="#3b8fd9" stroke="#fff" strokeWidth="0.8" />
    <path d="M8.2 11.8h7.2M11.8 8.2c-1.5 2-1.5 5.2 0 7.2M11.8 8.2c1.5 2 1.5 5.2 0 7.2" stroke="#fff" strokeWidth="0.6" fill="none" />
  </S>
)
export const WsForwarders = ({ size }: P) => (
  <S size={size}>
    {sheet(1, 1, 10, 14)}
    <path d="M8 11.5h6.5M12.3 9.3l2.3 2.2-2.3 2.2" fill="none" stroke="#2f7dd1" strokeWidth="1.4" />
  </S>
)

// ---------------------------------------------------------------- Routing i dostęp zdalny
export const WsRrasRoot = ({ size }: P) => (
  <S size={size}>
    <rect x="1.5" y="1.5" width="9" height="6.5" fill="#dfe9f5" stroke="#4d6f96" />
    <rect x="2.8" y="2.8" width="6.4" height="4" fill="#3b8fd9" />
    <path d="M6 8v2M3.5 10.5h5" stroke="#4d6f96" />
    <circle cx="11.5" cy="11.5" r="3.8" fill="#2f9e44" stroke="#fff" strokeWidth="0.8" />
    <path d="M9.3 11.5h4.4M8.9 11.5c0-1.4 1.2-2.6 2.6-2.6s2.6 1.2 2.6 2.6" stroke="#fff" strokeWidth="0.7" fill="none" />
  </S>
)
export const WsStatus = ({ size }: P) => (
  <S size={size}>
    <rect x="1.5" y="2.5" width="13" height="11" fill="#fff" stroke="#6d7277" />
    <path d="M1.5 5h13" stroke="#6d7277" />
    {[7, 9, 11].map((y) => (
      <g key={y}>
        <rect x="3" y={y - 0.6} width="1.5" height="1.2" fill="#2f9e44" />
        <path d={`M5.5 ${y}h7.5`} stroke="#9aa0a6" strokeWidth="0.8" />
      </g>
    ))}
  </S>
)
export const WsNic = ({ size }: P) => (
  <S size={size}>
    <rect x="1.5" y="3.5" width="13" height="7.5" fill="#3a8c48" stroke="#1f5a29" />
    <rect x="3" y="5" width="3.5" height="3" fill="#1d1d1d" />
    <rect x="8" y="5" width="5" height="1.2" fill="#c7e3cc" />
    <path d="M3 11v2.5M5 11v2.5M7 11v2.5M9 11v2.5M11 11v2.5M13 11v2.5" stroke="#d4a72c" strokeWidth="1" />
  </S>
)
export const WsRouterNode = ({ size }: P) => <S size={size}>{routerBox}</S>
export const WsNat = ({ size }: P) => (
  <S size={size}>
    {routerBox}
    <circle cx="12.5" cy="3.5" r="2.6" fill="#3b8fd9" stroke="#fff" strokeWidth="0.6" />
  </S>
)
export const WsLogPolicy = ({ size }: P) => (
  <S size={size}>
    {sheet(1, 1, 10, 14)}
    <circle cx="11" cy="10" r="2" fill="#f2c335" stroke="#a37b12" />
    <path d="M12.4 11.4l2.4 2.4M13.8 12.8l0.8-0.8" stroke="#a37b12" strokeWidth="1.1" />
  </S>
)
export const WsRemoteClients = ({ size }: P) => (
  <S size={size}>
    {monitor}
    <path d="M11 13.5h4M13 11.5l2 2-2 2" fill="none" stroke="#2f9e44" strokeWidth="1.2" />
  </S>
)
export const WsRoute = ({ size }: P) => (
  <S size={size}>
    <path d="M2 13.5h4.5l3-11H14" fill="none" stroke="#4d6f96" strokeWidth="1.4" />
    <path d="M11.8 0.8L14 2.5 11.8 4.2" fill="none" stroke="#4d6f96" strokeWidth="1.3" />
    <circle cx="2.3" cy="13.5" r="1.4" fill="#2f9e44" />
  </S>
)

// ---------------------------------------------------------------- FSRM
export const WsFsrmRoot = ({ size }: P) => (
  <S size={size}>
    {tower(0)}
    <rect x="7.5" y="7" width="8" height="8" rx="0.5" fill="#fbdd8c" stroke="#c4962b" />
    <path d="M9 11h5M9 13h3.5" stroke="#9c7420" strokeWidth="0.9" />
  </S>
)
/** Zarządzanie przydziałami / przydział: a gauge */
const gauge = (
  <>
    <path d="M2 12a6 6 0 0 1 12 0z" fill="#fff" stroke="#4d6f96" />
    <path d="M2.8 9.2A6 6 0 0 1 8 6v6z" fill="#3fa34d" />
    <path d="M8 6a6 6 0 0 1 5.2 3.2L8 12z" fill="#f2c335" />
    <path d="M8 12l3.6-3.4" stroke="#1d1d1d" strokeWidth="1.1" />
    <rect x="1.5" y="12" width="13" height="1.8" fill="#8e9398" />
  </>
)
export const WsQuotaMgmt = ({ size }: P) => <S size={size}>{gauge}</S>
export const WsQuota = ({ size }: P) => (
  <FolderWith size={size}>
    <path d="M7.5 14a3.8 3.8 0 0 1 7.6 0z" fill="#fff" stroke="#4d6f96" />
    <path d="M11.3 14l2-2" stroke="#1d1d1d" strokeWidth="0.9" />
  </FolderWith>
)
export const WsTemplate = ({ size }: P) => (
  <S size={size}>
    <rect x="2.5" y="1.5" width="11" height="13" fill="#fff" stroke="#6d7277" strokeDasharray="2 1" />
    <path d="M4.5 4.5h7M4.5 6.5h7M4.5 8.5h5" stroke="#5a7fa8" strokeWidth="0.8" />
    <path d="M7 14a3 3 0 0 1 6 0z" fill="#3fa34d" stroke="#1f5a29" strokeWidth="0.6" />
  </S>
)
/** Zarządzanie osłonami plików: sheet behind a shield-filter */
export const WsScreenMgmt = ({ size }: P) => (
  <S size={size}>
    <rect x="1.5" y="1.5" width="8" height="10" fill="#fff" stroke="#6d7277" />
    <path d="M3 4h5M3 6h5M3 8h3" stroke="#9aa0a6" strokeWidth="0.8" />
    <path d="M11 6.5l4 1.2v3c0 2.2-1.7 3.6-4 4.3-2.3-0.7-4-2.1-4-4.3v-3z" fill="#2f7dd1" stroke="#164f8f" strokeWidth="0.8" />
    <path d="M9 9.5l1.4 1.4 2.6-2.6" fill="none" stroke="#fff" strokeWidth="1" />
  </S>
)
export const WsScreen = ({ size }: P) => (
  <FolderWith size={size}>
    <path d="M11.5 6.8l3.5 1v2.7c0 1.9-1.5 3.1-3.5 3.7-2-0.6-3.5-1.8-3.5-3.7V7.8z" fill="#2f7dd1" stroke="#164f8f" strokeWidth="0.8" />
  </FolderWith>
)
export const WsFileGroup = ({ size }: P) => (
  <S size={size}>
    <rect x="4.5" y="1.5" width="9" height="11" fill="#fff" stroke="#6d7277" />
    <rect x="2.5" y="3.5" width="9" height="11" fill="#fff" stroke="#6d7277" />
    <path d="M4.5 6.5h5M4.5 8.5h5M4.5 10.5h3" stroke="#5a7fa8" strokeWidth="0.8" />
  </S>
)
export const WsReports = ({ size }: P) => (
  <S size={size}>
    <rect x="2.5" y="1.5" width="11" height="13" fill="#fff" stroke="#6d7277" />
    <rect x="4.5" y="8" width="2" height="5" fill="#3b8fd9" />
    <rect x="7.3" y="5" width="2" height="8" fill="#3fa34d" />
    <rect x="10.1" y="9.5" width="2" height="3.5" fill="#e48b2a" />
  </S>
)
export const WsClassify = ({ size }: P) => (
  <S size={size}>
    <path d="M1.5 8.5l6-6.5h6.5v6.5l-6.5 6z" fill="#f2c335" stroke="#a37b12" strokeLinejoin="round" />
    <circle cx="11" cy="5" r="1.2" fill="#fff" stroke="#a37b12" />
  </S>
)
export const WsTasks = ({ size }: P) => (
  <S size={size}>
    <rect x="1.5" y="2.5" width="13" height="12" fill="#fff" stroke="#6d7277" />
    <rect x="1.5" y="2.5" width="13" height="3" fill="#2f7dd1" />
    <path d="M4 1v3M12 1v3" stroke="#4b4f54" strokeWidth="1.2" />
    <path d="M4.5 10l2 2 4-4.5" fill="none" stroke="#2f9e44" strokeWidth="1.4" />
  </S>
)

// ---------------------------------------------------------------- Zarządzanie drukowaniem
export const WsPrintRoot = ({ size }: P) => (
  <S size={size}>
    {printer}
    <circle cx="12.5" cy="12.5" r="3" fill="#6d7277" stroke="#fff" strokeWidth="0.7" />
    <circle cx="12.5" cy="12.5" r="1" fill="#fff" />
  </S>
)
export const WsPrinter = ({ size }: P) => <S size={size}>{printer}</S>
export const WsPrinterShared = ({ size }: P) => (
  <S size={size}>
    {printer}
    <path d="M1 15.5c1.5-3 3.5-4 6-4" fill="none" stroke="#2f7dd1" strokeWidth="1.4" />
  </S>
)
export const WsPrintFilter = ({ size }: P) => (
  <FolderWith size={size}>
    <path d="M7.8 7.5h7l-2.7 3.3v3.7l-1.6-0.9v-2.8z" fill="#2f7dd1" stroke="#164f8f" strokeLinejoin="round" />
  </FolderWith>
)
export const WsPrintServers = ({ size }: P) => (
  <FolderWith size={size}>
    <rect x="9.5" y="6.5" width="4.5" height="8" fill="#c9ccd0" stroke="#6d7277" />
  </FolderWith>
)
export const WsDriver = ({ size }: P) => (
  <S size={size}>
    <rect x="2.5" y="1.5" width="9" height="12" fill="#fff" stroke="#6d7277" />
    <path d="M4.5 4.5h5M4.5 6.5h5" stroke="#9aa0a6" strokeWidth="0.8" />
    <circle cx="11" cy="11" r="3.5" fill="#8e9398" stroke="#4b4f54" />
    <circle cx="11" cy="11" r="1.3" fill="#fff" />
  </S>
)
export const WsForms = ({ size }: P) => (
  <S size={size}>
    <rect x="4.5" y="1.5" width="9" height="12" fill="#fff" stroke="#6d7277" />
    <rect x="2.5" y="3.5" width="9" height="11" fill="#fff" stroke="#6d7277" />
    <rect x="4" y="5.5" width="6" height="2" fill="none" stroke="#5a7fa8" strokeWidth="0.7" />
    <rect x="4" y="9" width="6" height="2" fill="none" stroke="#5a7fa8" strokeWidth="0.7" />
  </S>
)
export const WsPort = ({ size }: P) => (
  <S size={size}>
    <rect x="2.5" y="4.5" width="11" height="7" rx="1" fill="#dfe6ee" stroke="#4d6f96" />
    <rect x="5" y="6.5" width="6" height="3" fill="#1d1d1d" />
    <path d="M6 6.5v1.3M7.3 6.5v1.3M8.7 6.5v1.3M10 6.5v1.3" stroke="#d4a72c" strokeWidth="0.6" />
  </S>
)
export const WsDeployed = ({ size }: P) => (
  <FolderWith size={size}>
    <rect x="8.5" y="8" width="6" height="4" fill="#b9bec4" stroke="#5d6166" />
    <rect x="9.5" y="11.5" width="4" height="2.5" fill="#fff" stroke="#6d7277" />
  </FolderWith>
)
