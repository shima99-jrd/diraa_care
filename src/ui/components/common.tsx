// Small shared components. Every interactive element is at least 48 px tall (min-h-12), above the 44 px minimum.
import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Icon, type IconName } from './Icon';
import { useI18n } from '../i18n';
import type { Lang } from '../../i18n/safetyStrings';

const base =
  'inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-5 py-2 text-center text-base font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50';
const variants = {
  primary: 'bg-accent text-accent-ink hover:brightness-110',
  secondary: 'border-2 border-edge bg-surface text-ink hover:bg-canvas',
  quiet: 'text-ink underline underline-offset-4 hover:text-accent',
} as const;
export type Variant = keyof typeof variants;

export function Button({ variant = 'primary', icon, children, className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; icon?: IconName }) {
  return (
    <button type="button" data-touch="" className={`${base} ${variants[variant]} ${className}`} {...rest}>
      {icon && <Icon name={icon} className="text-xl" />}
      <span>{children}</span>
    </button>
  );
}

/** A button that opens the camera or the photo picker. The file input is the real control (keyboard and screen reader friendly). */
export function FileButton({
  label,
  icon,
  capture,
  onFile,
  disabled = false,
  variant = 'primary',
}: {
  label: string;
  icon: IconName;
  capture?: boolean;
  onFile: (file: File) => void;
  disabled?: boolean;
  variant?: Variant;
}) {
  return (
    <label data-touch="" aria-disabled={disabled} className={`${base} cursor-pointer focus-within:outline-[3px] focus-within:outline-offset-2 focus-within:outline-focus ${variants[variant]} ${disabled ? 'pointer-events-none opacity-50' : ''}`}>
      <Icon name={icon} className="text-xl" />
      <span>{label}</span>
      <input
        type="file"
        accept="image/*"
        capture={capture ? 'environment' : undefined}
        disabled={disabled}
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = ''; // allow picking the same photo again
          if (file) onFile(file);
        }}
      />
    </label>
  );
}

export function LanguageToggle({ onChange }: { onChange: (lang: Lang) => void }) {
  const { lang, ui } = useI18n();
  const other: Lang = lang === 'ar' ? 'en' : 'ar';
  return (
    <button
      type="button"
      data-touch=""
      aria-label={`${ui.langToggleLabel}: ${ui.langOther}`}
      lang={other}
      onClick={() => onChange(other)}
      className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-xl border-2 border-edge bg-surface px-4 text-base font-semibold text-ink hover:bg-canvas"
    >
      {ui.langOther}
    </button>
  );
}

export function Header({ onLanguage, onAbout }: { onLanguage: (lang: Lang) => void; onAbout: () => void }) {
  const { ui, safety } = useI18n();
  return (
    <header className="flex flex-wrap items-center justify-between gap-2 py-3">
      <span className="text-base font-semibold tracking-normal text-accent">{ui.appName}</span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          data-touch=""
          aria-label={safety.aboutTitle}
          onClick={onAbout}
          className="inline-flex min-h-12 min-w-12 items-center justify-center gap-1 rounded-xl border-2 border-edge bg-surface px-3 text-base font-semibold text-ink hover:bg-canvas"
        >
          <Icon name="info" className="text-xl" />
          <span>{ui.about}</span>
        </button>
        <LanguageToggle onChange={onLanguage} />
      </div>
    </header>
  );
}

/** Mandatory on every result while any rule is a draft (safety rule 4). */
export function DraftBadge() {
  const { safety } = useI18n();
  return (
    <p data-testid="draft-badge" role="note" className="inline-flex items-center gap-2 rounded-full border-2 border-edge bg-surface px-4 py-2 text-sm font-semibold text-ink">
      <Icon name="draft" className="text-lg" />
      <span>{safety.draftBadge}</span>
    </p>
  );
}

export function OfflineBanner() {
  const { ui } = useI18n();
  return (
    <div role="status" data-testid="offline-banner" className="mb-3 flex items-center gap-3 rounded-xl border-2 border-clear-edge bg-clear-bg px-4 py-3 text-clear-ink">
      <Icon name="offline" className="text-2xl" />
      <p className="font-semibold">{ui.offlineBanner}</p>
    </div>
  );
}

/** PHASE 4 PLACEHOLDER: the opt-in feedback button (rule id, result type, timestamp, optional text) goes here.
 *  Not built in Phase 3. Renders nothing visible. */
export function FeedbackPlaceholder() {
  return <div hidden data-placeholder="phase-4-feedback" />;
}

/** Moves keyboard and screen-reader focus to the screen heading when a screen appears. */
export function useFocusOnMount<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);
  return ref;
}

export function Screen({ children }: { children: ReactNode }) {
  return <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 pb-8">{children}</div>;
}

export function Footer() {
  const { ui } = useI18n();
  return <p className="mt-6 text-sm text-ink-muted">{ui.footerInfoOnly}</p>;
}
