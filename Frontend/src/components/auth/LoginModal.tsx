import { Loader2, ShieldCheck, X } from "lucide-react";
import { useMemo, useState } from "react";
import { useForm, type FieldPath } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { z } from "zod";

import { LoginUseCase } from "../../core/usecases/login.usecase";
import { AuthRemoteDataSource } from "../../data/datasources/auth.datasource";
import { AuthRepositoryImpl } from "../../data/repositories/auth.repository.impl";
import { useAuth } from "../../hooks/useAuth";

const loginSchema = z.object({
  emailAddress: z.string().min(1, "Email is required.").email("Enter a valid email."),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const inputClassName =
  "mt-2 h-14 w-full rounded-full border-2 border-[#f51b75] bg-transparent px-6 text-sm text-white outline-none transition placeholder:text-slate-500 focus:ring-4 focus:ring-[#f51b75]/20";

const labelClassName = "ml-2 text-sm font-bold text-white";

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const LoginModal = ({ isOpen, onClose, onSuccess }: LoginModalProps) => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const loginUseCase = useMemo(() => {
    const datasource = new AuthRemoteDataSource();
    const repository = new AuthRepositoryImpl(datasource);

    return new LoginUseCase(repository);
  }, []);

  const {
    clearErrors,
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    setError,
    reset,
  } = useForm<LoginFormValues>({
    defaultValues: {
      emailAddress: "",
      password: "",
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null);
    clearErrors();

    const parsedValues = loginSchema.safeParse(values);

    if (!parsedValues.success) {
      parsedValues.error.issues.forEach((issue) => {
        const fieldName = issue.path[0];

        if (typeof fieldName === "string") {
          setError(fieldName as FieldPath<LoginFormValues>, {
            message: issue.message,
            type: "manual",
          });
        }
      });
      return;
    }

    try {
      const session = await loginUseCase.execute(parsedValues.data);
      login(session.user, session.accessToken, session.refreshToken);
      reset();
      onSuccess?.();
      onClose();
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "Unable to sign in. Please try again.",
      );
    }
  });

  const handleRegisterRedirect = () => {
    onClose();
    navigate("/register");
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <section className="relative w-full max-w-md overflow-hidden rounded-2xl bg-[#1e1e1e] p-8 shadow-2xl">
        {/* Geometric Triangle Accent */}
        <div className="absolute bottom-0 left-0 h-0 w-0 border-b-[100px] border-r-[100px] border-b-[#f51b75] border-r-transparent" />

        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          aria-label="Close"
        >
          <X className="h-6 w-6" />
        </button>

        <div className="relative z-10 mb-10 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#f51b75] text-white shadow-[0_0_20px_rgba(245,27,117,0.4)]">
            <ShieldCheck className="h-7 w-7" aria-hidden="true" />
          </div>
          <h2 className="mt-6 text-3xl font-bold tracking-tight text-white">
            Sign In
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Access your secure dashboard.
          </p>
        </div>

        <form className="relative z-10 space-y-6" onSubmit={onSubmit} noValidate>
          <div>
            <label className={labelClassName} htmlFor="modal-emailAddress">
              Email Address
            </label>
            <input
              id="modal-emailAddress"
              type="email"
              autoComplete="email"
              placeholder="operator@trustguard.ai"
              className={inputClassName}
              {...register("emailAddress")}
            />
            {errors.emailAddress?.message && (
              <p className="mt-2 ml-2 text-xs font-semibold text-[#f51b75]">{errors.emailAddress.message}</p>
            )}
          </div>

          <div>
            <label className={labelClassName} htmlFor="modal-password">
              Password
            </label>
            <input
              id="modal-password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              className={inputClassName}
              {...register("password")}
            />
            {errors.password?.message && (
              <p className="mt-2 ml-2 text-xs font-semibold text-[#f51b75]">{errors.password.message}</p>
            )}
          </div>

          {submitError && (
            <div className="rounded-xl border border-[#f51b75]/30 bg-[#f51b75]/10 px-4 py-3 text-sm font-semibold text-[#f51b75]">
              {submitError}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-8 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-[#f51b75] text-sm font-bold tracking-widest text-white shadow-[0_0_15px_rgba(245,27,117,0.3)] transition hover:bg-[#d41765] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting && <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />}
            {isSubmitting ? "AUTHENTICATING..." : "SIGN IN"}
          </button>
        </form>

        <div className="relative z-10 mt-8 text-center">
          <p className="text-sm font-medium text-slate-400">
            Don't have an account?{" "}
            <button
              type="button"
              onClick={handleRegisterRedirect}
              className="font-bold text-white transition hover:text-[#f51b75] hover:underline"
            >
              Create an account
            </button>
          </p>
        </div>
      </section>
    </div>
  );
};
