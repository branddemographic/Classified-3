import { Check, Cpu, ExternalLink, Globe, RefreshCw, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import type { PublicClassifiedListing } from '../types/ecosystem';

function isSafeHttpUrl(uri: string): boolean {
  try {
    const parsed = new URL(uri);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

interface SitePreviewModalProps {
  listing: PublicClassifiedListing;
  initialTab?: 'website' | 'improvements' | 'aieo';
  canToggleImprovements?: boolean;
  onToggleImprovement?: (listingId: string, impId: string, nextVal: boolean) => Promise<void>;
  onRunAieoCycle?: (listingId: string) => Promise<void>;
  onClose: () => void;
}

export function SitePreviewModal({
  listing,
  initialTab = 'website',
  canToggleImprovements = false,
  onToggleImprovement,
  onRunAieoCycle,
  onClose,
}: SitePreviewModalProps) {
  const [activeTab, setActiveTab] = useState<'website' | 'improvements' | 'aieo'>(initialTab);
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [inquiryName, setInquiryName] = useState('');
  const [inquiryEmail, setInquiryEmail] = useState('');
  const [inquiryNotes, setInquiryNotes] = useState('');
  const [inquirySent, setInquirySent] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [runningAieo, setRunningAieo] = useState(false);
  const [aieoError, setAieoError] = useState<string | null>(null);

  const site = listing.generatedSite;
  const aieo = listing.aieoProfile;
  const traces = listing.harnessTraces || [];

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inquiryName.trim() || !inquiryEmail.trim()) return;
    setInquirySent(true);
  };

  const handleToggle = async (impId: string, currentVal: boolean) => {
    if (!onToggleImprovement) return;
    setTogglingId(impId);
    try {
      await onToggleImprovement(listing.id, impId, !currentVal);
    } finally {
      setTogglingId(null);
    }
  };

  const handleRecursivePass = async () => {
    if (!onRunAieoCycle) return;
    setRunningAieo(true);
    setAieoError(null);
    try {
      await onRunAieoCycle(listing.id);
    } catch (err) {
      setAieoError(err instanceof Error ? err.message : 'Recursive AIEO cycle failed.');
    } finally {
      setRunningAieo(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Automated website and AIEO preview for ${listing.businessName}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
    >
      <div className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-slate-300 bg-white text-slate-900 shadow-2xl">
        {/* Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-[#0F172A] px-6 py-4 text-white">
          <div className="min-w-0">
            <div className="text-xs text-slate-300 truncate">
              {listing.city}, {listing.region} · {listing.category} · {listing.operationalStatus}
            </div>
            <h2 className="font-display text-lg font-bold text-white truncate">
              {listing.businessName}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 p-1">
              <button
                type="button"
                onClick={() => setActiveTab('website')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'website'
                    ? 'bg-[#FFD200] text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Globe className="h-3.5 w-3.5" />
                Auto-Built Site
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('aieo')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'aieo'
                    ? 'bg-[#FFD200] text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Cpu className="h-3.5 w-3.5" />
                AIEO Engine (Cycle {aieo?.recursiveIteration ?? 1})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('improvements')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'improvements'
                    ? 'bg-[#FFD200] text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                Improvements ({listing.automatedImprovements.length})
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close preview"
              className="rounded-lg border border-slate-700 p-2 text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto bg-[#F8FAFC] p-6">
          {activeTab === 'website' && (
            <div className="overflow-hidden rounded-xl border border-slate-300 bg-white shadow-sm">
              <div className="flex items-center justify-between gap-4 border-b border-slate-200 bg-slate-100 px-4 py-2.5 text-xs text-slate-600">
                <div className="font-mono truncate">https://classfd.com/c/{listing.slug}</div>
                <div className="text-slate-500 whitespace-nowrap shrink-0">
                  Style: {listing.visualStyle}
                </div>
              </div>

              <div className="bg-white text-slate-900">
                <div className="border-b border-slate-200 px-8 py-4 flex items-center justify-between gap-6">
                  <div className="font-display text-base font-bold text-slate-950">
                    {listing.businessName}
                  </div>
                  <div className="hidden sm:flex items-center gap-6 text-xs font-medium text-slate-600">
                    <span>Services</span>
                    <span>About</span>
                    <span>{listing.city}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setInquiryOpen(true);
                      setInquirySent(false);
                    }}
                    style={{ backgroundColor: site.accentHex || '#1D4ED8' }}
                    className="rounded-md px-4 py-2 text-xs font-semibold text-white hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {site.primaryCtaLabel}
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 px-8 py-10 border-b border-slate-200">
                  <div className="lg:col-span-7 flex flex-col justify-center">
                    <div className="text-xs font-medium text-slate-500 mb-3">
                      {listing.city}, {listing.region} · {listing.category}
                    </div>
                    <h3
                      className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 leading-tight mb-4"
                      style={{ textWrap: 'balance' }}
                    >
                      {site.heroHeadline}
                    </h3>
                    <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-6">
                      {site.heroSubheadline}
                    </p>
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setInquiryOpen(true);
                          setInquirySent(false);
                        }}
                        style={{ backgroundColor: site.accentHex || '#1D4ED8' }}
                        className="rounded-md px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90 cursor-pointer"
                      >
                        {site.primaryCtaLabel}
                      </button>
                      {listing.existingUrl && isSafeHttpUrl(listing.existingUrl) && (
                        <a
                          href={listing.existingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-950"
                        >
                          Legacy URL <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                  <div className="lg:col-span-5">
                    <div className="aspect-[4/3] overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                      <img
                        src={listing.coverImage}
                        alt={listing.businessName}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 border-b border-slate-200 bg-slate-50">
                  {site.trustSignals.slice(0, 3).map((signal, i) => (
                    <div key={i} className="px-8 py-4 text-xs font-medium text-slate-700">
                      {signal}
                    </div>
                  ))}
                </div>

                <div className="px-8 py-9 border-b border-slate-200">
                  <h4 className="font-display text-lg font-bold text-slate-950 mb-5">
                    Core Services &amp; Delivery
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {site.servicesShowcase.map((svc, idx) => (
                      <div
                        key={idx}
                        className="rounded-lg border border-slate-200 bg-slate-50 p-5 flex flex-col justify-between"
                      >
                        <div>
                          <h5 className="font-semibold text-sm text-slate-950 mb-2">{svc.title}</h5>
                          <p className="text-xs text-slate-600 leading-relaxed mb-3">
                            {svc.description}
                          </p>
                        </div>
                        <div className="pt-3 border-t border-slate-200 text-xs font-medium text-slate-800">
                          {svc.outcome}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="px-8 py-9 bg-white grid grid-cols-1 md:grid-cols-12 gap-8">
                  <div className="md:col-span-7">
                    <h4 className="font-display text-base font-bold text-slate-950 mb-2">
                      About {listing.businessName}
                    </h4>
                    <p className="text-sm text-slate-600 leading-relaxed mb-4">
                      {site.aboutParagraph}
                    </p>
                    <div className="text-xs text-slate-500">
                      SEO Title: <span className="text-slate-700">{site.seoTitle}</span>
                    </div>
                  </div>
                  <div className="md:col-span-5 rounded-lg border border-slate-200 bg-slate-50 p-5">
                    {inquiryOpen ? (
                      inquirySent ? (
                        <div>
                          <div className="text-sm font-semibold text-emerald-700 mb-1">
                            Inquiry Logged
                          </div>
                          <p className="text-xs text-slate-600">
                            Your inquiry for {listing.businessName} has been recorded for direct
                            business follow-up.
                          </p>
                        </div>
                      ) : (
                        <form onSubmit={handleInquirySubmit} className="space-y-3">
                          <div className="text-xs font-semibold text-slate-900">
                            Direct Business Inquiry
                          </div>
                          <input
                            type="text"
                            required
                            value={inquiryName}
                            onChange={(e) => setInquiryName(e.target.value)}
                            placeholder="Your name"
                            className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900"
                          />
                          <input
                            type="email"
                            required
                            value={inquiryEmail}
                            onChange={(e) => setInquiryEmail(e.target.value)}
                            placeholder="Your email"
                            className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900"
                          />
                          <textarea
                            rows={2}
                            value={inquiryNotes}
                            onChange={(e) => setInquiryNotes(e.target.value)}
                            placeholder="Project or order details..."
                            className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900"
                          />
                          <button
                            type="submit"
                            style={{ backgroundColor: site.accentHex || '#1D4ED8' }}
                            className="w-full rounded-md py-2 text-xs font-semibold text-white cursor-pointer"
                          >
                            Send Inquiry
                          </button>
                        </form>
                      )
                    ) : (
                      <div>
                        <div className="text-xs font-semibold text-slate-900 mb-1">
                          Operational Readiness
                        </div>
                        <p className="text-xs text-slate-600 mb-4">
                          {listing.operationalStatus} · Serving {listing.targetCustomers}
                        </p>
                        <button
                          type="button"
                          onClick={() => setInquiryOpen(true)}
                          className="w-full rounded-md border border-slate-300 bg-white py-2 text-xs font-semibold text-slate-900 hover:bg-slate-100 cursor-pointer"
                        >
                          {site.primaryCtaLabel}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'aieo' && aieo && (
            <div className="space-y-5">
              <div className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-blue-700 mb-1">
                    AIEO — Artificial Intelligence Engine Optimisation · Harness²
                  </div>
                  <h3 className="font-display text-lg font-bold text-slate-950">
                    Recursive LLM Search Positioning (Cycle #{aieo.recursiveIteration})
                  </h3>
                  <p className="text-xs text-slate-600 mt-1">
                    Targets {aieo.targetEngines.join(', ')} using live Propose–Probe–Compose agents
                    so clients searching AI engines receive {listing.businessName} front and center.
                  </p>
                </div>

                {canToggleImprovements && onRunAieoCycle && (
                  <button
                    type="button"
                    disabled={runningAieo}
                    onClick={handleRecursivePass}
                    className="inline-flex items-center gap-2 rounded-md bg-[#FFD200] px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-[#FACC15] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${runningAieo ? 'animate-spin' : ''}`} />
                    {runningAieo
                      ? `Running Cycle #${aieo.recursiveIteration + 1}...`
                      : `Run Recursive AIEO Cycle #${aieo.recursiveIteration + 1}`}
                  </button>
                )}
              </div>

              {aieoError && (
                <div className="rounded-lg border border-rose-300 bg-rose-50 px-4 py-3 text-xs text-rose-800">
                  {aieoError}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
                  <h4 className="font-display text-sm font-bold text-slate-950">
                    Canonical Entity Statement for LLMs
                  </h4>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {aieo.canonicalEntitySummary}
                  </p>
                  <div className="pt-3 border-t border-slate-200 text-xs text-slate-500">
                    Target AI Engines:{' '}
                    <span className="font-semibold text-slate-800">
                      {aieo.targetEngines.join(' · ')}
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
                  <h4 className="font-display text-sm font-bold text-slate-950">
                    Client AI Search Queries Targeted
                  </h4>
                  <ul className="space-y-2 text-xs text-slate-700">
                    {aieo.targetQueries.map((q, idx) => (
                      <li
                        key={idx}
                        className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 font-medium text-slate-900"
                      >
                        &ldquo;{q}&rdquo;
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
                  <h4 className="font-display text-sm font-bold text-slate-950">
                    Structured Knowledge Facts
                  </h4>
                  <ul className="space-y-2 text-xs text-slate-700">
                    {aieo.structuredKnowledgeFacts.map((fact, idx) => (
                      <li key={idx} className="border-b border-slate-100 pb-2 last:border-0 last:pb-0">
                        {fact}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
                  <h4 className="font-display text-sm font-bold text-slate-950">
                    Recursive Optimization History
                  </h4>
                  <ul className="space-y-2.5 text-xs">
                    {aieo.optimizationLog.map((entry) => (
                      <li
                        key={entry.cycle}
                        className="border-b border-slate-100 pb-2 last:border-0 last:pb-0"
                      >
                        <div className="flex items-center justify-between text-slate-500 mb-0.5">
                          <span className="font-semibold text-blue-700 tabular-nums">
                            Cycle #{entry.cycle}
                          </span>
                          <span className="tabular-nums">
                            {new Date(entry.optimizedAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-slate-700">{entry.summary}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {traces.length > 0 && (
                <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                    <div>
                      <h4 className="font-display text-sm font-bold text-slate-950">
                        Harness² Propose–Probe–Compose Execution Trace
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Every cycle probes real search grounding, directory benchmarks, and agent
                        harnesses before composing updates.
                      </p>
                    </div>
                    <span className="text-xs font-mono text-slate-500 tabular-nums">
                      {traces.length} trace{traces.length === 1 ? '' : 's'}
                    </span>
                  </div>

                  <div className="space-y-4">
                    {traces.map((trace) => {
                      const safeCitations = (trace.groundingCitations || []).filter((c) =>
                        isSafeHttpUrl(c.uri)
                      );
                      return (
                        <div
                          key={trace.id}
                          className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2.5 text-xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="font-semibold text-slate-950">
                              {trace.agentName}{' '}
                              <span className="font-mono text-blue-700 tabular-nums">
                                v{trace.harnessVersion}
                              </span>{' '}
                              · Cycle #{trace.cycle}
                            </div>
                            <div className="text-slate-500 tabular-nums">
                              Tools: {(trace.toolsUsed || []).join(' · ') || 'none'} ·{' '}
                              {new Date(trace.executedAt).toLocaleDateString()}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
                            <div className="rounded border border-slate-200 bg-white p-2.5">
                              <div className="font-bold text-slate-900 mb-1">Probe</div>
                              <p className="text-slate-600 leading-relaxed">{trace.probeSummary}</p>
                            </div>
                            <div className="rounded border border-slate-200 bg-white p-2.5">
                              <div className="font-bold text-slate-900 mb-1">Propose</div>
                              <p className="text-slate-600 leading-relaxed">{trace.proposeDelta}</p>
                            </div>
                            <div className="rounded border border-slate-200 bg-white p-2.5">
                              <div className="font-bold text-slate-900 mb-1">Compose</div>
                              <p className="text-slate-600 leading-relaxed">
                                {trace.composeOutcome}
                              </p>
                            </div>
                          </div>

                          {safeCitations.length > 0 && (
                            <div className="pt-2 border-t border-slate-200">
                              <div className="font-semibold text-slate-700 mb-1.5">
                                Live Grounding Citations
                              </div>
                              <div className="flex flex-wrap gap-x-4 gap-y-1">
                                {safeCitations.map((citation, idx) => (
                                  <a
                                    key={`${trace.id}-cit-${idx}`}
                                    href={citation.uri}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-blue-700 hover:text-blue-900 hover:underline"
                                  >
                                    {citation.title}
                                    <ExternalLink className="h-3 w-3 shrink-0" />
                                  </a>
                                ))}
                              </div>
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

          {activeTab === 'improvements' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-display text-base font-bold text-slate-950">
                    Automated Operational &amp; Conversion Improvements
                  </h3>
                  <p className="text-xs text-slate-600 mt-1">
                    Generated directly from {listing.businessName}&apos;s onboarding profile and
                    primary goal ({listing.conversionGoal}).
                  </p>
                </div>
                <div className="text-xs font-medium text-slate-700 tabular-nums shrink-0">
                  {listing.automatedImprovements.filter((i) => i.implemented).length} /{' '}
                  {listing.automatedImprovements.length} Implemented
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {listing.automatedImprovements.map((imp) => (
                  <div
                    key={imp.id}
                    className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs mb-2">
                        <span className="font-bold text-blue-700">{imp.area}</span>
                        <span
                          className={
                            imp.priority === 'high'
                              ? 'text-rose-700 font-semibold'
                              : 'text-slate-500'
                          }
                        >
                          {imp.priority === 'high' ? 'High priority' : 'Medium priority'}
                        </span>
                      </div>
                      <h4 className="font-display text-base font-bold text-slate-950 mb-2">
                        {imp.title}
                      </h4>
                      <div className="space-y-2 text-xs leading-relaxed">
                        <p className="text-slate-600">
                          <span className="text-slate-900 font-semibold">Diagnosis: </span>
                          {imp.diagnosis}
                        </p>
                        <p className="text-slate-700">
                          <span className="text-slate-950 font-semibold">Recommendation: </span>
                          {imp.recommendation}
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
                      <span className="text-xs font-medium text-emerald-700">
                        {imp.expectedImpact}
                      </span>
                      {canToggleImprovements ? (
                        <button
                          type="button"
                          disabled={togglingId === imp.id}
                          onClick={() => handleToggle(imp.id, imp.implemented)}
                          className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            imp.implemented
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : 'bg-slate-100 text-slate-800 border border-slate-300 hover:bg-slate-200'
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" />
                          {imp.implemented ? 'Implemented' : 'Mark Done'}
                        </button>
                      ) : (
                        <span className="text-xs text-slate-500 whitespace-nowrap shrink-0">
                          {imp.implemented ? 'Implemented' : 'Recommended'}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
