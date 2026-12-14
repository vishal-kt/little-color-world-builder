import type { ParsedSvgDocument, RegionColorMap } from '../../types';
import { serializeColoredSvg } from '../illustrationService/svgParser';

export function buildExportFilename(title: string, date: Date = new Date()): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `little-color-world-${slug || 'artwork'}-${yyyy}-${mm}-${dd}.png`;
}

export async function renderColoredSvgToPngBlob(
  parsedSvg: ParsedSvgDocument,
  regionColors: RegionColorMap,
  size: number = 1600
): Promise<Blob> {
  const svgMarkup = serializeColoredSvg(parsedSvg, regionColors, {
    includeWhiteBackground: true,
  });

  const svgBlob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
  const svgUrl = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Could not render coloring picture for export.'));
      image.src = svgUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas 2D context is not available.');
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, size, size);
    ctx.drawImage(img, 0, 0, size, size);

    const pngBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('Could not create PNG image.'));
          }
        },
        'image/png',
        1.0
      );
    });

    return pngBlob;
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
}

export async function generateArtworkPreviewBlob(
  parsedSvg: ParsedSvgDocument,
  regionColors: RegionColorMap
): Promise<Blob | undefined> {
  try {
    return await renderColoredSvgToPngBlob(parsedSvg, regionColors, 480);
  } catch {
    return undefined;
  }
}

export async function exportArtworkAsPng(
  parsedSvg: ParsedSvgDocument,
  regionColors: RegionColorMap,
  title: string
): Promise<string> {
  const filename = buildExportFilename(title);
  const blob = await renderColoredSvgToPngBlob(parsedSvg, regionColors, 1600);
  const downloadUrl = URL.createObjectURL(blob);

  try {
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return filename;
  } finally {
    window.setTimeout(() => {
      URL.revokeObjectURL(downloadUrl);
    }, 1000);
  }
}
