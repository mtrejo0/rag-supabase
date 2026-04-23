# Supabase Setup Instructions

## 1. Create a Supabase Project

1. Go to https://supabase.com/dashboard
2. Click "New Project"
3. Fill in your project details
4. Wait for the project to be provisioned

## 2. Enable pgvector Extension

1. Go to the SQL Editor in your Supabase dashboard
2. Run the SQL migration file located at `supabase/migrations/001_initial_schema.sql`
3. This will:
   - Enable the pgvector extension
   - Create the documents and document_chunks tables
   - Set up indexes for performance
   - Configure Row Level Security (RLS) policies

## 3. Create Storage Bucket

1. Go to Storage in your Supabase dashboard
2. Create a new bucket named `documents`
3. Make it private (not public)
4. Set up storage policies:
   - Users can insert their own files
   - Users can select their own files
   - Users can delete their own files

## 4. Get API Keys

1. Go to Settings > API in your Supabase dashboard
2. Copy the following:
   - Project URL
   - anon/public key
   - service_role key (keep this secret!)

## 5. Update Environment Variables

Update your `.env.local` file with your Supabase credentials:

```
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-key
OPENAI_API_KEY=your-openai-key
```

## 6. Storage Bucket Policies

After creating the `documents` bucket, add these policies in the Storage Policies section:

### INSERT Policy
```sql
((bucket_id = 'documents'::text) AND (auth.uid() = (storage.foldername(name))[1]::uuid))
```

### SELECT Policy
```sql
((bucket_id = 'documents'::text) AND (auth.uid() = (storage.foldername(name))[1]::uuid))
```

### DELETE Policy
```sql
((bucket_id = 'documents'::text) AND (auth.uid() = (storage.foldername(name))[1]::uuid))
```

This ensures users can only access files in their own folder (organized by user_id).
