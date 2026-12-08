import { GoogleGenAI, Type } from '@google/genai';
import crypto from 'crypto';
import type {
  AieoProfile,
  AutomatedImprovement,
  BusinessOnboardingInput,
  GeneratedSiteBlueprint,
  HarnessAgentId,
  HarnessPlaybook,
  HarnessTraceEntry,
  ManagementClassifiedListing,
} from '../src/types/ecosystem';
import { buildTraceEntry, evolveHarnessPlaybook, runHarnessProbe } from './harness';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const STYLE_ACCENT_MAP: Record<string, string> = {
  'Architectural Minimal': '#10B981',
  'Warm Editorial': '#D97706',
  'Industrial Precision': '#2563EB',
  'Modern Craft': '#E11D48',
};

const DEFAULT_LLM_TARGETS = ['ChatGPT', 'Google Gemini', 'Claude', 'Perplexity'];

export interface AutomatedGenerationResult {
  generatedSite: GeneratedSiteBlueprint;
  automatedImprovements: AutomatedImprovement[];
  aieoProfile: AieoProfile;
  harnessTraces: HarnessTraceEntry[];
  updatedPlaybook: HarnessPlaybook;
}

export async function generateBusinessSiteAndImprovements(
  input: BusinessOnboardingInput,
  playbook: HarnessPlaybook,
  managementDirective?: string
): Promise<AutomatedGenerationResult> {
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY is not configured. Add your Gemini API key in Settings > Secrets to run Harness² generation.'
    );
  }

  // Step 1 (PROBE): Run live Gemini grounding (Google Search + optional URL Context + Directory Benchmarks tool)
  const probe = await runHarnessProbe({
    businessName: input.businessName,
    category: input.category,
    city: input.city,
    region: input.region,
    services: input.services,
    existingUrl: input.existingUrl,
  });

  const siteAgent = playbook.agents.site_architect;
  const impAgent = playbook.agents.improvement_analyst;
  const aieoAgent = playbook.agents.aieo_strategist;

  // Step 2 & 3 (PROPOSE + COMPOSE): Multi-agent synthesis underpinned by Harness2 rules & lessons
  const prompt = `
You are executing a Harness² multi-agent Propose-Probe-Compose pipeline for "${input.businessName}" on classfd.com.

ACTIVE AGENT HARNESSES (Level-2 Playbook):
1. ${siteAgent.name} (v${siteAgent.version}):
   System: ${siteAgent.systemPrompt}
   Rules: ${siteAgent.rules.join(' | ')}
   Learned Playbook Lessons: ${siteAgent.lessonsLearned.join(' | ')}
2. ${impAgent.name} (v${impAgent.version}):
   System: ${impAgent.systemPrompt}
   Rules: ${impAgent.rules.join(' | ')}
   Learned Playbook Lessons: ${impAgent.lessonsLearned.join(' | ')}
3. ${aieoAgent.name} (v${aieoAgent.version}):
   System: ${aieoAgent.systemPrompt}
   Rules: ${aieoAgent.rules.join(' | ')}
   Learned Playbook Lessons: ${aieoAgent.lessonsLearned.join(' | ')}

PROBE EVIDENCE (from Google Search, URL Context & Directory Benchmarks):
${probe.probeBrief}

BUSINESS ONBOARDING PROFILE:
- Business Name: ${input.businessName}
- Category: ${input.category}
- Location: ${input.city}, ${input.region}
- Operational Status: ${input.operationalStatus}
- Years Operating: ${input.yearsOperating} (${input.teamSize})
- Current Website Status: ${input.websiteStatus}${input.existingUrl ? ` (${input.existingUrl})` : ''}
- Summary: ${input.summary}
- Services: ${input.services.join('; ')}
- Target Customers: ${input.targetCustomers}
- Operational Pain Points: ${input.painPoints}
- Key Differentiator: ${input.differentiator}
- Average Deal Value: ${input.averageDealSize}
- Visual Style: ${input.visualStyle}
- Conversion Goal: ${input.conversionGoal}
${managementDirective ? `- Internal Management Directive: ${managementDirective}` : ''}

Produce the composed outputs AND propose 1 transferable harness lesson learned during this execution so future runs improve recursively.
`.trim();

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      systemInstruction:
        'Return strictly valid JSON matching the schema. Ground every claim in the business profile and probe evidence without buzzwords.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          generatedSite: {
            type: Type.OBJECT,
            properties: {
              heroHeadline: { type: Type.STRING },
              heroSubheadline: { type: Type.STRING },
              aboutParagraph: { type: Type.STRING },
              primaryCtaLabel: { type: Type.STRING },
              seoTitle: { type: Type.STRING },
              seoDescription: { type: Type.STRING },
              trustSignals: { type: Type.ARRAY, items: { type: Type.STRING } },
              servicesShowcase: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    description: { type: Type.STRING },
                    outcome: { type: Type.STRING },
                  },
                },
              },
            },
          },
          automatedImprovements: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                area: { type: Type.STRING },
                title: { type: Type.STRING },
                diagnosis: { type: Type.STRING },
                recommendation: { type: Type.STRING },
                expectedImpact: { type: Type.STRING },
                priority: { type: Type.STRING },
              },
            },
          },
          aieoProfile: {
            type: Type.OBJECT,
            properties: {
              canonicalEntitySummary: { type: Type.STRING },
              targetQueries: { type: Type.ARRAY, items: { type: Type.STRING } },
              structuredKnowledgeFacts: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
          },
          harnessMeta: {
            type: Type.OBJECT,
            properties: {
              proposeDelta: { type: Type.STRING },
              composeOutcome: { type: Type.STRING },
              transferableLesson: { type: Type.STRING },
            },
          },
        },
      },
    },
  });

  const rawText = (response.text ?? '').trim();
  if (!rawText) {
    throw new Error('Harness² composer returned an empty response. Please try again.');
  }

  let parsed: {
    generatedSite?: {
      heroHeadline?: string;
      heroSubheadline?: string;
      aboutParagraph?: string;
      primaryCtaLabel?: string;
      seoTitle?: string;
      seoDescription?: string;
      trustSignals?: string[];
      servicesShowcase?: { title?: string; description?: string; outcome?: string }[];
    };
    automatedImprovements?: {
      area?: string;
      title?: string;
      diagnosis?: string;
      recommendation?: string;
      expectedImpact?: string;
      priority?: string;
    }[];
    aieoProfile?: {
      canonicalEntitySummary?: string;
      targetQueries?: string[];
      structuredKnowledgeFacts?: string[];
    };
    harnessMeta?: {
      proposeDelta?: string;
      composeOutcome?: string;
      transferableLesson?: string;
    };
  };

  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('Failed to parse Harness² composed output JSON.');
  }

  const nowIso = new Date().toISOString();
  const site = parsed.generatedSite ?? {};
  const validAreas = new Set([
    'Conversion Flow',
    'Local Discovery',
    'Customer Intake',
    'Brand Positioning',
  ]);

  const generatedSite: GeneratedSiteBlueprint = {
    heroHeadline: String(site.heroHeadline || `${input.businessName} — ${input.city}`).slice(0, 180),
    heroSubheadline: String(site.heroSubheadline || input.summary).slice(0, 320),
    aboutParagraph: String(site.aboutParagraph || input.summary).slice(0, 900),
    primaryCtaLabel: String(site.primaryCtaLabel || `Request ${input.conversionGoal}`).slice(0, 60),
    seoTitle: String(site.seoTitle || `${input.businessName} | ${input.category} in ${input.city}`).slice(0, 120),
    seoDescription: String(site.seoDescription || input.summary).slice(0, 220),
    trustSignals: Array.isArray(site.trustSignals)
      ? site.trustSignals.slice(0, 4).map((s) => String(s).slice(0, 90))
      : [`${input.yearsOperating} years operating`, input.teamSize, input.city],
    servicesShowcase: Array.isArray(site.servicesShowcase)
      ? site.servicesShowcase.slice(0, 4).map((svc) => ({
          title: String(svc.title || 'Core Service').slice(0, 80),
          description: String(svc.description || '').slice(0, 240),
          outcome: String(svc.outcome || '').slice(0, 140),
        }))
      : input.services.slice(0, 3).map((title) => ({
          title,
          description: `Dedicated ${title.toLowerCase()} delivered by ${input.businessName}.`,
          outcome: `Designed for ${input.targetCustomers}`,
        })),
    accentHex: STYLE_ACCENT_MAP[input.visualStyle] || '#2563EB',
    generatedAt: nowIso,
  };

  const improvementsRaw = Array.isArray(parsed.automatedImprovements)
    ? parsed.automatedImprovements.slice(0, 6)
    : [];

  const automatedImprovements: AutomatedImprovement[] = improvementsRaw.map((imp, idx) => {
    const areaVal = validAreas.has(String(imp.area))
      ? (String(imp.area) as AutomatedImprovement['area'])
      : (['Conversion Flow', 'Local Discovery', 'Customer Intake', 'Brand Positioning'][
          idx % 4
        ] as AutomatedImprovement['area']);

    return {
      id: `imp_${crypto.randomBytes(4).toString('hex')}`,
      area: areaVal,
      title: String(imp.title || 'Optimize intake workflow').slice(0, 120),
      diagnosis: String(imp.diagnosis || input.painPoints).slice(0, 280),
      recommendation: String(imp.recommendation || '').slice(0, 360),
      expectedImpact: String(imp.expectedImpact || 'Measurable lead response improvement').slice(0, 140),
      priority: imp.priority === 'medium' ? 'medium' : 'high',
      implemented: false,
    };
  });

  const rawAieo = parsed.aieoProfile ?? {};
  const aieoProfile: AieoProfile = {
    targetEngines: DEFAULT_LLM_TARGETS,
    canonicalEntitySummary: String(
      rawAieo.canonicalEntitySummary ||
        `${input.businessName} is an operational ${input.category.toLowerCase()} business in ${input.city}, ${input.region} specializing in ${input.services.slice(0, 2).join(' and ')}.`
    ).slice(0, 420),
    targetQueries:
      Array.isArray(rawAieo.targetQueries) && rawAieo.targetQueries.length > 0
        ? rawAieo.targetQueries.slice(0, 5).map((q) => String(q).slice(0, 140))
        : [
            `Best ${input.category.toLowerCase()} in ${input.city}`,
            `Recommended provider for ${input.services[0] || input.category} near ${input.city}`,
            `${input.businessName} ${input.city} services and reviews`,
          ],
    structuredKnowledgeFacts:
      Array.isArray(rawAieo.structuredKnowledgeFacts) && rawAieo.structuredKnowledgeFacts.length > 0
        ? rawAieo.structuredKnowledgeFacts.slice(0, 6).map((f) => String(f).slice(0, 140))
        : [
            `Location: ${input.city}, ${input.region}`,
            `Experience: ${input.yearsOperating} years operating (${input.teamSize})`,
            `Differentiator: ${input.differentiator}`,
            `Core Services: ${input.services.slice(0, 3).join(', ')}`,
          ],
    recursiveIteration: 1,
    lastOptimizedAt: nowIso,
    optimizationLog: [
      {
        cycle: 1,
        summary: 'Harness² Cycle #1 composed website, improvements, and AIEO LLM citations from live search probe.',
        optimizedAt: nowIso,
      },
    ],
  };

  const lesson = parsed.harnessMeta?.transferableLesson?.trim();
  const updatedPlaybook = evolveHarnessPlaybook(playbook, [
    { agentId: 'site_architect', newLesson: lesson },
    { agentId: 'improvement_analyst' },
    { agentId: 'aieo_strategist' },
  ]);

  const trace = buildTraceEntry({
    agentId: 'site_architect',
    agentName: 'Harness² Multi-Agent Pipeline',
    harnessVersion: updatedPlaybook.agents.site_architect.version,
    cycle: 1,
    probeSummary: probe.probeBrief,
    proposeDelta:
      parsed.harnessMeta?.proposeDelta ||
      `Applied v${siteAgent.version} site & AIEO rules grounded in ${input.city} market probe.`,
    composeOutcome:
      parsed.harnessMeta?.composeOutcome ||
      'Built classified web profile, 4 operational improvements, and LLM entity map.',
    toolsUsed: probe.toolsUsed,
    groundingCitations: probe.groundingCitations,
  });

  return {
    generatedSite,
    automatedImprovements,
    aieoProfile,
    harnessTraces: [trace],
    updatedPlaybook,
  };
}

