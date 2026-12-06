import type { ReactNode } from 'react';
import { Icon } from './Icon';

interface QuestionCardProps {
  number: number;
  prompt: string;
  helper?: string;
  icon?: string;
  answered: boolean;
  // Angular: <ng-content></ng-content>. In React whatever you put between
  // <QuestionCard>...</QuestionCard> arrives as the `children` prop.
  children: ReactNode;
}

export function QuestionCard({ number, prompt, helper, icon, answered, children }: QuestionCardProps) {
  return (
    <section className={`question-card${answered ? ' is-answered' : ''}`} data-answered={answered}>
      <div className="question-card__head">
        <span className="question-card__number">Q{number}</span>
        {icon && (
          <span className="question-card__icon-badge">
            <Icon name={icon} size={26} />
          </span>
        )}
        <div>
          <p className="question-card__prompt">{prompt}</p>
          {helper && <p className="question-card__helper">{helper}</p>}
        </div>
        {answered && (
          <span className="question-card__check" aria-hidden="true">
            ✓
          </span>
        )}
      </div>
      <div className="question-card__body">{children}</div>
    </section>
  );
}
