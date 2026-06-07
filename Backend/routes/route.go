package routes

import (
	"Ai_Fake_News/handlers"
	"Ai_Fake_News/infra"
	"Ai_Fake_News/middleware"
	"Ai_Fake_News/repository"
	service "Ai_Fake_News/services"

	"github.com/gin-gonic/gin"
)

func RegisterRoute(r *gin.Engine) {
	// 1. Saar CORS middleware-ka caalamiga ah
	r.Use(middleware.CORSMiddleware())

	ApiGroup := r.Group("/api")

	// ---- Dependencies ----
	UserHandler := handlers.RegisterUserHandler()

	analysisRepo := repository.RegisterAnalysisRepo(infra.DB)
	analysisService := service.NewAnalysisService(analysisRepo)
	analysisHandler := handlers.NewAnalysisHandler(analysisService)

	reportRepo := repository.RegisterReportRepo(infra.DB)
	reportService := service.NewReportService(reportRepo)
	reportHandler := handlers.NewReportHandler(reportService)

	// ==========================================
	// Public Routes
	// ==========================================
	UserGroup := ApiGroup.Group("/users")
	{
		UserGroup.POST("/create", UserHandler.CreateUser)
		UserGroup.POST("/Login", UserHandler.LoginUser)
	}

	ApiGroup.GET("/community/scams", reportHandler.GetPublicScamsHandler)

	// ==========================================
	// Protected Routes
	// ==========================================

	// 2. Analysis Endpoints (Waxaan ku darnay RateLimitMiddleware - Max 5 per minute)
	AnalysisGroup := ApiGroup.Group("/analyze")
	AnalysisGroup.Use(middleware.Authenticated(), middleware.RateLimitMiddleware(5))
	{
		AnalysisGroup.POST("/text", analysisHandler.AnalyzeTextHandler)
		AnalysisGroup.POST("/screenshot", analysisHandler.AnalyzeScreenshotHandler)
		AnalysisGroup.GET("/history", analysisHandler.GetHistoryHandler)
	}

	// 3. Report Endpoints
	ReportGroup := ApiGroup.Group("/reports")
	ReportGroup.Use(middleware.Authenticated())
	{
		ReportGroup.POST("/create", reportHandler.CreateReportHandler)
	}

	// 4. Admin Only Endpoints
	AdminGroup := ApiGroup.Group("/admin")
	AdminGroup.Use(middleware.Authenticated(), middleware.RoleGuard("admin"))
	{
		AdminGroup.GET("/reports/pending", reportHandler.GetPendingReportsHandler)
		AdminGroup.PUT("/reports/:id/review", reportHandler.ReviewReportHandler)
	}
}
