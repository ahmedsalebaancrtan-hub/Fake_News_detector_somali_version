import {
  BarChart3,
  CreditCard,
  FileText,
  Home,
  LogIn,
  LogOut,
  MessageSquareWarning,
  Newspaper,
  ScanSearch,
  Share2,
  ShieldCheck,
  UploadCloud,
  UserCircle,
  UserPlus,
  X,
  Zap,
} from "lucide-react";
import { useMemo, useRef, useState, type ChangeEvent } from "react";
import { Link } from "react-router-dom";

import type { AnalysisResult } from "../../core/domain/analysis.types";
import { AnalyzeScreenshotUseCase } from "../../core/usecases/analyze-screenshot.usecase";
import { AnalyzeTextUseCase } from "../../core/usecases/analyze-text.usecase";
import { AnalysisRemoteDataSource } from "../../data/datasources/analysis.datasource";
import { AnalysisRepositoryImpl } from "../../data/repositories/analysis.repository.impl";
import { useAuth } from "../../hooks/useAuth";

type AnalysisMode = "text" | "screenshot";

const services = [
  {
    title: "WhatsApp Scam Detection",
    description:
      "Ogow fariimaha shakiga leh ee laguugu soo diro WhatsApp-ka, gaar ahaan kuwa ku weydiinaya macluumaadka qarsoodiga ah.",
    icon: MessageSquareWarning,
    accent: "text-violet-300",
    bg: "bg-violet-400/10",
  },
  {
    title: "Fake News Verification",
    description:
      "Xaqiiji xaqiiqada wararka lagu dhex faafiyo baraha bulshada si looga fogaado marin habaabinta.",
    icon: Newspaper,
    accent: "text-cyan-300",
    bg: "bg-cyan-400/10",
  },
  {
    title: "Financial Fraud Protection",
    description:
      "Ka ilaali lacagtaada fariimaha kugu qasbaya inaad lacag dirto ama aad gasho website-yo halis ah.",
    icon: CreditCard,
    accent: "text-amber-300",
    bg: "bg-amber-400/10",
  },
];

const footerLinks = ["How it works", "Privacy Policy", "API Docs"];

