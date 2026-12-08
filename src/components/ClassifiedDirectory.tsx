import {
  ArrowUpRight,
  Building2,
  MapPin,
  Phone,
  Search,
  Sparkles,
  Wrench,
  Utensils,
  Compass,
} from 'lucide-react';
import { useMemo } from 'react';
import type { PublicClassifiedListing } from '../types/ecosystem';

interface ClassifiedDirectoryProps {
  listings: PublicClassifiedListing[];
  loading: boolean;
  error: string | null;
  selectedCategory: string;
  searchQuery: string;
  locationQuery: string;
  onCategoryChange: (cat: string) => void;
  onSearchChange: (q: string) => void;
  onLocationChange: (loc: string) => void;
  onInspectListing: (
    listing: PublicClassifiedListing,
    initialTab?: 'website' | 'improvements' | 'aieo'
  ) => void;
  onClaimWebsite: () => void;
}

function getCategoryIcon(category: string) {
  const lower = category.toLowerCase();
  if (lower.includes('food') || lower.includes('hospitality')) return Utensils;
  if (lower.includes('industrial') || lower.includes('engineering')) return Wrench;
  if (lower.includes('architect') || lower.includes('design')) return Compass;
  return Building2;
}

export function ClassifiedDirectory({
  listings,
  loading,
  error,
  selectedCategory,
  searchQuery,
  locationQuery,
  onCategoryChange,
  onSearchChange,
  onLocationChange,
  onInspectListing,
  onClaimWebsite,
}: ClassifiedDirectoryProps) {
  const categories = useMemo(() => {
    const unique = Array.from(new Set(listings.map((l) => l.category)));
    return ['All', ...unique];
  }, [listings]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const loc = locationQuery.trim().toLowerCase();
    return listings.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (loc) {
        const locHay = `${item.city} ${item.region}`.toLowerCase();
        if (!locHay.includes(loc)) return false;
      }
      if (!q) return true;
      const haystack = `${item.businessName} ${item.city} ${item.region} ${item.category} ${item.summary} ${item.services.join(' ')}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [listings, selectedCategory, searchQuery, locationQuery]);

  return (
    <section id="classifieds" className="border-b border-slate-200 bg-[#F8FAFC]">
      <div className="mx-auto max-w-[1200px] px-6 py-16">
        {/* Section Heading & Yell-style Quick Filter Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-700 mb-1.5">
              classified Directory · classfd.com
            </p>
            <h2
              className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950"
              style={{ textWrap: 'balance' }}
            >
              Operational businesses with auto-built websites
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Filter service or name..."
                aria-label="Filter directory by name or service"
                className="w-52 rounded-md border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={locationQuery}
                onChange={(e) => onLocationChange(e.target.value)}
                placeholder="City or region..."
                aria-label="Filter directory by location"
                className="w-44 rounded-md border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={onClaimWebsite}
              className="rounded-md bg-[#FFD200] px-4 py-2 text-sm font-bold text-slate-950 hover:bg-[#FACC15] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Add Your Business
            </button>
          </div>
        </div>

        {/* Yell-inspired Category Quick-Filter Tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          {categories.map((cat) => {
            const Icon = getCategoryIcon(cat);
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onCategoryChange(cat)}
                className={`flex items-center gap-2.5 rounded-lg border px-4 py-3 text-left text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'border-slate-900 bg-[#0F172A] text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#FFD200]' : 'text-blue-700'}`} />
                <span className="truncate">{cat}</span>
              </button>
            );
          })}
        </div>

        {(searchQuery || locationQuery || selectedCategory !== 'All') && (
          <div className="mb-6 flex items-center justify-between text-xs text-slate-600">
            <span>
              Showing <strong className="text-slate-950 tabular-nums">{filtered.length}</strong>{' '}
              operational listings
              {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
              {locationQuery ? ` near "${locationQuery}"` : ''}
            </span>
            <button
              type="button"
              onClick={() => {
                onCategoryChange('All');
                onSearchChange('');
                onLocationChange('');
              }}
              className="font-semibold text-blue-700 hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-rose-300 bg-rose-50 p-4 text-sm text-rose-800 mb-6">
            {error}
          </div>
        )}

        {/* Yell / ThomsonLocal Structured Vertical Directory Result Stack */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-44 rounded-xl border border-slate-200 bg-white animate-pulse"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
            <Building2 className="mx-auto h-9 w-9 text-slate-400 mb-3" />
            <h3 className="font-display text-lg font-bold text-slate-950 mb-1">
              No matching operational listings found
            </h3>
            <p className="text-sm text-slate-600 mb-6">
              Try clearing your location or service search, or list your business directly.
            </p>
            <button
              type="button"
              onClick={onClaimWebsite}
              className="rounded-md bg-[#FFD200] px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-[#FACC15] cursor-pointer"
            >
              Claim Your Website
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((listing) => (
              <article
                key={listing.id}
                className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 hover:border-slate-300 transition-colors shadow-xs"
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  {/* Thumbnail */}
                  <div className="md:col-span-3">
                    <div className="aspect-[4/3] w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                      {listing.coverImage ? (
                        <img
                          src={listing.coverImage}
                          alt={`${listing.businessName} in ${listing.city}`}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <Building2 className="h-8 w-8 text-slate-400" />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Directory Body (Clean Unboxed Metadata) */}
                  <div className="md:col-span-6 space-y-2">
                    <div className="text-xs font-medium text-slate-500">
                      <span>{listing.category}</span>
                      <span aria-hidden="true"> · </span>
                      <span>
                        {listing.city}, {listing.region}
                      </span>
                      <span aria-hidden="true"> · </span>
                      <span className="tabular-nums">{listing.yearsOperating} yrs trading</span>
                      <span aria-hidden="true"> · </span>
                      <span className="text-blue-700 font-semibold tabular-nums">
                        AIEO Cycle {listing.aieoProfile?.recursiveIteration ?? 1}
                      </span>
                    </div>

                    <h3 className="font-display text-xl font-bold text-slate-950">
                      {listing.businessName}
                    </h3>

                    <p className="text-sm text-slate-600 leading-relaxed line-clamp-2">
                      {listing.summary}
                    </p>

                    <div className="pt-1 text-xs text-slate-700">
                      <span className="font-semibold text-slate-900">Key services: </span>
                      {listing.services.slice(0, 3).join(' · ')}
                    </div>

                    <div className="text-xs text-slate-500 flex flex-wrap items-center gap-4 pt-1">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-blue-700" />
                        {listing.city}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono">
                        <Phone className="h-3.5 w-3.5 text-blue-700" />
                        classfd.com/c/{listing.slug}
                      </span>
                    </div>
                  </div>

                  {/* Yell / ThomsonLocal Action Column */}
                  <div className="md:col-span-3 flex flex-col gap-2.5 md:border-l md:border-slate-200 md:pl-6">
                    <button
                      type="button"
                      onClick={() => onInspectListing(listing, 'website')}
                      className="w-full inline-flex items-center justify-center gap-1.5 rounded-md bg-[#0F172A] px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      View Auto-Built Site
                      <ArrowUpRight className="h-3.5 w-3.5 text-[#FFD200]" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onInspectListing(listing, 'aieo')}
                      className="w-full inline-flex items-center justify-center gap-1.5 rounded-md border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-800 hover:bg-blue-100 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      AIEO · {listing.aieoProfile?.targetEngines?.length ?? 4} LLMs Targeted
                    </button>
                    <button
                      type="button"
                      onClick={() => onInspectListing(listing, 'improvements')}
                      className="w-full inline-flex items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-blue-700" />
                      {listing.automatedImprovements.length} AI Improvements
                    </button>
                    <div className="text-[11px] text-center text-slate-500 pt-0.5">
                      {listing.operationalStatus}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
