import type {
  PortfolioSnapshot,
  Principle,
  Profile,
  Project,
  SkillGroup
} from '../data/portfolio';

const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '');

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {})
    },
    ...init
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const payload = (await response.json()) as { error?: string };
      if (payload.error) message = payload.error;
    } catch {
      // Keep default status message
    }
    throw new ApiError(message, response.status);
  }

  return (await response.json()) as T;
}

export interface AuthUser {
  id: string;
  email: string;
}

export const api = {
  health: () => request<{ status: string }>('/api/health'),

  getPortfolio: () => request<PortfolioSnapshot>('/api/portfolio'),

  login: (email: string, password: string) =>
    request<{ user: AuthUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    }),

  logout: () => request<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),

  me: () => request<{ user: AuthUser }>('/api/auth/me'),

  changePassword: (currentPassword: string, newPassword: string) =>
    request<{ ok: boolean }>('/api/auth/password', {
      method: 'PUT',
      body: JSON.stringify({ currentPassword, newPassword })
    }),

  updateProfile: (profile: Profile) =>
    request<Profile>('/api/admin/profile', {
      method: 'PUT',
      body: JSON.stringify(profile)
    }),

  listProjects: () => request<Project[]>('/api/admin/projects'),

  createProject: (project: Omit<Project, 'id' | 'index' | 'sortOrder'>) =>
    request<Project>('/api/admin/projects', {
      method: 'POST',
      body: JSON.stringify(project)
    }),

  updateProject: (id: string, project: Omit<Project, 'id' | 'index' | 'sortOrder'>) =>
    request<Project>(`/api/admin/projects/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(project)
    }),

  deleteProject: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/projects/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    }),

  reorderProjects: (ids: string[]) =>
    request<Project[]>('/api/admin/projects/reorder', {
      method: 'PATCH',
      body: JSON.stringify({ ids })
    }),

  listSkillGroups: () => request<SkillGroup[]>('/api/admin/skills'),

  createSkillGroup: (group: Omit<SkillGroup, 'id' | 'index' | 'sortOrder'>) =>
    request<SkillGroup>('/api/admin/skills', {
      method: 'POST',
      body: JSON.stringify(group)
    }),

  updateSkillGroup: (id: string, group: Omit<SkillGroup, 'id' | 'index' | 'sortOrder'>) =>
    request<SkillGroup>(`/api/admin/skills/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(group)
    }),

  deleteSkillGroup: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/skills/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    }),

  reorderSkillGroups: (ids: string[]) =>
    request<SkillGroup[]>('/api/admin/skills/reorder', {
      method: 'PATCH',
      body: JSON.stringify({ ids })
    }),

  listPrinciples: () => request<Principle[]>('/api/admin/principles'),

  createPrinciple: (principle: Omit<Principle, 'id' | 'index' | 'sortOrder'>) =>
    request<Principle>('/api/admin/principles', {
      method: 'POST',
      body: JSON.stringify(principle)
    }),

  updatePrinciple: (id: string, principle: Omit<Principle, 'id' | 'index' | 'sortOrder'>) =>
    request<Principle>(`/api/admin/principles/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(principle)
    }),

  deletePrinciple: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/principles/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    }),

  reorderPrinciples: (ids: string[]) =>
    request<Principle[]>('/api/admin/principles/reorder', {
      method: 'PATCH',
      body: JSON.stringify({ ids })
    })
};
