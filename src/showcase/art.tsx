// Original SVG illustrations for /showcase, drawn from scratch for DIRAA CARE (see docs/ASSETS.md).
// No stock photos, no real packaging, no brand logos, no real people. No text inside the images (only generic lines).
// Colours come from CSS variables set in showcase.css. Meaning never rests on colour alone: every result has its own shape.
// Each component takes `alt` (Arabic). Pass alt="" for a purely decorative use (the SVG is then aria-hidden).
import type { ReactNode } from 'react';
import logoUrl from '../assets/logo.svg';

type P = { alt?: string; className?: string };

function Svg({ viewBox, alt, className, children }: { viewBox: string; alt?: string; className?: string; children: ReactNode }) {
  return (
    <svg viewBox={viewBox} className={className} role={alt ? 'img' : undefined} aria-label={alt || undefined} aria-hidden={alt ? undefined : true} focusable="false" xmlns="http://www.w3.org/2000/svg">
      {children}
    </svg>
  );
}

const C = { deep: 'var(--sc-bg)', card: 'var(--sc-card)', line: 'var(--sc-line)', cream: 'var(--sc-cream)', gold: 'var(--sc-gold)', ink: 'var(--sc-ink)', mute: 'var(--sc-mute)', white: '#fff' };

/** The logo as an <img> (src/assets/logo.svg, precached by the service worker). */
export function Logo({ size = 36, alt = '' }: { size?: number; alt?: string }) {
  return <img src={logoUrl} width={size} height={size} alt={alt} decoding="async" />;
}

/** Registration: a generic profile card with a small shield. */
export function ArtRegister({ alt, className }: P) {
  return (
    <Svg viewBox="0 0 240 150" alt={alt} className={className}>
      <rect x="20" y="22" width="170" height="106" rx="16" fill={C.white} stroke={C.line} strokeWidth="2" />
      <circle cx="62" cy="62" r="18" fill={C.gold} />
      <path d="M32 112 C34 90 90 90 92 112 Z" fill={C.deep} />
      <rect x="108" y="48" width="64" height="8" rx="4" fill={C.line} />
      <rect x="108" y="66" width="48" height="8" rx="4" fill={C.line} />
      <rect x="108" y="84" width="56" height="8" rx="4" fill={C.line} />
      <path d="M190 40 L214 48 L214 76 C214 94 202 104 190 110 C178 104 166 94 166 76 L166 48 Z" fill={C.deep} stroke={C.gold} strokeWidth="4" />
      <path d="M178 62 h5 v-5 M202 62 h-5 v-5 M178 84 h5 v5 M202 84 h-5 v5" fill="none" stroke={C.cream} strokeWidth="3" strokeLinecap="round" />
    </Svg>
  );
}

/** Medical file: a health card with generic symbols (a cell shape for an enzyme deficiency, simple allergen glyphs). */
export function ArtFile({ alt, className }: P) {
  return (
    <Svg viewBox="0 0 240 150" alt={alt} className={className}>
      <rect x="24" y="18" width="192" height="114" rx="16" fill={C.white} stroke={C.line} strokeWidth="2" />
      <rect x="24" y="18" width="192" height="30" rx="16" fill={C.deep} />
      <rect x="24" y="34" width="192" height="14" fill={C.deep} />
      <rect x="40" y="28" width="60" height="8" rx="4" fill={C.gold} />
      {/* enzyme-deficiency symbol: a cell with a dent */}
      <circle cx="68" cy="88" r="24" fill="none" stroke={C.deep} strokeWidth="5" />
      <path d="M52 88 C60 80 76 80 84 88 C76 96 60 96 52 88 Z" fill={C.gold} />
      {/* allergen glyphs: leaf, nut, drop, fish */}
      <path d="M118 78 C132 74 140 84 132 98 C118 98 112 90 118 78 Z" fill={C.deep} />
      <ellipse cx="160" cy="88" rx="9" ry="13" fill="none" stroke={C.deep} strokeWidth="4" />
      <path d="M186 74 C196 88 196 98 186 102 C176 98 176 88 186 74 Z" fill={C.gold} stroke={C.deep} strokeWidth="3" />
      <path d="M120 112 C132 104 144 104 152 112 C144 120 132 120 120 112 Z M152 112 L162 106 L162 118 Z" fill={C.mute} />
    </Svg>
  );
}

