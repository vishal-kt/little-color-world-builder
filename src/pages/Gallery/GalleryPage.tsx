import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Search, X } from 'lucide-react';
import { CATEGORIES, CATEGORY_MAP } from '../../data/categories';
import { ILLUSTRATIONS } from '../../data/illustrations';
import type { IllustrationCategory } from '../../types';
import { IllustrationCard } from '../../components/IllustrationCard/IllustrationCard';
import { CategoryIcon } from '../../components/CategorySelector/CategoryIcon';

export const GalleryPage: React.FC = () => {
  const { category } = useParams<{ category?: string }>();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const activeCategory: IllustrationCategory | 'all' =
    category && category in CATEGORY_MAP ? (category as IllustrationCategory) : 'all';

  const activeCategoryInfo =
    activeCategory !== 'all' ? CATEGORY_MAP[activeCategory] : null;

  const filteredIllustrations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ILLUSTRATIONS.filter((item) => {
      const matchesCategory =
        activeCategory === 'all' || item.category === activeCategory;
      const matchesQuery =
        q.length === 0 ||
        item.title.toLowerCase().includes(q) ||
        CATEGORY_MAP[item.category].name.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [activeCategory, searchQuery]);

  const handleSelectCategory = (next: IllustrationCategory | 'all') => {
    if (next === 'all') {
      navigate('/gallery');
    } else {
      navigate(`/gallery/${next}`);
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-24 md:pb-14 space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-slate-900 min-h-[40px]"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Home</span>
          </Link>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
            {activeCategoryInfo ? activeCategoryInfo.name : 'Coloring Book'}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 tabular-nums">
            {filteredIllustrations.length}{' '}
            {filteredIllustrations.length === 1 ? 'picture' : 'pictures'} ready to color
          </p>
        </div>

        {/* Parent-friendly subtle search box */}
        <div className="relative w-full sm:w-72">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Find a picture (e.g. elephant)"
            aria-label="Search coloring pages"
            className="w-full min-h-[44px] pl-10 pr-10 py-2 rounded-2xl bg-white border border-slate-200 text-sm font-semibold text-slate-800 placeholder:text-slate-400 focus:border-sky-500 transition"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Category Selector Tabs */}
      <div
        role="tablist"
        aria-label="Coloring categories"
        className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeCategory === 'all'}
          onClick={() => handleSelectCategory('all')}
          className={`min-h-[44px] px-4 py-2 rounded-2xl text-sm font-bold transition whitespace-nowrap shrink-0 ${
            activeCategory === 'all'
              ? 'bg-sky-600 text-white shadow-xs'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          All ({ILLUSTRATIONS.length})
        </button>

        {CATEGORIES.map((cat) => {
          const isSelected = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => handleSelectCategory(cat.id)}
              className={`min-h-[44px] px-4 py-2 rounded-2xl text-sm font-bold inline-flex items-center gap-2 transition whitespace-nowrap shrink-0 ${
                isSelected
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <CategoryIcon category={cat.id} className="w-4 h-4 shrink-0" />
              <span>{cat.shortName}</span>
            </button>
          );
        })}
      </div>

      {/* Illustrations Grid */}
      {filteredIllustrations.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filteredIllustrations.map((item) => (
            <IllustrationCard key={item.id} illustration={item} />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl bg-white border border-slate-200 p-10 text-center space-y-3">
          <h2 className="font-display text-2xl font-semibold text-slate-900">
            No pictures matched &ldquo;{searchQuery}&rdquo;
          </h2>
          <p className="text-slate-600">
            Try another word or browse all categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              handleSelectCategory('all');
            }}
            className="inline-flex items-center justify-center min-h-[48px] px-6 py-3 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm transition"
          >
            Show All Pictures
          </button>
        </div>
      )}
    </main>
  );
};
