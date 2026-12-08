import {
  CheckCircle2,
  Cpu,
  ExternalLink,
  Eye,
  Lock,
  LogOut,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { api, ApiError } from '../lib/api';
import type {
  AuthUser,
  HarnessAgentId,
  HarnessPlaybook,
  InternalSaleStatus,
  ListingVisibilityStatus,
  ManagementClassifiedListing,
  ManagementDashboardStats,
} from '../types/ecosystem';

function isSafeHttpUrl(uri: string): boolean {
  try {
    const parsed = new URL(uri);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

interface ManagementDashboardViewProps {
  mgmtUser: AuthUser | null;
  mgmtToken: string | null;
  onMgmtAuthSuccess: (token: string, user: AuthUser) => void;
  onMgmtSignOut: () => void;
  onInspectListing: (listing: ManagementClassifiedListing) => void;
  onListingsMutated: () => void;
}

const SALE_LABELS: Record<InternalSaleStatus, string> = {
  available_for_sale: 'Available for Direct Sale',
  outreach_active: 'Outreach Active',
  sold_managed: 'Sold — Internal Managed',
  not_for_sale: 'Not for Sale',
};

const VISIBILITY_LABELS: Record<ListingVisibilityStatus, string> = {
  live: 'Live in Directory',
  pending_review: 'Pending Review',
  archived: 'Archived',
};

const AGENT_ORDER: HarnessAgentId[] = ['site_architect', 'improvement_analyst', 'aieo_strategist'];

export function ManagementDashboardView({
  mgmtUser,
  mgmtToken,
  onMgmtAuthSuccess,
  onMgmtSignOut,
  onInspectListing,
  onListingsMutated,
}: ManagementDashboardViewProps) {
  const [authStatus, setAuthStatus] = useState<{
    configuredViaEnv: boolean;
    claimed: boolean;
  } | null>(null);
  const [passcode, setPasscode] = useState('');
  const [managerName, setManagerName] = useState('Internal Management Lead');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [consoleView, setConsoleView] = useState<'pipeline' | 'harness'>('pipeline');
  const [listings, setListings] = useState<ManagementClassifiedListing[]>([]);
  const [stats, setStats] = useState<ManagementDashboardStats | null>(null);
  const [playbook, setPlaybook] = useState<HarnessPlaybook | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [filterTab, setFilterTab] = useState<
    'all' | 'live' | 'pending_review' | 'sold' | 'archived'
  >('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editStatus, setEditStatus] = useState<ListingVisibilityStatus>('live');
  const [editSaleStatus, setEditSaleStatus] = useState<InternalSaleStatus>('available_for_sale');
  const [editPrice, setEditPrice] = useState('2400');
  const [editOutreach, setEditOutreach] = useState('');
  const [editManager, setEditManager] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [regenDirective, setRegenDirective] = useState('');

  const [evolveDirectives, setEvolveDirectives] = useState<Record<HarnessAgentId, string>>({
    site_architect: '',
    improvement_analyst: '',
    aieo_strategist: '',
  });
  const [evolvingAgent, setEvolvingAgent] = useState<HarnessAgentId | null>(null);
  const [harnessNotice, setHarnessNotice] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  useEffect(() => {
    api
      .getManagementAuthStatus()
      .then(setAuthStatus)
      .catch(() => setAuthStatus({ configuredViaEnv: false, claimed: false }));
  }, []);

  const refreshPlaybook = useCallback(async () => {
    if (!mgmtToken) return;
    try {
      const res = await api.getHarnessPlaybook(mgmtToken);
      setPlaybook(res.playbook);
    } catch {
      // Non-fatal if playbook fails silently while listings load
    }
  }, [mgmtToken]);

  const loadDashboard = useCallback(async () => {
    if (!mgmtToken) return;
    setLoading(true);
    setError(null);
    try {
      const [listingsRes, harnessRes] = await Promise.all([
        api.getManagementListings(mgmtToken),
        api.getHarnessPlaybook(mgmtToken).catch(() => null),
      ]);
      setListings(listingsRes.listings);
      setStats(listingsRes.stats);
      if (harnessRes) {
        setPlaybook(harnessRes.playbook);
      }
      if (listingsRes.listings.length > 0 && !selectedId) {
        setSelectedId(listingsRes.listings[0].id);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load management listings.');
    } finally {
      setLoading(false);
    }
  }, [mgmtToken, selectedId]);

  useEffect(() => {
    if (mgmtToken && mgmtUser?.role === 'management') {
      loadDashboard();
    }
  }, [mgmtToken, mgmtUser, loadDashboard]);

  const selectedListing = useMemo(
    () => listings.find((l) => l.id === selectedId) || null,
    [listings, selectedId]
  );

  useEffect(() => {
    if (!selectedListing) return;
    setEditStatus(selectedListing.status);
    setEditSaleStatus(selectedListing.internalManagement.saleStatus);
    setEditPrice(String(selectedListing.internalManagement.targetPriceUsd));
    setEditOutreach(selectedListing.internalManagement.outreachStatus);
    setEditManager(selectedListing.internalManagement.assignedManager);
    setEditNotes(selectedListing.internalManagement.internalNotes);
    setActionNotice(null);
  }, [selectedListing]);

  const filteredListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return listings.filter((item) => {
      if (filterTab === 'live' && item.status !== 'live') return false;
      if (
        filterTab === 'pending_review' &&
        item.status !== 'pending_review' &&
        !item.internalManagement.needsManagementReview
      ) {
        return false;
      }
      if (filterTab === 'sold' && item.internalManagement.saleStatus !== 'sold_managed') {
        return false;
      }
      if (filterTab === 'archived' && item.status !== 'archived') return false;
      if (!q) return true;
      const hay = `${item.businessName} ${item.city} ${item.category} ${item.contactEmail}`.toLowerCase();
      return hay.includes(q);
    });
  }, [listings, filterTab, searchQuery]);

  const handleBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSubmitting(true);
    try {
      const res = await api.bootstrapManagement(passcode, managerName.trim());
      setPasscode('');
      setAuthStatus({ configuredViaEnv: false, claimed: true });
      onMgmtAuthSuccess(res.token, res.user);
    } catch (err) {
      setAuthError(err instanceof ApiError ? err.message : 'Setup failed.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleMgmtLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSubmitting(true);
    try {
      const res = await api.loginManagement(passcode);
      setPasscode('');
      onMgmtAuthSuccess(res.token, res.user);
    } catch (err) {
      setAuthError(err instanceof ApiError ? err.message : 'Authentication failed.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleSaveChanges = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mgmtToken || !selectedListing) return;
    setSaving(true);
    setActionNotice(null);
    setError(null);
    try {
      const res = await api.updateManagementListing(
        selectedListing.id,
        {
          status: editStatus,
          internalManagement: {
            saleStatus: editSaleStatus,
            targetPriceUsd: Number(editPrice) || 0,
            outreachStatus: editOutreach,
            assignedManager: editManager,
            internalNotes: editNotes,
            needsManagementReview: false,
          },
        },
        mgmtToken
      );
      setListings((prev) => prev.map((l) => (l.id === res.listing.id ? res.listing : l)));
      setStats(res.stats);
      setActionNotice('Listing visibility and internal sales record saved.');
      onListingsMutated();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to save changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleRegenerate = async () => {
    if (!mgmtToken || !selectedListing) return;
    setRegenerating(true);
    setActionNotice(null);
    setError(null);
    try {
      const res = await api.regenerateListing(
        selectedListing.id,
        regenDirective.trim() || undefined,
        mgmtToken
      );
      setListings((prev) => prev.map((l) => (l.id === res.listing.id ? res.listing : l)));
      setStats(res.stats);
      setRegenDirective('');
      setActionNotice('Automated website, AIEO profile & Harness² traces regenerated.');
      await refreshPlaybook();
      onListingsMutated();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to regenerate listing.');
    } finally {
      setRegenerating(false);
    }
  };

  const handleRunAieo = async () => {
    if (!mgmtToken || !selectedListing) return;
    setRegenerating(true);
    setActionNotice(null);
    setError(null);
    try {
      const res = await api.runAieoCycle(selectedListing.id, mgmtToken);
      const updated = res.listing as ManagementClassifiedListing;
      setListings((prev) => prev.map((l) => (l.id === updated.id ? updated : l)));
      setActionNotice(
        `Recursive AIEO Cycle #${updated.aieoProfile.recursiveIteration} completed for major LLMs.`
      );
      await refreshPlaybook();
      onListingsMutated();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to run recursive AIEO cycle.');
    } finally {
      setRegenerating(false);
    }
  };

  const handleEvolveAgent = async (agentId: HarnessAgentId) => {
    if (!mgmtToken) return;
    setEvolvingAgent(agentId);
    setHarnessNotice(null);
    setError(null);
    try {
      const directive = evolveDirectives[agentId]?.trim() || undefined;
      const res = await api.evolveAgentHarness(agentId, directive, mgmtToken);
      setPlaybook(res.playbook);
      setEvolveDirectives((prev) => ({ ...prev, [agentId]: '' }));
      const evolvedAgent = res.playbook.agents[agentId];
      setHarnessNotice(
        `${evolvedAgent.name} evolved to Harness v${evolvedAgent.version} via Harness² reflection.`
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to evolve agent harness.');
    } finally {
      setEvolvingAgent(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!mgmtToken) return;
    setError(null);
    try {
      const res = await api.deleteListing(id, mgmtToken);
      setListings((prev) => prev.filter((l) => l.id !== id));
      setStats(res.stats);
      if (selectedId === id) setSelectedId(null);
      onListingsMutated();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Delete failed.');
    }
  };

  if (!mgmtToken || !mgmtUser || mgmtUser.role !== 'management') {
    const needsBootstrap = authStatus && !authStatus.configuredViaEnv && !authStatus.claimed;

    return (
      <section className="mx-auto max-w-[540px] px-6 py-16">
        <div className="rounded-xl border border-slate-200 bg-white p-7 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-700 mb-2">
            <Lock className="h-3.5 w-3.5" />
            classfd.com · Internal Management Only
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-950 mb-2">
            {needsBootstrap
              ? 'Initialize Internal Management Access'
              : 'Secure Management Dashboard'}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed mb-6">
            {needsBootstrap
              ? 'First-run setup: set the internal management team passcode. Once claimed, this setup locks permanently and only internal management can sell automated websites.'
              : 'Restricted to authorized internal management staff. External business accounts and visitors cannot access commercial sales controls or pricing pipelines.'}
          </p>

          {authError && (
            <div className="mb-4 rounded-lg border border-rose-300 bg-rose-50 px-4 py-3 text-xs text-rose-800">
              {authError}
            </div>
          )}

          {needsBootstrap ? (
            <form onSubmit={handleBootstrap} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Manager Display Name
                </label>
                <input
                  type="text"
                  required
                  value={managerName}
                  onChange={(e) => setManagerName(e.target.value)}
                  className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Create Management Passcode (min 10 characters)
                </label>
                <input
                  type="password"
                  required
                  minLength={10}
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Minimum 10 characters"
                  className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full rounded-md bg-[#FFD200] py-2.5 text-sm font-bold text-slate-950 hover:bg-[#FACC15] disabled:opacity-60 cursor-pointer"
              >
                {authSubmitting ? 'Initializing...' : 'Claim Internal Management Access'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleMgmtLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Management Passcode
                </label>
                <input
                  type="password"
                  required
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter internal management passcode"
                  className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full rounded-md bg-[#0F172A] py-2.5 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
              >
                {authSubmitting ? 'Verifying...' : 'Unlock Management Dashboard'}
              </button>
            </form>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-[1320px] px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200 mb-8">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-700 mb-1">
            <ShieldCheck className="h-4 w-4" />
            classfd.com · Internal Management Console
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-950">
            Automated Listings &amp; Harness² Multi-Agent Control
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setConsoleView('pipeline')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                consoleView === 'pipeline'
                  ? 'bg-[#0F172A] text-white'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              Pipeline &amp; Listings
            </button>
            <button
              type="button"
              onClick={() => setConsoleView('harness')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                consoleView === 'harness'
                  ? 'bg-[#0F172A] text-white'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              <Cpu className="h-3.5 w-3.5" />
              Harness² Agents &amp; Playbook
            </button>
          </div>

          <button
            type="button"
            onClick={onMgmtSignOut}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Lock Management Session
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs text-slate-500">Total Classifieds</div>
            <div className="font-mono text-2xl font-bold text-slate-950 mt-1 tabular-nums">
              {stats.totalListings}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs text-slate-500">Live Directory Sites</div>
            <div className="font-mono text-2xl font-bold text-emerald-700 mt-1 tabular-nums">
              {stats.liveListings}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs text-slate-500">Pending Review</div>
            <div className="font-mono text-2xl font-bold text-amber-600 mt-1 tabular-nums">
              {stats.pendingReview}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs text-slate-500">Open Direct Sales Pipeline</div>
            <div className="font-mono text-2xl font-bold text-slate-950 mt-1 tabular-nums">
              ${stats.activePipelineValueUsd.toLocaleString()}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs text-slate-500">Sold Managed ({stats.soldManagedCount})</div>
            <div className="font-mono text-2xl font-bold text-emerald-700 mt-1 tabular-nums">
              ${stats.realizedSalesUsd.toLocaleString()}
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="mb-6 rounded-lg border border-rose-300 bg-rose-50 p-4 text-sm text-rose-800">
          {error}
        </div>
      )}

      {consoleView === 'harness' ? (
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-blue-700 mb-1">
                Harness² Architecture · Agent = Model + Harness
              </div>
              <h2 className="font-display text-xl font-bold text-slate-950">
                Recursive Multi-Agent Playbook
              </h2>
              <p className="text-xs text-slate-600 mt-1 max-w-2xl leading-relaxed">
                Each specialized agent runs the Propose–Probe–Compose loop with live Google Search,
                URL Context, and local directory benchmarking. Across runs, agent harnesses evolve
                their rules and lessons learned automatically or on management directive.
              </p>
            </div>
            {playbook && (
              <div className="text-right shrink-0">
                <div className="text-xs text-slate-500">Global Harness Cycles</div>
                <div className="font-mono text-2xl font-bold text-slate-950 tabular-nums">
                  {playbook.globalCycles}
                </div>
                <div className="text-xs text-slate-500 tabular-nums">
                  Updated {new Date(playbook.updatedAt).toLocaleDateString()}
                </div>
              </div>
            )}
          </div>

          {harnessNotice && (
            <div className="rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {harnessNotice}
            </div>
          )}

          {!playbook ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
              Loading Harness² playbook...
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {AGENT_ORDER.map((agentId) => {
                const agent = playbook.agents[agentId];
                if (!agent) return null;
                const isEvolving = evolvingAgent === agent.id;
                return (
                  <div
                    key={agent.id}
                    className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between gap-5 shadow-xs"
                  >
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4">
                        <div>
                          <div className="text-xs font-mono text-blue-700 font-semibold tabular-nums">
                            Harness v{agent.version} · {agent.totalExecutions} executions
                          </div>
                          <h3 className="font-display text-base font-bold text-slate-950 mt-0.5">
                            {agent.name}
                          </h3>
                        </div>
                        <span className="text-xs text-slate-500 font-mono shrink-0">
                          {agent.id}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed">
                        {agent.roleDescription}
                      </p>

                      <div className="text-xs text-slate-700">
                        <span className="font-semibold text-slate-950">Bound Tools: </span>
                        <span className="font-mono">{agent.tools.join(' · ')}</span>
                      </div>

                      <div>
                        <div className="text-xs font-semibold text-slate-950 mb-1.5">
                          Active Harness Rules ({agent.rules.length})
                        </div>
                        <ul className="space-y-1.5 text-xs text-slate-600">
                          {agent.rules.map((rule, idx) => (
                            <li
                              key={idx}
                              className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1.5"
                            >
                              {rule}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <div className="text-xs font-semibold text-slate-950 mb-1.5">
                          Recursive Lessons Learned ({agent.lessonsLearned.length})
                        </div>
                        <ul className="space-y-1.5 text-xs text-slate-600">
                          {agent.lessonsLearned.slice(-4).map((lesson, idx) => (
                            <li
                              key={idx}
                              className="border-b border-slate-100 pb-1.5 last:border-0 last:pb-0"
                            >
                              {lesson}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-200 space-y-2.5">
                      <input
                        type="text"
                        value={evolveDirectives[agent.id] || ''}
                        onChange={(e) =>
                          setEvolveDirectives((prev) => ({
                            ...prev,
                            [agent.id]: e.target.value,
                          }))
                        }
                        placeholder="Optional evolution directive (e.g. Prioritize B2B ROI)..."
                        className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                      />
                      <button
                        type="button"
                        disabled={isEvolving}
                        onClick={() => handleEvolveAgent(agent.id)}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-[#FFD200] py-2 text-xs font-bold text-slate-950 hover:bg-[#FACC15] disabled:opacity-60 cursor-pointer"
                      >
                        <Sparkles className={`h-3.5 w-3.5 ${isEvolving ? 'animate-spin' : ''}`} />
                        {isEvolving
                          ? 'Evolving Harness...'
                          : `Evolve Agent Harness (v${agent.version} → v${agent.version + 1})`}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Filter & Search Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg border border-slate-200 bg-white">
              {[
                { id: 'all', label: 'All Listings' },
                { id: 'live', label: 'Live' },
                { id: 'pending_review', label: 'Needs Review' },
                { id: 'sold', label: 'Sold / Managed' },
                { id: 'archived', label: 'Archived' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterTab(tab.id as typeof filterTab)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    filterTab === tab.id
                      ? 'bg-[#0F172A] text-white'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by business, city, or email..."
                className="w-72 rounded-md border border-slate-300 bg-white pl-9 pr-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Main Split: Listings Table + Internal Management Inspector */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            <div className="xl:col-span-7 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                      <th className="px-4 py-3 font-semibold">Business</th>
                      <th className="px-4 py-3 font-semibold">Directory</th>
                      <th className="px-4 py-3 font-semibold">Internal Sale Status</th>
                      <th className="px-4 py-3 font-semibold text-right">Target Price</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {loading ? (
                      <tr>
                        <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                          Loading automated listings...
                        </td>
                      </tr>
                    ) : filteredListings.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                          No listings match this filter.
                        </td>
                      </tr>
                    ) : (
                      filteredListings.map((item) => {
                        const isSelected = item.id === selectedId;
                        return (
                          <tr
                            key={item.id}
                            onClick={() => setSelectedId(item.id)}
                            className={`cursor-pointer transition-colors ${
                              isSelected ? 'bg-amber-50' : 'hover:bg-slate-50'
                            }`}
                          >
                            <td className="px-4 py-3.5">
                              <div className="font-semibold text-slate-950">{item.businessName}</div>
                              <div className="text-slate-500 mt-0.5">
                                {item.city} · {item.category}
                              </div>
                            </td>
                            <td className="px-4 py-3.5">
                              <span
                                className={
                                  item.status === 'live'
                                    ? 'text-emerald-700 font-semibold'
                                    : item.status === 'pending_review'
                                      ? 'text-amber-700 font-semibold'
                                      : 'text-slate-500'
                                }
                              >
                                {VISIBILITY_LABELS[item.status]}
                              </span>
                            </td>
                            <td className="px-4 py-3.5 text-slate-700">
                              {SALE_LABELS[item.internalManagement.saleStatus]}
                            </td>
                            <td className="px-4 py-3.5 text-right font-mono font-semibold text-slate-950 tabular-nums">
                              ${item.internalManagement.targetPriceUsd.toLocaleString()}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right Column: Selected Listing Inspector & Direct Sales Controls */}
            <div className="xl:col-span-5 rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
              {!selectedListing ? (
                <div className="py-12 text-center text-sm text-slate-500">
                  Select a business listing from the table to manage its automated website and
                  internal direct-sale workflow.
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
                    <div>
                      <div className="text-xs text-slate-500">
                        {selectedListing.city}, {selectedListing.region} ·{' '}
                        {selectedListing.operationalStatus}
                      </div>
                      <h2 className="font-display text-lg font-bold text-slate-950 mt-0.5">
                        {selectedListing.businessName}
                      </h2>
                      <div className="text-xs text-slate-600 mt-1">
                        {selectedListing.contactEmail}
                        {selectedListing.contactPhone ? ` · ${selectedListing.contactPhone}` : ''}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onInspectListing(selectedListing)}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Preview
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(selectedListing.id)}
                        aria-label="Delete listing"
                        className="rounded-md border border-rose-300 p-1.5 text-rose-700 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="text-slate-600">
                      <span className="text-slate-950 font-semibold">Pain Points: </span>
                      {selectedListing.painPoints}
                    </div>
                    <div className="text-slate-600">
                      <span className="text-slate-950 font-semibold">Deal Value: </span>
                      {selectedListing.averageDealSize} ·{' '}
                      <span className="text-slate-950 font-semibold">Goal: </span>
                      {selectedListing.conversionGoal}
                    </div>
                  </div>

                  {actionNotice && (
                    <div className="rounded-lg border border-emerald-300 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800 flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      {actionNotice}
                    </div>
                  )}

                  <form onSubmit={handleSaveChanges} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Directory Visibility
                        </label>
                        <select
                          value={editStatus}
                          onChange={(e) => setEditStatus(e.target.value as ListingVisibilityStatus)}
                          className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                        >
                          <option value="live">Live in Directory</option>
                          <option value="pending_review">Pending Review</option>
                          <option value="archived">Archived</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Internal Direct Sale Status
                        </label>
                        <select
                          value={editSaleStatus}
                          onChange={(e) => setEditSaleStatus(e.target.value as InternalSaleStatus)}
                          className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                        >
                          <option value="available_for_sale">Available for Direct Sale</option>
                          <option value="outreach_active">Outreach Active</option>
                          <option value="sold_managed">Sold — Internal Managed</option>
                          <option value="not_for_sale">Not for Sale</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Direct Sale Price (USD)
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={500000}
                          value={editPrice}
                          onChange={(e) => setEditPrice(e.target.value)}
                          className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-mono text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Assigned Manager
                        </label>
                        <input
                          type="text"
                          value={editManager}
                          onChange={(e) => setEditManager(e.target.value)}
                          className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Management Outreach Status
                      </label>
                      <input
                        type="text"
                        value={editOutreach}
                        onChange={(e) => setEditOutreach(e.target.value)}
                        className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Internal Management Notes (Private)
                      </label>
                      <textarea
                        rows={2}
                        value={editNotes}
                        onChange={(e) => setEditNotes(e.target.value)}
                        className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={saving}
                      className="w-full rounded-md bg-[#FFD200] py-2.5 text-xs font-bold text-slate-950 hover:bg-[#FACC15] disabled:opacity-60 cursor-pointer"
                    >
                      {saving ? 'Saving...' : 'Save Management Record'}
                    </button>
                  </form>

                  <div className="pt-4 border-t border-slate-200 space-y-3">
                    <div className="text-xs font-bold text-slate-900">
                      Recursive AIEO &amp; Automated Site Controls (Cycle #
                      {selectedListing.aieoProfile?.recursiveIteration ?? 1})
                    </div>
                    <button
                      type="button"
                      disabled={regenerating}
                      onClick={handleRunAieo}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-blue-600 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-60 cursor-pointer"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${regenerating ? 'animate-spin' : ''}`} />
                      {regenerating
                        ? 'Optimizing...'
                        : `Run Recursive AIEO Cycle #${(selectedListing.aieoProfile?.recursiveIteration ?? 1) + 1}`}
                    </button>
                    <input
                      type="text"
                      value={regenDirective}
                      onChange={(e) => setRegenDirective(e.target.value)}
                      placeholder="Optional rebuild directive (e.g. Emphasize 24/7 contracts)..."
                      className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                    />
                    <button
                      type="button"
                      disabled={regenerating}
                      onClick={handleRegenerate}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 bg-slate-50 py-2 text-xs font-semibold text-slate-900 hover:bg-slate-100 disabled:opacity-60 cursor-pointer"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${regenerating ? 'animate-spin' : ''}`} />
                      {regenerating
                        ? 'Regenerating via AI Engine...'
                        : 'Regenerate Site, AIEO & Improvements'}
                    </button>
                  </div>

                  {selectedListing.harnessTraces && selectedListing.harnessTraces.length > 0 && (
                    <div className="pt-4 border-t border-slate-200 space-y-2.5">
                      <div className="text-xs font-bold text-slate-900">
                        Recent Harness² Traces &amp; Grounding
                      </div>
                      <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                        {selectedListing.harnessTraces.slice(0, 3).map((trace) => {
                          const safeCitations = (trace.groundingCitations || []).filter((c) =>
                            isSafeHttpUrl(c.uri)
                          );
                          return (
                            <div
                              key={trace.id}
                              className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs space-y-1"
                            >
                              <div className="flex items-center justify-between gap-2 font-semibold text-slate-900">
                                <span>
                                  {trace.agentName}{' '}
                                  <span className="font-mono text-blue-700 tabular-nums">
                                    v{trace.harnessVersion}
                                  </span>
                                </span>
                                <span className="text-slate-500 font-normal tabular-nums">
                                  Cycle #{trace.cycle}
                                </span>
                              </div>
                              <p className="text-slate-600 leading-relaxed">{trace.probeSummary}</p>
                              <p className="text-slate-700 font-medium">{trace.composeOutcome}</p>
                              {safeCitations.length > 0 && (
                                <div className="flex flex-wrap gap-x-3 gap-y-1 pt-1">
                                  {safeCitations.slice(0, 3).map((c, idx) => (
                                    <a
                                      key={`${trace.id}-mgmt-cit-${idx}`}
                                      href={c.uri}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 text-blue-700 hover:underline"
                                    >
                                      {c.title}
                                      <ExternalLink className="h-3 w-3 shrink-0" />
                                    </a>
                                  ))}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
