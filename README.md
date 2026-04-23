# RAG Supabase Application

A full-stack Retrieval Augmented Generation (RAG) application built with Next.js, Supabase, and OpenAI. Upload your documents, ask questions, and get AI-powered answers with source citations.

## Features

- **Authentication**: Secure user authentication with Supabase Auth
- **Document Upload**: Upload .txt files to build your knowledge base
- **Smart Indexing**: Automatic text chunking and embedding generation using OpenAI
- **Vector Search**: Fast semantic search using Supabase pgvector
- **AI Chat**: Chat with your documents using GPT-4
- **Source Attribution**: Get answers with references to specific locations in your documents
- **Document Viewer**: View documents with highlighted sections from chat sources

## Tech Stack

- **Framework**: Next.js 15+ with App Router and TypeScript
- **Database**: Supabase (PostgreSQL + pgvector)
- **Authentication**: Supabase Auth
- **Storage**: Supabase Storage
- **AI**: OpenAI (text-embedding-3-small, GPT-4)
- **UI**: Tailwind CSS, shadcn/ui

## Setup Instructions

### 1. Prerequisites

- Node.js 18+ installed
- A Supabase account
- An OpenAI API key

### 2. Clone and Install

```bash
cd rag-supabase
npm install
```

### 3. Set Up Supabase

Follow the detailed instructions in [SUPABASE_SETUP.md](./SUPABASE_SETUP.md):

1. Create a new Supabase project
2. Run the SQL migration from `supabase/migrations/001_initial_schema.sql`
   - See [MIGRATIONS.md](./MIGRATIONS.md) for CLI usage
3. Create a storage bucket named `documents`
4. Set up storage policies
5. Copy your Supabase URL and keys

### 4. Configure Environment Variables

Create a `.env.local` file with your credentials:

```bash
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
OPENAI_API_KEY=your-openai-key
```

**Note**: The service role key is optional and not needed for this application.

### 5. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

### 1. Sign Up / Login

Create an account or sign in at `/login` or `/signup`.

### 2. Upload Documents

1. Navigate to `/upload`
2. Select a `.txt` file (max 10MB)
3. Wait for the upload and processing to complete
4. Your document will be chunked and indexed automatically

### 3. Chat with Your Documents

1. Go to `/chat`
2. Ask questions about your uploaded documents
3. Receive AI-generated answers with source citations
4. View the top 3 most relevant sources in the sidebar

### 4. View Document Sources

Click on the external link icon next to any source to:
- View the full document
- See the highlighted section that was used
- Understand the context of the AI's answer

## Project Structure

```
rag-supabase/
├── app/
│   ├── api/
│   │   ├── chat/          # Chat API with RAG
│   │   ├── documents/     # Document delete API
│   │   └── upload/        # Upload & embedding API
│   ├── chat/              # Chat page
│   ├── documents/         # Documents list & viewer
│   ├── login/             # Login page
│   ├── signup/            # Signup page
│   ├── upload/            # Upload page
│   ├── layout.tsx         # Root layout with navbar
│   └── page.tsx           # Home page
├── components/
│   ├── ui/                # shadcn/ui components
│   ├── chat-interface.tsx
│   ├── document-list.tsx
│   ├── document-viewer.tsx
│   ├── navbar.tsx
│   └── upload-form.tsx
├── lib/
│   ├── supabase/
│   │   ├── client.ts      # Browser client
│   │   ├── server.ts      # Server client
│   │   └── middleware.ts  # Auth middleware
│   ├── chunking.ts        # Text chunking utility
│   ├── openai.ts          # OpenAI API wrapper
│   ├── types.ts           # TypeScript types
│   └── utils.ts           # Utility functions
├── supabase/
│   └── migrations/
│       └── 001_initial_schema.sql
├── middleware.ts          # Next.js middleware
└── .env.local             # Environment variables
```

## How It Works

### Document Processing

1. User uploads a .txt file
2. File is stored in Supabase Storage
3. Content is split into 500-character chunks with 50-character overlap
4. Each chunk is sent to OpenAI to generate embeddings (1536 dimensions)
5. Chunks and embeddings are stored in the database

### RAG Chat Flow

1. User asks a question
2. Question is converted to an embedding using OpenAI
3. Vector similarity search finds the top 3 most relevant chunks
4. Relevant chunks are added as context to the prompt
5. GPT-4 generates a response based on the context
6. Response is returned with source attributions

### Database Schema

**documents**
- Stores document metadata and full content
- Links to user via `user_id`

**document_chunks**
- Stores text chunks with embeddings
- Links to documents via `document_id`
- Includes position metadata (start_char, end_char)

## Key Features Explained

### Text Chunking

Documents are split into overlapping chunks to:
- Maintain context across chunk boundaries
- Optimize embedding quality
- Enable precise source location tracking

### Vector Search

Uses pgvector's cosine similarity to find semantically similar content:
```sql
ORDER BY embedding <=> query_embedding
```

### Row Level Security (RLS)

All data is protected by RLS policies ensuring users can only access their own:
- Documents
- Document chunks
- Storage files

## Troubleshooting

### Upload fails
- Check that your file is a valid .txt file
- Ensure file is under 10MB
- Verify OpenAI API key is correct

### Chat returns no results
- Make sure you have uploaded documents
- Check that embeddings were generated successfully
- Verify pgvector extension is enabled in Supabase

### Authentication issues
- Clear browser cookies
- Check Supabase URL and keys in `.env.local`
- Verify email confirmation if required

## Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint

# Database commands (requires Supabase CLI)
npm run db:status   # Check database status
npm run db:start    # Start local Supabase (requires Docker)
npm run db:migrate  # Push migrations to remote
npm run db:reset    # Reset local database
npm run db:stop     # Stop local Supabase
```

See [MIGRATIONS.md](./MIGRATIONS.md) for detailed database migration guide.

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
