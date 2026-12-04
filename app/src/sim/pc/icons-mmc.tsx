// 16 px icons of the MMC consoles (toolbar, console tree, list views), drawn for the simulator to resemble the
// classic Windows Server 2022 shapes and colours. No Microsoft artwork is used.
import type { ReactNode } from 'react'

type P = { size?: number }
const S = ({ size = 16, children, title }: { size?: number; children: ReactNode; title?: string }) => (
  <svg className="mi" width={size} height={size} viewBox="0 0 16 16" aria-hidden={title ? undefined : true} focusable="false" shapeRendering="geometricPrecision">
    {title && <title>{title}</title>}
    {children}
  </svg>
)

// ------------------------------------------------------------------ toolbar
export const MiBack = ({ size, off }: P & { off?: boolean }) => (
  <S size={size}>
    <path d="M1 8l6-5.5V6h7.5v4H7v3.5z" fill={off ? '#b9b9b9' : '#2f86de'} stroke={off ? '#9a9a9a' : '#1a5fa8'} strokeWidth=".8" strokeLinejoin="round" />
    {!off && <path d="M2.6 8L6.4 4.5V6.8h7.3v.9H6.4" fill="none" stroke="#9fd0ff" strokeWidth=".7" />}
  </S>
)
export const MiFwd = ({ size, off }: P & { off?: boolean }) => (
  <S size={size}>
    <path d="M15 8L9 2.5V6H1.5v4H9v3.5z" fill={off ? '#b9b9b9' : '#2f86de'} stroke={off ? '#9a9a9a' : '#1a5fa8'} strokeWidth=".8" strokeLinejoin="round" />
  </S>
)
export const MiUp = ({ size, off }: P & { off?: boolean }) => (
  <S size={size}>
    <path d="M1 5h5l1 1.3h7.5V14H1z" fill={off ? '#d6d6d6' : '#e5b443'} stroke={off ? '#a8a8a8' : '#b58717'} strokeWidth=".7" />
    <path d="M1.4 7.4h13" stroke={off ? '#eee' : '#f6d98a'} strokeWidth="1" />
    <path d="M10 1.2l3.4 3.4h-2.1v4.7H8.7V4.6H6.6z" fill={off ? '#aaa' : '#2f9e3b'} stroke={off ? '#999' : '#1e6d27'} strokeWidth=".6" strokeLinejoin="round" />
  </S>
)
export const MiTreeToggle = ({ size }: P) => (
  <S size={size}>
    <rect x="1.5" y="2.5" width="13" height="11" fill="#fff" stroke="#6b7f99" />
    <rect x="1.5" y="2.5" width="13" height="2.2" fill="#9db7d8" stroke="#6b7f99" strokeWidth=".6" />
    <path d="M6 4.7v8.8" stroke="#6b7f99" />
    <path d="M2.6 6.5h2.4M2.6 8.3h2.4M2.6 10.1h2.4" stroke="#8aa0bb" strokeWidth=".9" />
    <path d="M11.7 7l-3 2 3 2z" fill="#2c9b3c" />
  </S>
)
export const MiActToggle = ({ size }: P) => (
  <S size={size}>
    <rect x="1.5" y="2.5" width="13" height="11" fill="#fff" stroke="#6b7f99" />
    <rect x="1.5" y="2.5" width="13" height="2.2" fill="#9db7d8" stroke="#6b7f99" strokeWidth=".6" />
    <path d="M10 4.7v8.8" stroke="#6b7f99" />
    <path d="M11 6.5h2.4M11 8.3h2.4M11 10.1h2.4" stroke="#8aa0bb" strokeWidth=".9" />
    <path d="M4.3 7l3 2-3 2z" fill="#2c9b3c" />
  </S>
)
export const MiClipboard = ({ size }: P) => (
  <S size={size}>
    <rect x="3" y="2.5" width="10" height="12" rx="1" fill="#5d5d5d" />
    <rect x="4.3" y="4" width="7.4" height="9.4" fill="#fff" />
    <rect x="5.6" y="1.5" width="4.8" height="2.4" rx=".6" fill="#8a8a8a" stroke="#4d4d4d" strokeWidth=".5" />
    <path d="M5.4 6.3h5.2M5.4 8.1h5.2M5.4 9.9h5.2M5.4 11.7h3.4" stroke="#9a9a9a" strokeWidth=".8" />
  </S>
)
export const MiProps = ({ size, off }: P & { off?: boolean }) => (
  <S size={size}>
    <rect x="2.5" y="1.5" width="11" height="13" fill="#fff" stroke={off ? '#aaa' : '#6d7f95'} />
    <rect x="2.5" y="1.5" width="11" height="2.4" fill={off ? '#ddd' : '#bcd3ee'} stroke={off ? '#aaa' : '#6d7f95'} strokeWidth=".6" />
    <path d="M4.3 6h7.4M4.3 7.8h7.4M4.3 9.6h5" stroke={off ? '#ccc' : '#8798ad'} strokeWidth=".9" />
    <rect x="4.2" y="11.3" width="3" height="1.8" fill={off ? '#ccc' : '#2f86de'} />
  </S>
)
export const MiRefresh = ({ size }: P) => (
  <S size={size}>
    <rect x="2.5" y="1.5" width="11" height="13" fill="#fff" stroke="#8a8a8a" />
    <path d="M10.7 6.3A3.2 3.2 0 1 0 11 9.6" fill="none" stroke="#2c9b3c" strokeWidth="1.7" />
    <path d="M9.2 4.2l3 .4-.6 3z" fill="#2c9b3c" />
  </S>
)
export const MiExport = ({ size }: P) => (
  <S size={size}>
    <rect x="1.5" y="1.5" width="10" height="13" fill="#fffbe6" stroke="#a68a3f" />
    <path d="M3.2 4h6.3M3.2 5.8h6.3M3.2 7.6h3" stroke="#b9a160" strokeWidth=".8" />
    <path d="M6.5 9.6h4.2V7.7l4 3.1-4 3.1v-1.9H6.5z" fill="#3aa64a" stroke="#1e6d27" strokeWidth=".5" strokeLinejoin="round" />
  </S>
)
export const MiHelp = ({ size }: P) => (
  <S size={size}>
    <rect x="2" y="1" width="12" height="14" fill="#2b62c4" stroke="#183f8a" strokeWidth=".8" />
    <path d="M6 5.6c0-1.5 1-2.3 2.1-2.3 1.3 0 2.1.8 2.1 1.9 0 1.6-1.9 1.7-1.9 3.4v.6" fill="none" stroke="#fff" strokeWidth="1.5" />
    <rect x="7.5" y="10.6" width="1.6" height="1.6" fill="#fff" />
  </S>
)
export const MiDelete = ({ size, off }: P & { off?: boolean }) => (
  <S size={size}>
    <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke={off ? '#bbb' : '#d13438'} strokeWidth="2.2" strokeLinecap="round" />
  </S>
)

