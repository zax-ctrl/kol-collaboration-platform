import { ReactNode } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { LayoutGrid, FileText } from 'lucide-react';

export default function ExternalLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="font-semibold text-lg text-primary">客戶瀏覽</span>
            <span className="text-muted-foreground text-sm">| 專案與合作資訊</span>
          </div>
          <nav className="flex items-center gap-2">
            <Link href="/external/showcase">
              <Button variant="ghost" size="sm">
                <LayoutGrid className="w-4 h-4 mr-1" />
                KOL 展示
              </Button>
            </Link>
            <Link href="/external/proposals">
              <Button variant="ghost" size="sm">
                <FileText className="w-4 h-4 mr-1" />
                合作提案
              </Button>
            </Link>
            <Link href="/">
              <Button variant="outline" size="sm">返回首頁</Button>
            </Link>
          </nav>
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
}
