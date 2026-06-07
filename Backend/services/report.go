package service

import (
	"Ai_Fake_News/models"
	"Ai_Fake_News/repository"
	"fmt"
)

type ReportService struct {
	repo *repository.ReportRepo
}

func NewReportService(repo *repository.ReportRepo) *ReportService {
	return &ReportService{repo: repo}
}

func (s *ReportService) CreateCommunityReport(report *models.Report) error {
	// Waxaad halkan ku dari kartaa filter kasta ama business logic hadhow
	return s.repo.CreateReport(report)
}

func (s *ReportService) GetPublicScams() ([]models.Report, error) {
	return s.repo.GetApprovedReports()
}
func (s *ReportService) GetAdminPendingReports() ([]models.Report, error) {
	return s.repo.GetPendingReports()
}
func (s *ReportService) ReviewReport(reportID uint, status string) error {
	if status != "approved" && status != "removed" {
		return fmt.Errorf("status-ka la soo diray ma ahan mid sax ah (Must be approved or removed)")
	}
	return s.repo.UpdateReportStatus(reportID, status)
}
