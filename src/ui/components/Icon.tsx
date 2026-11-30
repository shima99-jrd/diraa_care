// Inline SVG icons. Every icon is decorative (aria-hidden): the label next to it carries the meaning.
// Result icons differ by SHAPE, not only colour. No tick and no shield anywhere (they would read as "approved").
export type IconName = 'alert' | 'uncertain' | 'nothing' | 'camera' | 'upload' | 'retake' | 'error' | 'offline' | 'draft' | 'external' | 'info';

const common = { width: '1em', height: '1em', viewBox: '0 0 24 24', 'aria-hidden': true, focusable: false } as const;

export function Icon({ name, className = '' }: { name: IconName; className?: string }) {
  const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
  switch (name) {
    case 'alert': // solid triangle with an exclamation mark
      return (
        <svg {...common} className={className}>
          <path d="M12 2.5 22.5 21h-21L12 2.5Z" fill="currentColor" />
          <path d="M12 9v5M12 17.2v.1" stroke="var(--color-surface)" strokeWidth={2.4} strokeLinecap="round" />
        </svg>
      );
    case 'uncertain': // circle with a question mark
      return (
        <svg {...common} className={className}>
          <circle cx="12" cy="12" r="9.5" {...stroke} />
          <path d="M9.2 9.3a2.9 2.9 0 1 1 4.4 2.5c-.9.6-1.6 1.1-1.6 2.2M12 17.4v.1" {...stroke} />
        </svg>
      );
    case 'nothing': // outlined circle with a dash (no tick)
      return (
        <svg {...common} className={className}>
          <circle cx="12" cy="12" r="9.5" {...stroke} />
          <path d="M8 12h8" {...stroke} />
        </svg>
      );
    case 'camera':
      return (
        <svg {...common} className={className}>
          <path d="M4 8h3l1.6-2.4h6.8L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" {...stroke} />
          <circle cx="12" cy="13" r="3.4" {...stroke} />
        </svg>
      );
    case 'upload':
      return (
        <svg {...common} className={className}>
          <path d="M12 15V4m0 0L7.5 8.5M12 4l4.5 4.5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4" {...stroke} />
        </svg>
      );
    case 'retake':
      return (
        <svg {...common} className={className}>
          <path d="M20 12a8 8 0 1 1-2.6-5.9M20 4v4.5h-4.5" {...stroke} />
        </svg>
      );
    case 'error':
      return (
        <svg {...common} className={className}>
          <rect x="3" y="3" width="18" height="18" rx="4" {...stroke} />
          <path d="M12 8v5M12 16.2v.1" {...stroke} />
        </svg>
      );
    case 'offline':
      return (
        <svg {...common} className={className}>
          <path d="M3 3l18 18M8.5 16.5a5 5 0 0 1 7 0M5 12.9a10 10 0 0 1 3-2M12 20h.01M19 12.9a10 10 0 0 0-5.5-2.8" {...stroke} />
        </svg>
      );
    case 'draft':
      return (
        <svg {...common} className={className}>
          <path d="M4 20l4.2-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Z" {...stroke} />
        </svg>
      );
    case 'external':
      return (
        <svg {...common} className={className}>
          <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" {...stroke} />
        </svg>
      );
    case 'info':
      return (
        <svg {...common} className={className}>
          <circle cx="12" cy="12" r="9.5" {...stroke} />
          <path d="M12 11v5M12 7.8v.1" {...stroke} />
        </svg>
      );
  }
}
