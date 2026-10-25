import { afterEach, expect, test, vi } from 'vitest';
import { ProfileError, ensureProfile, fetchProfile } from './profileApi';
import type { AuthPort } from './types';

function authWithToken(token: string | null): AuthPort {
  return { getAccessToken: () => Promise.resolve(token) } as AuthPort;
}

function stubFetch(status: number, body?: unknown) {
  const fetchMock = vi.fn(() =>
    Promise.resolve({
      ok: status >= 200 && status < 300,
      status,
      json: () => Promise.resolve(body),
    } as Response),
  );

  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

const profile = {
  id: '11111111-1111-4111-8111-111111111111',
  email: 'test@example.com',
  name: 'Test User',
  createdAt: '2026-01-01T00:00:00.000Z',
  active: true,
};

afterEach(() => {
  vi.unstubAllGlobals();
});

test('ensureProfile returns the created profile', async () => {
  stubFetch(200, profile);

  await expect(ensureProfile(authWithToken('token-123'))).resolves.toEqual(profile);
});

test('ensureProfile fails when there is no session', async () => {
  const fetchMock = stubFetch(200, profile);

  await expect(ensureProfile(authWithToken(null))).rejects.toThrow(ProfileError);
  expect(fetchMock).not.toHaveBeenCalled();
});

test('fetchProfile returns the profile', async () => {
  stubFetch(200, profile);

  await expect(fetchProfile(authWithToken('token-123'))).resolves.toEqual(profile);
});

test('fetchProfile returns null when there is no profile yet', async () => {
  stubFetch(404);

  await expect(fetchProfile(authWithToken('token-123'))).resolves.toBeNull();
});
