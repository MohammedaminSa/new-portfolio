package repository

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"portfolio-backend/internal/models"
)

var ErrNotFound = errors.New("record not found")

type Repository struct {
	pool *pgxpool.Pool
}

func New(pool *pgxpool.Pool) *Repository {
	return &Repository{pool: pool}
}

func formatIndex(pos int) string {
	return fmt.Sprintf("%02d", pos+1)
}

func ensureStringSlice(in []string) []string {
	if in == nil {
		return []string{}
	}
	return in
}

func ensureLedgerSlice(in []models.LedgerItem) []models.LedgerItem {
	if in == nil {
		return []models.LedgerItem{}
	}
	return in
}

// --- Admin Users ---

func (r *Repository) GetAdminByEmail(ctx context.Context, email string) (models.AdminUser, error) {
	var u models.AdminUser
	err := r.pool.QueryRow(ctx, `
		SELECT id, email, password_hash, created_at, updated_at
		FROM admin_users
		WHERE LOWER(email) = LOWER($1)
	`, email).Scan(&u.ID, &u.Email, &u.PasswordHash, &u.CreatedAt, &u.UpdatedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return models.AdminUser{}, ErrNotFound
	}
	return u, err
}

func (r *Repository) GetAdminByID(ctx context.Context, id string) (models.AdminUser, error) {
	var u models.AdminUser
	err := r.pool.QueryRow(ctx, `
		SELECT id, email, password_hash, created_at, updated_at
		FROM admin_users
		WHERE id = $1
	`, id).Scan(&u.ID, &u.Email, &u.PasswordHash, &u.CreatedAt, &u.UpdatedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return models.AdminUser{}, ErrNotFound
	}
	return u, err
}

func (r *Repository) UpsertAdminUser(ctx context.Context, id, email, passwordHash string) error {
	_, err := r.pool.Exec(ctx, `
		INSERT INTO admin_users (id, email, password_hash)
		VALUES ($1, $2, $3)
		ON CONFLICT (email) DO NOTHING
	`, id, email, passwordHash)
	return err
}

func (r *Repository) UpdateAdminPassword(ctx context.Context, id, passwordHash string) error {
	tag, err := r.pool.Exec(ctx, `
		UPDATE admin_users
		SET password_hash = $2, updated_at = NOW()
		WHERE id = $1
	`, id, passwordHash)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrNotFound
	}
	return nil
}

// --- Profile ---

func (r *Repository) GetProfile(ctx context.Context) (models.Profile, error) {
	var p models.Profile
	var aboutRaw, ledgerRaw []byte

	err := r.pool.QueryRow(ctx, `
		SELECT name, short_mark, role, headline, location, university, degree,
		       email, github, github_handle, linkedin, linkedin_handle,
		       hero_bio, about_paragraphs, overview_ledger, updated_at
		FROM profile
		WHERE id = 1
	`).Scan(
		&p.Name, &p.ShortMark, &p.Role, &p.Headline, &p.Location, &p.University, &p.Degree,
		&p.Email, &p.Github, &p.GithubHandle, &p.Linkedin, &p.LinkedinHandle,
		&p.HeroBio, &aboutRaw, &ledgerRaw, &p.UpdatedAt,
	)
	if errors.Is(err, pgx.ErrNoRows) {
		return models.Profile{}, ErrNotFound
	}
	if err != nil {
		return models.Profile{}, err
	}

	if err := json.Unmarshal(aboutRaw, &p.AboutParagraphs); err != nil {
		return models.Profile{}, err
	}
	if err := json.Unmarshal(ledgerRaw, &p.OverviewLedger); err != nil {
		return models.Profile{}, err
	}

	p.AboutParagraphs = ensureStringSlice(p.AboutParagraphs)
	p.OverviewLedger = ensureLedgerSlice(p.OverviewLedger)
	return p, nil
}

