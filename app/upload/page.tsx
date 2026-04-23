import { UploadForm } from '@/components/upload-form';
import { createClient } from '@/lib/supabase/server';
import { Card, CardContent } from '@/components/ui/card';
import { AlertCircle } from 'lucide-react';

export default async function UploadPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  // Check today's upload count
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const { data: todayDocuments } = await supabase
    .from('documents')
    .select('id')
    .eq('user_id', user.id)
    .gte('created_at', today.toISOString());

  const uploadCount = todayDocuments?.length || 0;
  const dailyLimit = 2;
  const uploadsRemaining = Math.max(0, dailyLimit - uploadCount);

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4">
        <div className="flex flex-col items-center gap-4">
          {uploadCount >= dailyLimit ? (
            <Card className="w-full max-w-2xl border-orange-200 bg-orange-50">
              <CardContent className="flex items-start gap-3 pt-6">
                <AlertCircle className="h-5 w-5 text-orange-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-orange-900">Daily Upload Limit Reached</h3>
                  <p className="text-sm text-orange-700 mt-1">
                    You have uploaded {uploadCount} documents today. You can upload {dailyLimit} documents per day.
                    <br />
                    Please try again tomorrow!
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <>
              {uploadCount > 0 && (
                <div className="w-full max-w-2xl mb-2">
                  <div className="flex items-center justify-between text-sm text-gray-600 bg-blue-50 px-4 py-2 rounded-md border border-blue-200">
                    <span>Daily uploads remaining:</span>
                    <span className="font-semibold text-blue-700">
                      {uploadsRemaining} of {dailyLimit}
                    </span>
                  </div>
                </div>
              )}
              <UploadForm />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