// ------------------------------------------------------------------ objects
/** classic yellow folder */
export const MiFolder = ({ size, open }: P & { open?: boolean }) => (
  <S size={size}>
    <path d="M1 3.5h5l1.2 1.4H15v9.6H1z" fill="#dcb048" stroke="#b78d26" strokeWidth=".6" />
    {open ? <path d="M1 14.5l2.2-7h12.3l-2.2 7z" fill="#f7d77a" stroke="#c69b2f" strokeWidth=".6" /> : <path d="M1 6.4h14v8.1H1z" fill="#f6d36b" stroke="#c69b2f" strokeWidth=".6" />}
    {!open && <path d="M1.3 7.1h13.4" stroke="#fbe7a7" strokeWidth=".8" />}
  </S>
)
/** organizational unit: folder with a small directory card */
export const MiOu = ({ size }: P) => (
  <S size={size}>
    <path d="M1 3.5h5l1.2 1.4H15v9.6H1z" fill="#dcb048" stroke="#b78d26" strokeWidth=".6" />
    <path d="M1 6.4h14v8.1H1z" fill="#f6d36b" stroke="#c69b2f" strokeWidth=".6" />
    <rect x="4" y="8.2" width="6" height="4.6" fill="#f4f0e2" stroke="#7d6a3a" strokeWidth=".6" />
    <rect x="4.8" y="9" width="1.8" height="1.8" fill="#6d8c4e" />
    <path d="M7.2 9.4h2.2M7.2 10.6h2.2M4.8 11.8h4.6" stroke="#8b7a52" strokeWidth=".6" />
  </S>
)
/** saved queries / console root of ADUC: beige directory book */
export const MiDirBook = ({ size }: P) => (
  <S size={size}>
    <rect x="2" y="1.5" width="11.5" height="13" fill="#ecd98a" stroke="#9a7d2c" strokeWidth=".7" />
    <rect x="2" y="1.5" width="2.2" height="13" fill="#c9a84a" />
    <rect x="5.5" y="3.5" width="6.5" height="3" fill="#fff8d8" stroke="#b39646" strokeWidth=".5" />
    <path d="M5.5 9h6.5M5.5 10.8h6.5M5.5 12.6h4.5" stroke="#b39646" strokeWidth=".7" />
  </S>
)
/** domain: three grey servers/towers */
export const MiDomain = ({ size }: P) => (
  <S size={size}>
    <rect x="1" y="5" width="4.2" height="10" fill="#c9ced6" stroke="#6b7480" strokeWidth=".6" />
    <rect x="10.8" y="5" width="4.2" height="10" fill="#c9ced6" stroke="#6b7480" strokeWidth=".6" />
    <rect x="5.4" y="1.2" width="5.2" height="13.8" fill="#dfe3e8" stroke="#5f6874" strokeWidth=".6" />
    <path d="M6.4 3.2h3.2M6.4 4.8h3.2M6.4 6.4h3.2M1.8 7h2.6M11.6 7h2.6M1.8 8.6h2.6M11.6 8.6h2.6" stroke="#8a929d" strokeWidth=".6" />
    <rect x="7.3" y="11.4" width="1.4" height="1.4" fill="#36b34a" />
    <rect x="2.4" y="12.2" width="1.3" height="1.3" fill="#36b34a" />
    <rect x="12.3" y="12.2" width="1.3" height="1.3" fill="#36b34a" />
  </S>
)
const person = (x: number, shirt: string, dark: string, hair = '#3b2a1a') => (
  <>
    <path d={`M${x - 4.2} 15.5c0-3.4 1.8-5.4 4.2-5.4s4.2 2 4.2 5.4z`} fill={shirt} stroke={dark} strokeWidth=".6" />
    <circle cx={x} cy="6.4" r="2.9" fill="#f2c9a0" stroke="#a5754a" strokeWidth=".5" />
    <path d={`M${x - 2.9} 6c.2-2.2 1.3-3.4 2.9-3.4s2.8 1.2 2.9 3.2c-1-.9-2.4-1.2-3.4-1-1 .2-1.7.6-2.4 1.2z`} fill={hair} />
  </>
)
export const MiUser = ({ size, off }: P & { off?: boolean }) => (
  <S size={size}>
    {person(8, '#3f7fc5', '#244f82')}
    {off && (
      <>
        <circle cx="12.2" cy="12.2" r="3.3" fill="#fff" stroke="#555" strokeWidth=".6" />
        <path d="M12.2 10.2v3.8M10.6 12.6l1.6 1.6 1.6-1.6" fill="none" stroke="#222" strokeWidth="1" />
      </>
    )}
  </S>
)
const groupShapes = (back = '#5d9a3c', backDark = '#3d6a24', front = '#b8743c', frontDark = '#7a4b22') => (
  <>
    <path d="M7.2 11.6c0-2.9 1.6-4.6 3.8-4.6s3.8 1.7 3.8 4.6z" fill={back} stroke={backDark} strokeWidth=".6" />
    <circle cx="11" cy="4.3" r="2.4" fill="#f2c9a0" stroke="#a5754a" strokeWidth=".5" />
    <path d="M8.6 4c.2-1.7 1.1-2.6 2.4-2.6s2.2.9 2.4 2.5c-.8-.7-2-.9-2.8-.7-.8.1-1.4.4-2 .8z" fill="#5a3a1a" />
    <path d="M1 15.5c0-3.3 1.8-5.2 4.3-5.2s4.3 1.9 4.3 5.2z" fill={front} stroke={frontDark} strokeWidth=".6" />
    <circle cx="5.3" cy="7.4" r="2.7" fill="#f2c9a0" stroke="#a5754a" strokeWidth=".5" />
    <path d="M2.6 7.1c.2-2 1.2-3 2.7-3s2.6 1 2.7 2.9c-.9-.8-2.2-1-3.1-.8-.9.2-1.6.5-2.3.9z" fill="#3b2a1a" />
  </>
)
export const MiGroup = ({ size }: P) => <S size={size}>{groupShapes()}</S>
export const MiComputer = ({ size }: P) => (
  <S size={size}>
    <rect x="1.5" y="2" width="13" height="9" rx=".6" fill="#3b4652" stroke="#262d35" strokeWidth=".6" />
    <rect x="2.6" y="3.1" width="10.8" height="6.8" fill="#5aa0e6" />
    <path d="M2.6 3.1h10.8L2.6 9.9z" fill="#83bdf2" opacity=".6" />
    <path d="M6.5 11h3l.6 2.4h-4.2z" fill="#9aa3ad" />
    <rect x="4" y="13.3" width="8" height="1.4" fill="#6c7580" />
  </S>
)
export const MiServer = ({ size }: P) => (
  <S size={size}>
    <rect x="4" y="1" width="8" height="14" rx=".6" fill="#d8dce2" stroke="#5f6874" strokeWidth=".7" />
    <path d="M5.4 3.2h5.2M5.4 4.8h5.2M5.4 6.4h5.2" stroke="#8a929d" strokeWidth=".7" />
    <rect x="7.2" y="11.6" width="1.6" height="1.6" fill="#36b34a" />
  </S>
)
export const MiPolicyDoc = ({ size }: P) => (
  <S size={size}>
    <path d="M3 1.5h7l3 3v10H3z" fill="#fff" stroke="#7a8796" strokeWidth=".8" />
    <path d="M10 1.5v3h3" fill="#dce6f1" stroke="#7a8796" strokeWidth=".6" />
    <path d="M4.8 6.4h6.4M4.8 8.2h6.4M4.8 10h6.4M4.8 11.8h4" stroke="#7f9ab8" strokeWidth=".8" />
  </S>
)
/** security policy row: page with a small padlock */
export const MiSecPolicy = ({ size }: P) => (
  <S size={size}>
    <path d="M2 1.5h7l3 3v10H2z" fill="#fff" stroke="#7a8796" strokeWidth=".8" />
    <path d="M3.6 5.6h5.6M3.6 7.4h5.6M3.6 9.2h3" stroke="#a4b2c2" strokeWidth=".8" />
    <rect x="8.6" y="10" width="6.2" height="5" rx=".6" fill="#e2b43a" stroke="#8d6b12" strokeWidth=".6" />
    <path d="M9.9 10V8.8a1.8 1.8 0 0 1 3.6 0V10" fill="none" stroke="#6d6d6d" strokeWidth="1" />
  </S>
)
/** admin-template policy row: small sheet with a coloured status block */
export const MiAdmPolicy = ({ size }: P) => (
  <S size={size}>
    <rect x="2" y="2" width="12" height="12" fill="#fff" stroke="#7c8a99" strokeWidth=".8" />
    <rect x="2" y="2" width="12" height="2.4" fill="#cfdff0" stroke="#7c8a99" strokeWidth=".5" />
    <path d="M3.8 6.6h6M3.8 8.6h6M3.8 10.6h4" stroke="#8ea4bd" strokeWidth=".8" />
    <rect x="10.5" y="9.6" width="2.4" height="2.4" fill="#4f8edc" />
  </S>
)
export const MiShieldDoc = ({ size }: P) => (
  <S size={size}>
    <path d="M8 1l6 2.2v4.3c0 3.7-2.6 6.2-6 7.5-3.4-1.3-6-3.8-6-7.5V3.2z" fill="#3f7fc5" stroke="#21508a" strokeWidth=".7" />
    <path d="M8 1v14C4.6 13.7 2 11.2 2 7.5V3.2z" fill="#6aa5e6" />
    <path d="M5.2 8l2 2 3.6-4" fill="none" stroke="#fff" strokeWidth="1.3" />
  </S>
)