func (r *Repository) UpsertProfile(ctx context.Context, p models.Profile) (models.Profile, error) {
	aboutJSON, err := json.Marshal(ensureStringSlice(p.AboutParagraphs))
	if err != nil {
		return models.Profile{}, err
	}
	ledgerJSON, err := json.Marshal(ensureLedgerSlice(p.OverviewLedger))
	if err != nil {
		return models.Profile{}, err
	}

	err = r.pool.QueryRow(ctx, `
		INSERT INTO profile (
			id, name, short_mark, role, headline, location, university, degree,
			email, github, github_handle, linkedin, linkedin_handle,
			hero_bio, about_paragraphs, overview_ledger, updated_at
		) VALUES (
			1, $1, $2, $3, $4, $5, $6, $7,
			$8, $9, $10, $11, $12,
			$13, $14::jsonb, $15::jsonb, NOW()
		)
		ON CONFLICT (id) DO UPDATE SET
			name = EXCLUDED.name,
			short_mark = EXCLUDED.short_mark,
			role = EXCLUDED.role,
			headline = EXCLUDED.headline,
			location = EXCLUDED.location,
			university = EXCLUDED.university,
			degree = EXCLUDED.degree,
			email = EXCLUDED.email,
			github = EXCLUDED.github,
			github_handle = EXCLUDED.github_handle,
			linkedin = EXCLUDED.linkedin,
			linkedin_handle = EXCLUDED.linkedin_handle,
			hero_bio = EXCLUDED.hero_bio,
			about_paragraphs = EXCLUDED.about_paragraphs,
			overview_ledger = EXCLUDED.overview_ledger,
			updated_at = NOW()
		RETURNING updated_at
	`,
		p.Name, p.ShortMark, p.Role, p.Headline, p.Location, p.University, p.Degree,
		p.Email, p.Github, p.GithubHandle, p.Linkedin, p.LinkedinHandle,
		p.HeroBio, aboutJSON, ledgerJSON,
	).Scan(&p.UpdatedAt)
	if err != nil {
		return models.Profile{}, err
	}

	p.AboutParagraphs = ensureStringSlice(p.AboutParagraphs)
	p.OverviewLedger = ensureLedgerSlice(p.OverviewLedger)
	return p, nil
}

// --- Projects ---

