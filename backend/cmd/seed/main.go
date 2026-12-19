package main

import (
	"context"
	"log"
	"os"
	"strings"

	"github.com/joho/godotenv"

	"portfolio-backend/internal/auth"
	"portfolio-backend/internal/db"
	"portfolio-backend/internal/models"
	"portfolio-backend/internal/repository"
)

func main() {
	_ = godotenv.Load()

	dbURL := strings.TrimSpace(os.Getenv("DATABASE_URL"))
	if dbURL == "" {
		log.Fatal("DATABASE_URL is required")
	}

	adminEmail := strings.TrimSpace(os.Getenv("ADMIN_EMAIL"))
	adminPassword := os.Getenv("ADMIN_PASSWORD")
	if adminEmail == "" {
		log.Fatal("ADMIN_EMAIL is required")
	}
	if len(adminPassword) < 8 {
		log.Fatal("ADMIN_PASSWORD must be at least 8 characters long")
	}

	ctx := context.Background()
	pool, err := db.Connect(ctx, dbURL)
	if err != nil {
		log.Fatalf("database connection error: %v", err)
	}
	defer pool.Close()

	if err := db.Migrate(ctx, pool); err != nil {
		log.Fatalf("migration error: %v", err)
	}

	repo := repository.New(pool)

	// 1. Admin user (idempotent — won't overwrite existing password)
	adminID, err := auth.NewUUID()
	if err != nil {
		log.Fatalf("uuid error: %v", err)
	}
	hash, err := auth.HashPassword(adminPassword)
	if err != nil {
		log.Fatalf("password hash error: %v", err)
	}
	if err := repo.UpsertAdminUser(ctx, adminID, adminEmail, hash); err != nil {
		log.Fatalf("seed admin error: %v", err)
	}
	log.Printf("admin user ensured for %s", adminEmail)

	// 2. Profile (only insert if missing so re-running seed never overwrites edits)
	if _, err := repo.GetProfile(ctx); err != nil {
		_, err = repo.UpsertProfile(ctx, models.Profile{
			Name:           "Mohammedamin Sadik",
			ShortMark:      "MS",
			Role:           "Software Engineer",
			Headline:       "Full-stack web systems, mobile apps, and AI-enabled software.",
			Location:       "Ethiopia",
			University:     "Haramaya University",
			Degree:         "Software Engineering",
			Email:          "mhmmdmnsdk@gmail.com",
			Github:         "https://github.com/MohammedaminSa",
			GithubHandle:   "MohammedaminSa",
			Linkedin:       "https://www.linkedin.com/in/mohammedamin-sadik/",
			LinkedinHandle: "mohammedamin-sadik",
			HeroBio:        "Software Engineering student and developer building reliable web and mobile products end to end—from database schemas and REST APIs to responsive interfaces and applied machine learning features.",
			AboutParagraphs: []string{
				"I am a Software Engineering student at Haramaya University and a developer focused on full-stack web and mobile application development. I work across the stack—designing relational and document data models, building structured REST APIs, and delivering responsive interfaces for both web and mobile.",
				"Beyond core application engineering, I am actively deepening my work in Machine Learning and Artificial Intelligence. I am particularly interested in how predictive models and intelligent workflows can be integrated cleanly into practical software products rather than treated as isolated demos.",
				"My goal is to design, build, and deploy complete software systems that solve real operational problems—with clear architecture, maintainable codebases, and thoughtful user experience.",
			},
			OverviewLedger: []models.LedgerItem{
				{Label: "Focus", Value: "Full-Stack Web & Mobile"},
				{Label: "Core Stack", Value: "React · Node.js · Go · Django · Flutter"},
				{Label: "Data Layer", Value: "PostgreSQL · MySQL · MongoDB · Supabase"},
				{Label: "Education", Value: "Software Engineering, Haramaya Univ."},
			},
		})
		if err != nil {
			log.Fatalf("seed profile error: %v", err)
		}
		log.Println("profile seeded")
	}

	// 3. Projects
	existingProjects, err := repo.ListProjects(ctx)
	if err != nil {
		log.Fatalf("list projects error: %v", err)
	}
	if len(existingProjects) == 0 {
		seedProjects := []models.Project{
			{
				Slug:          "buildflow",
				Title:         "BuildFlow",
				Subtitle:      "Construction Management Platform",
				Category:      "Web",
				CategoryLabel: "Graduation Project · Web Platform",
				Status:        "In Development",
				Featured:      true,
				Summary:       "A web-based construction project and resource management platform designed to help construction companies coordinate projects, employees, materials, and daily operations from one system.",
				Problem:       "Construction workflows span multiple moving parts—active sites, workforce assignments, material inventories, and operational schedules. Fragmented tracking makes it difficult for teams to maintain visibility across projects and resources.",
				Solution:      "BuildFlow centralizes project coordination, employee management, material tracking, and operational workflows into a single structured web platform engineered as my Software Engineering graduation project.",
				ArchitectureNotes: []string{
					"Modular domain boundaries separating project planning, workforce records, material inventory, and operational reporting.",
					"Designed around clear data relationships to keep multi-project resource allocation consistent and traceable.",
					"Built iteratively with maintainability, role clarity, and real-world construction workflows as primary constraints.",
				},
				Stack:      []string{},
				FocusAreas: []string{"Project Coordination", "Resource Tracking", "Workforce Management", "Operations Platform"},
			},
			{
				Slug:          "gcse-ace",
				Title:         "GCSE Ace",
				Subtitle:      "Educational Mobile Application",
				Category:      "Mobile",
				CategoryLabel: "Mobile · AI Integration",
				Status:        "Project",
				Summary:       "A mobile learning application built to help General Secondary Education students prepare for exams using structured learning materials, past examination papers, and AI-powered question explanations.",
				Problem:       "Students preparing for national secondary examinations often lack a single accessible mobile workspace that combines organized study content, past papers, and immediate explanations when they get stuck.",
				Solution:      "GCSE Ace delivers study materials and past examination papers inside a responsive Flutter application, paired with AI-powered explanations to help students understand concepts behind each question.",
				ArchitectureNotes: []string{
					"Flutter and Dart mobile client structured with Riverpod for predictable, testable state management.",
					"Supabase backend integration for centralized storage of learning resources and examination content.",
					"Integrated AI explanation workflow focused on turning exam practice into active conceptual review.",
				},
				Stack:      []string{"Flutter", "Dart", "Riverpod", "Supabase"},
				FocusAreas: []string{"EdTech", "Exam Preparation", "AI Explanations"},
			},
			{
				Slug:          "findit",
				Title:         "FindIt",
				Subtitle:      "Backend-Driven Software Application",
				Category:      "Backend",
				CategoryLabel: "Backend · REST API",
				Status:        "Project",
				Summary:       "A software application emphasizing clean, structured backend architecture with Go, relational data modeling in PostgreSQL, and token-based authentication.",
				Problem:       "Practical multi-user software depends on dependable API contracts, secure credential handling, and consistent relational storage before any frontend polish can matter.",
				Solution:      "Engineered a structured Go and Gin backend backed by PostgreSQL, implementing stateless JWT authentication and bcrypt password hashing for secure user access.",
				ArchitectureNotes: []string{
					"RESTful API service built with Go and the Gin framework for clear routing and low-overhead request handling.",
					"Relational data persistence designed in PostgreSQL to support consistent queries and domain integrity.",
					"Authentication layer using bcrypt password hashing and signed JWT tokens for protected endpoints.",
				},
				Stack:      []string{"Go", "Gin", "PostgreSQL", "JWT", "bcrypt"},
				FocusAreas: []string{"API Architecture", "Authentication", "Relational Modeling"},
			},
			{
				Slug:          "kururent",
				Title:         "KuruRent.com",
				Subtitle:      "Hotel Management System",
				Category:      "Web",
				CategoryLabel: "Web Application · Hospitality",
				Status:        "Project",
				Summary:       "A hotel management and accommodation software project focused on supporting property operations and streamlining accommodation workflows.",
				Problem:       "Hospitality and accommodation businesses rely on organized coordination between room availability, guest records, and day-to-day operational tasks.",
				Solution:      "Developed as a dedicated software system to organize hotel management and accommodation workflows inside a unified, approachable interface.",
				ArchitectureNotes: []string{
					"Structured around core hospitality domain entities for accommodation records and operational tracking.",
					"Designed with usability in mind for routine front-desk and management workflows.",
					"Built to demonstrate end-to-end translation of real-world business processes into software modules.",
				},
				Stack:      []string{},
				FocusAreas: []string{"Hotel Management", "Accommodations", "Operations"},
			},
			{
				Slug:          "restaurant-management",
				Title:         "Restaurant Management System",
				Subtitle:      "Operations & Business Software",
				Category:      "Web",
				CategoryLabel: "Business System · Operations",
				Status:        "Project",
				Summary:       "A software solution built to support day-to-day restaurant operations and streamline core business processes.",
				Problem:       "Manual tracking across restaurant workflows introduces friction, slows down service coordination, and makes operational oversight harder as activity scales.",
				Solution:      "Created a structured management system that models restaurant workflows and supports organized day-to-day business operations.",
				ArchitectureNotes: []string{
					"Focused on mapping practical restaurant workflows into clear, maintainable software modules.",
					"Prioritizes straightforward operator interactions to reduce friction during busy service periods.",
					"Emphasizes clean separation between business logic, data storage, and user-facing views.",
				},
				Stack:      []string{},
				FocusAreas: []string{"Workflow Automation", "Business Processes", "Operations"},
			},
		}

		for _, pr := range seedProjects {
			id, err := auth.NewUUID()
			if err != nil {
				log.Fatalf("uuid error: %v", err)
			}
			pr.ID = id
			if _, err := repo.CreateProject(ctx, pr); err != nil {
				log.Fatalf("seed project %s error: %v", pr.Title, err)
			}
		}
		log.Printf("seeded %d projects", len(seedProjects))
	}

	// 4. Skill Groups
	existingSkills, err := repo.ListSkillGroups(ctx)
	if err != nil {
		log.Fatalf("list skills error: %v", err)
	}
	if len(existingSkills) == 0 {
		seedSkills := []models.SkillGroup{
			{
				Title:       "Frontend",
				Description: "Accessible, responsive web interfaces built with structured component hierarchies and clean state flow.",
				Items:       []string{"React.js", "JavaScript", "TypeScript", "HTML", "CSS", "Tailwind CSS"},
			},
			{
				Title:       "Backend",
				Description: "Maintainable REST APIs, authentication flows, and server-side architecture across modern runtimes.",
				Items:       []string{"Node.js", "Express.js", "Go", "Gin", "Python", "Django", "REST APIs"},
			},
			{
				Title:       "Mobile",
				Description: "Cross-platform mobile apps with predictable state management, clean routing, and backend connectivity.",
				Items:       []string{"Flutter", "Dart", "Riverpod", "GoRouter"},
			},
			{
				Title:       "Databases & Services",
				Description: "Relational and document modeling paired with managed authentication and cloud backend services.",
				Items:       []string{"PostgreSQL", "MySQL", "MongoDB", "Firebase", "Supabase"},
			},
			{
				Title:       "Machine Learning & AI",
				Description: "Foundational ML exploration, data analysis, and integrating intelligent capabilities into real products.",
				Items:       []string{"Python", "ML Fundamentals", "Data Analysis", "AI Integration"},
			},
			{
				Title:       "Tools & Workflow",
				Description: "Day-to-day engineering, API testing, version control, mobile emulation, and interface design tooling.",
				Items:       []string{"Git", "GitHub", "VS Code", "Android Studio", "Postman", "Figma"},
			},
		}
		for _, sg := range seedSkills {
			id, err := auth.NewUUID()
			if err != nil {
				log.Fatalf("uuid error: %v", err)
			}
			sg.ID = id
			if _, err := repo.CreateSkillGroup(ctx, sg); err != nil {
				log.Fatalf("seed skill group %s error: %v", sg.Title, err)
			}
		}
		log.Printf("seeded %d skill groups", len(seedSkills))
	}

	// 5. Principles
	existingPrinciples, err := repo.ListPrinciples(ctx)
	if err != nil {
		log.Fatalf("list principles error: %v", err)
	}
	if len(existingPrinciples) == 0 {
		seedPrinciples := []models.Principle{
			{
				Title:       "End-to-End Ownership",
				Description: "From schema design and API contracts to responsive web and mobile interfaces, I think in complete systems rather than isolated layers.",
			},
			{
				Title:       "Clarity Over Complexity",
				Description: "Simple, maintainable architecture scales further than clever abstractions. I prioritize readable code, clear boundaries, and predictable state.",
			},
			{
				Title:       "Applied Intelligence",
				Description: "I focus on bringing Machine Learning and AI directly into practical software products where they genuinely improve usability and decision-making.",
			},
		}
		for _, p := range seedPrinciples {
			id, err := auth.NewUUID()
			if err != nil {
				log.Fatalf("uuid error: %v", err)
			}
			p.ID = id
			if _, err := repo.CreatePrinciple(ctx, p); err != nil {
				log.Fatalf("seed principle %s error: %v", p.Title, err)
			}
		}
		log.Printf("seeded %d principles", len(seedPrinciples))
	}

	log.Println("seed complete")
}
