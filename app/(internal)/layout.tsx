import { ReactNode } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Users, Plus, FolderOpen, GitCompare, BarChart3, Filter } from 'lucide-react';

export default function InternalLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="font-semibold text-lg text-amber-700/90">內部管理</span>
            <span className="text-muted-foreground text-sm">| KOL 協作平台 · PM 使用</span>
          </div>
          <nav className="flex items-center gap-2 flex-wrap">
            <Link href="/internal/dashboard">
              <Button variant="ghost" size="sm">
                <BarChart3 className="w-4 h-4 mr-1" />
                數據
              </Button>
            </Link>
            <Link href="/internal/screen">
              <Button variant="ghost" size="sm">
                <Filter className="w-4 h-4 mr-1" />
                篩選配對
              </Button>
            </Link>
            <Link href="/internal/campaigns">
              <Button variant="ghost" size="sm">
                <FolderOpen className="w-4 h-4 mr-1" />
                專案
              </Button>
            </Link>
            <Link href="/internal/kol">
              <Button variant="ghost" size="sm">
                <Users className="w-4 h-4 mr-1" />
                KOL 列表
              </Button>
            </Link>
            <Link href="/internal/kol/new">
              <Button variant="ghost" size="sm">
                <Plus className="w-4 h-4 mr-1" />
                新增 KOL
              </Button>
            </Link>
            <Link href="/internal/compare">
              <Button variant="ghost" size="sm">
                <GitCompare className="w-4 h-4 mr-1" />
                對照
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
