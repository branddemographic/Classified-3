import { ArrowRight, MapPin, Search } from 'lucide-react';
import { useState } from 'react';
import type { PublicClassifiedListing } from '../types/ecosystem';

interface HeroSectionProps {
  featuredListings: PublicClassifiedListing[];
  onClaimWebsite: () => void;
  onSearchDirectory: (whatQuery: string, whereQuery: string) => void;
  onPreviewListing: (listing: PublicClassifiedListing) => void;
}

export function HeroSection({
  featuredListings,
  onClaimWebsite,
  onSearchDirectory,
  onPreviewListing,
}: HeroSectionProps) {
  const [whatInput, setWhatInput] = useState('');
  const [whereInput, setWhereInput] = useState('');
  const sample = featuredListings[0];

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchDirectory(whatInput.trim(), whereInput.trim());
  };

  return (
    <section className="bg-[#0F172A] text-white border-b border-slate-800">
      <div className="mx-auto max-w-[1200px] px-6 pt-14 pb-14 lg:pt-18 lg:pb-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
          {/* Left Column: Search-first Yell-inspired directory proposition */}
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#FFD200] mb-3">
                classfd.com · UK &amp; Regional Operational Directory
              </p>

              <h1
                className="font-display font-bold tracking-tight text-white leading-[1.08] mb-4"
                style={{ fontSize: 'clamp(2.2rem, 4vw, 3.4rem)', textWrap: 'balance' }}
              >
                claim your website within the AI eco-system
              </h1>

              <p
                className="text-lg sm:text-xl font-medium text-slate-200 leading-snug mb-5 max-w-2xl"
                style={{ textWrap: 'balance' }}
              >
                classified websites build automatically for all operational businesses
              </p>

              <p className="text-sm text-slate-300 leading-relaxed max-w-2xl mb-7">
                List your business on <span className="font-semibold text-white">classfd.com</span>{' '}
                to launch an auto-built web profile powered by{' '}
                <span className="font-semibold text-[#FFD200]">
                  AIEO (Artificial Intelligence Engine Optimisation)
                </span>
                . Our recursive AIEO model targets all major LLMs—putting your brand front and
                center when clients search AI engines for your products and services, while all
                commercial website sales remain managed strictly in-house.
              </p>

              {/* Yell.com Dual-Input Directory Search Bar */}
              <form
                onSubmit={handleHeroSearch}
                className="rounded-lg bg-white p-1.5 shadow-lg grid grid-cols-1 sm:grid-cols-12 gap-1.5 mb-6"
              >
                <div className="sm:col-span-5 relative flex items-center">
                  <Search className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={whatInput}
                    onChange={(e) => setWhatInput(e.target.value)}
                    placeholder="Business name or service..."
                    aria-label="What business or service"
                    className="w-full rounded-md bg-white pl-9 pr-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div className="sm:col-span-4 relative flex items-center sm:border-l sm:border-slate-200">
                  <MapPin className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={whereInput}
                    onChange={(e) => setWhereInput(e.target.value)}
                    placeholder="City or region..."
                    aria-label="Where city or region"
                    className="w-full rounded-md bg-white pl-9 pr-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div className="sm:col-span-3">
                  <button
                    type="submit"
                    className="w-full h-full rounded-md bg-[#FFD200] px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-[#FACC15] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Search
                  </button>
                </div>
              </form>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onClaimWebsite}
                  className="inline-flex items-center gap-2 rounded-md bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Claim Your Website
                  <ArrowRight className="h-4 w-4" />
                </button>
                <span className="text-xs text-slate-400">
                  Includes recursive AIEO across ChatGPT, Gemini, Claude &amp; Perplexity
                </span>
              </div>
            </div>

            {/* Bottom Metric Strip */}
            <div className="mt-10 pt-6 border-t border-slate-800 grid grid-cols-3 gap-6">
              <div>
                <div className="font-mono text-2xl font-bold text-[#FFD200] tabular-nums">
                  {featuredListings.length}
                </div>
                <div className="text-xs text-slate-300 mt-0.5">Live AIEO Listings</div>
              </div>
              <div>
                <div className="font-mono text-2xl font-bold text-white tabular-nums">4 LLMs</div>
                <div className="text-xs text-slate-300 mt-0.5">Major AI Engines Targeted</div>
              </div>
              <div>
                <div className="font-mono text-2xl font-bold text-white tabular-nums">100%</div>
                <div className="text-xs text-slate-300 mt-0.5">Internal Team Managed</div>
              </div>
            </div>
          </div>

          {/* Right Column: Featured Live Classified Site Card */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="relative flex-1 min-h-[320px] lg:min-h-[400px] overflow-hidden rounded-xl border border-slate-700 bg-slate-900">
              <img
                src="/src/assets/images/hero_ai_ecosystem_1796749008406.jpg"
                alt="classified directory studio displaying automated business websites"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/45 to-transparent" />

              {sample && (
                <div className="absolute bottom-4 left-4 right-4 rounded-lg border border-slate-700 bg-white p-4 text-slate-900 shadow-xl">
                  <div className="flex items-center justify-between gap-3 mb-1.5">
                    <span className="text-xs font-medium text-slate-500 truncate">
                      {sample.city} · {sample.category}
                    </span>
                    <button
                      type="button"
                      onClick={() => onPreviewListing(sample)}
                      className="text-xs font-bold text-blue-700 hover:text-blue-600 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      View Site
                    </button>
                  </div>
                  <p className="font-display text-sm font-bold text-slate-950 leading-snug">
                    {sample.businessName}
                  </p>
                  <p className="text-xs text-slate-600 mt-1 line-clamp-1">
                    {sample.generatedSite.heroHeadline}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
