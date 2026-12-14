import React, { useCallback, useRef } from 'react';
import type { ParsedSvgDocument, ParsedSvgNode, RegionColorMap } from '../../types';
import { DEFAULT_FILL_COLOR } from '../../data/colors';

function toReactSvgProps(attrs: Record<string, string>): Record<string, string> {
  const mapped: Record<string, string> = {};
  for (const [key, value] of Object.entries(attrs)) {
    switch (key) {
      case 'stroke-width':
        mapped.strokeWidth = value;
        break;
      case 'stroke-linecap':
        mapped.strokeLinecap = value;
        break;
      case 'stroke-linejoin':
        mapped.strokeLinejoin = value;
        break;
      case 'stroke-dasharray':
        mapped.strokeDasharray = value;
        break;
      case 'fill-opacity':
        mapped.fillOpacity = value;
        break;
      case 'stroke-opacity':
        mapped.strokeOpacity = value;
        break;
      case 'pointer-events':
        mapped.pointerEvents = value;
        break;
      case 'fill-rule':
        mapped.fillRule = value;
        break;
      case 'clip-rule':
        mapped.clipRule = value;
        break;
      default:
        mapped[key] = value;
        break;
    }
  }
  return mapped;
}

function formatRegionLabel(regionId: string): string {
  return regionId.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

interface RegionShapeProps {
  node: ParsedSvgNode;
  fillColor: string;
  onTapRegion: (regionId: string) => void;
}

const RegionShape: React.FC<RegionShapeProps> = React.memo(
  ({ node, fillColor, onTapRegion }) => {
    const pointerStart = useRef<{ x: number; y: number } | null>(null);
    const handledByPointer = useRef(false);

    const regionId = node.regionId!;
    const reactProps = toReactSvgProps(node.attrs);

    const triggerFill = useCallback(() => {
      onTapRegion(regionId);
    }, [onTapRegion, regionId]);

    const handlePointerDown = (e: React.PointerEvent<SVGElement>) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      pointerStart.current = { x: e.clientX, y: e.clientY };
      handledByPointer.current = false;
    };

    const handlePointerUp = (e: React.PointerEvent<SVGElement>) => {
      if (!pointerStart.current) return;
      const dx = Math.abs(e.clientX - pointerStart.current.x);
      const dy = Math.abs(e.clientY - pointerStart.current.y);
      pointerStart.current = null;
      if (dx <= 14 && dy <= 14) {
        handledByPointer.current = true;
        e.stopPropagation();
        triggerFill();
      }
    };

    const handleClick = (e: React.MouseEvent<SVGElement>) => {
      if (handledByPointer.current) {
        handledByPointer.current = false;
        return;
      }
      e.stopPropagation();
      triggerFill();
    };

    const handleKeyDown = (e: React.KeyboardEvent<SVGElement>) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerFill();
      }
    };

    const Tag = node.tag as React.ElementType;
    const stroke = reactProps.stroke || '#222222';
    const strokeWidth = reactProps.strokeWidth || '8';

    return (
      <Tag
        {...reactProps}
        id={node.id}
        data-region-id={regionId}
        className={`color-region ${node.className ?? ''}`.trim()}
        fill={fillColor}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinejoin={reactProps.strokeLinejoin || 'round'}
        strokeLinecap={reactProps.strokeLinecap || 'round'}
        role="button"
        tabIndex={0}
        aria-label={`Color ${formatRegionLabel(regionId)}`}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
      />
    );
  }
);

RegionShape.displayName = 'RegionShape';

interface ColoringCanvasProps {
  document: ParsedSvgDocument;
  regionColors: RegionColorMap;
  onTapRegion: (regionId: string) => void;
  title: string;
  interactive?: boolean;
  className?: string;
}

export const ColoringCanvas: React.FC<ColoringCanvasProps> = ({
  document,
  regionColors,
  onTapRegion,
  title,
  interactive = true,
  className = '',
}) => {
  const renderNode = (node: ParsedSvgNode, index: number): React.ReactNode => {
    const key = node.regionId || node.id || `${node.tag}-${index}`;

    if (node.regionId && interactive) {
      const fillColor = regionColors[node.regionId] || DEFAULT_FILL_COLOR;
      return (
        <RegionShape
          key={key}
          node={node}
          fillColor={fillColor}
          onTapRegion={onTapRegion}
        />
      );
    }

    const Tag = node.tag as React.ElementType;
    const reactProps = toReactSvgProps(node.attrs);

    if (node.regionId && !interactive) {
      reactProps.fill = regionColors[node.regionId] || DEFAULT_FILL_COLOR;
      reactProps.stroke = reactProps.stroke || '#222222';
    }

    return (
      <Tag
        key={key}
        {...reactProps}
        id={node.id}
        data-region-id={node.regionId}
        className={node.className}
      >
        {node.children.map((child, childIdx) => renderNode(child, childIdx))}
      </Tag>
    );
  };

  return (
    <div
      className={`coloring-surface relative flex items-center justify-center bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden ${className}`}
    >
      <svg
        viewBox={document.viewBox}
        role="img"
        aria-label={document.ariaLabel || `${title} coloring canvas`}
        className="w-full h-full max-h-full max-w-full block select-none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect x="0" y="0" width="100%" height="100%" fill="#FFFFFF" pointerEvents="none" />
        {document.children.map((child, idx) => renderNode(child, idx))}
      </svg>
    </div>
  );
};
