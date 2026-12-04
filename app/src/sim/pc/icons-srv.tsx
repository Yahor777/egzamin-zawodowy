// Windows Server 2022 shell icons (desktop, taskbar, Start, Menedżer serwera, kreator ról).
// Own drawings that follow the shape and colours of the real ones — no Microsoft artwork is copied.
import type { ReactNode } from 'react'

type P = { size?: number }
const S = ({ size = 16, children, vb = '0 0 16 16', className }: { size?: number; children: ReactNode; vb?: string; className?: string }) => (
  <svg width={size} height={size} viewBox={vb} aria-hidden="true" focusable="false" className={className}>
    {children}
  </svg>
)

// ---------------------------------------------------------------- taskbar / Start (Windows 10 look)
/** flat white Windows 10 logo of the Start button */
export const IcWin10 = ({ size = 16 }: P) => (
  <S size={size}>
    <path d="M0 2.2 6.5 1.3v6.2H0zM7.3 1.2 16 0v7.5H7.3zM0 8.4h6.5v6.3L0 13.8zM7.3 8.4H16V16l-8.7-1.2z" fill="currentColor" />
  </S>
)
/** Windows 10 search glyph (lens up right, handle down left) */
export const IcSearch10 = ({ size = 16 }: P) => (
  <S size={size}>
    <circle cx="9.8" cy="6.2" r="4.9" fill="none" stroke="currentColor" strokeWidth="1.1" />
    <path d="M6.3 9.7 1 15" stroke="currentColor" strokeWidth="1.2" />
  </S>
)
/** Widok zadań */
export const IcTaskView = ({ size = 16 }: P) => (
  <S size={size}>
    <rect x="3.5" y="3.5" width="9" height="9" fill="none" stroke="currentColor" />
    <path d="M1.5 1v14M14.5 1v14" stroke="currentColor" />
  </S>
)
/** Menedżer serwera: light server tower with a grey tool case */
export const IcSrvMgr = ({ size = 24 }: P) => (
  <S size={size} vb="0 0 32 32">
    <defs>
      <linearGradient id="isv-tw" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#cfe6fa" />
        <stop offset="1" stopColor="#8fc1ec" />
      </linearGradient>
    </defs>
    <path d="M5 2h9l2 2v22H5z" fill="url(#isv-tw)" stroke="#2f7fc8" strokeWidth="1" />
    <path d="M7 6h7M7 9h7M7 12h7" stroke="#2f7fc8" strokeWidth="1" />
    <rect x="12" y="17" width="17" height="11" rx="1" fill="#c8ccd1" stroke="#6b7179" />
    <rect x="12" y="20.5" width="17" height="2" fill="#9aa0a8" />
    <path d="M17.5 17v-2h6v2" fill="none" stroke="#6b7179" strokeWidth="1.2" />
  </S>
)
/** File Explorer of Windows 10: yellow folder with the blue band */
export const IcExplorer10 = ({ size = 24 }: P) => (
  <S size={size} vb="0 0 32 32">
    <path d="M2 6h10l2 3h16v18H2z" fill="#e0a526" />
    <path d="M2 11h28v16H2z" fill="#ffd25b" />
    <rect x="2" y="17" width="28" height="4" fill="#1f8ad4" />
    <rect x="13" y="16" width="6" height="2.4" fill="#c9cfd6" />
  </S>
)
/** Windows 10 recycle bin (empty, translucent blue) */
export const IcBin10 = ({ size = 40 }: P) => (
  <S size={size} vb="0 0 48 48">
    <defs>
      <linearGradient id="isv-bin" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#dfeffb" />
        <stop offset=".5" stopColor="#bcdcf4" />
        <stop offset="1" stopColor="#e6f2fb" />
      </linearGradient>
    </defs>
    <path d="M9 9h30l-3 35H12z" fill="url(#isv-bin)" stroke="#8fb8d8" />
    <ellipse cx="24" cy="9" rx="15" ry="3" fill="#eef6fc" stroke="#8fb8d8" />
    <g fill="none" stroke="#2c86d6" strokeWidth="2.2" strokeLinecap="round">
      <path d="M19 22.5l3-5 3 1.2" />
      <path d="M29.5 23.5l1 5.5-4 .8" />
      <path d="M20.5 31l-3-3.5 2-3.5" />
    </g>
    <g fill="#2c86d6">
      <path d="M24.5 16.5l2.4 3.6-4.2.2z" />
      <path d="M27.3 31.7l-1.8-3.8 4.2-.6z" />
      <path d="M16.2 26.8l4.3-.6-1.2 4z" />
    </g>
  </S>
)
/** tray: wired network (monitor with a cable) */
export const IcTrayWired = ({ size = 16, off }: P & { off?: boolean }) => (
  <S size={size}>
    <rect x="1.5" y="2.5" width="10" height="7" fill="none" stroke="currentColor" />
    <path d="M6.5 9.5v2M3.5 12.5h6M11.5 6.5h3v7h-5" fill="none" stroke="currentColor" />
    {off && (
      <g>
        <circle cx="12" cy="12" r="3.6" fill="#e81123" />
        <path d="M10.4 10.4l3.2 3.2M13.6 10.4l-3.2 3.2" stroke="#fff" strokeWidth="1.1" />
      </g>
    )}
  </S>
)
/** tray: speaker (with the red x of "no audio device" as in a VM) */
export const IcTrayVolume = ({ size = 16, mute = true }: P & { mute?: boolean }) => (
  <S size={size}>
    <path d="M1.5 5.5h3l4-3.5v12l-4-3.5h-3z" fill="none" stroke="currentColor" />
    {mute ? (
      <g>
        <circle cx="12.5" cy="11.5" r="3.3" fill="#e81123" />
        <path d="M11 10l3 3M14 10l-3 3" stroke="#fff" strokeWidth="1.1" />
      </g>
    ) : (
      <path d="M10.5 5.5c1 1.4 1 3.6 0 5M12.5 3.5c2 2.5 2 6.5 0 9" fill="none" stroke="currentColor" />
    )}
  </S>
)
/** tray: Centrum akcji (speech bubble with lines) */
export const IcActionCenter = ({ size = 16 }: P) => (
  <S size={size}>
    <path d="M1.5 1.5h13v10h-6l-4 3.5v-3.5h-3z" fill="none" stroke="currentColor" />
    <path d="M4 4.5h8M4 6.5h8M4 8.5h8" stroke="currentColor" />
  </S>
)
/** Start rail: hamburger */
export const IcHamburger = ({ size = 16 }: P) => (
  <S size={size}>
    <path d="M1 3.5h14M1 8h14M1 12.5h14" stroke="currentColor" />
  </S>
)
export const IcPower10 = ({ size = 16 }: P) => (
  <S size={size}>
    <path d="M5 3.2A6 6 0 1 0 11 3.2" fill="none" stroke="currentColor" strokeWidth="1.1" />
    <path d="M8 1v7" stroke="currentColor" strokeWidth="1.1" />
  </S>
)
export const IcGear10 = ({ size = 16 }: P) => (
  <S size={size}>
    <path d="M6.8 1h2.4l.4 2 1.3.6 1.7-1.1 1.7 1.7-1.1 1.7.6 1.3 2 .4v2.4l-2 .4-.6 1.3 1.1 1.7-1.7 1.7-1.7-1.1-1.3.6-.4 2H6.8l-.4-2-1.3-.6-1.7 1.1-1.7-1.7 1.1-1.7-.6-1.3-2-.4V6.8l2-.4.6-1.3-1.1-1.7 1.7-1.7 1.7 1.1 1.3-.6z" fill="none" stroke="currentColor" strokeWidth=".9" />
    <circle cx="8" cy="8" r="2.3" fill="none" stroke="currentColor" strokeWidth=".9" />
  </S>
)
export const IcUserLine = ({ size = 16 }: P) => (
  <S size={size}>
    <circle cx="8" cy="5" r="3.5" fill="none" stroke="currentColor" />
    <path d="M1.5 15.5c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5" fill="none" stroke="currentColor" />
  </S>
)
export const IcDocLine = ({ size = 16 }: P) => (
  <S size={size}>
    <path d="M3.5 .5h6l3 3v12h-9z M9.5 .5v3h3" fill="none" stroke="currentColor" />
  </S>
)
export const IcPicLine = ({ size = 16 }: P) => (
  <S size={size}>
    <rect x="1.5" y="2.5" width="13" height="11" fill="none" stroke="currentColor" />
    <path d="M1.5 11.5l4-4 3 3 2-2 4 4" fill="none" stroke="currentColor" />
    <circle cx="11" cy="5.5" r="1" fill="currentColor" />
  </S>
)

