import { UploadForm } from '@/components/upload-form';

export default function UploadPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4">
        <div className="flex justify-center">
          <UploadForm />
        </div>
      </div>
    </div>
  );
}
