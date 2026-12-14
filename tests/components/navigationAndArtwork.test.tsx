import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import fs from 'fs';
import path from 'path';
import { AppRoutes } from '../../src/App';
import {
  clearAllArtworks,
  listArtworks,
  resetDbConnectionForTests,
  saveArtwork,
} from '../../src/services/artworkStorage/artworkDb';
import { clearSvgCache } from '../../src/services/illustrationService/svgLoader';

const elephantSvgText = fs.readFileSync(
  path.resolve(process.cwd(), 'public/illustrations/animals/animals-elephant.svg'),
  'utf-8'
);

describe('Navigation, Gallery Filtering, Clear Confirmation, and Saved Artwork Lifecycle', () => {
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

  it('renders Home screen and navigates to Gallery and Animals category', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(
      screen.getByText(/Pick a picture, choose a color, and tap to paint!/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getAllByText('Start Coloring')[0]);
    expect(screen.getByText('100 pictures ready to color')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Animals/i }));
    expect(screen.getByText('10 pictures ready to color')).toBeInTheDocument();
    expect(screen.getByText('Friendly Elephant')).toBeInTheDocument();
  });

  it('reopens saved artwork with exact colors, confirms clear page, and deletes artwork after confirmation', async () => {
    const saved = await saveArtwork({
      illustrationId: 'animals-elephant',
      title: 'Friendly Elephant',
      regionColors: {
        'elephant-body': '#2196F3',
        'elephant-grass': '#4CAF50',
        'elephant-left-ear': '#FFFFFF',
      },
    });

    // Reopen saved artwork directly via /artwork/:id
    const { unmount } = render(
      <MemoryRouter initialEntries={[`/artwork/${saved.id}`]}>
        <AppRoutes />
      </MemoryRouter>
    );

    const bodyRegion = await screen.findByLabelText('Color Elephant Body');
    const grassRegion = screen.getByLabelText('Color Elephant Grass');
    const earRegion = screen.getByLabelText('Color Elephant Left Ear');

    expect(bodyRegion).toHaveAttribute('fill', '#2196F3');
    expect(grassRegion).toHaveAttribute('fill', '#4CAF50');
    expect(earRegion).toHaveAttribute('fill', '#FFFFFF');

    // Clear page requires confirmation and resets all regions
    fireEvent.click(screen.getByLabelText('Clear page'));
    expect(screen.getByText('Start this page fresh?')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Clear Page' }));
    expect(bodyRegion).toHaveAttribute('fill', '#FFFFFF');
    expect(grassRegion).toHaveAttribute('fill', '#FFFFFF');

    unmount();

    // Open My Artwork and delete with confirmation
    render(
      <MemoryRouter initialEntries={['/artwork']}>
        <AppRoutes />
      </MemoryRouter>
    );

    const deleteBtn = await screen.findByLabelText('Delete Friendly Elephant');
    fireEvent.click(deleteBtn);
    expect(screen.getByText('Delete this picture?')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));

    await waitFor(async () => {
      const remaining = await listArtworks();
      expect(remaining).toHaveLength(0);
    });
  });
});
