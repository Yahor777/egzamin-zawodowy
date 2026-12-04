// Windows Server 2022 File Explorer / ncpa icons (Windows 10 look). Own drawings, no Microsoft artwork.
import type { ReactNode } from 'react'

type P = { size?: number }
const S = ({ size = 16, children, vb = '0 0 16 16' }: { size?: number; children: ReactNode; vb?: string }) => (
  <svg width={size} height={size} viewBox={vb} aria-hidden="true" focusable="false">
    {children}
  </svg>
)

export const IcQuickStar = ({ size = 16 }: P) => (
  <S size={size}>
    <path d="M8 1l2.1 4.4 4.8.6-3.5 3.3.9 4.8L8 11.8l-4.3 2.3.9-4.8L1.1 6l4.8-.6z" fill="#1e88e5" />
  </S>
)
export const IcPin = ({ size = 12 }: P) => (
  <S size={size} vb="0 0 12 12">
    <path d="M7 1l4 4-1.5.5L7.5 7.5 8 10 6.8 10.6 4.6 8.4 1.5 11.5l-.9-.1 3-3.1L1.4 6.2 2 5l2.5.5 2-2z" fill="#8a8a8a" />
  </S>
)
export const IcDesk16 = ({ size = 16 }: P) => (
  <S size={size}>
    <rect x="1" y="2" width="14" height="10" fill="#1e88e5" />
    <rect x="2" y="3" width="12" height="8" fill="#64b5f6" />
    <path d="M6 12h4v2H6z" fill="#6b7179" />
  </S>
)
export const IcDown16 = ({ size = 16 }: P) => (
  <S size={size}>
    <path d="M6 1h4v7h3l-5 5-5-5h3z" fill="#1e7bd8" />
    <path d="M2 14h12v1.5H2z" fill="#1e7bd8" />
  </S>
)
export const IcDocs16 = ({ size = 16 }: P) => (
  <S size={size}>
    <path d="M3 1h7l3 3v11H3z" fill="#fff" stroke="#7a8088" />
    <path d="M5 6h6M5 8h6M5 10h6M5 12h4" stroke="#7a8088" />
  </S>
)
export const IcPics16 = ({ size = 16 }: P) => (
  <S size={size}>
    <rect x="1" y="3" width="14" height="11" fill="#fff" stroke="#6b7179" />
    <path d="M2 13l4-4 3 3 2-2 3 3z" fill="#2e8b57" />
    <circle cx="11" cy="6.5" r="1.3" fill="#f2b705" />
  </S>
)
export const IcThisPc16 = ({ size = 16 }: P) => (
  <S size={size}>
    <rect x="1" y="2" width="14" height="9.5" fill="#2b88d8" />
    <rect x="2" y="3" width="12" height="7.5" fill="#9fd3ff" />
    <path d="M5 13.5h6" stroke="#6b7179" strokeWidth="1.5" />
    <path d="M7 11.5h2v2H7z" fill="#6b7179" />
  </S>
)
export const IcNet16 = ({ size = 16 }: P) => (
  <S size={size}>
    <rect x="5" y="1" width="10" height="7" fill="#2b88d8" />
    <rect x="6" y="2" width="8" height="5" fill="#9fd3ff" />
    <rect x="1" y="6" width="9" height="6.5" fill="#2b88d8" />
    <rect x="2" y="7" width="7" height="4.5" fill="#9fd3ff" />
    <path d="M3 14.5h5M5.5 12.5v2" stroke="#3a7d3a" strokeWidth="1.3" />
  </S>
)
/** drive with the Windows logo (system drive) or a plain grey drive */
export const IcDrive10 = ({ size = 16, sys }: P & { sys?: boolean }) => (
  <S size={size} vb="0 0 32 32">
    <path d="M3 14h26l-2-6H5z" fill="#cfd3d8" />
    <rect x="3" y="14" width="26" height="10" fill="#e8eaed" stroke="#8a9099" />
    <rect x="22" y="18" width="4" height="2" fill="#38c75a" />
    {sys && (
      <g transform="translate(6 3) scale(.55)">
        <path d="M0 2.2 6.5 1.3v6.2H0zM7.3 1.2 16 0v7.5H7.3zM0 8.4h6.5v6.3L0 13.8zM7.3 8.4H16V16l-8.7-1.2z" fill="#1e88e5" />
      </g>
    )}
  </S>
)
export const IcFolder10 = ({ size = 16 }: P) => (
  <S size={size} vb="0 0 32 32">
    <path d="M2 6h10l2 3h16v18H2z" fill="#e0a526" />
    <path d="M2 11h28v16H2z" fill="#ffd25b" />
    <path d="M2 11h28v1.5H2z" fill="#fff2c4" opacity=".7" />
  </S>
)
export type FileKind = 'txt' | 'web' | 'img' | 'bat' | 'other'
export const fileKind = (name: string): FileKind => (/\.(txt|log|ini|csv|md)$/i.test(name) ? 'txt' : /\.html?$/i.test(name) ? 'web' : /\.(png|jpe?g|gif|bmp)$/i.test(name) ? 'img' : /\.(bat|cmd|ps1)$/i.test(name) ? 'bat' : 'other')
export const IcFile10 = ({ size = 16, kind = 'other' }: P & { kind?: FileKind }) => (
  <S size={size}>
    <path d="M3 .5h7l3 3v12H3z" fill="#fff" stroke="#8a9099" />
    <path d="M10 .5v3h3" fill="none" stroke="#8a9099" />
    {kind === 'txt' && <path d="M5 6h6M5 8h6M5 10h6M5 12h4" stroke="#8a9099" />}
    {kind === 'web' && <circle cx="8" cy="9.5" r="3.4" fill="#1aa3a8" />}
    {kind === 'img' && <path d="M4.5 13l2.5-3 2 2 1.5-1.5 1.5 2.5z" fill="#2e8b57" />}
    {kind === 'bat' && <path d="M4.5 6.5h7v6h-7z" fill="#5c6670" />}
  </S>
)
/** Windows 10 ncpa adapter: two screens and the green cable plug */
export function IcNic10({ size = 48, state }: P & { state: 'ok' | 'off' | 'unplugged' | 'warn' }) {
  const dim = state === 'off'
  return (
    <S size={size} vb="0 0 48 48">
      <g opacity={dim ? 0.55 : 1}>
        <rect x="14" y="6" width="26" height="19" fill={dim ? '#9aa1a9' : '#1b6fc4'} />
        <rect x="16" y="8" width="22" height="15" fill={dim ? '#c9ced4' : '#56a5ec'} />
        <rect x="4" y="12" width="26" height="19" fill={dim ? '#9aa1a9' : '#1b6fc4'} />
        <rect x="6" y="14" width="22" height="15" fill={dim ? '#dfe3e7' : '#9fd3ff'} />
        <path d="M13 31h8v3h-8z" fill="#8a9099" />
        <path d="M24 40c4 0 5-3 9-3" fill="none" stroke={dim ? '#a0a0a0' : '#2f8a3a'} strokeWidth="2" />
        <path d="M14 36h10v8H14z" fill={dim ? '#b0b0b0' : '#3a9a46'} />
        <path d="M16 36v-2h2v2M20 36v-2h2v2" fill="none" stroke="#8a9099" />
      </g>
      {state === 'unplugged' && (
        <g>
          <circle cx="38" cy="36" r="7" fill="#d13438" />
          <path d="M35 33l6 6M41 33l-6 6" stroke="#fff" strokeWidth="2" />
        </g>
      )}
      {state === 'warn' && (
        <g>
          <path d="M38 28l8 14H30z" fill="#f2b705" stroke="#8a6a00" strokeWidth=".8" />
          <path d="M38 33v4" stroke="#1b1b1b" strokeWidth="2" />
          <circle cx="38" cy="39.5" r="1.1" fill="#1b1b1b" />
        </g>
      )}
    </S>
  )
}
/** small blue round "?" of the ribbon */
export const IcHelpRound = ({ size = 16 }: P) => (
  <S size={size}>
    <circle cx="8" cy="8" r="7.5" fill="#1e73be" />
    <path d="M5.9 6a2.1 2.1 0 1 1 3 1.9c-.6.3-.9.7-.9 1.4v.5" fill="none" stroke="#fff" strokeWidth="1.4" />
    <circle cx="8" cy="12" r=".9" fill="#fff" />
  </S>
)
/** thin Windows 10 explorer arrows */
export const IcArrow10 = ({ size = 16, dir }: P & { dir: 'left' | 'right' | 'up' }) => (
  <S size={size}>
    <path d={dir === 'left' ? 'M14 8H2.5M7 3.5 2.5 8 7 12.5' : dir === 'right' ? 'M2 8h11.5M9 3.5 13.5 8 9 12.5' : 'M8 14V2.5M3.5 7 8 2.5 12.5 7'} fill="none" stroke="currentColor" strokeWidth="1.2" />
  </S>
)
export const IcRefresh10 = ({ size = 14 }: P) => (
  <S size={size}>
    <path d="M13 8a5 5 0 1 1-1.5-3.6M13 2v3h-3" fill="none" stroke="currentColor" strokeWidth="1.2" />
  </S>
)
export const IcViewDetails = ({ size = 16 }: P) => (
  <S size={size}>
    <path d="M1 3.5h3M6 3.5h9M1 7.5h3M6 7.5h9M1 11.5h3M6 11.5h9" stroke="currentColor" />
  </S>
)
export const IcViewTiles = ({ size = 16 }: P) => (
  <S size={size}>
    <rect x="1.5" y="2.5" width="13" height="11" fill="none" stroke="currentColor" />
    <rect x="3" y="4" width="10" height="6" fill="currentColor" opacity=".5" />
  </S>
)
