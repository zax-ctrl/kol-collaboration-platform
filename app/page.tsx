'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/**
 * 首頁直接導向內部管理（PM 主控台），不需登入
 */
export default function Home() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/internal');
  }, [router]);

  return (
    <main className="min-h-screen bg-background flex items-center justify-center">
      <p className="text-muted-foreground">正在進入主控台...</p>
    </main>
  );
}
