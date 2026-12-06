// Builds the "Download your data" PDF: profile, latest results, answers and every saved result
import type { TFunction } from 'i18next';
import type { UserProfile } from '../models/user-profile';
import { bmiOf } from '../models/user-profile';
import type { AssessmentForm, GaugeTier } from '../models/assessment';
import type { HistoryEntry } from '../models/results-log';
import { ALL_PROFILE_FIELDS } from '../models/profile-field';
import { ASSESSMENTS } from '../assessments';
import { savedResult, visibleNumberFields, visibleQuestions } from './assessment';
import { bmiCategory } from './bmi';
import { formatDate } from './date';
import { trendOf } from './trend';
import type { Units } from './units';
import { withFacts } from './facts';
import { formatMeasure, numberPrompt, optionLabel, profileValue, questionPrompt } from '../i18n/texts';

/** What GET /api/account/export sends back. */
export interface AccountExport {
  exportedAt: string;
  username: string;
  accountCreatedAt: string;
  profile: UserProfile;
  answers: Record<string, { answers: AssessmentForm; calculated: boolean }>;
  results: HistoryEntry[];
}

// Colours of the result bands in the PDF (always the light theme's)
const TIER_RGB: Record<GaugeTier, [number, number, number]> = {
  low: [21, 128, 61],
  moderate: [180, 83, 9],
  high: [185, 28, 28],
};
const BRAND: [number, number, number] = [15, 118, 110];
const INK: [number, number, number] = [24, 24, 27];
const MUTED: [number, number, number] = [97, 97, 107];

// The PDF's built-in font only knows Western European letters (ë and ç are fine), so curly quotes, dashes and primes become plain ones
function plain(text: string): string {
  return text
    .replace(/[‘’′]/g, "'")
    .replace(/[“”″]/g, '"')
    .replace(/[–—]/g, '-')
    .replace(/…/g, '...')
    .replace(/[^\u0000-ÿ]/g, '');
}

