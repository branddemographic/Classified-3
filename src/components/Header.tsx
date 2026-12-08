import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { BrandMark } from './BrandMark';

export type AppView = 'home' | 'onboarding' | 'owner' | 'management';

interface HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView, anchorId?: string) => void;
}

export function Header({ activeView, onNavigate }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (view: AppView, anchorId?: string) => {
    setMobileOpen(false);
    onNavigate(view, anchorId);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800 bg-[#0F172A] text-white shadow-sm">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-6 py-3.5">
        {/* Zone 1: Brand icon + single-line wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="inline-flex items-center gap-2.5 font-display text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD200] rounded-sm cursor-pointer"
        >
          <BrandMark className="h-7 w-7 shrink-0" />
          <span>classified</span>
        </button>

        {/* Zone 2: ThomsonLocal-inspired streamlined single-line directory navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300"
        >
          <button
            type="button"
            onClick={() => handleNav('home', 'classifieds')}
            className="hover:text-[#FFD200] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Directory
          </button>
          <button
            type="button"
            onClick={() => handleNav('home', 'mechanism')}
            className="hover:text-[#FFD200] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            AIEO Model
          </button>
          <button
            type="button"
            onClick={() => handleNav('owner')}
            className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'owner'
                ? 'text-[#FFD200] underline underline-offset-8 decoration-[#FFD200]'
                : 'hover:text-[#FFD200]'
            }`}
          >
            My Business
          </button>
          <button
            type="button"
            onClick={() => handleNav('management')}
            className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'management'
                ? 'text-[#FFD200] underline underline-offset-8 decoration-[#FFD200]'
                : 'hover:text-[#FFD200]'
            }`}
          >
            Management
          </button>
        </nav>

        {/* Zone 3: 1 Primary CTA button in Yell gold */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('onboarding')}
            className="hidden sm:inline-flex items-center justify-center rounded-md bg-[#FFD200] px-4 py-2 text-sm font-bold text-slate-950 hover:bg-[#FACC15] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Add Business
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex md:hidden items-center justify-center rounded-md border border-slate-700 p-2 text-slate-200 hover:bg-slate-800"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-800 bg-[#0F172A] px-6 py-4 space-y-2">
          <button
            type="button"
            onClick={() => handleNav('home', 'classifieds')}
            className="block w-full text-left py-2 text-sm font-medium text-slate-200 hover:text-[#FFD200]"
          >
            Directory
          </button>
          <button
            type="button"
            onClick={() => handleNav('home', 'mechanism')}
            className="block w-full text-left py-2 text-sm font-medium text-slate-200 hover:text-[#FFD200]"
          >
            AIEO Model
          </button>
          <button
            type="button"
            onClick={() => handleNav('owner')}
            className="block w-full text-left py-2 text-sm font-medium text-slate-200 hover:text-[#FFD200]"
          >
            My Business
          </button>
          <button
            type="button"
            onClick={() => handleNav('management')}
            className="block w-full text-left py-2 text-sm font-medium text-slate-200 hover:text-[#FFD200]"
          >
            Management
          </button>
          <button
            type="button"
            onClick={() => handleNav('onboarding')}
            className="w-full rounded-md bg-[#FFD200] px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-[#FACC15]"
          >
            Add Business
          </button>
        </div>
      )}
    </header>
  );
}
