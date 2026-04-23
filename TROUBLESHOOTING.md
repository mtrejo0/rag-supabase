# Troubleshooting Guide

Common issues and their solutions for the RAG Supabase Application.

## Installation Issues

### npm install fails

**Problem**: Dependencies fail to install

**Solutions**:
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and package-lock.json
rm -rf node_modules package-lock.json

# Reinstall
npm install
```

### Permission denied errors

**Problem**: EACCES errors during installation

**Solution**:
```bash
# Fix npm permissions (Mac/Linux)
sudo chown -R $(whoami) ~/.npm

# Or use nvm to manage Node.js
```

## Supabase Setup Issues

### pgvector extension not available

**Problem**: CREATE EXTENSION vector fails

**Solutions**:
- Ensure you're on a paid Supabase plan or have pgvector enabled
- Contact Supabase support to enable pgvector
- Alternative: Use Supabase's built-in vector support

### RLS policies not working

**Problem**: Users can see each other's documents

**Solutions**:
1. Check RLS is enabled:
```sql
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_chunks ENABLE ROW LEVEL SECURITY;
```

2. Verify policies exist:
```sql
SELECT * FROM pg_policies WHERE tablename IN ('documents', 'document_chunks');
```

3. Test with different users to confirm isolation

### Storage bucket policies failing

**Problem**: Cannot upload/download files

**Solutions**:
1. Verify bucket name is exactly `documents`
2. Check bucket is set to **Private** (not public)
3. Ensure policies use correct syntax:
```sql
((bucket_id = 'documents'::text) AND (auth.uid() = (storage.foldername(name))[1]::uuid))
```

## Authentication Issues

### Cannot sign up

**Problem**: Signup fails with error

**Solutions**:
- Check Supabase email settings (Settings > Auth)
- Verify email confirmation is disabled for development
- Check password meets requirements (6+ chars)
- Look at browser console for errors

### Stuck on login page after signin

**Problem**: Login succeeds but redirects back to login

**Solutions**:
1. Clear browser cookies
2. Check middleware.ts is present
3. Verify environment variables are loaded:
```bash
echo $NEXT_PUBLIC_SUPABASE_URL
```

4. Restart development server

### Session expires immediately

**Problem**: Gets logged out right after login

**Solutions**:
- Check cookie settings in Supabase dashboard
- Ensure middleware is configured correctly
- Verify SSL/TLS in production
- Check browser cookie settings

## Upload Issues

### Upload fails silently

**Problem**: File upload shows no error but doesn't work

**Solutions**:
1. Check browser console for errors
2. Verify API route is accessible: `curl http://localhost:3000/api/upload`
3. Check file size (must be < 10MB)
4. Ensure file is .txt format
5. Look at server logs

### Embedding generation fails

**Problem**: Upload succeeds but embeddings not created

**Solutions**:
1. Verify OpenAI API key:
```bash
curl https://api.openai.com/v1/models \
  -H "Authorization: Bearer $OPENAI_API_KEY"
```

2. Check OpenAI API quota/billing
3. Verify model name is correct (text-embedding-3-small)
4. Look for rate limiting errors

### Storage quota exceeded

**Problem**: Cannot upload more files

**Solutions**:
- Check Supabase storage quota in dashboard
- Delete old documents to free space
- Upgrade Supabase plan
- Implement file size limits

## Chat Issues

### No search results found

**Problem**: Chat returns "couldn't find relevant information"

**Solutions**:
1. Verify documents are uploaded
2. Check embeddings exist:
```sql
SELECT COUNT(*) FROM document_chunks WHERE embedding IS NOT NULL;
```

3. Lower similarity threshold in `/api/chat/route.ts`:
```typescript
match_threshold: 0.3, // instead of 0.5
```

4. Check vector function exists:
```sql
SELECT * FROM pg_proc WHERE proname = 'match_document_chunks';
```

### Chat API timing out

**Problem**: Requests take too long or timeout

**Solutions**:
- Increase API timeout in route.ts
- Check OpenAI API status
- Reduce chunk count from 3 to 2
- Optimize vector index

### Sources not displaying

**Problem**: Chat works but no sources shown

**Solutions**:
1. Check API response includes sources
2. Verify SourceReference type matches data
3. Look at browser console errors
4. Check if sources array is empty

