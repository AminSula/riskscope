import { useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { useResultsLog } from '../context/ResultsLogContext';
import { ASSESSMENTS } from '../assessments';
import { Mascot } from '../components/Mascot';
import { nudgeText } from '../lib/date';

function tierColors(tierKey: string) {
  if (tierKey === 'low' || tierKey === 'mild') return { color: 'var(--low)', background: 'var(--low-soft)' };
  if (tierKey === 'moderate' || tierKey === 'intermediate') return { color: 'var(--moderate)', background: 'var(--moderate-soft)' };
  return { color: 'var(--high)', background: 'var(--high-soft)' };
}
// FIX vs Angular: diabetes' middle tier is called 'intermediate', which the Angular badge didn't
// recognise — so an intermediate diabetes result showed up red, like a high one.

export function HomePage() {
  const { user } = useAuth();
  const { log } = useResultsLog();
  const navigate = useNavigate();

  return (
    <div className="home-container">
      <div className="home-greeting">
        <Mascot mood="happy" size={56} />
        <h2>Good to see you, {user?.username}</h2>
      </div>

      <div className="category-grid">
        {ASSESSMENTS.map((a) => {
          const latest = log[a.key]?.latest;
          return (
            <button key={a.key} type="button" className="category-card" onClick={() => navigate(`/assessments/${a.key}`)}>
              <span className="category-card__icon" style={{ background: a.colorVar }}>
                {a.emoji}
              </span>
              <span className="category-card__title">{a.name}</span>
              <span className="category-card__desc">{a.description}</span>
              {/* Angular: <ng-container *ngIf="badgeFor(c.key) as badge"> */}
              {latest && (
                <>
                  <span className="category-card__badge" style={tierColors(latest.tierKey)}>
                    {latest.tierLabel} · {latest.total}
                  </span>
                  <span className="category-card__nudge">{nudgeText(latest.at)}</span>
                </>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