export const LandingPage = () => {
  const { isAuthenticated, logout, user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [mode, setMode] = useState<AnalysisMode>("text");
  const [message, setMessage] = useState("");
  const [screenshot, setScreenshot] = useState<File | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  const { analyzeScreenshotUseCase, analyzeTextUseCase } = useMemo(() => {
    const datasource = new AnalysisRemoteDataSource();
    const repository = new AnalysisRepositoryImpl(datasource);

    return {
      analyzeScreenshotUseCase: new AnalyzeScreenshotUseCase(repository),
      analyzeTextUseCase: new AnalyzeTextUseCase(repository),
    };
  }, []);

  const handleScreenshotChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0] ?? null;
    setScreenshot(selectedFile);

    if (selectedFile) {
      setMode("screenshot");
    }
  };

  const handleAnalyze = async () => {
    setAnalysisError(null);
    setAnalysisResult(null);

    if (!isAuthenticated) {
      setIsAuthModalOpen(true);
      return;
    }

    if (mode === "text" && !message.trim()) {
      setAnalysisError("Fadlan geli fariin ama qoraal aad rabto in la baaro.");
      return;
    }

    if (mode === "screenshot" && !screenshot) {
      setAnalysisError("Fadlan soo geli screenshot si loo baaro.");
      return;
    }

    setIsAnalyzing(true);

    try {
      const result =
        mode === "screenshot" && screenshot
          ? await analyzeScreenshotUseCase.execute(screenshot, "so")
          : await analyzeTextUseCase.execute({
              content: message.trim(),
              language: "so",
            });

      setAnalysisResult(result);
    } catch (error) {
      setAnalysisError(
        error instanceof Error
          ? error.message
          : "Baaritaanka wuu fashilmay. Fadlan mar kale isku day.",
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#07110f] text-white">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(20,255,240,0.14),transparent_32%),linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[length:auto,24px_24px,24px_24px]" />

      <div className="relative">
        <header className="sticky top-0 z-30 border-b border-cyan-300/10 bg-[#07110f]/90 backdrop-blur-xl">
          <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5">
            <Link to="/" className="inline-flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-md border border-cyan-300/30 bg-cyan-300/10 text-cyan-200 shadow-[0_0_30px_rgba(34,211,238,0.22)]">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-sm font-semibold tracking-normal text-cyan-100">
                TrustGuard AI
              </span>
            </Link>

            <div className="flex items-center gap-2">
              {isAuthenticated ? (
                <>
                  <Link
                    to={user?.role.toUpperCase() === "ADMIN" ? "/admin/dashboard" : "/dashboard"}
                    className="hidden h-10 items-center gap-2 rounded-md border border-white/10 px-4 text-sm font-medium text-slate-200 transition hover:border-cyan-300/40 hover:text-cyan-100 sm:inline-flex"
                  >
                    <UserCircle className="h-4 w-4" aria-hidden="true" />
                    Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={logout}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/10 text-slate-200 transition hover:border-red-300/40 hover:text-red-200"
                    aria-label="Logout"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="inline-flex h-10 items-center gap-2 rounded-md border border-white/10 px-4 text-sm font-medium text-slate-200 transition hover:border-cyan-300/40 hover:text-cyan-100"
                  >
                    <LogIn className="h-4 w-4" aria-hidden="true" />
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className="hidden h-10 items-center gap-2 rounded-md bg-cyan-300 px-4 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200 sm:inline-flex"
                  >
                    <UserPlus className="h-4 w-4" aria-hidden="true" />
                    Register
                  </Link>
                </>
              )}
            </div>
          </nav>
        </header>

        <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-14 lg:grid-cols-[1fr_0.86fr] lg:py-20">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/5 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-cyan-200">
              <Zap className="h-3.5 w-3.5" aria-hidden="true" />
              AI fraud defense
            </div>
            <h1 className="mt-7 max-w-4xl text-5xl font-semibold leading-[1.04] text-white sm:text-6xl lg:text-7xl">
              Protect Your Community from Scams
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
              Kaaga badbaadi bulshadaada khiyaamooyinka casriga ah. TrustGuard AI
              wuxuu isticmaalaa garaadka macmalka ah si uu u ogaado fariimaha
              been abuurka ah, fariimaha lacag doonka ah, iyo wararka aan jirin.
            </p>

            <div className="mt-8 max-w-2xl rounded-lg border border-cyan-300/20 bg-slate-950/70 p-3 shadow-[0_0_50px_rgba(8,145,178,0.14)]">
              <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
                <div className="rounded-md border border-white/10 bg-[#0a1518] p-3">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <div className="inline-flex rounded-md border border-white/10 bg-white/5 p-1">
                      <button
                        type="button"
                        onClick={() => setMode("text")}
                        className={`h-8 rounded px-3 text-xs font-semibold transition ${
                          mode === "text"
                            ? "bg-cyan-300 text-slate-950"
                            : "text-slate-300 hover:text-white"
                        }`}
                      >
                        Text
                      </button>
                      <button
                        type="button"
                        onClick={() => setMode("screenshot")}
                        className={`h-8 rounded px-3 text-xs font-semibold transition ${
                          mode === "screenshot"
                            ? "bg-cyan-300 text-slate-950"
                            : "text-slate-300 hover:text-white"
                        }`}
                      >
                        Screenshot
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex h-8 items-center gap-2 rounded-md border border-cyan-300/20 px-3 text-xs font-semibold text-cyan-100 transition hover:bg-cyan-300/10"
                    >
                      <UploadCloud className="h-3.5 w-3.5" aria-hidden="true" />
                      Upload
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={handleScreenshotChange}
                    />
                  </div>

                  {mode === "text" ? (
                    <textarea
                      value={message}
                      onChange={(event) => setMessage(event.target.value)}
                      className="min-h-32 w-full resize-none rounded-md border border-white/10 bg-slate-950/80 px-4 py-3 text-sm leading-6 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-cyan-300/50 focus:ring-4 focus:ring-cyan-300/10"
                      placeholder="Halkan ku dheji fariinta aad ka shakisan tahay..."
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex min-h-32 w-full flex-col items-center justify-center rounded-md border border-dashed border-cyan-300/30 bg-slate-950/80 px-4 py-6 text-center transition hover:border-cyan-300/60 hover:bg-cyan-300/5"
                    >
                      <UploadCloud className="h-7 w-7 text-cyan-200" aria-hidden="true" />
                      <span className="mt-3 text-sm font-medium text-slate-100">
                        {screenshot ? screenshot.name : "Upload screenshot"}
                      </span>
                      <span className="mt-1 text-xs text-slate-500">
                        PNG, JPEG, ama WEBP
                      </span>
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleAnalyze}
                  disabled={isAnalyzing}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-cyan-300 px-5 text-sm font-semibold text-slate-950 shadow-[0_0_40px_rgba(34,211,238,0.22)] transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:bg-cyan-300/50 sm:h-auto"
                >
                  <ScanSearch
                    className={`h-4 w-4 ${isAnalyzing ? "animate-spin" : ""}`}
                    aria-hidden="true"
                  />
                  {isAnalyzing ? "Analyzing" : "Analyze Message"}
                </button>
              </div>

              {analysisError && (
                <p className="mt-3 rounded-md border border-red-300/20 bg-red-500/10 px-3 py-2 text-sm text-red-200">
                  {analysisError}
                </p>
              )}

              {analysisResult && (
                <div className="mt-3 rounded-md border border-cyan-300/20 bg-cyan-300/5 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-cyan-100">
                      Verdict: {analysisResult.status}
                    </p>
                    <span className="rounded-full border border-cyan-300/30 px-3 py-1 text-xs font-semibold text-cyan-100">
                      Risk {analysisResult.risk_score}%
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-300">
                    {analysisResult.explanation}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="relative mx-auto aspect-square w-full max-w-md rounded-lg border border-cyan-300/20 bg-slate-950/70 p-8 shadow-[0_0_80px_rgba(34,211,238,0.14)]">
            <div className="absolute inset-6 rounded-lg border border-cyan-300/10" />
            <div className="relative flex h-full items-center justify-center">
              <div className="flex h-48 w-48 items-center justify-center rounded-[2rem] border border-cyan-300/40 bg-cyan-300/5 shadow-[0_0_70px_rgba(34,211,238,0.18)]">
                <ShieldCheck className="h-28 w-28 text-cyan-200" strokeWidth={1.4} />
              </div>
              <div className="absolute h-28 w-1 rounded-full bg-cyan-300 shadow-[0_0_28px_rgba(34,211,238,0.9)]" />
              <div className="absolute h-1 w-28 rounded-full bg-cyan-300 shadow-[0_0_28px_rgba(34,211,238,0.9)]" />
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-12">
          <div className="mb-7 flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold text-white">Adeegyada aan bixino</h2>
              <div className="mt-3 h-1 w-24 rounded-full bg-cyan-300" />
            </div>
            <Link
              to="/community/scams"
              className="hidden text-sm font-semibold text-cyan-200 transition hover:text-cyan-100 sm:inline"
            >
              View reports
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {services.map((service) => {
              const Icon = service.icon;

              return (
                <article
                  key={service.title}
                  className="rounded-lg border border-cyan-300/12 bg-slate-950/70 p-5 transition hover:border-cyan-300/35 hover:bg-slate-950"
                >
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-md ${service.bg} ${service.accent}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 text-base font-semibold text-white">{service.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-400">{service.description}</p>
                  <button
                    type="button"
                    className="mt-5 text-sm font-semibold text-cyan-200 transition hover:text-cyan-100"
                  >
                    Baro wax badan
                  </button>
                </article>
              );
            })}
          </div>
        </section>

        <section className="mx-auto grid max-w-7xl gap-6 px-5 py-12 lg:grid-cols-[1fr_0.85fr]">
          <div className="rounded-lg border border-cyan-300/12 bg-slate-950/70 p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold text-white">Xogta Waqtiga dhabta ah</h2>
                <p className="mt-2 text-sm leading-6 text-slate-400">
                  Fariimaha la baaray maanta iyo heerka digniinta bulshada.
                </p>
              </div>
              <BarChart3 className="h-8 w-8 text-cyan-200" aria-hidden="true" />
            </div>

            <div className="mt-6 grid gap-3">
              <Metric label="Reports scanned" value="12,482" />
              <Metric label="High-risk blocked" value="843" />
              <Metric label="Detection accuracy" value="99.8%" />
            </div>
          </div>

          <div className="rounded-lg border border-cyan-300/12 bg-slate-950/70 p-6">
            <div className="mx-auto flex h-48 w-48 items-center justify-center rounded-full bg-[conic-gradient(#22d3ee_0deg,#22d3ee_302deg,rgba(255,255,255,0.08)_302deg)] p-3">
              <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-[#07110f]">
                <span className="text-4xl font-semibold text-white">84%</span>
                <span className="mt-1 text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                  Risk level
                </span>
              </div>
            </div>
            <p className="mx-auto mt-6 max-w-sm text-center text-sm italic leading-6 text-slate-400">
              System-ku wuxuu hadda ku jiraa heer feejignaan sare sababtoo ah
              kororka farriimaha shakiga leh.
            </p>
          </div>
        </section>

        <footer className="border-t border-cyan-300/10 bg-black/20 px-5 py-10">
          <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-[1.2fr_0.8fr_0.8fr]">
            <div>
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-cyan-100">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                TrustGuard AI
              </div>
              <p className="mt-4 max-w-md text-sm leading-6 text-slate-400">
                Hoggaaminta amniga dhijitaalka ah ee bulshada Soomaaliyeed.
                Waxaan dhisayaa mustaqbal ka caagan khiyaamooyinka internet-ka.
              </p>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-300">
                Links
              </h3>
              <div className="mt-4 grid gap-3">
                {footerLinks.map((link) => (
                  <a key={link} href="#" className="text-sm text-slate-400 hover:text-cyan-100">
                    {link}
                  </a>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-300">
                Connect
              </h3>
              <div className="mt-4 flex gap-3">
                <a
                  href="#"
                  className="flex h-9 w-9 items-center justify-center rounded-md border border-white/10 text-slate-300 hover:border-cyan-300/40 hover:text-cyan-100"
                  aria-label="Profile"
                >
                  <UserCircle className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href="#"
                  className="flex h-9 w-9 items-center justify-center rounded-md border border-white/10 text-slate-300 hover:border-cyan-300/40 hover:text-cyan-100"
                  aria-label="Share"
                >
                  <Share2 className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
          <p className="mx-auto mt-8 max-w-7xl text-xs text-slate-500">
            © 2026 TrustGuard AI. Dhamaan xuquuqaha way dhowrsan yihiin.
          </p>
        </footer>

        <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-cyan-300/10 bg-[#07110f]/95 px-4 py-2 backdrop-blur-xl md:hidden">
          <div className="mx-auto grid max-w-md grid-cols-4 gap-2">
            <MobileNavItem icon={Home} label="Home" active />
            <MobileNavItem icon={FileText} label="Reports" />
            <MobileNavItem icon={BarChart3} label="Stats" />
            <MobileNavItem icon={UserCircle} label="Profile" />
          </div>
        </nav>
      </div>

      {isAuthModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-5 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-lg border border-cyan-300/20 bg-[#07110f] p-6 shadow-[0_0_90px_rgba(34,211,238,0.18)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-cyan-200">
                  Auth required
                </p>
                <h2 className="mt-3 text-2xl font-semibold text-white">
                  Sign in before analysis
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsAuthModalOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-md border border-white/10 text-slate-300 transition hover:border-cyan-300/40 hover:text-white"
                aria-label="Close auth modal"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-4 text-sm leading-6 text-slate-400">
              Fariinta waa la diyaariyay, laakiin baaritaanka AI-ga wuxuu u baahan
              yahay akoon si taariikhda, digniinaha, iyo token-kaaga loo ilaaliyo.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <Link
                to="/login"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-cyan-300 px-4 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                Login
              </Link>
              <Link
                to="/register"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-cyan-300/25 px-4 text-sm font-semibold text-cyan-100 transition hover:bg-cyan-300/10"
              >
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                Register
              </Link>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

const Metric = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-center justify-between rounded-md border border-white/10 bg-white/[0.03] px-4 py-3">
    <span className="text-sm text-slate-400">{label}</span>
    <span className="text-sm font-semibold text-cyan-200">{value}</span>
  </div>
);

const MobileNavItem = ({
  active = false,
  icon: Icon,
  label,
}: {
  active?: boolean;
  icon: typeof Home;
  label: string;
}) => (
  <button
    type="button"
    className={`flex flex-col items-center justify-center gap-1 rounded-md px-2 py-1.5 text-xs transition ${
      active ? "bg-cyan-300/10 text-cyan-200" : "text-slate-400 hover:text-cyan-100"
    }`}
  >
    <Icon className="h-4 w-4" aria-hidden="true" />
    {label}
  </button>
);
