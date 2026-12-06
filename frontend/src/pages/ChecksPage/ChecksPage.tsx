import { useTranslation } from 'react-i18next';
import { ASSESSMENTS_BY_KEY, CHECK_GROUPS } from '../../assessments';
import { useSavedResults } from '../../hooks/useSavedResults';
import { useDueChecks } from '../../hooks/useDueChecks';
import { PageHeader } from '../../components/PageHeader';
import { CheckList, CheckRow } from '../../components/CheckRow';
import styles from './ChecksPage.module.scss';

// Every check in one place, in two groups: long-term risks and everyday health
export function ChecksPage() {
  const { t } = useTranslation();
  const results = useSavedResults();
  const due = new Set(useDueChecks().map((d) => d.config.key));

  return (
    <>
      <PageHeader icon="grid" title={t('checks.title')} intro={t('checks.intro')} />
      {CHECK_GROUPS.map((group) => {
        const done = group.checks.filter((k) => results[k]?.result).length;
        return (
          <section key={group.key} className={styles.group} aria-labelledby={`group-${group.key}`}>
            <div className={styles.groupHead}>
              <div>
                <h2 id={`group-${group.key}`}>{t(`checks.groups.${group.key}.title`)}</h2>
                <p>{t(`checks.groups.${group.key}.body`)}</p>
              </div>
              <span className={styles.count}>{t('checks.done', { done, total: group.checks.length })}</span>
            </div>
            <CheckList columns={group.checks.length === 3 ? 3 : 2}>
              {group.checks.map((key) => (
                <li key={key}>
                  <CheckRow config={ASSESSMENTS_BY_KEY[key]} due={due.has(key)} tile />
                </li>
              ))}
            </CheckList>
          </section>
        );
      })}
    </>
  );
}
