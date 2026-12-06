// Small localStorage helpers. Angular: every service had its own try/catch load/save —
// they're shared here instead.

export function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function saveJSON(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage full / disabled — ignore, same as the Angular app
  }
}

// FIX vs Angular: the Angular app stored the profile, results and answers under global keys
// ('userProfile', 'diabetesForm', ...), so every account on the same browser saw the previous
// user's data. Everything per-user now lives under a key that includes the username.
export function userKey(username: string, name: string): string {
  return `beri:${username}:${name}`;
}
