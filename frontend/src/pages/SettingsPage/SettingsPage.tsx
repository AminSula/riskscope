import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ApiError, apiFetch } from '../../api/client';
import { downloadDataReport, type AccountExport } from '../../utils/dataReport';
import { LanguageSwitch } from '../../components/LanguageSwitch';
import { useAuth } from '../../context/AuthContext';
import { usePreferences, type ThemeChoice } from '../../context/PreferencesContext';
import type { Units } from '../../utils/units';
import { PageHeader } from '../../components/PageHeader';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { Icon } from '../../components/Icon';
import styles from './SettingsPage.module.scss';

// A row of choices where one is picked
function Segmented<T extends string>(props: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="segmented" role="group" aria-label={props.label}>
      {props.options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={props.value === o.value}
          onClick={() => props.onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

// One labelled setting: text on the left, control on the right
function Row({ title, text, children }: { title: string; text?: string; children: ReactNode }) {
  return (
    <div className={styles.row}>
      <div className={styles.rowText}>
        <h3>{title}</h3>
        {text && <p>{text}</p>}
      </div>
      <div className={styles.control}>{children}</div>
    </div>
  );
}

// Device settings (look, language, units, reminders) and account data (export, delete)
export function SettingsPage() {
  const { t, i18n } = useTranslation();
  const { logout } = useAuth();
  const prefs = usePreferences();
  const [dialog, setDialog] = useState<'data' | 'account' | null>(null);
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);

  // Runs an account action and shows its outcome
  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setMessage(null);
    try {
      await action();
    } catch (e) {
      setMessage({ tone: 'error', text: e instanceof ApiError && e.message ? e.message : t('errors.general') });
    }
    setBusy(false);
  };

  // Builds the PDF from everything the server keeps, and saves it
  const exportData = () =>
    run(async () => {
      const data = await apiFetch<AccountExport>('/account/export');
      await downloadDataReport(data, t, i18n.language, prefs.units);
      setMessage({ tone: 'ok', text: t('settings.exported') });
    });

  // Deletes answers, results and profile, then reloads so every page starts empty
  const deleteData = () =>
    run(async () => {
      await apiFetch('/account/data', { method: 'DELETE' });
      window.location.assign('/');
    });

  // Deletes the account (password needed) and signs out
  const deleteAccount = () =>
    run(async () => {
      await apiFetch('/account/delete', { method: 'POST', body: { password } });
      setDialog(null);
      logout();
    });

  // Closes the dialog and forgets the typed password
  const closeDialog = () => {
    setDialog(null);
    setPassword('');
    setMessage(null);
  };

  return (
    <>
      <PageHeader icon="settings" title={t('settings.title')} intro={t('settings.intro')} />

      <div className={styles.sections}>
        <section className={styles.card} aria-labelledby="look-title">
          <h2 id="look-title" className={styles.heading}>
            {t('settings.appearance')}
          </h2>
          <Row title={t('settings.theme')}>
            <Segmented<ThemeChoice>
              label={t('settings.theme')}
              value={prefs.themeChoice}
              onChange={prefs.setTheme}
              options={[
                { value: 'system', label: t('settings.system') },
                { value: 'light', label: t('settings.light') },
                { value: 'dark', label: t('settings.dark') },
              ]}
            />
          </Row>
          <Row title={t('settings.language')}>
            <LanguageSwitch />
          </Row>
          <Row title={t('settings.units')} text={t('settings.unitsText')}>
            <Segmented<Units>
              label={t('settings.units')}
              value={prefs.units}
              onChange={prefs.setUnits}
              options={[
                { value: 'metric', label: t('settings.metric') },
                { value: 'imperial', label: t('settings.imperial') },
              ]}
            />
          </Row>
        </section>

        <section className={styles.card} aria-labelledby="reminders-title">
          <h2 id="reminders-title" className={styles.heading}>
            {t('settings.reminders')}
          </h2>
          <Row title={t('settings.remindersToggle')} text={t('settings.remindersText')}>
            <label className={styles.switch}>
              <input
                type="checkbox"
                checked={prefs.reminders}
                onChange={(e) => prefs.setReminders(e.target.checked)}
                aria-label={t('settings.remindersToggle')}
              />
              <span aria-hidden="true" />
            </label>
          </Row>
        </section>

        <section className={styles.card} aria-labelledby="data-title">
          <h2 id="data-title" className={styles.heading}>
            {t('settings.data')}
          </h2>
          <Row title={t('settings.export')} text={t('settings.exportText')}>
            <button type="button" className="btn" onClick={exportData} disabled={busy}>
              <Icon name="download" size={16} /> {t('settings.exportButton')}
            </button>
          </Row>
          <Row title={t('settings.deleteData')} text={t('settings.deleteDataText')}>
            <button type="button" className={`btn ${styles.danger}`} onClick={() => setDialog('data')}>
              <Icon name="trash" size={16} /> {t('settings.deleteDataButton')}
            </button>
          </Row>
          <Row title={t('settings.deleteAccount')} text={t('settings.deleteAccountText')}>
            <button type="button" className="btn btn--danger" onClick={() => setDialog('account')}>
              {t('settings.deleteAccountButton')}
            </button>
          </Row>
          {message && !dialog && (
            <p className={message.tone === 'ok' ? styles.ok : styles.error} role="status">
              {message.text}
            </p>
          )}
        </section>
      </div>

      <ConfirmDialog
        open={dialog === 'data'}
        danger
        busy={busy}
        title={t('settings.deleteDataConfirm')}
        confirmLabel={t('settings.deleteDataButton')}
        onConfirm={deleteData}
        onCancel={closeDialog}
      >
        <p>{t('settings.deleteDataBody')}</p>
        {message?.tone === 'error' && <p className={styles.error}>{message.text}</p>}
      </ConfirmDialog>

      <ConfirmDialog
        open={dialog === 'account'}
        danger
        busy={busy}
        canConfirm={password.length > 0}
        title={t('settings.deleteAccountConfirm')}
        confirmLabel={t('settings.deleteAccountButton')}
        onConfirm={deleteAccount}
        onCancel={closeDialog}
      >
        <p>{t('settings.deleteAccountBody')}</p>
        <label className={styles.passwordLabel} htmlFor="delete-password">
          {t('login.password')}
        </label>
        <input
          id="delete-password"
          className="text-input"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {message?.tone === 'error' && <p className={styles.error}>{message.text}</p>}
      </ConfirmDialog>
    </>
  );
}
