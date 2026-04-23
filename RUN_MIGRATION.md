# Quick Migration Guide

## Run the Storage Policies Migration

### Step 1: Link Your Supabase Project

```bash
npx supabase link --project-ref dsqguvepeekzztmxfylu
```

You'll be prompted for your database password (the one you set when creating the Supabase project).

### Step 2: Push the Migration

```bash
npm run db:migrate
# or
npx supabase db push
```

This will run both migrations:
- `001_initial_schema.sql` (database tables)
- `002_storage_policies.sql` (storage policies)

### Step 3: Test Upload

Go to http://localhost:3000/upload and try uploading a .txt file. It should work now!

---

## Alternative: Run Manually in SQL Editor

If you prefer not to link the project, you can run the migration manually:

1. Go to Supabase Dashboard → SQL Editor
2. Open `supabase/migrations/002_storage_policies.sql`
3. Copy all the SQL
4. Paste in SQL Editor
5. Click "Run"

---

## Verify Migration

Check that policies exist:

```sql
SELECT * FROM pg_policies WHERE tablename = 'objects' AND schemaname = 'storage';
```

You should see 4 policies for the documents bucket.
