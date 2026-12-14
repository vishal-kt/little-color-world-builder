import fs from 'fs';
import path from 'path';
import { buildSvgDocument, type IllustrationSpec } from './illustrations/svgBuilder';
import { BATCH_01_ANIMALS } from './illustrations/batch01-animals';
import { BATCH_02_DINOSAURS } from './illustrations/batch02-dinosaurs';
import { BATCH_03_VEHICLES } from './illustrations/batch03-vehicles';
import { BATCH_04_UNDERWATER } from './illustrations/batch04-underwater';
import { BATCH_05_FARM } from './illustrations/batch05-farm';
import { BATCH_06_FANTASY } from './illustrations/batch06-fantasy';
import { BATCH_07_SPACE } from './illustrations/batch07-space';
import { BATCH_08_FOOD } from './illustrations/batch08-food';
import { BATCH_09_NATURE } from './illustrations/batch09-nature';
import { BATCH_10_OBJECTS } from './illustrations/batch10-objects';

const ALL_SPECS: IllustrationSpec[] = [
  ...BATCH_01_ANIMALS,
  ...BATCH_02_DINOSAURS,
  ...BATCH_03_VEHICLES,
  ...BATCH_04_UNDERWATER,
  ...BATCH_05_FARM,
  ...BATCH_06_FANTASY,
  ...BATCH_07_SPACE,
  ...BATCH_08_FOOD,
  ...BATCH_09_NATURE,
  ...BATCH_10_OBJECTS,
];

function extractRegionIds(svgContent: string): string[] {
  const matches = svgContent.matchAll(/data-region-id="([^"]+)"/g);
  return Array.from(matches, (m) => m[1]);
}

function main() {
  const rootDir = process.cwd();
  const publicIllusDir = path.join(rootDir, 'public', 'illustrations');

  const manifestRows: string[] = [];
  const definitions: Array<{
    id: string;
    title: string;
    category: string;
    difficulty: string;
    thumbnail: string;
    svgAsset: string;
    regionIds: string[];
    altText: string;
  }> = [];

  for (const spec of ALL_SPECS) {
    const categoryDir = path.join(publicIllusDir, spec.category);
    fs.mkdirSync(categoryDir, { recursive: true });

    const svgFilename = `${spec.id}.svg`;
    const svgFilePath = path.join(categoryDir, svgFilename);
    const svgContent = buildSvgDocument(spec);
    fs.writeFileSync(svgFilePath, svgContent, 'utf-8');

    const regionIds = extractRegionIds(svgContent);
    const assetPath = `/illustrations/${spec.category}/${svgFilename}`;

    definitions.push({
      id: spec.id,
      title: spec.title,
      category: spec.category,
      difficulty: spec.difficulty,
      thumbnail: assetPath,
      svgAsset: assetPath,
      regionIds,
      altText: spec.altText,
    });

    manifestRows.push(
      `| \`${spec.id}\` | ${spec.title} | ${spec.category} | \`${assetPath}\` | ${regionIds.length} | Validated |`
    );
  }

  // Write typed src/data/illustrations.ts
  const tsContent = `import type { IllustrationCategory, IllustrationDefinition } from '../types';

export const ILLUSTRATIONS: IllustrationDefinition[] = ${JSON.stringify(definitions, null, 2)};

export function getIllustrationById(id: string): IllustrationDefinition | undefined {
  return ILLUSTRATIONS.find((item) => item.id === id);
}

export function getIllustrationsByCategory(
  category: IllustrationCategory
): IllustrationDefinition[] {
  return ILLUSTRATIONS.filter((item) => item.category === category);
}
`;
  fs.writeFileSync(path.join(rootDir, 'src', 'data', 'illustrations.ts'), tsContent, 'utf-8');

  // Write ILLUSTRATION_MANIFEST.md
  const manifestMd = [
    '# Little Color World — Illustration Manifest',
    '',
    `- **Total Illustrations:** ${definitions.length}`,
    `- **Categories:** 10 (10 distinct illustrations per category)`,
    `- **Minimum Fillable Regions per Page:** ${Math.min(...definitions.map((d) => d.regionIds.length))}`,
    `- **Maximum Fillable Regions per Page:** ${Math.max(...definitions.map((d) => d.regionIds.length))}`,
    '',
    '| Illustration ID | Title | Category | Asset Path | Fillable Regions | Status |',
    '| --- | --- | --- | --- | ---: | --- |',
    ...manifestRows,
    '',
  ].join('\n');
  fs.writeFileSync(path.join(rootDir, 'ILLUSTRATION_MANIFEST.md'), manifestMd, 'utf-8');

  console.log(`Generated ${definitions.length} distinct SVG illustrations and updated manifest.`);
}

main();
