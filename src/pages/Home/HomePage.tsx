import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Images, Palette } from 'lucide-react';
import { CATEGORIES } from '../../data/categories';
import { ILLUSTRATIONS, getIllustrationById } from '../../data/illustrations';
import { listArtworks, getRecentIllustrations } from '../../services/artworkStorage/artworkDb';
import type { ArtworkRecord } from '../../types';
import { MascotHeroIllustration } from '../../components/ui/MascotLogo';
import { CategoryIcon } from '../../components/CategorySelector/CategoryIcon';
import { IllustrationCard } from '../../components/IllustrationCard/IllustrationCard';
import { ArtworkPreview } from '../../components/ArtworkPreview/ArtworkPreview';

export const HomePage: React.FC = () => {
  const [savedArtworks, setSavedArtworks] = useState<ArtworkRecord[]>([]);
  const [recentIds, setRecentIds] = useState<string[]>([]);

  useEffect(() => {
    setRecentIds(getRecentIllustrations());
    listArtworks()
      .then((records) => setSavedArtworks(records.slice(0, 4)))
      .catch(() => setSavedArtworks([]));
  }, []);

  const recentIllustrations = recentIds
    .map((id) => getIllustrationById(id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
    .slice(0, 4);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-24 md:pb-14 space-y-12">
      {/* Hero Section: Two-column balanced layout */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 rounded-3xl bg-white border border-slate-200/90 p-6 sm:p-10 flex flex-col justify-between shadow-xs">
          <div className="space-y-4">
            <p className="text-sm font-bold text-sky-700">
              Kids Coloring Playground · Ages 3–6 · Works Offline
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-slate-900 leading-tight text-balance">
              Pick a picture, choose a color, and tap to paint!
            </h1>
            <p className="text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed">
              Explore {ILLUSTRATIONS.length} friendly coloring pages with 64 bright crayon colors.
              Color any animal, dinosaur, or rocket any way you imagine.
            </p>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
            <Link
              to="/gallery"
              className="inline-flex items-center justify-center gap-2.5 min-h-[56px] px-7 py-3.5 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-display text-lg font-semibold shadow-sm active:scale-[0.98] transition whitespace-nowrap"
            >
              <Palette className="w-6 h-6 shrink-0" aria-hidden="true" />
              <span>Start Coloring</span>
            </Link>

            <Link
              to="/artwork"
              className="inline-flex items-center justify-center gap-2.5 min-h-[56px] px-6 py-3.5 rounded-2xl bg-[#FFF8DC] hover:bg-amber-100 border border-amber-200 text-slate-900 font-display text-lg font-semibold active:scale-[0.98] transition whitespace-nowrap"
            >
              <Images className="w-5 h-5 text-amber-700 shrink-0" aria-hidden="true" />
              <span>My Artwork</span>
              {savedArtworks.length > 0 && (
                <span className="text-sm font-sans font-bold text-amber-800 tabular-nums">
                  ({savedArtworks.length})
                </span>
              )}
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-3xl bg-[#EBF7FF] border border-sky-200/70 p-4 flex items-center justify-center overflow-hidden">
          <MascotHeroIllustration className="w-full h-full max-h-[340px] object-contain" />
        </div>
      </section>

      {/* Category Shortcuts */}
      <section aria-labelledby="categories-heading" className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2
              id="categories-heading"
              className="font-display text-2xl sm:text-3xl font-bold text-slate-900"
            >
              Browse Categories
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-1">
              Tap a fun world to pick your next coloring page.
            </p>
          </div>
          <Link
            to="/gallery"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-sky-700 hover:text-sky-900 whitespace-nowrap shrink-0 min-h-[44px] px-2"
          >
            <span>See all</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4">
          {CATEGORIES.map((category) => {
            const count = ILLUSTRATIONS.filter((item) => item.category === category.id).length;
            return (
              <Link
                key={category.id}
                to={`/gallery/${category.id}`}
                className={`group rounded-3xl ${category.bgClass} border border-black/5 p-5 flex flex-col justify-between min-h-[132px] hover:shadow-md active:scale-[0.98] transition`}
              >
                <div
                  className="w-12 h-12 rounded-2xl bg-white shadow-xs flex items-center justify-center"
                  style={{ color: category.accentColor }}
                >
                  <CategoryIcon category={category.id} className="w-6 h-6" />
                </div>
                <div className="mt-4">
                  <h3 className="font-display text-lg font-semibold text-slate-900 leading-tight">
                    {category.shortName}
                  </h3>
                  <p className="text-xs font-semibold text-slate-600 mt-0.5 tabular-nums">
                    {count} {count === 1 ? 'page' : 'pages'}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Recently Saved Artwork OR Friendly Empty State */}
      <section aria-labelledby="recent-artwork-heading" className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2
              id="recent-artwork-heading"
              className="font-display text-2xl sm:text-3xl font-bold text-slate-900"
            >
              Recently Colored
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-1">
              Open a saved picture to keep coloring or download it.
            </p>
          </div>
          {savedArtworks.length > 0 && (
            <Link
              to="/artwork"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-sky-700 hover:text-sky-900 whitespace-nowrap shrink-0 min-h-[44px] px-2"
            >
              <span>My Artwork</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          )}
        </div>

        {savedArtworks.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {savedArtworks.map((art) => (
              <Link
                key={art.id}
                to={`/artwork/${art.id}`}
                className="group rounded-3xl bg-white border border-slate-200/90 p-3.5 hover:shadow-md hover:border-sky-300 transition flex flex-col gap-3"
              >
                <div className="aspect-square w-full rounded-2xl bg-slate-50 p-2 overflow-hidden">
                  <ArtworkPreview artwork={art} />
                </div>
                <div className="px-1">
                  <h3 className="font-display text-base font-semibold text-slate-900 truncate">
                    {art.title}
                  </h3>
                  <p className="text-xs font-semibold text-slate-500">
                    Saved {new Date(art.updatedAt).toLocaleDateString()}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-3xl bg-white border border-slate-200/90 p-8 sm:p-10 text-center space-y-4">
            <h3 className="font-display text-2xl font-semibold text-slate-900">
              Your artwork will appear here!
            </h3>
            <p className="text-base text-slate-600 max-w-md mx-auto">
              Let&apos;s make your first picture! Everything saves safely right on this device.
            </p>
            <div>
              <Link
                to="/gallery"
                className="inline-flex items-center justify-center min-h-[48px] px-6 py-3 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-base shadow-xs transition"
              >
                Choose First Picture
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* Recently Opened Pages if user colored without saving yet */}
      {recentIllustrations.length > 0 && savedArtworks.length === 0 && (
        <section aria-labelledby="recent-pages-heading" className="space-y-4">
          <h2
            id="recent-pages-heading"
            className="font-display text-2xl font-bold text-slate-900"
          >
            Jump Back In
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {recentIllustrations.map((item) => (
              <IllustrationCard key={item.id} illustration={item} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
};
