import { useTranslation } from 'react-i18next';
import type { AssessmentEngine } from '../../hooks/useAssessment';
import { useAuth } from '../../context/AuthContext';
import { usePreferences } from '../../context/PreferencesContext';
import { visibleNumberFields, visibleQuestions } from '../../utils/assessment';
import { tipsFor } from '../../utils/tips';
import { formatDate } from '../../utils/date';
import { bmiCategory } from '../../utils/bmi';
import { bmiOf } from '../../models/user-profile';
import { formatMeasure, numberPrompt, optionLabel, profileValue, questionPrompt } from '../../i18n/texts';
import { Logo } from '../Logo';
import { AdviceView, Disclaimer, TipList } from '../ResultPanel/ResultPanel';
import styles from './PrintReport.module.scss';

// A one-page report of a check, only visible when printing (or saving as PDF)
export function PrintReport({ engine }: { engine: AssessmentEngine }) {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const { units } = usePreferences();
  const { config, form, profile, total, tierLabel, latest } = engine;
  const bmi = bmiOf(profile);
  const bmiCat = bmiCategory(bmi);

  // Every answer as [question, answer] rows: profile first, then the check's own questions
  const rows: [string, string][] = [
    ...config.profileFields.map((f): [string, string] => [
      t(`profile.fields.${f}.prompt`),
      profileValue(t, f, profile, units) ?? '–',
    ]),
    ...(config.profileFields.includes('weight-height') && bmi
      ? [[t('bmi.label'), `${bmi}${bmiCat ? ` (${t(`bmi.${bmiCat.key}`)})` : ''}`] as [string, string]]
      : []),
    ...visibleQuestions(config, form, profile).map((q): [string, string] => [
      questionPrompt(t, config.key, q, form, profile),
      form[q.field] ? optionLabel(t, config.key, q.field, String(form[q.field])) : '–',
    ]),
    ...visibleNumberFields(config, form, profile).map((nf): [string, string] => {
      const v = form[nf.field];
      return [
        numberPrompt(t, config.key, nf),
        typeof v === 'number' ? (nf.measure ? formatMeasure(t, v, nf.measure, units) : String(v)) : '–',
      ];
    }),
  ];

  return (
    <article className={`print-only ${styles.report}`}>
      <header className={styles.head}>
        <Logo size={22} />
        <span>
          {user?.username} · {formatDate(latest?.at ?? new Date().toISOString(), i18n.language, true)}
        </span>
      </header>

      <h1>{t(`assess.${config.key}.heading`)}</h1>
      <p className={styles.score}>
        <strong>{tierLabel}</strong> · {t('result.pointsOf', { total, max: config.maxScore })}
      </p>

      <h2>{t('print.advice')}</h2>
      <div className={styles.advice}>
        <AdviceView engine={engine} />
      </div>

      <TipList tips={tipsFor(config, form, profile)} />

      <h2>{t('print.answers')}</h2>
      <table className={styles.answers}>
        <tbody>
          {rows.map(([q, a]) => (
            <tr key={q}>
              <th scope="row">{q}</th>
              <td>{a}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <Disclaimer check={config.key} hasFootnote={config.hasFootnote} />
    </article>
  );
}
