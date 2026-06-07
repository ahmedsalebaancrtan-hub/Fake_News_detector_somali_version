package handlers

import (
	"io"
	"net/http"

	"Ai_Fake_News/dtos"
	"Ai_Fake_News/models"
	service "Ai_Fake_News/services"

	"github.com/gin-gonic/gin"
)

type AnalysisHandler struct {
	analysisService *service.AnalysisService
}

func NewAnalysisHandler(as *service.AnalysisService) *AnalysisHandler {
	return &AnalysisHandler{analysisService: as}
}

// getUserIDFromContext wuxuu si badbaado leh u soo qabanyaa UserID-ga uu Middleware-ku diyaariyay
func (h *AnalysisHandler) getUserIDFromContext(c *gin.Context) (uint, bool) {
	uid, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Haddaba aqoonsiga isticmaalaha waa la waayay (User ID not found in context)"})
		return 0, false
	}

	// Waxaan hubinaa dhamaan noocyada (types) suurtogalka ah ee JWT u beddelo interface-ka
	switch v := uid.(type) {
	case uint:
		return v, true
	case float64:
		return uint(v), true
	case int:
		return uint(v), true
	case int64:
		return uint(v), true
	default:
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Nooca User ID ma ahan mid sax ah (Invalid User ID type)"})
		return 0, false
	}
}

// AnalyzeTextHandler wuxuu xamilaa baaritaanka qoraalka
func (h *AnalysisHandler) AnalyzeTextHandler(c *gin.Context) {
	userID, ok := h.getUserIDFromContext(c)
	if !ok {
		return
	}

	var req dtos.AnalysisRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Xogta la soo diray ma ahan JSON sax ah"})
		return
	}

	if req.Language == "" {
		req.Language = "en"
	}

	result, err := h.analysisService.AnalyzeText(c.Request.Context(), req, userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, result)
}

// AnalyzeScreenshotHandler wuxuu qabataa sawirka (Multipart Form)
func (h *AnalysisHandler) AnalyzeScreenshotHandler(c *gin.Context) {
	userID, ok := h.getUserIDFromContext(c)
	if !ok {
		return
	}

	lang := c.DefaultPostForm("language", "en")

	file, header, err := c.Request.FormFile("screenshot")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Fadlan soo upload-garee sawir adoo isticmaalaya furaha 'screenshot'"})
		return
	}
	defer file.Close()

	mimeType := header.Header.Get("Content-Type")
	if mimeType != "image/jpeg" && mimeType != "image/png" && mimeType != "image/webp" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Fadlan soo upload-garee sawir sax ah (PNG, JPEG, ama WEBP oo kaliya)"})
		return
	}

	imgBytes, err := io.ReadAll(file)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Waa ku guuldareystay akhrinta sawirka rasmiga ah"})
		return
	}

	result, err := h.analysisService.AnalyzeScreenshot(c.Request.Context(), imgBytes, mimeType, lang, userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, result)
}

// GetHistoryHandler wuxuu soo bandhigaa dhamaan taariikhda baaritaanka ee qofka hadda login-ka ah
func (h *AnalysisHandler) GetHistoryHandler(c *gin.Context) {
	userID, ok := h.getUserIDFromContext(c)
	if !ok {
		return
	}

	history, err := h.analysisService.GetUserHistory(userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Waa ku guuldareystay soo saarista taariikhda baaritaanka"})
		return
	}

	if history == nil {
		history = []models.Analysis{}
	}

	c.JSON(http.StatusOK, history)
}
