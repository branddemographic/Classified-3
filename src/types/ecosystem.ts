export type UserRole = 'business_owner' | 'management';

export type ListingVisibilityStatus = 'live' | 'pending_review' | 'archived';

export type InternalSaleStatus =
  | 'available_for_sale'
  | 'outreach_active'
  | 'sold_managed'
  | 'not_for_sale';

export type VisualStyleOption =
  | 'Architectural Minimal'
  | 'Warm Editorial'
  | 'Industrial Precision'
  | 'Modern Craft';

export type OperationalStatusOption =
  | 'Operational — Accepting Customers'
  | 'Expanding Operations'
  | 'Established Multi-Site';

export type ConversionGoalOption =
  | 'Inbound Qualified Leads'
  | 'Direct Consultation Bookings'
  | 'Local Foot Traffic'
  | 'Commercial B2B Quotes';

export interface GeneratedServiceCard {
  title: string;
  description: string;
  outcome: string;
}

export interface GeneratedSiteBlueprint {
  heroHeadline: string;
  heroSubheadline: string;
  aboutParagraph: string;
  servicesShowcase: GeneratedServiceCard[];
  trustSignals: string[];
  primaryCtaLabel: string;
  seoTitle: string;
  seoDescription: string;
  accentHex: string;
  generatedAt: string;
}

export interface AutomatedImprovement {
  id: string;
  area: 'Conversion Flow' | 'Local Discovery' | 'Customer Intake' | 'Brand Positioning';
  title: string;
  diagnosis: string;
  recommendation: string;
  expectedImpact: string;
  priority: 'high' | 'medium';
  implemented: boolean;
}

export interface InternalManagementData {
  saleStatus: InternalSaleStatus;
  targetPriceUsd: number;
  outreachStatus: string;
  assignedManager: string;
  internalNotes: string;
  needsManagementReview: boolean;
  updatedAt: string;
}

export interface AieoIterationEntry {
  cycle: number;
  summary: string;
  optimizedAt: string;
}

export interface AieoProfile {
  targetEngines: string[];
  canonicalEntitySummary: string;
  targetQueries: string[];
  structuredKnowledgeFacts: string[];
  recursiveIteration: number;
  lastOptimizedAt: string;
  optimizationLog: AieoIterationEntry[];
}

export type HarnessAgentId = 'site_architect' | 'improvement_analyst' | 'aieo_strategist';

export interface GroundingCitation {
  title: string;
  uri: string;
}

export interface HarnessTraceEntry {
  id: string;
  agentId: HarnessAgentId;
  agentName: string;
  harnessVersion: number;
  cycle: number;
  probeSummary: string;
  proposeDelta: string;
  composeOutcome: string;
  toolsUsed: string[];
  groundingCitations: GroundingCitation[];
  executedAt: string;
}

export interface HarnessAgentDefinition {
  id: HarnessAgentId;
  name: string;
  roleDescription: string;
  version: number;
  systemPrompt: string;
  rules: string[];
  tools: string[];
  lessonsLearned: string[];
  totalExecutions: number;
  lastEvolvedAt: string;
}

export interface HarnessPlaybook {
  agents: Record<HarnessAgentId, HarnessAgentDefinition>;
  globalCycles: number;
  updatedAt: string;
}

export interface BusinessOnboardingInput {
  businessName: string;
  category: string;
  city: string;
  region: string;
  operationalStatus: OperationalStatusOption;
  yearsOperating: number;
  teamSize: string;
  websiteStatus: 'none' | 'outdated' | 'active';
  existingUrl: string;
  summary: string;
  services: string[];
  targetCustomers: string;
  painPoints: string;
  differentiator: string;
  averageDealSize: string;
  visualStyle: VisualStyleOption;
  conversionGoal: ConversionGoalOption;
  contactEmail: string;
  contactPhone: string;
}

export interface PublicClassifiedListing {
  id: string;
  slug: string;
  businessName: string;
  category: string;
  city: string;
  region: string;
  operationalStatus: OperationalStatusOption;
  yearsOperating: number;
  teamSize: string;
  websiteStatus: 'none' | 'outdated' | 'active';
  existingUrl: string;
  coverImage: string;
  summary: string;
  services: string[];
  targetCustomers: string;
  differentiator: string;
  visualStyle: VisualStyleOption;
  conversionGoal: ConversionGoalOption;
  status: ListingVisibilityStatus;
  generatedSite: GeneratedSiteBlueprint;
  automatedImprovements: AutomatedImprovement[];
  aieoProfile: AieoProfile;
  harnessTraces: HarnessTraceEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface OwnerClassifiedListing extends PublicClassifiedListing {
  ownerId: string;
  painPoints: string;
  averageDealSize: string;
  contactEmail: string;
  contactPhone: string;
}

export interface ManagementClassifiedListing extends OwnerClassifiedListing {
  internalManagement: InternalManagementData;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface ManagementDashboardStats {
  totalListings: number;
  liveListings: number;
  pendingReview: number;
  soldManagedCount: number;
  activePipelineValueUsd: number;
  realizedSalesUsd: number;
}
