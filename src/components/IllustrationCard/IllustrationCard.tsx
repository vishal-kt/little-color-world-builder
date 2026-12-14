import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import type { IllustrationDefinition } from '../../types';
import { CATEGORY_MAP } from '../../data/categories';

interface IllustrationCardProps {
  illustration: IllustrationDefinition;
}

export const IllustrationCard: React.FC<IllustrationCardProps> = ({ illustration }) => {
  const [imageError, setImageError] = useState(false);
  const categoryInfo = CATEGORY_MAP[illustration.category];

  return (
    <Link
      to={`/color/${illustration.id}`}
      className="group flex flex-col rounded-3xl bg-white border border-slate-200/90 shadow-xs hover:shadow-md hover:border-sky-300 active:scale-[0.98] transition overflow-hidden"
    >
      <div
        className={`relative aspect-square w-full p-4 flex items-center justify-center ${categoryInfo.bgClass}`}
      >
        <div className="w-full h-full rounded-2xl bg-white border border-slate-200/70 flex items-center justify-center p-2 overflow-hidden">
          {imageError ? (
            <span className="text-sm font-bold text-slate-500 text-center px-2">
              {illustration.title}
            </span>
          ) : (
            <img
              src={illustration.thumbnail}
              alt={illustration.altText}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-200"
            />
          )}
        </div>
      </div>

      <div className="px-4 py-3.5 flex flex-col gap-0.5">
        <h3 className="font-display text-base sm:text-lg font-semibold text-slate-900 truncate">
          {illustration.title}
        </h3>
        <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5 truncate">
          <span>{categoryInfo.shortName}</span>
          <span aria-hidden="true">·</span>
          <span>{illustration.regionIds.length} shapes</span>
        </p>
      </div>
    </Link>
  );
};
