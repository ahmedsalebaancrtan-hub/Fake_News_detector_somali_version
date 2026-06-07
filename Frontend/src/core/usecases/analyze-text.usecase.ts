import type {
  AnalysisResult,
  TextAnalysisPayload,
} from "../domain/analysis.types";
import type { AnalysisRepository } from "../repositories/analysis.repository";

export class AnalyzeTextUseCase {
  constructor(private readonly analysisRepository: AnalysisRepository) {}

  execute(payload: TextAnalysisPayload): Promise<AnalysisResult> {
    return this.analysisRepository.analyzeText(payload);
  }
}
