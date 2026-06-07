import {
  ClipboardCheck,
  FileWarning,
  LogOut,
  ShieldCheck,
  ShieldPlus,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";

const adminStats = [
  { label: "Pending reports", value: "32", icon: FileWarning },
  { label: "Reviewed today", value: "18", icon: ClipboardCheck },
  { label: "Active users", value: "1,284", icon: Users },
];

export const AdminDashboardPage = () => {
  const { logout, user } = useAuth();

  return (
    <main className="min-h-screen bg-[#07110f] text-white">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_70%_0%,rgba(34,211,238,0.14),transparent_34%),linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[length:auto,24px_24px,24px_24px]" />

      <div className="relative">
        <header className="border-b border-cyan-300/10 bg-[#07110f]/90 backdrop-blur-xl">
          <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5">
            <Link to="/" className="inline-flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-md border border-cyan-300/30 bg-cyan-300/10 text-cyan-200">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-sm font-semibold text-cyan-100">
                TrustGuard AI Admin
              </span>
            </Link>
            <button
              type="button"
              onClick={logout}
              className="inline-flex h-10 items-center gap-2 rounded-md border border-white/10 px-4 text-sm font-medium text-slate-200 transition hover:border-red-300/40 hover:text-red-200"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Logout
            </button>
          </nav>
        </header>

        <section className="mx-auto max-w-7xl px-5 py-10">
          <div className="rounded-lg border border-cyan-300/12 bg-slate-950/70 p-6">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cyan-200">
                  Admin review panel
                </p>
                <h1 className="mt-4 text-4xl font-semibold leading-tight sm:text-5xl">
                  Review scam reports with precision.
                </h1>
                <p className="mt-4 max-w-2xl text-base leading-7 text-slate-400">
                  Welcome, {user?.name ?? "administrator"}. Triage pending reports,
                  monitor platform risk, and keep public scam intelligence clean.
                </p>
              </div>
              <div className="flex h-20 w-20 items-center justify-center rounded-lg border border-cyan-300/20 bg-cyan-300/10 text-cyan-200">
                <ShieldPlus className="h-10 w-10" aria-hidden="true" />
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {adminStats.map((stat) => {
              const Icon = stat.icon;

              return (
                <article
                  key={stat.label}
                  className="rounded-lg border border-cyan-300/12 bg-slate-950/70 p-5"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm text-slate-400">{stat.label}</p>
                      <p className="mt-2 text-3xl font-semibold text-white">
                        {stat.value}
                      </p>
                    </div>
                    <div className="flex h-11 w-11 items-center justify-center rounded-md bg-cyan-300/10 text-cyan-200">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <section className="mt-6 rounded-lg border border-cyan-300/12 bg-slate-950/70 p-6">
            <h2 className="text-xl font-semibold text-white">Pending review queue</h2>
            <div className="mt-5 grid gap-3">
              {["Fake investment group", "Impersonation report", "Suspicious news post"].map(
                (item) => (
                  <div
                    key={item}
                    className="flex items-center justify-between gap-4 rounded-md border border-white/10 bg-white/[0.03] p-4"
                  >
                    <span className="font-medium text-white">{item}</span>
                    <span className="rounded-full border border-amber-300/20 bg-amber-300/10 px-3 py-1 text-xs font-semibold text-amber-100">
                      Needs review
                    </span>
                  </div>
                ),
              )}
            </div>
          </section>
        </section>
      </div>
    </main>
  );
};