/** Food scan: a generic label with lines; one line is highlighted inside a scan frame. */
export function ArtFood({ alt, className }: P) {
  return (
    <Svg viewBox="0 0 240 150" alt={alt} className={className}>
      <rect x="62" y="10" width="116" height="130" rx="12" fill={C.white} stroke={C.line} strokeWidth="2" />
      <rect x="78" y="26" width="84" height="10" rx="5" fill={C.deep} />
      <rect x="78" y="48" width="84" height="7" rx="3.5" fill={C.line} />
      <rect x="78" y="62" width="70" height="7" rx="3.5" fill={C.line} />
      <rect x="78" y="82" width="84" height="12" rx="4" fill={C.gold} />
      <rect x="78" y="104" width="76" height="7" rx="3.5" fill={C.line} />
      <rect x="78" y="118" width="58" height="7" rx="3.5" fill={C.line} />
      <path d="M70 74 h-8 v-8 M170 74 h8 v-8 M70 102 h-8 v8 M170 102 h8 v8" fill="none" stroke={C.deep} strokeWidth="4" strokeLinecap="round" />
    </Svg>
  );
}

/** Medicine scan: a generic box and a blister strip, no names. */
export function ArtMedicine({ alt, className }: P) {
  return (
    <Svg viewBox="0 0 240 150" alt={alt} className={className}>
      <rect x="22" y="40" width="104" height="80" rx="10" fill={C.white} stroke={C.line} strokeWidth="2" />
      <rect x="22" y="40" width="104" height="22" rx="10" fill={C.deep} />
      <rect x="22" y="52" width="104" height="10" fill={C.deep} />
      <rect x="38" y="76" width="60" height="8" rx="4" fill={C.line} />
      <rect x="38" y="92" width="44" height="8" rx="4" fill={C.line} />
      <path d="M96 104 h18 M105 95 v18" stroke={C.gold} strokeWidth="5" strokeLinecap="round" />
      <rect x="138" y="30" width="80" height="100" rx="10" fill={C.cream} stroke={C.line} strokeWidth="2" />
      {[48, 74, 100].map((y) => [158, 198].map((x) => <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="11" ry="9" fill={C.white} stroke={C.deep} strokeWidth="3" />))}
    </Svg>
  );
}

/** How it works: photo -> reading -> rules table -> result. */
export function ArtHow({ alt, className }: P) {
  const arrow = (x: number) => <path d={`M${x} 75 h14 m-5 -6 l6 6 l-6 6`} fill="none" stroke={C.gold} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />;
  return (
    <Svg viewBox="0 0 320 150" alt={alt} className={className}>
      <rect x="8" y="42" width="56" height="66" rx="10" fill={C.white} stroke={C.line} strokeWidth="2" />
      <circle cx="36" cy="75" r="14" fill="none" stroke={C.deep} strokeWidth="5" />
      <circle cx="36" cy="75" r="4" fill={C.deep} />
      {arrow(68)}
      <rect x="90" y="42" width="56" height="66" rx="10" fill={C.white} stroke={C.line} strokeWidth="2" />
      <rect x="100" y="56" width="36" height="6" rx="3" fill={C.deep} />
      <rect x="100" y="70" width="28" height="6" rx="3" fill={C.line} />
      <rect x="100" y="84" width="34" height="6" rx="3" fill={C.line} />
      {arrow(150)}
      <rect x="172" y="42" width="56" height="66" rx="10" fill={C.white} stroke={C.line} strokeWidth="2" />
      <path d="M180 62 h40 M180 76 h40 M180 90 h40 M200 54 v46" stroke={C.deep} strokeWidth="3" />
      <rect x="181" y="68" width="18" height="16" fill={C.gold} />
      {arrow(232)}
      <rect x="254" y="42" width="56" height="66" rx="10" fill={C.deep} />
      <path d="M282 56 L296 94 H268 Z" fill="none" stroke={C.gold} strokeWidth="4" strokeLinejoin="round" />
    </Svg>
  );
}