## Performance Issues

### Slow vector search

**Problem**: Chat takes long to respond

**Solutions**:
1. Rebuild vector index:
```sql
REINDEX INDEX idx_document_chunks_embedding;
```

2. Increase IVFFlat lists:
```sql
CREATE INDEX idx_document_chunks_embedding 
ON document_chunks 
USING ivfflat (embedding vector_cosine_ops) 
WITH (lists = 200); -- increased from 100
```

3. Reduce document/chunk count for testing

### Page load slow

**Problem**: Pages take long to load

**Solutions**:
- Enable Next.js caching
- Add loading.tsx files
- Optimize images
- Use server components where possible
- Enable Turbopack (already enabled)

## Build & Deployment Issues

### Build fails with TypeScript errors

**Problem**: `npm run build` shows type errors

**Solutions**:
```bash
# Check TypeScript config
npx tsc --noEmit

# Fix common issues
npm install --save-dev @types/node @types/react @types/react-dom
```

### Environment variables not working in production

**Problem**: Works locally but not in production

**Solutions**:
- Add env vars to deployment platform (Vercel, etc.)
- Check variable names match exactly
- Prefix client vars with NEXT_PUBLIC_
- Restart after adding vars

### Build succeeds but app crashes

**Problem**: Production build runs but crashes

**Solutions**:
1. Check build logs for warnings
2. Test production build locally:
```bash
npm run build
npm start
```
3. Check all API routes have proper error handling
4. Verify all environment variables are set

## Database Issues

### Cannot connect to database

**Problem**: Database queries fail

**Solutions**:
- Verify Supabase project is running
- Check connection string/URL
- Test with Supabase SQL Editor
- Check for IP restrictions

### Queries are slow

**Problem**: Database operations take too long

**Solutions**:
1. Add missing indexes
2. Check query plans:
```sql
EXPLAIN ANALYZE SELECT * FROM documents WHERE user_id = '...';
```
3. Optimize RLS policies
4. Consider connection pooling

## Common Error Messages

### "Unauthorized"
- User not logged in
- Session expired
- Check auth middleware

### "Document not found"
- Wrong document ID
- Document belongs to different user
- RLS policy blocking access

### "Failed to generate embeddings"
- OpenAI API key invalid
- Rate limit exceeded
- Network issues
- Model not available

### "Storage error"
- Bucket doesn't exist
- Policy not configured
- File size too large
- Invalid file path

## Getting More Help

### Enable Debug Logging

Add to `.env.local`:
```bash
NEXT_PUBLIC_DEBUG=true
```

### Check Logs

**Browser Console**:
- Right-click > Inspect > Console
- Look for red errors

**Server Logs**:
- Check terminal where `npm run dev` is running
- Look for stack traces

**Supabase Logs**:
- Dashboard > Logs
- API, Auth, and Database logs available

### Report Issues

When reporting issues, include:
1. Error message (full text)
2. Steps to reproduce
3. Browser and OS version
4. Screenshot if applicable
5. Relevant log entries

### Community Resources

- Supabase Discord: https://discord.supabase.com
- Next.js Discussions: https://github.com/vercel/next.js/discussions
- OpenAI Community: https://community.openai.com

## Prevention Tips

### Regular Maintenance

1. Keep dependencies updated:
```bash
npm outdated
npm update
```

2. Monitor API usage:
- OpenAI usage dashboard
- Supabase database size
- Storage usage

3. Test regularly:
- Try signup/login
- Upload test documents
- Run sample queries

### Best Practices

- Always use .env.local for secrets
- Test with small files first
- Monitor error logs
- Backup database regularly
- Keep documentation updated
- Use version control (git)

## Quick Diagnostic Commands

```bash
# Check Node version
node --version  # Should be 18+

# Check if Supabase URL is set
echo $NEXT_PUBLIC_SUPABASE_URL

# Check if OpenAI key is set
echo $OPENAI_API_KEY | cut -c 1-10

# Test OpenAI connection
curl https://api.openai.com/v1/models \
  -H "Authorization: Bearer $OPENAI_API_KEY" | jq '.data[0].id'

# Check build
npm run build

# Check for TypeScript errors
npx tsc --noEmit
```
