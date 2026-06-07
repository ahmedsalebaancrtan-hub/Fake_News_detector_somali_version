package models

import (
	"time"

	"gorm.io/gorm"
)

type Analysis struct {
	ID              uint           `gorm:"primaryKey" json:"id"`
	UserID          uint           `gorm:"index" json:"user_id"`
	ContentType     string         `gorm:"type:varchar(20)" json:"content_type"`
	RawContent      string         `gorm:"type:text" json:"raw_content"`
	RiskScore       int            `json:"risk_score"`
	Status          string         `gorm:"type:varchar(20)" json:"status"`
	ConfidenceScore float64        `json:"confidence_score"`
	Indicators      string         `gorm:"type:text" json:"indicators"`
	Explanation     string         `gorm:"type:text" json:"explanation"`
	CreatedAt       time.Time      `json:"created_at"`
	UpdatedAt       time.Time      `json:"updated_at"`
	DeletedAt       gorm.DeletedAt `gorm:"index" json:"-"`
}
