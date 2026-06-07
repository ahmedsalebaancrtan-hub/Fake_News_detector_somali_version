package handlers

import (
	"Ai_Fake_News/dtos"
	"Ai_Fake_News/infra"
	"Ai_Fake_News/repository"
	service "Ai_Fake_News/services"
	"net/http"

	"github.com/gin-gonic/gin"
)

type UserHandler struct {
	Usersvc *service.UserService
}

func RegisterUserHandler() *UserHandler {
	userRepo := repository.RegisterRepo(infra.DB)
	usersvc := service.NewUserService(userRepo)
	return &UserHandler{Usersvc: usersvc}
}

func (h *UserHandler) CreateUser(c *gin.Context) {
	var body dtos.CreateUserDto
	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid body", "error": err.Error()})
		return
	}
	status, err := h.Usersvc.CreateUser(&body)
	if err != nil {
		c.JSON(status, gin.H{"message": err.Error(), "is_success": false})
		return
	}
	c.JSON(status, gin.H{"is_success": true, "message": "User Created successfully"})
}
func (h *UserHandler) LoginUser(c *gin.Context) {
	var RequestBody dtos.LoginUserRequest
	err := c.ShouldBindBodyWithJSON(&RequestBody)

	if err != nil {

		c.JSON(http.StatusBadRequest, gin.H{
			"messege":    "failed to Bind  body request",
			"is_success": false,
		})
		return
	}

	resp, StatusCode, err := h.Usersvc.LoginUser(RequestBody)

	if err != nil {
		c.JSON(StatusCode, gin.H{
			"is_success": false,
			"messege":    err.Error(),
		})
		return
	}

	c.JSON(StatusCode, gin.H{
		"is_sucess": true,
		"messege":   "User Login sucessfully!",
		"data":      resp,
	})
}
