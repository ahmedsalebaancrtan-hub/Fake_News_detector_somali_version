package infra

import (
	"context"
	"log"
	"os"

	"google.golang.org/genai"
)

type GeminiConfig struct {
	Client *genai.Client
}

var Gemini *GeminiConfig

// InitGemini sets up the global Gemini client using the environment API key
func InitGemini() {
	ctx := context.Background()
	apiKey := os.Getenv("GEMINI_API_KEY")
	if apiKey == "" {
		log.Fatal("GEMINI_API_KEY environment variable is missing")
	}

	client, err := genai.NewClient(ctx, &genai.ClientConfig{
		APIKey: apiKey,
	})
	if err != nil {
		log.Fatalf("Failed to initialize Gemini Client: %v", err)
	}

	Gemini = &GeminiConfig{
		Client: client,
	}
	log.Println("✅ Gemini AI Engine successfully initialized")
}
