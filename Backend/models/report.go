package models

import (
	"time"

	"gorm.io/gorm"
)

type Report struct {
	ID          uint           `gorm:"primaryKey" json:"id"`
	UserID      uint           `gorm:"index" json:"user_id"`
	ScamType    string         `gorm:"type:varchar(50)" json:"scam_type"`
	SenderInfo  string         `gorm:"type:varchar(100)" json:"sender_info"`
	Evidence    string         `gorm:"type:text" json:"evidence"`
	RiskScore   int            `json:"risk_score"`
	AdminStatus string         `gorm:"type:varchar(20);default:'pending'" json:"admin_status"`
	CreatedAt   time.Time      `json:"created_at"`
	UpdatedAt   time.Time      `json:"updated_at"`
	DeletedAt   gorm.DeletedAt `gorm:"index" json:"-"`
}
