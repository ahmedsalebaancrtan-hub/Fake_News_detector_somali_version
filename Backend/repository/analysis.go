package repository

import (
	"Ai_Fake_News/models"

	"gorm.io/gorm"
)

type AnalysisRepo struct {
	DB *gorm.DB
}

func RegisterAnalysisRepo(db *gorm.DB) *AnalysisRepo {
	return &AnalysisRepo{DB: db}
}

func (r *AnalysisRepo) SaveAnalysis(data *models.Analysis) error {
	return r.DB.Create(data).Error
}

func (r *AnalysisRepo) GetHistoryByUserID(userID uint) ([]models.Analysis, error) {
	var history []models.Analysis
	// Waxaan u soo saaraynaa qaab ah kii ugu dambeeyay horta (Order by CreatedAt DESC)
	err := r.DB.Where("user_id = ?", userID).Order("created_at desc").Find(&history).Error
	return history, err
}
