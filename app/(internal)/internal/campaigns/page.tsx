'use client';

import { useInternalData } from '@/hooks/use-internal-data';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FolderOpen, Users, DollarSign, Plus, Info } from 'lucide-react';
import Link from 'next/link';
import { getCollaborationsByCampaignId } from '@/lib/data/client-store';
import { PageTitle } from '@/components/ui/page-title';

/** 頁面名稱：專案管理列表 */
const PAGE_NAME = '專案管理列表';

export default function InternalCampaignsPage() {
  const { campaigns } = useInternalData();

  return (
    <div className="container mx-auto px-4 py-8">
      <PageTitle name={PAGE_NAME} description="管理所有專案、合作人選，並取得客戶專用連結。" />
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">專案管理</h1>
        <div className="flex gap-2">
          <Link href="/internal/campaigns/new">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              新增專案
            </Button>
          </Link>
          <Link href="/internal/import">
            <Button variant="outline">資料匯入</Button>
          </Link>
          <Link href="/internal/kol">
            <Button variant="outline">KOL 主檔</Button>
          </Link>
        </div>
      </div>

      <div className="rounded-lg border bg-muted/40 p-4 mb-6 flex gap-3">
        <Info className="w-5 h-5 shrink-0 text-muted-foreground mt-0.5" />
        <div className="text-sm text-muted-foreground space-y-1">
          <p className="font-medium text-foreground">說明</p>
          <p>
            專案管理用於依「客戶／品牌／合作類型」建立專案，並在每個專案下新增合作人選（KOL）。
            每個專案可設定預算、品牌與合作類型，方便後續在「對照與對比」中依品牌或類型檢視人選一致性。
          </p>
          <p>
            建立專案後，點選「管理合作人選」即可從既有 KOL 主檔挑選或建立新 KOL 並加入，並以單價 × 數量填寫報價。
          </p>
        </div>
      </div>

      {campaigns.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground space-y-4">
          <p>尚無專案，請先建立專案。</p>
          <Link href="/internal/campaigns/new">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              新增專案
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {campaigns.map((campaign) => {
            const count = getCollaborationsByCampaignId(campaign.id).length;
            return (
              <Card key={campaign.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg">{campaign.name}</CardTitle>
                    <Badge variant="outline">{campaign.collaboration_type || '—'}</Badge>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {campaign.brand && (
                      <Badge variant="secondary">{campaign.brand}</Badge>
                    )}
                    <span className="text-sm text-muted-foreground">{campaign.client_name}</span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <DollarSign className="w-4 h-4" />
                    預算 NT$ {campaign.total_budget.toLocaleString()}
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Users className="w-4 h-4" />
                    合作人選 {count} 位
                  </div>
                  <Link href={`/internal/campaigns/${campaign.id}`}>
                    <Button className="w-full">
                      <FolderOpen className="w-4 h-4 mr-2" />
                      管理合作人選
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
