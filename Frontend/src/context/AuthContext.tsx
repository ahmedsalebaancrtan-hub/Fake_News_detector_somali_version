import {
  createContext,
  useCallback,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { AUTH_TOKEN_STORAGE_KEY } from "../data/datasources/apiClient";
import type { AuthState, User, UserRole } from "../core/domain/user.types";

const REFRESH_TOKEN_STORAGE_KEY = "refresh_token";
const AUTH_USER_STORAGE_KEY = "auth_user";

interface AuthContextValue extends AuthState {
  login: (user: User, accessToken: string, refreshToken: string) => void;
  logout: () => void;
}

interface AuthProviderProps {
  children: ReactNode;
}

const initialAuthState: AuthState = {
  user: null,
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,
};

const normalizeRole = (role: string): UserRole | null => {
  const normalizedRole = role.toUpperCase();

  if (normalizedRole === "ADMIN" || normalizedRole === "USER") {
    return normalizedRole;
  }

  return null;
};

const parseStoredUser = (storedUser: string | null): User | null => {
  if (!storedUser) {
    return null;
  }

  try {
    const parsedUser = JSON.parse(storedUser) as Partial<User>;

    if (
      typeof parsedUser.id !== "number" ||
      typeof parsedUser.name !== "string" ||
      typeof parsedUser.email !== "string" ||
      typeof parsedUser.role !== "string"
    ) {
      return null;
    }

    const role = normalizeRole(parsedUser.role);

    if (!role) {
      return null;
    }

    return {
      id: parsedUser.id,
      name: parsedUser.name,
      email: parsedUser.email,
      role,
    };
  } catch {
    return null;
  }
};

const getInitialAuthState = (): AuthState => {
  if (typeof window === "undefined") {
    return initialAuthState;
  }

  const accessToken = window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
  const refreshToken = window.localStorage.getItem(REFRESH_TOKEN_STORAGE_KEY);
  const user = parseStoredUser(window.localStorage.getItem(AUTH_USER_STORAGE_KEY));
  const isAuthenticated = Boolean(accessToken && refreshToken && user);

  return {
    user: isAuthenticated ? user : null,
    accessToken: isAuthenticated ? accessToken : null,
    refreshToken: isAuthenticated ? refreshToken : null,
    isAuthenticated,
  };
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [authState, setAuthState] = useState<AuthState>(getInitialAuthState);

  const login = useCallback(
    (user: User, accessToken: string, refreshToken: string) => {
      const normalizedUser: User = {
        ...user,
        role: user.role.toUpperCase() as UserRole,
      };

      window.localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, accessToken);
      window.localStorage.setItem(REFRESH_TOKEN_STORAGE_KEY, refreshToken);
      window.localStorage.setItem(
        AUTH_USER_STORAGE_KEY,
        JSON.stringify(normalizedUser),
      );

      setAuthState({
        user: normalizedUser,
        accessToken,
        refreshToken,
        isAuthenticated: true,
      });
    },
    [],
  );

  const logout = useCallback(() => {
    window.localStorage.clear();
    setAuthState(initialAuthState);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      ...authState,
      login,
      logout,
    }),
    [authState, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export { AUTH_USER_STORAGE_KEY, REFRESH_TOKEN_STORAGE_KEY };
