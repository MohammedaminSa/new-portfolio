package main

import (
	"context"
	"errors"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/gin-gonic/gin"

	"portfolio-backend/internal/auth"
	"portfolio-backend/internal/config"
	"portfolio-backend/internal/db"
	"portfolio-backend/internal/handlers"
	"portfolio-backend/internal/middleware"
	"portfolio-backend/internal/repository"
)

func main() {
	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("config error: %v", err)
	}

	if cfg.IsProduction() {
		gin.SetMode(gin.ReleaseMode)
	}

	ctx := context.Background()
	pool, err := db.Connect(ctx, cfg.DatabaseURL)
	if err != nil {
		log.Fatalf("database connection error: %v", err)
	}
	defer pool.Close()

	if err := db.Migrate(ctx, pool); err != nil {
		log.Fatalf("database migration error: %v", err)
	}

	repo := repository.New(pool)
	jwtManager := auth.NewJWTManager(cfg.JWTSecret, cfg.JWTTTL)

	authHandler := handlers.NewAuthHandler(repo, jwtManager, cfg.IsProduction())
	portfolioHandler := handlers.NewPortfolioHandler(repo)
	projectsHandler := handlers.NewProjectsHandler(repo)
	skillsHandler := handlers.NewSkillsHandler(repo)
	principlesHandler := handlers.NewPrinciplesHandler(repo)

	router := gin.New()
	router.Use(gin.Logger(), gin.Recovery(), middleware.CORS(cfg.AllowedOrigins))

	router.GET("/api/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"status": "ok"})
	})

	// Public portfolio endpoint
	router.GET("/api/portfolio", portfolioHandler.GetSnapshot)

	// Auth endpoints
	authGroup := router.Group("/api/auth")
	{
		authGroup.POST("/login", authHandler.Login)
		authGroup.POST("/logout", authHandler.Logout)
		authGroup.GET("/me", middleware.RequireAuth(jwtManager), authHandler.Me)
		authGroup.PUT("/password", middleware.RequireAuth(jwtManager), authHandler.ChangePassword)
	}

	// Protected admin CMS endpoints
	admin := router.Group("/api/admin")
	admin.Use(middleware.RequireAuth(jwtManager))
	{
		admin.PUT("/profile", portfolioHandler.UpdateProfile)

		admin.GET("/projects", projectsHandler.List)
		admin.POST("/projects", projectsHandler.Create)
		admin.PUT("/projects/:id", projectsHandler.Update)
		admin.DELETE("/projects/:id", projectsHandler.Delete)
		admin.PATCH("/projects/reorder", projectsHandler.Reorder)

		admin.GET("/skills", skillsHandler.List)
		admin.POST("/skills", skillsHandler.Create)
		admin.PUT("/skills/:id", skillsHandler.Update)
		admin.DELETE("/skills/:id", skillsHandler.Delete)
		admin.PATCH("/skills/reorder", skillsHandler.Reorder)

		admin.GET("/principles", principlesHandler.List)
		admin.POST("/principles", principlesHandler.Create)
		admin.PUT("/principles/:id", principlesHandler.Update)
		admin.DELETE("/principles/:id", principlesHandler.Delete)
		admin.PATCH("/principles/reorder", principlesHandler.Reorder)
	}

	server := &http.Server{
		Addr:              ":" + cfg.Port,
		Handler:           router,
		ReadHeaderTimeout: 10 * time.Second,
		ReadTimeout:       15 * time.Second,
		WriteTimeout:      15 * time.Second,
		IdleTimeout:       60 * time.Second,
	}

	go func() {
		log.Printf("portfolio API listening on http://localhost:%s (%s)", cfg.Port, cfg.AppEnv)
		if err := server.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			log.Fatalf("server error: %v", err)
		}
	}()

	stop := make(chan os.Signal, 1)
	signal.Notify(stop, os.Interrupt, syscall.SIGTERM)
	<-stop

	shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	if err := server.Shutdown(shutdownCtx); err != nil {
		log.Printf("graceful shutdown error: %v", err)
	}
}
