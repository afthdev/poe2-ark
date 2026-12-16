import type { CharacterProfile, SessionResponse, WorkspaceUser } from '../types/poe2';

let currentCsrfToken: string | null = null;

export function setCsrfToken(token: string | null) {
  currentCsrfToken = token;
}

export function clearClientSessionMemory() {
  currentCsrfToken = null;
}

async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  { requireCsrf = false } = {},
): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (requireCsrf && currentCsrfToken) {
    headers.set('X-CSRF-Token', currentCsrfToken);
  }

  const response = await fetch(path, {
    ...options,
    headers,
    credentials: 'include',
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(typeof data?.error === 'string' ? data.error : `Request failed (${response.status})`);
  }
  return data as T;
}

export async function fetchSession(): Promise<SessionResponse> {
  const session = await apiFetch<SessionResponse>('/api/session');
  setCsrfToken(session.csrfToken ?? null);
  return session;
}

export async function startWorkspaceSession(mode: 'exile' | 'demo' = 'demo'): Promise<SessionResponse> {
  const session = await apiFetch<SessionResponse>('/api/session/start', {
    method: 'POST',
    body: JSON.stringify({ mode }),
  });
  setCsrfToken(session.csrfToken ?? null);
  return session;
}

export async function resetWorkspaceSession(): Promise<void> {
  try {
    await apiFetch<{ ok: boolean }>('/api/session/reset', { method: 'POST' }, { requireCsrf: true });
  } finally {
    clearClientSessionMemory();
  }
}

export interface CharacterMutationResponse {
  csrfToken?: string;
  user?: WorkspaceUser;
  character?: CharacterProfile;
  activeCharacterId: string | null;
  characters: CharacterProfile[];
}

export async function createCharacter(
  payload: Omit<CharacterProfile, 'id' | 'source' | 'updatedAt'>,
): Promise<CharacterMutationResponse> {
  const res = await apiFetch<CharacterMutationResponse>(
    '/api/characters',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    { requireCsrf: true },
  );
  if (res.csrfToken) setCsrfToken(res.csrfToken);
  return res;
}

export async function updateCharacter(
  characterId: string,
  patch: Partial<CharacterProfile> & { setActive?: boolean },
): Promise<CharacterMutationResponse> {
  return apiFetch<CharacterMutationResponse>(
    `/api/characters/${encodeURIComponent(characterId)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(patch),
    },
    { requireCsrf: true },
  );
}

export async function deleteCharacter(characterId: string): Promise<CharacterMutationResponse> {
  return apiFetch<CharacterMutationResponse>(
    `/api/characters/${encodeURIComponent(characterId)}`,
    {
      method: 'DELETE',
    },
    { requireCsrf: true },
  );
}

export async function importPobCharacter(
  code: string,
  options?: { name?: string; characterId?: string },
): Promise<CharacterMutationResponse> {
  const res = await apiFetch<CharacterMutationResponse>(
    '/api/characters/import-pob',
    {
      method: 'POST',
      body: JSON.stringify({
        code,
        name: options?.name,
        characterId: options?.characterId,
      }),
    },
    { requireCsrf: true },
  );
  if (res.csrfToken) setCsrfToken(res.csrfToken);
  return res;
}
