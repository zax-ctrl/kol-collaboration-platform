'use client';

import { useMemo, useState } from 'react';
import { KOLCard } from '@/components/kol/kol-card';
import { getExternalKols } from '@/lib/data/get-data';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

/**
 * 客戶端 KOL 展示頁
 * 使用靜態基礎資料，僅顯示可對外資訊（已過濾成本、聯絡方式、內部備註）
 */
export default function ExternalShowcasePage() {
  const kols = useMemo(() => getExternalKols(), []);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const filteredKols = kols.filter((kol) => {
    const matchesSearch =
      kol.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      kol.category?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || kol.category === categoryFilter;
    return matchesSearch && matchesCategory && kol.status === 'active';
  });

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">KOL 展示平台</h1>
        <p className="text-muted-foreground">
          探索我們的優質 KOL 合作夥伴
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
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
      </div>

      {filteredKols.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          沒有找到符合條件的 KOL
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredKols.map((kol) => (
            <KOLCard key={kol.id} kol={kol} showInternalInfo={false} />
          ))}
        </div>
      )}
    </div>
  );
}
