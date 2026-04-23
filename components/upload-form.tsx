'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Upload, FileText, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface ProgressUpdate {
  message: string;
  step?: number;
  total?: number;
  chunksProcessed?: number;
  chunksTotal?: number;
  percent?: number;
  error?: string;
  document?: {
    id: string;
    filename: string;
    chunks: number;
  };
}

export function UploadForm() {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentMessage, setCurrentMessage] = useState<string>('');
  const [progress, setProgress] = useState<number>(0);
  const [chunksProgress, setChunksProgress] = useState<{ processed: number; total: number } | null>(null);
  const [completed, setCompleted] = useState(false);
  const router = useRouter();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (!selectedFile.name.endsWith('.txt')) {
        setError('Please select a .txt file');
        setFile(null);
        return;
      }
      setFile(selectedFile);
      setError(null);
      setCurrentMessage('');
      setProgress(0);
      setChunksProgress(null);
      setCompleted(false);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setUploading(true);
    setError(null);
    setCurrentMessage('Starting upload...');
    setProgress(0);
    setChunksProgress(null);
    setCompleted(false);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/upload-stream', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error('No response stream');
      }

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const text = decoder.decode(value);
        const lines = text.split('\n').filter(line => line.trim().startsWith('data:'));

        for (const line of lines) {
          const data = line.replace('data:', '').trim();
          if (!data) continue;

          try {
            const update: ProgressUpdate = JSON.parse(data);

            if (update.error) {
              setError(update.error);
              setUploading(false);
              return;
            }

            setCurrentMessage(update.message);

            if (update.step && update.total) {
              setProgress((update.step / update.total) * 100);
            }

            if (update.chunksProcessed && update.chunksTotal) {
              setChunksProgress({
                processed: update.chunksProcessed,
                total: update.chunksTotal,
              });
              setProgress(update.percent || 0);
            }

            if (update.message === 'complete' && update.document) {
              setCompleted(true);
              setCurrentMessage(`✅ Upload complete! ${update.document.chunks} chunks created`);
              setTimeout(() => {
                router.push('/documents');
              }, 1500);
            }
          } catch (err) {
            console.error('Failed to parse progress update:', err);
          }
        }
      }
    } catch (err: any) {
      setError(err.message || 'Upload failed');
    } finally {
      if (!completed) {
        setUploading(false);
      }
    }
  };

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>Upload Document</CardTitle>
        <CardDescription>Upload a .txt file to add it to your knowledge base</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleUpload} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="file">Select File</Label>
            <Input
              id="file"
              type="file"
              accept=".txt"
              onChange={handleFileChange}
              disabled={uploading}
            />
          </div>

          {file && !uploading && (
            <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-md">
              <FileText className="h-5 w-5 text-gray-600" />
              <span className="text-sm text-gray-700">{file.name}</span>
              <span className="text-xs text-gray-500 ml-auto">
                {(file.size / 1024).toFixed(2)} KB
              </span>
            </div>
          )}

          {uploading && (
            <div className="space-y-3 p-4 bg-blue-50 rounded-md border border-blue-200">
              <div className="flex items-center gap-2">
                {completed ? (
                  <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0" />
                ) : (
                  <Loader2 className="h-5 w-5 text-blue-600 animate-spin flex-shrink-0" />
                )}
                <p className="text-sm font-medium text-blue-900">{currentMessage}</p>
              </div>

              {chunksProgress && (
                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-gray-600">
                    <span>Processing embeddings</span>
                    <span>{chunksProgress.processed}/{chunksProgress.total}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <p className="text-xs text-center text-gray-500">{progress}%</p>
                </div>
              )}

              {!chunksProgress && progress > 0 && (
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              )}
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-md">
              <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0" />
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <Button type="submit" disabled={!file || uploading} className="w-full">
            {uploading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <Upload className="mr-2 h-4 w-4" />
                Upload Document
              </>
            )}
          </Button>

          {uploading && !completed && (
            <p className="text-xs text-center text-gray-500">
              Processing embeddings may take a few minutes for large files...
            </p>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
