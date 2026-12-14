import React from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Download,
  Eraser,
  Redo2,
  RotateCcw,
  Save,
  Undo2,
} from 'lucide-react';
import type { ToolMode } from '../../types';

interface DrawingToolbarProps {
  title: string;
  canUndo: boolean;
  canRedo: boolean;
  toolMode: ToolMode;
  isSaving: boolean;
  isExporting: boolean;
  hasPrev: boolean;
  hasNext: boolean;
  onBack: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onToggleEraser: () => void;
  onRequestClear: () => void;
  onSave: () => void;
  onExport: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export const DrawingToolbar: React.FC<DrawingToolbarProps> = ({
  title,
  canUndo,
  canRedo,
  toolMode,
  isSaving,
  isExporting,
  hasPrev,
  hasNext,
  onBack,
  onUndo,
  onRedo,
  onToggleEraser,
  onRequestClear,
  onSave,
  onExport,
  onPrev,
  onNext,
}) => {
  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-slate-200/90 px-2.5 sm:px-4 py-2 shrink-0">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
        {/* Left: Back + Title + Prev/Next */}
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to gallery"
            className="min-w-[44px] min-h-[44px] px-2.5 sm:px-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm flex items-center justify-center gap-1.5 active:scale-95 transition shrink-0 whitespace-nowrap"
          >
            <ArrowLeft className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="hidden md:inline">Back</span>
          </button>

          <div className="hidden sm:flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onPrev}
              disabled={!hasPrev}
              aria-label="Previous picture"
              title="Previous picture"
              className="min-w-[44px] min-h-[44px] rounded-2xl bg-slate-100 hover:bg-slate-200 disabled:opacity-35 disabled:pointer-events-none text-slate-700 flex items-center justify-center active:scale-95 transition"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onNext}
              disabled={!hasNext}
              aria-label="Next picture"
              title="Next picture"
              className="min-w-[44px] min-h-[44px] rounded-2xl bg-slate-100 hover:bg-slate-200 disabled:opacity-35 disabled:pointer-events-none text-slate-700 flex items-center justify-center active:scale-95 transition"
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <h1 className="font-display text-base sm:text-lg font-semibold text-slate-900 truncate max-w-[110px] sm:max-w-[180px] lg:max-w-[260px] ml-1">
            {title}
          </h1>
        </div>

        {/* Right: Primary Coloring Tools */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            aria-label="Undo"
            title="Undo"
            className="min-w-[44px] min-h-[44px] sm:px-3 rounded-2xl bg-slate-100 hover:bg-slate-200 disabled:opacity-35 disabled:pointer-events-none text-slate-800 font-bold text-sm flex items-center justify-center gap-1.5 active:scale-95 transition whitespace-nowrap"
          >
            <Undo2 className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="hidden xl:inline">Undo</span>
          </button>

          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            aria-label="Redo"
            title="Redo"
            className="min-w-[44px] min-h-[44px] sm:px-3 rounded-2xl bg-slate-100 hover:bg-slate-200 disabled:opacity-35 disabled:pointer-events-none text-slate-800 font-bold text-sm flex items-center justify-center gap-1.5 active:scale-95 transition whitespace-nowrap"
          >
            <Redo2 className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="hidden xl:inline">Redo</span>
          </button>

          <button
            type="button"
            onClick={onToggleEraser}
            aria-label="Eraser"
            aria-pressed={toolMode === 'eraser'}
            title="Eraser"
            className={`min-w-[44px] min-h-[44px] sm:px-3 rounded-2xl font-bold text-sm flex items-center justify-center gap-1.5 active:scale-95 transition whitespace-nowrap ${
              toolMode === 'eraser'
                ? 'bg-rose-600 text-white shadow-sm ring-2 ring-rose-300'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
            }`}
          >
            <Eraser className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="hidden lg:inline">Eraser</span>
          </button>

          <button
            type="button"
            onClick={onRequestClear}
            aria-label="Clear page"
            title="Clear page"
            className="min-w-[44px] min-h-[44px] sm:px-3 rounded-2xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 font-bold text-sm flex items-center justify-center gap-1.5 active:scale-95 transition whitespace-nowrap"
          >
            <RotateCcw className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="hidden xl:inline">Clear</span>
          </button>

          <button
            type="button"
            onClick={onSave}
            disabled={isSaving}
            aria-label="Save artwork"
            title="Save artwork"
            className="min-w-[44px] min-h-[44px] px-3 sm:px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold text-sm flex items-center justify-center gap-1.5 shadow-xs active:scale-95 transition whitespace-nowrap"
          >
            <Save className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">{isSaving ? 'Saving...' : 'Save'}</span>
          </button>

          <button
            type="button"
            onClick={onExport}
            disabled={isExporting}
            aria-label="Download Picture"
            title="Download Picture"
            className="min-w-[44px] min-h-[44px] px-2.5 sm:px-3.5 rounded-2xl bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white font-bold text-sm flex items-center justify-center gap-1.5 shadow-xs active:scale-95 transition whitespace-nowrap"
          >
            <Download className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="hidden md:inline">
              {isExporting ? 'Saving...' : 'Download'}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
