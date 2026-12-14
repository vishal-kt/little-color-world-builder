import React, { useEffect, useState } from 'react';
import type { ArtworkRecord, ParsedSvgDocument } from '../../types';
import { getIllustrationById } from '../../data/illustrations';
import { loadIllustrationSvg } from '../../services/illustrationService/svgLoader';
import { ColoringCanvas } from '../ColoringCanvas/ColoringCanvas';

interface ArtworkPreviewProps {
  artwork: ArtworkRecord;
  className?: string;
}

export const ArtworkPreview: React.FC<ArtworkPreviewProps> = ({
  artwork,
  className = 'w-full h-full',
}) => {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [parsedSvg, setParsedSvg] = useState<ParsedSvgDocument | null>(null);

  useEffect(() => {
    if (artwork.previewBlob) {
      const url = URL.createObjectURL(artwork.previewBlob);
      setBlobUrl(url);
      return () => {
        URL.revokeObjectURL(url);
      };
    }

    setBlobUrl(null);
    const illustration = getIllustrationById(artwork.illustrationId);
    if (!illustration) return;

    let cancelled = false;
    loadIllustrationSvg(illustration)
      .then((doc) => {
        if (!cancelled) setParsedSvg(doc);
      })
      .catch(() => {
        // Fallback handled below
      });

    return () => {
      cancelled = true;
    };
  }, [artwork.previewBlob, artwork.illustrationId]);

  if (blobUrl) {
    return (
      <img
        src={blobUrl}
        alt={`Saved coloring of ${artwork.title}`}
        className={`object-contain rounded-2xl bg-white ${className}`}
        referrerPolicy="no-referrer"
      />
    );
  }

  if (parsedSvg) {
    return (
      <ColoringCanvas
        document={parsedSvg}
        regionColors={artwork.regionColors}
        onTapRegion={() => {}}
        title={artwork.title}
        interactive={false}
        className={`!border-0 !shadow-none !rounded-2xl ${className}`}
      />
    );
  }

  return (
    <div className="w-full h-full rounded-2xl bg-slate-100 flex items-center justify-center p-4 text-center text-sm font-bold text-slate-500">
      {artwork.title}
    </div>
  );
};
