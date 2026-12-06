import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { UserProfileProvider } from '../context/UserProfileContext';
import { AssessmentAnswersProvider } from '../context/AssessmentAnswersContext';
import { ResultsLogProvider, useResultsLog } from '../context/ResultsLogContext';
import { ASSESSMENTS_BY_KEY } from '../assessments';
import { defaultProfile } from '../models/user-profile';
import { useAssessment } from './useAssessment';

const cold = ASSESSMENTS_BY_KEY.cold;
/** The answers the saved result was based on (14 points: moderate). */
const THEN = { duration: '3-7', nasal: 'moderate', cough: 'moderate', fatigue: 'moderate', fever: 'low' };
/** Today's answers, changed after the result was saved. */
const NOW = { ...THEN, fever: 'high' };

/** One request the fake server received. */
interface Call {
  method: string;
  path: string;
  body: unknown;
}

// A fake backend: answers the three loads, and records every save. `failPosts` refuses that many result saves.
function fakeServer({ results = {}, answers = {}, failPosts = 0 } = {}) {
  const calls: Call[] = [];
  let toFail = failPosts;
  // Answers one request like the Spring Boot backend would
  const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
    const path = url.replace('/api', '');
    const method = init?.method ?? 'GET';
    const body = init?.body ? JSON.parse(String(init.body)) : undefined;
    calls.push({ method, path, body });
    // A JSON answer with a status
    const json = (status: number, data: unknown) => new Response(JSON.stringify(data), { status });
    if (method === 'GET' && path === '/profile') return json(200, { ...defaultProfile, gender: 'male' });
    if (method === 'GET' && path === '/answers') return json(200, answers);
    if (method === 'GET' && path === '/results') return json(200, results);
    if (method === 'POST' && path.startsWith('/results/')) {
      if (toFail-- > 0) return json(500, { message: 'Something went wrong on the server.' });
      return json(201, { ...body, id: 99, at: new Date().toISOString() });
    }
    return json(200, body ?? {});
  });
  vi.stubGlobal('fetch', fetchMock);
  return calls;
}

// The providers a check page has around it
function wrapper({ children }: { children: ReactNode }) {
  return (
    <UserProfileProvider>
      <AssessmentAnswersProvider>
        <ResultsLogProvider>{children}</ResultsLogProvider>
      </AssessmentAnswersProvider>
    </UserProfileProvider>
  );
}

// Renders the cold check's engine and waits until everything has loaded
async function renderCold() {
  const hook = renderHook(() => useAssessment(cold), { wrapper });
  await waitFor(() => expect(hook.result.current).toBeTruthy());
  return hook;
}

/** A saved cold result with its snapshot. */
const savedLog = {
  cold: {
    latest: { id: 1, total: 14, tierKey: 'moderate', tierLabel: 'Moderate', at: '2026-12-01T10:00:00Z', answers: THEN },
    history: [],
  },
};

describe('useAssessment', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('shows a saved result with the answers it was based on, not today’s', async () => {
    fakeServer({ results: savedLog, answers: { cold: { answers: NOW, calculated: true } } });
    const { result } = await renderCold();
    expect(result.current.hasCalculated).toBe(true);
    expect(result.current.total).toBe(14);
    expect(result.current.form.fever).toBe('low');
  });

  it('Take again saves nothing, and Back to my result shows the result again', async () => {
    const calls = fakeServer({ results: savedLog, answers: { cold: { answers: THEN, calculated: true } } });
    const { result } = await renderCold();

    act(() => result.current.takeAgain());
    expect(result.current.hasCalculated).toBe(false);
    // The questions now show today's answers
    expect(result.current.form.fever).toBe('low');

    await new Promise((r) => setTimeout(r, 700)); // longer than the auto-save delay
    expect(calls.filter((c) => c.method !== 'GET')).toEqual([]);

    act(() => result.current.backToResult());
    expect(result.current.hasCalculated).toBe(true);
  });

  it('See my result saves the score with the answers and profile behind it', async () => {
    const calls = fakeServer({ answers: { cold: { answers: NOW, calculated: false } } });
    const { result } = await renderCold();
    expect(result.current.allFilled).toBe(true);

    act(() => result.current.calculate());

    await waitFor(() => expect(calls.some((c) => c.method === 'POST')).toBe(true));
    const post = calls.find((c) => c.method === 'POST')!;
    expect(post.path).toBe('/results/cold');
    expect(post.body).toMatchObject({ total: result.current.total, answers: NOW, profile: { gender: 'male' } });
    expect(result.current.hasCalculated).toBe(true);
  });

  it('marks a result the server refused, and Try again sends it once more', async () => {
    const calls = fakeServer({ answers: { cold: { answers: NOW, calculated: false } }, failPosts: 1 });
    vi.spyOn(console, 'error').mockImplementation(() => {});
    // The engine and the results log together, like the result page uses them
    const { result } = renderHook(() => ({ engine: useAssessment(cold), log: useResultsLog() }), { wrapper });
    await waitFor(() => expect(result.current).toBeTruthy());

    act(() => result.current.engine.calculate());
    await waitFor(() => expect(result.current.engine.latest?.failed).toBe(true));

    act(() => result.current.log.retry('cold'));
    await waitFor(() => expect(result.current.engine.latest?.id).toBe(99));
    expect(result.current.engine.latest?.failed).toBe(false);
    expect(calls.filter((c) => c.method === 'POST')).toHaveLength(2);
  });
});
