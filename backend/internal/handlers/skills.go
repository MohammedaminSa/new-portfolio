package handlers

import (
	"errors"
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"

	"portfolio-backend/internal/auth"
	"portfolio-backend/internal/models"
	"portfolio-backend/internal/repository"
)

type SkillsHandler struct {
	repo *repository.Repository
}

func NewSkillsHandler(repo *repository.Repository) *SkillsHandler {
	return &SkillsHandler{repo: repo}
}

func (h *SkillsHandler) List(c *gin.Context) {
	groups, err := h.repo.ListSkillGroups(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to load skill groups"})
		return
	}
	c.JSON(http.StatusOK, groups)
}

func (h *SkillsHandler) Create(c *gin.Context) {
	var req models.SkillGroup
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid skill group payload"})
		return
	}

	req.Title = strings.TrimSpace(req.Title)
	req.Description = strings.TrimSpace(req.Description)
	req.Items = cleanStringList(req.Items)
	if req.Title == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "title is required"})
		return
	}

	id, err := auth.NewUUID()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to generate id"})
		return
	}
	req.ID = id

	created, err := h.repo.CreateSkillGroup(c.Request.Context(), req)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to create skill group"})
		return
	}
	c.JSON(http.StatusCreated, created)
}

func (h *SkillsHandler) Update(c *gin.Context) {
	id := strings.TrimSpace(c.Param("id"))
	var req models.SkillGroup
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid skill group payload"})
		return
	}

	req.Title = strings.TrimSpace(req.Title)
	req.Description = strings.TrimSpace(req.Description)
	req.Items = cleanStringList(req.Items)
	if req.Title == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "title is required"})
		return
	}

	updated, err := h.repo.UpdateSkillGroup(c.Request.Context(), id, req)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			c.JSON(http.StatusNotFound, gin.H{"error": "skill group not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to update skill group"})
		return
	}
	c.JSON(http.StatusOK, updated)
}

func (h *SkillsHandler) Delete(c *gin.Context) {
	id := strings.TrimSpace(c.Param("id"))
	if err := h.repo.DeleteSkillGroup(c.Request.Context(), id); err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			c.JSON(http.StatusNotFound, gin.H{"error": "skill group not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to delete skill group"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

func (h *SkillsHandler) Reorder(c *gin.Context) {
	var req models.ReorderRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ids list is required"})
		return
	}
	if err := h.repo.ReorderSkillGroups(c.Request.Context(), req.IDs); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to reorder skill groups"})
		return
	}
	groups, err := h.repo.ListSkillGroups(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to reload skill groups"})
		return
	}
	c.JSON(http.StatusOK, groups)
}
