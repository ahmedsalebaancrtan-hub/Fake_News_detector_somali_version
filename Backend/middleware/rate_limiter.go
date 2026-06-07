package middleware

import (
	"net/http"
	"sync"
	"time"

	"github.com/gin-gonic/gin"
	"golang.org/x/time/rate"
)

type IPRateLimiter struct {
	ips map[string]*rate.Limiter
	mu  sync.RWMutex
	r   rate.Limit
	b   int
}

func NewIPRateLimiter(r rate.Limit, b int) *IPRateLimiter {
	return &IPRateLimiter{
		ips: make(map[string]*rate.Limiter),
		r:   r,
		b:   b,
	}
}

func (i *IPRateLimiter) GetLimiter(ip string) *rate.Limiter {
	i.mu.Lock()
	defer i.mu.Unlock()

	limiter, exists := i.ips[ip]
	if !exists {
		limiter = rate.NewLimiter(i.r, i.b)
		i.ips[ip] = limiter
	}

	return limiter
}

// RateLimitMiddleware wuxuu xaddidaa codsiyada soo dhacaya si Gemini API looga ilaaliyo spam
func RateLimitMiddleware(requestsPerMinute int) gin.HandlerFunc {
	// requestsPerMinute tusaale 5 requests daqiiqadii, burst-kuna waa 5
	limiter := NewIPRateLimiter(rate.Every(time.Minute/time.Duration(requestsPerMinute)), requestsPerMinute)

	return func(c *gin.Context) {
		ip := c.ClientIP()
		if !limiter.GetLimiter(ip).Allow() {
			c.AbortWithStatusJSON(http.StatusTooManyRequests, gin.H{
				"is_label":   false,
				"is_success": false,
				"message":    "Codsi dhaafiyay xadkii loogu talagalay! Fadlan sug daqiiqad ka hor intaanad mar kale isku dayin.",
			})
			return
		}
		c.Next()
	}
}
