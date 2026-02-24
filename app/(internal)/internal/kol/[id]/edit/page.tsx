'use client';

import { useParams } from 'next/navigation';
import { KOLForm } from '@/components/kol/kol-form';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function InternalKOLEditPage() {
  const params = useParams();
  const id = params.id as string;

  return (
    <div className="container max-w-4xl py-8">
      <Link href={`/internal/kol/${id}`}>
        <Button variant="ghost" className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          返回詳情
        </Button>
      </Link>
      <KOLForm profileId={id} />
    </div>
  );
}
