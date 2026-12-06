import { useState, type FormEvent } from 'react';
import { Navigate, useLocation } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { Mascot } from '../components/Mascot';

export function LoginPage() {
  const { user, signIn, createAccount } = useAuth();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/';

  // Angular: username = signal(''), password = signal(''), error = signal('').
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // Signed in → leave the login page, back to wherever the guard sent us from.
  // This one line covers both "just signed in" and "typed /login while already signed in":
  // signIn() updates `user` in the auth context, this component re-renders, and the
  // <Navigate> below does the redirect. Declarative — no navigate() call needed in the handler.
  if (user) return <Navigate to={from} replace />;

  const handle = (action: typeof signIn) => {
    const err = action(username, password);
    if (err) setError(err);
  };

  // FIX vs Angular: the inputs weren't in a <form>, so pressing Enter did nothing.
  const onSubmit = (e: FormEvent) => {
    e.preventDefault(); // stop the browser's full-page form submit
    handle(signIn);
  };

  return (
    <div className="login">
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.5rem' }}>
        <Mascot mood="happy" size={64} />
      </div>
      <h2 style={{ marginBottom: '0.5rem', textAlign: 'center' }}>Sign in</h2>

      <form className="login__form" onSubmit={onSubmit}>
        <div className="login__field">
          {/* Angular: <label> with no `for`. htmlFor + id links them (clicking the label focuses the input). */}
          <label htmlFor="login-username">Username</label>
          {/* Angular: [ngModel]="username()" (ngModelChange)="username.set($event)" */}
          <input
            id="login-username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="choose a username"
            autoComplete="username"
          />
        </div>

        <div className="login__field">
          <label htmlFor="login-password">Password</label>
          <input
            id="login-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="password"
            autoComplete="current-password"
          />
        </div>

        <div className="login__actions">
          <button type="submit" className="btn-accent">
            Sign in
          </button>
          {/* type="button" so this one doesn't submit the form */}
          <button type="button" onClick={() => handle(createAccount)}>
            Create account
          </button>
        </div>
      </form>

      {error && (
        <p className="login__error" role="alert">
          {error}
        </p>
      )}

      <hr style={{ margin: '1.5rem 0' }} />
      <details>
        <summary style={{ cursor: 'pointer' }}>Demo accounts / notes</summary>
        <p style={{ fontSize: '0.9rem' }}>
          Accounts are stored locally in your browser's localStorage. This is a simple demo — passwords are stored in plain text (not
          for production).
        </p>
      </details>
    </div>
  );
}
