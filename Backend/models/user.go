package models

import "time"

type User struct {
	ID        uint   `json:"id"`
	Name      string `json:"name"`
	Email     string `json:"email" gorm:"unique"`
	Password  string `json:"-"`
	Role      string `json:"role" gorm:"type:varchar(20);default:'user'"` // Kani waa furaha cusub!
	CreatedAt time.Time
}
