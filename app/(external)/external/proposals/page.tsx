'use client';

import { useMemo, useState } from 'react';
import { CollaborationCard } from '@/components/collaboration/collaboration-card';
import { getExternalCollaborations } from '@/lib/data/get-data';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DollarSign, TrendingUp, Target } from 'lucide-react';

/**
 * 客戶端合作提案頁
 * 使用靜態基礎資料，僅顯示外部報價與合作資訊（已過濾成本）
 */
export default function ExternalProposalsPage() {
  const collaborations = useMemo(() => getExternalCollaborations(), []);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [budgetFilter, setBudgetFilter] = useState<string>('all');

  const filteredCollaborations = collaborations.filter((collab) => {
    const matchesSearch =
      collab.profile.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      collab.campaign.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      collab.package_description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || collab.status === statusFilter;
    const matchesBudget =
      budgetFilter === 'all' ||
      (budgetFilter === 'low' && collab.quote_price < 10000) ||
      (budgetFilter === 'medium' && collab.quote_price >= 10000 && collab.quote_price < 20000) ||
      (budgetFilter === 'high' && collab.quote_price >= 20000);
    return matchesSearch && matchesStatus && matchesBudget;
  });

  const totalBudget = collaborations.reduce((sum, c) => sum + c.quote_price, 0);
  const averagePrice = collaborations.length > 0 ? Math.round(totalBudget / collaborations.length) : 0;
  const pendingCount = collaborations.filter((c) => c.status === 'pending').length;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">合作提案</h1>
        <p className="text-muted-foreground">
          查看建議的費用、預算與預估成效
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">總報價</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-primary" />
              <span className="text-2xl font-bold">NT$ {totalBudget.toLocaleString()}</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">平均報價</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5 text-primary" />
              <span className="text-2xl font-bold">NT$ {averagePrice.toLocaleString()}</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">待確認方案</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              <span className="text-2xl font-bold">{pendingCount}</span>
              <span className="text-sm text-muted-foreground">個</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Input
          placeholder="搜尋 KOL 名稱、專案名稱或方案內容..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger>
            <SelectValue placeholder="選擇狀態" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">全部狀態</SelectItem>
            <SelectItem value="pending">待確認</SelectItem>
            <SelectItem value="confirmed">已確認</SelectItem>
            <SelectItem value="completed">已完成</SelectItem>
          </SelectContent>
        </Select>
        <Select value={budgetFilter} onValueChange={setBudgetFilter}>
          <SelectTrigger>
            <SelectValue placeholder="選擇預算範圍" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">全部預算</SelectItem>
            <SelectItem value="low">低於 NT$ 10,000</SelectItem>
            <SelectItem value="medium">NT$ 10,000 - 20,000</SelectItem>
            <SelectItem value="high">高於 NT$ 20,000</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filteredCollaborations.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          沒有找到符合條件的合作方案
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCollaborations.map((collab) => (
            <CollaborationCard key={collab.id} collaboration={collab} />
          ))}
        </div>
      )}
    </div>
  );
}
