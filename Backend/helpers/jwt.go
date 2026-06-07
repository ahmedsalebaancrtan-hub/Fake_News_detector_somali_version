package helpers

import (
	"Ai_Fake_News/infra"
	"time"

	"github.com/golang-jwt/jwt/v5"
)

// GenerateJwt wuxuu dhalayaa token xambaarsan xogta rasmiga ah ee User-ka (Email, ID, iyo Role)
func GenerateJwt(sub string, userID uint, role string, ExpireIn int64, isrefreshToken bool) (string, error) {
	config := infra.Configuration

	var jwtsecret []byte

	if isrefreshToken {
		jwtsecret = []byte(config.Refresh_jwt_token)
	} else {
		jwtsecret = []byte(config.Access_jwt_Token)
	}

	claims := jwt.MapClaims{
		"sub":            sub,
		"user_id":        userID,            // Kani wuxuu caawinayaa analysis history-ga
		"role":           role,              // Kani wuxuu u go'an yahay Admin RoleGuard-ka
		"npf":            time.Now().Unix(), // Waxaa loo beddelay Unix timestamp si uu ula jaanqaado JWT standard-ka
		"exp":            ExpireIn,
		"isrefreshToken": isrefreshToken,
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	return token.SignedString(jwtsecret)
}
