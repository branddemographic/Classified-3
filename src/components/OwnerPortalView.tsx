import { ArrowUpRight, Building2, LogOut, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { api, ApiError } from '../lib/api';
import type { AuthUser, OwnerClassifiedListing } from '../types/ecosystem';

interface OwnerPortalViewProps {
  authUser: AuthUser | null;
  authToken: string | null;
  onAuthSuccess: (token: string, user: AuthUser) => void;
  onSignOut: () => void;
  onOpenOnboarding: () => void;
  onInspectListing: (listing: OwnerClassifiedListing) => void;
}

export function OwnerPortalView({
  authUser,
  authToken,
  onAuthSuccess,
  onSignOut,
  onOpenOnboarding,
  onInspectListing,
}: OwnerPortalViewProps) {
  const [listings, setListings] = useState<OwnerClassifiedListing[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    if (!authToken || !authUser || authUser.role !== 'business_owner') return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    api
      .getMyListings(authToken)
      .then((res) => {
        if (!cancelled) setListings(res.listings);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : 'Failed to load your listings.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [authToken, authUser]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res =
        mode === 'register'
          ? await api.registerOwner({
              name: name.trim(),
              email: email.trim(),
              password,
            })
          : await api.loginOwner({
              email: email.trim(),
              password,
            });
      onAuthSuccess(res.token, res.user);
    } catch (err) {
      setAuthError(err instanceof ApiError ? err.message : 'Sign-in failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  if (!authUser || !authToken || authUser.role !== 'business_owner') {
    return (
      <section className="mx-auto max-w-[540px] px-6 py-16">
        <div className="rounded-xl border border-slate-200 bg-white p-7 shadow-xs">
          <p className="text-xs font-bold uppercase tracking-wider text-blue-700 mb-2">
            classfd.com · Business Owner Portal
          </p>
          <h1 className="font-display text-2xl font-bold text-slate-950 mb-2">
            Manage your classified website &amp; AI improvements
          </h1>
          <p className="text-sm text-slate-600 mb-6">
            Sign in to view your automatically built website and track the operational improvements
            generated for your business.
          </p>

          <div className="flex items-center gap-1 p-1 bg-slate-100 border border-slate-200 rounded-lg w-fit mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setAuthError(null);
              }}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                mode === 'login' ? 'bg-[#0F172A] text-white' : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setAuthError(null);
              }}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                mode === 'register'
                  ? 'bg-[#0F172A] text-white'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              Create Account
            </button>
          </div>

          {authError && (
            <div className="mb-4 rounded-lg border border-rose-300 bg-rose-50 px-4 py-3 text-xs text-rose-800">
              {authError}
            </div>
          )}

          <form onSubmit={handleAuth} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Business Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Password</label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={authLoading}
              className="w-full rounded-md bg-[#FFD200] py-2.5 text-sm font-bold text-slate-950 hover:bg-[#FACC15] disabled:opacity-60 cursor-pointer"
            >
              {authLoading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-[1200px] px-6 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200 mb-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-blue-700 mb-1">
            My Business · classfd.com
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-950">
            {authUser.name}&apos;s Operational Listings
          </h1>
          <p className="text-xs text-slate-500 mt-1">{authUser.email}</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenOnboarding}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#FFD200] px-4 py-2 text-xs font-bold text-slate-950 hover:bg-[#FACC15] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Operational Business
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-lg border border-rose-300 bg-rose-50 p-4 text-sm text-rose-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2].map((i) => (
            <div key={i} className="h-56 rounded-xl border border-slate-200 bg-white animate-pulse" />
          ))}
        </div>
      ) : listings.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
          <Building2 className="mx-auto h-9 w-9 text-slate-400 mb-3" />
          <h2 className="font-display text-lg font-bold text-slate-950 mb-2">
            No operational businesses claimed yet
          </h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto mb-6">
            Complete the onboarding profile to automatically build your classified website and
            generate four operational improvements for your company.
          </p>
          <button
            type="button"
            onClick={onOpenOnboarding}
            className="rounded-md bg-[#FFD200] px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-[#FACC15] cursor-pointer"
          >
            Start Business Onboarding
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {listings.map((item) => {
            const doneCount = item.automatedImprovements.filter((i) => i.implemented).length;
            return (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between gap-5 shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2">
                    <span>
                      {item.city} · {item.category}
                    </span>
                    <span
                      className={
                        item.status === 'live'
                          ? 'text-emerald-700 font-semibold'
                          : 'text-amber-700 font-semibold'
                      }
                    >
                      {item.status === 'live'
                        ? 'Live in Directory'
                        : item.status === 'pending_review'
                          ? 'Pending Review'
                          : 'Archived'}
                    </span>
                  </div>
                  <h2 className="font-display text-xl font-bold text-slate-950 mb-2">
                    {item.businessName}
                  </h2>
                  <p className="text-sm text-slate-600 line-clamp-2 mb-4">
                    {item.generatedSite.heroHeadline}
                  </p>
                  <div className="text-xs font-medium text-slate-700 tabular-nums space-x-3">
                    <span>
                      Improvements completed: {doneCount} / {item.automatedImprovements.length}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="text-blue-700 font-semibold">
                      AIEO Cycle #{item.aieoProfile?.recursiveIteration ?? 1}
                    </span>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-4">
                  <span className="font-mono text-xs text-slate-500 truncate">
                    classfd.com/c/{item.slug}
                  </span>
                  <button
                    type="button"
                    onClick={() => onInspectListing(item)}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Open Site &amp; Improvements
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#FFD200]" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
