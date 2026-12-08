import { useCallback, useEffect, useState } from 'react';
import { BrandMark } from './components/BrandMark';
import { ClassifiedDirectory } from './components/ClassifiedDirectory';
import { AppView, Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { HowItWorksSection } from './components/HowItWorksSection';
import { ManagementDashboardView } from './components/ManagementDashboardView';
import { OnboardingView } from './components/OnboardingView';
import { OwnerPortalView } from './components/OwnerPortalView';
import { SitePreviewModal } from './components/SitePreviewModal';
import { api, ApiError } from './lib/api';
import type {
  AuthUser,
  ManagementClassifiedListing,
  OwnerClassifiedListing,
  PublicClassifiedListing,
} from './types/ecosystem';

const FOOTER_CATEGORIES = [
  'Hospitality & Artisan Food',
  'Industrial & Engineering',
  'Architecture & Design',
];

const FOOTER_LOCATIONS = ['Bristol', 'Leeds', 'Edinburgh', 'Manchester', 'London'];

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('home');

  // Auth tokens kept strictly in React memory (never localStorage/sessionStorage)
  const [ownerToken, setOwnerToken] = useState<string | null>(null);
  const [ownerUser, setOwnerUser] = useState<AuthUser | null>(null);

  const [mgmtToken, setMgmtToken] = useState<string | null>(null);
  const [mgmtUser, setMgmtUser] = useState<AuthUser | null>(null);

  // Public directory & Yell-style filter state
  const [listings, setListings] = useState<PublicClassifiedListing[]>([]);
  const [listingsLoading, setListingsLoading] = useState(true);
  const [listingsError, setListingsError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [locationQuery, setLocationQuery] = useState<string>('');

  // Preview modal state
  const [previewState, setPreviewState] = useState<{
    listing: PublicClassifiedListing | OwnerClassifiedListing | ManagementClassifiedListing;
    initialTab: 'website' | 'improvements' | 'aieo';
  } | null>(null);

  const loadPublicListings = useCallback(async () => {
    setListingsLoading(true);
    setListingsError(null);
    try {
      const res = await api.getListings();
      setListings(res.listings);
    } catch (err) {
      setListingsError(
        err instanceof ApiError ? err.message : 'Unable to load classified listings.'
      );
    } finally {
      setListingsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPublicListings();
  }, [loadPublicListings]);

  const handleNavigate = (view: AppView, anchorId?: string) => {
    setActiveView(view);
    if (view === 'home' && anchorId) {
      setTimeout(() => {
        const el = document.getElementById(anchorId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 40);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleHeroSearch = (whatQuery: string, whereQuery: string) => {
    setSearchQuery(whatQuery);
    setLocationQuery(whereQuery);
    setSelectedCategory('All');
    handleNavigate('home', 'classifieds');
  };

  const handleFooterFilter = (opts: { category?: string; location?: string }) => {
    setSelectedCategory(opts.category || 'All');
    setLocationQuery(opts.location || '');
    setSearchQuery('');
    handleNavigate('home', 'classifieds');
  };

  const handleToggleImprovement = async (listingId: string, impId: string, nextVal: boolean) => {
    const activeToken =
      activeView === 'management' && mgmtToken ? mgmtToken : ownerToken || mgmtToken;
    if (!activeToken) return;
    const res = await api.toggleImprovement(listingId, impId, nextVal, activeToken);
    setPreviewState((prev) => (prev ? { ...prev, listing: res.listing } : null));
    setListings((prev) => prev.map((l) => (l.id === res.listing.id ? res.listing : l)));
  };

  const handleRunAieoCycle = async (listingId: string) => {
    const activeToken =
      activeView === 'management' && mgmtToken ? mgmtToken : ownerToken || mgmtToken;
    if (!activeToken) return;
    const res = await api.runAieoCycle(listingId, activeToken);
    setPreviewState((prev) => (prev ? { ...prev, listing: res.listing } : null));
    setListings((prev) => prev.map((l) => (l.id === res.listing.id ? res.listing : l)));
  };

  const canTogglePreviewImprovements = Boolean(
    previewState &&
      ((mgmtUser?.role === 'management' && mgmtToken) ||
        (ownerUser &&
          ownerToken &&
          'ownerId' in previewState.listing &&
          previewState.listing.ownerId === ownerUser.id))
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      <Header activeView={activeView} onNavigate={handleNavigate} />

      <main className="flex-1">
        {activeView === 'home' && (
          <>
            <HeroSection
              featuredListings={listings}
              onClaimWebsite={() => handleNavigate('onboarding')}
              onSearchDirectory={handleHeroSearch}
              onPreviewListing={(listing) =>
                setPreviewState({ listing, initialTab: 'website' })
              }
            />
            <ClassifiedDirectory
              listings={listings}
              loading={listingsLoading}
              error={listingsError}
              selectedCategory={selectedCategory}
              searchQuery={searchQuery}
              locationQuery={locationQuery}
              onCategoryChange={setSelectedCategory}
              onSearchChange={setSearchQuery}
              onLocationChange={setLocationQuery}
              onInspectListing={(listing, initialTab = 'website') =>
                setPreviewState({ listing, initialTab })
              }
              onClaimWebsite={() => handleNavigate('onboarding')}
            />
            <HowItWorksSection onStartOnboarding={() => handleNavigate('onboarding')} />
          </>
        )}

        {activeView === 'onboarding' && (
          <OnboardingView
            authUser={ownerUser}
            authToken={ownerToken}
            onAuthSuccess={(token, user) => {
              setOwnerToken(token);
              setOwnerUser(user);
            }}
            onCreatedListing={(created) => {
              setListings((prev) => [created, ...prev]);
              setPreviewState({ listing: created, initialTab: 'website' });
              setActiveView('owner');
            }}
            onBackHome={() => handleNavigate('home')}
          />
        )}

        {activeView === 'owner' && (
          <OwnerPortalView
            authUser={ownerUser}
            authToken={ownerToken}
            onAuthSuccess={(token, user) => {
              setOwnerToken(token);
              setOwnerUser(user);
            }}
            onSignOut={() => {
              setOwnerToken(null);
              setOwnerUser(null);
            }}
            onOpenOnboarding={() => handleNavigate('onboarding')}
            onInspectListing={(listing) =>
              setPreviewState({ listing, initialTab: 'website' })
            }
          />
        )}

        {activeView === 'management' && (
          <ManagementDashboardView
            mgmtUser={mgmtUser}
            mgmtToken={mgmtToken}
            onMgmtAuthSuccess={(token, user) => {
              setMgmtToken(token);
              setMgmtUser(user);
            }}
            onMgmtSignOut={() => {
              setMgmtToken(null);
              setMgmtUser(null);
            }}
            onInspectListing={(listing) =>
              setPreviewState({ listing, initialTab: 'website' })
            }
            onListingsMutated={loadPublicListings}
          />
        )}
      </main>

      {/* ThomsonLocal.com-inspired multi-column structured directory footer */}
      <footer className="bg-[#0F172A] text-slate-300 border-t border-slate-800">
        <div className="mx-auto max-w-[1200px] px-6 py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 pb-10 border-b border-slate-800">
            <div className="lg:col-span-4 space-y-3">
              <div className="inline-flex items-center gap-2.5 font-display text-lg font-bold text-white">
                <BrandMark className="h-7 w-7 shrink-0" />
                <span>classified</span>
              </div>
              <p className="text-xs font-mono text-[#FFD200]">https://classfd.com</p>
              <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
                Automated classified business directory and AI web architecture. Websites and
                commercial deployments are built and sold strictly by our internal management team,
                with no external agency or affiliate resale.
              </p>
            </div>

            <div className="lg:col-span-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
                Popular Categories
              </h3>
              <ul className="space-y-2 text-xs">
                {FOOTER_CATEGORIES.map((cat) => (
                  <li key={cat}>
                    <button
                      type="button"
                      onClick={() => handleFooterFilter({ category: cat })}
                      className="text-slate-300 hover:text-[#FFD200] transition-colors cursor-pointer text-left"
                    >
                      {cat}
                    </button>
                  </li>
                ))}
                <li>
                  <button
                    type="button"
                    onClick={() => handleFooterFilter({ category: 'All' })}
                    className="text-slate-400 hover:text-[#FFD200] transition-colors cursor-pointer"
                  >
                    View All Categories
                  </button>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
                UK Locations
              </h3>
              <ul className="space-y-2 text-xs">
                {FOOTER_LOCATIONS.map((loc) => (
                  <li key={loc}>
                    <button
                      type="button"
                      onClick={() => handleFooterFilter({ location: loc })}
                      className="text-slate-300 hover:text-[#FFD200] transition-colors cursor-pointer"
                    >
                      {loc}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
                Business &amp; Portals
              </h3>
              <ul className="space-y-2 text-xs">
                <li>
                  <button
                    type="button"
                    onClick={() => handleNavigate('onboarding')}
                    className="text-[#FFD200] font-semibold hover:underline cursor-pointer"
                  >
                    Add Your Operational Business
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleNavigate('home', 'classifieds')}
                    className="text-slate-300 hover:text-[#FFD200] transition-colors cursor-pointer"
                  >
                    Browse Directory
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleNavigate('owner')}
                    className="text-slate-300 hover:text-[#FFD200] transition-colors cursor-pointer"
                  >
                    Business Owner Portal
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleNavigate('management')}
                    className="text-slate-300 hover:text-[#FFD200] transition-colors cursor-pointer"
                  >
                    Internal Management Console
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
            <div>© 2026 classified · classfd.com · All rights reserved.</div>
            <div>Internal Management Web Distribution · Operational Business Directory</div>
          </div>
        </div>
      </footer>

      {previewState && (
        <SitePreviewModal
          key={`${previewState.listing.id}-${previewState.initialTab}`}
          listing={previewState.listing}
          initialTab={previewState.initialTab}
          canToggleImprovements={canTogglePreviewImprovements}
          onToggleImprovement={handleToggleImprovement}
          onRunAieoCycle={handleRunAieoCycle}
          onClose={() => setPreviewState(null)}
        />
      )}
    </div>
  );
}
