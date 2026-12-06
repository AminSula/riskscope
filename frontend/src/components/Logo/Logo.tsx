import styles from './Logo.module.scss';

// The RiskScope wordmark: a heartbeat line in a rounded square, next to the name
export function Logo({ size = 26 }: { size?: number }) {
  return (
    <span className={styles.logo} style={{ fontSize: size * 0.72 }}>
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={styles.mark}>
        <rect x="1" y="1" width="22" height="22" rx="6.5" fill="var(--logo-bg, var(--brand))" />
        <polyline
          points="4.5 12.5 8.5 12.5 10.2 8 13 17 15 10.5 16.4 12.5 19.5 12.5"
          fill="none"
          stroke="var(--logo-fg, var(--brand-ink))"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span>RiskScope</span>
    </span>
  );
}
