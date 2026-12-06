import { useState, type FormEvent, type KeyboardEvent } from 'react';
import { Navigate, useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { ASSESSMENTS } from '../../assessments';
import { Mascot } from '../../components/Mascot';
import { Logo } from '../../components/Logo';
import { QuickToggles } from '../../components/QuickToggles';
import styles from './LoginPage.module.scss';

type Mode = 'signin' | 'create';

// Sign in or create an account
export function LoginPage() {
  const { t } = useTranslation();
  const { user, signIn, createAccount } = useAuth();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/';

  const [mode, setMode] = useState<Mode>('signin');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Signed in: back to the page the user wanted
  if (user) return <Navigate to={from} replace />;

  // Sends the form; `busy` stops a double click from sending twice
  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const err = mode === 'signin' ? await signIn(username, password) : await createAccount(username, password);
    setError(err ?? '');
    setBusy(false);
  };

  // Switches between "Sign in" and "Create account"
  const switchMode = (next: Mode) => {
    setMode(next);
    setError('');
  };

  // Arrow keys switch between the two tabs, like other tab lists
  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const next: Mode = mode === 'signin' ? 'create' : 'signin';
    switchMode(next);
    e.currentTarget.querySelector<HTMLButtonElement>(`#login-tab-${next}`)?.focus();
  };

  return (
    <div className={styles.page}>
      <header className={styles.top}>
        <Logo size={28} />
        <QuickToggles />
      </header>

      <main className={styles.panel}>
        <div className={styles.box}>
          <div className={styles.hello}>
            <Mascot mood="happy" size={64} />
            <h1 className={styles.title}>{t(mode === 'signin' ? 'login.welcomeBack' : 'login.makeAccount')}</h1>
            <p className={styles.tagline}>{t('login.tagline', { count: ASSESSMENTS.length })}</p>
          </div>

          <div className="segmented" role="tablist" aria-label={t('login.account')} onKeyDown={onTabKey}>
            {(['signin', 'create'] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="tab"
                id={`login-tab-${m}`}
                aria-selected={mode === m}
                aria-controls="login-panel"
                tabIndex={mode === m ? 0 : -1}
                onClick={() => switchMode(m)}
              >
                {t(m === 'signin' ? 'login.signIn' : 'login.create')}
              </button>
            ))}
          </div>

          <form
            className={styles.form}
            onSubmit={onSubmit}
            noValidate
            role="tabpanel"
            id="login-panel"
            aria-labelledby={`login-tab-${mode}`}
          >
            <div className={styles.field}>
              <label htmlFor="login-username">{t('login.username')}</label>
              <input
                id="login-username"
                className="text-input"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                autoFocus
              />
            </div>
            <div className={styles.field}>
              <label htmlFor="login-password">{t('login.password')}</label>
              <input
                id="login-password"
                className="text-input"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              />
              {mode === 'create' && <span className={styles.help}>{t('login.passwordHelp')}</span>}
            </div>

            {error && (
              <p className={styles.error} role="alert">
                {error}
              </p>
            )}

            <button type="submit" className="btn btn--primary btn--block" disabled={busy}>
              {t(mode === 'signin' ? 'login.signIn' : 'login.create')}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
