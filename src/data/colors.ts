import type { ColorSwatch, PaletteCategory } from '../types';

export interface PaletteTab {
  id: PaletteCategory;
  label: string;
}

export const PALETTE_TABS: PaletteTab[] = [
  { id: 'all', label: 'All 64' },
  { id: 'basic', label: 'Basic' },
  { id: 'bright', label: 'Bright' },
  { id: 'pastel', label: 'Pastel' },
  { id: 'rainbow', label: 'Rainbow' },
  { id: 'nature', label: 'Nature' },
  { id: 'dark', label: 'Dark' },
  { id: 'special', label: 'Special' },
];

export const COLOR_PALETTE: ColorSwatch[] = [
  { id: 'red', name: 'Red', hex: '#F44336', categories: ['basic', 'bright', 'rainbow'] },
  { id: 'scarlet', name: 'Scarlet', hex: '#E53935', categories: ['bright', 'rainbow'] },
  { id: 'coral', name: 'Coral', hex: '#FF6F61', categories: ['bright', 'pastel'] },
  { id: 'orange', name: 'Orange', hex: '#FF9800', categories: ['basic', 'bright', 'rainbow'] },
  { id: 'tangerine', name: 'Tangerine', hex: '#FF8A00', categories: ['bright', 'rainbow'] },
  { id: 'peach', name: 'Peach', hex: '#FFCBA4', categories: ['pastel', 'nature'] },
  { id: 'yellow', name: 'Yellow', hex: '#FFEB3B', categories: ['basic', 'bright', 'rainbow'] },
  { id: 'sunflower', name: 'Sunflower', hex: '#FBC02D', categories: ['bright', 'nature'] },
  { id: 'gold', name: 'Gold', hex: '#FFD700', categories: ['special', 'bright'] },
  { id: 'lemon', name: 'Lemon', hex: '#FFF176', categories: ['pastel', 'bright'] },
  { id: 'lime', name: 'Lime', hex: '#CDDC39', categories: ['bright', 'nature'] },
  { id: 'light-green', name: 'Light Green', hex: '#8BC34A', categories: ['bright', 'nature'] },
  { id: 'green', name: 'Green', hex: '#4CAF50', categories: ['basic', 'rainbow', 'nature'] },
  { id: 'leaf-green', name: 'Leaf Green', hex: '#2E7D32', categories: ['nature', 'dark'] },
  { id: 'mint', name: 'Mint', hex: '#A5D6A7', categories: ['pastel', 'nature'] },
  { id: 'teal', name: 'Teal', hex: '#009688', categories: ['nature', 'special'] },
  { id: 'turquoise', name: 'Turquoise', hex: '#40E0D0', categories: ['bright', 'special'] },
  { id: 'aqua', name: 'Aqua', hex: '#00BCD4', categories: ['bright', 'rainbow'] },
  { id: 'sky-blue', name: 'Sky Blue', hex: '#81D4FA', categories: ['pastel', 'nature'] },
  { id: 'light-blue', name: 'Light Blue', hex: '#4FC3F7', categories: ['bright', 'pastel'] },
  { id: 'blue', name: 'Blue', hex: '#2196F3', categories: ['basic', 'bright', 'rainbow'] },
  { id: 'royal-blue', name: 'Royal Blue', hex: '#2962FF', categories: ['bright', 'rainbow'] },
  { id: 'navy', name: 'Navy', hex: '#1A237E', categories: ['dark'] },
  { id: 'indigo', name: 'Indigo', hex: '#3F51B5', categories: ['rainbow', 'dark'] },
  { id: 'lavender', name: 'Lavender', hex: '#B39DDB', categories: ['pastel', 'special'] },
  { id: 'purple', name: 'Purple', hex: '#9C27B0', categories: ['basic', 'bright', 'rainbow'] },
  { id: 'violet', name: 'Violet', hex: '#7E57C2', categories: ['rainbow', 'special'] },
  { id: 'plum', name: 'Plum', hex: '#8E4585', categories: ['dark', 'special'] },
  { id: 'magenta', name: 'Magenta', hex: '#E91E63', categories: ['bright', 'rainbow'] },
  { id: 'hot-pink', name: 'Hot Pink', hex: '#FF4081', categories: ['bright', 'special'] },
  { id: 'pink', name: 'Pink', hex: '#F48FB1', categories: ['basic', 'pastel'] },
  { id: 'baby-pink', name: 'Baby Pink', hex: '#F8BBD0', categories: ['pastel'] },
  { id: 'rose', name: 'Rose', hex: '#C2185B', categories: ['dark', 'special'] },
  { id: 'brown', name: 'Brown', hex: '#795548', categories: ['basic', 'nature'] },
  { id: 'chocolate', name: 'Chocolate', hex: '#5D4037', categories: ['nature', 'dark'] },
  { id: 'tan', name: 'Tan', hex: '#D7B899', categories: ['nature', 'pastel'] },
  { id: 'beige', name: 'Beige', hex: '#F5F5DC', categories: ['pastel', 'nature'] },
  { id: 'cream', name: 'Cream', hex: '#FFFDD0', categories: ['pastel'] },
  { id: 'sand', name: 'Sand', hex: '#E6C9A8', categories: ['nature', 'pastel'] },
  { id: 'black', name: 'Black', hex: '#212121', categories: ['basic', 'dark'] },
  { id: 'charcoal', name: 'Charcoal', hex: '#424242', categories: ['dark'] },
  { id: 'dark-grey', name: 'Dark Grey', hex: '#616161', categories: ['dark'] },
  { id: 'grey', name: 'Grey', hex: '#9E9E9E', categories: ['basic'] },
  { id: 'light-grey', name: 'Light Grey', hex: '#E0E0E0', categories: ['pastel'] },
  { id: 'white', name: 'White', hex: '#FFFFFF', categories: ['basic'] },
  { id: 'snow', name: 'Snow', hex: '#FFFAFA', categories: ['pastel', 'special'] },
  { id: 'silver', name: 'Silver', hex: '#C0C0C0', categories: ['special'] },
  { id: 'mint-cream', name: 'Mint Cream', hex: '#E8F5E9', categories: ['pastel'] },
  { id: 'pale-yellow', name: 'Pale Yellow', hex: '#FFF9C4', categories: ['pastel'] },
  { id: 'butter', name: 'Butter', hex: '#FFE082', categories: ['pastel'] },
  { id: 'peach-pink', name: 'Peach Pink', hex: '#FFCCBC', categories: ['pastel'] },
  { id: 'salmon', name: 'Salmon', hex: '#FA8072', categories: ['bright', 'pastel'] },
  { id: 'aqua-blue', name: 'Aqua Blue', hex: '#80DEEA', categories: ['pastel', 'nature'] },
  { id: 'ice-blue', name: 'Ice Blue', hex: '#E1F5FE', categories: ['pastel', 'special'] },
  { id: 'sea-green', name: 'Sea Green', hex: '#66BB6A', categories: ['nature', 'bright'] },
  { id: 'forest-green', name: 'Forest Green', hex: '#1B5E20', categories: ['nature', 'dark'] },
  { id: 'lilac', name: 'Lilac', hex: '#CE93D8', categories: ['pastel', 'special'] },
  { id: 'orchid', name: 'Orchid', hex: '#BA68C8', categories: ['bright', 'special'] },
  { id: 'periwinkle', name: 'Periwinkle', hex: '#9FA8DA', categories: ['pastel', 'special'] },
  { id: 'raspberry', name: 'Raspberry', hex: '#D81B60', categories: ['bright', 'special'] },
  { id: 'brick-red', name: 'Brick Red', hex: '#B71C1C', categories: ['dark', 'nature'] },
  { id: 'mustard', name: 'Mustard', hex: '#D4A017', categories: ['nature', 'special'] },
  { id: 'copper', name: 'Copper', hex: '#B87333', categories: ['special', 'nature'] },
  { id: 'midnight-blue', name: 'Midnight Blue', hex: '#283593', categories: ['dark', 'special'] },
];

export const DEFAULT_FILL_COLOR = '#FFFFFF';
export const DEFAULT_SELECTED_COLOR = '#2196F3';

export function getColorsByCategory(category: PaletteCategory): ColorSwatch[] {
  if (category === 'all') {
    return COLOR_PALETTE;
  }
  return COLOR_PALETTE.filter((swatch) => swatch.categories.includes(category));
}

export function isLightHex(hex: string): boolean {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.substring(0, 2), 16);
  const g = parseInt(clean.substring(2, 4), 16);
  const b = parseInt(clean.substring(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.72;
}
