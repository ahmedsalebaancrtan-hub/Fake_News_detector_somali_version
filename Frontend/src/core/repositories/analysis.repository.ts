import type {
  AnalysisResult,
  TextAnalysisPayload,
} from "../domain/analysis.types";

export interface AnalysisRepository {
  analyzeText(payload: TextAnalysisPayload): Promise<AnalysisResult>;
  analyzeScreenshot(file: File, language?: "en" | "so"): Promise<AnalysisResult>;
}
