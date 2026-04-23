import { createClient } from '@/lib/supabase/server';
import { DocumentViewer } from '@/components/document-viewer';
import { notFound } from 'next/navigation';

export default async function DocumentViewerPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ highlight?: string }>;
}) {
  const supabase = await createClient();
  const { id } = await params;
  const { highlight } = await searchParams;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return notFound();
  }

  const { data: document, error } = await supabase
    .from('documents')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .single();

  if (error || !document) {
    return notFound();
  }

  let highlightRange: { start: number; end: number } | undefined;
  if (highlight) {
    const [start, end] = highlight.split('-').map(Number);
    if (!isNaN(start) && !isNaN(end)) {
      highlightRange = { start, end };
    }
  }

  return <DocumentViewer document={document} highlightRange={highlightRange} />;
}
