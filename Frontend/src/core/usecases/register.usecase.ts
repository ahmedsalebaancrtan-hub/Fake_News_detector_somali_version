import type {
  AuthRepository,
  RegisterResult,
  RegisterUserPayload,
} from "../repositories/auth.repository";

export class RegisterUseCase {
  constructor(private readonly authRepository: AuthRepository) {}

  execute(payload: RegisterUserPayload): Promise<RegisterResult> {
    return this.authRepository.register(payload);
  }
}
