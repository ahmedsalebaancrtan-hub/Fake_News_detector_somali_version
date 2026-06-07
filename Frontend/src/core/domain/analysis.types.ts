export interface AnalysisResult {
  risk_score: number;
  status: "SAFE" | "WARNING" | "DANGEROUS" | string;
  confidence_score: number;
  indicators: string[];
  explanation: string;
}

export interface TextAnalysisPayload {
  content: string;
  language: "en" | "so";
}
