package handlers

import (
	"errors"
	"net/http"
	"net/url"
	"regexp"
	"strings"

	"github.com/gin-gonic/gin"

	"portfolio-backend/internal/auth"
	"portfolio-backend/internal/models"
	"portfolio-backend/internal/repository"
)

type ProjectsHandler struct {
	repo *repository.Repository
}

func NewProjectsHandler(repo *repository.Repository) *ProjectsHandler {
	return &ProjectsHandler{repo: repo}
}

var nonAlnumRe = regexp.MustCompile(`[^a-z0-9]+`)

func slugify(s string) string {
	lower := strings.ToLower(strings.TrimSpace(s))
	slug := nonAlnumRe.ReplaceAllString(lower, "-")
	return strings.Trim(slug, "-")
}

func isValidCategory(cat string) bool {
	return cat == "Web" || cat == "Mobile" || cat == "Backend"
}

func isValidStatus(status string) bool {
	return status == "In Development" || status == "Completed" || status == "Project"
}

func isValidOptionalURL(raw string) bool {
	if raw == "" {
		return true
	}
	u, err := url.ParseRequestURI(raw)
	return err == nil && (u.Scheme == "http" || u.Scheme == "https") && u.Host != ""
}

func cleanStringList(items []string) []string {
	out := make([]string, 0, len(items))
	for _, item := range items {
		if trimmed := strings.TrimSpace(item); trimmed != "" {
			out = append(out, trimmed)
		}
	}
	return out
}

func normalizeProjectInput(pr *models.Project) error {
	pr.Title = strings.TrimSpace(pr.Title)
	pr.Subtitle = strings.TrimSpace(pr.Subtitle)
	pr.Category = strings.TrimSpace(pr.Category)
	pr.CategoryLabel = strings.TrimSpace(pr.CategoryLabel)
	pr.Status = strings.TrimSpace(pr.Status)
	pr.Summary = strings.TrimSpace(pr.Summary)
	pr.Problem = strings.TrimSpace(pr.Problem)
	pr.Solution = strings.TrimSpace(pr.Solution)
	pr.RepoURL = strings.TrimSpace(pr.RepoURL)
	pr.LiveURL = strings.TrimSpace(pr.LiveURL)
	pr.ArchitectureNotes = cleanStringList(pr.ArchitectureNotes)
	pr.Stack = cleanStringList(pr.Stack)
	pr.FocusAreas = cleanStringList(pr.FocusAreas)

	if pr.Title == "" || pr.Summary == "" {
		return errors.New("title and summary are required")
	}
	if !isValidCategory(pr.Category) {
		return errors.New("category must be Web, Mobile, or Backend")
	}
	if pr.Status == "" {
		pr.Status = "Project"
	}
	if !isValidStatus(pr.Status) {
		return errors.New("status must be In Development, Completed, or Project")
	}
	if !isValidOptionalURL(pr.RepoURL) {
		return errors.New("repoUrl must be a valid http(s) URL")
	}
	if !isValidOptionalURL(pr.LiveURL) {
		return errors.New("liveUrl must be a valid http(s) URL")
	}
	if pr.Slug == "" {
		pr.Slug = slugify(pr.Title)
	} else {
		pr.Slug = slugify(pr.Slug)
	}
	if pr.Slug == "" {
		return errors.New("slug could not be derived from title")
	}
	if pr.CategoryLabel == "" {
		pr.CategoryLabel = pr.Category
	}
	return nil
}

func (h *ProjectsHandler) List(c *gin.Context) {
	projects, err := h.repo.ListProjects(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to load projects"})
		return
	}
	c.JSON(http.StatusOK, projects)
}

func (h *ProjectsHandler) Create(c *gin.Context) {
	var req models.Project
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid project payload"})
		return
	}

	if err := normalizeProjectInput(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	id, err := auth.NewUUID()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to generate project id"})
		return
	}
	req.ID = id

	created, err := h.repo.CreateProject(c.Request.Context(), req)
	if err != nil {
		if strings.Contains(strings.ToLower(err.Error()), "duplicate key") {
			c.JSON(http.StatusConflict, gin.H{"error": "a project with that slug already exists"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to create project"})
		return
	}

	c.JSON(http.StatusCreated, created)
}

func (h *ProjectsHandler) Update(c *gin.Context) {
	id := strings.TrimSpace(c.Param("id"))
	var req models.Project
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid project payload"})
		return
	}

	if err := normalizeProjectInput(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	updated, err := h.repo.UpdateProject(c.Request.Context(), id, req)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			c.JSON(http.StatusNotFound, gin.H{"error": "project not found"})
			return
		}
		if strings.Contains(strings.ToLower(err.Error()), "duplicate key") {
			c.JSON(http.StatusConflict, gin.H{"error": "another project already uses that slug"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to update project"})
		return
	}

	c.JSON(http.StatusOK, updated)
}

func (h *ProjectsHandler) Delete(c *gin.Context) {
	id := strings.TrimSpace(c.Param("id"))
	if err := h.repo.DeleteProject(c.Request.Context(), id); err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			c.JSON(http.StatusNotFound, gin.H{"error": "project not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to delete project"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

func (h *ProjectsHandler) Reorder(c *gin.Context) {
	var req models.ReorderRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ids list is required"})
		return
	}
	if err := h.repo.ReorderProjects(c.Request.Context(), req.IDs); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to reorder projects"})
		return
	}
	projects, err := h.repo.ListProjects(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to reload projects"})
		return
	}
	c.JSON(http.StatusOK, projects)
}