// ------------------------------------------------------------------ GPMC
/** GPMC console root: scroll with a small tree */
export const MiGpmc = ({ size }: P) => (
  <S size={size}>
    <rect x="2" y="2" width="10" height="12" fill="#f4ecd2" stroke="#8b7642" strokeWidth=".7" />
    <path d="M3.6 4.6h6.8M3.6 6.4h6.8M3.6 8.2h4" stroke="#b5a272" strokeWidth=".7" />
    <circle cx="11.6" cy="11.4" r="3.4" fill="#4f8edc" stroke="#21508a" strokeWidth=".6" />
    <path d="M11.6 9v4.8M9.2 11.4h4.8" stroke="#fff" strokeWidth="1" />
  </S>
)
/** forest: green conifer */
export const MiForest = ({ size }: P) => (
  <S size={size}>
    <path d="M5.5 1.5L1 9h2.2L1.4 12.5h8.2L7.8 9H10z" fill="#3c9a47" stroke="#1f5e27" strokeWidth=".6" strokeLinejoin="round" />
    <path d="M11 4l-3.4 5.4h1.6L7.8 12.5h6.4L12.8 9.4h1.6z" fill="#58b862" stroke="#2c7a35" strokeWidth=".6" strokeLinejoin="round" />
    <rect x="4.8" y="12.5" width="1.4" height="2.5" fill="#7a5530" />
    <rect x="10.4" y="12.5" width="1.3" height="2.5" fill="#7a5530" />
  </S>
)
/** group policy object: scroll-like document with blue band */
export const MiGpo = ({ size, link }: P & { link?: boolean }) => (
  <S size={size}>
    <path d="M3 2h8.5l2 2v10.5H3z" fill="#fbf6e6" stroke="#8b7642" strokeWidth=".7" />
    <rect x="3" y="2" width="10.5" height="2.6" fill="#7aa9df" stroke="#3f6ea7" strokeWidth=".5" />
    <path d="M4.6 6.6h7.2M4.6 8.4h7.2M4.6 10.2h4.2" stroke="#b5a272" strokeWidth=".7" />
    {link && (
      <>
        <rect x="1" y="9.5" width="6" height="6" fill="#fff" stroke="#555" strokeWidth=".6" />
        <path d="M2.4 14l3-3M3.4 10.9h2v2" fill="none" stroke="#1a5fa8" strokeWidth="1.1" />
      </>
    )}
  </S>
)
export const MiWmiFilter = ({ size }: P) => (
  <S size={size}>
    <path d="M1.5 2.5h13L9.6 8.4v5.2l-3.2 1.6V8.4z" fill="#c7cdd5" stroke="#5f6874" strokeWidth=".7" strokeLinejoin="round" />
    <path d="M3 3.5h10" stroke="#eef1f4" strokeWidth=".9" />
  </S>
)
export const MiSites = ({ size }: P) => (
  <S size={size}>
    <circle cx="8" cy="8" r="6.4" fill="#5aa0e6" stroke="#21508a" strokeWidth=".7" />
    <path d="M4.4 4.6c1.4.6 2 1.8 1.6 3-.5 1.2.6 2 1.6 2.4.8.4.5 1.8-.2 2.8M10.2 2.8c-.4 1.4.4 2.2 1.6 2.4 1 .2 1.4 1.2 1.2 2.4" fill="none" stroke="#3c9a47" strokeWidth="1.6" />
  </S>
)
export const MiWizardDoc = ({ size }: P) => (
  <S size={size}>
    <rect x="2" y="2" width="10.5" height="12.5" fill="#fff" stroke="#7a8796" strokeWidth=".8" />
    <path d="M3.8 5h7M3.8 6.8h7M3.8 8.6h4.5" stroke="#8ea4bd" strokeWidth=".8" />
    <path d="M9 14.6l5.2-5.2" stroke="#7a5530" strokeWidth="1.3" />
    <path d="M14.4 8.2l.6-1.6M13 7.8l-.4-1.6M15.5 9.6l1-.2" stroke="#e8b400" strokeWidth=".9" />
  </S>
)

