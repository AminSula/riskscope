// Every request to the Spring Boot backend goes through apiFetch.
// In development Vite forwards /api to http://localhost:8080 (see vite.config.ts).
import i18n from '../i18n';

const TOKEN_KEY = 'token';

/** The login token (a JWT). The only thing about the user kept in the browser. */
let token: string | null = readToken();

// Reads the saved token on startup
function readToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

// The current token, or null when signed out
export function getToken(): string | null {
  return token;
}

// Saves or forgets the token (and clears cached data from the previous user)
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

// Asks the service worker to drop cached API answers
function clearOfflineCache() {
  navigator.serviceWorker?.controller?.postMessage('clear-api-cache');
}

/** Any answer that isn't 2xx. `message` is the backend's { "message": "..." } when it sent one. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

/** Called on a 401 (token expired, or account deleted): AuthContext signs out. */
let onUnauthorized: () => void = () => {};
// Lets AuthContext decide what a 401 does
export function setUnauthorizedHandler(handler: () => void): void {
  onUnauthorized = handler;
}

interface Options {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  /** Send this token instead of the current one (used by saveInOrder). */
  withToken?: string | null;
}

/** The server answers in English; these are shown in the user's language instead. */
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

// Translates a known server message (unknown ones are shown as they are)
function translateServerMessage(message: string | undefined): string | undefined {
  if (!message) return undefined;
  const key = SERVER_MESSAGES[message];
  return key ? i18n.t(key) : message;
}

// fetch() for our API: adds /api, JSON headers and the token, and turns errors into ApiError
export async function apiFetch<T>(path: string, { method = 'GET', body, withToken = token }: Options = {}): Promise<T> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (withToken) headers.Authorization = `Bearer ${withToken}`;

  let res: Response;
  try {
    res = await fetch(`/api${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  } catch {
    // No answer at all: server not running, or no network
    throw new ApiError(0, i18n.t('errors.network'));
  }

  if (!res.ok) {
    const data = (await res.json().catch(() => null)) as { message?: string } | null;
    // A 401 on login means "wrong password"; anywhere else it means the token is no good.
    // Only sign out if it was the current token: an old save of the previous user must not sign out the next one.
    if (res.status === 401 && !path.startsWith('/auth/') && withToken === token) onUnauthorized();
    throw new ApiError(
      res.status,
      translateServerMessage(data?.message) ?? i18n.t('errors.failed', { status: res.status }),
    );
  }

  // 204 No Content has no body
  return (res.status === 204 ? undefined : await res.json()) as T;
}

// ---- Saving in order ----
// Saves run in the background, one after another, so they reach the server in the order they were made
// (for example two answer saves for the same check, so the newer one wins).
interface Save {
  path: string;
  method: 'POST' | 'PUT';
  body: unknown;
  withToken: string | null;
  done: (value: unknown) => void;
}

let queue: Promise<unknown> = Promise.resolve();

const OFFLINE_KEY = 'offline-saves';
/**
 * Saves that failed because the network was down, retried when it's back. They are also kept in
 * localStorage, so they are sent on the next start even if the tab was closed meanwhile.
 */
let offline: Save[] = readOffline();

// Saves left over from the last visit (their callbacks are gone, so they just get sent)
function readOffline(): Save[] {
  try {
    const stored = JSON.parse(localStorage.getItem(OFFLINE_KEY) ?? '[]') as Omit<Save, 'done'>[];
    // Each stored save gets a callback that does nothing
    return stored.map((s) => ({ ...s, done: () => {} }));
  } catch {
    return [];
  }
}

// Keeps the waiting saves in localStorage (without their callbacks)
function writeOffline() {
  try {
    if (offline.length === 0) localStorage.removeItem(OFFLINE_KEY);
    else
      localStorage.setItem(
        OFFLINE_KEY,
        // Only the parts needed to send it again
        JSON.stringify(offline.map(({ path, method, body, withToken }) => ({ path, method, body, withToken }))),
      );
  } catch {
    // storage full or disabled: the saves still wait in memory
  }
}

// Sends one save; keeps it for later if there's no network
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

// Queues a save. Resolves with the server's answer (undefined if it failed)
export function saveInOrder<T = unknown>(path: string, method: 'POST' | 'PUT', body: unknown): Promise<T | undefined> {
  // The token is read now, so a save made just before logout still goes out as that user
  const withToken = token;
  return new Promise((resolve) => {
    const save: Save = { path, method, body, withToken, done: resolve as (value: unknown) => void };
    queue = queue.then(() => send(save));
  });
}

// Sends the saves that failed, in their original order
function flushOffline() {
  const retry = offline;
  offline = [];
  writeOffline();
  for (const save of retry) queue = queue.then(() => send(save));
}

// Back online: send what waited
window.addEventListener('online', flushOffline);
// Saves left from the last visit go out as soon as the app starts (if online)
if (offline.length > 0 && navigator.onLine) flushOffline();
