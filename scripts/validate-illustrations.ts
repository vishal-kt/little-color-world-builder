import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { ILLUSTRATIONS } from '../src/data/illustrations';
import { CATEGORIES } from '../src/data/categories';

const MIN_ILLUSTRATIONS = 100;
const MIN_REGIONS = 4;
const UNSAFE_PATTERNS = [
  /<script\b/i,
  /<foreignObject\b/i,
  /<iframe\b/i,
  /\bon[a-z]+\s*=/i,
  /javascript:/i,
];

function validate(): void {
  const rootDir = process.cwd();
  const errors: string[] = [];

  if (ILLUSTRATIONS.length < MIN_ILLUSTRATIONS) {
    errors.push(`Expected at least ${MIN_ILLUSTRATIONS} illustrations, found ${ILLUSTRATIONS.length}.`);
  }

  const validCategories = new Set(CATEGORIES.map((c) => c.id));
  const categoryCounts = new Map<string, number>();
  const seenIds = new Set<string>();
  const seenTitles = new Set<string>();
  const seenHashes = new Map<string, string>();

  for (const item of ILLUSTRATIONS) {
    if (seenIds.has(item.id)) {
      errors.push(`Duplicate illustration ID: ${item.id}`);
    }
    seenIds.add(item.id);

    const normTitle = item.title.trim().toLowerCase();
    if (!normTitle) {
      errors.push(`Missing title for ${item.id}`);
    } else if (seenTitles.has(normTitle)) {
      errors.push(`Duplicate illustration title: "${item.title}"`);
    }
    seenTitles.add(normTitle);

    if (!validCategories.has(item.category)) {
      errors.push(`Invalid category "${item.category}" on ${item.id}`);
    } else {
      categoryCounts.set(item.category, (categoryCounts.get(item.category) ?? 0) + 1);
    }

    if (!item.altText || item.altText.trim().length < 8) {
      errors.push(`Missing or weak altText for ${item.id}`);
    }

    if (!item.thumbnail) {
      errors.push(`Missing thumbnail path for ${item.id}`);
    }

    const svgFullPath = path.join(rootDir, 'public', item.svgAsset.replace(/^\//, ''));
    if (!fs.existsSync(svgFullPath)) {
      errors.push(`Missing SVG file for ${item.id}: ${item.svgAsset}`);
      continue;
    }

    const svgText = fs.readFileSync(svgFullPath, 'utf-8');

    // Duplicate SVG content check
    const hash = crypto.createHash('sha256').update(svgText).digest('hex');
    if (seenHashes.has(hash)) {
      errors.push(`Duplicate SVG content detected between ${seenHashes.get(hash)} and ${item.id}`);
    } else {
      seenHashes.set(hash, item.id);
    }

    // Basic XML & viewBox validation
    if (!svgText.includes('<svg') || !svgText.includes('</svg>')) {
      errors.push(`Malformed SVG wrapper in ${item.id}`);
    }
    if (!svgText.includes('viewBox="0 0 800 800"')) {
      errors.push(`SVG ${item.id} does not use standard viewBox="0 0 800 800"`);
    }

    // Security check
    for (const pattern of UNSAFE_PATTERNS) {
      if (pattern.test(svgText)) {
        errors.push(`Unsafe SVG content matched ${pattern} in ${item.id}`);
      }
    }

    // Extract actual data-region-id values from SVG
    const regionMatches = Array.from(svgText.matchAll(/data-region-id="([^"]+)"/g), (m) => m[1]);
    const uniqueRegions = new Set(regionMatches);

    if (regionMatches.length !== uniqueRegions.size) {
      errors.push(`Duplicate data-region-id inside SVG ${item.id}`);
    }

    if (uniqueRegions.size < MIN_REGIONS) {
      errors.push(`SVG ${item.id} has only ${uniqueRegions.size} fillable regions (min ${MIN_REGIONS}).`);
    }

    // Cross-check declared regionIds vs actual SVG regions
    for (const declared of item.regionIds) {
      if (!uniqueRegions.has(declared)) {
        errors.push(`Declared region "${declared}" missing from SVG ${item.id}`);
      }
    }
    if (item.regionIds.length !== uniqueRegions.size) {
      errors.push(
        `Region count mismatch in ${item.id}: metadata has ${item.regionIds.length}, SVG has ${uniqueRegions.size}`
      );
    }
  }

  for (const category of CATEGORIES) {
    const count = categoryCounts.get(category.id) ?? 0;
    if (count < 10) {
      errors.push(`Category "${category.id}" has ${count} illustrations (expected at least 10).`);
    }
  }

  if (errors.length > 0) {
    console.error(`Illustration validation FAILED with ${errors.length} error(s):`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log(
    `Illustration validation PASSED: ${ILLUSTRATIONS.length} distinct SVGs across ${CATEGORIES.length} categories verified (0 duplicates, 0 unsafe patterns, all region IDs matched).`
  );
}

validate();
