import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { describe, expect, it } from 'vitest';
import { CATEGORIES } from '../../src/data/categories';
import { ILLUSTRATIONS } from '../../src/data/illustrations';
import { parseAndSanitizeSvg } from '../../src/services/illustrationService/svgParser';
import {
  coloringReducer,
  createInitialEditorState,
} from '../../src/state/coloringReducer';

describe('100-Illustration Library Integrity & Region Coloring Verification', () => {
  it('contains at least 100 distinct illustrations covering all 10 categories (10+ each)', () => {
    expect(ILLUSTRATIONS.length).toBeGreaterThanOrEqual(100);

    const ids = new Set(ILLUSTRATIONS.map((i) => i.id));
    const titles = new Set(ILLUSTRATIONS.map((i) => i.title.toLowerCase()));
    expect(ids.size).toBe(ILLUSTRATIONS.length);
    expect(titles.size).toBe(ILLUSTRATIONS.length);

    for (const cat of CATEGORIES) {
      const count = ILLUSTRATIONS.filter((i) => i.category === cat.id).length;
      expect(count).toBeGreaterThanOrEqual(10);
    }
  });

  it('validates, parses, and verifies independent region coloring on all 100 SVGs with zero duplicates', () => {
    const hashes = new Set<string>();

    for (const item of ILLUSTRATIONS) {
      const svgPath = path.join(process.cwd(), 'public', item.svgAsset.replace(/^\//, ''));
      expect(fs.existsSync(svgPath)).toBe(true);

      const svgText = fs.readFileSync(svgPath, 'utf-8');
      const hash = crypto.createHash('sha256').update(svgText).digest('hex');
      expect(hashes.has(hash)).toBe(false);
      hashes.add(hash);

      const parsed = parseAndSanitizeSvg(svgText);
      expect(parsed.viewBox).toBe('0 0 800 800');
      expect(parsed.regionIds.length).toBeGreaterThanOrEqual(5);
      expect(parsed.regionIds).toEqual(item.regionIds);

      // Verify independent region coloring on first two regions of every illustration
      let state = createInitialEditorState(parsed.regionIds);
      const [firstRegion, secondRegion] = parsed.regionIds;

      state = coloringReducer(state, { type: 'SELECT_COLOR', color: '#2196F3' });
      state = coloringReducer(state, { type: 'TAP_REGION', regionId: firstRegion });
      expect(state.regionColors[firstRegion]).toBe('#2196F3');
      expect(state.regionColors[secondRegion]).toBe('#FFFFFF');

      state = coloringReducer(state, { type: 'SELECT_COLOR', color: '#F48FB1' });
      state = coloringReducer(state, { type: 'TAP_REGION', regionId: secondRegion });
      expect(state.regionColors[secondRegion]).toBe('#F48FB1');
      expect(state.regionColors[firstRegion]).toBe('#2196F3');
    }

    expect(hashes.size).toBe(ILLUSTRATIONS.length);
  });
});
