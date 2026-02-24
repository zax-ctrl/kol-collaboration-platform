'use client';

import { useState, useEffect } from 'react';
import { KOLCard } from '@/components/kol/kol-card';
import { ProfileExternal } from '@/types/database';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

/**
 * External KOL 展示頁面（客戶使用）
 * 顯示 KOL 列表，但不包含內部機密資料（contact_info, internal_note）
 */
export default function KOLShowcasePage() {
  const [kols, setKols] = useState<ProfileExternal[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  // 從 External API 取得資料（已過濾敏感資料）
  useEffect(() => {
    const fetchKols = async () => {
      try {
        const response = await fetch('/api/external/kol');
        if (!response.ok) throw new Error('取得資料失敗');
        const data = await response.json();
        setKols(data);
      } catch (error) {
        console.error('取得 KOL 列表失敗:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchKols();
  }, []);

  // 過濾 KOL
  const filteredKols = kols.filter((kol) => {
    const matchesSearch =
      kol.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      kol.category?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      categoryFilter === 'all' || kol.category === categoryFilter;

    return matchesSearch && matchesCategory && kol.status === 'active';
  });

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">載入中...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">KOL 展示平台</h1>
        <p className="text-muted-foreground">
          探索我們的優質 KOL 合作夥伴
        </p>
      </div>

      {/* 搜尋與篩選 */}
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

      {/* KOL 列表 */}
      {filteredKols.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          沒有找到符合條件的 KOL
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredKols.map((kol) => (
            <KOLCard
              key={kol.id}
              kol={kol as any}
              showInternalInfo={false}
            />
          ))}
        </div>
      )}
    </div>
  );
}