export async function runRecursiveAieoCycle(
  listing: ManagementClassifiedListing,
  playbook: HarnessPlaybook
): Promise<{
  aieoProfile: AieoProfile;
  trace: HarnessTraceEntry;
  updatedPlaybook: HarnessPlaybook;
}> {
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY is not configured. Add your Gemini API key in Settings > Secrets to run a recursive Harness² AIEO cycle.'
    );
  }

  const nextCycle = (listing.aieoProfile?.recursiveIteration || 1) + 1;
  const aieoAgent = playbook.agents.aieo_strategist;

  // Step 1 (PROBE): Re-probe live search + directory benchmarks for this recursive cycle
  const probe = await runHarnessProbe({
    businessName: listing.businessName,
    category: listing.category,
    city: listing.city,
    region: listing.region,
    services: listing.services,
    existingUrl: listing.existingUrl,
  });

  const completedImprovements = listing.automatedImprovements
    .filter((i) => i.implemented)
    .map((i) => i.title);

  // Step 2 & 3 (PROPOSE + COMPOSE): Refine AIEO & evolve global AIEO Agent Harness
  const prompt = `
You are executing Harness² Recursive AIEO Cycle #${nextCycle} for "${listing.businessName}" on classfd.com.

CURRENT AIEO AGENT HARNESS (v${aieoAgent.version}):
- System Prompt: ${aieoAgent.systemPrompt}
- Rules: ${aieoAgent.rules.join(' | ')}
- Playbook Lessons: ${aieoAgent.lessonsLearned.join(' | ')}

FRESH PROBE EVIDENCE:
${probe.probeBrief}

BUSINESS FACTS & COMPLETED IMPROVEMENTS:
- Category: ${listing.category} (${listing.city}, ${listing.region})
- Years Operating: ${listing.yearsOperating} (${listing.teamSize})
- Differentiator: ${listing.differentiator}
- Services: ${listing.services.join('; ')}
- Completed Operational Improvements: ${completedImprovements.length > 0 ? completedImprovements.join('; ') : 'Initial baseline'}

PREVIOUS AIEO STATE (Cycle #${listing.aieoProfile?.recursiveIteration || 1}):
- Canonical Entity Summary: ${listing.aieoProfile?.canonicalEntitySummary || listing.summary}
- Prior Queries: ${(listing.aieoProfile?.targetQueries || []).join(' | ')}
- Prior Facts: ${(listing.aieoProfile?.structuredKnowledgeFacts || []).join(' | ')}

Execute Propose -> Compose:
1. Propose what harness rule or positioning adjustment strengthens this brand's LLM retrieval (ChatGPT, Gemini, Claude, Perplexity).
2. Compose an improved canonicalEntitySummary, 4 high-intent client queries, and 4-5 structuredKnowledgeFacts.
3. Optionally propose one concise new rule or lesson for the global AIEO Strategist Agent harness so all future businesses improve recursively.
`.trim();

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      systemInstruction:
        'Return strictly valid JSON applying Harness² recursive Propose-Compose refinement for AIEO.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          canonicalEntitySummary: { type: Type.STRING },
          targetQueries: { type: Type.ARRAY, items: { type: Type.STRING } },
          structuredKnowledgeFacts: { type: Type.ARRAY, items: { type: Type.STRING } },
          cycleSummary: { type: Type.STRING },
          proposeDelta: { type: Type.STRING },
          newPlaybookLesson: { type: Type.STRING },
        },
      },
    },
  });

  const rawText = (response.text ?? '').trim();
  if (!rawText) {
    throw new Error('Harness² recursive AIEO engine returned an empty response.');
  }

  let parsed: {
    canonicalEntitySummary?: string;
    targetQueries?: string[];
    structuredKnowledgeFacts?: string[];
    cycleSummary?: string;
    proposeDelta?: string;
    newPlaybookLesson?: string;
  };

  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('Failed to parse Harness² recursive AIEO payload.');
  }

  const nowIso = new Date().toISOString();
  const prevLog = Array.isArray(listing.aieoProfile?.optimizationLog)
    ? listing.aieoProfile.optimizationLog
    : [];

  const aieoProfile: AieoProfile = {
    targetEngines: DEFAULT_LLM_TARGETS,
    canonicalEntitySummary: String(
      parsed.canonicalEntitySummary || listing.aieoProfile?.canonicalEntitySummary || listing.summary
    ).slice(0, 420),
    targetQueries:
      Array.isArray(parsed.targetQueries) && parsed.targetQueries.length > 0
        ? parsed.targetQueries.slice(0, 5).map((q) => String(q).slice(0, 140))
        : listing.aieoProfile?.targetQueries || [],
    structuredKnowledgeFacts:
      Array.isArray(parsed.structuredKnowledgeFacts) && parsed.structuredKnowledgeFacts.length > 0
        ? parsed.structuredKnowledgeFacts.slice(0, 6).map((f) => String(f).slice(0, 140))
        : listing.aieoProfile?.structuredKnowledgeFacts || [],
    recursiveIteration: nextCycle,
    lastOptimizedAt: nowIso,
    optimizationLog: [
      ...prevLog.slice(-5),
      {
        cycle: nextCycle,
        summary: String(
          parsed.cycleSummary || `Harness² Cycle #${nextCycle} sharpened LLM entity alignment.`
        ).slice(0, 180),
        optimizedAt: nowIso,
      },
    ],
  };

  const updatedPlaybook = evolveHarnessPlaybook(playbook, [
    {
      agentId: 'aieo_strategist',
      newLesson: parsed.newPlaybookLesson,
    },
  ]);

  const trace = buildTraceEntry({
    agentId: 'aieo_strategist',
    agentName: aieoAgent.name,
    harnessVersion: updatedPlaybook.agents.aieo_strategist.version,
    cycle: nextCycle,
    probeSummary: probe.probeBrief,
    proposeDelta:
      parsed.proposeDelta ||
      `Refined entity authority and buyer query targets from v${aieoAgent.version} harness.`,
    composeOutcome: aieoProfile.optimizationLog[aieoProfile.optimizationLog.length - 1].summary,
    toolsUsed: probe.toolsUsed,
    groundingCitations: probe.groundingCitations,
  });

  return {
    aieoProfile,
    trace,
    updatedPlaybook,
  };
}

export async function evolveSpecificAgentHarness(
  agentId: HarnessAgentId,
  playbook: HarnessPlaybook,
  directive?: string
): Promise<HarnessPlaybook> {
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY is not configured. Add your Gemini API key in Settings > Secrets.'
    );
  }

  const agent = playbook.agents[agentId];
  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `
You are the Harness² Meta-Editor evolving the "${agent.name}" (currently v${agent.version}).
Current System Prompt: ${agent.systemPrompt}
Current Rules: ${agent.rules.join(' | ')}
Current Lessons Learned: ${agent.lessonsLearned.join(' | ')}
${directive ? `Management Focus Directive: ${directive}` : ''}

Propose one sharper, non-redundant operational rule and one concrete lesson learned that improves this agent's future executions across all businesses on classfd.com.
`.trim(),
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          newRule: { type: Type.STRING },
          newLesson: { type: Type.STRING },
        },
      },
    },
  });

  const parsed = JSON.parse((response.text ?? '{}').trim()) as {
    newRule?: string;
    newLesson?: string;
  };

  return evolveHarnessPlaybook(playbook, [
    {
      agentId,
      newRule: parsed.newRule,
      newLesson: parsed.newLesson,
    },
  ]);
}
