import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, Plus, X } from 'lucide-react';
import { useState } from 'react';
import { api, ApiError } from '../lib/api';
import type {
  AuthUser,
  BusinessOnboardingInput,
  ConversionGoalOption,
  OperationalStatusOption,
  OwnerClassifiedListing,
  VisualStyleOption,
} from '../types/ecosystem';

interface OnboardingViewProps {
  authUser: AuthUser | null;
  authToken: string | null;
  onAuthSuccess: (token: string, user: AuthUser) => void;
  onCreatedListing: (listing: OwnerClassifiedListing) => void;
  onBackHome: () => void;
}

const CATEGORIES = [
  'Hospitality & Artisan Food',
  'Industrial & Engineering',
  'Architecture & Design',
  'Healthcare & Clinics',
  'Legal & Financial Services',
  'Home & Trade Services',
  'Logistics & Supply Chain',
  'Retail & Local Commerce',
];

const OPERATIONAL_STATUSES: OperationalStatusOption[] = [
  'Operational — Accepting Customers',
  'Expanding Operations',
  'Established Multi-Site',
];

const VISUAL_STYLES: VisualStyleOption[] = [
  'Architectural Minimal',
  'Warm Editorial',
  'Industrial Precision',
  'Modern Craft',
];

const CONVERSION_GOALS: ConversionGoalOption[] = [
  'Inbound Qualified Leads',
  'Direct Consultation Bookings',
  'Local Foot Traffic',
  'Commercial B2B Quotes',
];

