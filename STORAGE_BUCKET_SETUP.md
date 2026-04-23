# ⚠️ Storage Bucket Setup Required

## Error: "Bucket not found"

You need to create the storage bucket in Supabase before uploading files.

## Quick Fix (5 minutes)

### Step 1: Create Storage Bucket

1. Go to your Supabase Dashboard: https://supabase.com/dashboard
2. Select your project: `dsqguvepeekzztmxfylu`
3. Click **Storage** in the left sidebar
4. Click **"New bucket"** or **"Create a new bucket"**
5. Enter bucket name: `documents` (must be exactly this)
6. **Important**: Set to **Private** (uncheck "Public bucket")
7. Click **"Create bucket"**

### Step 2: Set Up Storage Policies

After creating the bucket, you need to add policies so users can upload/access their files:

1. Click on the **`documents`** bucket you just created
2. Go to the **"Policies"** tab
3. Click **"New Policy"**

#### Policy 1: SELECT (View Files)
- Click **"For full customization"** or **"Create policy"**
- **Policy name**: `Users can view own files`
- **Policy definition**: 
  ```sql
  ((bucket_id = 'documents'::text) AND (auth.uid() = (storage.foldername(name))[1]::uuid))
  ```
- **Allowed operation**: SELECT
- **Target roles**: authenticated
- Click **"Review"** then **"Save policy"**

#### Policy 2: INSERT (Upload Files)
- Click **"New Policy"** again
- **Policy name**: `Users can upload own files`
- **Policy definition**: 
  ```sql
  ((bucket_id = 'documents'::text) AND (auth.uid() = (storage.foldername(name))[1]::uuid))
  ```
- **Allowed operation**: INSERT
- **Target roles**: authenticated
- Click **"Review"** then **"Save policy"**

#### Policy 3: DELETE (Delete Files)
- Click **"New Policy"** again
- **Policy name**: `Users can delete own files`
- **Policy definition**: 
  ```sql
  ((bucket_id = 'documents'::text) AND (auth.uid() = (storage.foldername(name))[1]::uuid))
  ```
- **Allowed operation**: DELETE
- **Target roles**: authenticated
- Click **"Review"** then **"Save policy"**

### Step 3: Test Upload

1. Go back to your app: http://localhost:3000/upload
2. Try uploading a .txt file again
3. It should now work! ✅

## Alternative: Use SQL Editor (Recommended - Faster & More Reliable)

This is the easiest way to set up all policies at once:

1. Go to **SQL Editor** in Supabase Dashboard
2. Click **"New query"**
3. Paste this SQL:

```sql
-- Create policies for documents bucket
-- IMPORTANT: Make sure the bucket 'documents' exists first!

-- Policy 1: Users can view their own files
CREATE POLICY "Users can view own files"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'documents' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Policy 2: Users can upload their own files
CREATE POLICY "Users can upload own files"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'documents' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Policy 3: Users can update their own files
CREATE POLICY "Users can update own files"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'documents' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Policy 4: Users can delete their own files
CREATE POLICY "Users can delete own files"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'documents' AND
  (storage.foldername(name))[1] = auth.uid()::text
);
```

4. Click **"Run"** (or press Ctrl+Enter)
5. You should see "Success. No rows returned"

## If You Get "Policy Already Exists" Error

If you already tried creating policies and they failed, first drop them:

```sql
-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view own files" ON storage.objects;
DROP POLICY IF EXISTS "Users can upload own files" ON storage.objects;
DROP POLICY IF EXISTS "Users can update own files" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete own files" ON storage.objects;

-- Then run the CREATE POLICY statements above
```

## Verify Setup

You can verify the bucket exists:

1. Go to **Storage** in Supabase Dashboard
2. You should see a bucket named `documents`
3. Click on it - it should be empty (until you upload files)
4. Check the **Policies** tab - you should see 3 policies

## Troubleshooting

### Error: "new row violates row-level security policy"

This means the storage policies aren't set up correctly. Try this:

1. **Check if policies exist:**
   - Go to **Storage** → Click `documents` bucket → **Policies** tab
   - You should see 4 policies listed

2. **If no policies exist, use the SQL method above** (recommended)

3. **If policies exist but still getting error:**
   - The policies might have wrong configuration
   - Run this SQL to drop and recreate them:

```sql
-- Drop all existing storage policies for documents bucket
DROP POLICY IF EXISTS "Users can view own files" ON storage.objects;
DROP POLICY IF EXISTS "Users can upload own files" ON storage.objects;
DROP POLICY IF EXISTS "Users can update own files" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete own files" ON storage.objects;

-- Recreate with correct configuration
CREATE POLICY "Users can view own files"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'documents' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Users can upload own files"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'documents' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Users can update own files"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'documents' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Users can delete own files"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'documents' AND
  (storage.foldername(name))[1] = auth.uid()::text
);
```

### Still getting "Bucket not found"?
- Double-check the bucket name is exactly `documents` (lowercase, no spaces)
- Make sure you're in the correct Supabase project
- Try refreshing your browser

### "New policy" button is grayed out?
- Make sure you selected the `documents` bucket first
- Check that you have admin access to the project

### Policies not working?
- Verify you're logged in to the app
- Check that the policies are enabled (not disabled)
- Make sure the bucket is set to **Private**, not Public

## Need Help?

See the full guide in `SUPABASE_SETUP.md` section 4.
