package models

import "time"

type LedgerItem struct {
	Label string `json:"label"`
	Value string `json:"value"`
}

type AdminUser struct {
	ID           string    `json:"id"`
	Email        string    `json:"email"`
	PasswordHash string    `json:"-"`
	CreatedAt    time.Time `json:"createdAt"`
	UpdatedAt    time.Time `json:"updatedAt"`
}

type Profile struct {
	Name            string       `json:"name"`
	ShortMark       string       `json:"shortMark"`
	Role            string       `json:"role"`
	Headline        string       `json:"headline"`
	Location        string       `json:"location"`
	University      string       `json:"university"`
	Degree          string       `json:"degree"`
	Email           string       `json:"email"`
	Github          string       `json:"github"`
	GithubHandle    string       `json:"githubHandle"`
	Linkedin        string       `json:"linkedin"`
	LinkedinHandle  string       `json:"linkedinHandle"`
	HeroBio         string       `json:"heroBio"`
	AboutParagraphs []string     `json:"aboutParagraphs"`
	OverviewLedger  []LedgerItem `json:"overviewLedger"`
	UpdatedAt       time.Time    `json:"updatedAt"`
}

type Project struct {
	ID                string    `json:"id"`
	Index             string    `json:"index"`
	Slug              string    `json:"slug"`
	Title             string    `json:"title"`
	Subtitle          string    `json:"subtitle"`
	Category          string    `json:"category"`
	CategoryLabel     string    `json:"categoryLabel"`
	Status            string    `json:"status"`
	Featured          bool      `json:"featured"`
	Summary           string    `json:"summary"`
	Problem           string    `json:"problem"`
	Solution          string    `json:"solution"`
	ArchitectureNotes []string  `json:"architectureNotes"`
	Stack             []string  `json:"stack"`
	FocusAreas        []string  `json:"focusAreas"`
	RepoURL           string    `json:"repoUrl,omitempty"`
	LiveURL           string    `json:"liveUrl,omitempty"`
	SortOrder         int       `json:"sortOrder"`
	CreatedAt         time.Time `json:"createdAt"`
	UpdatedAt         time.Time `json:"updatedAt"`
}

type SkillGroup struct {
	ID          string    `json:"id"`
	Index       string    `json:"index"`
	Title       string    `json:"title"`
	Description string    `json:"description"`
	Items       []string  `json:"items"`
	SortOrder   int       `json:"sortOrder"`
	CreatedAt   time.Time `json:"createdAt"`
	UpdatedAt   time.Time `json:"updatedAt"`
}

type Principle struct {
	ID          string    `json:"id"`
	Index       string    `json:"index"`
	Title       string    `json:"title"`
	Description string    `json:"description"`
	SortOrder   int       `json:"sortOrder"`
	CreatedAt   time.Time `json:"createdAt"`
	UpdatedAt   time.Time `json:"updatedAt"`
}

type PortfolioSnapshot struct {
	Profile     Profile      `json:"profile"`
	Projects    []Project    `json:"projects"`
	SkillGroups []SkillGroup `json:"skillGroups"`
	Principles  []Principle  `json:"principles"`
}

type ReorderRequest struct {
	IDs []string `json:"ids" binding:"required,min=1"`
}
