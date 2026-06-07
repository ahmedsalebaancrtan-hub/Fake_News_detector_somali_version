import axios from "axios";

import type { User, UserRole } from "../../core/domain/user.types";
import type {
  AuthSession,
  LoginCredentials,
  RegisterResult,
  RegisterUserPayload,
} from "../../core/repositories/auth.repository";
import { apiClient } from "./apiClient";

interface BackendUser {
  id?: number;
  ID?: number;
  name?: string;
  Name?: string;
  email?: string;
  Email?: string;
  role?: string;
  Role?: string;
}

interface LoginResponsePayload {
  user?: BackendUser;
  User?: BackendUser;
  accessToken?: string;
  Access_token?: string;
  refreshToken?: string;
  Refresh_token?: string;
}

interface LoginEnvelope extends LoginResponsePayload {
  data?: LoginResponsePayload;
  message?: string;
  messege?: string;
}

interface RegisterEnvelope {
  is_success?: boolean;
  isSuccess?: boolean;
  message?: string;
}

const normalizeRole = (role: string): UserRole => {
  const normalizedRole = role.toUpperCase();

  if (normalizedRole === "ADMIN" || normalizedRole === "USER") {
    return normalizedRole;
  }

  throw new Error("The server returned an unsupported user role.");
};

const mapBackendUser = (backendUser?: BackendUser): User => {
  if (!backendUser) {
    throw new Error("The server did not return a user profile.");
  }

  const id = backendUser.id ?? backendUser.ID;
  const name = backendUser.name ?? backendUser.Name;
  const email = backendUser.email ?? backendUser.Email;
  const role = backendUser.role ?? backendUser.Role;

  if (
    typeof id !== "number" ||
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof role !== "string"
  ) {
    throw new Error("The server returned an invalid user profile.");
  }

  return {
    id,
    name,
    email,
    role: normalizeRole(role),
  };
};

const getErrorMessage = (error: unknown, fallback: string): string => {
  if (error instanceof Error && !axios.isAxiosError(error)) {
    return error.message;
  }

  if (!axios.isAxiosError(error)) {
    return fallback;
  }

  const responseData = error.response?.data as
    | { message?: string; messege?: string; error?: string }
    | undefined;

  return responseData?.message ?? responseData?.messege ?? responseData?.error ?? fallback;
};

export class AuthRemoteDataSource {
  async login(credentials: LoginCredentials): Promise<AuthSession> {
    try {
      const response = await apiClient.post<LoginEnvelope>("/users/Login", {
        emailAddress: credentials.emailAddress,
        emailaddress: credentials.emailAddress,
        password: credentials.password,
      });

      const payload = response.data.data ?? response.data;
      const accessToken = payload.accessToken ?? payload.Access_token;
      const refreshToken = payload.refreshToken ?? payload.Refresh_token;
      const user = mapBackendUser(payload.user ?? payload.User);

      if (!accessToken || !refreshToken) {
        throw new Error("The server did not return authentication tokens.");
      }

      return {
        user,
        accessToken,
        refreshToken,
      };
    } catch (error) {
      throw new Error(getErrorMessage(error, "Unable to sign in. Please try again."));
    }
  }

  async register(payload: RegisterUserPayload): Promise<RegisterResult> {
    try {
      const response = await apiClient.post<RegisterEnvelope>("/users/create", payload);

      return {
        isSuccess: response.data.is_success ?? response.data.isSuccess ?? true,
        message: response.data.message ?? "Account created successfully.",
      };
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Unable to create your account. Please try again."),
      );
    }
  }
}
