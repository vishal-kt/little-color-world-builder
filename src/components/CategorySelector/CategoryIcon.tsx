import React from 'react';
import {
  Apple,
  Car,
  Castle,
  Fish,
  Flower2,
  Home,
  PawPrint,
  Rocket,
  Sparkles,
  Star,
} from 'lucide-react';
import type { IllustrationCategory } from '../../types';

export const CategoryIcon: React.FC<{
  category: IllustrationCategory;
  className?: string;
}> = ({ category, className = 'w-6 h-6' }) => {
  switch (category) {
    case 'animals':
      return <PawPrint className={className} aria-hidden="true" />;
    case 'dinosaurs':
      return <Sparkles className={className} aria-hidden="true" />;
    case 'vehicles':
      return <Car className={className} aria-hidden="true" />;
    case 'underwater':
      return <Fish className={className} aria-hidden="true" />;
    case 'farm':
      return <Home className={className} aria-hidden="true" />;
    case 'fantasy':
      return <Castle className={className} aria-hidden="true" />;
    case 'space':
      return <Rocket className={className} aria-hidden="true" />;
    case 'food':
      return <Apple className={className} aria-hidden="true" />;
    case 'nature':
      return <Flower2 className={className} aria-hidden="true" />;
    case 'objects':
      return <Star className={className} aria-hidden="true" />;
  }
};
