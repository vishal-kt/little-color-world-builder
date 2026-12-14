import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import fs from 'fs';
import path from 'path';
import { EditorPage } from '../../src/pages/Editor/EditorPage';
import {
  clearAllArtworks,
  listArtworks,
  resetDbConnectionForTests,
} from '../../src/services/artworkStorage/artworkDb';
import { clearSvgCache } from '../../src/services/illustrationService/svgLoader';

const elephantSvgText = fs.readFileSync(
  path.resolve(process.cwd(), 'public/illustrations/animals/animals-elephant.svg'),
  'utf-8'
);

describe('End-to-End Elephant Coloring & Save Flow (Spec Section 18.8)', () => {
  beforeEach(async () => {
    clearSvgCache();
    resetDbConnectionForTests();
    await clearAllArtworks();
    localStorage.clear();

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        text: async () => elephantSvgText,
      })
    );
  });

  it('colors body blue, ear pink, grass green, undoes/redoes grass, erases ear, and saves exact colors to IndexedDB', async () => {
    render(
      <MemoryRouter initialEntries={['/color/animals-elephant']}>
        <Routes>
          <Route path="/color/:illustrationId" element={<EditorPage mode="new" />} />
        </Routes>
      </MemoryRouter>
    );

    // Wait for Elephant SVG to load
    const bodyRegion = await screen.findByLabelText('Color Elephant Body');
    const earRegion = screen.getByLabelText('Color Elephant Left Ear');
    const grassRegion = screen.getByLabelText('Color Elephant Grass');

    // Select Blue (#2196F3) and tap body
    fireEvent.click(screen.getByLabelText('Blue (#2196F3)'));
    fireEvent.click(bodyRegion);
    expect(bodyRegion).toHaveAttribute('fill', '#2196F3');
    expect(bodyRegion).toHaveAttribute('stroke', '#222222');

    // Select Pink (#F48FB1) and tap ear; body stays blue
    fireEvent.click(screen.getByLabelText('Pink (#F48FB1)'));
    fireEvent.click(earRegion);
    expect(earRegion).toHaveAttribute('fill', '#F48FB1');
    expect(bodyRegion).toHaveAttribute('fill', '#2196F3');

    // Select Green (#4CAF50) and tap grass
    fireEvent.click(screen.getByLabelText('Green (#4CAF50)'));
    fireEvent.click(grassRegion);
    expect(grassRegion).toHaveAttribute('fill', '#4CAF50');

    // Undo grass -> white
    fireEvent.click(screen.getByLabelText('Undo'));
    expect(grassRegion).toHaveAttribute('fill', '#FFFFFF');

    // Redo grass -> green
    fireEvent.click(screen.getByLabelText('Redo'));
    expect(grassRegion).toHaveAttribute('fill', '#4CAF50');

    // Eraser on ear -> white
    fireEvent.click(screen.getByLabelText('Eraser'));
    fireEvent.click(earRegion);
    expect(earRegion).toHaveAttribute('fill', '#FFFFFF');

    // Save artwork to IndexedDB
    fireEvent.click(screen.getByLabelText('Save artwork'));
    await waitFor(async () => {
      const artworks = await listArtworks();
      expect(artworks).toHaveLength(1);
      expect(artworks[0].regionColors['elephant-body']).toBe('#2196F3');
      expect(artworks[0].regionColors['elephant-grass']).toBe('#4CAF50');
      expect(artworks[0].regionColors['elephant-left-ear']).toBe('#FFFFFF');
    });
  });
});
