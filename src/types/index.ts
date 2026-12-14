export type IllustrationCategory =
  | 'animals'
  | 'dinosaurs'
  | 'vehicles'
  | 'underwater'
  | 'farm'
  | 'fantasy'
  | 'space'
  | 'food'
  | 'nature'
  | 'objects';

export type IllustrationDifficulty = 'easy' | 'medium';

export interface CategoryInfo {
  id: IllustrationCategory;
  name: string;
  shortName: string;
  description: string;
  bgClass: string;
  accentColor: string;
  iconName: string;
}

export interface IllustrationDefinition {
  id: string;
  title: string;
  category: IllustrationCategory;
  difficulty: IllustrationDifficulty;
  thumbnail: string;
  svgAsset: string;
  regionIds: string[];
  altText: string;
}

export type PaletteCategory =
  | 'all'
  | 'basic'
  | 'bright'
  | 'pastel'
  | 'rainbow'
  | 'nature'
  | 'dark'
  | 'special';

export interface ColorSwatch {
  id: string;
  name: string;
  hex: string;
  categories: Exclude<PaletteCategory, 'all'>[];
}

export type RegionColorMap = Record<string, string>;

export type ToolMode = 'paint' | 'eraser';

export type HistoryAction =
  | {
      type: 'region';
      regionId: string;
      previousColor: string;
      nextColor: string;
    }
  | {
      type: 'clear';
      previousColors: RegionColorMap;
    };

export interface ArtworkRecord {
  id: string;
  illustrationId: string;
  title: string;
  regionColors: RegionColorMap;
  createdAt: number;
  updatedAt: number;
  previewBlob?: Blob;
  schemaVersion: number;
}

export interface ParsedSvgNode {
  tag: 'path' | 'circle' | 'ellipse' | 'rect' | 'polygon' | 'polyline' | 'line' | 'g';
  id?: string;
  regionId?: string;
  className?: string;
  attrs: Record<string, string>;
  children: ParsedSvgNode[];
}

export interface ParsedSvgDocument {
  viewBox: string;
  ariaLabel?: string;
  regionIds: string[];
  children: ParsedSvgNode[];
}