export function OnboardingView({
  authUser,
  authToken,
  onAuthSuccess,
  onCreatedListing,
  onBackHome,
}: OnboardingViewProps) {
  const [authMode, setAuthMode] = useState<'register' | 'login'>('register');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [businessName, setBusinessName] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [city, setCity] = useState('');
  const [region, setRegion] = useState('');
  const [operationalStatus, setOperationalStatus] = useState<OperationalStatusOption>(
    OPERATIONAL_STATUSES[0]
  );
  const [yearsOperating, setYearsOperating] = useState('4');
  const [teamSize, setTeamSize] = useState('5–15 staff');
  const [websiteStatus, setWebsiteStatus] = useState<'none' | 'outdated' | 'active'>('outdated');
  const [existingUrl, setExistingUrl] = useState('');

  const [summary, setSummary] = useState('');
  const [serviceDraft, setServiceDraft] = useState('');
  const [services, setServices] = useState<string[]>([]);
  const [targetCustomers, setTargetCustomers] = useState('');
  const [painPoints, setPainPoints] = useState('');
  const [differentiator, setDifferentiator] = useState('');
  const [averageDealSize, setAverageDealSize] = useState('');

  const [visualStyle, setVisualStyle] = useState<VisualStyleOption>('Architectural Minimal');
  const [conversionGoal, setConversionGoal] = useState<ConversionGoalOption>(
    'Inbound Qualified Leads'
  );
  const [contactEmail, setContactEmail] = useState(authUser?.email || '');
  const [contactPhone, setContactPhone] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res =
        authMode === 'register'
          ? await api.registerOwner({
              name: authName.trim(),
              email: authEmail.trim(),
              password: authPassword,
            })
          : await api.loginOwner({
              email: authEmail.trim(),
              password: authPassword,
            });
      if (!contactEmail) {
        setContactEmail(res.user.email);
      }
      onAuthSuccess(res.token, res.user);
    } catch (err) {
      setAuthError(err instanceof ApiError ? err.message : 'Authentication failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const addService = () => {
    const trimmed = serviceDraft.trim();
    if (!trimmed || services.includes(trimmed) || services.length >= 8) return;
    setServices((prev) => [...prev, trimmed]);
    setServiceDraft('');
  };

  const removeService = (svc: string) => {
    setServices((prev) => prev.filter((s) => s !== svc));
  };

  const validateStep1 = (): string | null => {
    if (businessName.trim().length < 2) return 'Please enter your business name.';
    if (!city.trim()) return 'Please enter your primary city.';
    return null;
  };

  const validateStep2 = (): string | null => {
    if (summary.trim().length < 20) {
      return 'Please write a business summary of at least 20 characters so the system can build accurate copy.';
    }
    if (services.length === 0 && !serviceDraft.trim()) {
      return 'Please add at least one core service or product.';
    }
    return null;
  };

  const handleNext = () => {
    setSubmitError(null);
    if (step === 1) {
      const err = validateStep1();
      if (err) {
        setSubmitError(err);
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (serviceDraft.trim() && !services.includes(serviceDraft.trim())) {
        setServices((prev) => [...prev, serviceDraft.trim()]);
        setServiceDraft('');
      }
      const err = validateStep2();
      if (err) {
        setSubmitError(err);
        return;
      }
      setStep(3);
    }
  };

  const handleSubmitOnboarding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken) return;
    setSubmitError(null);

    const effectiveServices =
      serviceDraft.trim() && !services.includes(serviceDraft.trim())
        ? [...services, serviceDraft.trim()]
        : services;

    if (effectiveServices.length === 0) {
      setSubmitError('Please include at least one core service.');
      return;
    }

    const payload: BusinessOnboardingInput = {
      businessName: businessName.trim(),
      category,
      city: city.trim(),
      region: region.trim() || 'United Kingdom',
      operationalStatus,
      yearsOperating: Number(yearsOperating) || 1,
      teamSize: teamSize.trim() || '2–10 staff',
      websiteStatus,
      existingUrl: existingUrl.trim(),
      summary: summary.trim(),
      services: effectiveServices,
      targetCustomers: targetCustomers.trim() || 'Local residential and commercial clients',
      painPoints: painPoints.trim() || 'Manual customer inquiries and weak online visibility',
      differentiator: differentiator.trim() || 'Established local operational track record',
      averageDealSize: averageDealSize.trim() || '$1,000',
      visualStyle,
      conversionGoal,
      contactEmail: (contactEmail || authUser?.email || '').trim(),
      contactPhone: contactPhone.trim(),
    };

    setSubmitting(true);
    try {
      const res = await api.submitOnboarding(payload, authToken);
      onCreatedListing(res.listing);
    } catch (err) {
      setSubmitError(
        err instanceof ApiError ? err.message : 'Could not generate classified website.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-[960px] px-6 py-12">
      <div className="mb-8 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-950 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Directory
        </button>
        <div className="text-xs font-medium text-slate-500">
          classfd.com · Direct Operational Business Onboarding
        </div>
      </div>

      {!authUser || !authToken ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
              Step 0 — Business Account
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
              Claim your listing on classfd.com
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Sign up to submit your operational profile, claim an automatically built classified
              website, and receive tailored improvements for your company.
            </p>
            <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-700 leading-relaxed">
              Accounts here are strictly for operational businesses listing in the classified
              directory. External agency reselling and affiliate accounts are not offered.
            </div>
          </div>

          <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-7 shadow-xs">
            <div className="flex items-center gap-1 p-1 bg-slate-100 border border-slate-200 rounded-lg w-fit mb-6">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('register');
                  setAuthError(null);
                }}
                className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  authMode === 'register'
                    ? 'bg-[#0F172A] text-white'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                Create Business Account
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setAuthError(null);
                }}
                className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  authMode === 'login'
                    ? 'bg-[#0F172A] text-white'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                Sign In
              </button>
            </div>

            {authError && (
              <div className="mb-4 rounded-lg border border-rose-300 bg-rose-50 px-4 py-3 text-xs text-rose-800">
                {authError}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {authMode === 'register' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Your Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    placeholder="e.g. Claire Bennett"
                    className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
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
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="owner@yourcompany.com"
                  className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Password (min 8 characters)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="Enter a strong password"
                  className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-[#FFD200] px-5 py-3 text-sm font-bold text-slate-950 hover:bg-[#FACC15] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {authLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                {authMode === 'register'
                  ? 'Continue to Business Onboarding'
                  : 'Sign In & Continue'}
              </button>
            </form>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs">
          <div className="border-b border-slate-200 bg-[#0F172A] text-white px-7 py-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-xl font-bold text-white">
                Business Onboarding &amp; Automated Website Builder
              </h1>
              <p className="text-xs text-slate-300 mt-0.5">
                Signed in as {authUser.name} ({authUser.email})
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs">
              {[
                { num: 1, label: '01. Profile' },
                { num: 2, label: '02. Operations' },
                { num: 3, label: '03. Direction' },
              ].map((s) => (
                <button
                  key={s.num}
                  type="button"
                  onClick={() => {
                    if (s.num < step) setStep(s.num as 1 | 2 | 3);
                  }}
                  className={`px-3 py-1.5 rounded-md font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    step === s.num
                      ? 'bg-[#FFD200] text-slate-950'
                      : step > s.num
                        ? 'bg-emerald-500/20 text-emerald-300 cursor-pointer'
                        : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmitOnboarding} className="p-7 space-y-6">
            {submitError && (
              <div className="rounded-lg border border-rose-300 bg-rose-50 px-4 py-3 text-xs text-rose-800">
                {submitError}
              </div>
            )}

            {step === 1 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Registered or Trading Business Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="e.g. Northgate Precision Machining Ltd"
                    className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Industry Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Operational Status *
                  </label>
                  <select
                    value={operationalStatus}
                    onChange={(e) =>
                      setOperationalStatus(e.target.value as OperationalStatusOption)
                    }
                    className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  >
                    {OPERATIONAL_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Primary City *
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Manchester"
                    className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Region / Country
                  </label>
                  <input
                    type="text"
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    placeholder="e.g. North West UK"
                    className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Years Operating
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={200}
                    value={yearsOperating}
                    onChange={(e) => setYearsOperating(e.target.value)}
                    className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Team Size
                  </label>
                  <input
                    type="text"
                    value={teamSize}
                    onChange={(e) => setTeamSize(e.target.value)}
                    placeholder="e.g. 14 staff"
                    className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Current Website Status
                  </label>
                  <select
                    value={websiteStatus}
                    onChange={(e) =>
                      setWebsiteStatus(e.target.value as 'none' | 'outdated' | 'active')
                    }
                    className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  >
                    <option value="none">No website yet</option>
                    <option value="outdated">Outdated / low-converting site</option>
                    <option value="active">Active site needing directory listing</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Existing Website URL (optional)
                  </label>
                  <input
                    type="text"
                    value={existingUrl}
                    onChange={(e) => setExistingUrl(e.target.value)}
                    placeholder="https://example.com"
                    className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Detailed Business Summary (What you do &amp; who you serve) *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder="Describe your day-to-day operations, facilities, service area, and commercial strengths..."
                    className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Core Services or Products * (add 1–6 items)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={serviceDraft}
                      onChange={(e) => setServiceDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addService();
                        }
                      }}
                      placeholder="e.g. CNC 5-axis aluminum prototyping"
                      className="flex-1 rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={addService}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-200 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add
                    </button>
                  </div>
                  {services.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {services.map((svc) => (
                        <span
                          key={svc}
                          className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs text-slate-800"
                        >
                          {svc}
                          <button
                            type="button"
                            onClick={() => removeService(svc)}
                            aria-label={`Remove ${svc}`}
                            className="text-slate-500 hover:text-slate-900 cursor-pointer"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Target Customers
                    </label>
                    <input
                      type="text"
                      value={targetCustomers}
                      onChange={(e) => setTargetCustomers(e.target.value)}
                      placeholder="e.g. Aerospace tier-2 suppliers & regional OEMs"
                      className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Average Order / Contract Value
                    </label>
                    <input
                      type="text"
                      value={averageDealSize}
                      onChange={(e) => setAverageDealSize(e.target.value)}
                      placeholder="e.g. $4,500 per production batch"
                      className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Operational Bottlenecks &amp; Current Web Pain Points
                  </label>
                  <textarea
                    rows={2}
                    value={painPoints}
                    onChange={(e) => setPainPoints(e.target.value)}
                    placeholder="Where do you lose leads or waste staff hours? (Used to generate automated company improvements)"
                    className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Key Competitive Differentiator
                  </label>
                  <input
                    type="text"
                    value={differentiator}
                    onChange={(e) => setDifferentiator(e.target.value)}
                    placeholder="e.g. ISO 9001 certified with 48-hour rapid turnaround"
                    className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Website Visual Direction
                  </label>
                  <select
                    value={visualStyle}
                    onChange={(e) => setVisualStyle(e.target.value as VisualStyleOption)}
                    className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  >
                    {VISUAL_STYLES.map((vs) => (
                      <option key={vs} value={vs}>
                        {vs}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Primary Conversion Objective
                  </label>
                  <select
                    value={conversionGoal}
                    onChange={(e) => setConversionGoal(e.target.value as ConversionGoalOption)}
                    className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  >
                    {CONVERSION_GOALS.map((cg) => (
                      <option key={cg} value={cg}>
                        {cg}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Business Contact Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="contact@yourcompany.com"
                    className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Business Phone (optional)
                  </label>
                  <input
                    type="text"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="+44 20 7946 0192"
                    className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div className="md:col-span-2 rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700 leading-relaxed">
                  <CheckCircle2 className="inline h-4 w-4 text-emerald-600 mr-1.5 -mt-0.5" />
                  Submitting automatically builds your classified website on{' '}
                  <span className="font-semibold">classfd.com</span>, launches your recursive{' '}
                  <span className="font-semibold">AIEO (Artificial Intelligence Engine Optimisation)</span>{' '}
                  profile across major LLMs, and generates four company improvements. Commercial
                  deployments remain handled strictly by our internal management team.
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-4">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Previous
                </button>
              ) : (
                <div />
              )}

              {step < 3 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#0F172A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 cursor-pointer"
                >
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-md bg-[#FFD200] px-6 py-2.5 text-sm font-bold text-slate-950 hover:bg-[#FACC15] disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Building Automated Website &amp; Improvements...
                    </>
                  ) : (
                    <>
                      Generate Classified Website
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              )}
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
