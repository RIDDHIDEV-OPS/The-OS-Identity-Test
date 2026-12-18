
import {
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";

import type { ReactNode } from "react";

import {
  supabase,
  isPasswordRecoverySession,
  clearPasswordRecoverySession,
} from "../config/supabase";

import { signOut } from "../services/auth.service";

import { AuthContext } from "./AuthContext";

import type {
  AuthState,
  AuthContextValue,
  AssuranceLevel,
} from "../types/auth.types";

// Default authentication state.
const initialState: AuthState = {
  status: "loading",
  session: null,
  user: null,
  currentLevel: null,
  nextLevel: null,
  error: null,
};

// Validate and normalize Supabase assurance levels.
function normalizeAssuranceLevel(
  level: unknown
): AssuranceLevel {
  switch (level) {
    case "aal1":
      return "aal1";

    case "aal2":
      return "aal2";

    case null:
      return null;

    default:
      throw new Error(
        "Unsupported authentication assurance level."
      );
  }
}

interface AuthProviderProps {
  children: ReactNode;
}

export default function AuthProvider({
  children,
}: AuthProviderProps) {
  const [state, setState] =
    useState<AuthState>(initialState);

  // Prevent outdated authentication checks from
  // overwriting newer authentication state.
  const requestVersion = useRef(0);

  // Track the active logout operation.
  // Concurrent logout requests reuse the same promise.
  const logoutPromise =
    useRef<Promise<void> | null>(null);

  // Track scheduled authentication refresh operations.
  const pendingRefresh =
    useRef<ReturnType<typeof setTimeout> | null>(
      null
    );

  // Cancel a scheduled authentication refresh.
  const cancelPendingRefresh = useCallback(() => {
    if (pendingRefresh.current !== null) {
      clearTimeout(pendingRefresh.current);
      pendingRefresh.current = null;
    }
  }, []);

  // Refresh and validate the current authentication state.
  const refreshAuthState = useCallback(async () => {
    // Do not refresh authentication during logout.
    if (logoutPromise.current !== null) {
      return;
    }

    const version = ++requestVersion.current;

    function commit(nextState: AuthState) {
      if (
        version === requestVersion.current &&
        logoutPromise.current === null
      ) {
        setState(nextState);
      }
    }

    commit({
      ...initialState,
      status: "loading",
    });

    try {
      // Step 1: Retrieve the current session.
      const {
        data: sessionData,
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) {
        throw sessionError;
      }

      const session = sessionData.session;

      // Step 2: Handle unauthenticated users.
      if (!session) {
        commit({
          ...initialState,
          status: "unauthenticated",
        });
        return;
      }

      // Step 3: Verify the user with Supabase Auth.
      const {
        data: userData,
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !userData.user) {
        throw new Error("User verification failed.");
      }

      const user = userData.user;

      if (user.id !== session.user.id) {
        throw new Error("Session identity mismatch.");
      }

      // Step 4: Check email verification.
      if (!user.email_confirmed_at) {
        commit({
          ...initialState,
          status: "unverified",
          session,
          user,
        });
        return;
      }

      // Step 5: Check password recovery context.
      if (isPasswordRecoverySession(user.id)) {
        commit({
          ...initialState,
          status: "recovery_required",
          session,
          user,
        });
        return;
      }

      // Step 6: Evaluate MFA assurance.
      const {
        data: assurance,
        error: assuranceError,
      } =
        await supabase.auth.mfa
          .getAuthenticatorAssuranceLevel();

      if (assuranceError || !assurance) {
        throw new Error("MFA assurance check failed.");
      }

      // Normalize SDK values into our strict types.
      const currentLevel = normalizeAssuranceLevel(
        assurance.currentLevel
      );

      const nextLevel = normalizeAssuranceLevel(
        assurance.nextLevel
      );

      if (currentLevel === null || nextLevel === null) {
        throw new Error(
          "Invalid authentication assurance."
        );
      }

      // Step 7: Require MFA when applicable.
      if (
        nextLevel === "aal2" &&
        currentLevel !== "aal2"
      ) {
        commit({
          status: "mfa_required",
          session,
          user,
          currentLevel,
          nextLevel,
          error: null,
        });
        return;
      }

      // Step 8: Authentication checks passed.
      commit({
        status: "authenticated",
        session,
        user,
        currentLevel,
        nextLevel,
        error: null,
      });

    } catch {
      commit({
        ...initialState,
        status: "error",
        error:
          "Unable to validate authentication. Please try again.",
      });
    }
  }, []);

  // Subscribe to authentication lifecycle events.
  useEffect(() => {
    let active = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (!active) return;

      // Invalidate previous authentication checks.
      requestVersion.current++;

      // Cancel previously scheduled refresh operations.
      cancelPendingRefresh();

      // Handle sign-out events.
      if (event === "SIGNED_OUT") {
        clearPasswordRecoverySession();

        // An explicit logout operation will finalize
        // its own authentication state.
        if (logoutPromise.current !== null) {
          return;
        }

        setState({
          ...initialState,
          status: "unauthenticated",
        });

        return;
      }

      // Ignore authentication refresh events
      // while an explicit logout is in progress.
      if (logoutPromise.current !== null) {
        return;
      }

      setState({
        ...initialState,
        status: "loading",
      });

      // Run asynchronous Supabase operations outside
      // the authentication event callback.
      pendingRefresh.current = setTimeout(() => {
        pendingRefresh.current = null;

        if (
          active &&
          logoutPromise.current === null
        ) {
          void refreshAuthState();
        }
      }, 0);
    });

    return () => {
      active = false;

      requestVersion.current++;

      cancelPendingRefresh();

      subscription.unsubscribe();
    };
  }, [
    refreshAuthState,
    cancelPendingRefresh,
  ]);

  // Sign out of the current central identity session.
  const logout = useCallback((): Promise<void> => {
    // Reuse an existing logout operation.
    if (logoutPromise.current !== null) {
      return logoutPromise.current;
    }

    // Invalidate all previous authentication checks.
    requestVersion.current++;

    // Cancel scheduled authentication refresh operations.
    cancelPendingRefresh();

    // Immediately block protected frontend access.
    setState({
      ...initialState,
      status: "loading",
    });

    // Defer execution until the logout promise
    // has been registered.
    const operation = Promise.resolve().then(
      async () => {
        try {
          // Use the centralized authentication service.
          const { error } = await signOut();

          if (error) {
            throw error;
          }

          // Invalidate any remaining authentication checks.
          requestVersion.current++;

          cancelPendingRefresh();

          // Clear password recovery context.
          clearPasswordRecoverySession();

          // Clear authentication state.
          setState({
            ...initialState,
            status: "unauthenticated",
          });

        } catch {
          requestVersion.current++;

          cancelPendingRefresh();

          // Block protected access if logout fails.
          setState({
            ...initialState,
            status: "error",
            error:
              "Unable to sign out. Please try again.",
          });

          throw new Error("Sign-out failed.");

        } finally {
          // Release the logout operation lock.
          logoutPromise.current = null;
        }
      }
    );

    logoutPromise.current = operation;

    return operation;
  }, [cancelPendingRefresh]);

  // Expose authentication state and operations.
  const contextValue: AuthContextValue = {
    ...state,
    refreshAuthState,
    logout,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}