// ---------------------------------------------------------------- Menedżer serwera
/** round header arrow buttons */
export const IcCircleArrow = ({ size = 30, dir = 'left' }: P & { dir?: 'left' | 'right' }) => (
  <S size={size} vb="0 0 30 30">
    <circle cx="15" cy="15" r="13.5" fill="none" stroke="currentColor" strokeWidth="2" />
    <path d={dir === 'left' ? 'M22 15H9M14 9.5 8.5 15l5.5 5.5' : 'M8 15h13M16 9.5l5.5 5.5-5.5 5.5'} fill="none" stroke="currentColor" strokeWidth="2.2" />
  </S>
)
export const IcCircleRefresh = ({ size = 24 }: P) => (
  <S size={size} vb="0 0 24 24">
    <circle cx="12" cy="12" r="10.8" fill="none" stroke="currentColor" strokeWidth="1.6" />
    <path d="M7.2 11.2a5 5 0 0 1 8.8-2.6M16.8 12.8a5 5 0 0 1-8.8 2.6" fill="none" stroke="currentColor" strokeWidth="1.6" />
    <path d="M16.9 5.6v3.6h-3.6M7.1 18.4v-3.6h3.6" fill="none" stroke="currentColor" strokeWidth="1.6" />
  </S>
)
export const IcFlag = ({ size = 24 }: P) => (
  <S size={size} vb="0 0 24 24">
    <path d="M5 2v21" stroke="currentColor" strokeWidth="1.8" />
    <path d="M6 3.5c4-1.8 7 1.6 13 1.2-1.4 2.4-2.4 4.4-3.6 6.6-3.2.4-6.2-2.2-9.4-.8z" fill="currentColor" />
  </S>
)
/** flag warning (yellow triangle) */
export const IcWarnSmall = ({ size = 16 }: P) => (
  <S size={size}>
    <path d="M8 1.2 15.3 14.5H.7z" fill="#fcd116" stroke="#c19a00" strokeWidth=".6" strokeLinejoin="round" />
    <path d="M8 5.5v4.6" stroke="#1b1b1b" strokeWidth="1.5" />
    <circle cx="8" cy="12.2" r=".9" fill="#1b1b1b" />
  </S>
)
export const IcInfoSmall = ({ size = 16 }: P) => (
  <S size={size}>
    <circle cx="8" cy="8" r="7.5" fill="#1e73be" />
    <path d="M8 6.8v5.4" stroke="#fff" strokeWidth="1.7" />
    <circle cx="8" cy="4.4" r="1.05" fill="#fff" />
  </S>
)
/** green arrow of the "Łatwość zarządzania" row */
export const IcUpOk = ({ size = 16 }: P) => (
  <S size={size}>
    <circle cx="8" cy="8" r="7" fill="#fff" stroke="#10a316" strokeWidth="1.6" />
    <path d="M8 12V4.6M4.8 7.6 8 4.4l3.2 3.2" fill="none" stroke="#10a316" strokeWidth="1.8" />
  </S>
)
/** small dark nav glyphs of the left pane (they become white on the blue row) */
export function IcSmNav({ kind, size = 16 }: P & { kind: string }) {
  const c = 'currentColor'
  switch (kind) {
    case 'dash':
      return (
        <S size={size}>
          <rect x="0" y="1" width="16" height="3" fill={c} />
          <rect x="0" y="5" width="7" height="4.5" fill={c} />
          <rect x="8" y="5" width="8" height="4.5" fill={c} />
          <rect x="0" y="10.5" width="7" height="4.5" fill={c} />
          <rect x="8" y="10.5" width="8" height="4.5" fill={c} />
        </S>
      )
    case 'local':
      return (
        <S size={size}>
          <rect x="5" y="0" width="6" height="16" fill={c} />
          <path d="M6 3h4M6 5h4" stroke="#fff" strokeWidth=".8" opacity=".75" />
        </S>
      )
    case 'all':
      return (
        <S size={size}>
          <rect x="0" y="4" width="6" height="12" fill={c} />
          <rect x="7" y="0" width="7" height="16" fill={c} />
          <path d="M8 3h5M8 5h5M1 7h4" stroke="#fff" strokeWidth=".8" opacity=".75" />
        </S>
      )
    case 'FS':
      return (
        <S size={size}>
          <rect x="0" y="5" width="6" height="11" fill={c} />
          <path d="M5 3h4l1 1.5h6V13H5z" fill={c} opacity=".75" />
          <rect x="10" y="7" width="6" height="9" fill={c} />
        </S>
      )
    case 'ADDS':
      return (
        <S size={size}>
          <rect x="0" y="2" width="5" height="14" fill={c} />
          <rect x="6" y="5" width="4" height="11" fill={c} opacity=".75" />
          <rect x="11" y="0" width="5" height="16" fill={c} />
          <path d="M1 4h3M12 3h3" stroke="#fff" strokeWidth=".8" opacity=".7" />
        </S>
      )
    case 'DNS':
      return (
        <S size={size}>
          <circle cx="8" cy="5" r="4.5" fill="none" stroke={c} strokeWidth="1.2" />
          <path d="M3.5 5h9M8 .5v9M5.5 1.5c1.4 2.2 1.4 4.8 0 7M10.5 1.5c-1.4 2.2-1.4 4.8 0 7" fill="none" stroke={c} strokeWidth=".8" />
          <rect x="1" y="11" width="14" height="4.5" fill={c} />
        </S>
      )
    case 'DHCP':
      return (
        <S size={size}>
          <rect x="0" y="0" width="6" height="16" fill={c} />
          <path d="M8 4h7M8 8h7M8 12h7" stroke={c} strokeWidth="1.6" />
          <circle cx="15" cy="4" r="1" fill={c} />
        </S>
      )
    case 'IIS':
      return (
        <S size={size}>
          <rect x="0" y="0" width="6" height="16" fill={c} />
          <circle cx="11.5" cy="9.5" r="4" fill="none" stroke={c} strokeWidth="1.2" />
          <path d="M7.5 9.5h8M11.5 5.5v8" stroke={c} strokeWidth=".8" />
        </S>
      )
    default:
      return (
        <S size={size}>
          <rect x="0" y="2" width="6" height="14" fill={c} />
          <rect x="8" y="6" width="8" height="10" fill={c} opacity=".75" />
        </S>
      )
  }
}
/** ZADANIA / filter bar glyphs */
export const IcListOpts = ({ size = 20 }: P) => (
  <S size={size} vb="0 0 20 20">
    <circle cx="10" cy="10" r="8.6" fill="none" stroke="currentColor" strokeWidth="1.2" />
    <path d="M6 7h1M8.5 7H14M6 10h1M8.5 10H14M6 13h1M8.5 13H14" stroke="currentColor" strokeWidth="1.1" />
  </S>
)
export const IcSaveQuery = ({ size = 20 }: P) => (
  <S size={size} vb="0 0 20 20">
    <circle cx="10" cy="10" r="8.6" fill="none" stroke="currentColor" strokeWidth="1.2" />
    <path d="M6.5 6.5h6l1 1v6h-7z" fill="none" stroke="currentColor" strokeWidth="1.1" />
    <rect x="8" y="10" width="4" height="3.5" fill="currentColor" />
  </S>
)
export const IcExpandCircle = ({ size = 18 }: P) => (
  <S size={size} vb="0 0 18 18">
    <circle cx="9" cy="9" r="8" fill="none" stroke="currentColor" />
    <path d="M5.5 7.5 9 11l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
  </S>
)
export const IcLens = ({ size = 16 }: P) => (
  <S size={size}>
    <circle cx="9.5" cy="6.5" r="4.6" fill="none" stroke="currentColor" strokeWidth="1.5" />
    <path d="M6.3 9.7 1.5 14.5" stroke="currentColor" strokeWidth="1.9" />
  </S>
)
/** small dark tile-header glyph of the "Serwer lokalny"/"Wszystkie serwery"/role thumbnails (24 px) */
export const IcTileGlyph = ({ kind, size = 22 }: P & { kind: string }) => (
  <span style={{ color: '#4a4a4a', display: 'inline-flex' }}>
    <IcSmNav kind={kind} size={size} />
  </span>
)

