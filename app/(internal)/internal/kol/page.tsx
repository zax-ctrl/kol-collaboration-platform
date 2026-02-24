'use client';

import { useState } from 'react';
import { KOLCard } from '@/components/kol/kol-card';
import { useInternalData } from '@/hooks/use-internal-data';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Plus } from 'lucide-react';
import Link from 'next/link';
import { PageTitle } from '@/components/ui/page-title';

/** 頁面名稱：KOL 管理列表 */
const PAGE_NAME = 'KOL 管理列表';

export default function InternalKOLListPage() {
  const { profiles: kols } = useInternalData();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [tagFilter, setTagFilter] = useState<string>('all');

  const allTags = Array.from(new Set(kols.flatMap((k) => k.tags || []))).sort();

  const filteredKols = kols.filter((kol) => {
    const matchesSearch =
      kol.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      kol.category?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      categoryFilter === 'all' || kol.category === categoryFilter;
    const matchesStatus = statusFilter === 'all' || kol.status === statusFilter;
    const matchesTag =
      tagFilter === 'all' || (kol.tags && kol.tags.includes(tagFilter));
    return matchesSearch && matchesCategory && matchesStatus && matchesTag;
  });

  return (
    <div className="container mx-auto px-4 py-8">
      <PageTitle name={PAGE_NAME} description="以名稱、分類、狀態、標籤篩選 KOL，快速挑出合適人選。" />
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">KOL 管理</h1>
        <Link href="/internal/kol/new">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            新增 KOL
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Input
          placeholder="搜尋 KOL 名稱或分類..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger>
            <SelectValue placeholder="選擇分類" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">全部分類</SelectItem>
            <SelectItem value="親子">親子</SelectItem>
            <SelectItem value="美妝">美妝</SelectItem>
            <SelectItem value="3C">3C</SelectItem>
            <SelectItem value="生活">生活</SelectItem>
            <SelectItem value="美食">美食</SelectItem>
            <SelectItem value="知識">知識</SelectItem>
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger>
            <SelectValue placeholder="選擇狀態" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">全部狀態</SelectItem>
            <SelectItem value="active">啟用</SelectItem>
            <SelectItem value="blocked">停用</SelectItem>
          </SelectContent>
        </Select>
        {allTags.length > 0 && (
          <Select value={tagFilter} onValueChange={setTagFilter}>
            <SelectTrigger>
              <SelectValue placeholder="標籤" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部標籤</SelectItem>
              {allTags.map((t) => (
                <SelectItem key={t} value={t}>{t}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      {filteredKols.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          沒有找到符合條件的 KOL
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredKols.map((kol) => (
            <KOLCard key={kol.id} kol={kol} showInternalInfo />
          ))}
        </div>
      )}
    </div>
  );
}
