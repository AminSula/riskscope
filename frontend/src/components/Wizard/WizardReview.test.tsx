import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PreferencesProvider } from '../../context/PreferencesContext';
import { UserProfileProvider } from '../../context/UserProfileContext';
import { AssessmentAnswersProvider } from '../../context/AssessmentAnswersContext';
import { ResultsLogProvider } from '../../context/ResultsLogContext';
import { ASSESSMENTS_BY_KEY } from '../../assessments';
import { defaultProfile } from '../../models/user-profile';
import { useAssessment } from '../../hooks/useAssessment';
import { Wizard } from './Wizard';

const cold = ASSESSMENTS_BY_KEY.cold;
/** The answers of the saved result. */
const THEN = { duration: '3-7', nasal: 'moderate', cough: 'moderate', fatigue: 'moderate', fever: 'low' };

/** The result saves the fake server received. */
const posts: unknown[] = [];

// A fake backend with one saved cold result; it records every result save
function fakeServer() {
  posts.length = 0;
  // Answers one request like the Spring Boot backend would
  const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
    const path = url.replace('/api', '');
    const method = init?.method ?? 'GET';
    const body = init?.body ? JSON.parse(String(init.body)) : undefined;
    // A JSON answer with status 200
    const json = (data: unknown) => new Response(JSON.stringify(data), { status: 200 });
    if (method === 'GET' && path === '/profile') return json({ ...defaultProfile, gender: 'male', age: 40 });
    if (method === 'GET' && path === '/answers') return json({ cold: { answers: THEN, calculated: true } });
    if (method === 'GET' && path === '/results')
      return json({
        cold: {
          latest: { id: 1, total: 14, tierKey: 'moderate', tierLabel: 'Moderate', at: '2026-12-01T10:00:00Z' },
          history: [],
        },
      });
    if (method === 'POST' && path.startsWith('/results/')) {
      posts.push(body);
      return new Response(JSON.stringify({ ...body, id: 2, at: new Date().toISOString() }), { status: 201 });
    }
    return json(body ?? {});
  });
  vi.stubGlobal('fetch', fetchMock);
}

// The check page in short: the saved result is a "Take again" button, then the wizard
function Page() {
  const engine = useAssessment(cold);
  if (engine.hasCalculated)
    return (
      <button type="button" onClick={engine.takeAgain}>
        Take again
      </button>
    );
  return <Wizard engine={engine} />;
}

// Renders the page with the providers it needs
function renderPage() {
  render(
    <PreferencesProvider>
      <UserProfileProvider>
        <AssessmentAnswersProvider>
          <ResultsLogProvider>
            <Page />
          </ResultsLogProvider>
        </AssessmentAnswersProvider>
      </UserProfileProvider>
    </PreferencesProvider>,
  );
}

describe('Take again review', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('opens on the review, changes one answer in place and saves a new result', async () => {
    fakeServer();
    renderPage();
    await userEvent.click(await screen.findByRole('button', { name: 'Take again' }));

    // Straight to the review: no intro, every answer listed
    expect(screen.getByRole('heading', { name: 'Take the check again' })).toBeInTheDocument();
    const fever = screen.getByRole('button', { name: /Have you had a fever\?/ });

    // Edit opens the answers under the row; Save stays off until the answer changes
    await userEvent.click(fever);
    expect(fever).toHaveAttribute('aria-expanded', 'true');
    const row = fever.closest('li')!;
    const save = within(row).getByRole('button', { name: 'Save' });
    expect(save).toBeDisabled();
    await userEvent.click(within(row).getByRole('button', { name: /Moderate or high fever/ }));
    await userEvent.click(save);

    // The row closes, shows the new answer and is marked as changed
    expect(fever).toHaveAttribute('aria-expanded', 'false');
    expect(fever).toHaveTextContent('Moderate or high fever');
    expect(fever).toHaveTextContent('Changed');

    await userEvent.click(screen.getByRole('button', { name: 'See my result' }));
    expect(posts).toHaveLength(1);
    expect(posts[0]).toMatchObject({ answers: { fever: 'high' } });
  });

  it('Cancel drops the draft and keeps the saved answer', async () => {
    fakeServer();
    renderPage();
    await userEvent.click(await screen.findByRole('button', { name: 'Take again' }));
    const fever = screen.getByRole('button', { name: /Have you had a fever\?/ });
    await userEvent.click(fever);
    const row = fever.closest('li')!;
    await userEvent.click(within(row).getByRole('button', { name: /No fever/ }));
    await userEvent.click(within(row).getByRole('button', { name: 'Cancel' }));
    expect(fever).toHaveTextContent('Low fever');
    expect(fever).not.toHaveTextContent('Changed');
  });
});
