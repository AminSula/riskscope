// Small localStorage helpers, used only for device settings (theme, language, units, reminders)

// Reads a saved value, or the fallback if there is none
export function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

// Saves a value (ignored when storage is full or disabled)
export function saveJSON(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage full / disabled
  }
}
