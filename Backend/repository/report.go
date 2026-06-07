package repository

import (
	"Ai_Fake_News/models"

	"gorm.io/gorm"
)

type ReportRepo struct {
	DB *gorm.DB
}

func RegisterReportRepo(db *gorm.DB) *ReportRepo {
	return &ReportRepo{DB: db}
}

// CreateReport wuxuu dhex abuuraa report cusub database-ka
func (r *ReportRepo) CreateReport(report *models.Report) error {
	return r.DB.Create(report).Error
}

// GetApprovedReports wuxuu soo celiyaa dhamaan scam-yada la ansixiyay ee beesha loo muujinayo
func (r *ReportRepo) GetApprovedReports() ([]models.Report, error) {
	var reports []models.Report
	err := r.DB.Where("admin_status = ?", "approved").Order("created_at desc").Find(&reports).Error
	return reports, err
}

func (r *ReportRepo) GetPendingReports() ([]models.Report, error) {
	var reports []models.Report
	err := r.DB.Where("admin_status = ?", "pending").Order("created_at desc").Find(&reports).Error
	return reports, err
}

// UpdateReportStatus wuxuu beddelayaa status-ka report gaar ah (approved ama removed)
func (r *ReportRepo) UpdateReportStatus(reportID uint, status string) error {
	return r.DB.Model(&models.Report{}).Where("id = ?", reportID).Update("admin_status", status).Error
}
