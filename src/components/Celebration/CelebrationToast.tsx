import React from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';

interface CelebrationToastProps {
  message: string | null;
  tone?: 'success' | 'error';
}

export const CelebrationToast: React.FC<CelebrationToastProps> = ({
  message,
  tone = 'success',
}) => {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed top-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 rounded-2xl px-5 py-3 text-sm sm:text-base font-bold text-white shadow-xl transition-all ${
        tone === 'error' ? 'bg-rose-600' : 'bg-emerald-600'
      }`}
    >
      {tone === 'error' ? (
        <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
      ) : (
        <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
      )}
      <span>{message}</span>
    </div>
  );
};
