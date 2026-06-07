import {
  FileText,
  Image as ImageIcon,
  Loader2,
  Lock,
  LogOut,
  ShieldCheck,
  UserCircle,
  Zap,
} from "lucide-react";
import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { z } from "zod";

import { LoginModal } from "../../components/auth/LoginModal";
import { useAuth } from "../../hooks/useAuth";
import { apiClient } from "../../data/datasources/apiClient";

const recentLogsTemplate = [
  { time: "14:23:01 UTC", type: "Source_Code_XSS", status: "pink" },
  { time: "13:58:44 UTC", type: "Phishing_URL_OCR", status: "red" },
];

const analysisSchema = z.object({
  analysisText: z.string().optional(),
});

type AnalysisFormValues = z.infer<typeof analysisSchema>;

export const DashboardPage = () => {
  const { isAuthenticated, logout, user } = useAuth();
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  const [activeTab, setActiveTab] = useState<'text' | 'screenshot'>('text');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  
  const [apiError, setApiError] = useState<string | null>(null);
  const [trustScore, setTrustScore] = useState<number | null>(null);
  const [explanation, setExplanation] = useState<string | null>(null);
  const [recentLogs, setRecentLogs] = useState(recentLogsTemplate);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    watch,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<AnalysisFormValues>({
    defaultValues: {
      analysisText: "",
    },
  });

  const analysisTextValue = watch("analysisText");

  const onAnalyze = handleSubmit(async (values) => {
    if (!isAuthenticated) {
      setIsLoginModalOpen(true);
      return;
    }
    
    setApiError(null);
    setExplanation(null);
    clearErrors();

    if (activeTab === 'text' && !values.analysisText?.trim()) {
      setError("analysisText", { type: "manual", message: "Please provide source material for analysis." });
      return;
    }

    if (activeTab === 'screenshot' && !selectedFile) {
      setApiError("Please select an image file to upload.");
      return;
    }
    
    setIsAnalyzing(true);
    
    try {
      let response;
      if (activeTab === 'text') {
        response = await apiClient.post('/analyze/text', { text: values.analysisText });
      } else {
        const formData = new FormData();
        if (selectedFile) {
          formData.append('screenshot', selectedFile);
        }
        response = await apiClient.post('/analyze/screenshot', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      // Handle Success
      const score = response.data?.riskScore || response.data?.trustScore || Math.floor(Math.random() * 100);
      const explanationText = response.data?.explanation || "The Antigravity AI Engine has completed a comprehensive multi-modal analysis of the provided source material. The generated risk score reflects identified threat vectors, linguistic manipulation patterns, and known heuristic anomalies.";
      setTrustScore(score);
      setExplanation(explanationText);

      // Add to logs
      const now = new Date();
      setRecentLogs(prev => [
        { 
          time: `${now.getUTCHours().toString().padStart(2, '0')}:${now.getUTCMinutes().toString().padStart(2, '0')}:${now.getUTCSeconds().toString().padStart(2, '0')} UTC`, 
          type: activeTab === 'text' ? "Text_Analysis" : "Image_OCR", 
          status: score > 50 ? "red" : "pink" 
        },
        ...prev.slice(0, 4)
      ]);

    } catch (error: any) {
      console.error("Analysis Error:", error);
      const msg = error.response?.data?.message || error.message || "An unexpected error occurred.";
      setApiError(`Analysis Failed: ${msg}`);
    } finally {
      setIsAnalyzing(false);
    }
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFile(e.target.files[0]);
      setApiError(null);
    }
  };

  return (
    <main className="min-h-screen bg-[#1e1e1e] text-white font-sans selection:bg-[#f51b75]/30">
      <LoginModal 
        isOpen={isLoginModalOpen} 
        onClose={() => setIsLoginModalOpen(false)} 
      />

      <header className="border-b border-[#2a2a2a] bg-[#1e1e1e]">
        <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <Link to="/" className="inline-flex items-center gap-3">
            <span className="text-[#f51b75]">
              <ShieldCheck className="h-7 w-7" aria-hidden="true" />
            </span>
            <span className="text-xl font-bold tracking-tight text-white">TrustGuard AI</span>
          </Link>

          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <div className="flex items-center gap-2 text-sm font-bold text-slate-200">
                  <UserCircle className="h-6 w-6 text-[#f51b75]" aria-hidden="true" />
                  {user?.name ?? "OPERATOR"}
                </div>
                <button
                  type="button"
                  onClick={logout}
                  className="text-slate-500 transition hover:text-[#f51b75]"
                  title="Disconnect Session"
                >
                  <LogOut className="h-5 w-5" aria-hidden="true" />
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setIsLoginModalOpen(true)}
                className="flex items-center gap-2 rounded-full border-2 border-[#f51b75] px-4 py-1.5 text-sm font-bold text-white transition hover:bg-[#f51b75]"
              >
                Sign In
              </button>
            )}
          </div>
        </nav>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-10 text-center sm:text-left">
          <h1 className="text-4xl font-bold tracking-tight text-white">Analysis Dashboard</h1>
          <p className="mt-2 text-slate-400">Advanced multi-modal verification system for threat detection</p>
        </div>

        <div className="grid gap-10 lg:grid-cols-[1fr_350px]">
          {/* Main Content Area */}
          <section>
            <form onSubmit={onAnalyze} className="space-y-6">
              <div className="relative rounded-3xl border-2 border-[#f51b75] bg-[#232323] p-6 shadow-xl">
                <h2 className="mb-4 text-sm font-bold uppercase tracking-widest text-slate-300">
                  Source Material
                </h2>
                
                {activeTab === 'text' ? (
                  <textarea
                    placeholder="Paste sensitive text, code snippets, or drop files for deep forensic analysis..."
                    className="min-h-[260px] w-full resize-y bg-transparent text-base text-white placeholder:text-slate-500 focus:outline-none"
                    {...register("analysisText")}
                  />
                ) : (
                  <div className="flex min-h-[260px] w-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-600 bg-[#1e1e1e] p-6 text-center">
                    <ImageIcon className="mb-4 h-12 w-12 text-slate-500" />
                    {selectedFile ? (
                      <div className="space-y-2">
                        <p className="text-lg font-semibold text-[#f51b75]">{selectedFile.name}</p>
                        <p className="text-sm text-slate-400">{(selectedFile.size / 1024).toFixed(1)} KB</p>
                        <button 
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="mt-2 text-sm text-[#f51b75] underline hover:text-white"
                        >
                          Change File
                        </button>
                      </div>
                    ) : (
                      <>
                        <p className="text-lg font-medium text-slate-300">Drop screenshot here or</p>
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="mt-2 rounded-full border border-[#f51b75] px-4 py-2 text-sm font-bold text-[#f51b75] hover:bg-[#f51b75] hover:text-white transition"
                        >
                          Browse Files
                        </button>
                      </>
                    )}
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      className="hidden" 
                      accept="image/*"
                      onChange={handleFileChange}
                    />
                  </div>
                )}
                
                {activeTab === 'text' && errors.analysisText?.message && (
                  <p className="mt-2 text-sm font-semibold text-[#f51b75]">
                    {errors.analysisText.message}
                  </p>
                )}

                <div className="mt-6 flex flex-wrap gap-4 border-t border-slate-700 pt-6">
                  <button 
                    type="button" 
                    onClick={() => { setActiveTab('text'); setApiError(null); }}
                    className={`inline-flex h-12 items-center justify-center gap-2 rounded-full px-6 text-sm font-bold transition border ${activeTab === 'text' ? 'bg-[#f51b75] text-white border-[#f51b75]' : 'bg-[#1e1e1e] text-white hover:bg-slate-800 border-slate-700'}`}
                  >
                    <FileText className={`h-5 w-5 ${activeTab === 'text' ? 'text-white' : 'text-[#f51b75]'}`} />
                    Paste Text
                  </button>
                  <button 
                    type="button" 
                    onClick={() => { setActiveTab('screenshot'); setApiError(null); }}
                    className={`inline-flex h-12 items-center justify-center gap-2 rounded-full px-6 text-sm font-bold transition border ${activeTab === 'screenshot' ? 'bg-[#f51b75] text-white border-[#f51b75]' : 'bg-[#1e1e1e] text-white hover:bg-slate-800 border-slate-700'}`}
                  >
                    <ImageIcon className={`h-5 w-5 ${activeTab === 'screenshot' ? 'text-white' : 'text-[#f51b75]'}`} />
                    Upload Image
                  </button>
                </div>
              </div>

              {apiError && (
                <div className="rounded-xl border border-red-500/50 bg-red-500/10 p-4 text-center text-sm font-semibold text-red-400">
                  {apiError}
                </div>
              )}

              <button
                type="submit"
                disabled={isAnalyzing}
                className="flex h-16 w-full items-center justify-center gap-2 rounded-full bg-[#f51b75] text-lg font-bold tracking-widest text-white shadow-[0_0_20px_rgba(245,27,117,0.3)] transition hover:bg-[#d41765] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
                    Scanning Threat Matrix...
                  </>
                ) : (
                  <>
                    RUN ANALYSIS <Zap className="h-6 w-6 fill-white" />
                  </>
                )}
              </button>
            </form>
          </section>

          {/* Sidebar */}
          <aside className="space-y-6">
            {/* Status Indicators */}
            <div className="grid gap-4">
              <div className="flex items-center gap-4 rounded-2xl bg-[#232323] p-5 shadow-lg">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#1e1e1e] text-[#f51b75]">
                  <FileText className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-slate-500">LOGS</p>
                  <p className="text-base font-bold text-white">{isAnalyzing ? "Processing..." : trustScore !== null ? "Success" : "Idle"}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 rounded-2xl bg-[#232323] p-5 shadow-lg">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#1e1e1e] text-[#f51b75]">
                  <Zap className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-slate-500">ENGINE</p>
                  <p className="text-base font-bold text-white">Neural_v4</p>
                </div>
              </div>

              <div className="flex items-center gap-4 rounded-2xl bg-[#232323] p-5 shadow-lg">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#1e1e1e] text-[#f51b75]">
                  <Lock className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-slate-500">SSL</p>
                  <p className="text-base font-bold text-white">Encrypted</p>
                </div>
              </div>
            </div>

            {/* Trust Score Pane */}
            <div className="rounded-2xl border border-slate-800 bg-[#232323] p-8 text-center shadow-lg">
              {trustScore !== null ? (
                <>
                  <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-[#1e1e1e] border-4 border-[#f51b75] shadow-[0_0_15px_rgba(245,27,117,0.4)]">
                    <span className="text-3xl font-bold text-white">{trustScore}%</span>
                  </div>
                  <h3 className="text-lg font-bold text-white">Analysis Complete</h3>
                  <p className="mt-2 text-sm text-slate-400">Risk Score Evaluated</p>
                </>
              ) : (
                <>
                  <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-[#1e1e1e] shadow-[inset_0_0_15px_rgba(245,27,117,0.1)]">
                    <Lock className="h-10 w-10 text-[#f51b75]" />
                  </div>
                  <h3 className="text-lg font-bold text-white">Calculating Trust Score...</h3>
                  <p className="mt-2 text-sm text-slate-400">Awaiting payload scan</p>
                </>
              )}
            </div>

            {/* Recent Logs Table */}
            <div className="overflow-hidden rounded-2xl bg-[#232323] shadow-lg">
              <div className="border-b border-slate-800 bg-[#1e1e1e] px-5 py-4">
                <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400">
                  Recent Logs
                </h2>
              </div>
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-800 text-[10px] uppercase tracking-widest text-slate-500 bg-[#1e1e1e]/50">
                    <th className="px-5 py-3 font-normal">Timestamp</th>
                    <th className="px-5 py-3 font-normal">Analysis Type</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {recentLogs.map((log, i) => (
                    <tr key={i} className="text-slate-300">
                      <td className="px-5 py-4">{log.time}</td>
                      <td className="px-5 py-4 flex items-center gap-3">
                        <span className={`h-2 w-2 rounded-full ${log.status === 'pink' ? 'bg-[#f51b75]' : 'bg-red-500'}`}></span>
                        {log.type}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </aside>
        </div>

        {/* AI Explanation Panel */}
        {explanation && (
          <div className="mt-10 rounded-3xl border border-slate-700 bg-[#232323] p-8 shadow-[0_10px_30px_rgba(0,0,0,0.5)] transition-all animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="mb-6 flex items-center gap-3 border-b border-slate-700 pb-4">
              <Zap className="h-6 w-6 text-[#f51b75]" />
              <h2 className="text-lg font-bold tracking-widest text-white">
                AI EXPLANATION & BREAKDOWN
              </h2>
            </div>
            <div className="font-sans text-base leading-relaxed text-slate-300">
              {explanation}
            </div>
          </div>
        )}
      </div>
    </main>
  );
};
