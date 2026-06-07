import type { AnalysisResult, TextAnalysisPayload } from "../../core/domain/analysis.types";
import type { AnalysisRepository } from "../../core/repositories/analysis.repository";
import { AnalysisRemoteDataSource } from "../datasources/analysis.datasource";

export class AnalysisRepositoryImpl implements AnalysisRepository {
  constructor(private readonly analysisRemoteDataSource: AnalysisRemoteDataSource) {}

  analyzeText(payload: TextAnalysisPayload): Promise<AnalysisResult> {
    return this.analysisRemoteDataSource.analyzeText(payload);
  }

  analyzeScreenshot(file: File, language: "en" | "so" = "so"): Promise<AnalysisResult> {
    return this.analysisRemoteDataSource.analyzeScreenshot(file, language);
  }
}
