package handlers

import (
	"net/http"

	"Ai_Fake_News/models"
	service "Ai_Fake_News/services"

	"github.com/gin-gonic/gin"
)

type ReportHandler struct {
	reportService *service.ReportService
}

func NewReportHandler(rs *service.ReportService) *ReportHandler {
	return &ReportHandler{reportService: rs}
}

// CreateReportHandler wuxuu qabataa warbixinta cusub ee uu qofku soo diro
func (h *ReportHandler) CreateReportHandler(c *gin.Context) {
	// 1. Soo qabo User ID-ga qofka soo sheegaya (sidii aan u sameynay falanqaynta)
	uid, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Fadlan marka hore soo login-garee"})
		return
	}

	var userID uint
	switch v := uid.(type) {
	case uint:
		userID = v
	case float64:
		userID = uint(v)
	case int:
		userID = uint(v)
	}

	// 2. Bind JSON Request body
	var req models.Report
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Xogta la soo diray ma ahan mid sax ah"})
		return
	}

	// U fariisi UserID-ga rasmiga ah ee context-ga ka yimid
	req.UserID = userID
	req.AdminStatus = "pending" // Mar kasta oo la soo diro wuxuu marka hore noonayaa pending

	// 3. Wac Service-ka si loogu kaydiyo DB
	if err := h.reportService.CreateCommunityReport(&req); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Waa ku guuldareystay kaydinta warbixinta"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"message":    "Warbixintaada si guul leh ayaa loo qabtay, maamulaha ayaa dib u eegi doona.",
		"is_success": true,
	})
}

// GetPublicScamsHandler wuxuu soo celshaa dhamaan scams-ka beesha loo ansixiyay
func (h *ReportHandler) GetPublicScamsHandler(c *gin.Context) {
	reports, err := h.reportService.GetPublicScams()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Waa ku guuldareystay soo saarista xogta"})
		return
	}

	if reports == nil {
		reports = []models.Report{}
	}

	c.JSON(http.StatusOK, reports)
}

// GetPendingReportsHandler wuxuu Admin-ka u soo celinayaa dhamaan warbixinnada sugaya ansixinta
func (h *ReportHandler) GetPendingReportsHandler(c *gin.Context) {
	reports, err := h.reportService.GetAdminPendingReports()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Waa ku guuldareystay soo saarista xogta sugitaanka"})
		return
	}

	if reports == nil {
		reports = []models.Report{}
	}

	c.JSON(http.StatusOK, reports)
}

// ReviewReportHandler wuxuu u oggolaanayaa Admin-ka inuu yiraahdo 'approved' ama 'removed'
func (h *ReportHandler) ReviewReportHandler(c *gin.Context) {
	// Waxaan helnaa ID-ga report-ka ee laga soo diray URL-ka (e.g. /reports/1/review)
	var uri struct {
		ID uint `uri:"id" binding:"required"`
	}
	if err := c.ShouldBindUri(&uri); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID-ga warbixintu ma ahan mid sax ah"})
		return
	}

	// Waxaan akhrinaa status-ka cusub ee jirka JSON-ka ka yimid
	var body struct {
		Status string `json:"status" binding:"required"` // approved ama removed
	}
	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Fadlan soo dir status sax ah ('approved' ama 'removed')"})
		return
	}

	// Wac service layer-ka si loo update-gareeyo DB-ga
	if err := h.reportService.ReviewReport(uri.ID, body.Status); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"is_success": true,
		"message":    "Warbixinta waa la guuleystay in la cusbooneysiiyo, hadda xaaladeedu waa: " + body.Status,
	})
}
