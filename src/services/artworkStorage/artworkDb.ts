import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { ArtworkRecord, RegionColorMap } from '../../types';

const DB_NAME = 'little-color-world-db';
const DB_VERSION = 1;
const STORE_NAME = 'artworks';
export const ARTWORK_SCHEMA_VERSION = 1;

interface LittleColorWorldSchema extends DBSchema {
  artworks: {
    key: string;
    value: ArtworkRecord;
    indexes: { 'by-updated': number };
  };
}

let dbPromise: Promise<IDBPDatabase<LittleColorWorldSchema>> | null = null;

function getDb(): Promise<IDBPDatabase<LittleColorWorldSchema>> {
  if (!dbPromise) {
    dbPromise = openDB<LittleColorWorldSchema>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
          store.createIndex('by-updated', 'updatedAt');
        }
      },
    });
  }
  return dbPromise;
}

export function resetDbConnectionForTests(): void {
  dbPromise = null;
}

function isValidArtworkRecord(value: unknown): value is ArtworkRecord {
  if (!value || typeof value !== 'object') return false;
  const record = value as Partial<ArtworkRecord>;
  return (
    typeof record.id === 'string' &&
    record.id.length > 0 &&
    typeof record.illustrationId === 'string' &&
    record.illustrationId.length > 0 &&
    typeof record.title === 'string' &&
    typeof record.regionColors === 'object' &&
    record.regionColors !== null &&
    typeof record.createdAt === 'number' &&
    typeof record.updatedAt === 'number'
  );
}

export function generateArtworkId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `art-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export async function listArtworks(): Promise<ArtworkRecord[]> {
  try {
    const db = await getDb();
    const records = await db.getAllFromIndex(STORE_NAME, 'by-updated');
    return records.filter(isValidArtworkRecord).reverse();
  } catch (error) {
    if (import.meta.env.DEV) {
      console.error('[artworkDb] Failed to list artworks:', error);
    }
    throw new Error('We could not open your saved pictures right now.');
  }
}

export async function getArtwork(id: string): Promise<ArtworkRecord | undefined> {
  try {
    const db = await getDb();
    const record = await db.get(STORE_NAME, id);
    if (!isValidArtworkRecord(record)) {
      return undefined;
    }
    return record;
  } catch (error) {
    if (import.meta.env.DEV) {
      console.error('[artworkDb] Failed to load artwork:', error);
    }
    throw new Error('We could not open that saved picture.');
  }
}

export interface SaveArtworkInput {
  id?: string;
  illustrationId: string;
  title: string;
  regionColors: RegionColorMap;
  previewBlob?: Blob;
}

export async function saveArtwork(input: SaveArtworkInput): Promise<ArtworkRecord> {
  try {
    const db = await getDb();
    const now = Date.now();
    const existing = input.id ? await db.get(STORE_NAME, input.id) : undefined;

    const record: ArtworkRecord = {
      id: existing?.id ?? input.id ?? generateArtworkId(),
      illustrationId: input.illustrationId,
      title: input.title,
      regionColors: { ...input.regionColors },
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
      previewBlob: input.previewBlob ?? existing?.previewBlob,
      schemaVersion: ARTWORK_SCHEMA_VERSION,
    };

    await db.put(STORE_NAME, record);
    return record;
  } catch (error) {
    if (import.meta.env.DEV) {
      console.error('[artworkDb] Failed to save artwork:', error);
    }
    throw new Error('We could not save this picture on this device. Please try again.');
  }
}

export async function deleteArtwork(id: string): Promise<void> {
  try {
    const db = await getDb();
    await db.delete(STORE_NAME, id);
  } catch (error) {
    if (import.meta.env.DEV) {
      console.error('[artworkDb] Failed to delete artwork:', error);
    }
    throw new Error('We could not remove this picture right now. Please try again.');
  }
}

export async function clearAllArtworks(): Promise<void> {
  try {
    const db = await getDb();
    await db.clear(STORE_NAME);
  } catch (error) {
    if (import.meta.env.DEV) {
      console.error('[artworkDb] Failed to clear artworks:', error);
    }
    throw new Error('We could not clear saved artwork right now.');
  }
}

// Lightweight draft storage so children never lose unsaved coloring when navigating
const DRAFT_PREFIX = 'lcw_draft_v1:';
const RECENT_KEY = 'lcw_recent_illustrations_v1';

export function saveDraft(key: string, regionColors: RegionColorMap): void {
  try {
    localStorage.setItem(`${DRAFT_PREFIX}${key}`, JSON.stringify(regionColors));
  } catch {
    // Ignore storage quota errors for transient drafts
  }
}

export function loadDraft(key: string): RegionColorMap | undefined {
  try {
    const raw = localStorage.getItem(`${DRAFT_PREFIX}${key}`);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      return parsed as RegionColorMap;
    }
  } catch {
    // Ignore malformed draft
  }
  return undefined;
}

export function clearDraft(key: string): void {
  try {
    localStorage.removeItem(`${DRAFT_PREFIX}${key}`);
  } catch {
    // Ignore
  }
}

export function recordRecentIllustration(illustrationId: string): void {
  try {
    const current = getRecentIllustrations().filter((id) => id !== illustrationId);
    const updated = [illustrationId, ...current].slice(0, 6);
    localStorage.setItem(RECENT_KEY, JSON.stringify(updated));
  } catch {
    // Ignore
  }
}

export function getRecentIllustrations(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}
