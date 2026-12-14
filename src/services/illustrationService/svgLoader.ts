import type { IllustrationDefinition, ParsedSvgDocument } from '../../types';
import { parseAndSanitizeSvg } from './svgParser';

const svgCache = new Map<string, ParsedSvgDocument>();

export async function loadIllustrationSvg(
  illustration: IllustrationDefinition
): Promise<ParsedSvgDocument> {
  const cached = svgCache.get(illustration.svgAsset);
  if (cached) {
    return cached;
  }

  const response = await fetch(illustration.svgAsset);
  if (!response.ok) {
    throw new Error(`Could not load illustration asset: ${illustration.svgAsset}`);
  }

  const svgText = await response.text();
  const parsed = parseAndSanitizeSvg(svgText);

  if (parsed.regionIds.length === 0) {
    throw new Error(`Illustration "${illustration.id}" has no fillable regions.`);
  }

  svgCache.set(illustration.svgAsset, parsed);
  return parsed;
}

export function clearSvgCache(): void {
  svgCache.clear();
}