func (r *Repository) ListProjects(ctx context.Context) ([]models.Project, error) {
	rows, err := r.pool.Query(ctx, `
		SELECT id, slug, title, subtitle, category, category_label, status, featured,
		       summary, problem, solution, architecture_notes, stack, focus_areas,
		       repo_url, live_url, sort_order, created_at, updated_at
		FROM projects
		ORDER BY sort_order ASC, created_at ASC
	`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	projects := make([]models.Project, 0)
	for rows.Next() {
		var pr models.Project
		var notesRaw, stackRaw, focusRaw []byte
		if err := rows.Scan(
			&pr.ID, &pr.Slug, &pr.Title, &pr.Subtitle, &pr.Category, &pr.CategoryLabel, &pr.Status, &pr.Featured,
			&pr.Summary, &pr.Problem, &pr.Solution, &notesRaw, &stackRaw, &focusRaw,
			&pr.RepoURL, &pr.LiveURL, &pr.SortOrder, &pr.CreatedAt, &pr.UpdatedAt,
		); err != nil {
			return nil, err
		}
		if err := json.Unmarshal(notesRaw, &pr.ArchitectureNotes); err != nil {
			return nil, err
		}
		if err := json.Unmarshal(stackRaw, &pr.Stack); err != nil {
			return nil, err
		}
		if err := json.Unmarshal(focusRaw, &pr.FocusAreas); err != nil {
			return nil, err
		}
		pr.ArchitectureNotes = ensureStringSlice(pr.ArchitectureNotes)
		pr.Stack = ensureStringSlice(pr.Stack)
		pr.FocusAreas = ensureStringSlice(pr.FocusAreas)
		pr.Index = formatIndex(len(projects))
		projects = append(projects, pr)
	}
	return projects, rows.Err()
}

func (r *Repository) CreateProject(ctx context.Context, pr models.Project) (models.Project, error) {
	notesJSON, err := json.Marshal(ensureStringSlice(pr.ArchitectureNotes))
	if err != nil {
		return models.Project{}, err
	}
	stackJSON, err := json.Marshal(ensureStringSlice(pr.Stack))
	if err != nil {
		return models.Project{}, err
	}
	focusJSON, err := json.Marshal(ensureStringSlice(pr.FocusAreas))
	if err != nil {
		return models.Project{}, err
	}

	var nextOrder int
	if err := r.pool.QueryRow(ctx, `SELECT COALESCE(MAX(sort_order), -1) + 1 FROM projects`).Scan(&nextOrder); err != nil {
		return models.Project{}, err
	}
	pr.SortOrder = nextOrder

	err = r.pool.QueryRow(ctx, `
		INSERT INTO projects (
			id, slug, title, subtitle, category, category_label, status, featured,
			summary, problem, solution, architecture_notes, stack, focus_areas,
			repo_url, live_url, sort_order
		) VALUES (
			$1, $2, $3, $4, $5, $6, $7, $8,
			$9, $10, $11, $12::jsonb, $13::jsonb, $14::jsonb,
			$15, $16, $17
		)
		RETURNING created_at, updated_at
	`,
		pr.ID, pr.Slug, pr.Title, pr.Subtitle, pr.Category, pr.CategoryLabel, pr.Status, pr.Featured,
		pr.Summary, pr.Problem, pr.Solution, notesJSON, stackJSON, focusJSON,
		pr.RepoURL, pr.LiveURL, pr.SortOrder,
	).Scan(&pr.CreatedAt, &pr.UpdatedAt)
	if err != nil {
		return models.Project{}, err
	}

	pr.ArchitectureNotes = ensureStringSlice(pr.ArchitectureNotes)
	pr.Stack = ensureStringSlice(pr.Stack)
	pr.FocusAreas = ensureStringSlice(pr.FocusAreas)
	pr.Index = formatIndex(pr.SortOrder)
	return pr, nil
}

func (r *Repository) UpdateProject(ctx context.Context, id string, pr models.Project) (models.Project, error) {
	notesJSON, err := json.Marshal(ensureStringSlice(pr.ArchitectureNotes))
	if err != nil {
		return models.Project{}, err
	}
	stackJSON, err := json.Marshal(ensureStringSlice(pr.Stack))
	if err != nil {
		return models.Project{}, err
	}
	focusJSON, err := json.Marshal(ensureStringSlice(pr.FocusAreas))
	if err != nil {
		return models.Project{}, err
	}

	pr.ID = id
	err = r.pool.QueryRow(ctx, `
		UPDATE projects SET
			slug = $2,
			title = $3,
			subtitle = $4,
			category = $5,
			category_label = $6,
			status = $7,
			featured = $8,
			summary = $9,
			problem = $10,
			solution = $11,
			architecture_notes = $12::jsonb,
			stack = $13::jsonb,
			focus_areas = $14::jsonb,
			repo_url = $15,
			live_url = $16,
			updated_at = NOW()
		WHERE id = $1
		RETURNING sort_order, created_at, updated_at
	`,
		id, pr.Slug, pr.Title, pr.Subtitle, pr.Category, pr.CategoryLabel, pr.Status, pr.Featured,
		pr.Summary, pr.Problem, pr.Solution, notesJSON, stackJSON, focusJSON,
		pr.RepoURL, pr.LiveURL,
	).Scan(&pr.SortOrder, &pr.CreatedAt, &pr.UpdatedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return models.Project{}, ErrNotFound
	}
	if err != nil {
		return models.Project{}, err
	}

	pr.ArchitectureNotes = ensureStringSlice(pr.ArchitectureNotes)
	pr.Stack = ensureStringSlice(pr.Stack)
	pr.FocusAreas = ensureStringSlice(pr.FocusAreas)
	pr.Index = formatIndex(pr.SortOrder)
	return pr, nil
}

func (r *Repository) DeleteProject(ctx context.Context, id string) error {
	tag, err := r.pool.Exec(ctx, `DELETE FROM projects WHERE id = $1`, id)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrNotFound
	}
	return nil
}

