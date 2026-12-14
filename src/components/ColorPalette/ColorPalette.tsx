import React, { useMemo, useRef } from 'react';
import { Check, ChevronLeft, ChevronRight, Eraser } from 'lucide-react';
import type { PaletteCategory, ToolMode } from '../../types';
import {
  COLOR_PALETTE,
  PALETTE_TABS,
  getColorsByCategory,
  isLightHex,
} from '../../data/colors';

interface ColorPaletteProps {
  selectedColor: string;
  toolMode: ToolMode;
  activeCategory: PaletteCategory;
  onSelectCategory: (category: PaletteCategory) => void;
  onSelectColor: (hex: string) => void;
}

export const ColorPalette: React.FC<ColorPaletteProps> = ({
  selectedColor,
  toolMode,
  activeCategory,
  onSelectCategory,
  onSelectColor,
}) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const visibleSwatches = useMemo(
    () => getColorsByCategory(activeCategory),
    [activeCategory]
  );

  const selectedSwatch = useMemo(
    () =>
      COLOR_PALETTE.find(
        (swatch) => swatch.hex.toUpperCase() === selectedColor.toUpperCase()
      ),
    [selectedColor]
  );

  const scrollByAmount = (delta: number) => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: delta, behavior: 'smooth' });
    }
  };

  return (
    <section
      aria-label="Color palette"
      className="bg-white border-t lg:border-t-0 lg:border-l border-slate-200/90 px-3 py-2.5 sm:px-4 sm:py-3 lg:p-4 lg:rounded-3xl lg:border lg:shadow-xs flex flex-col gap-2.5"
    >
      {/* Active color readout + category tabs */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0 shrink-0">
          {toolMode === 'eraser' ? (
            <span
              className="w-8 h-8 rounded-full border-2 border-rose-500 bg-rose-50 flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <Eraser className="w-4 h-4 text-rose-600" />
            </span>
          ) : (
            <span
              className="w-8 h-8 rounded-full border-2 border-slate-800 shadow-xs shrink-0"
              style={{ backgroundColor: selectedColor }}
              aria-hidden="true"
            />
          )}
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-900 truncate leading-tight">
              {toolMode === 'eraser'
                ? 'Eraser'
                : selectedSwatch?.name || selectedColor}
            </p>
            <p className="text-xs text-slate-500 leading-tight hidden sm:block">
              {toolMode === 'eraser'
                ? 'Tap a shape to erase'
                : `${visibleSwatches.length} colors`}
            </p>
          </div>
        </div>

        {/* Category Filter Bar */}
        <div
          role="tablist"
          aria-label="Color groups"
          className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5"
        >
          {PALETTE_TABS.map((tab) => {
            const isActive = tab.id === activeCategory;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectCategory(tab.id)}
                className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-sky-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Swatches — horizontal scroll on mobile/tablet portrait, comfortable grid on large desktop sidebar */}
      <div className="relative flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => scrollByAmount(-240)}
          aria-label="Scroll colors left"
          className="hidden sm:flex lg:hidden items-center justify-center min-w-[40px] min-h-[44px] rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 shrink-0"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div
          ref={scrollRef}
          className="flex lg:grid lg:grid-cols-6 xl:grid-cols-7 items-center gap-2 sm:gap-2.5 overflow-x-auto lg:overflow-y-auto lg:max-h-[420px] no-scrollbar py-1.5 px-1 w-full"
        >
          {visibleSwatches.map((swatch) => {
            const isSelected =
              toolMode === 'paint' &&
              selectedColor.toUpperCase() === swatch.hex.toUpperCase();
            const isLight = isLightHex(swatch.hex);

            return (
              <button
                key={swatch.id}
                type="button"
                aria-label={`${swatch.name} (${swatch.hex})`}
                aria-pressed={isSelected}
                title={swatch.name}
                onClick={() => onSelectColor(swatch.hex)}
                className={`relative flex items-center justify-center w-12 h-12 min-w-[48px] min-h-[48px] rounded-full shrink-0 transition-transform active:scale-95 ${
                  isSelected
                    ? 'scale-110 ring-4 ring-sky-600 ring-offset-2 z-10 shadow-md'
                    : 'hover:scale-105'
                } ${isLight ? 'border-2 border-slate-300' : 'border-2 border-black/15'}`}
                style={{ backgroundColor: swatch.hex }}
              >
                {isSelected && (
                  <Check
                    className={`w-6 h-6 stroke-[3] ${
                      isLight ? 'text-slate-900' : 'text-white drop-shadow-xs'
                    }`}
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => scrollByAmount(240)}
          aria-label="Scroll colors right"
          className="hidden sm:flex lg:hidden items-center justify-center min-w-[40px] min-h-[44px] rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 shrink-0"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </section>
  );
};
