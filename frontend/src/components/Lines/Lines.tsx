import { useTranslation } from 'react-i18next';

interface LinesProps {
  k: string;
  ordered?: boolean;
  extra?: string[];
}

export function Lines({ k, ordered = false, extra = [] }: LinesProps) {
  const { t } = useTranslation();
  const value = t(k, { returnObjects: true }) as string | string[];
  if (typeof value === 'string' && extra.length === 0) return <p>{value}</p>;
  const lines = [...(Array.isArray(value) ? value : [value]), ...extra];
  const List = ordered ? 'ol' : 'ul';
  return (
    <List>
      {lines.map((line) => (
        <li key={line}>{line}</li>
      ))}
    </List>
  );
}