// ------------------------------------------------------------------ computer management
export const MiCompMgmt = ({ size }: P) => (
  <S size={size}>
    <rect x="1" y="2" width="11" height="8" rx=".5" fill="#3b4652" />
    <rect x="2" y="3" width="9" height="6" fill="#5aa0e6" />
    <rect x="4.5" y="10.4" width="4" height="1.6" fill="#8a929d" />
    <rect x="2.5" y="12" width="8" height="1.4" fill="#6c7580" />
    <circle cx="12.3" cy="11.6" r="3" fill="#9aa3ad" stroke="#4a525c" strokeWidth=".6" />
    <circle cx="12.3" cy="11.6" r="1.1" fill="#fff" />
  </S>
)
export const MiSysTools = ({ size }: P) => (
  <S size={size}>
    <rect x="1.5" y="6" width="13" height="8.5" rx=".6" fill="#c7484a" stroke="#7d2224" strokeWidth=".7" />
    <path d="M5.5 6V4.2c0-.7.5-1.2 1.2-1.2h2.6c.7 0 1.2.5 1.2 1.2V6" fill="none" stroke="#5d5d5d" strokeWidth="1.1" />
    <rect x="1.5" y="8.8" width="13" height="1.6" fill="#a23436" />
    <rect x="6.8" y="8.2" width="2.4" height="2.8" fill="#e6c24a" stroke="#8d6b12" strokeWidth=".5" />
  </S>
)
export const MiClock = ({ size }: P) => (
  <S size={size}>
    <rect x="1" y="2.5" width="11" height="11" fill="#fff" stroke="#7a8796" strokeWidth=".7" />
    <rect x="1" y="2.5" width="11" height="2.4" fill="#d34a3a" />
    <path d="M2.8 7h2M5.8 7h2M8.8 7h2M2.8 9h2M5.8 9h2M2.8 11h2" stroke="#8ea4bd" strokeWidth=".9" />
    <circle cx="11.4" cy="11" r="4" fill="#fff" stroke="#3f6ea7" strokeWidth=".9" />
    <path d="M11.4 8.6V11h1.9" fill="none" stroke="#222" strokeWidth=".9" />
  </S>
)
export const MiEventVwr = ({ size }: P) => (
  <S size={size}>
    <rect x="1.5" y="1.5" width="10" height="13" fill="#fff" stroke="#7a8796" strokeWidth=".7" />
    <path d="M3.2 4h6.4M3.2 5.8h6.4M3.2 7.6h6.4M3.2 9.4h3.6" stroke="#8ea4bd" strokeWidth=".8" />
    <path d="M11.5 7.5l4 7h-8z" fill="#f2c12e" stroke="#8d6b12" strokeWidth=".6" strokeLinejoin="round" />
    <path d="M11.5 9.6v2.6" stroke="#222" strokeWidth="1.1" />
    <rect x="11" y="12.8" width="1" height="1" fill="#222" />
  </S>
)
/** event log ("Aplikacja", "System"…) */
export const MiLog = ({ size }: P) => (
  <S size={size}>
    <rect x="2.5" y="1.5" width="11" height="13" fill="#fff" stroke="#7a8796" strokeWidth=".7" />
    <rect x="2.5" y="1.5" width="11" height="2.6" fill="#4f8edc" />
    <path d="M4.2 6.2h7.6M4.2 8h7.6M4.2 9.8h7.6M4.2 11.6h5" stroke="#8ea4bd" strokeWidth=".8" />
  </S>
)
export const MiSharedFolder = ({ size }: P) => (
  <S size={size}>
    <path d="M1 3.5h5l1.2 1.4H15v9.6H1z" fill="#dcb048" stroke="#b78d26" strokeWidth=".6" />
    <path d="M1 6.4h14v8.1H1z" fill="#f6d36b" stroke="#c69b2f" strokeWidth=".6" />
    <g transform="translate(4.2 5.6) scale(.55)">{person(8, '#3f7fc5', '#244f82')}</g>
  </S>
)
export const MiPerf = ({ size }: P) => (
  <S size={size}>
    <rect x="1.5" y="2" width="13" height="12" fill="#1f2a36" stroke="#55606d" strokeWidth=".6" />
    <path d="M2.5 11.5l2.6-3 2 1.8 2.8-5 2.2 3 1.4-1.3" fill="none" stroke="#3fd35a" strokeWidth="1.1" />
    <path d="M2.5 5h11M2.5 8h11" stroke="#38485a" strokeWidth=".5" />
  </S>
)
export const MiDevMgr = ({ size }: P) => (
  <S size={size}>
    <rect x="1" y="2" width="10.5" height="8" rx=".5" fill="#3b4652" />
    <rect x="2" y="3" width="8.5" height="6" fill="#5aa0e6" />
    <rect x="3.8" y="10.3" width="5" height="1.4" fill="#8a929d" />
    <rect x="9.5" y="8" width="5.5" height="7" rx=".5" fill="#d8dce2" stroke="#5f6874" strokeWidth=".6" />
    <path d="M10.6 10h3.2M10.6 11.6h3.2" stroke="#8a929d" strokeWidth=".6" />
  </S>
)
export const MiStorage = ({ size }: P) => (
  <S size={size}>
    <rect x="1.5" y="5" width="13" height="7" rx="1" fill="#c3c9d1" stroke="#5f6874" strokeWidth=".7" />
    <rect x="1.5" y="5" width="13" height="2.3" rx="1" fill="#e3e7ec" />
    <rect x="11" y="9" width="2" height="1.4" fill="#36b34a" />
    <path d="M3 9.7h6" stroke="#7a828c" strokeWidth=".7" />
  </S>
)
export const MiDisk = MiStorage
export const MiBackup = ({ size }: P) => (
  <S size={size}>
    <rect x="1.5" y="7" width="10" height="6" rx=".8" fill="#c3c9d1" stroke="#5f6874" strokeWidth=".7" />
    <rect x="9" y="10.4" width="1.6" height="1.2" fill="#36b34a" />
    <path d="M10.5 1.5a4 4 0 1 1-3 6.6" fill="none" stroke="#2c9b3c" strokeWidth="1.4" />
    <path d="M6 6.6l1.6 2.6 1.6-2.4z" fill="#2c9b3c" />
  </S>
)
export const MiGears = ({ size }: P) => (
  <S size={size}>
    <path d="M6 1.5h1.6l.3 1.6 1.2.5 1.3-.9 1.1 1.1-.9 1.3.5 1.2 1.6.3v1.6l-1.6.3-.5 1.2.9 1.3-1.1 1.1-1.3-.9-1.2.5-.3 1.6H6l-.3-1.6-1.2-.5-1.3.9-1.1-1.1.9-1.3-.5-1.2L.9 7.7V6.1l1.6-.3.5-1.2-.9-1.3 1.1-1.1 1.3.9 1.2-.5z" transform="translate(-.2 0) scale(.82)" fill="#9aa3ad" stroke="#4a525c" strokeWidth=".7" />
    <circle cx="5.5" cy="5.6" r="1.4" fill="#fff" stroke="#4a525c" strokeWidth=".5" />
    <path d="M10.6 7h1.4l.3 1.3 1 .4 1.1-.7.9.9-.7 1.1.4 1 1.3.3v1.4l-1.3.3-.4 1-.7 1.1-.9.9-1.1-.7-1 .4-.3 1.3h-1.4l-.3-1.3-1-.4-1.1.7-.9-.9.7-1.1-.4-1-1.3-.3v-1.4l1.3-.3.4-1-.7-1.1.9-.9 1.1.7 1-.4z" transform="translate(1.6 1.4) scale(.86)" fill="#6f9dd6" stroke="#2f5f99" strokeWidth=".7" />
    <circle cx="11.2" cy="11.3" r="1.2" fill="#fff" stroke="#2f5f99" strokeWidth=".5" />
  </S>
)
export const MiSvcApps = ({ size }: P) => (
  <S size={size}>
    <rect x="1.5" y="2" width="10" height="9" fill="#fff" stroke="#7a8796" strokeWidth=".7" />
    <rect x="1.5" y="2" width="10" height="2.2" fill="#4f8edc" />
    <g transform="translate(5 5) scale(.62)">
      <circle cx="8" cy="8" r="5.2" fill="#9aa3ad" stroke="#4a525c" strokeWidth="1.2" strokeDasharray="2.2 1.3" />
      <circle cx="8" cy="8" r="2" fill="#fff" stroke="#4a525c" />
    </g>
  </S>
)
export const MiWmi = ({ size }: P) => (
  <S size={size}>
    <circle cx="7" cy="7" r="5.4" fill="#5aa0e6" stroke="#21508a" strokeWidth=".7" />
    <path d="M1.6 7h10.8M7 1.6c-2.4 2.8-2.4 8 0 10.8M7 1.6c2.4 2.8 2.4 8 0 10.8" fill="none" stroke="#d6e9fb" strokeWidth=".7" />
    <circle cx="12" cy="12" r="3.2" fill="#9aa3ad" stroke="#4a525c" strokeWidth=".7" strokeDasharray="1.6 .9" />
  </S>
)
export const MiLocalUsers = MiGroup

