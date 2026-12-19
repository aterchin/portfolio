export interface RecentNote {
  slug: string;
  viewedAt: number;
}

export const RECENT_NOTES_STORAGE_KEY = "portfolio-recent-notes";
export const RECENT_NOTES_EVENT = "portfolio-recent-notes";
export const MAX_RECENT_NOTES = 6;

const EMPTY_RECENT_NOTES: RecentNote[] = [];

// useSyncExternalStore requires getSnapshot to return a cached value when the
// store has not changed. Parsing localStorage on every call would allocate a
// new array and retrigger renders.
let cachedRaw: string | null | undefined = undefined;
let cachedNotes: RecentNote[] = EMPTY_RECENT_NOTES;

function isRecentNote(value: unknown): value is RecentNote {
  if (typeof value !== "object" || value === null) return false;
  const record = value as Record<string, unknown>;
  return typeof record.slug === "string" && typeof record.viewedAt === "number";
}

export function parseRecentNotes(raw: string | null): RecentNote[] {
  if (!raw) return EMPTY_RECENT_NOTES;

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY_RECENT_NOTES;

    const notes = parsed.filter(isRecentNote).slice(0, MAX_RECENT_NOTES);
    return notes.length > 0 ? notes : EMPTY_RECENT_NOTES;
  } catch {
    return EMPTY_RECENT_NOTES;
  }
}

function readRawRecentNotes(): string | null {
  try {
    return window.localStorage.getItem(RECENT_NOTES_STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeRecentNotes(notes: RecentNote[]): void {
  const raw = JSON.stringify(notes);
  try {
    window.localStorage.setItem(RECENT_NOTES_STORAGE_KEY, raw);
  } catch {
    return;
  }

  cachedRaw = raw;
  cachedNotes = notes.length > 0 ? notes : EMPTY_RECENT_NOTES;
  window.dispatchEvent(new Event(RECENT_NOTES_EVENT));
}

export function recordRecentNote(slug: string): void {
  const current = parseRecentNotes(readRawRecentNotes());
  const next: RecentNote[] = [
    { slug, viewedAt: Date.now() },
    ...current.filter((item) => item.slug !== slug),
  ].slice(0, MAX_RECENT_NOTES);

  writeRecentNotes(next);
}

export function subscribeRecentNotes(onStoreChange: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key === RECENT_NOTES_STORAGE_KEY || event.key === null) {
      onStoreChange();
    }
  };

  window.addEventListener("storage", onStorage);
  window.addEventListener(RECENT_NOTES_EVENT, onStoreChange);

  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(RECENT_NOTES_EVENT, onStoreChange);
  };
}

export function getRecentNotesSnapshot(): RecentNote[] {
  const raw = readRawRecentNotes();
  if (raw === cachedRaw) return cachedNotes;

  cachedRaw = raw;
  cachedNotes = parseRecentNotes(raw);
  return cachedNotes;
}

export function getRecentNotesServerSnapshot(): RecentNote[] {
  return EMPTY_RECENT_NOTES;
}
