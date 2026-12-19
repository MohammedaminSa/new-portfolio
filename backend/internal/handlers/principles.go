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

type PrinciplesHandler struct {
	repo *repository.Repository
}

func NewPrinciplesHandler(repo *repository.Repository) *PrinciplesHandler {
	return &PrinciplesHandler{repo: repo}
}

func (h *PrinciplesHandler) List(c *gin.Context) {
	items, err := h.repo.ListPrinciples(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to load principles"})
		return
	}
	c.JSON(http.StatusOK, items)
}

func (h *PrinciplesHandler) Create(c *gin.Context) {
	var req models.Principle
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid principle payload"})
		return
	}

	req.Title = strings.TrimSpace(req.Title)
	req.Description = strings.TrimSpace(req.Description)
	if req.Title == "" || req.Description == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "title and description are required"})
		return
	}

	id, err := auth.NewUUID()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to generate id"})
		return
	}
	req.ID = id

	created, err := h.repo.CreatePrinciple(c.Request.Context(), req)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to create principle"})
		return
	}
	c.JSON(http.StatusCreated, created)
}

func (h *PrinciplesHandler) Update(c *gin.Context) {
	id := strings.TrimSpace(c.Param("id"))
	var req models.Principle
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid principle payload"})
		return
	}

	req.Title = strings.TrimSpace(req.Title)
	req.Description = strings.TrimSpace(req.Description)
	if req.Title == "" || req.Description == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "title and description are required"})
		return
	}

	updated, err := h.repo.UpdatePrinciple(c.Request.Context(), id, req)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			c.JSON(http.StatusNotFound, gin.H{"error": "principle not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to update principle"})
		return
	}
	c.JSON(http.StatusOK, updated)
}

func (h *PrinciplesHandler) Delete(c *gin.Context) {
	id := strings.TrimSpace(c.Param("id"))
	if err := h.repo.DeletePrinciple(c.Request.Context(), id); err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			c.JSON(http.StatusNotFound, gin.H{"error": "principle not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to delete principle"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

func (h *PrinciplesHandler) Reorder(c *gin.Context) {
	var req models.ReorderRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ids list is required"})
		return
	}
	if err := h.repo.ReorderPrinciples(c.Request.Context(), req.IDs); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to reorder principles"})
		return
	}
	items, err := h.repo.ListPrinciples(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to reload principles"})
		return
	}
	c.JSON(http.StatusOK, items)
}
