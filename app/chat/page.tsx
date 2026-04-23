import { createClient } from '@/lib/supabase/server';
import { ChatInterface } from '@/components/chat-interface';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { FileText } from 'lucide-react';

export default async function ChatPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data: documents, error } = await supabase
    .from('documents')
    .select('id')
    .eq('user_id', user.id)
    .limit(1);

  const hasDocuments = documents && documents.length > 0;

  if (!hasDocuments) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container mx-auto px-4">
          <Card className="max-w-2xl mx-auto">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <FileText className="h-24 w-24 text-gray-400 mb-6" />
              <h2 className="text-2xl font-bold mb-3">No Documents Yet</h2>
              <p className="text-gray-600 mb-6 text-center max-w-md">
                Upload your first document to start chatting with your knowledge base
              </p>
              <Link href="/upload">
                <Button size="lg">Upload Your First Document</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-4rem)] bg-gray-50 py-6">
      <div className="container mx-auto px-4 h-full">
        <ChatInterface />
      </div>
    </div>
  );
}
