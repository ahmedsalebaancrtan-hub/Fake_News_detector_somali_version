import axios from "axios";

import type {
  AnalysisResult,
  TextAnalysisPayload,
} from "../../core/domain/analysis.types";
import { apiClient } from "./apiClient";

const getErrorMessage = (error: unknown, fallback: string): string => {
  if (!axios.isAxiosError(error)) {
    return error instanceof Error ? error.message : fallback;
  }

  const responseData = error.response?.data as
    | { error?: string; message?: string }
    | undefined;

  return responseData?.error ?? responseData?.message ?? fallback;
};

export class AnalysisRemoteDataSource {
  async analyzeText(payload: TextAnalysisPayload): Promise<AnalysisResult> {
    try {
      const response = await apiClient.post<AnalysisResult>("/analyze/text", payload);

      return response.data;
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Text analysis failed. Please try again."),
      );
    }
  }

  async analyzeScreenshot(
    file: File,
    language: "en" | "so" = "so",
  ): Promise<AnalysisResult> {
    try {
      const formData = new FormData();
      formData.append("screenshot", file, file.name);
      formData.append("language", language);

      const response = await apiClient.post<AnalysisResult>(
        "/analyze/screenshot",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      );

      return response.data;
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Screenshot analysis failed. Please try again."),
      );
    }
  }
}
