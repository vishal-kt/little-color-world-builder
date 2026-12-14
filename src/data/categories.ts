import type { CategoryInfo, IllustrationCategory } from '../types';

export const CATEGORIES: CategoryInfo[] = [
  {
    id: 'animals',
    name: 'Animals',
    shortName: 'Animals',
    description: 'Friendly pets and wild buddies',
    bgClass: 'bg-[#FFF5E8]',
    accentColor: '#EA580C',
    iconName: 'paw',
  },
  {
    id: 'dinosaurs',
    name: 'Dinosaurs',
    shortName: 'Dinos',
    description: 'Gentle prehistoric pals',
    bgClass: 'bg-[#ECFDF3]',
    accentColor: '#16A34A',
    iconName: 'dino',
  },
  {
    id: 'vehicles',
    name: 'Vehicles',
    shortName: 'Vehicles',
    description: 'Cars, trains, planes, and rockets',
    bgClass: 'bg-[#EBF7FF]',
    accentColor: '#0284C7',
    iconName: 'car',
  },
  {
    id: 'underwater',
    name: 'Underwater World',
    shortName: 'Ocean',
    description: 'Ocean friends and coral reefs',
    bgClass: 'bg-[#E6FAFB]',
    accentColor: '#0891B2',
    iconName: 'fish',
  },
  {
    id: 'farm',
    name: 'Farm',
    shortName: 'Farm',
    description: 'Barnyard animals and harvest fun',
    bgClass: 'bg-[#FFF9E6]',
    accentColor: '#CA8A04',
    iconName: 'barn',
  },
  {
    id: 'fantasy',
    name: 'Fantasy & Fairy Tales',
    shortName: 'Fantasy',
    description: 'Castles, unicorns, and magic',
    bgClass: 'bg-[#F5F0FF]',
    accentColor: '#7C3AED',
    iconName: 'castle',
  },
  {
    id: 'space',
    name: 'Space',
    shortName: 'Space',
    description: 'Planets, stars, and astronauts',
    bgClass: 'bg-[#EEF2FF]',
    accentColor: '#4F46E5',
    iconName: 'rocket',
  },
  {
    id: 'food',
    name: 'Food & Fruits',
    shortName: 'Food',
    description: 'Sweet treats and fresh fruits',
    bgClass: 'bg-[#FFF0F4]',
    accentColor: '#E11D48',
    iconName: 'apple',
  },
  {
    id: 'nature',
    name: 'Nature & Flowers',
    shortName: 'Nature',
    description: 'Trees, gardens, and butterflies',
    bgClass: 'bg-[#F0FDF4]',
    accentColor: '#15803D',
    iconName: 'flower',
  },
  {
    id: 'objects',
    name: 'Everyday Objects',
    shortName: 'Toys',
    description: 'Favorite toys and happy things',
    bgClass: 'bg-[#FFF4ED]',
    accentColor: '#D97706',
    iconName: 'star',
  },
];

export const CATEGORY_MAP: Record<IllustrationCategory, CategoryInfo> = CATEGORIES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<IllustrationCategory, CategoryInfo>
);
