CREATE TABLE IF NOT EXISTS admin_users (
    id UUID PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS profile (
    id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    name TEXT NOT NULL,
    short_mark TEXT NOT NULL,
    role TEXT NOT NULL,
    headline TEXT NOT NULL,
    location TEXT NOT NULL,
    university TEXT NOT NULL,
    degree TEXT NOT NULL,
    email TEXT NOT NULL,
    github TEXT NOT NULL,
    github_handle TEXT NOT NULL,
    linkedin TEXT NOT NULL,
    linkedin_handle TEXT NOT NULL,
    hero_bio TEXT NOT NULL,
    about_paragraphs JSONB NOT NULL DEFAULT '[]'::jsonb,
    overview_ledger JSONB NOT NULL DEFAULT '[]'::jsonb,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS projects (
    id UUID PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    subtitle TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('Web', 'Mobile', 'Backend')),
    category_label TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('In Development', 'Completed', 'Project')),
    featured BOOLEAN NOT NULL DEFAULT FALSE,
    summary TEXT NOT NULL,
    problem TEXT NOT NULL,
    solution TEXT NOT NULL,
    architecture_notes JSONB NOT NULL DEFAULT '[]'::jsonb,
    stack JSONB NOT NULL DEFAULT '[]'::jsonb,
    focus_areas JSONB NOT NULL DEFAULT '[]'::jsonb,
    repo_url TEXT NOT NULL DEFAULT '',
    live_url TEXT NOT NULL DEFAULT '',
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_projects_sort_order ON projects (sort_order ASC, created_at ASC);

CREATE TABLE IF NOT EXISTS skill_groups (
    id UUID PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    items JSONB NOT NULL DEFAULT '[]'::jsonb,
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_skill_groups_sort_order ON skill_groups (sort_order ASC, created_at ASC);

CREATE TABLE IF NOT EXISTS principles (
    id UUID PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_principles_sort_order ON principles (sort_order ASC, created_at ASC);
