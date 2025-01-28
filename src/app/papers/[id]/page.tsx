import PaperPageClient from "@/app/papers/[id]/client"

interface PageProps {
    params: Promise<{ id: string }>;
}

export default async function PaperPage({ params }: PageProps) {
  const resolvedParams = await params;
  
  return <PaperPageClient paperId={resolvedParams.id} />;
}