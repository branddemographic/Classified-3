interface HowItWorksSectionProps {
  onStartOnboarding: () => void;
}

export function HowItWorksSection({ onStartOnboarding }: HowItWorksSectionProps) {
  return (
    <section id="mechanism" className="border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-[1200px] px-6 py-16">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-700 mb-2">
              AIEO &amp; Harness² — Recursive Multi-Agent Engine
            </p>
            <h2
              className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950"
              style={{ textWrap: 'balance' }}
            >
              Recursive AI search positioning backed by self-evolving agents
            </h2>
          </div>
          <p className="text-sm text-slate-600 max-w-md leading-relaxed">
            Underpinned by our Harness² Propose–Probe–Compose architecture, specialized agents use
            live Google Search, URL Context, and directory benchmarks to build your web profile and
            keep your business front and center across major LLMs.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="md:col-span-2 rounded-xl border border-slate-200 bg-slate-50 p-6">
            <h3 className="font-display text-lg font-bold text-slate-950 mb-2">
              01. Harness² Recursive Agents Across All Major LLMs
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed max-w-2xl mb-5">
              Traditional SEO only chases blue links. Every agent in classfd.com runs a two-level
              recursive Harness² loop—probing live market citations and competitor signals per
              business while evolving shared agent rules across every run to sharpen AIEO visibility
              on ChatGPT, Google Gemini, Claude, and Perplexity.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-200 text-xs">
              <div>
                <div className="font-bold text-slate-900 mb-1">Propose–Probe–Compose</div>
                <div className="text-slate-600">
                  Live Google Search &amp; URL Context tools verify claims before composing outputs
                </div>
              </div>
              <div>
                <div className="font-bold text-slate-900 mb-1">Two-Level Recursion</div>
                <div className="text-slate-600">
                  Refines both your business AIEO profile and global agent harnesses every cycle
                </div>
              </div>
              <div>
                <div className="font-bold text-slate-900 mb-1">Brand Front &amp; Center</div>
                <div className="text-slate-600">
                  Keeps your operational business top-of-mind in client AI searches
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 flex flex-col justify-between">
            <div>
              <h3 className="font-display text-lg font-bold text-slate-950 mb-2">
                02. Instant Classified Web Profile
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Your operational intake immediately builds a classified website with tailored
                services, trust signals, and local SEO metadata at{' '}
                <span className="font-mono text-slate-800">classfd.com/c/...</span>
              </p>
            </div>
            <div className="pt-4 mt-4 border-t border-slate-200 text-xs text-slate-500">
              Built automatically for all verified operational businesses.
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 flex flex-col justify-between">
            <div>
              <h3 className="font-display text-lg font-bold text-slate-950 mb-2">
                03. Automated Company Improvements
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Every business receives four prioritized operational improvements across Conversion
                Flow, Local Discovery, Customer Intake, and Brand Positioning.
              </p>
            </div>
            <div className="pt-4 mt-4 border-t border-slate-200 text-xs text-slate-500">
              Completed improvements feed directly into your next recursive AIEO pass.
            </div>
          </div>

          <div className="md:col-span-2 rounded-xl border border-slate-900 bg-[#0F172A] text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="max-w-xl">
              <h3 className="font-display text-lg font-bold text-white mb-2">
                04. Strictly Internal Management Distribution
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                External visitors cannot resell sites as an agency or join an affiliate program.
                Only our internal management team handles commercial website sales, AIEO retainers,
                and managed rollouts.
              </p>
            </div>
            <button
              type="button"
              onClick={onStartOnboarding}
              className="rounded-md bg-[#FFD200] px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-[#FACC15] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Claim Your Website
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
