import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, MessageSquare, Upload } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold mb-4">RAG Document Chat</h1>
            <p className="text-xl text-gray-600 mb-8">
              Upload your documents and chat with them using AI-powered Retrieval Augmented Generation
            </p>
            {!user && (
              <div className="flex gap-4 justify-center">
                <Link href="/signup">
                  <Button size="lg">Get Started</Button>
                </Link>
                <Link href="/login">
                  <Button size="lg" variant="outline">
                    Login
                  </Button>
                </Link>
              </div>
            )}
            {user && (
              <Link href="/chat">
                <Button size="lg">Go to Chat</Button>
              </Link>
            )}
          </div>

          <div className="grid md:grid-cols-3 gap-6 mt-16">
            <Card>
              <CardHeader>
                <Upload className="h-10 w-10 mb-2 text-blue-600" />
                <CardTitle>Upload Documents</CardTitle>
                <CardDescription>
                  Upload your .txt files to create a searchable knowledge base
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <FileText className="h-10 w-10 mb-2 text-blue-600" />
                <CardTitle>Smart Indexing</CardTitle>
                <CardDescription>
                  Documents are automatically chunked and indexed using OpenAI embeddings
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <MessageSquare className="h-10 w-10 mb-2 text-blue-600" />
                <CardTitle>Chat & Discover</CardTitle>
                <CardDescription>
                  Ask questions and get answers with citations to specific locations in your documents
                </CardDescription>
              </CardHeader>
            </Card>
          </div>

          <div className="mt-16 p-8 bg-white rounded-lg shadow-sm">
            <h2 className="text-2xl font-bold mb-4">How it works</h2>
            <ol className="space-y-4">
              <li className="flex gap-4">
                <span className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
                  1
                </span>
                <div>
                  <h3 className="font-semibold">Upload your documents</h3>
                  <p className="text-gray-600">Upload .txt files containing the information you want to query</p>
                </div>
              </li>
              <li className="flex gap-4">
                <span className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
                  2
                </span>
                <div>
                  <h3 className="font-semibold">Automatic processing</h3>
                  <p className="text-gray-600">
                    Your documents are chunked and converted to embeddings for semantic search
                  </p>
                </div>
              </li>
              <li className="flex gap-4">
                <span className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
                  3
                </span>
                <div>
                  <h3 className="font-semibold">Ask questions</h3>
                  <p className="text-gray-600">
                    Chat naturally and get accurate answers with references to source documents
                  </p>
                </div>
              </li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
