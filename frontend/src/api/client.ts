import i18n from '../i18n';

const TOKEN_KEY = 'token';

let token: string | null = readToken();

function readToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function getToken(): string | null {
  return token;
}

export function setToken(next: string | null): void {
  if (next !== token) clearOfflineCache();
  token = next;
  try {
    if (next) localStorage.setItem(TOKEN_KEY, next);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // storage disabled: the token then only lasts until the page reloads
  }
}

function clearOfflineCache() {
  navigator.serviceWorker?.controller?.postMessage('clear-api-cache');
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

let onUnauthorized: () => void = () => {};
export function setUnauthorizedHandler(handler: () => void): void {
  onUnauthorized = handler;
}

interface Options {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  withToken?: string | null;
}

const SERVER_MESSAGES: Record<string, string> = {
  'Invalid username or password.': 'errors.invalidLogin',
  'Username already exists.': 'errors.usernameTaken',
  'Enter username and password.': 'errors.enterBoth',
  'Enter username and password to create an account.': 'errors.enterBoth',
  'Username can be at most 50 characters.': 'errors.usernameLong',
  'Password must be at least 6 characters.': 'errors.passwordShort',
  'Wrong password.': 'errors.wrongPassword',
  'Password is too long.': 'errors.passwordLong',
  'Enter your password.': 'errors.enterPassword',
  'Account not found.': 'errors.accountGone',
  'Not found.': 'errors.notFound',
  'Result not found.': 'errors.notFound',
  'Something went wrong on the server.': 'errors.general',
  'Invalid request.': 'errors.invalid',
  'Invalid request body.': 'errors.invalid',
  'Invalid result.': 'errors.invalid',
  'Unknown assessment.': 'errors.invalid',
  'Unknown gender.': 'errors.invalid',
  'Unknown smoking status.': 'errors.invalid',
  'Too many saved answers.': 'errors.invalid',
};

function translateServerMessage(message: string | undefined): string | undefined {
  if (!message) return undefined;
  const key = SERVER_MESSAGES[message];
  return key ? i18n.t(key) : message;
}

// fetch() for our API: adds the token and turns errors into ApiError
export async function apiFetch<T>(path: string, { method = 'GET', body, withToken = token }: Options = {}): Promise<T> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (withToken) headers.Authorization = `Bearer ${withToken}`;

  let res: Response;
  try {
    res = await fetch(`/api${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  } catch {
    throw new ApiError(0, i18n.t('errors.network'));
  }

  if (!res.ok) {
    const data = (await res.json().catch(() => null)) as { message?: string } | null;
    // Only sign out if the current token got the 401 (not a login, not an old save)
    if (res.status === 401 && !path.startsWith('/auth/') && withToken === token) onUnauthorized();
    throw new ApiError(
      res.status,
      translateServerMessage(data?.message) ?? i18n.t('errors.failed', { status: res.status }),
    );
  }

  return (res.status === 204 ? undefined : await res.json()) as T;
}

// Saves are sent one after another, so they reach the server in order
interface Save {
  path: string;
  method: 'POST' | 'PUT';
  body: unknown;
  withToken: string | null;
  done: (value: unknown) => void;
}

let queue: Promise<unknown> = Promise.resolve();

const OFFLINE_KEY = 'offline-saves';
// Saves that failed offline: kept in localStorage and retried when back online
let offline: Save[] = readOffline();

function readOffline(): Save[] {
  try {
    const stored = JSON.parse(localStorage.getItem(OFFLINE_KEY) ?? '[]') as Omit<Save, 'done'>[];
    return stored.map((s) => ({ ...s, done: () => {} }));
  } catch {
    return [];
  }
}

function writeOffline() {
  try {
    if (offline.length === 0) localStorage.removeItem(OFFLINE_KEY);
    else
      localStorage.setItem(
        OFFLINE_KEY,
        JSON.stringify(offline.map(({ path, method, body, withToken }) => ({ path, method, body, withToken }))),
      );
  } catch {
    // storage full or disabled: the saves still wait in memory
  }
}

async function send(save: Save) {
  try {
    save.done(await apiFetch(save.path, { method: save.method, body: save.body, withToken: save.withToken }));
  } catch (e) {
    if (e instanceof ApiError && e.status === 0) {
      offline.push(save);
      writeOffline();
    } else {
      console.error(`Saving ${save.path} failed:`, e);
      save.done(undefined);
    }
  }
}

export function saveInOrder<T = unknown>(path: string, method: 'POST' | 'PUT', body: unknown): Promise<T | undefined> {
  // The token is read now, so a save made just before logout still goes out as that user
  const withToken = token;
  return new Promise((resolve) => {
    const save: Save = { path, method, body, withToken, done: resolve as (value: unknown) => void };
    queue = queue.then(() => send(save));
  });
}

function flushOffline() {
  const retry = offline;
  offline = [];
  writeOffline();
  for (const save of retry) queue = queue.then(() => send(save));
}

window.addEventListener('online', flushOffline);
if (offline.length > 0 && navigator.onLine) flushOffline();
