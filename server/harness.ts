import { FunctionDeclaration, GoogleGenAI, Type } from '@google/genai';
import crypto from 'crypto';
import type {
  GroundingCitation,
  HarnessAgentId,
  HarnessPlaybook,
  HarnessTraceEntry,
} from '../src/types/ecosystem';
import { readStore } from './store';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const inspectDirectoryBenchmarksDecl: FunctionDeclaration = {
  name: 'inspectDirectoryBenchmarks',
  description:
    'Inspect real classfd.com directory benchmarks for a given business category and city, returning active peers, differentiators, and common AIEO patterns.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      category: {
        type: Type.STRING,
        description: 'The industry category to inspect in the directory.',
      },
      city: {
        type: Type.STRING,
        description: 'The target city or region.',
      },
    },
    required: ['category'],
  },
};

function sanitizeCitationUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export interface HarnessProbeResult {
  probeBrief: string;
  toolsUsed: string[];
  groundingCitations: GroundingCitation[];
}

/**
 * Harness2 PROBE Step:
 * Executes Gemini 4 Hydrogen with Google Search Grounding, optional URL Context,
 * and the custom inspectDirectoryBenchmarks FunctionDeclaration to inspect live
 * market context and directory peer benchmarks without ground-truth labels.
 */
export async function runHarnessProbe(params: {
  businessName: string;
  category: string;
  city: string;
  region: string;
  services: string[];
  existingUrl?: string;
}): Promise<HarnessProbeResult> {
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY is not configured. Add your Gemini API key in Settings > Secrets.'
    );
  }

  const toolsUsed: string[] = ['googleSearch', 'inspectDirectoryBenchmarks'];
  const tools: Array<Record<string, unknown>> = [
    { googleSearch: {} },
    { functionDeclarations: [inspectDirectoryBenchmarksDecl] },
  ];

  const safeExistingUrl = sanitizeCitationUrl(params.existingUrl);
  if (safeExistingUrl) {
    tools.push({ urlContext: {} });
    toolsUsed.push('urlContext');
  }

  const probePrompt = `
Run a Harness² market & search probe for:
- Business: ${params.businessName}
- Category: ${params.category}
- Location: ${params.city}, ${params.region}
- Core Services: ${params.services.join(', ')}
${safeExistingUrl ? `- Existing Website URL to inspect via urlContext: ${safeExistingUrl}` : ''}

1. Call inspectDirectoryBenchmarks for category "${params.category}" and city "${params.city}".
2. Use Google Search grounding${safeExistingUrl ? ' and URL Context' : ''} to identify regional buyer search expectations, competitor positioning, and authoritative trust signals in ${params.city} for ${params.category}.
3. Return a concise factual research brief (max 220 words) summarizing buyer intent, differentiation opportunities, and concrete LLM citation facts.
`.trim();

  const response1 = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: [{ role: 'user', parts: [{ text: probePrompt }] }],
    config: {
      tools,
      toolConfig: { includeServerSideToolInvocations: true },
    },
  });

  let finalResponse = response1;
  const previousContent = response1.candidates?.[0]?.content;
  const benchmarkCall = previousContent?.parts?.find(
    (p) => p.functionCall?.name === 'inspectDirectoryBenchmarks'
  )?.functionCall;

  if (previousContent && benchmarkCall) {
    const store = readStore();
    const callArgs = (benchmarkCall.args || {}) as Record<string, unknown>;
    const targetCat = String(callArgs.category || params.category).toLowerCase();
    const peers = store.listings.filter((l) => l.status === 'live');
    const categoryPeers = peers.filter((l) => l.category.toLowerCase() === targetCat);

    const benchmarkData = {
      totalDirectoryListings: peers.length,
      categoryPeerCount: categoryPeers.length,
      sampleDifferentiators: (categoryPeers.length > 0 ? categoryPeers : peers)
        .slice(0, 3)
        .map((p) => ({
          businessName: p.businessName,
          city: p.city,
          differentiator: p.differentiator,
          aieoCycle: p.aieoProfile?.recursiveIteration ?? 1,
        })),
    };

    finalResponse = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: [
        { role: 'user', parts: [{ text: probePrompt }] },
        previousContent,
        {
          role: 'user',
          parts: [
            {
              functionResponse: {
                id: benchmarkCall.id,
                name: 'inspectDirectoryBenchmarks',
                response: benchmarkData,
              },
            },
          ],
        },
      ],
      config: {
        tools,
        toolConfig: { includeServerSideToolInvocations: true },
      },
    });
  }

  const citations: GroundingCitation[] = [];
  const seenUris = new Set<string>();
  const chunks = [
    ...(response1.candidates?.[0]?.groundingMetadata?.groundingChunks || []),
    ...(finalResponse.candidates?.[0]?.groundingMetadata?.groundingChunks || []),
  ];

  for (const chunk of chunks) {
    const uri = sanitizeCitationUrl(chunk?.web?.uri);
    const title = typeof chunk?.web?.title === 'string' ? chunk.web.title.trim() : '';
    if (uri && !seenUris.has(uri)) {
      seenUris.add(uri);
      citations.push({
        title: (title || new URL(uri).hostname).slice(0, 100),
        uri,
      });
    }
    if (citations.length >= 5) break;
  }

  const probeBrief = (finalResponse.text || response1.text || '').trim().slice(0, 1400);
  return {
    probeBrief:
      probeBrief ||
      `Market probe completed for ${params.businessName} (${params.category} in ${params.city}).`,
    toolsUsed,
    groundingCitations: citations,
  };
}

