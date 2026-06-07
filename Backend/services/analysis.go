package service

import (
	"context"
	"encoding/json"
	"fmt"
	"time"

	"Ai_Fake_News/dtos"
	"Ai_Fake_News/infra"
	"Ai_Fake_News/models"
	"Ai_Fake_News/repository"

	"google.golang.org/genai"
)

type AnalysisService struct {
	repo *repository.AnalysisRepo
}

func NewAnalysisService(repo *repository.AnalysisRepo) *AnalysisService {
	return &AnalysisService{repo: repo}
}

// AnalyzeText wuxuu wataa Retry Mechanism haddii Gemini uu mashquul yahay (503)
func (s *AnalysisService) AnalyzeText(ctx context.Context, req dtos.AnalysisRequest, userID uint) (*dtos.AnalysisResponse, error) {
	systemInstruction := `You are an expert security AI trained to identify scams, phishing, manipulation tactics, and fake news. 
Analyze the user's content and output a strict JSON object matching the requested schema.
- 'status': Must evaluate exactly to "SAFE", "WARNING", or "DANGEROUS".
- 'risk_score': Allocate an integer between 0 and 100 based on severity.
- 'confidence_score': A float value between 0.0 and 1.0 indicating your certainty.
- 'indicators': A JSON array of strings containing short keywords identifying the scam tactics found. Never return null.
- 'explanation': Provide a detailed breakdown explaining why. IMPORTANT: If the requested language is 'so', write the explanation in fluent Somali language. Otherwise, write it in English.`

	prompt := fmt.Sprintf("Analyze this content for scams or fake news. Language requested for explanation: %s.\n\nContent:\n%s", req.Language, req.Content)

	config := &genai.GenerateContentConfig{
		SystemInstruction: &genai.Content{
			Parts: []*genai.Part{{Text: systemInstruction}},
		},
		ResponseMIMEType: "application/json",
		Temperature:      genai.Ptr(float32(0.1)),
	}

	var resp *genai.GenerateContentResponse
	var err error

	// RETRY LOGIC: Haddii server-ku mashquul yahay, 3 jeer isku day
	maxRetries := 3
	backoff := 2 * time.Second

	for i := 0; i < maxRetries; i++ {
		resp, err = infra.Gemini.Client.Models.GenerateContent(
			ctx,
			"gemini-2.5-flash",
			genai.Text(prompt),
			config,
		)
		if err == nil {
			break // Haddii uu guuleysto loop-ka ka bax
		}

		// Haddii uu yahay isku daygii ugu dambeeyay, ha sugin mar kale
		if i == maxRetries-1 {
			return nil, fmt.Errorf("gemini call failed after %d retries: %w", maxRetries, err)
		}

		// Sug xoogaa ka hor intaanan mar kale la wacin API-ga
		fmt.Printf("⚠️ Gemini is busy (503). Retrying in %v... (Attempt %d/%d)\n", backoff, i+1, maxRetries)
		time.Sleep(backoff)
		backoff *= 2 // Kordhi waqtiga sugidda (Exponential Backoff)
	}

	var result dtos.AnalysisResponse
	err = json.Unmarshal([]byte(resp.Text()), &result)
	if err != nil {
		return nil, fmt.Errorf("failed to unmarshal structured output from AI: %w", err)
	}

	// DATABASE LAYER
	indicatorsJSON, _ := json.Marshal(result.Indicators)
	analysisModel := &models.Analysis{
		UserID:          userID,
		ContentType:     "text",
		RawContent:      req.Content,
		RiskScore:       result.RiskScore,
		Status:          result.Status,
		ConfidenceScore: result.ConfidenceScore,
		Indicators:      string(indicatorsJSON),
		Explanation:     result.Explanation,
	}

	if err := s.repo.SaveAnalysis(analysisModel); err != nil {
		fmt.Printf("⚠️ Error saving text analysis history: %v\n", err)
	}

	return &result, nil
}

