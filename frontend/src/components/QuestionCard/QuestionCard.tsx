import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Icon } from '../Icon';
import styles from './QuestionCard.module.scss';

interface QuestionCardProps {
  number: number;
  prompt: string;
  helper?: string;
  icon?: string;
  answered: boolean;
  children: ReactNode;
}

// A card with one question and its answers (the list view)
export function QuestionCard({ number, prompt, helper, icon, answered, children }: QuestionCardProps) {
  const { t } = useTranslation();
  return (
    <section
      className={answered ? `${styles.card} ${styles.answered}` : styles.card}
      data-answered={answered}
      aria-label={t('question.number', { number })}
    >
      <div className={styles.head}>
        <span className={styles.icon} aria-hidden="true">
          {answered ? <Icon name="check" size={18} /> : icon ? <Icon name={icon} size={20} /> : number}
        </span>
        <div className={styles.text}>
          <h3 className={styles.prompt}>{prompt}</h3>
          {helper && <p className={styles.helper}>{helper}</p>}
        </div>
      </div>
      <div className={styles.body}>{children}</div>
    </section>
  );
}
