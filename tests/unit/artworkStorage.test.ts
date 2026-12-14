import { beforeEach, describe, expect, it } from 'vitest';
import {
  clearAllArtworks,
  deleteArtwork,
  getArtwork,
  listArtworks,
  resetDbConnectionForTests,
  saveArtwork,
} from '../../src/services/artworkStorage/artworkDb';
import { buildExportFilename } from '../../src/services/exportService/pngExport';

describe('IndexedDB Artwork Storage', () => {
  beforeEach(async () => {
    resetDbConnectionForTests();
    await clearAllArtworks();
  });

  it('saves, persists across reconnects, updates, and deletes artwork records', async () => {
    const saved = await saveArtwork({
      illustrationId: 'animals-elephant',
      title: 'Friendly Elephant',
      regionColors: {
        'elephant-body': '#2196F3',
        'elephant-grass': '#4CAF50',
        'elephant-left-ear': '#FFFFFF',
      },
    });

    expect(saved.id).toBeTruthy();
    expect(saved.schemaVersion).toBe(1);

    // Simulate page reload by resetting the cached DB promise
    resetDbConnectionForTests();

    const reopened = await getArtwork(saved.id);
    expect(reopened).toBeDefined();
    expect(reopened?.regionColors['elephant-body']).toBe('#2196F3');
    expect(reopened?.regionColors['elephant-grass']).toBe('#4CAF50');
    expect(reopened?.regionColors['elephant-left-ear']).toBe('#FFFFFF');

    // Update existing artwork record
    const updated = await saveArtwork({
      id: saved.id,
      illustrationId: 'animals-elephant',
      title: 'Friendly Elephant',
      regionColors: {
        ...saved.regionColors,
        'elephant-sun': '#FFEB3B',
      },
    });
    expect(updated.id).toBe(saved.id);
    expect(updated.regionColors['elephant-sun']).toBe('#FFEB3B');

    const all = await listArtworks();
    expect(all).toHaveLength(1);

    await deleteArtwork(saved.id);
    const afterDelete = await listArtworks();
    expect(afterDelete).toHaveLength(0);
  });
});

describe('PNG Export Filename Builder', () => {
  it('produces clean descriptive PNG filenames', () => {
    const name = buildExportFilename('Friendly Elephant', new Date('2026-12-13T12:00:00Z'));
    expect(name).toBe('little-color-world-friendly-elephant-2026-12-13.png');
  });
});
