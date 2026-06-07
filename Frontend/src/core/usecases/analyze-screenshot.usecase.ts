import type { AnalysisResult } from "../domain/analysis.types";
import type { AnalysisRepository } from "../repositories/analysis.repository";

export class AnalyzeScreenshotUseCase {
  constructor(private readonly analysisRepository: AnalysisRepository) {}

  execute(file: File, language: "en" | "so" = "so"): Promise<AnalysisResult> {
    return this.analysisRepository.analyzeScreenshot(file, language);
  }
}
