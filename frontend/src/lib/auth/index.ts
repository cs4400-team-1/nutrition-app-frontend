export { supabaseAuthAdapter as auth } from './supabaseAuthAdapter';
export { ensureProfile, fetchProfile, ProfileError, type Profile } from './profileApi';
export { AuthError, type AuthErrorCode, type AuthPort, type AuthUser, type SignUpOutcome } from './types';
export { AuthProvider, useAuth } from './AuthContext';
export { default as RequireAuth } from './RequireAuth';