func (r *Repository) ReorderProjects(ctx context.Context, ids []string) error {
	return r.reorderTable(ctx, "projects", ids)
}

// --- Skill Groups ---

func (r *Repository) ListSkillGroups(ctx context.Context) ([]models.SkillGroup, error) {
	rows, err := r.pool.Query(ctx, `
		SELECT id, title, description, items, sort_order, created_at, updated_at
		FROM skill_groups
		ORDER BY sort_order ASC, created_at ASC
	`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	groups := make([]models.SkillGroup, 0)
	for rows.Next() {
		var g models.SkillGroup
		var itemsRaw []byte
		if err := rows.Scan(&g.ID, &g.Title, &g.Description, &itemsRaw, &g.SortOrder, &g.CreatedAt, &g.UpdatedAt); err != nil {
			return nil, err
		}
		if err := json.Unmarshal(itemsRaw, &g.Items); err != nil {
			return nil, err
		}
		g.Items = ensureStringSlice(g.Items)
		g.Index = formatIndex(len(groups))
		groups = append(groups, g)
	}
	return groups, rows.Err()
}

func (r *Repository) CreateSkillGroup(ctx context.Context, g models.SkillGroup) (models.SkillGroup, error) {
	itemsJSON, err := json.Marshal(ensureStringSlice(g.Items))
	if err != nil {
		return models.SkillGroup{}, err
	}
	var nextOrder int
	if err := r.pool.QueryRow(ctx, `SELECT COALESCE(MAX(sort_order), -1) + 1 FROM skill_groups`).Scan(&nextOrder); err != nil {
		return models.SkillGroup{}, err
	}
	g.SortOrder = nextOrder

	err = r.pool.QueryRow(ctx, `
		INSERT INTO skill_groups (id, title, description, items, sort_order)
		VALUES ($1, $2, $3, $4::jsonb, $5)
		RETURNING created_at, updated_at
	`, g.ID, g.Title, g.Description, itemsJSON, g.SortOrder).Scan(&g.CreatedAt, &g.UpdatedAt)
	if err != nil {
		return models.SkillGroup{}, err
	}
	g.Items = ensureStringSlice(g.Items)
	g.Index = formatIndex(g.SortOrder)
	return g, nil
}

func (r *Repository) UpdateSkillGroup(ctx context.Context, id string, g models.SkillGroup) (models.SkillGroup, error) {
	itemsJSON, err := json.Marshal(ensureStringSlice(g.Items))
	if err != nil {
		return models.SkillGroup{}, err
	}
	g.ID = id
	err = r.pool.QueryRow(ctx, `
		UPDATE skill_groups
		SET title = $2, description = $3, items = $4::jsonb, updated_at = NOW()
		WHERE id = $1
		RETURNING sort_order, created_at, updated_at
	`, id, g.Title, g.Description, itemsJSON).Scan(&g.SortOrder, &g.CreatedAt, &g.UpdatedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return models.SkillGroup{}, ErrNotFound
	}
	if err != nil {
		return models.SkillGroup{}, err
	}
	g.Items = ensureStringSlice(g.Items)
	g.Index = formatIndex(g.SortOrder)
	return g, nil
}

func (r *Repository) DeleteSkillGroup(ctx context.Context, id string) error {
	tag, err := r.pool.Exec(ctx, `DELETE FROM skill_groups WHERE id = $1`, id)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrNotFound
	}
	return nil
}

func (r *Repository) ReorderSkillGroups(ctx context.Context, ids []string) error {
	return r.reorderTable(ctx, "skill_groups", ids)
}

// --- Principles ---

