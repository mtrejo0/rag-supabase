# Database Migration Guide

This project uses Supabase CLI for managing database migrations.

## Setup

The Supabase CLI is already installed as a dev dependency:

```bash
npm install
```

## Project Structure

```
supabase/
├── config.toml           # Supabase CLI configuration
└── migrations/           # SQL migration files
    └── 001_initial_schema.sql
```

## Available Commands

### View Status
```bash
npm run db:status
# or
npx supabase status
```

### Start Local Supabase (Optional)
```bash
npm run db:start
# Starts local PostgreSQL, pgvector, and Supabase services
```

### Stop Local Supabase
```bash
npm run db:stop
```

### Push Migrations to Remote
```bash
npm run db:migrate
# Pushes your local migrations to your remote Supabase project
```

### Reset Database
```bash
npm run db:reset
# WARNING: This will drop all data and re-run migrations
```

## Running Migrations

### Option 1: Manual (Recommended for First Time)

1. Go to your Supabase Dashboard
2. Navigate to SQL Editor
3. Copy the contents of `supabase/migrations/001_initial_schema.sql`
4. Paste and run in the SQL Editor

### Option 2: Using Supabase CLI

First, link your project:

```bash
npx supabase link --project-ref your-project-ref
```

Then push migrations:

```bash
npm run db:migrate
```

## Creating New Migrations

### Method 1: Manual SQL File

1. Create a new file in `supabase/migrations/`:
```bash
touch supabase/migrations/002_your_migration_name.sql
```

2. Write your SQL:
```sql
-- Add new column
ALTER TABLE documents ADD COLUMN description TEXT;

-- Create index
CREATE INDEX idx_documents_description ON documents(description);
```

3. Push to remote:
```bash
npm run db:migrate
```

### Method 2: Generate from Database Diff

If you made changes directly in Supabase Dashboard:

```bash
npx supabase db pull
```

This will generate a new migration file based on the diff.

## Migration Best Practices

### 1. Always Test Locally First

```bash
# Start local Supabase
npm run db:start

# Test your migration
npx supabase db reset

# If successful, push to remote
npm run db:migrate
```

### 2. Use Transactions

```sql
BEGIN;

-- Your migration steps
ALTER TABLE ...
CREATE INDEX ...

COMMIT;
```

### 3. Include Rollback Instructions

Add comments explaining how to rollback:

```sql
-- Migration: Add description column
-- Rollback: ALTER TABLE documents DROP COLUMN description;

ALTER TABLE documents ADD COLUMN description TEXT;
```

### 4. Name Migrations Clearly

Use this naming convention:
```
XXX_descriptive_name.sql
```

Examples:
- `001_initial_schema.sql`
- `002_add_document_tags.sql`
- `003_create_user_preferences.sql`

## Linking to Your Supabase Project

To use CLI commands with your remote project:

1. Get your project reference from Supabase Dashboard (Settings > General)

2. Link the project:
```bash
npx supabase link --project-ref your-project-ref
```

3. You'll be prompted for your database password

4. Verify the link:
```bash
npm run db:status
```

## Common Migration Tasks

### Add a New Column
```sql
ALTER TABLE documents 
ADD COLUMN tags TEXT[];
```

### Create a New Table
```sql
CREATE TABLE user_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  theme TEXT DEFAULT 'light',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;

-- Add policy
CREATE POLICY "Users can manage own preferences"
  ON user_preferences
  FOR ALL
  USING (auth.uid() = user_id);
```

### Add an Index
```sql
CREATE INDEX idx_document_chunks_created_at 
ON document_chunks(created_at DESC);
```

### Modify Vector Index
```sql
-- Drop old index
DROP INDEX IF EXISTS idx_document_chunks_embedding;

-- Create new with different parameters
CREATE INDEX idx_document_chunks_embedding 
ON document_chunks 
USING ivfflat (embedding vector_cosine_ops) 
WITH (lists = 200);
```

## Troubleshooting

### Migration Fails

Check the error in the output and fix the SQL. Then:

```bash
# If using local Supabase
npm run db:reset

# If using remote, you may need to manually fix in SQL Editor
```

### Can't Link Project

Make sure you have:
1. Supabase CLI installed (`npx supabase --version`)
2. Correct project reference
3. Database password
4. Network access to Supabase

### Migrations Out of Sync

View migration history:

```bash
npx supabase migration list
```

Repair if needed:

```bash
npx supabase db reset
```

## Local Development with Supabase

You can run Supabase entirely locally:

```bash
# Start all services (requires Docker)
npm run db:start

# Your local Supabase will be available at:
# API URL: http://localhost:54321
# Studio: http://localhost:54323
# DB: postgresql://postgres:postgres@localhost:54322/postgres

# Update .env.local to use local instance
NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=<shown in terminal>
```

## Environment-Specific Migrations

### Development
```bash
npx supabase db push --db-url postgresql://...dev...
```

### Production
```bash
npx supabase db push --db-url postgresql://...prod...
```

## Migration Checklist

Before running a migration:

- [ ] Tested SQL syntax
- [ ] Added rollback instructions in comments
- [ ] Considered impact on existing data
- [ ] Backed up important data (if needed)
- [ ] Tested locally first
- [ ] Reviewed RLS policies
- [ ] Updated documentation if schema changed

## Additional Resources

- [Supabase CLI Docs](https://supabase.com/docs/guides/cli)
- [Supabase Migrations Guide](https://supabase.com/docs/guides/cli/local-development#database-migrations)
- [pgvector Documentation](https://github.com/pgvector/pgvector)

## Quick Reference

```bash
# Initialize Supabase in project
npx supabase init

# Link to remote project
npx supabase link --project-ref your-project-ref

# Start local Supabase
npm run db:start

# Check status
npm run db:status

# Push migrations
npm run db:migrate

# Pull remote changes
npx supabase db pull

# Reset local database
npm run db:reset

# Stop local Supabase
npm run db:stop
```
