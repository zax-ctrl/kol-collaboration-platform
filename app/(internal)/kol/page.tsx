'use client';

import { useState, useEffect } from 'react';
import { KOLCard } from '@/components/kol/kol-card';
import { Profile } from '@/types/database';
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

/**
 * Internal KOL 列表頁面（PM 使用）
 * 顯示所有 KOL 的完整資訊，包括內部機密資料
 */
export default function KOLListPage() {
  const [kols, setKols] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // 從 API 取得資料
  useEffect(() => {
    const fetchKols = async () => {
      try {
        const response = await fetch('/api/internal/kol');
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
    const matchesStatus = statusFilter === 'all' || kol.status === statusFilter;

    return matchesSearch && matchesCategory && matchesStatus;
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
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">KOL 管理</h1>
        <Link href="/internal/kol/new">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            新增 KOL
          </Button>
        </Link>
      </div>

      {/* 搜尋與篩選 */}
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
      </div>

      {/* KOL 列表 */}
      {filteredKols.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          沒有找到符合條件的 KOL
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredKols.map((kol) => (
            <KOLCard key={kol.id} kol={kol} showInternalInfo={true} />
          ))}
        </div>
      )}
    </div>
  );
}
