import type {
  AuthUser,
  BusinessOnboardingInput,
  InternalManagementData,
  ListingVisibilityStatus,
  ManagementClassifiedListing,
  ManagementDashboardStats,
  OwnerClassifiedListing,
  PublicClassifiedListing,
} from '../types/ecosystem';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function requestJson<T>(
  url: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(url, {
    ...options,
    headers,
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(payload?.error || `Request failed (${res.status})`, res.status);
  }
  return payload as T;
}

export const api = {
  // Public directory
  getListings(category?: string, search?: string) {
    const params = new URLSearchParams();
    if (category && category !== 'All') params.set('category', category);
    if (search) params.set('search', search);
    const qs = params.toString();
    return requestJson<{ listings: PublicClassifiedListing[] }>(
      `/api/listings${qs ? `?${qs}` : ''}`
    );
  },

  getListingBySlug(slug: string, token?: string | null) {
    return requestJson<{
      listing: PublicClassifiedListing | OwnerClassifiedListing | ManagementClassifiedListing;
    }>(`/api/listings/${encodeURIComponent(slug)}`, {}, token);
  },

  // Business owner auth
  registerOwner(data: { name: string; email: string; password: string }) {
    return requestJson<{ token: string; user: AuthUser }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  loginOwner(data: { email: string; password: string }) {
    return requestJson<{ token: string; user: AuthUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  getMe(token: string) {
    return requestJson<{ user: AuthUser }>('/api/auth/me', {}, token);
  },

  // Onboarding & owner portal
  submitOnboarding(input: BusinessOnboardingInput, token: string) {
    return requestJson<{ listing: OwnerClassifiedListing }>(
      '/api/onboarding',
      {
        method: 'POST',
        body: JSON.stringify(input),
      },
      token
    );
  },

  getMyListings(token: string) {
    return requestJson<{ listings: OwnerClassifiedListing[] }>('/api/my-listings', {}, token);
  },

  toggleImprovement(listingId: string, impId: string, implemented: boolean, token: string) {
    return requestJson<{ listing: OwnerClassifiedListing | ManagementClassifiedListing }>(
      `/api/my-listings/${encodeURIComponent(listingId)}/improvements/${encodeURIComponent(impId)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ implemented }),
      },
      token
    );
  },

  runAieoCycle(listingId: string, token: string) {
    return requestJson<{ listing: OwnerClassifiedListing | ManagementClassifiedListing }>(
      `/api/listings/${encodeURIComponent(listingId)}/aieo-cycle`,
      {
        method: 'POST',
      },
      token
    );
  },

  // Management auth & dashboard
  getManagementAuthStatus() {
    return requestJson<{ configuredViaEnv: boolean; claimed: boolean }>(
      '/api/management/auth-status'
    );
  },

  bootstrapManagement(passcode: string, managerName: string) {
    return requestJson<{ token: string; user: AuthUser }>('/api/management/bootstrap', {
      method: 'POST',
      body: JSON.stringify({ passcode, managerName }),
    });
  },

  loginManagement(passcode: string) {
    return requestJson<{ token: string; user: AuthUser }>('/api/management/login', {
      method: 'POST',
      body: JSON.stringify({ passcode }),
    });
  },

  getManagementListings(token: string) {
    return requestJson<{
      listings: ManagementClassifiedListing[];
      stats: ManagementDashboardStats;
    }>('/api/management/listings', {}, token);
  },

  updateManagementListing(
    id: string,
    patch: {
      status?: ListingVisibilityStatus;
      internalManagement?: Partial<InternalManagementData>;
    },
    token: string
  ) {
    return requestJson<{
      listing: ManagementClassifiedListing;
      stats: ManagementDashboardStats;
    }>(
      `/api/management/listings/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(patch),
      },
      token
    );
  },

  regenerateListing(id: string, directive: string | undefined, token: string) {
    return requestJson<{
      listing: ManagementClassifiedListing;
      stats: ManagementDashboardStats;
    }>(
      `/api/management/listings/${encodeURIComponent(id)}/regenerate`,
      {
        method: 'POST',
        body: JSON.stringify({ directive }),
      },
      token
    );
  },

  deleteListing(id: string, token: string) {
    return requestJson<{
      deletedId: string;
      stats: ManagementDashboardStats;
    }>(
      `/api/management/listings/${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
      },
      token
    );
  },

  getHarnessPlaybook(token: string) {
    return requestJson<{ playbook: import('../types/ecosystem').HarnessPlaybook }>(
      '/api/management/harness',
      {},
      token
    );
  },

  evolveAgentHarness(
    agentId: import('../types/ecosystem').HarnessAgentId,
    directive: string | undefined,
    token: string
  ) {
    return requestJson<{ playbook: import('../types/ecosystem').HarnessPlaybook }>(
      `/api/management/harness/${encodeURIComponent(agentId)}/evolve`,
      {
        method: 'POST',
        body: JSON.stringify({ directive }),
      },
      token
    );
  },
};
