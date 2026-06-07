package main

import (
	"Ai_Fake_News/infra"
	"Ai_Fake_News/routes"
	"fmt"
	"log/slog"

	"github.com/gin-gonic/gin"
)

func main() {
	slog.Info("initialised enviroment varibale")
	infra.InitEnv()
	infra.InitGemini()
	config := infra.Configuration
	slog.Info("Connect database successfully")
	infra.DbConnect()
	slog.Info("Connect database succesfully")
	r := gin.Default()
	routes.RegisterRoute(r)
	slog.Info("application is running successfully on port 8080")
	r.Run(fmt.Sprintf(":%s", config.Port))

}
