import { useTranslation } from 'react-i18next';
import { Icon } from '../Icon';
import styles from './Loading.module.scss';

// Shimmering placeholders while data loads, or the error with a retry button
export function Loading({ error }: { error?: string }) {
  const { t } = useTranslation();
  if (error) {
    return (
      <div className={styles.error} role="alert">
        <span className={styles.errorIcon} aria-hidden="true">
          <Icon name="wifi-off" size={28} />
        </span>
        <p>{error}</p>
        <button type="button" className="btn" onClick={() => window.location.reload()}>
          <Icon name="refresh" size={16} /> {t('common.tryAgain')}
        </button>
      </div>
    );
  }
  return (
    <div className={styles.page} role="status" aria-label={t('common.loading')}>
      <div className={`${styles.block} ${styles.title}`} />
      <div className={`${styles.block} ${styles.line}`} />
      <div className={styles.grid}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={`${styles.block} ${styles.card}`} />
        ))}
      </div>
    </div>
  );
}

/** A single shimmering bar, for smaller loading spots (the history page list). */
export function Skeleton({ height = 56 }: { height?: number }) {
  return <div className={styles.block} style={{ height }} aria-hidden="true" />;
}
