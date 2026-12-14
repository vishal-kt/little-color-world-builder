import React, { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ILLUSTRATIONS, getIllustrationById } from '../../data/illustrations';
import type { IllustrationDefinition, PaletteCategory, ParsedSvgDocument } from '../../types';
import { loadIllustrationSvg } from '../../services/illustrationService/svgLoader';
import {
  coloringReducer,
  createInitialEditorState,
} from '../../state/coloringReducer';
import {
  clearDraft,
  getArtwork,
  loadDraft,
  recordRecentIllustration,
  saveArtwork,
  saveDraft,
} from '../../services/artworkStorage/artworkDb';
import {
  exportArtworkAsPng,
  generateArtworkPreviewBlob,
} from '../../services/exportService/pngExport';
import { ColoringCanvas } from '../../components/ColoringCanvas/ColoringCanvas';
import { ColorPalette } from '../../components/ColorPalette/ColorPalette';
import { DrawingToolbar } from '../../components/DrawingToolbar/DrawingToolbar';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { CelebrationToast } from '../../components/Celebration/CelebrationToast';

interface EditorPageProps {
  mode: 'new' | 'artwork';
}

export const EditorPage: React.FC<EditorPageProps> = ({ mode }) => {
  const { illustrationId, artworkId } = useParams<{
    illustrationId?: string;
    artworkId?: string;
  }>();
  const navigate = useNavigate();

  const [illustration, setIllustration] = useState<IllustrationDefinition | null>(null);
  const [parsedSvg, setParsedSvg] = useState<ParsedSvgDocument | null>(null);
  const [activeArtworkId, setActiveArtworkId] = useState<string | undefined>(artworkId);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [paletteCategory, setPaletteCategory] = useState<PaletteCategory>('all');
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [toast, setToast] = useState<{ message: string; tone: 'success' | 'error' } | null>(null);

  const [state, dispatch] = useReducer(coloringReducer, undefined, () =>
    createInitialEditorState()
  );

  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string, tone: 'success' | 'error' = 'success') => {
    setToast({ message, tone });
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Load illustration or saved artwork
  useEffect(() => {
    let cancelled = false;

    async function loadSession() {
      setLoading(true);
      setErrorMessage(null);

      try {
        let targetIllustration: IllustrationDefinition | undefined;
        let savedColors: Record<string, string> | undefined;
        let resolvedArtworkId: string | undefined;

        if (mode === 'artwork' && artworkId) {
          const record = await getArtwork(artworkId);
          if (!record) {
            if (!cancelled) {
              setErrorMessage("Oops! We couldn't find that saved picture.");
              setLoading(false);
            }
            return;
          }
          resolvedArtworkId = record.id;
          savedColors = record.regionColors;
          targetIllustration = getIllustrationById(record.illustrationId);
        } else if (illustrationId) {
          targetIllustration = getIllustrationById(illustrationId);
          savedColors = loadDraft(illustrationId);
        }

        if (!targetIllustration) {
          if (!cancelled) {
            setErrorMessage("Oops! This picture couldn't open. Try another one.");
            setLoading(false);
          }
          return;
        }

        const doc = await loadIllustrationSvg(targetIllustration);
        if (cancelled) return;

        setIllustration(targetIllustration);
        setParsedSvg(doc);
        setActiveArtworkId(resolvedArtworkId);
        recordRecentIllustration(targetIllustration.id);

        dispatch({
          type: 'INIT_SESSION',
          regionIds: doc.regionIds,
          initialColors: savedColors,
        });
        setLoading(false);
      } catch {
        if (!cancelled) {
          setErrorMessage("Oops! This picture couldn't open. Try another one.");
          setLoading(false);
        }
      }
    }

    loadSession();
    return () => {
      cancelled = true;
    };
  }, [mode, illustrationId, artworkId]);

  // Preserve current unsaved coloring session in draft storage so navigation never loses work
  useEffect(() => {
    if (!illustration || loading) return;
    if (Object.keys(state.regionColors).length === 0) return;
    const draftKey = activeArtworkId ? `art:${activeArtworkId}` : illustration.id;
    saveDraft(draftKey, state.regionColors);
  }, [illustration, activeArtworkId, state.regionColors, loading]);

  // Keyboard shortcuts for parent-assisted desktop usage
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'z') {
        event.preventDefault();
        if (event.shiftKey) {
          dispatch({ type: 'REDO' });
        } else {
          dispatch({ type: 'UNDO' });
        }
      } else if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'y') {
        event.preventDefault();
        dispatch({ type: 'REDO' });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const currentIndex = useMemo(() => {
    if (!illustration) return -1;
    return ILLUSTRATIONS.findIndex((item) => item.id === illustration.id);
  }, [illustration]);

  const prevIllustration =
    currentIndex > 0 ? ILLUSTRATIONS[currentIndex - 1] : null;
  const nextIllustration =
    currentIndex >= 0 && currentIndex < ILLUSTRATIONS.length - 1
      ? ILLUSTRATIONS[currentIndex + 1]
      : null;

  const handleTapRegion = useCallback((regionId: string) => {
    dispatch({ type: 'TAP_REGION', regionId });
  }, []);

  const handleSelectColor = useCallback((hex: string) => {
    dispatch({ type: 'SELECT_COLOR', color: hex });
  }, []);

  const handleToggleEraser = useCallback(() => {
    dispatch({
      type: 'SET_TOOL_MODE',
      mode: state.toolMode === 'eraser' ? 'paint' : 'eraser',
    });
  }, [state.toolMode]);

  const handleConfirmClear = useCallback(() => {
    dispatch({ type: 'CLEAR_ALL' });
    setShowClearConfirm(false);
    showToast('Page cleared! Tap Undo if you want it back.');
  }, [showToast]);

  const handleSave = useCallback(async () => {
    if (!illustration || !parsedSvg) return;
    setIsSaving(true);
    try {
      const previewBlob = await generateArtworkPreviewBlob(
        parsedSvg,
        state.regionColors
      );
      const saved = await saveArtwork({
        id: activeArtworkId,
        illustrationId: illustration.id,
        title: illustration.title,
        regionColors: state.regionColors,
        previewBlob,
      });
      setActiveArtworkId(saved.id);
      clearDraft(illustration.id);
      dispatch({ type: 'MARK_SAVED' });
      showToast('Picture saved to My Artwork!');
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "We couldn't save this picture on this device. Please try again.";
      showToast(msg, 'error');
    } finally {
      setIsSaving(false);
    }
  }, [illustration, parsedSvg, state.regionColors, activeArtworkId, showToast]);

  const handleExport = useCallback(async () => {
    if (!illustration || !parsedSvg) return;
    setIsExporting(true);
    try {
      await exportArtworkAsPng(parsedSvg, state.regionColors, illustration.title);
      showToast('Picture downloaded as PNG!');
    } catch {
      showToast(
        "We couldn't download this picture right now. Please try again.",
        'error'
      );
    } finally {
      setIsExporting(false);
    }
  }, [illustration, parsedSvg, state.regionColors, showToast]);

  const handleBack = useCallback(() => {
    if (mode === 'artwork') {
      navigate('/artwork');
    } else if (illustration) {
      navigate(`/gallery/${illustration.category}`);
    } else {
      navigate('/gallery');
    }
  }, [mode, illustration, navigate]);

  const handleNavigateSibling = useCallback(
    (target: IllustrationDefinition | null) => {
      if (!target) return;
      navigate(`/color/${target.id}`);
    },
    [navigate]
  );

  if (loading) {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center bg-[#FAFBFD] p-6 text-center gap-3">
        <div className="w-12 h-12 rounded-full border-4 border-sky-200 border-t-sky-600 animate-spin" />
        <p className="font-display text-xl font-semibold text-slate-700">
          Getting your coloring page ready...
        </p>
      </div>
    );
  }

  if (errorMessage || !illustration || !parsedSvg) {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center bg-[#FAFBFD] p-6 text-center">
        <div className="max-w-md rounded-3xl bg-white border border-slate-200 p-8 shadow-sm space-y-4">
          <h1 className="font-display text-2xl font-bold text-slate-900">
            {errorMessage || "Oops! This picture couldn't open. Try another one."}
          </h1>
          <p className="text-slate-600">
            Let&apos;s pick another fun page from the coloring book.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <Link
              to="/gallery"
              className="inline-flex items-center justify-center min-h-[48px] px-6 py-3 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-base transition"
            >
              Open Coloring Book
            </Link>
            <Link
              to="/"
              className="inline-flex items-center justify-center min-h-[48px] px-6 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-base transition"
            >
              Go Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-dvh flex flex-col bg-[#FAFBFD] overflow-hidden">
      <DrawingToolbar
        title={illustration.title}
        canUndo={state.undoStack.length > 0}
        canRedo={state.redoStack.length > 0}
        toolMode={state.toolMode}
        isSaving={isSaving}
        isExporting={isExporting}
        hasPrev={Boolean(prevIllustration)}
        hasNext={Boolean(nextIllustration)}
        onBack={handleBack}
        onUndo={() => dispatch({ type: 'UNDO' })}
        onRedo={() => dispatch({ type: 'REDO' })}
        onToggleEraser={handleToggleEraser}
        onRequestClear={() => setShowClearConfirm(true)}
        onSave={handleSave}
        onExport={handleExport}
        onPrev={() => handleNavigateSibling(prevIllustration)}
        onNext={() => handleNavigateSibling(nextIllustration)}
      />

      <CelebrationToast message={toast?.message ?? null} tone={toast?.tone} />

      {/* Main Editor Workspace: Canvas fills viewport; palette docks below on mobile/tablet and beside on desktop */}
      <div className="flex-1 min-h-0 max-w-7xl w-full mx-auto flex flex-col lg:grid lg:grid-cols-12 lg:gap-6 lg:p-5 overflow-hidden">
        {/* Canvas Area */}
        <div className="flex-1 min-h-0 lg:col-span-7 xl:col-span-8 flex flex-col items-center justify-center p-2.5 sm:p-4 lg:p-0 relative">
          <div className="w-full h-full flex items-center justify-center">
            <ColoringCanvas
              document={parsedSvg}
              regionColors={state.regionColors}
              onTapRegion={handleTapRegion}
              title={illustration.title}
              className="w-full h-full max-w-[min(100%,calc(100dvh-230px))] lg:max-w-[min(100%,calc(100dvh-130px))] aspect-square"
            />
          </div>

          {/* Mobile quick prev/next bar for tiny screens where toolbar hides arrows */}
          <div className="sm:hidden flex items-center justify-between w-full max-w-md pt-1.5 px-1">
            <button
              type="button"
              onClick={() => handleNavigateSibling(prevIllustration)}
              disabled={!prevIllustration}
              aria-label="Previous picture"
              className="inline-flex items-center gap-1 min-h-[40px] px-3 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 disabled:opacity-35"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Prev</span>
            </button>
            <span className="text-xs font-bold text-slate-500">
              Tap a shape to color
            </span>
            <button
              type="button"
              onClick={() => handleNavigateSibling(nextIllustration)}
              disabled={!nextIllustration}
              aria-label="Next picture"
              className="inline-flex items-center gap-1 min-h-[40px] px-3 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 disabled:opacity-35"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Color Palette Area */}
        <div className="shrink-0 lg:col-span-5 xl:col-span-4 lg:self-center pb-safe lg:pb-0">
          <ColorPalette
            selectedColor={state.selectedColor}
            toolMode={state.toolMode}
            activeCategory={paletteCategory}
            onSelectCategory={setPaletteCategory}
            onSelectColor={handleSelectColor}
          />
        </div>
      </div>

      <ConfirmDialog
        open={showClearConfirm}
        title="Start this page fresh?"
        message="This will clear all colors on the page. You can still tap Undo right after if you change your mind."
        confirmLabel="Clear Page"
        cancelLabel="Keep Colors"
        tone="danger"
        onConfirm={handleConfirmClear}
        onCancel={() => setShowClearConfirm(false)}
      />
    </div>
  );
};