/** Result art: one distinct SHAPE per outcome (triangle, diamond, circle with a dash, camera frame). No tick, no smile. */
export function ArtResult({ kind, alt, className }: P & { kind: 'alert' | 'uncertain' | 'nothing' | 'retake' }) {
  return (
    <Svg viewBox="0 0 120 120" alt={alt} className={className}>
      {kind === 'alert' && (
        <>
          <path d="M60 12 L108 98 H12 Z" fill="var(--color-alert-bg)" stroke="var(--color-alert-edge)" strokeWidth="7" strokeLinejoin="round" />
          <rect x="55" y="40" width="10" height="30" rx="4" fill="var(--color-alert-edge)" />
          <circle cx="60" cy="82" r="6" fill="var(--color-alert-edge)" />
        </>
      )}
      {kind === 'uncertain' && (
        <>
          <path d="M60 8 L112 60 L60 112 L8 60 Z" fill="var(--color-unsure-bg)" stroke="var(--color-unsure-edge)" strokeWidth="7" strokeLinejoin="round" strokeDasharray="14 8" />
          <path d="M48 50 C48 34 74 34 74 50 C74 62 60 62 60 74" fill="none" stroke="var(--color-unsure-edge)" strokeWidth="8" strokeLinecap="round" />
          <circle cx="60" cy="90" r="5.5" fill="var(--color-unsure-edge)" />
        </>
      )}
      {kind === 'nothing' && (
        <>
          <rect x="10" y="10" width="100" height="100" rx="24" fill="var(--color-clear-bg)" stroke="var(--color-clear-edge)" strokeWidth="6" />
          <circle cx="54" cy="54" r="22" fill="none" stroke="var(--color-clear-edge)" strokeWidth="7" />
          <path d="M70 70 L90 90" stroke="var(--color-clear-edge)" strokeWidth="9" strokeLinecap="round" />
          <path d="M44 54 h20" stroke="var(--color-clear-edge)" strokeWidth="6" strokeLinecap="round" />
        </>
      )}
      {kind === 'retake' && (
        <>
          <path d="M14 34 v-18 h18 M106 34 v-18 h-18 M14 86 v18 h18 M106 86 v18 h-18" fill="none" stroke="var(--color-clear-edge)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M78 52 A24 24 0 1 0 82 70" fill="none" stroke="var(--color-clear-edge)" strokeWidth="7" strokeLinecap="round" />
          <path d="M82 40 L82 56 L66 56" fill="none" stroke="var(--color-clear-edge)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
    </Svg>
  );
}

/** Limits: a calm scene, a user speaking with a health professional (generic figures). */
export function ArtLimits({ alt, className }: P) {
  return (
    <Svg viewBox="0 0 240 150" alt={alt} className={className}>
      <rect x="8" y="112" width="224" height="8" rx="4" fill={C.line} />
      {/* user */}
      <circle cx="64" cy="64" r="16" fill={C.gold} />
      <path d="M32 112 C34 86 94 86 96 112 Z" fill={C.deep} />
      {/* professional */}
      <circle cx="176" cy="64" r="16" fill={C.cream} stroke={C.deep} strokeWidth="3" />
      <path d="M144 112 C146 86 206 86 208 112 Z" fill={C.white} stroke={C.deep} strokeWidth="3" />
      <path d="M176 94 v14 M169 101 h14" stroke={C.deep} strokeWidth="4" strokeLinecap="round" />
      {/* speech bubbles with generic lines */}
      <rect x="40" y="14" width="64" height="30" rx="12" fill={C.white} stroke={C.line} strokeWidth="2" />
      <rect x="52" y="24" width="40" height="5" rx="2.5" fill={C.line} />
      <rect x="52" y="33" width="26" height="5" rx="2.5" fill={C.line} />
      <rect x="136" y="14" width="64" height="30" rx="12" fill={C.deep} />
      <rect x="148" y="24" width="40" height="5" rx="2.5" fill={C.gold} />
      <rect x="148" y="33" width="30" height="5" rx="2.5" fill={C.cream} />
    </Svg>
  );
}

/** History: stacked result cards with a different glyph on each (shape, not colour). */
export function ArtHistory({ alt, className }: P) {
  return (
    <Svg viewBox="0 0 240 150" alt={alt} className={className}>
      {[16, 56, 96].map((y, i) => (
        <g key={y}>
          <rect x="30" y={y} width="180" height="34" rx="10" fill={C.white} stroke={C.line} strokeWidth="2" />
          {i === 0 && <path d="M52 124 L52 124" />}
          <rect x="84" y={y + 9} width="100" height="7" rx="3.5" fill={C.deep} />
          <rect x="84" y={y + 21} width="64" height="6" rx="3" fill={C.line} />
        </g>
      ))}
      <path d="M58 26 L68 44 H48 Z" fill="none" stroke={C.deep} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M58 62 L68 72 L58 82 L48 72 Z" fill="none" stroke={C.deep} strokeWidth="3.5" strokeLinejoin="round" />
      <circle cx="58" cy="112" r="10" fill="none" stroke={C.deep} strokeWidth="3.5" />
    </Svg>
  );
}

/** Double read: the same label read twice (two label cards joined by an equals sign). */
export function ArtDouble({ alt, className }: P) {
  const card = (x: number) => (
    <g>
      <rect x={x} y="22" width="84" height="106" rx="12" fill={C.white} stroke={C.line} strokeWidth="2" />
      <rect x={x + 12} y="38" width="60" height="9" rx="4.5" fill={C.deep} />
      <rect x={x + 12} y="58" width="60" height="6" rx="3" fill={C.line} />
      <rect x={x + 12} y="72" width="48" height="6" rx="3" fill={C.line} />
      <rect x={x + 12} y="90" width="60" height="6" rx="3" fill={C.line} />
      <rect x={x + 12} y="104" width="40" height="6" rx="3" fill={C.line} />
    </g>
  );
  return (
    <Svg viewBox="0 0 240 150" alt={alt} className={className}>
      {card(14)}
      {card(142)}
      <path d="M106 64 h28 M106 86 h28" stroke={C.gold} strokeWidth="7" strokeLinecap="round" />
    </Svg>
  );
}