import type { AuthPort } from './types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000';

export type Profile = {
  id: string;
  email: string;
  name: string;
  createdAt: string;
  active: boolean;
};

export class ProfileError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ProfileError';
  }
}

// Safe to call repeatedly. Called on sign-in too, which is what repairs a
// sign-up whose profile call never landed.
export async function ensureProfile(auth: AuthPort, name?: string): Promise<Profile> {
  const token = await auth.getAccessToken();
  if (!token) {
    throw new ProfileError('Not signed in.');
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/profile`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(name ? { name } : {}),
    });
  } catch {
    throw new ProfileError('Could not reach the server to set up your profile.');
  }

  if (!response.ok) {
    const detail = await response
      .json()
      .then((body: { error?: string }) => body.error)
      .catch(() => undefined);
    throw new ProfileError(detail ?? `Profile setup failed (${response.status}).`);
  }

  return (await response.json()) as Profile;
}

export async function fetchProfile(auth: AuthPort): Promise<Profile | null> {
  const token = await auth.getAccessToken();
  if (!token) return null;

  const response = await fetch(`${API_BASE_URL}/api/profile`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (response.status === 404) return null;
  if (!response.ok) throw new ProfileError(`Could not load profile (${response.status}).`);

  return (await response.json()) as Profile;
}
