import type {
  AuthRepository,
  AuthSession,
  LoginCredentials,
  RegisterResult,
  RegisterUserPayload,
} from "../../core/repositories/auth.repository";
import { AuthRemoteDataSource } from "../datasources/auth.datasource";

export class AuthRepositoryImpl implements AuthRepository {
  constructor(private readonly authRemoteDataSource: AuthRemoteDataSource) {}

  login(credentials: LoginCredentials): Promise<AuthSession> {
    return this.authRemoteDataSource.login(credentials);
  }

  register(payload: RegisterUserPayload): Promise<RegisterResult> {
    return this.authRemoteDataSource.register(payload);
  }
}
