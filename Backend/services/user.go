package service

import (
	constant "Ai_Fake_News/constants"
	"Ai_Fake_News/dtos"
	"Ai_Fake_News/helpers"
	"Ai_Fake_News/models"
	"Ai_Fake_News/repository"
	"errors"
	"log/slog"
	"net/http"
	"strings"
	"time"

	"golang.org/x/crypto/bcrypt"
)

type UserService struct {
	Repo *repository.UserRepo
}

func NewUserService(repo *repository.UserRepo) *UserService {
	return &UserService{Repo: repo}
}

// CREATE USER
func (svc *UserService) CreateUser(data *dtos.CreateUserDto) (int, error) {

	email := strings.ToLower(data.Email)

	_, err := svc.Repo.GetUserByEmail(email)
	if err == nil {
		return http.StatusConflict, errors.New("user already exists")
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(data.Password), bcrypt.DefaultCost)
	if err != nil {
		return http.StatusInternalServerError, errors.New("something went wrong, please try again later or contact support")
	}
	role := data.Role
	if role == "" {
		role = "user"
	}
	err = svc.Repo.CreateUser(models.User{
		Name:     data.Name,
		Email:    email,
		Role:     role,
		Password: string(hash),
	})
	if err != nil {
		return http.StatusInternalServerError, errors.New("failed to create user")
	}

	return http.StatusCreated, nil
}

func (svc *UserService) LoginUser(data dtos.LoginUserRequest) (response *dtos.LoginUserResponse, StatusCode int, err error) {

	slog.Info("Get User by email")
	email := strings.ToLower(data.EmailAddress)

	user, err := svc.Repo.GetUserByEmail(email)
	if err != nil {
		slog.Error("invalid email")
		StatusCode = http.StatusUnauthorized
		err = errors.New(constant.UnUthorisedAccess)
		return
	}

	if err = bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(data.Password)); err != nil {
		slog.Error("invalid password")
		StatusCode = http.StatusUnauthorized
		err = errors.New(constant.UnUthorisedAccess)
		return
	}

	// 1. Dhalidda Access Token (Wuxuu xambaarsanyahay user.ID iyo user.Role)
	AccessToken, err := helpers.GenerateJwt(user.Email, user.ID, user.Role, time.Now().Add(15*time.Minute).Unix(), false)
	if err != nil {
		slog.Error("Failed to Generate access token")
		StatusCode = http.StatusInternalServerError
		err = errors.New(constant.DefaultErrorMsg)
		return
	}

	// 2. Dhalidda Refresh Token (Isna wuxuu wadaa xogtaas si ammaan ah)
	RefreshToken, err := helpers.GenerateJwt(user.Email, user.ID, user.Role, time.Now().Add(72*time.Hour).Unix(), true)
	if err != nil {
		slog.Error("Failed to Generate refresh token token")
		StatusCode = http.StatusInternalServerError
		err = errors.New(constant.DefaultErrorMsg)
		return
	}

	response = &dtos.LoginUserResponse{
		User:         user,
		AccessToken:  AccessToken,
		RefreshToken: RefreshToken,
	}
	StatusCode = http.StatusOK
	err = nil

	return
}
