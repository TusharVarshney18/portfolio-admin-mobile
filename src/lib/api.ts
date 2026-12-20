import { useAuth } from './auth-store';

export const API_URL = 'https://portfolio-1-backend.vercel.app';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = useAuth.getState().token;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });

  if (res.status === 401) {
    useAuth.getState().clear();
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(body.error || `Request failed (${res.status})`, res.status);
  }

  return res.json() as Promise<T>;
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'POST', body: JSON.stringify(body) }),
  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
};

// ── Typed endpoints ────────────────────────────────────

export interface Lead {
  id: string;
  name: string;
  email: string;
  message: string;
  source: string;
  isRead: boolean;
  note: string | null;
  createdAt: string;
}

export interface LeadList {
  total: number;
  page: number;
  limit: number;
  data: Lead[];
}

export interface LeadStats {
  total: number;
  unread: number;
  last7Days: number;
}

export interface Conversation {
  sessionId: string;
  _count: { _all: number };
  _max: { createdAt: string | null };
}

export interface AssistantMessage {
  id: string;
  sessionId: string;
  sender: 'user' | 'bot';
  text: string;
  createdAt: string;
}

export interface AnalyticsStats {
  total: number;
  pageviews: number;
  visitors: number;
  series: { day: string; count: number }[];
  topPages: { page: string | null; _count: { _all: number } }[];
  referrers: { referrer: string | null; _count: { _all: number } }[];
}

export interface ClickStats {
  total: number;
  topTargets: { target: string; href: string | null; _count: { _all: number } }[];
}

export const auth = {
  login: (email: string, password: string) =>
    api.post<{ token: string; admin: { email: string } }>('/api/auth/login', {
      email,
      password,
    }),
  me: () => api.get<{ admin: { id: string; email: string; createdAt: string } }>('/api/auth/me'),
};

export const leads = {
  list: (params: { search?: string; status?: string; page?: number; limit?: number }) => {
    const q = new URLSearchParams();
    if (params.search) q.set('search', params.search);
    if (params.status) q.set('status', params.status);
    if (params.page) q.set('page', String(params.page));
    if (params.limit) q.set('limit', String(params.limit));
    const qs = q.toString();
    return api.get<LeadList>(`/api/leads${qs ? `?${qs}` : ''}`);
  },
  stats: () => api.get<LeadStats>('/api/leads/stats'),
  get: (id: string) => api.get<{ lead: Lead }>(`/api/leads/${id}`),
  update: (id: string, body: { isRead?: boolean; note?: string | null }) =>
    api.patch<{ lead: Lead }>(`/api/leads/${id}`, body),
  remove: (id: string) => api.delete<{ ok: boolean }>(`/api/leads/${id}`),
};

export const conversations = {
  list: () => api.get<{ data: Conversation[] }>('/api/assistant/conversations'),
  messages: (sessionId: string) =>
    api.get<{ data: AssistantMessage[] }>(
      `/api/assistant/conversations/${encodeURIComponent(sessionId)}`
    ),
};

export const analytics = {
  stats: (days = 30) => api.get<AnalyticsStats>(`/api/analytics/stats?days=${days}`),
};

export const clicks = {
  stats: () => api.get<ClickStats>('/api/clicks/stats'),
};

export const devices = {
  register: (token: string, platform = 'expo') =>
    api.post<{ id: string }>('/api/devices', { token, platform }),
};

// ── One Stroke game analytics (proxied via the backend) ──────────

export interface OneStrokeAnalytics {
  generatedAt: string;
  rangeDays: number;
  live: { activeNow: number; activeGames: number; waitingRooms: number };
  visits: {
    viewsInRange: number;
    visitorsInRange: number;
    viewsToday: number;
    visitorsToday: number;
    viewsAllTime: number;
    visitorsAllTime: number;
    byDay: { date: string; views: number; visitors: number }[];
    topPages: { path: string; views: number }[];
    topReferrers: { host: string; views: number }[];
  };
  players: {
    total: number;
    newToday: number;
    newInRange: number;
    dau: number;
    wau: number;
    mau: number;
  };
  games: {
    total: number;
    completed: number;
    active: number;
    inRange: number;
    today: number;
    completionRate: number;
    avgDurationSeconds: number;
    ghostGames: number;
    teamGames: number;
    byPack: { pack: string; games: number }[];
  };
  engagement: {
    chainsTotal: number;
    chainsInRange: number;
    drawingsTotal: number;
    guessesTotal: number;
    exactGuesses: number;
    exactGuessRate: number;
  };
  votes: { total: number; funny: number; cursed: number; genius: number; inRange: number };
  social: {
    reportsTotal: number;
    messageReportsTotal: number;
    teamsTotal: number;
    teamMembersTotal: number;
    roomsTotal: number;
    chatMessagesTotal: number;
    chatMutesTotal: number;
    dailyStrokesTotal: number;
  };
  countries: { country: string; players: number }[];
}

export const onestroke = {
  analytics: (days = 7) =>
    api.get<OneStrokeAnalytics>(`/api/onestroke/analytics?days=${days}`),
};
