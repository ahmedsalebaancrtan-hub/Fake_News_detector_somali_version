package dtos

// AnalysisRequest represents what the authenticated user sends
type AnalysisRequest struct {
	Content  string `json:"content" validate:"required"`
	Language string `json:"language" default:"en"` // "en" or "so"
}

// AnalysisResponse represents the structured verdict returned by Gemini
type AnalysisResponse struct {
	RiskScore       int      `json:"risk_score"`       // e.g. 15, 55, 90
	Status          string   `json:"status"`           // "SAFE", "WARNING", "DANGEROUS"
	ConfidenceScore float64  `json:"confidence_score"` // e.g. 0.95
	Indicators      []string `json:"indicators"`       // e.g. ["asks for money", "urgent tone"]
	Explanation     string   `json:"explanation"`      // Detailed explanation engine reasoning (Somali or English)
}
type ScreenshotRequest struct {
	Language string `form:"language" default:"so"` // "en" ama "so"
}