// ------------------------------------------------------------------ event levels
export const MiInfo = ({ size }: P) => (
  <S size={size}>
    <circle cx="8" cy="8" r="6.6" fill="#2b77d4" stroke="#1a4f94" strokeWidth=".6" />
    <rect x="7.1" y="6.6" width="1.8" height="5.2" fill="#fff" />
    <rect x="7.1" y="3.8" width="1.8" height="1.8" fill="#fff" />
  </S>
)
export const MiWarn = ({ size }: P) => (
  <S size={size}>
    <path d="M8 1.4l7 12.6H1z" fill="#f2c12e" stroke="#8d6b12" strokeWidth=".7" strokeLinejoin="round" />
    <rect x="7.2" y="5.4" width="1.6" height="4.6" fill="#222" />
    <rect x="7.2" y="11" width="1.6" height="1.6" fill="#222" />
  </S>
)
export const MiErr = ({ size }: P) => (
  <S size={size}>
    <circle cx="8" cy="8" r="6.6" fill="#d13438" stroke="#8a1c1f" strokeWidth=".6" />
    <path d="M5.4 5.4l5.2 5.2M10.6 5.4l-5.2 5.2" stroke="#fff" strokeWidth="1.6" />
  </S>
)
export const MiAuditOk = ({ size }: P) => (
  <S size={size}>
    <path d="M6 9.5a3.4 3.4 0 1 1 2.4-1l5.6 5.6-1.2 1.2-1-1-1 1-1-1 1-1-1.6-1.6" fill="#e2b43a" stroke="#8d6b12" strokeWidth=".7" strokeLinejoin="round" />
    <circle cx="5.2" cy="5.5" r="1" fill="#fff" />
  </S>
)

