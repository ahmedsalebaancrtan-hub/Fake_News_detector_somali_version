package middleware

import (
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"
)

// RoleGuard wuxuu xaqiijiyaa in qofka login-ka ah uu leeyahay awoodda la weyddiistay (Case-Insensitive using EqualFold)
func RoleGuard(requiredRole string) gin.HandlerFunc {
	return func(c *gin.Context) {
		// 1. Soo qabo role-ka uu Authenticated() middleware-ku dhex dhigay context-ga
		role, exists := c.Get("role")
		if !exists {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{
				"message":    "Xuquuqda isticmaalaha lama aqoonsan (Role not found)",
				"is_success": false,
			})
			return
		}

		roleStr, ok := role.(string)

		// 2. Waxaan u isticmaalnaa strings.EqualFold si uu linter-ka 'image_f52044.png' ugu qanco, koodhkuna u dheereeyo
		if !ok || !strings.EqualFold(roleStr, requiredRole) {
			c.AbortWithStatusJSON(http.StatusForbidden, gin.H{
				"message":    "Ma haysatid ogolaansho aad ku furto qaybtan (Admin Only)",
				"is_success": false,
			})
			return
		}

		c.Next()
	}
}
