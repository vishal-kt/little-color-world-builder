import React, { useState } from 'react';
import { Lock, ShieldCheck, Smartphone, Trash2, Unlock } from 'lucide-react';
import { clearAllArtworks } from '../../services/artworkStorage/artworkDb';
import { ILLUSTRATIONS } from '../../data/illustrations';
import { COLOR_PALETTE } from '../../data/colors';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { CelebrationToast } from '../../components/Celebration/CelebrationToast';
import { PWAInstallButton } from '../../components/PWA/PWAInstallButton';

export const ParentsPage: React.FC = () => {
  const [unlocked, setUnlocked] = useState(false);
  const [holdProgress, setHoldProgress] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [toast, setToast] = useState<{ message: string; tone: 'success' | 'error' } | null>(null);

  const handleClearAll = async () => {
    try {
      await clearAllArtworks();
      setShowClearConfirm(false);
      setToast({ message: 'All local artwork has been cleared.', tone: 'success' });
      window.setTimeout(() => setToast(null), 2800);
    } catch {
      setToast({ message: 'Could not clear local artwork right now.', tone: 'error' });
      window.setTimeout(() => setToast(null), 2800);
    }
  };

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-8 pb-24 md:pb-14 space-y-8">
      <CelebrationToast message={toast?.message ?? null} tone={toast?.tone} />

      <div className="space-y-2">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
          Parents &amp; Guardians
        </h1>
        <p className="text-base text-slate-600">
          Privacy details, offline installation, and local device storage controls.
        </p>
      </div>

      {!unlocked ? (
        <section className="rounded-3xl bg-white border border-slate-200 p-8 text-center space-y-5 shadow-xs">
          <div className="w-14 h-14 rounded-2xl bg-sky-50 text-sky-700 mx-auto flex items-center justify-center">
            <Lock className="w-7 h-7" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Grown-Up Gate
            </h2>
            <p className="text-sm sm:text-base text-slate-600 max-w-md mx-auto">
              This space is for parents and guardians to manage local storage and app installation.
            </p>
          </div>
          <div className="flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (!holdProgress) {
                  setHoldProgress(true);
                } else {
                  setUnlocked(true);
                }
              }}
              className="min-h-[52px] px-7 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-base inline-flex items-center gap-2 transition"
            >
              <Unlock className="w-5 h-5" aria-hidden="true" />
              <span>
                {holdProgress ? 'Tap Once More to Open' : 'I am a Parent or Guardian'}
              </span>
            </button>
          </div>
        </section>
      ) : (
        <div className="space-y-6">
          {/* Child Privacy & Safety */}
          <section className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6" aria-hidden="true" />
              </div>
              <h2 className="font-display text-2xl font-bold text-slate-900">
                Safe &amp; Private by Design
              </h2>
            </div>
            <ul className="space-y-2 text-sm sm:text-base text-slate-600 list-disc list-inside leading-relaxed">
              <li>No advertisements, in-app purchases, external child links, or social feeds.</li>
              <li>No accounts, logins, location tracking, or personal data collection.</li>
              <li>
                All saved coloring pages are stored strictly on this device using browser IndexedDB.
              </li>
              <li>
                Includes {ILLUSTRATIONS.length} original SVG coloring pages across 10 categories and{' '}
                {COLOR_PALETTE.length} distinct crayon colors.
              </li>
            </ul>
          </section>

          {/* Install & Offline Mode */}
          <section className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-sky-50 text-sky-700 flex items-center justify-center shrink-0">
                <Smartphone className="w-6 h-6" aria-hidden="true" />
              </div>
              <h2 className="font-display text-2xl font-bold text-slate-900">
                Install for Offline Play
              </h2>
            </div>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Little Color World is a Progressive Web App. Once opened, the app and coloring pages
              are cached for offline use on phones and tablets. On Android Chrome, tap the Install
              button below or open the browser menu and select &ldquo;Install app&rdquo;.
            </p>
            <div className="pt-1">
              <PWAInstallButton variant="card" />
            </div>
          </section>

          {/* Local Storage Control */}
          <section className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 space-y-4">
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Manage Local Artwork
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              Clearing local artwork permanently deletes saved pictures from this browser&apos;s
              IndexedDB storage.
            </p>
            <button
              type="button"
              onClick={() => setShowClearConfirm(true)}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-2xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-bold text-sm transition"
            >
              <Trash2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Clear All Saved Artwork</span>
            </button>
          </section>
        </div>
      )}

      <ConfirmDialog
        open={showClearConfirm}
        title="Clear all saved artwork?"
        message="This will remove every saved coloring picture from this device and cannot be undone."
        confirmLabel="Clear Everything"
        cancelLabel="Cancel"
        tone="danger"
        onConfirm={handleClearAll}
        onCancel={() => setShowClearConfirm(false)}
      />
    </main>
  );
};
