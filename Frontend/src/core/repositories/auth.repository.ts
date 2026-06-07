import type { User, UserRole } from "../domain/user.types";

export interface LoginCredentials {
  emailAddress: string;
  password: string;
}

export interface RegisterUserPayload {
  name: string;
  email: string;
  role: UserRole;
  password: string;
}

export interface AuthSession {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface RegisterResult {
  isSuccess: boolean;
  message: string;
}

export interface AuthRepository {
  login(credentials: LoginCredentials): Promise<AuthSession>;
  register(payload: RegisterUserPayload): Promise<RegisterResult>;
}