// ------------------------------------------------------------------ device manager categories
export const MiDevAudio = ({ size }: P) => (
  <S size={size}>
    <path d="M2 6h3l4-3.5v11L5 10H2z" fill="#7a8796" stroke="#3f4954" strokeWidth=".6" strokeLinejoin="round" />
    <path d="M11 5.5c1.3 1.4 1.3 3.6 0 5M12.8 4c2.1 2.3 2.1 5.7 0 8" fill="none" stroke="#3f7fc5" strokeWidth="1" />
  </S>
)
export const MiDevBattery = ({ size }: P) => (
  <S size={size}>
    <rect x="1.5" y="4.5" width="12" height="7" rx=".8" fill="#fff" stroke="#3f4954" strokeWidth=".8" />
    <rect x="13.5" y="6.5" width="1.5" height="3" fill="#3f4954" />
    <rect x="2.8" y="5.8" width="7" height="4.4" fill="#36b34a" />
  </S>
)
export const MiDevDisplay = ({ size }: P) => (
  <S size={size}>
    <rect x="1" y="4" width="14" height="8" rx=".5" fill="#2f6e3a" stroke="#1d4424" strokeWidth=".6" />
    <rect x="3" y="5.5" width="6" height="4.5" fill="#1f2a36" />
    <path d="M10.5 6h3M10.5 7.6h3M10.5 9.2h3" stroke="#c9b25a" strokeWidth=".8" />
    <path d="M2 12v2M4 12v2M6 12v2M8 12v2M10 12v2" stroke="#c9a640" strokeWidth=".8" />
  </S>
)
export const MiDevNet = ({ size }: P) => (
  <S size={size}>
    <rect x="1.5" y="2.5" width="13" height="7.5" rx=".5" fill="#3b4652" />
    <rect x="2.5" y="3.5" width="11" height="5.5" fill="#5aa0e6" />
    <path d="M8 10v2.5M3 14.5h10M3 12.5v2M13 12.5v2M3 12.5h10" fill="none" stroke="#2c7a35" strokeWidth="1" />
  </S>
)
export const MiDevKeyboard = ({ size }: P) => (
  <S size={size}>
    <rect x="1" y="5" width="14" height="7" rx="1" fill="#c9ced6" stroke="#5f6874" strokeWidth=".6" />
    <path d="M2.6 7h1.2M4.8 7H6M7 7h1.2M9.2 7h1.2M11.4 7h1.2M2.6 8.6h1.2M4.8 8.6H6M7 8.6h1.2M9.2 8.6h1.2M11.4 8.6h1.2M4 10.3h8" stroke="#5f6874" strokeWidth=".9" />
  </S>
)
export const MiDevMouse = ({ size }: P) => (
  <S size={size}>
    <rect x="4" y="2" width="8" height="12.5" rx="4" fill="#d8dce2" stroke="#5f6874" strokeWidth=".7" />
    <path d="M8 2v5M4 7h8" stroke="#5f6874" strokeWidth=".7" />
  </S>
)
export const MiDevCpu = ({ size }: P) => (
  <S size={size}>
    <rect x="3" y="3" width="10" height="10" fill="#4a525c" stroke="#262d35" strokeWidth=".6" />
    <rect x="5" y="5" width="6" height="6" fill="#9aa3ad" />
    <path d="M5 1.5v1.5M8 1.5v1.5M11 1.5v1.5M5 13v1.5M8 13v1.5M11 13v1.5M1.5 5H3M1.5 8H3M1.5 11H3M13 5h1.5M13 8h1.5M13 11h1.5" stroke="#c9a640" strokeWidth=".9" />
  </S>
)
export const MiDevStorageCtl = ({ size }: P) => (
  <S size={size}>
    <rect x="1" y="3.5" width="14" height="8" rx=".5" fill="#2f6e3a" stroke="#1d4424" strokeWidth=".6" />
    <rect x="3" y="5" width="4" height="4" fill="#1f2a36" />
    <rect x="9" y="5.5" width="4.5" height="3" fill="#c3c9d1" stroke="#5f6874" strokeWidth=".5" />
    <path d="M2 11.5v2M4 11.5v2M6 11.5v2M8 11.5v2" stroke="#c9a640" strokeWidth=".8" />
  </S>
)
export const MiDevSystem = ({ size }: P) => (
  <S size={size}>
    <rect x="1.5" y="2" width="13" height="12" rx=".6" fill="#3b4652" />
    <rect x="2.5" y="3" width="11" height="10" fill="#7fa6cf" />
    <circle cx="8" cy="8" r="3" fill="#d8dce2" stroke="#3b4652" strokeWidth=".8" strokeDasharray="1.6 .8" />
  </S>
)
export const MiDevUsb = ({ size }: P) => (
  <S size={size}>
    <path d="M8 1.5v11M8 4.5l-3.5 3v2M8 6.5l3.5 2.5v1.5" fill="none" stroke="#3b4652" strokeWidth="1.1" />
    <circle cx="8" cy="13.4" r="1.6" fill="#3b4652" />
    <rect x="3.6" y="9.4" width="1.8" height="1.8" fill="#3b4652" />
    <circle cx="11.5" cy="11" r="1" fill="#3b4652" />
    <path d="M6.6 2.6L8 .8l1.4 1.8z" fill="#3b4652" />
  </S>
)
export const MiDevDvd = ({ size }: P) => (
  <S size={size}>
    <rect x="1" y="5" width="14" height="6.5" rx=".8" fill="#c3c9d1" stroke="#5f6874" strokeWidth=".7" />
    <path d="M2.5 7.5h8" stroke="#5f6874" strokeWidth=".9" />
    <circle cx="12.2" cy="9" r="1" fill="#36b34a" />
  </S>
)
export const MiDevHid = ({ size }: P) => (
  <S size={size}>
    <rect x="1.5" y="5" width="13" height="7" rx="3.5" fill="#d8dce2" stroke="#5f6874" strokeWidth=".7" />
    <path d="M4 8.5h3M5.5 7v3" stroke="#3b4652" strokeWidth="1" />
    <circle cx="10.5" cy="7.6" r=".9" fill="#d13438" />
    <circle cx="12" cy="9.4" r=".9" fill="#2b77d4" />
  </S>
)
export const MiDevPort = ({ size }: P) => (
  <S size={size}>
    <path d="M2 4.5h12l-1.6 7H3.6z" fill="#c9ced6" stroke="#5f6874" strokeWidth=".7" strokeLinejoin="round" />
    <circle cx="5" cy="7" r=".7" fill="#3b4652" />
    <circle cx="7" cy="7" r=".7" fill="#3b4652" />
    <circle cx="9" cy="7" r=".7" fill="#3b4652" />
    <circle cx="11" cy="7" r=".7" fill="#3b4652" />
    <circle cx="6" cy="9" r=".7" fill="#3b4652" />
    <circle cx="8" cy="9" r=".7" fill="#3b4652" />
    <circle cx="10" cy="9" r=".7" fill="#3b4652" />
  </S>
)
export const MiDevSoftware = ({ size }: P) => (
  <S size={size}>
    <rect x="2" y="2" width="12" height="12" rx="1" fill="#fff" stroke="#7a8796" strokeWidth=".8" />
    <rect x="4" y="4" width="3.4" height="3.4" fill="#4f8edc" />
    <rect x="8.6" y="4" width="3.4" height="3.4" fill="#36b34a" />
    <rect x="4" y="8.6" width="3.4" height="3.4" fill="#f2c12e" />
    <rect x="8.6" y="8.6" width="3.4" height="3.4" fill="#d34a3a" />
  </S>
)
export const MiDevMonitor = ({ size }: P) => (
  <S size={size}>
    <rect x="1.5" y="2" width="13" height="9" rx=".5" fill="#3b4652" />
    <rect x="2.5" y="3" width="11" height="7" fill="#2f86de" />
    <path d="M6.5 11h3l.6 2.4h-4.2z" fill="#9aa3ad" />
    <rect x="4" y="13.3" width="8" height="1.2" fill="#6c7580" />
  </S>
)

