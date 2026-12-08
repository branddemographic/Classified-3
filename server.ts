import 'dotenv/config';
import express, { NextFunction, Request, Response } from 'express';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import {
  evolveSpecificAgentHarness,
  generateBusinessSiteAndImprovements,
  runRecursiveAieoCycle,
} from './server/ai';
import {
  computeManagementStats,
  readStore,
  toOwnerListing,
  toPublicListing,
  writeStore,
} from './server/store';
import type {
  BusinessOnboardingInput,
  HarnessAgentId,
  InternalSaleStatus,
  ListingVisibilityStatus,
  ManagementClassifiedListing,
  UserRole,
} from './src/types/ecosystem';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

interface TokenPayload {
  sub: string;
  email: string;
  name: string;
  role: UserRole;
  exp: number;
}

interface AuthedRequest extends Request {
  user?: TokenPayload;
}

function signToken(payload: Omit<TokenPayload, 'exp'>): string {
  const fullPayload: TokenPayload = {
    ...payload,
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const data = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(data).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const decoded = JSON.parse(Buffer.from(data, 'base64url').toString('utf8')) as TokenPayload;
    if (!decoded || typeof decoded.exp !== 'number' || decoded.exp < Date.now()) {
      return null;
    }
    if (decoded.role !== 'business_owner' && decoded.role !== 'management') {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

function hashPassword(password: string, existingSalt?: string): { hash: string; salt: string } {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash: derived, salt };
}

function verifyPassword(password: string, storedHash: string, salt: string): boolean {
  const { hash } = hashPassword(password, salt);
  const a = Buffer.from(hash, 'hex');
  const b = Buffer.from(storedHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function timingSafeTextEqual(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a).digest();
  const digestB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function extractBearer(req: Request): TokenPayload | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  if (!token) return null;
  return verifyToken(token);
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const user = extractBearer(req);
  if (!user) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  req.user = user;
  next();
}

function requireManagement(req: AuthedRequest, res: Response, next: NextFunction): void {
  const user = extractBearer(req);
  if (!user) {
    res.status(401).json({ error: 'Management authentication required.' });
    return;
  }
  if (user.role !== 'management') {
    res.status(403).json({
      error:
        'Restricted to internal management team. External accounts cannot access management sales or control tools.',
    });
    return;
  }
  req.user = user;
  next();
}

function sanitizeSafeUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

function slugify(text: string): string {
  const base = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return `${base || 'business'}-${crypto.randomBytes(2).toString('hex')}`;
}

function pickCategoryCover(category: string): string {
  const lower = category.toLowerCase();
  if (lower.includes('food') || lower.includes('hospitality') || lower.includes('retail') || lower.includes('bakery')) {
    return '/src/assets/images/classified_artisan_bakery_1796749009324.jpg';
  }
  if (lower.includes('architect') || lower.includes('design') || lower.includes('creative') || lower.includes('real estate')) {
    return '/src/assets/images/classified_design_practice_1796749009592.jpg';
  }
  return '/src/assets/images/classified_precision_engineering_1796749009776.jpg';
}

function validateOnboardingPayload(body: unknown): { ok: true; data: BusinessOnboardingInput } | { ok: false; error: string } {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Invalid onboarding payload.' };
  }
  const b = body as Record<string, unknown>;
  const businessName = typeof b.businessName === 'string' ? b.businessName.trim() : '';
  const category = typeof b.category === 'string' ? b.category.trim() : '';
  const city = typeof b.city === 'string' ? b.city.trim() : '';
  const region = typeof b.region === 'string' ? b.region.trim() : '';
  const summary = typeof b.summary === 'string' ? b.summary.trim() : '';
  const targetCustomers = typeof b.targetCustomers === 'string' ? b.targetCustomers.trim() : '';
  const painPoints = typeof b.painPoints === 'string' ? b.painPoints.trim() : '';
  const differentiator = typeof b.differentiator === 'string' ? b.differentiator.trim() : '';
  const teamSize = typeof b.teamSize === 'string' ? b.teamSize.trim() : '';
  const averageDealSize = typeof b.averageDealSize === 'string' ? b.averageDealSize.trim() : '';
  const contactEmail = typeof b.contactEmail === 'string' ? b.contactEmail.trim() : '';
  const contactPhone = typeof b.contactPhone === 'string' ? b.contactPhone.trim() : '';

  if (businessName.length < 2 || businessName.length > 100) {
    return { ok: false, error: 'Business name must be between 2 and 100 characters.' };
  }
  if (!category || category.length > 80) {
    return { ok: false, error: 'Please choose a valid business category.' };
  }
  if (!city || city.length > 60) {
    return { ok: false, error: 'City is required.' };
  }
  if (summary.length < 20 || summary.length > 800) {
    return { ok: false, error: 'Business summary must be between 20 and 800 characters.' };
  }
  if (!contactEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
    return { ok: false, error: 'A valid business contact email is required.' };
  }

  const services = Array.isArray(b.services)
    ? b.services
        .map((s) => (typeof s === 'string' ? s.trim() : ''))
        .filter((s) => s.length > 0)
        .slice(0, 8)
    : [];

  if (services.length === 0) {
    return { ok: false, error: 'Please include at least one core service or product.' };
  }

  const yearsOperating = Math.max(0, Math.min(200, Number(b.yearsOperating) || 1));
  const websiteStatus =
    b.websiteStatus === 'none' || b.websiteStatus === 'outdated' || b.websiteStatus === 'active'
      ? b.websiteStatus
      : 'none';

  const operationalStatus =
    b.operationalStatus === 'Expanding Operations' || b.operationalStatus === 'Established Multi-Site'
      ? b.operationalStatus
      : 'Operational — Accepting Customers';

  const visualStyle =
    b.visualStyle === 'Warm Editorial' ||
    b.visualStyle === 'Industrial Precision' ||
    b.visualStyle === 'Modern Craft'
      ? b.visualStyle
      : 'Architectural Minimal';

  const conversionGoal =
    b.conversionGoal === 'Direct Consultation Bookings' ||
    b.conversionGoal === 'Local Foot Traffic' ||
    b.conversionGoal === 'Commercial B2B Quotes'
      ? b.conversionGoal
      : 'Inbound Qualified Leads';

  return {
    ok: true,
    data: {
      businessName,
      category,
      city,
      region: region || 'United Kingdom',
      operationalStatus,
      yearsOperating,
      teamSize: teamSize || '2–10 staff',
      websiteStatus,
      existingUrl: sanitizeSafeUrl(b.existingUrl),
      summary,
      services,
      targetCustomers: targetCustomers || 'Local residential and commercial clients',
      painPoints: painPoints || 'Manual inquiries and fragmented digital presence',
      differentiator: differentiator || 'Reliable local delivery and experienced team',
      averageDealSize: averageDealSize || '$500–$2,500',
      visualStyle,
      conversionGoal,
      contactEmail,
      contactPhone: contactPhone.slice(0, 40),
    },
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // ==========================================================
  // Business Owner Authentication (Strictly non-agency / non-affiliate)
  // ==========================================================
  app.post('/api/auth/register', (req, res) => {
    const body = req.body as Record<string, unknown>;
    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body?.password === 'string' ? body.password : '';

    if (name.length < 2 || name.length > 80) {
      res.status(400).json({ error: 'Name must be between 2 and 80 characters.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Password must be at least 8 characters.' });
      return;
    }

    const store = readStore();
    if (store.users.some((u) => u.email === email)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const { hash, salt } = hashPassword(password);
    const newUser = {
      id: `usr_${crypto.randomBytes(6).toString('hex')}`,
      name,
      email,
      passwordHash: hash,
      salt,
      role: 'business_owner' as const, // Never trust client-supplied role
      createdAt: new Date().toISOString(),
    };

    store.users.push(newUser);
    writeStore(store);

    const token = signToken({
      sub: newUser.id,
      email: newUser.email,
      name: newUser.name,
      role: 'business_owner',
    });

    res.status(201).json({
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: 'business_owner',
      },
    });
  });

  app.post('/api/auth/login', (req, res) => {
    const body = req.body as Record<string, unknown>;
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const store = readStore();
    const user = store.users.find((u) => u.email === email);
    if (!user || !verifyPassword(password, user.passwordHash, user.salt)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const token = signToken({
      sub: user.id,
      email: user.email,
      name: user.name,
      role: 'business_owner',
    });

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: 'business_owner',
      },
    });
  });

  app.get('/api/auth/me', (req: AuthedRequest, res) => {
    const user = extractBearer(req);
    if (!user) {
      res.status(401).json({ error: 'Not authenticated.' });
      return;
    }
    res.json({
      user: {
        id: user.sub,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  });

  // ==========================================================
  // Internal Management Authentication (Strictly Internal Team)
  // ==========================================================
  app.get('/api/management/auth-status', (_req, res) => {
    const envPasscode = (process.env.MANAGEMENT_PASSCODE || '').trim();
    const store = readStore();
    res.json({
      configuredViaEnv: envPasscode.length > 0,
      claimed: Boolean(store.managementAuth),
    });
  });

  app.post('/api/management/bootstrap', (req, res) => {
    const envPasscode = (process.env.MANAGEMENT_PASSCODE || '').trim();
    const store = readStore();

    if (envPasscode.length > 0 || store.managementAuth) {
      res.status(403).json({
        error: 'Management credentials are already configured. Sign in with the management passcode.',
      });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const passcode = typeof body?.passcode === 'string' ? body.passcode : '';
    const managerName = typeof body?.managerName === 'string' ? body.managerName.trim() : 'Internal Management';

    if (passcode.length < 10 || passcode.length > 128) {
      res.status(400).json({ error: 'Management passcode must be at least 10 characters.' });
      return;
    }

    const { hash, salt } = hashPassword(passcode);
    store.managementAuth = {
      passwordHash: hash,
      salt,
      claimedAt: new Date().toISOString(),
    };
    writeStore(store);

    const token = signToken({
      sub: 'mgmt_internal_lead',
      email: 'management@internal.local',
      name: managerName || 'Internal Management',
      role: 'management',
    });

    res.status(201).json({
      token,
      user: {
        id: 'mgmt_internal_lead',
        name: managerName || 'Internal Management',
        email: 'management@internal.local',
        role: 'management',
      },
    });
  });

  app.post('/api/management/login', (req, res) => {
    const body = req.body as Record<string, unknown>;
    const passcode = typeof body?.passcode === 'string' ? body.passcode : '';
    if (!passcode) {
      res.status(400).json({ error: 'Management passcode is required.' });
      return;
    }

    const envPasscode = (process.env.MANAGEMENT_PASSCODE || '').trim();
    const store = readStore();

    let authorized = false;
    if (envPasscode.length > 0) {
      authorized = timingSafeTextEqual(passcode, envPasscode);
    } else if (store.managementAuth) {
      authorized = verifyPassword(passcode, store.managementAuth.passwordHash, store.managementAuth.salt);
    } else {
      res.status(400).json({
        error: 'Management access has not been initialized yet. Complete the first-run setup first.',
      });
      return;
    }

    if (!authorized) {
      res.status(401).json({ error: 'Invalid management passcode.' });
      return;
    }

    const token = signToken({
      sub: 'mgmt_internal_lead',
      email: 'management@internal.local',
      name: 'Internal Management Team',
      role: 'management',
    });

    res.json({
      token,
      user: {
        id: 'mgmt_internal_lead',
        name: 'Internal Management Team',
        email: 'management@internal.local',
        role: 'management',
      },
    });
  });

  // ==========================================================
  // Public Classified Directory (Live listings only, internal sales stripped)
  // ==========================================================
  app.get('/api/listings', (req, res) => {
    const category = typeof req.query.category === 'string' ? req.query.category.trim().toLowerCase() : '';
    const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';

    const store = readStore();
    const live = store.listings
      .filter((item) => item.status === 'live')
      .filter((item) => {
        if (category && category !== 'all' && item.category.toLowerCase() !== category) {
          return false;
        }
        if (search) {
          const haystack = `${item.businessName} ${item.category} ${item.city} ${item.summary} ${item.services.join(' ')}`.toLowerCase();
          return haystack.includes(search);
        }
        return true;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .map(toPublicListing);

    res.json({ listings: live });
  });

  app.get('/api/listings/:slug', (req, res) => {
    const requester = extractBearer(req);
    const store = readStore();
    const found = store.listings.find((l) => l.slug === req.params.slug || l.id === req.params.slug);
    if (!found) {
      res.status(404).json({ error: 'Classified listing not found.' });
      return;
    }

    const isOwner = requester && requester.sub === found.ownerId;
    const isMgmt = requester && requester.role === 'management';

    if (found.status !== 'live' && !isOwner && !isMgmt) {
      res.status(404).json({ error: 'Classified listing not found.' });
      return;
    }

    if (isMgmt) {
      res.json({ listing: found });
      return;
    }
    if (isOwner) {
      res.json({ listing: toOwnerListing(found) });
      return;
    }
    res.json({ listing: toPublicListing(found) });
  });

  // ==========================================================
  // Authenticated Business Owner Onboarding & Self-Service Portal
  // ==========================================================
  app.get('/api/my-listings', requireAuth, (req: AuthedRequest, res) => {
    const store = readStore();
    const mine = store.listings
      .filter((item) => item.ownerId === req.user!.sub)
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .map(toOwnerListing);
    res.json({ listings: mine });
  });

  app.post('/api/onboarding', requireAuth, async (req: AuthedRequest, res) => {
    const validation = validateOnboardingPayload(req.body);
    if (!validation.ok) {
      res.status(400).json({ error: validation.error });
      return;
    }

    const input = validation.data;

    try {
      const store = readStore();
      const aiResult = await generateBusinessSiteAndImprovements(input, store.harnessPlaybook);
      const nowIso = new Date().toISOString();
      const newListing: ManagementClassifiedListing = {
        id: `lst_${crypto.randomBytes(6).toString('hex')}`,
        slug: slugify(input.businessName),
        ownerId: req.user!.sub,
        businessName: input.businessName,
        category: input.category,
        city: input.city,
        region: input.region,
        operationalStatus: input.operationalStatus,
        yearsOperating: input.yearsOperating,
        teamSize: input.teamSize,
        websiteStatus: input.websiteStatus,
        existingUrl: input.existingUrl,
        coverImage: pickCategoryCover(input.category),
        summary: input.summary,
        services: input.services,
        targetCustomers: input.targetCustomers,
        painPoints: input.painPoints,
        differentiator: input.differentiator,
        averageDealSize: input.averageDealSize,
        visualStyle: input.visualStyle,
        conversionGoal: input.conversionGoal,
        contactEmail: input.contactEmail,
        contactPhone: input.contactPhone,
        status: 'live',
        generatedSite: aiResult.generatedSite,
        automatedImprovements: aiResult.automatedImprovements,
        aieoProfile: aiResult.aieoProfile,
        harnessTraces: aiResult.harnessTraces,
        internalManagement: {
          saleStatus: 'available_for_sale',
          targetPriceUsd: input.websiteStatus === 'none' ? 3200 : 2400,
          outreachStatus: 'New automated build — queued for management review',
          assignedManager: 'Internal Growth Team',
          internalNotes: `Auto-generated on onboarding (${input.conversionGoal}).`,
          needsManagementReview: true,
          updatedAt: nowIso,
        },
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      store.harnessPlaybook = aiResult.updatedPlaybook;
      store.listings.unshift(newListing);
      writeStore(store);

      res.status(201).json({
        listing: toOwnerListing(newListing),
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Automated website generation failed.';
      res.status(502).json({ error: message });
    }
  });

  app.patch('/api/my-listings/:id/improvements/:impId', requireAuth, (req: AuthedRequest, res) => {
    const store = readStore();
    const listing = store.listings.find((l) => l.id === req.params.id);
    if (!listing) {
      res.status(404).json({ error: 'Listing not found.' });
      return;
    }

    if (listing.ownerId !== req.user!.sub && req.user!.role !== 'management') {
      res.status(403).json({ error: 'You do not have permission to update this listing.' });
      return;
    }

    const imp = listing.automatedImprovements.find((i) => i.id === req.params.impId);
    if (!imp) {
      res.status(404).json({ error: 'Improvement item not found.' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    imp.implemented = typeof body?.implemented === 'boolean' ? body.implemented : !imp.implemented;
    listing.updatedAt = new Date().toISOString();
    writeStore(store);

    res.json({
      listing: req.user!.role === 'management' ? listing : toOwnerListing(listing),
    });
  });

  app.post('/api/listings/:id/aieo-cycle', requireAuth, async (req: AuthedRequest, res) => {
    const store = readStore();
    const listing = store.listings.find((l) => l.id === req.params.id);
    if (!listing) {
      res.status(404).json({ error: 'Listing not found.' });
      return;
    }

    if (listing.ownerId !== req.user!.sub && req.user!.role !== 'management') {
      res.status(403).json({ error: 'You do not have permission to optimize this listing.' });
      return;
    }

    try {
      const result = await runRecursiveAieoCycle(listing, store.harnessPlaybook);
      listing.aieoProfile = result.aieoProfile;
      listing.harnessTraces = [...(listing.harnessTraces || []).slice(-7), result.trace];
      listing.updatedAt = new Date().toISOString();
      store.harnessPlaybook = result.updatedPlaybook;
      writeStore(store);

      res.json({
        listing: req.user!.role === 'management' ? listing : toOwnerListing(listing),
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Recursive AIEO cycle failed.';
      res.status(502).json({ error: message });
    }
  });

  // ==========================================================
  // Secure Internal Management Dashboard Routes (Management Role ONLY)
  // ==========================================================
  app.get('/api/management/listings', requireManagement, (req: AuthedRequest, res) => {
    const store = readStore();
    const sorted = [...store.listings].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
    const stats = computeManagementStats(sorted);
    res.json({
      listings: sorted,
      stats,
    });
  });

  app.patch('/api/management/listings/:id', requireManagement, (req: AuthedRequest, res) => {
    const store = readStore();
    const listing = store.listings.find((l) => l.id === req.params.id);
    if (!listing) {
      res.status(404).json({ error: 'Listing not found.' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const validVisibility: ListingVisibilityStatus[] = ['live', 'pending_review', 'archived'];
    const validSaleStatuses: InternalSaleStatus[] = [
      'available_for_sale',
      'outreach_active',
      'sold_managed',
      'not_for_sale',
    ];

    if (typeof body.status === 'string' && validVisibility.includes(body.status as ListingVisibilityStatus)) {
      listing.status = body.status as ListingVisibilityStatus;
    }

    if (body.internalManagement && typeof body.internalManagement === 'object') {
      const im = body.internalManagement as Record<string, unknown>;
      if (typeof im.saleStatus === 'string' && validSaleStatuses.includes(im.saleStatus as InternalSaleStatus)) {
        listing.internalManagement.saleStatus = im.saleStatus as InternalSaleStatus;
      }
      if (im.targetPriceUsd !== undefined) {
        const parsedPrice = Number(im.targetPriceUsd);
        if (Number.isFinite(parsedPrice) && parsedPrice >= 0 && parsedPrice <= 500000) {
          listing.internalManagement.targetPriceUsd = Math.round(parsedPrice);
        }
      }
      if (typeof im.outreachStatus === 'string') {
        listing.internalManagement.outreachStatus = im.outreachStatus.trim().slice(0, 160);
      }
      if (typeof im.assignedManager === 'string') {
        listing.internalManagement.assignedManager = im.assignedManager.trim().slice(0, 80);
      }
      if (typeof im.internalNotes === 'string') {
        listing.internalManagement.internalNotes = im.internalNotes.trim().slice(0, 1000);
      }
      if (typeof im.needsManagementReview === 'boolean') {
        listing.internalManagement.needsManagementReview = im.needsManagementReview;
      }
      listing.internalManagement.updatedAt = new Date().toISOString();
    }

    listing.updatedAt = new Date().toISOString();
    writeStore(store);

    res.json({
      listing,
      stats: computeManagementStats(store.listings),
    });
  });

  app.post('/api/management/listings/:id/regenerate', requireManagement, async (req: AuthedRequest, res) => {
    const store = readStore();
    const listing = store.listings.find((l) => l.id === req.params.id);
    if (!listing) {
      res.status(404).json({ error: 'Listing not found.' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const directive = typeof body?.directive === 'string' ? body.directive.trim().slice(0, 400) : undefined;

    try {
      const aiResult = await generateBusinessSiteAndImprovements(
        {
          businessName: listing.businessName,
          category: listing.category,
          city: listing.city,
          region: listing.region,
          operationalStatus: listing.operationalStatus,
          yearsOperating: listing.yearsOperating,
          teamSize: listing.teamSize,
          websiteStatus: listing.websiteStatus,
          existingUrl: listing.existingUrl,
          summary: listing.summary,
          services: listing.services,
          targetCustomers: listing.targetCustomers,
          painPoints: listing.painPoints,
          differentiator: listing.differentiator,
          averageDealSize: listing.averageDealSize,
          visualStyle: listing.visualStyle,
          conversionGoal: listing.conversionGoal,
          contactEmail: listing.contactEmail,
          contactPhone: listing.contactPhone,
        },
        store.harnessPlaybook,
        directive
      );

      listing.generatedSite = aiResult.generatedSite;
      listing.automatedImprovements = aiResult.automatedImprovements;
      listing.aieoProfile = aiResult.aieoProfile;
      listing.harnessTraces = [...(listing.harnessTraces || []).slice(-7), ...aiResult.harnessTraces];
      listing.internalManagement.needsManagementReview = false;
      listing.internalManagement.updatedAt = new Date().toISOString();
      listing.updatedAt = new Date().toISOString();
      store.harnessPlaybook = aiResult.updatedPlaybook;
      writeStore(store);

      res.json({
        listing,
        stats: computeManagementStats(store.listings),
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Regeneration failed.';
      res.status(502).json({ error: message });
    }
  });

  app.get('/api/management/harness', requireManagement, (_req: AuthedRequest, res) => {
    const store = readStore();
    res.json({ playbook: store.harnessPlaybook });
  });

  app.post('/api/management/harness/:agentId/evolve', requireManagement, async (req: AuthedRequest, res) => {
    const agentId = req.params.agentId as HarnessAgentId;
    if (
      agentId !== 'site_architect' &&
      agentId !== 'improvement_analyst' &&
      agentId !== 'aieo_strategist'
    ) {
      res.status(400).json({ error: 'Invalid Harness² agent identifier.' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const directive = typeof body?.directive === 'string' ? body.directive.trim().slice(0, 300) : undefined;
    const store = readStore();

    try {
      const nextPlaybook = await evolveSpecificAgentHarness(agentId, store.harnessPlaybook, directive);
      store.harnessPlaybook = nextPlaybook;
      writeStore(store);
      res.json({ playbook: nextPlaybook });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to evolve agent harness.';
      res.status(502).json({ error: message });
    }
  });

  app.delete('/api/management/listings/:id', requireManagement, (req: AuthedRequest, res) => {
    const store = readStore();
    const idx = store.listings.findIndex((l) => l.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Listing not found.' });
      return;
    }
    store.listings.splice(idx, 1);
    writeStore(store);

    res.json({
      deletedId: req.params.id,
      stats: computeManagementStats(store.listings),
    });
  });

  // Vite middleware in dev / static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  const PORT = 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`classified (classfd.com) server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