// AnalyzeScreenshot isna wuxuu wataa Retry Mechanism haddii Gemini uu mashquul yahay (503)
func (s *AnalysisService) AnalyzeScreenshot(ctx context.Context, imgBytes []byte, mimeType string, lang string, userID uint) (*dtos.AnalysisResponse, error) {
	systemInstruction := `You are an expert security AI trained to identify scams, phishing, manipulation tactics, and fake news from image screenshots (like WhatsApp, Facebook, or SMS).
First, perform OCR to extract all visible text from the image. Then, analyze that content and output a strict JSON object.

You MUST fill every field in the JSON structure accurately:
- 'status': Must evaluate exactly to "SAFE", "WARNING", or "DANGEROUS".
- 'risk_score': Allocate an integer between 0 and 100 based on severity.
- 'confidence_score': A float value between 0.0 and 1.0 indicating your certainty.
- 'indicators': A JSON array of strings containing short keywords identifying the scam tactics found. Never return null.
- 'explanation': Provide a detailed breakdown explaining why. 

CRITICAL LANGUAGE RULE: You must detect the requested language parameter. If the requested language is 'so', you MUST write the entire 'explanation' field in fluent, natural Somali language. Do not output English for the explanation if 'so' is requested, even if the image content is in English.`

	prompt := fmt.Sprintf("Perform OCR on this image screenshot and analyze it for scams or fake news. CRITICAL: Write the 'explanation' field completely in Somali language (Af-Somali). Content language requested: %s.", lang)

	config := &genai.GenerateContentConfig{
		SystemInstruction: &genai.Content{
			Parts: []*genai.Part{{Text: systemInstruction}},
		},
		ResponseMIMEType: "application/json",
		Temperature:      genai.Ptr(float32(0.1)),
	}

	parts := []*genai.Part{
		{Text: prompt},
		{
			InlineData: &genai.Blob{
				MIMEType: mimeType,
				Data:     imgBytes,
			},
		},
	}

	var resp *genai.GenerateContentResponse
	var err error

	// RETRY LOGIC: Haddii server-ku mashquul yahay, 3 jeer isku day
	maxRetries := 3
	backoff := 2 * time.Second

	for i := 0; i < maxRetries; i++ {
		resp, err = infra.Gemini.Client.Models.GenerateContent(
			ctx,
			"gemini-2.5-flash",
			[]*genai.Content{{Parts: parts}},
			config,
		)
		if err == nil {
			break
		}

		if i == maxRetries-1 {
			return nil, fmt.Errorf("gemini vision call failed after %d retries: %w", maxRetries, err)
		}

		fmt.Printf("⚠️ Gemini Vision is busy (503). Retrying in %v... (Attempt %d/%d)\n", backoff, i+1, maxRetries)
		time.Sleep(backoff)
		backoff *= 2
	}

	var result dtos.AnalysisResponse
	err = json.Unmarshal([]byte(resp.Text()), &result)
	if err != nil {
		return nil, fmt.Errorf("failed to unmarshal structured output from Gemini Vision: %w", err)
	}

	// DATABASE LAYER
	indicatorsJSON, _ := json.Marshal(result.Indicators)
	analysisModel := &models.Analysis{
		UserID:          userID,
		ContentType:     "screenshot",
		RawContent:      fmt.Sprintf("screenshot_%s", mimeType),
		RiskScore:       result.RiskScore,
		Status:          result.Status,
		ConfidenceScore: result.ConfidenceScore,
		Indicators:      string(indicatorsJSON),
		Explanation:     result.Explanation,
	}

	if err := s.repo.SaveAnalysis(analysisModel); err != nil {
		fmt.Printf("⚠️ Error saving screenshot analysis history: %v\n", err)
	}

	return &result, nil
}

func (s *AnalysisService) GetUserHistory(userID uint) ([]models.Analysis, error) {
	return s.repo.GetHistoryByUserID(userID)
}
