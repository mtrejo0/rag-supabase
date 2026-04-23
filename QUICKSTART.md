# Quick Start Guide

Get your RAG application running in 10 minutes!

## Prerequisites

- Node.js 18+
- Supabase account (free tier works)
- OpenAI API key

## Step-by-Step Setup

### 1. Install Dependencies (2 min)

```bash
npm install
```

### 2. Create Supabase Project (3 min)

1. Go to https://supabase.com/dashboard
2. Click "New Project"
3. Fill in project name and database password
4. Wait for project to be ready

### 3. Set Up Database (2 min)

1. In Supabase dashboard, go to SQL Editor
2. Click "New Query"
3. Copy and paste the entire content of `supabase/migrations/001_initial_schema.sql`
4. Click "Run"

### 4. Create Storage Bucket (1 min)

1. Go to Storage in Supabase dashboard
2. Click "Create a new bucket"
3. Name it `documents`
4. Make it **Private** (not public)
5. Click "Create bucket"

### 5. Set Up Storage Policies (1 min)

1. Click on the `documents` bucket
2. Go to "Policies" tab
3. Click "New Policy" and select "Custom"
4. Create these three policies:

**Policy 1: SELECT**
- Name: Users can select own files
- Target roles: authenticated
- Policy: `((bucket_id = 'documents'::text) AND (auth.uid() = (storage.foldername(name))[1]::uuid))`

**Policy 2: INSERT**
- Name: Users can insert own files
- Target roles: authenticated  
- Policy: `((bucket_id = 'documents'::text) AND (auth.uid() = (storage.foldername(name))[1]::uuid))`

**Policy 3: DELETE**
- Name: Users can delete own files
- Target roles: authenticated
- Policy: `((bucket_id = 'documents'::text) AND (auth.uid() = (storage.foldername(name))[1]::uuid))`

### 6. Get API Keys (1 min)

1. Go to Settings > API in Supabase dashboard
2. Copy these values:
   - Project URL
   - anon/public key
   - service_role key (keep secret!)

### 7. Configure Environment (1 min)

Create `.env.local` file:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
OPENAI_API_KEY=sk-your-openai-key-here
```

### 8. Start the App!

```bash
npm run dev
```

Open http://localhost:3000

## First Steps

1. **Sign Up**: Create an account at `/signup`
2. **Upload**: Go to `/upload` and upload a .txt file
3. **Chat**: Go to `/chat` and ask questions!

## Example Questions

After uploading a document, try:
- "What is this document about?"
- "Summarize the main points"
- "Find information about [topic]"

## Troubleshooting

### "Upload failed"
- Check your OpenAI API key is valid
- Ensure file is .txt format
- Check file is under 10MB

### "No results found"
- Make sure you uploaded documents first
- Check the SQL migration ran successfully
- Verify pgvector extension is enabled

### "Authentication error"
- Clear browser cookies
- Check Supabase URL and keys in `.env.local`
- Make sure you copied the right keys

## Need Help?

Check the full [README.md](./README.md) for detailed documentation.
