package infra

import (
	"log"
	"os"

	"github.com/joho/godotenv"
)

type AppCofig struct {
	Port              string
	DbUser            string
	DbPassword        string
	DbName            string
	DbPort            string
	DbHost            string
	jwtSecret         string
	Access_jwt_Token  string
	Refresh_jwt_token string
}

var Configuration AppCofig

func InitEnv() {
	err := godotenv.Load()

	if err != nil {
		log.Fatal("error Loading dotenv")
	}

	Configuration.Port = os.Getenv("PORT")
	Configuration.DbHost = os.Getenv("DB_HOST")
	Configuration.DbUser = os.Getenv("DB_USER")
	Configuration.DbName = os.Getenv("DB_NAME")
	Configuration.DbPassword = os.Getenv("DB_PASSWORD")
	Configuration.DbPort = os.Getenv("DB_PORT")
	Configuration.jwtSecret = os.Getenv("JWT_SECRET")
	Configuration.Access_jwt_Token = os.Getenv("Access_jwt_Token")
	Configuration.Refresh_jwt_token = os.Getenv("Refresh_jwt_Token")

}
