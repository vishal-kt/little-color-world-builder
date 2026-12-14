import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, Home, Images, ShieldCheck } from 'lucide-react';
import { BrandMark } from '../ui/MascotLogo';
import { PWAInstallButton } from '../PWA/PWAInstallButton';

export const AppHeader: React.FC = () => {
  const { pathname } = useLocation();

  const navItems = [
    { to: '/', label: 'Home', active: pathname === '/' },
    { to: '/gallery', label: 'Coloring Book', active: pathname.startsWith('/gallery') },
    { to: '/artwork', label: 'My Artwork', active: pathname.startsWith('/artwork') },
    { to: '/parents', label: 'Parents', active: pathname === '/parents' },
  ];

  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <Link
          to="/"
          className="flex items-center gap-2.5 font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          <BrandMark className="w-9 h-9 shrink-0" />
          <span>Little Color World</span>
        </Link>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-bold text-slate-600"
        >
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                item.active
                  ? 'text-sky-700 border-sky-600'
                  : 'border-transparent hover:text-slate-900 hover:border-slate-300'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Zone 3: Single Primary Action (+ conditional PWA install trigger) */}
        <div className="flex items-center gap-2.5 shrink-0">
          <PWAInstallButton variant="compact" />
          <Link
            to="/gallery"
            className="inline-flex items-center justify-center min-h-[44px] px-4 sm:px-5 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm shadow-xs active:scale-[0.98] transition whitespace-nowrap shrink-0"
          >
            Start Coloring
          </Link>
        </div>
      </div>
    </header>
  );
};

export const MobileBottomNav: React.FC = () => {
  const { pathname } = useLocation();

  const items = [
    { to: '/', label: 'Home', icon: Home, active: pathname === '/' },
    {
      to: '/gallery',
      label: 'Pictures',
      icon: BookOpen,
      active: pathname.startsWith('/gallery'),
    },
    {
      to: '/artwork',
      label: 'My Art',
      icon: Images,
      active: pathname.startsWith('/artwork'),
    },
    {
      to: '/parents',
      label: 'Parents',
      icon: ShieldCheck,
      active: pathname === '/parents',
    },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe"
    >
      <div className="grid grid-cols-4 h-16 items-center">
        {items.map(({ to, label, icon: Icon, active }) => (
          <Link
            key={to}
            to={to}
            className={`flex flex-col items-center justify-center min-h-[48px] gap-1 transition-colors ${
              active ? 'text-sky-700 font-bold' : 'text-slate-500 font-semibold'
            }`}
          >
            <Icon
              className={`w-5 h-5 ${active ? 'stroke-[2.5]' : 'stroke-[2]'}`}
              aria-hidden="true"
            />
            <span className="text-[11px] leading-none whitespace-nowrap">{label}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
};
