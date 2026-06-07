import type {
  AuthRepository,
  AuthSession,
  LoginCredentials,
} from "../repositories/auth.repository";

export class LoginUseCase {
  constructor(private readonly authRepository: AuthRepository) {}

  execute(credentials: LoginCredentials): Promise<AuthSession> {
    return this.authRepository.login(credentials);
  }
}