/**
 * Harness2 Level-2 Recursion:
 * Applies a newly discovered lesson or rule evolution back into the persistent
 * global HarnessPlaybook so future agents start from a stronger harness.
 */
export function evolveHarnessPlaybook(
  playbook: HarnessPlaybook,
  updates: Array<{
    agentId: HarnessAgentId;
    newLesson?: string;
    newRule?: string;
  }>
): HarnessPlaybook {
  const nowIso = new Date().toISOString();
  const nextAgents = { ...playbook.agents };

  for (const u of updates) {
    const current = nextAgents[u.agentId];
    if (!current) continue;
    const lesson = u.newLesson?.trim();
    const rule = u.newRule?.trim();

    const nextLessons =
      lesson && !current.lessonsLearned.includes(lesson)
        ? [...current.lessonsLearned.slice(-7), lesson.slice(0, 200)]
        : current.lessonsLearned;

    const nextRules =
      rule && !current.rules.includes(rule)
        ? [...current.rules.slice(-5), rule.slice(0, 200)]
        : current.rules;

    const evolved = Boolean(
      (lesson && nextLessons.length > current.lessonsLearned.length) ||
        (rule && nextRules.length > current.rules.length)
    );

    nextAgents[u.agentId] = {
      ...current,
      version: evolved ? current.version + 1 : current.version,
      rules: nextRules,
      lessonsLearned: nextLessons,
      totalExecutions: current.totalExecutions + 1,
      lastEvolvedAt: nowIso,
    };
  }

  return {
    agents: nextAgents,
    globalCycles: playbook.globalCycles + 1,
    updatedAt: nowIso,
  };
}

export function buildTraceEntry(params: {
  agentId: HarnessAgentId;
  agentName: string;
  harnessVersion: number;
  cycle: number;
  probeSummary: string;
  proposeDelta: string;
  composeOutcome: string;
  toolsUsed: string[];
  groundingCitations: GroundingCitation[];
}): HarnessTraceEntry {
  return {
    id: `ht_${crypto.randomBytes(4).toString('hex')}`,
    agentId: params.agentId,
    agentName: params.agentName,
    harnessVersion: params.harnessVersion,
    cycle: params.cycle,
    probeSummary: params.probeSummary.slice(0, 260),
    proposeDelta: params.proposeDelta.slice(0, 240),
    composeOutcome: params.composeOutcome.slice(0, 240),
    toolsUsed: params.toolsUsed,
    groundingCitations: params.groundingCitations,
    executedAt: new Date().toISOString(),
  };
}
