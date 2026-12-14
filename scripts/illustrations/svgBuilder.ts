import type { IllustrationCategory, IllustrationDifficulty } from '../../src/types';

export interface IllustrationSpec {
  id: string;
  title: string;
  category: IllustrationCategory;
  difficulty: IllustrationDifficulty;
  altText: string;
  regions: string[];
  details: string[];
}

export function rPath(id: string, d: string, sw = 8): string {
  return `<path id="${id}" data-region-id="${id}" class="color-region" d="${d}" fill="#FFFFFF" stroke="#222222" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" />`;
}

export function rCircle(id: string, cx: number, cy: number, r: number, sw = 8): string {
  return `<circle id="${id}" data-region-id="${id}" class="color-region" cx="${cx}" cy="${cy}" r="${r}" fill="#FFFFFF" stroke="#222222" stroke-width="${sw}" stroke-linejoin="round" />`;
}

export function rEllipse(
  id: string,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  sw = 8,
  transform?: string
): string {
  const tf = transform ? ` transform="${transform}"` : '';
  return `<ellipse id="${id}" data-region-id="${id}" class="color-region" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#FFFFFF" stroke="#222222" stroke-width="${sw}" stroke-linejoin="round"${tf} />`;
}

export function rRect(
  id: string,
  x: number,
  y: number,
  w: number,
  h: number,
  rx = 18,
  sw = 8,
  transform?: string
): string {
  const tf = transform ? ` transform="${transform}"` : '';
  return `<rect id="${id}" data-region-id="${id}" class="color-region" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="#FFFFFF" stroke="#222222" stroke-width="${sw}" stroke-linejoin="round"${tf} />`;
}

export function rPoly(id: string, points: string, sw = 8): string {
  return `<polygon id="${id}" data-region-id="${id}" class="color-region" points="${points}" fill="#FFFFFF" stroke="#222222" stroke-width="${sw}" stroke-linejoin="round" />`;
}

export function eye(cx: number, cy: number, r = 11): string {
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#222222" /><circle cx="${cx - r * 0.3}" cy="${cy - r * 0.3}" r="${Math.max(3, r * 0.32)}" fill="#FFFFFF" />`;
}

export function smile(x1: number, y1: number, cx: number, cy: number, x2: number, y2: number, sw = 7): string {
  return `<path d="M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}" fill="none" stroke="#222222" stroke-width="${sw}" stroke-linecap="round" />`;
}

export function line(d: string, sw = 7): string {
  return `<path d="${d}" fill="none" stroke="#222222" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" />`;
}

export function dot(cx: number, cy: number, r = 8): string {
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#222222" />`;
}

export function starPolygon(cx: number, cy: number, outerR: number, innerR: number, points = 5): string {
  const coords: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const angle = (Math.PI / points) * i - Math.PI / 2;
    const radius = i % 2 === 0 ? outerR : innerR;
    coords.push(`${Math.round(cx + Math.cos(angle) * radius)},${Math.round(cy + Math.sin(angle) * radius)}`);
  }
  return coords.join(' ');
}

export function buildSvgDocument(spec: IllustrationSpec): string {
  const escapedLabel = spec.altText.replace(/"/g, '&quot;');
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" role="img" aria-label="${escapedLabel}">`,
    `  <g id="color-regions">`,
    ...spec.regions.map((r) => `    ${r}`),
    `  </g>`,
    `  <g id="details" pointer-events="none">`,
    ...spec.details.map((d) => `    ${d}`),
    `  </g>`,
    `</svg>`,
    '',
  ].join('\n');
}
