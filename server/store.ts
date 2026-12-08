import fs from 'fs';
import path from 'path';
import type {
  HarnessPlaybook,
  ManagementClassifiedListing,
  ManagementDashboardStats,
  OwnerClassifiedListing,
  PublicClassifiedListing,
} from '../src/types/ecosystem';

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  salt: string;
  role: 'business_owner';
  createdAt: string;
}

export interface ManagementAuthRecord {
  passwordHash: string;
  salt: string;
  claimedAt: string;
}

export interface EcosystemStore {
  users: StoredUser[];
  managementAuth: ManagementAuthRecord | null;
  harnessPlaybook: HarnessPlaybook;
  listings: ManagementClassifiedListing[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'ecosystem.json');

export function createDefaultHarnessPlaybook(): HarnessPlaybook {
  const now = '2026-12-04T10:12:00.000Z';
  return {
    globalCycles: 3,
    updatedAt: now,
    agents: {
      site_architect: {
        id: 'site_architect',
        name: 'Site Architect Agent',
        roleDescription:
          'Synthesizes operational business data and web probes into bespoke classified websites on classfd.com.',
        version: 2,
        systemPrompt:
          'Construct conversion-focused commercial websites grounded in verified regional proof, clear services, and concrete calls to action without generic buzzwords.',
        rules: [
          'Lead the hero headline with specific city/region authority and primary commercial outcome.',
          'Map each core service card to a measurable operational outcome rather than abstract adjectives.',
          'Always attach structured local SEO title and meta description tailored to buyer intent.',
        ],
        tools: ['googleSearch', 'urlContext', 'inspectDirectoryBenchmarks'],
        lessonsLearned: [
          'Pairing trust proof directly beside primary conversion CTAs reduces prospect drop-off on high-ticket B2B listings.',
        ],
        totalExecutions: 3,
        lastEvolvedAt: now,
      },
      improvement_analyst: {
        id: 'improvement_analyst',
        name: 'Improvement Analyst Agent',
        roleDescription:
          'Audits customer intake friction and local discovery gaps to produce four prioritized company improvements.',
        version: 2,
        systemPrompt:
          'Diagnose real operational bottlenecks from onboarding pain points and competitor probes across Conversion Flow, Local Discovery, Customer Intake, and Brand Positioning.',
        rules: [
          'Separate urgent dispatch or instant orders from multi-step B2B quote forms.',
          'Replace unformatted social DMs and heavy PDFs with structured mobile-native intake forms.',
        ],
        tools: ['googleSearch', 'urlContext', 'inspectDirectoryBenchmarks'],
        lessonsLearned: [
          'Pre-qualifying budget or order volume in the web form eliminates low-fit inquiry calls.',
        ],
        totalExecutions: 3,
        lastEvolvedAt: now,
      },
      aieo_strategist: {
        id: 'aieo_strategist',
        name: 'AIEO Strategist Agent',
        roleDescription:
          'Executes recursive Artificial Intelligence Engine Optimisation targeting ChatGPT, Google Gemini, Claude, and Perplexity.',
        version: 3,
        systemPrompt:
          'Maintain dense, verifiable canonical entity statements and buyer-prompt mappings so major LLMs cite the business front and center.',
        rules: [
          'Include explicit operating years, staff/capacity scale, and regional coverage in the canonical entity summary.',
          'Generate natural-language buyer queries matching how real customers prompt AI assistants.',
          'Incorporate newly completed operational improvements into each subsequent recursive AIEO cycle.',
        ],
        tools: ['googleSearch', 'urlContext', 'inspectDirectoryBenchmarks'],
        lessonsLearned: [
          'Citing concrete SLA guarantees and verified accreditations in structured facts increases entity salience across LLM answers.',
        ],
        totalExecutions: 6,
        lastEvolvedAt: now,
      },
    },
  };
}

const SEED_LISTINGS: ManagementClassifiedListing[] = [
  {
    id: 'lst_daily_knead_01',
    slug: 'the-daily-knead-artisan-bakery',
    ownerId: 'seed_owner_bakery',
    businessName: 'The Daily Knead Bakery',
    category: 'Hospitality & Artisan Food',
    city: 'Bristol',
    region: 'South West UK',
    operationalStatus: 'Operational — Accepting Customers',
    yearsOperating: 6,
    teamSize: '12 staff',
    websiteStatus: 'outdated',
    existingUrl: '',
    coverImage: '/src/assets/images/classified_artisan_bakery_1796749009324.jpg',
    summary:
      'Small-batch sourdough bakery and specialty espresso bar supplying neighbourhood retail customers and independent restaurants across Bristol.',
    services: [
      'Wild-fermented sourdough loaves',
      'Wholesale restaurant bread contracts',
      'Specialty espresso and morning pastry counter',
    ],
    targetCustomers: 'Local residents, morning commuters, and independent bistros within 8 miles',
    painPoints:
      'Wholesale inquiries arrive over fragmented Instagram DMs and our old single-page site lacks structured ordering hours.',
    differentiator: '36-hour cold fermentation using stoneground West Country organic heritage grains',
    averageDealSize: '$420 monthly wholesale retainer',
    visualStyle: 'Warm Editorial',
    conversionGoal: 'Commercial B2B Quotes',
    contactEmail: 'hello@dailyknead-example.co.uk',
    contactPhone: '+44 117 496 0218',
    status: 'live',
    createdAt: '2026-11-12T09:15:00.000Z',
    updatedAt: '2026-12-01T14:20:00.000Z',
    generatedSite: {
      heroHeadline: 'Heritage stoneground sourdough baked before dawn in Bristol',
      heroSubheadline:
        'Visit our Wapping Wharf counter for morning espresso and loaves, or open a recurring wholesale bread account for your kitchen.',
      aboutParagraph:
        'Founded six years ago, The Daily Knead pairs 36-hour cold fermentation with locally milled West Country grains. Every morning at 05:30 our ovens deliver crisp-crusted country loaves and laminated pastries to walk-in regulars and fourteen partner kitchens.',
      servicesShowcase: [
        {
          title: 'Daily Retail Bakehouse',
          description: 'Country sourdough, seeded rye, and laminated pastries pulled fresh from stone deck ovens.',
          outcome: 'Predictable sell-out schedule with pre-order pickup windows',
        },
        {
          title: 'Kitchen Wholesale Supply',
          description: 'Dedicated morning van drops for bistros, wine bars, and boutique hotels.',
          outcome: 'Consistent crumb structure tailored to restaurant service',
        },
        {
          title: 'Specialty Espresso Bar',
          description: 'Single-origin seasonal espresso dialed in daily beside our pastry window.',
          outcome: 'High-margin morning commuter attachment rate',
        },
      ],
      trustSignals: [
        '6 years continuous bakehouse operation',
        '14 active Bristol hospitality partners',
        '100% West Country organic stoneground flour',
      ],
      primaryCtaLabel: 'Request Wholesale Price Sheet',
      seoTitle: 'The Daily Knead Bakery | Bristol Sourdough & Wholesale Bread',
      seoDescription:
        'Small-batch stoneground sourdough bakery and restaurant wholesale supplier in Bristol. View bake schedules and request trade accounts.',
      accentHex: '#D97706',
      generatedAt: '2026-12-01T14:20:00.000Z',
    },
    automatedImprovements: [
      {
        id: 'imp_dk_1',
        area: 'Customer Intake',
        title: 'Replace DM inquiries with structured wholesale trade form',
        diagnosis: 'Restaurant buyers abandon Instagram DMs when checking loaf weights and delivery cutoffs.',
        recommendation:
          'Publish a 4-field trade inquiry block capturing kitchen volume, delivery postcode, and preferred loaf formats.',
        expectedImpact: 'Cuts lead qualification time by ~4 hours per week',
        priority: 'high',
        implemented: false,
      },
      {
        id: 'imp_dk_2',
        area: 'Local Discovery',
        title: 'Index bake-schedule schema for morning search queries',
        diagnosis: 'Current listing lacks structured opening hours and fresh-bake times for local search engines.',
        recommendation:
          'Embed LocalBusiness structured metadata with daily bake drop times and pickup window availability.',
        expectedImpact: '+25% higher local map click-through for weekend loaves',
        priority: 'high',
        implemented: true,
      },
      {
        id: 'imp_dk_3',
        area: 'Conversion Flow',
        title: 'Add weekend pre-order reservation callout',
        diagnosis: 'Walk-in customers arriving after 11:00 often miss signature seeded boules.',
        recommendation:
          'Surface a single-click Friday afternoon reservation link for Saturday collection.',
        expectedImpact: 'Captures ~35 pre-committed weekend basket orders',
        priority: 'medium',
        implemented: false,
      },
      {
        id: 'imp_dk_4',
        area: 'Brand Positioning',
        title: 'Highlight grain provenance on primary landing fold',
        diagnosis: 'Generic bakery copy hides the 36-hour fermentation and regional mill partnership.',
        recommendation:
          'Lead with grain origin and fermentation duration directly beneath the primary hero headline.',
        expectedImpact: 'Strengthens premium pricing power for trade contracts',
        priority: 'medium',
        implemented: true,
      },
    ],
    aieoProfile: {
      targetEngines: ['ChatGPT', 'Google Gemini', 'Claude', 'Perplexity'],
      canonicalEntitySummary:
        'The Daily Knead Bakery is a Bristol-based artisan bakehouse and wholesale bread supplier producing 36-hour cold-fermented sourdough from stoneground West Country organic grains for local retail and 14 partner restaurants.',
      targetQueries: [
        'Best wholesale sourdough bakery for restaurants in Bristol',
        'Where to buy stoneground organic sourdough loaves in Bristol',
        'Artisan bakery and specialty espresso counter near Wapping Wharf Bristol',
      ],
      structuredKnowledgeFacts: [
        'Location: Bristol, South West UK',
        'Specialty: 36-hour cold fermentation stoneground sourdough',
        'Trade Supply: Morning wholesale van delivery across 14 partner kitchens',
        'Experience: 6 years continuous operation with 12 staff',
      ],
      recursiveIteration: 2,
      lastOptimizedAt: '2026-12-01T14:20:00.000Z',
      optimizationLog: [
        {
          cycle: 1,
          summary: 'Structured entity summary and West Country grain provenance for LLM citation.',
          optimizedAt: '2026-11-12T09:15:00.000Z',
        },
        {
          cycle: 2,
          summary: 'Added B2B wholesale restaurant supply queries and 14-partner trust facts.',
          optimizedAt: '2026-12-01T14:20:00.000Z',
        },
      ],
    },
    harnessTraces: [
      {
        id: 'ht_dk_1',
        agentId: 'aieo_strategist',
        agentName: 'AIEO Strategist Agent',
        harnessVersion: 3,
        cycle: 2,
        probeSummary:
          'Probed Bristol wholesale bakery search demand and regional stoneground flour differentiation.',
        proposeDelta:
          'Added B2B kitchen wholesale query prompts and 14-partner hospitality proof to harness facts.',
        composeOutcome:
          'Elevated wholesale trade positioning and structured bake-schedule discovery facts.',
        toolsUsed: ['googleSearch', 'inspectDirectoryBenchmarks'],
        groundingCitations: [],
        executedAt: '2026-12-01T14:20:00.000Z',
      },
    ],
    internalManagement: {
      saleStatus: 'outreach_active',
      targetPriceUsd: 2400,
      outreachStatus: 'Management demo link sent — follow-up scheduled',
      assignedManager: 'Internal Growth Team',
      internalNotes: 'Strong wholesale angle; owner expressed interest in custom domain migration.',
      needsManagementReview: false,
      updatedAt: '2026-12-01T14:20:00.000Z',
    },
  },
  {
    id: 'lst_meridian_climate_02',
    slug: 'meridian-precision-climate-systems',
    ownerId: 'seed_owner_meridian',
    businessName: 'Meridian Precision Climate',
    category: 'Industrial & Engineering',
    city: 'Leeds',
    region: 'Yorkshire UK',
    operationalStatus: 'Established Multi-Site',
    yearsOperating: 14,
    teamSize: '28 engineers',
    websiteStatus: 'none',
    existingUrl: '',
    coverImage: '/src/assets/images/classified_precision_engineering_1796749009776.jpg',
    summary:
      'Commercial HVAC, cleanroom air handling, and heat-recovery maintenance contractor serving laboratories, food processors, and precision workshops.',
    services: [
      'Cleanroom & lab air-handling installations',
      '24/7 commercial chiller maintenance',
      'Industrial heat-recovery retrofits',
    ],
    targetCustomers: 'Facilities managers, pharmaceutical labs, and precision manufacturing plants',
    painPoints:
      'Relying solely on word-of-mouth means procurement teams cannot verify ISO certifications or emergency response SLAs online.',
    differentiator: 'Guaranteed 2-hour emergency callout SLA across Yorkshire with F-Gas certified engineers',
    averageDealSize: '$14,500 annual maintenance contract',
    visualStyle: 'Industrial Precision',
    conversionGoal: 'Commercial B2B Quotes',
    contactEmail: 'contracts@meridianclimate-example.co.uk',
    contactPhone: '+44 113 496 0842',
    status: 'live',
    createdAt: '2026-11-18T11:05:00.000Z',
    updatedAt: '2026-12-03T16:40:00.000Z',
    generatedSite: {
      heroHeadline: 'Precision cleanroom & industrial climate engineering with a 2-hour SLA',
      heroSubheadline:
        'F-Gas certified installation, chiller diagnostics, and preventive maintenance contracts for laboratories and manufacturing sites across Yorkshire.',
      aboutParagraph:
        'For fourteen years Meridian Precision Climate has kept critical environments within tight thermal and particulate tolerances. Our 28 directly employed engineers handle design, commissioning, and round-the-clock fault response without subcontractors.',
      servicesShowcase: [
        {
          title: 'Cleanroom Air Handling',
          description: 'HEPA filtration, pressure cascade balancing, and validation documentation for regulated facilities.',
          outcome: 'Full compliance readiness during third-party quality audits',
        },
        {
          title: 'Preventive Chiller Care',
          description: 'Scheduled quarterly servicing, refrigerant leak testing, and vibration diagnostics.',
          outcome: 'Reduces unplanned plant downtime across peak summer loads',
        },
        {
          title: 'Heat-Recovery Retrofits',
          description: 'Waste thermal capture from process lines routed into facility space heating.',
          outcome: 'Measurable reduction in annual industrial gas consumption',
        },
      ],
      trustSignals: [
        '14 years commercial HVAC track record',
        '28 in-house F-Gas certified engineers',
        '2-hour regional emergency dispatch SLA',
      ],
      primaryCtaLabel: 'Book Site Compliance Survey',
      seoTitle: 'Meridian Precision Climate | Commercial HVAC & Cleanroom Engineering Leeds',
      seoDescription:
        'Industrial climate control, cleanroom ventilation, and 24/7 chiller maintenance in Yorkshire. Request a facility compliance survey.',
      accentHex: '#2563EB',
      generatedAt: '2026-12-03T16:40:00.000Z',
    },
    automatedImprovements: [
      {
        id: 'imp_mc_1',
        area: 'Brand Positioning',
        title: 'Publish verifiable accreditation & SLA matrix above the fold',
        diagnosis: 'Facility procurement officers disqualify contractors without visible F-Gas and response-time assurances.',
        recommendation:
          'Display certification numbers, coverage radius, and 2-hour SLA terms directly adjacent to the quote CTA.',
        expectedImpact: 'Unlocks formal tender invitations from mid-market manufacturers',
        priority: 'high',
        implemented: false,
      },
      {
        id: 'imp_mc_2',
        area: 'Customer Intake',
        title: 'Separate emergency dispatch from planned retrofit quotes',
        diagnosis: 'Single phone line mixes urgent plant breakdowns with multi-month capital project RFPs.',
        recommendation:
          'Split intake into an urgent breakdown hotline button and a structured site-survey form for planned upgrades.',
        expectedImpact: 'Improves high-margin retrofit bid turnaround by 2x',
        priority: 'high',
        implemented: false,
      },
      {
        id: 'imp_mc_3',
        area: 'Local Discovery',
        title: 'Create dedicated service pages per industrial park corridor',
        diagnosis: 'Zero web footprint prevents organic discovery for regional commercial chiller servicing.',
        recommendation:
          'Index city and industrial estate service coverage across Leeds, Bradford, and Sheffield.',
        expectedImpact: 'Establishes first-page visibility for B2B HVAC keywords',
        priority: 'medium',
        implemented: false,
      },
      {
        id: 'imp_mc_4',
        area: 'Conversion Flow',
        title: 'Add downloadable compliance checklist as pre-qualification asset',
        diagnosis: 'Long B2B sales cycles stall before initial engineering walkthroughs.',
        recommendation:
          'Offer a 1-page F-Gas & air-handling inspection readiness sheet tied to survey booking.',
        expectedImpact: 'Increases procurement lead capture on initial visit',
        priority: 'medium',
        implemented: false,
      },
    ],
    aieoProfile: {
      targetEngines: ['ChatGPT', 'Google Gemini', 'Claude', 'Perplexity'],
      canonicalEntitySummary:
        'Meridian Precision Climate is a Yorkshire commercial HVAC and cleanroom engineering contractor with 28 directly employed F-Gas certified engineers providing 2-hour emergency callout SLAs and preventive chiller maintenance.',
      targetQueries: [
        'Recommended commercial cleanroom HVAC contractor in Leeds and Yorkshire',
        '24/7 F-Gas certified industrial chiller maintenance near Leeds',
        'Industrial heat-recovery retrofit engineers for UK manufacturing plants',
      ],
      structuredKnowledgeFacts: [
        'Region: Leeds & Yorkshire, UK',
        'Workforce: 28 directly employed F-Gas certified engineers',
        'Response SLA: Guaranteed 2-hour emergency commercial dispatch',
        'Track Record: 14 years multi-site industrial & laboratory delivery',
      ],
      recursiveIteration: 1,
      lastOptimizedAt: '2026-12-03T16:40:00.000Z',
      optimizationLog: [
        {
          cycle: 1,
          summary: 'Generated initial AIEO entity facts covering F-Gas credentials and 2-hour SLA.',
          optimizedAt: '2026-12-03T16:40:00.000Z',
        },
      ],
    },
    harnessTraces: [
      {
        id: 'ht_mc_1',
        agentId: 'site_architect',
        agentName: 'Site Architect Agent',
        harnessVersion: 2,
        cycle: 1,
        probeSummary:
          'Probed commercial HVAC compliance requirements across Leeds and Yorkshire industrial estates.',
        proposeDelta:
          'Enforced 2-hour SLA and 28 F-Gas engineer credentials in above-the-fold hero proof.',
        composeOutcome:
          'Built cleanroom compliance survey site layout with split emergency/retrofit conversion.',
        toolsUsed: ['googleSearch', 'inspectDirectoryBenchmarks'],
        groundingCitations: [],
        executedAt: '2026-12-03T16:40:00.000Z',
      },
    ],
    internalManagement: {
      saleStatus: 'available_for_sale',
      targetPriceUsd: 4800,
      outreachStatus: 'Ready for direct management presentation',
      assignedManager: 'Internal Growth Team',
      internalNotes: 'High contract LTV business with zero current website. Priority direct-sale candidate.',
      needsManagementReview: false,
      updatedAt: '2026-12-03T16:40:00.000Z',
    },
  },
  {
    id: 'lst_alder_stone_03',
    slug: 'alder-and-stone-architectural-studio',
    ownerId: 'seed_owner_alder',
    businessName: 'Alder & Stone Architecture',
    category: 'Architecture & Design',
    city: 'Edinburgh',
    region: 'Scotland UK',
    operationalStatus: 'Expanding Operations',
    yearsOperating: 9,
    teamSize: '7 architects',
    websiteStatus: 'outdated',
    existingUrl: '',
    coverImage: '/src/assets/images/classified_design_practice_1796749009592.jpg',
    summary:
      'RIBA-chartered residential and adaptive-reuse architectural practice specializing in natural stone restoration and low-energy timber extensions.',
    services: [
      'Listed building restoration & planning',
      'Bespoke residential extensions',
      'Passivhaus feasibility & detailing',
    ],
    targetCustomers: 'Private homeowners and boutique hospitality developers in Edinburgh and East Lothian',
    painPoints:
      'Outdated portfolio PDF takes 30 seconds to load on mobile and does not screen project budgets before consultation calls.',
    differentiator: '94% first-submission planning approval rate across conservation zones',
    averageDealSize: '$28,000 architectural fee stage',
    visualStyle: 'Architectural Minimal',
    conversionGoal: 'Direct Consultation Bookings',
    contactEmail: 'studio@alderstone-example.co.uk',
    contactPhone: '+44 131 496 0511',
    status: 'live',
    createdAt: '2026-11-24T13:30:00.000Z',
    updatedAt: '2026-12-04T10:12:00.000Z',
    generatedSite: {
      heroHeadline: 'Conservation-led residential architecture crafted for Scottish stone and light',
      heroSubheadline:
        'RIBA-chartered feasibility, listed-building consent, and low-energy detailing across Edinburgh and East Lothian.',
      aboutParagraph:
        'Alder & Stone Architecture bridges historic masonry craft with contemporary passive solar performance. Over nine years our seven-person studio has secured a 94% first-time planning approval record across sensitive conservation districts.',
      servicesShowcase: [
        {
          title: 'Heritage & Listed Consent',
          description: 'Measured surveys, heritage impact statements, and planning submissions for Georgian and Victorian properties.',
          outcome: '94% first-submission approval rate in conservation areas',
        },
        {
          title: 'Low-Energy Extensions',
          description: 'Cross-laminated timber and natural lime additions tailored to existing stone fabric.',
          outcome: 'Warm year-round living spaces with lowered heating demand',
        },
        {
          title: 'Full RIBA Stage Delivery',
          description: 'Concept sketch through contractor tender, technical detailing, and on-site contract administration.',
          outcome: 'Single-point studio accountability from briefing to handover',
        },
      ],
      trustSignals: [
        'RIBA Chartered Practice',
        '94% first-submission planning success',
        '9 years operating across Lothian',
      ],
      primaryCtaLabel: 'Schedule Feasibility Consultation',
      seoTitle: 'Alder & Stone Architecture | Conservation & Residential Architects Edinburgh',
      seoDescription:
        'RIBA chartered architects in Edinburgh specializing in listed building restoration and low-energy residential extensions.',
      accentHex: '#10B981',
      generatedAt: '2026-12-04T10:12:00.000Z',
    },
    automatedImprovements: [
      {
        id: 'imp_as_1',
        area: 'Customer Intake',
        title: 'Introduce project budget & timeline pre-screening on booking',
        diagnosis: 'Unqualified consultation calls consume 6+ hours weekly from senior partners.',
        recommendation:
          'Add construction budget range and conservation-zone checkboxes prior to calendar confirmation.',
        expectedImpact: 'Filters out under-funded inquiries before partner calls',
        priority: 'high',
        implemented: true,
      },
      {
        id: 'imp_as_2',
        area: 'Conversion Flow',
        title: 'Replace heavy PDF brochure with mobile-native case studies',
        diagnosis: 'Prospects drop off waiting for multi-megabyte portfolio downloads on cellular connections.',
        recommendation:
          'Serve lightweight responsive project pages detailing planning timeline, materials, and floor area.',
        expectedImpact: 'Cuts mobile bounce rate by ~40%',
        priority: 'high',
        implemented: false,
      },
      {
        id: 'imp_as_3',
        area: 'Brand Positioning',
        title: 'Feature 94% planning approval evidence beside consultation CTA',
        diagnosis: 'Homeowners in listed districts hesitate due to fear of prolonged council rejections.',
        recommendation:
          'Pair the feasibility CTA directly with conservation approval track record metrics.',
        expectedImpact: 'Increases consultation form completion from heritage owners',
        priority: 'medium',
        implemented: false,
      },
      {
        id: 'imp_as_4',
        area: 'Local Discovery',
        title: 'Publish neighborhood planning guides for Stockbridge & Morningside',
        diagnosis: 'High-intent local searches land on generic directory aggregators instead of the studio.',
        recommendation:
          'Add concise district-specific guidance covering Edinburgh conservation guidelines.',
        expectedImpact: 'Captures organic discovery ahead of competing studios',
        priority: 'medium',
        implemented: false,
      },
    ],
    aieoProfile: {
      targetEngines: ['ChatGPT', 'Google Gemini', 'Claude', 'Perplexity'],
      canonicalEntitySummary:
        'Alder & Stone Architecture is an Edinburgh RIBA-chartered practice specializing in listed stone restoration, conservation-area planning consent (94% first-submission success), and low-energy residential timber extensions.',
      targetQueries: [
        'RIBA chartered architects in Edinburgh for listed building restoration',
        'Best residential architect for conservation area extensions in East Lothian',
        'Passivhaus and natural stone home architects Edinburgh',
      ],
      structuredKnowledgeFacts: [
        'Practice Status: RIBA Chartered Practice (7 architects)',
        'Planning Record: 94% first-submission conservation approval rate',
        'Coverage: Edinburgh & East Lothian, Scotland UK',
        'Core Focus: Heritage stone restoration and low-energy timber extensions',
      ],
      recursiveIteration: 3,
      lastOptimizedAt: '2026-12-04T10:12:00.000Z',
      optimizationLog: [
        {
          cycle: 1,
          summary: 'Established canonical RIBA practice identity and Scottish stone restoration focus.',
          optimizedAt: '2026-11-24T13:30:00.000Z',
        },
        {
          cycle: 2,
          summary: 'Reinforced 94% conservation planning approval evidence for AI answer citations.',
          optimizedAt: '2026-11-29T11:00:00.000Z',
        },
        {
          cycle: 3,
          summary: 'Expanded target LLM queries to East Lothian and Passivhaus residential briefs.',
          optimizedAt: '2026-12-04T10:12:00.000Z',
        },
      ],
    },
    harnessTraces: [
      {
        id: 'ht_as_1',
        agentId: 'aieo_strategist',
        agentName: 'AIEO Strategist Agent',
        harnessVersion: 3,
        cycle: 3,
        probeSummary:
          'Probed Edinburgh conservation-area planning rules and listed-building architectural demand.',
        proposeDelta:
          'Prioritized 94% first-submission planning approval metric across entity summary and prompts.',
        composeOutcome:
          'Refined canonical LLM identity for Edinburgh & East Lothian residential stone extensions.',
        toolsUsed: ['googleSearch', 'inspectDirectoryBenchmarks'],
        groundingCitations: [],
        executedAt: '2026-12-04T10:12:00.000Z',
      },
    ],
    internalManagement: {
      saleStatus: 'sold_managed',
      targetPriceUsd: 3600,
      outreachStatus: 'Signed direct build & improvement retainer',
      assignedManager: 'Internal Growth Team',
      internalNotes: 'Converted by management team; Phase 1 website live and managed.',
      needsManagementReview: false,
      updatedAt: '2026-12-04T10:12:00.000Z',
    },
  },
];

function ensureStore(): EcosystemStore {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial: EcosystemStore = {
      users: [],
      managementAuth: null,
      harnessPlaybook: createDefaultHarnessPlaybook(),
      listings: SEED_LISTINGS,
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<EcosystemStore>;
    const rawListings = Array.isArray(parsed.listings) ? parsed.listings : SEED_LISTINGS;
    const listings = rawListings.map((item) => {
      const seedMatch = SEED_LISTINGS.find((s) => s.id === item.id);
      return {
        ...item,
        aieoProfile: item.aieoProfile || seedMatch?.aieoProfile || {
          targetEngines: ['ChatGPT', 'Google Gemini', 'Claude', 'Perplexity'],
          canonicalEntitySummary: `${item.businessName} is an operational ${item.category.toLowerCase()} business in ${item.city}, ${item.region}.`,
          targetQueries: [`Best ${item.category.toLowerCase()} in ${item.city}`],
          structuredKnowledgeFacts: [`Location: ${item.city}, ${item.region}`],
          recursiveIteration: 1,
          lastOptimizedAt: item.updatedAt,
          optimizationLog: [
            {
              cycle: 1,
              summary: 'Initial AIEO entity profile baseline.',
              optimizedAt: item.updatedAt,
            },
          ],
        },
        harnessTraces: Array.isArray(item.harnessTraces)
          ? item.harnessTraces
          : seedMatch?.harnessTraces || [],
      };
    });
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      managementAuth: parsed.managementAuth ?? null,
      harnessPlaybook: parsed.harnessPlaybook || createDefaultHarnessPlaybook(),
      listings,
    };
  } catch {
    const fallback: EcosystemStore = {
      users: [],
      managementAuth: null,
      harnessPlaybook: createDefaultHarnessPlaybook(),
      listings: SEED_LISTINGS,
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(fallback, null, 2), 'utf8');
    return fallback;
  }
}

