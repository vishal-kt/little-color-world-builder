import type { ParsedSvgDocument, ParsedSvgNode, RegionColorMap } from '../../types';
import { DEFAULT_FILL_COLOR } from '../../data/colors';

const ALLOWED_TAGS = new Set<ParsedSvgNode['tag']>([
  'path',
  'circle',
  'ellipse',
  'rect',
  'polygon',
  'polyline',
  'line',
  'g',
]);

const FORBIDDEN_TAGS = new Set([
  'script',
  'foreignobject',
  'iframe',
  'object',
  'embed',
  'style',
  'animate',
  'animatetransform',
  'set',
  'use',
]);

const ALLOWED_ATTRS = new Set([
  'd',
  'cx',
  'cy',
  'r',
  'rx',
  'ry',
  'x',
  'y',
  'width',
  'height',
  'points',
  'x1',
  'y1',
  'x2',
  'y2',
  'fill',
  'stroke',
  'stroke-width',
  'stroke-linecap',
  'stroke-linejoin',
  'stroke-dasharray',
  'opacity',
  'fill-opacity',
  'stroke-opacity',
  'transform',
  'pointer-events',
  'fill-rule',
  'clip-rule',
]);

export class UnsafeSvgError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UnsafeSvgError';
  }
}

function isDangerousAttrValue(value: string): boolean {
  const normalized = value.replace(/\s+/g, '').toLowerCase();
  return (
    normalized.includes('javascript:') ||
    normalized.includes('data:text/html') ||
    normalized.includes('vbscript:') ||
    normalized.includes('url(http') ||
    normalized.includes('url(//')
  );
}

function sanitizeElement(el: Element, seenRegions: Set<string>): ParsedSvgNode | null {
  const tagName = el.tagName.toLowerCase();

  if (FORBIDDEN_TAGS.has(tagName)) {
    throw new UnsafeSvgError(`Unsafe SVG element <${tagName}> is not allowed.`);
  }

  if (!ALLOWED_TAGS.has(tagName as ParsedSvgNode['tag'])) {
    return null;
  }

  const attrs: Record<string, string> = {};
  let id: string | undefined;
  let regionId: string | undefined;
  let className: string | undefined;

  for (const attr of Array.from(el.attributes)) {
    const name = attr.name.toLowerCase();
    const value = attr.value;

    if (name.startsWith('on')) {
      throw new UnsafeSvgError(`Inline SVG event handler "${attr.name}" is not allowed.`);
    }

    if (name === 'href' || name === 'xlink:href' || isDangerousAttrValue(value)) {
      throw new UnsafeSvgError(`Unsafe SVG attribute "${attr.name}" is not allowed.`);
    }

    if (name === 'id') {
      id = value;
      continue;
    }

    if (name === 'data-region-id') {
      if (seenRegions.has(value)) {
        throw new UnsafeSvgError(`Duplicate fillable region ID "${value}" detected.`);
      }
      seenRegions.add(value);
      regionId = value;
      continue;
    }

    if (name === 'class') {
      className = value;
      continue;
    }

    if (ALLOWED_ATTRS.has(name)) {
      attrs[name] = value;
    }
  }

  const children: ParsedSvgNode[] = [];
  for (const child of Array.from(el.children)) {
    const parsedChild = sanitizeElement(child, seenRegions);
    if (parsedChild) {
      children.push(parsedChild);
    }
  }

  return {
    tag: tagName as ParsedSvgNode['tag'],
    id,
    regionId,
    className,
    attrs,
    children,
  };
}

export function parseAndSanitizeSvg(svgText: string): ParsedSvgDocument {
  if (!svgText || !svgText.trim()) {
    throw new UnsafeSvgError('SVG content is empty.');
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(svgText, 'image/svg+xml');
  const parserError = doc.querySelector('parsererror');
  if (parserError) {
    throw new UnsafeSvgError('Invalid SVG XML markup.');
  }

  const root = doc.documentElement;
  if (!root || root.tagName.toLowerCase() !== 'svg') {
    throw new UnsafeSvgError('Root element must be <svg>.');
  }

  for (const attr of Array.from(root.attributes)) {
    if (attr.name.toLowerCase().startsWith('on')) {
      throw new UnsafeSvgError(`Inline SVG event handler "${attr.name}" on <svg> is not allowed.`);
    }
  }

  const viewBox = root.getAttribute('viewBox') || '0 0 800 800';
  const ariaLabel = root.getAttribute('aria-label') || undefined;
  const seenRegions = new Set<string>();
  const children: ParsedSvgNode[] = [];

  for (const child of Array.from(root.children)) {
    const parsed = sanitizeElement(child, seenRegions);
    if (parsed) {
      children.push(parsed);
    }
  }

  return {
    viewBox,
    ariaLabel,
    regionIds: Array.from(seenRegions),
    children,
  };
}

function escapeXmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function serializeNode(node: ParsedSvgNode, regionColors: RegionColorMap): string {
  const attrs: string[] = [];

  if (node.id) {
    attrs.push(`id="${escapeXmlAttr(node.id)}"`);
  }
  if (node.regionId) {
    attrs.push(`data-region-id="${escapeXmlAttr(node.regionId)}"`);
  }
  if (node.className) {
    attrs.push(`class="${escapeXmlAttr(node.className)}"`);
  }

  const mergedAttrs: Record<string, string> = { ...node.attrs };
  if (node.regionId) {
    mergedAttrs.fill = regionColors[node.regionId] || DEFAULT_FILL_COLOR;
    if (!mergedAttrs.stroke) {
      mergedAttrs.stroke = '#222222';
    }
  }

  for (const [key, val] of Object.entries(mergedAttrs)) {
    attrs.push(`${key}="${escapeXmlAttr(val)}"`);
  }

  const attrString = attrs.length > 0 ? ` ${attrs.join(' ')}` : '';
  if (node.children.length === 0) {
    return `<${node.tag}${attrString} />`;
  }

  const inner = node.children.map((child) => serializeNode(child, regionColors)).join('');
  return `<${node.tag}${attrString}>${inner}</${node.tag}>`;
}

export function serializeColoredSvg(
  parsed: ParsedSvgDocument,
  regionColors: RegionColorMap,
  options: { includeWhiteBackground?: boolean } = { includeWhiteBackground: true }
): string {
  const [, , vbW = '800', vbH = '800'] = parsed.viewBox.split(/\s+/);
  const bgRect = options.includeWhiteBackground
    ? `<rect x="0" y="0" width="${escapeXmlAttr(vbW)}" height="${escapeXmlAttr(vbH)}" fill="#FFFFFF" />`
    : '';
  const body = parsed.children.map((child) => serializeNode(child, regionColors)).join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${escapeXmlAttr(parsed.viewBox)}" width="${escapeXmlAttr(vbW)}" height="${escapeXmlAttr(vbH)}">${bgRect}${body}</svg>`;
}
