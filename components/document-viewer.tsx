'use client';

import { useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Document } from '@/lib/types';

interface DocumentViewerProps {
  document: Document;
  highlightRange?: { start: number; end: number };
}

export function DocumentViewer({ document, highlightRange }: DocumentViewerProps) {
  const router = useRouter();
  const highlightRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (highlightRef.current) {
      highlightRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, []);

  const renderContent = () => {
    if (!highlightRange) {
      return <pre className="whitespace-pre-wrap text-sm">{document.content}</pre>;
    }

    const before = document.content.slice(0, highlightRange.start);
    const highlighted = document.content.slice(highlightRange.start, highlightRange.end);
    const after = document.content.slice(highlightRange.end);

    return (
      <pre className="whitespace-pre-wrap text-sm">
        {before}
        <span ref={highlightRef} className="bg-yellow-200 px-1 rounded">
          {highlighted}
        </span>
        {after}
      </pre>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 py-6">
      <div className="container mx-auto px-4">
        <div className="mb-4">
          <Button variant="ghost" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>{document.filename}</CardTitle>
            <p className="text-sm text-gray-500">
              Uploaded {new Date(document.created_at).toLocaleDateString()}
            </p>
          </CardHeader>
          <CardContent>
            <div className="bg-white p-6 rounded-md border">{renderContent()}</div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