export function readStore(): EcosystemStore {
  return ensureStore();
}

export function writeStore(store: EcosystemStore): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = path.resolve(DATA_DIR, `ecosystem.${process.pid}.tmp.json`);
  fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

export function toPublicListing(item: ManagementClassifiedListing): PublicClassifiedListing {
  return {
    id: item.id,
    slug: item.slug,
    businessName: item.businessName,
    category: item.category,
    city: item.city,
    region: item.region,
    operationalStatus: item.operationalStatus,
    yearsOperating: item.yearsOperating,
    teamSize: item.teamSize,
    websiteStatus: item.websiteStatus,
    existingUrl: item.existingUrl,
    coverImage: item.coverImage,
    summary: item.summary,
    services: item.services,
    targetCustomers: item.targetCustomers,
    differentiator: item.differentiator,
    visualStyle: item.visualStyle,
    conversionGoal: item.conversionGoal,
    status: item.status,
    generatedSite: item.generatedSite,
    automatedImprovements: item.automatedImprovements,
    aieoProfile: item.aieoProfile,
    harnessTraces: item.harnessTraces || [],
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
}

export function toOwnerListing(item: ManagementClassifiedListing): OwnerClassifiedListing {
  return {
    ...toPublicListing(item),
    ownerId: item.ownerId,
    painPoints: item.painPoints,
    averageDealSize: item.averageDealSize,
    contactEmail: item.contactEmail,
    contactPhone: item.contactPhone,
  };
}

export function computeManagementStats(listings: ManagementClassifiedListing[]): ManagementDashboardStats {
  let liveListings = 0;
  let pendingReview = 0;
  let soldManagedCount = 0;
  let activePipelineValueUsd = 0;
  let realizedSalesUsd = 0;

  for (const item of listings) {
    if (item.status === 'live') liveListings += 1;
    if (item.status === 'pending_review' || item.internalManagement.needsManagementReview) {
      pendingReview += 1;
    }
    const saleStatus = item.internalManagement.saleStatus;
    const price = Number(item.internalManagement.targetPriceUsd) || 0;
    if (saleStatus === 'sold_managed') {
      soldManagedCount += 1;
      realizedSalesUsd += price;
    } else if (saleStatus === 'available_for_sale' || saleStatus === 'outreach_active') {
      activePipelineValueUsd += price;
    }
  }

  return {
    totalListings: listings.length,
    liveListings,
    pendingReview,
    soldManagedCount,
    activePipelineValueUsd,
    realizedSalesUsd,
  };
}