// Makes the PDF and starts the download
export async function downloadDataReport(data: AccountExport, t: TFunction, lang: string, units: Units) {
  // Loaded only when needed, so the app itself stays small
  const [{ jsPDF }, { autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')]);
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const margin = 16;
  const width = doc.internal.pageSize.getWidth();
  let y = margin;

  // The y position right under the last table
  const afterTable = () => (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY;
  // Starts a new page when less than `space` mm is left
  const room = (space: number) => {
    if (y + space > doc.internal.pageSize.getHeight() - margin) {
      doc.addPage();
      y = margin;
    }
  };
  // A section heading
  const heading = (text: string, size = 13) => {
    room(18);
    doc
      .setFont('helvetica', 'bold')
      .setFontSize(size)
      .setTextColor(...INK);
    doc.text(plain(text), margin, y);
    y += 6;
  };
  // A table with the app's look
  const table = (head: string[] | null, body: string[][], colour?: (row: number) => GaugeTier | null) => {
    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      head: head ? [head.map(plain)] : undefined,
      body: body.map((r) => r.map(plain)),
      theme: 'grid',
      styles: { font: 'helvetica', fontSize: 9, cellPadding: 2.2, textColor: INK, lineColor: [228, 228, 231] },
      headStyles: { fillColor: [244, 244, 245], textColor: MUTED, fontStyle: 'bold' },
      columnStyles: head ? {} : { 0: { cellWidth: 80, textColor: MUTED } },
      didParseCell: (cell) => {
        // Colours the result column by its band
        const tier = colour && cell.section === 'body' && cell.column.index === 1 ? colour(cell.row.index) : null;
        if (tier) {
          cell.cell.styles.textColor = TIER_RGB[tier];
          cell.cell.styles.fontStyle = 'bold';
        }
      },
    });
    y = afterTable() + 8;
  };

  // ---- Title ----
  doc.setFillColor(...BRAND).roundedRect(margin, y - 5, 7, 7, 1.5, 1.5, 'F');
  doc
    .setFont('helvetica', 'bold')
    .setFontSize(16)
    .setTextColor(...INK)
    .text('RiskScope', margin + 10, y + 0.5);
  y += 12;
  doc.setFontSize(20).text(plain(t('report.title')), margin, y);
  y += 7;
  doc
    .setFont('helvetica', 'normal')
    .setFontSize(10)
    .setTextColor(...MUTED);
  doc.text(
    plain(
      `${data.username} · ${t('report.created', { date: formatDate(data.accountCreatedAt, lang) })} · ${t('report.exported', { date: formatDate(data.exportedAt, lang, true) })}`,
    ),
    margin,
    y,
  );
  y += 10;

  // ---- Profile ----
  heading(t('report.profile'));
  const profile = data.profile;
  const bmi = bmiOf(profile);
  const bmiCat = bmiCategory(bmi);
  table(null, [
    ...ALL_PROFILE_FIELDS.map((f) => [t(`profile.fields.${f}.prompt`), profileValue(t, f, profile, units) ?? '-']),
    [t('bmi.label'), bmi ? `${bmi}${bmiCat ? ` (${t(`bmi.${bmiCat.key}`)})` : ''}` : '-'],
  ]);

  // Results per check, oldest first
  const byCheck = ASSESSMENTS.map((config) => ({
    config,
    results: data.results.filter((r) => r.key === config.key).sort((a, b) => a.at.localeCompare(b.at)),
  }));
  const taken = byCheck.filter((c) => c.results.length > 0);
  // A result's band name in the current language
  const tierName = (key: string, r: HistoryEntry) =>
    t(`assess.${key}.tiers.${r.tierKey}`, { defaultValue: r.tierLabel });

  // ---- Latest results ----
  heading(t('report.latest'));
  if (taken.length === 0) {
    doc
      .setFont('helvetica', 'normal')
      .setFontSize(10)
      .setTextColor(...MUTED)
      .text(plain(t('report.none')), margin, y);
    y += 10;
  } else {
    table(
      [t('report.check'), t('report.result'), t('report.points'), t('report.date'), t('report.trend')],
      taken.map(({ config, results }) => {
        const last = results[results.length - 1];
        const { trend, change } = trendOf(results.map((r) => r.total));
        return [
          t(`assess.${config.key}.name`),
          tierName(config.key, last),
          `${last.total} / ${config.maxScore}`,
          formatDate(last.at, lang),
          t(`trend.${trend}`, { count: Math.abs(change) }),
        ];
      }),
      (row) => {
        const { config, results } = taken[row];
        return savedResult(config, results[results.length - 1])!.tier.gaugeTier;
      },
    );
  }

  // ---- Each check: answers and every result ----
  for (const { config, results } of byCheck) {
    const saved = data.answers[config.key];
    if (!saved && results.length === 0) continue;
    heading(t(`assess.${config.key}.name`), 12);

    if (saved) {
      const form = withFacts(config, { ...config.defaultForm, ...saved.answers }, profile);
      const rows = [
        ...visibleQuestions(config, form, profile).map((q) => [
          questionPrompt(t, config.key, q, form, profile),
          form[q.field] ? optionLabel(t, config.key, q.field, String(form[q.field])) : '-',
        ]),
        ...visibleNumberFields(config, form, profile).map((nf) => {
          const v = form[nf.field];
          return [
            numberPrompt(t, config.key, nf),
            typeof v === 'number' ? (nf.measure ? formatMeasure(t, v, nf.measure, units) : String(v)) : '-',
          ];
        }),
      ];
      if (rows.length) table(null, rows);
    }

    if (results.length) {
      const newestFirst = [...results].reverse();
      table(
        [t('report.date'), t('report.result'), t('report.points')],
        newestFirst.map((r) => [
          formatDate(r.at, lang, true),
          tierName(config.key, r),
          `${r.total} / ${config.maxScore}`,
        ]),
        // The colour of the band saved with each result, like its label
        (row) => savedResult(config, newestFirst[row])!.tier.gaugeTier,
      );
    }
  }

  // ---- Note and page numbers ----
  room(16);
  doc
    .setFont('helvetica', 'italic')
    .setFontSize(8.5)
    .setTextColor(...MUTED);
  doc.text(doc.splitTextToSize(plain(t('report.disclaimer')), width - margin * 2), margin, y);
  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc
      .setFont('helvetica', 'normal')
      .setFontSize(8)
      .setTextColor(...MUTED);
    doc.text(plain(t('report.page', { page: i, pages })), width - margin, doc.internal.pageSize.getHeight() - 8, {
      align: 'right',
    });
  }

  doc.save(`riskscope-${data.username}-${data.exportedAt.slice(0, 10)}.pdf`);
}
