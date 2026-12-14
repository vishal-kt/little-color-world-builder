import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Palette, Trash2 } from 'lucide-react';
import type { ArtworkRecord } from '../../types';
import { deleteArtwork, listArtworks } from '../../services/artworkStorage/artworkDb';
import { getIllustrationById } from '../../data/illustrations';
import { loadIllustrationSvg } from '../../services/illustrationService/svgLoader';
import { exportArtworkAsPng } from '../../services/exportService/pngExport';
import { ArtworkPreview } from '../../components/ArtworkPreview/ArtworkPreview';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { CelebrationToast } from '../../components/Celebration/CelebrationToast';

export const MyArtworkPage: React.FC = () => {
  const [artworks, setArtworks] = useState<ArtworkRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<ArtworkRecord | null>(null);
  const [exportingId, setExportingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; tone: 'success' | 'error' } | null>(null);

  const showToast = useCallback((message: string, tone: 'success' | 'error' = 'success') => {
    setToast({ message, tone });
    window.setTimeout(() => setToast(null), 2800);
  }, []);

  const refreshArtworks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const records = await listArtworks();
      setArtworks(records);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'We could not open your saved pictures right now.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshArtworks();
  }, [refreshArtworks]);

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    try {
      await deleteArtwork(pendingDelete.id);
      setArtworks((prev) => prev.filter((item) => item.id !== pendingDelete.id));
      showToast('Picture removed.');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Could not delete picture.',
        'error'
      );
    } finally {
      setPendingDelete(null);
    }
  };

  const handleExport = async (artwork: ArtworkRecord) => {
    const illustration = getIllustrationById(artwork.illustrationId);
    if (!illustration) {
      showToast("We couldn't download this picture right now. Please try again.", 'error');
      return;
    }
    setExportingId(artwork.id);
    try {
      const parsed = await loadIllustrationSvg(illustration);
      await exportArtworkAsPng(parsed, artwork.regionColors, artwork.title);
      showToast('Picture downloaded as PNG!');
    } catch {
      showToast(
        "We couldn't download this picture right now. Please try again.",
        'error'
      );
    } finally {
      setExportingId(null);
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-24 md:pb-14 space-y-6">
      <CelebrationToast message={toast?.message ?? null} tone={toast?.tone} />

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
            My Artwork
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1">
            Tap any saved picture to keep coloring or save it as a PNG.
          </p>
        </div>
        <Link
          to="/gallery"
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm shadow-xs transition whitespace-nowrap self-start sm:self-auto"
        >
          <Palette className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Color New Page</span>
        </Link>
      </div>

      {loading ? (
        <div className="py-16 flex flex-col items-center justify-center gap-3">
          <div className="w-10 h-10 rounded-full border-4 border-sky-200 border-t-sky-600 animate-spin" />
          <p className="text-slate-600 font-semibold">Loading your artwork...</p>
        </div>
      ) : error ? (
        <div className="rounded-3xl bg-white border border-rose-200 p-8 text-center space-y-4">
          <h2 className="font-display text-xl font-bold text-slate-900">{error}</h2>
          <button
            type="button"
            onClick={refreshArtworks}
            className="min-h-[48px] px-6 py-3 rounded-2xl bg-sky-600 text-white font-bold text-sm"
          >
            Try Again
          </button>
        </div>
      ) : artworks.length === 0 ? (
        <div className="rounded-3xl bg-white border border-slate-200/90 p-10 sm:p-14 text-center space-y-4">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Your artwork will appear here. Let&apos;s make your first picture!
          </h2>
          <p className="text-base text-slate-600 max-w-md mx-auto">
            Choose any animal, dinosaur, or rocket, color it with your favorite crayons, and tap Save.
          </p>
          <div className="pt-2">
            <Link
              to="/gallery"
              className="inline-flex items-center justify-center min-h-[52px] px-7 py-3 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-display text-lg font-semibold shadow-sm transition"
            >
              Start Coloring
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {artworks.map((artwork) => (
            <article
              key={artwork.id}
              className="rounded-3xl bg-white border border-slate-200/90 shadow-xs overflow-hidden flex flex-col"
            >
              <Link
                to={`/artwork/${artwork.id}`}
                className="block p-4 bg-[#F6FAFE] aspect-square overflow-hidden"
              >
                <ArtworkPreview artwork={artwork} />
              </Link>

              <div className="p-4 flex flex-col gap-3 flex-1 justify-between">
                <div>
                  <h2 className="font-display text-lg font-semibold text-slate-900 truncate">
                    {artwork.title}
                  </h2>
                  <p className="text-xs font-semibold text-slate-500 mt-0.5">
                    Updated {new Date(artwork.updatedAt).toLocaleDateString()} ·{' '}
                    {new Date(artwork.updatedAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <Link
                    to={`/artwork/${artwork.id}`}
                    className="flex-1 min-h-[44px] px-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm flex items-center justify-center transition whitespace-nowrap"
                  >
                    Continue
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleExport(artwork)}
                    disabled={exportingId === artwork.id}
                    aria-label={`Download ${artwork.title} as PNG`}
                    title="Download PNG"
                    className="min-w-[44px] min-h-[44px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition disabled:opacity-50"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingDelete(artwork)}
                    aria-label={`Delete ${artwork.title}`}
                    title="Delete picture"
                    className="min-w-[44px] min-h-[44px] rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 flex items-center justify-center transition"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete this picture?"
        message={
          pendingDelete
            ? `Are you sure you want to delete "${pendingDelete.title}" from this device?`
            : ''
        }
        confirmLabel="Delete"
        cancelLabel="Keep Picture"
        tone="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </main>
  );
};
