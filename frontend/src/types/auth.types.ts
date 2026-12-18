
import type { Session, User } from "@supabase/supabase-js";

// Authentication lifecycle states
export type AuthStatus =
  | "loading"
  | "unauthenticated"
  | "unverified"
  | "recovery_required"
  | "mfa_required"
  | "authenticated"
  | "error";

// Authentication assurance levels
export type AssuranceLevel =
  | "aal1"
  | "aal2"
  | null;

// Central authentication state
export interface AuthState {
  status: AuthStatus;

  session: Session | null;

  user: User | null;

  currentLevel: AssuranceLevel;

  nextLevel: AssuranceLevel;

  error: string | null;
}

// Authentication context contract
export interface AuthContextValue extends AuthState {
  refreshAuthState: () => Promise<void>;

  logout: () => Promise<void>;
}
