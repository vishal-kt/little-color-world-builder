import { describe, expect, it } from 'vitest';
import fs from 'fs';
import path from 'path';
import { COLOR_PALETTE, DEFAULT_FILL_COLOR } from '../../src/data/colors';
import {
  coloringReducer,
  createInitialEditorState,
} from '../../src/state/coloringReducer';
import {
  UnsafeSvgError,
  parseAndSanitizeSvg,
  serializeColoredSvg,
} from '../../src/services/illustrationService/svgParser';

describe('Color Palette (64 distinct HEX values)', () => {
  it('contains at least 64 distinct valid HEX colors with names', () => {
    expect(COLOR_PALETTE.length).toBeGreaterThanOrEqual(64);
    const hexes = new Set<string>();
    for (const swatch of COLOR_PALETTE) {
      expect(swatch.name.trim().length).toBeGreaterThan(0);
      expect(swatch.hex).toMatch(/^#[0-9A-F]{6}$/i);
      hexes.add(swatch.hex.toUpperCase());
    }
    expect(hexes.size).toBe(COLOR_PALETTE.length);
  });
});

describe('Coloring Reducer (Independent Regions, Undo/Redo, Eraser, Clear)', () => {
  const regions = ['elephant-body', 'elephant-left-ear', 'elephant-grass'];

  it('colors regions independently and preserves neighboring regions', () => {
    let state = createInitialEditorState(regions);

    state = coloringReducer(state, { type: 'SELECT_COLOR', color: '#2196F3' });
    state = coloringReducer(state, { type: 'TAP_REGION', regionId: 'elephant-body' });
    expect(state.regionColors['elephant-body']).toBe('#2196F3');
    expect(state.regionColors['elephant-left-ear']).toBe(DEFAULT_FILL_COLOR);

    state = coloringReducer(state, { type: 'SELECT_COLOR', color: '#F48FB1' });
    // Selecting a color must not recolor existing regions
    expect(state.regionColors['elephant-body']).toBe('#2196F3');

    state = coloringReducer(state, { type: 'TAP_REGION', regionId: 'elephant-left-ear' });
    expect(state.regionColors['elephant-left-ear']).toBe('#F48FB1');
    expect(state.regionColors['elephant-body']).toBe('#2196F3');

    state = coloringReducer(state, { type: 'SELECT_COLOR', color: '#4CAF50' });
    state = coloringReducer(state, { type: 'TAP_REGION', regionId: 'elephant-grass' });
    expect(state.regionColors['elephant-grass']).toBe('#4CAF50');
    expect(state.undoStack).toHaveLength(3);
  });

  it('does not push redundant history when tapping a region with its existing color', () => {
    let state = createInitialEditorState(regions);
    state = coloringReducer(state, { type: 'SELECT_COLOR', color: '#2196F3' });
    state = coloringReducer(state, { type: 'TAP_REGION', regionId: 'elephant-body' });
    state = coloringReducer(state, { type: 'TAP_REGION', regionId: 'elephant-body' });
    expect(state.undoStack).toHaveLength(1);
  });

  it('supports undo, redo, and clears redo branch on new action', () => {
    let state = createInitialEditorState(regions);
    state = coloringReducer(state, { type: 'SELECT_COLOR', color: '#2196F3' });
    state = coloringReducer(state, { type: 'TAP_REGION', regionId: 'elephant-body' });
    state = coloringReducer(state, { type: 'SELECT_COLOR', color: '#4CAF50' });
    state = coloringReducer(state, { type: 'TAP_REGION', regionId: 'elephant-grass' });

    state = coloringReducer(state, { type: 'UNDO' });
    expect(state.regionColors['elephant-grass']).toBe(DEFAULT_FILL_COLOR);
    expect(state.redoStack).toHaveLength(1);

    state = coloringReducer(state, { type: 'REDO' });
    expect(state.regionColors['elephant-grass']).toBe('#4CAF50');
    expect(state.redoStack).toHaveLength(0);

    // Undo and take a different action -> redo branch must clear
    state = coloringReducer(state, { type: 'UNDO' });
    expect(state.redoStack).toHaveLength(1);
    state = coloringReducer(state, { type: 'SELECT_COLOR', color: '#FFEB3B' });
    state = coloringReducer(state, { type: 'TAP_REGION', regionId: 'elephant-left-ear' });
    expect(state.redoStack).toHaveLength(0);
    expect(state.regionColors['elephant-left-ear']).toBe('#FFEB3B');
  });

  it('supports undoable eraser and undoable clear-all', () => {
    let state = createInitialEditorState(regions);
    state = coloringReducer(state, { type: 'SELECT_COLOR', color: '#F48FB1' });
    state = coloringReducer(state, { type: 'TAP_REGION', regionId: 'elephant-left-ear' });
    state = coloringReducer(state, { type: 'SET_TOOL_MODE', mode: 'eraser' });
    state = coloringReducer(state, { type: 'TAP_REGION', regionId: 'elephant-left-ear' });
    expect(state.regionColors['elephant-left-ear']).toBe(DEFAULT_FILL_COLOR);

    state = coloringReducer(state, { type: 'UNDO' });
    expect(state.regionColors['elephant-left-ear']).toBe('#F48FB1');

    state = coloringReducer(state, { type: 'CLEAR_ALL' });
    expect(state.regionColors['elephant-left-ear']).toBe(DEFAULT_FILL_COLOR);

    state = coloringReducer(state, { type: 'UNDO' });
    expect(state.regionColors['elephant-left-ear']).toBe('#F48FB1');
  });
});

describe('SVG Sanitizer & Serializer', () => {
  it('parses the Elephant SVG with 16 unique fillable regions and serializes colors cleanly', () => {
    const svgPath = path.resolve(
      process.cwd(),
      'public/illustrations/animals/animals-elephant.svg'
    );
    const svgText = fs.readFileSync(svgPath, 'utf-8');
    const parsed = parseAndSanitizeSvg(svgText);

    expect(parsed.viewBox).toBe('0 0 800 800');
    expect(parsed.regionIds).toContain('elephant-body');
    expect(parsed.regionIds).toContain('elephant-left-ear');
    expect(parsed.regionIds).toContain('elephant-grass');
    expect(parsed.regionIds.length).toBe(16);

    const serialized = serializeColoredSvg(parsed, {
      'elephant-body': '#2196F3',
      'elephant-grass': '#4CAF50',
    });
    expect(serialized).toContain('fill="#2196F3"');
    expect(serialized).toContain('fill="#4CAF50"');
    expect(serialized).toContain('stroke="#222222"');
  });

  it('rejects unsafe script elements and inline event handlers', () => {
    expect(() =>
      parseAndSanitizeSvg('<svg viewBox="0 0 100 100"><script>alert(1)</script></svg>')
    ).toThrow(UnsafeSvgError);

    expect(() =>
      parseAndSanitizeSvg(
        '<svg viewBox="0 0 100 100"><rect data-region-id="a" onclick="alert(1)" /></svg>'
      )
    ).toThrow(UnsafeSvgError);
  });

  it('rejects duplicate fillable region IDs', () => {
    expect(() =>
      parseAndSanitizeSvg(
        '<svg viewBox="0 0 100 100"><rect data-region-id="dup" /><circle data-region-id="dup" /></svg>'
      )
    ).toThrow(UnsafeSvgError);
  });
});
