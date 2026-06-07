import { CheckCircle2, Loader2, ShieldPlus } from "lucide-react";
import { useMemo, useState } from "react";
import { useForm, type FieldPath } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";

import type { UserRole } from "../../core/domain/user.types";
import { RegisterUseCase } from "../../core/usecases/register.usecase";
import { AuthRemoteDataSource } from "../../data/datasources/auth.datasource";
import { AuthRepositoryImpl } from "../../data/repositories/auth.repository.impl";

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters.").max(80),
  email: z.string().min(1, "Email is required.").email("Enter a valid email."),
  password: z.string().min(8, "Password must be at least 8 characters.").max(128),
  role: z.enum(["USER", "ADMIN"]),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

const inputClassName =
  "mt-2 h-14 w-full rounded-full border-2 border-[#f51b75] bg-transparent px-6 text-sm text-white outline-none transition placeholder:text-slate-500 focus:ring-4 focus:ring-[#f51b75]/20";

const labelClassName = "ml-2 text-sm font-bold text-white";

export const RegisterPage = () => {
  const navigate = useNavigate();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const registerUseCase = useMemo(() => {
    const datasource = new AuthRemoteDataSource();
    const repository = new AuthRepositoryImpl(datasource);

    return new RegisterUseCase(repository);
  }, []);

  const {
    clearErrors,
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    reset,
    setError,
  } = useForm<RegisterFormValues>({
    defaultValues: {
      name: "",
      email: "",
      password: "",
      role: "USER",
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null);
    setSuccessMessage(null);
    clearErrors();

    const parsedValues = registerSchema.safeParse(values);

    if (!parsedValues.success) {
      parsedValues.error.issues.forEach((issue) => {
        const fieldName = issue.path[0];

        if (typeof fieldName === "string") {
          setError(fieldName as FieldPath<RegisterFormValues>, {
            message: issue.message,
            type: "manual",
          });
        }
      });
      return;
    }

    try {
      const result = await registerUseCase.execute({
        ...parsedValues.data,
        role: parsedValues.data.role.toUpperCase() as UserRole,
      });

      reset();
      setSuccessMessage(result.message);
      window.setTimeout(() => navigate("/login", { replace: true }), 900);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Unable to create your account. Please try again.",
      );
    }
  });

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-[#121212] py-12 px-4 sm:px-6 lg:px-8">
      <section className="relative w-full max-w-2xl overflow-hidden rounded-2xl bg-[#1e1e1e] p-8 shadow-2xl sm:p-12">
        {/* Geometric Triangle Accent */}
        <div className="absolute bottom-0 left-0 h-0 w-0 border-b-[150px] border-r-[150px] border-b-[#f51b75] border-r-transparent" />

        <div className="relative z-10 mb-10 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#f51b75] text-white shadow-[0_0_20px_rgba(245,27,117,0.4)]">
            <ShieldPlus className="h-7 w-7" aria-hidden="true" />
          </div>
          <h2 className="mt-6 text-3xl font-bold tracking-tight text-white">
            Register Identity
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Create a verified workspace operator.
          </p>
        </div>

        <form className="relative z-10 space-y-6" onSubmit={onSubmit} noValidate>
          <div>
            <label className={labelClassName} htmlFor="name">
              Full Name
            </label>
            <input
              id="name"
              type="text"
              autoComplete="name"
              placeholder="e.g. Neo"
              className={inputClassName}
              {...register("name")}
            />
            {errors.name?.message && (
              <p className="mt-2 ml-2 text-xs font-semibold text-[#f51b75]">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className={labelClassName} htmlFor="email">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="operator@trustguard.ai"
              className={inputClassName}
              {...register("email")}
            />
            {errors.email?.message && (
              <p className="mt-2 ml-2 text-xs font-semibold text-[#f51b75]">{errors.email.message}</p>
            )}
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label className={labelClassName} htmlFor="password">
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="new-password"
                placeholder="Minimum 8 characters"
                className={inputClassName}
                {...register("password")}
              />
              {errors.password?.message && (
                <p className="mt-2 ml-2 text-xs font-semibold text-[#f51b75]">{errors.password.message}</p>
              )}
            </div>

            <div>
              <label className={labelClassName} htmlFor="role">
                Clearance Level
              </label>
              <select id="role" className={`${inputClassName} cursor-pointer appearance-none [&>option]:bg-[#1e1e1e]`} {...register("role")}>
                <option value="USER">Standard Operator</option>
                <option value="ADMIN">System Administrator</option>
              </select>
              {errors.role?.message && (
                <p className="mt-2 ml-2 text-xs font-semibold text-[#f51b75]">{errors.role.message}</p>
              )}
            </div>
          </div>

          {submitError && (
            <div className="rounded-xl border border-[#f51b75]/30 bg-[#f51b75]/10 px-4 py-3 text-sm font-semibold text-[#f51b75]">
              {submitError}
            </div>
          )}

          {successMessage && (
            <div className="flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-400">
              <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none" aria-hidden="true" />
              <span>{successMessage} Allocating resources...</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-8 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-[#f51b75] text-sm font-bold tracking-widest text-white shadow-[0_0_15px_rgba(245,27,117,0.3)] transition hover:bg-[#d41765] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting && <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />}
            {isSubmitting ? "PROVISIONING..." : "REGISTER"}
          </button>
        </form>

        <div className="relative z-10 mt-8 text-center">
          <p className="text-sm font-medium text-slate-400">
            Already have an account?{" "}
            <Link className="font-bold text-white transition hover:text-[#f51b75] hover:underline" to="/login">
              Sign In
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
};
