package dtos

import "Ai_Fake_News/models"

type CreateUserDto struct {
	Name     string `json:"name" binding:"required"`
	Email    string `json:"email" binding:"required,email"`
	Role     string `json:"role"`
	Password string `json:"password" binding:"required,min=8,max=128"`
}
type LoginUserRequest struct {
	EmailAddress string `json:"emailaddress" binding:"required"`
	Password     string `json:"password" binding:"required,min=8,max=128"`
}

type LoginUserResponse struct {
	AccessToken  string      `json:"Access_token"`
	RefreshToken string      `json:"Refresh_token"`
	User         models.User `json:"User"`
}
