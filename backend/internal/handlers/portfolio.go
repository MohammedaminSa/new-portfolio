package handlers

import (
	"errors"
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"

	"portfolio-backend/internal/models"
	"portfolio-backend/internal/repository"
)

type PortfolioHandler struct {
	repo *repository.Repository
}

func NewPortfolioHandler(repo *repository.Repository) *PortfolioHandler {
	return &PortfolioHandler{repo: repo}
}

func (h *PortfolioHandler) GetSnapshot(c *gin.Context) {
	snapshot, err := h.repo.GetPortfolioSnapshot(c.Request.Context())
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			c.JSON(http.StatusNotFound, gin.H{"error": "portfolio has not been seeded yet"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to load portfolio"})
		return
	}

	c.JSON(http.StatusOK, snapshot)
}

func (h *PortfolioHandler) UpdateProfile(c *gin.Context) {
	var req models.Profile
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid profile payload"})
		return
	}

	req.Name = strings.TrimSpace(req.Name)
	req.ShortMark = strings.TrimSpace(req.ShortMark)
	req.Role = strings.TrimSpace(req.Role)
	req.Headline = strings.TrimSpace(req.Headline)
	req.Email = strings.TrimSpace(req.Email)
	req.Github = strings.TrimSpace(req.Github)
	req.Linkedin = strings.TrimSpace(req.Linkedin)

	if req.Name == "" || req.Email == "" || req.Role == "" || req.Headline == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "name, role, headline, and email are required"})
		return
	}
	if req.ShortMark == "" {
		parts := strings.Fields(req.Name)
		if len(parts) >= 2 {
			req.ShortMark = strings.ToUpper(string(parts[0][0]) + string(parts[1][0]))
		} else if len(parts) == 1 {
			req.ShortMark = strings.ToUpper(parts[0][:min(2, len(parts[0]))])
		}
	}

	saved, err := h.repo.UpsertProfile(c.Request.Context(), req)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to save profile"})
		return
	}

	c.JSON(http.StatusOK, saved)
}