// ------------------------------------------------------------------ ADUC toolbar
const star = (x: number, y: number) => <path d={`M${x} ${y - 2.6}l.7 1.9 1.9.7-1.9.7-.7 1.9-.7-1.9-1.9-.7 1.9-.7z`} fill="#f5c400" stroke="#a37c00" strokeWidth=".35" />
export const MiNewUser = ({ size }: P) => (
  <S size={size}>
    <g transform="translate(1.4 .6) scale(.9)">{person(8, '#3f7fc5', '#244f82')}</g>
    {star(3.2, 3.4)}
  </S>
)
export const MiNewGroup = ({ size }: P) => (
  <S size={size}>
    <g transform="translate(1 1) scale(.94)">{groupShapes()}</g>
    {star(3, 3.2)}
  </S>
)
export const MiNewOu = ({ size }: P) => (
  <S size={size}>
    <path d="M2 5.5h4.4l1 1.2H15v8.3H2z" fill="#c6c6c6" stroke="#7d7d7d" strokeWidth=".6" />
    <rect x="5" y="8.6" width="6" height="4.4" fill="#f4f4f4" stroke="#6d6d6d" strokeWidth=".6" />
    <path d="M6 9.8h4M6 11h4" stroke="#8a8a8a" strokeWidth=".6" />
    {star(3, 3.2)}
  </S>
)
export const MiFilter = ({ size }: P) => (
  <S size={size}>
    <path d="M1.5 2.5h13L9.6 8.4v5.2l-3.2 1.6V8.4z" fill="#8fa8c8" stroke="#3f5f87" strokeWidth=".7" strokeLinejoin="round" />
    <path d="M3 3.4h10" stroke="#dbe6f3" strokeWidth=".9" />
  </S>
)
export const MiFind = ({ size }: P) => (
  <S size={size}>
    <rect x="1.5" y="2" width="12" height="11" fill="#f2d675" stroke="#a68a3f" strokeWidth=".7" />
    <circle cx="8.5" cy="7.2" r="3" fill="#e8f4ff" stroke="#3f4954" strokeWidth="1" />
    <path d="M6.4 9.4l-3.6 4.2" stroke="#3f4954" strokeWidth="1.6" strokeLinecap="round" />
  </S>
)
export const MiAddToGroup = ({ size }: P) => <S size={size}>{groupShapes('#9aa3ad', '#5f6874', '#7a828c', '#4a525c')}</S>

/** small black triangle used by the "Akcje" pane and submenus */
export const MiTri = ({ dir }: { dir: 'up' | 'down' | 'right' }) => (
  <svg className="mi-tri" width="8" height="8" viewBox="0 0 8 8" aria-hidden="true">
    <path d={dir === 'up' ? 'M0 6h8L4 2z' : dir === 'down' ? 'M0 2h8L4 6z' : 'M2 0v8l4-4z'} fill="currentColor" />
  </svg>
)
/** console-tree expander (Windows 10/11 style chevron) */
export const MiExpander = ({ open }: { open: boolean }) => (
  <svg className="mi-exp" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
    <path d={open ? 'M4.5 6l3.5 3.5L11.5 6' : 'M6 4.5L9.5 8 6 11.5'} fill="none" stroke="currentColor" strokeWidth="1.1" />
  </svg>
)