func (r *Repository) ListPrinciples(ctx context.Context) ([]models.Principle, error) {
	rows, err := r.pool.Query(ctx, `
		SELECT id, title, description, sort_order, created_at, updated_at
		FROM principles
		ORDER BY sort_order ASC, created_at ASC
	`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	list := make([]models.Principle, 0)
	for rows.Next() {
		var p models.Principle
		if err := rows.Scan(&p.ID, &p.Title, &p.Description, &p.SortOrder, &p.CreatedAt, &p.UpdatedAt); err != nil {
			return nil, err
		}
		p.Index = formatIndex(len(list))
		list = append(list, p)
	}
	return list, rows.Err()
}

func (r *Repository) CreatePrinciple(ctx context.Context, p models.Principle) (models.Principle, error) {
	var nextOrder int
	if err := r.pool.QueryRow(ctx, `SELECT COALESCE(MAX(sort_order), -1) + 1 FROM principles`).Scan(&nextOrder); err != nil {
		return models.Principle{}, err
	}
	p.SortOrder = nextOrder

	err := r.pool.QueryRow(ctx, `
		INSERT INTO principles (id, title, description, sort_order)
		VALUES ($1, $2, $3, $4)
		RETURNING created_at, updated_at
	`, p.ID, p.Title, p.Description, p.SortOrder).Scan(&p.CreatedAt, &p.UpdatedAt)
	if err != nil {
		return models.Principle{}, err
	}
	p.Index = formatIndex(p.SortOrder)
	return p, nil
}

func (r *Repository) UpdatePrinciple(ctx context.Context, id string, p models.Principle) (models.Principle, error) {
	p.ID = id
	err := r.pool.QueryRow(ctx, `
		UPDATE principles
		SET title = $2, description = $3, updated_at = NOW()
		WHERE id = $1
		RETURNING sort_order, created_at, updated_at
	`, id, p.Title, p.Description).Scan(&p.SortOrder, &p.CreatedAt, &p.UpdatedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return models.Principle{}, ErrNotFound
	}
	if err != nil {
		return models.Principle{}, err
	}
	p.Index = formatIndex(p.SortOrder)
	return p, nil
}

func (r *Repository) DeletePrinciple(ctx context.Context, id string) error {
	tag, err := r.pool.Exec(ctx, `DELETE FROM principles WHERE id = $1`, id)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrNotFound
	}
	return nil
}

func (r *Repository) ReorderPrinciples(ctx context.Context, ids []string) error {
	return r.reorderTable(ctx, "principles", ids)
}

// --- Full Snapshot ---

func (r *Repository) GetPortfolioSnapshot(ctx context.Context) (models.PortfolioSnapshot, error) {
	profile, err := r.GetProfile(ctx)
	if err != nil {
		return models.PortfolioSnapshot{}, err
	}
	projects, err := r.ListProjects(ctx)
	if err != nil {
		return models.PortfolioSnapshot{}, err
	}
	skills, err := r.ListSkillGroups(ctx)
	if err != nil {
		return models.PortfolioSnapshot{}, err
	}
	principles, err := r.ListPrinciples(ctx)
	if err != nil {
		return models.PortfolioSnapshot{}, err
	}
	return models.PortfolioSnapshot{
		Profile:     profile,
		Projects:    projects,
		SkillGroups: skills,
		Principles:  principles,
	}, nil
}

func (r *Repository) reorderTable(ctx context.Context, table string, ids []string) error {
	var query string
	switch table {
	case "projects":
		query = `UPDATE projects SET sort_order = $2, updated_at = NOW() WHERE id = $1`
	case "skill_groups":
		query = `UPDATE skill_groups SET sort_order = $2, updated_at = NOW() WHERE id = $1`
	case "principles":
		query = `UPDATE principles SET sort_order = $2, updated_at = NOW() WHERE id = $1`
	default:
		return errors.New("unsupported table for reorder")
	}

	tx, err := r.pool.Begin(ctx)
	if err != nil {
		return err
	}
	defer func() { _ = tx.Rollback(ctx) }()

	for idx, id := range ids {
		if _, err := tx.Exec(ctx, query, id, idx); err != nil {
			return err
		}
	}

	return tx.Commit(ctx)
}