// ---------------------------------------------------------------- lock screen / wallpaper
/** the Windows 10 "hero" desktop: blue light with the glowing window (drawn, not the original picture) */
export function SrvHeroWall() {
  return (
    <svg className="srvw-hero" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="isv-bg" x1="0" y1="0" x2="1" y2=".25">
          <stop offset="0" stopColor="#0a8ee6" />
          <stop offset=".45" stopColor="#0b82e0" />
          <stop offset=".8" stopColor="#0756c4" />
          <stop offset="1" stopColor="#0442ad" />
        </linearGradient>
        <radialGradient id="isv-glow" cx="1140" cy="500" r="520" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#5fd3ff" stopOpacity=".8" />
          <stop offset=".4" stopColor="#1aa3ff" stopOpacity=".35" />
          <stop offset="1" stopColor="#0a6fdc" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="isv-pane" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7fe0ff" stopOpacity=".75" />
          <stop offset="1" stopColor="#2aa5f5" stopOpacity=".55" />
        </linearGradient>
        <linearGradient id="isv-beam" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor="#9fe6ff" stopOpacity=".45" />
          <stop offset="1" stopColor="#9fe6ff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#isv-bg)" />
      <rect width="1600" height="900" fill="url(#isv-glow)" />
      {/* light beams leaving the window towards the left */}
      <path d="M1285 375 0 150 0 185z" fill="url(#isv-beam)" />
      <path d="M995 520 0 560 0 600z" fill="url(#isv-beam)" opacity=".6" />
      <path d="M995 625 0 900 0 860z" fill="url(#isv-beam)" opacity=".7" />
      
      <path d="M1285 664 300 900 200 900z" fill="url(#isv-beam)" opacity=".45" />
      {/* the window in perspective */}
      <g stroke="#bff0ff" strokeWidth="2" strokeOpacity=".85">
        <path d="M995 410 1115 395 1115 512 995 515z" fill="url(#isv-pane)" />
        <path d="M1125 393 1285 373 1285 510 1125 512z" fill="url(#isv-pane)" />
        <path d="M995 526 1115 524 1115 642 995 625z" fill="url(#isv-pane)" />
        <path d="M1125 524 1285 522 1285 664 1125 643z" fill="url(#isv-pane)" />
      </g>
    </svg>
  )
}
/** lock screen picture: a sea cave opening onto a beach (drawn in the spirit of the default Windows 10 image) */
export function SrvLockWall() {
  return (
    <svg className="srvw-lock" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="isv-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b5fc4" />
          <stop offset=".45" stopColor="#2f86dc" />
          <stop offset=".62" stopColor="#8cc3ee" />
        </linearGradient>
        <linearGradient id="isv-sand" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b88d55" />
          <stop offset=".5" stopColor="#8a6538" />
          <stop offset="1" stopColor="#4a331c" />
        </linearGradient>
        <radialGradient id="isv-rock" cx="1350" cy="820" r="900" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#7a5c38" />
          <stop offset=".35" stopColor="#3f2e1e" />
          <stop offset="1" stopColor="#0b0806" />
        </radialGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#isv-sky)" />
      <g fill="#fff" opacity=".9">
        <ellipse cx="900" cy="400" rx="80" ry="20" />
        <ellipse cx="960" cy="430" rx="60" ry="14" />
        <ellipse cx="1280" cy="560" rx="50" ry="10" />
        <ellipse cx="760" cy="455" rx="30" ry="7" />
      </g>
      <g transform="translate(0 -170)">
      <rect y="770" width="1600" height="40" fill="#3d7ea6" />
      <path d="M0 790h1600v10H0z" fill="#e6eef0" opacity=".6" />
      <path d="M540 805c10-80 30-130 70-140 40 8 60 60 75 140z" fill="#b58b55" />
      <path d="M840 805c25-100 60-160 100-170 40 10 75 90 90 170z" fill="#a47b47" />
      <path d="M880 700c25-45 55-62 80-60l-18 40z" fill="#62832f" />
      <path d="M0 805h1600v300H0z" fill="url(#isv-sand)" />
      <path
        fillRule="evenodd"
        fill="url(#isv-rock)"
        d="M0 -100h1600v1300H0z M220 1100C250 740 380 520 700 420c260-80 470-120 600-60 90 60 70 300 40 740z"
      />
      <path d="M0 1100V560c160 20 300 130 340 540z" fill="#0d0907" />
      </g>
    </svg>
  )
}
