'use client';

import { useParams } from 'next/navigation';
import { useInternalData } from '@/hooks/use-internal-data';
import { getClientCampaignById, getCollaborationsByCampaignId, getClientProfileById, updateCampaign, updateCollaboration } from '@/lib/data/client-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PageTitle } from '@/components/ui/page-title';
import { KOLCard } from '@/components/kol/kol-card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ArrowLeft, Plus, Link2 } from 'lucide-react';
import Link from 'next/link';

/** 頁面名稱：專案詳情（合作人選列表） */
const PAGE_NAME = '專案詳情（合作人選列表）';

export default function InternalCampaignDetailPage() {
  const params = useParams();
  const { refresh } = useInternalData();
  const campaignId = params.id as string;
  const campaign = getClientCampaignById(campaignId);
  const collabs = getCollaborationsByCampaignId(campaignId);

  if (!campaign) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">找不到此專案</div>
        <Link href="/internal/campaigns">
          <Button variant="ghost" className="mt-4">返回專案列表</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <PageTitle name={PAGE_NAME} description={`專案：${campaign.name}。管理合作人選、進度與取得客戶連結。`} />
      <Link href="/internal/campaigns">
        <Button variant="ghost" className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          返回專案列表
        </Button>
      </Link>

      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <CardTitle className="text-2xl">{campaign.name}</CardTitle>
              <p className="text-muted-foreground">{campaign.client_name} · 預算 NT$ {campaign.total_budget.toLocaleString()}</p>
            </div>
            <div className="flex gap-2 items-center">
              {campaign.brand && <Badge variant="secondary">{campaign.brand}</Badge>}
              {campaign.collaboration_type && <Badge variant="outline">{campaign.collaboration_type}</Badge>}
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  let token = campaign.client_view_token;
                  if (!token) {
                    token = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `v-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
                    updateCampaign(campaign.id, { client_view_token: token });
                  }
                  const url = `${typeof window !== 'undefined' ? window.location.origin : ''}/view/${token}`;
                  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
                    navigator.clipboard.writeText(url).then(() => alert('客戶連結已複製到剪貼簿')).catch(() => prompt('請手動複製客戶連結：', url));
                  } else {
                    prompt('請複製客戶連結（僅此客戶可免登入瀏覽本專案）：', url);
                  }
                }}
              >
                <Link2 className="w-4 h-4 mr-1" />
                取得客戶連結
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold">合作人選</h2>
        <Link href={`/internal/campaigns/${campaignId}/kol/new`}>
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            新增人選
          </Button>
        </Link>
      </div>

      {collabs.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            尚未加入合作人選，點擊「新增人選」從既有 KOL 選擇或建立新 KOL 並加入此專案。
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {collabs.map((col) => {
            const profile = getClientProfileById(col.profile_id);
            if (!profile) return null;
            return (
              <Card key={col.id} className="overflow-hidden">
                <div className="p-3 border-b flex items-center justify-between gap-2">
                  <span className="text-sm font-medium">進度</span>
                  <Select
                    value={col.status}
                    onValueChange={(v) => {
                      updateCollaboration(col.id, { status: v as 'pending' | 'confirmed' | 'completed' | 'cancelled' });
                      refresh();
                    }}
                  >
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="confirmed">Confirmed</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <CardContent className="p-0">
                  <div className="p-4 pb-2">
                    <KOLCard
                      kol={profile}
                      showInternalInfo
                      quotePrice={col.quote_price}
                      estimatedViews={col.estimated_views ?? undefined}
                    />
                  </div>
                  <div className="px-4 pb-4 text-sm text-muted-foreground">
                    {col.deliverable_items && col.deliverable_items.length > 0 && (
                      <ul className="space-y-0.5 mb-2">
                        {col.deliverable_items.map((item, i) => (
                          <li key={i}>
                            {item.tag} × {item.quantity}
                            {item.is_gift ? '（贈送）' : ` NT$ ${(item.unit_price * item.quantity).toLocaleString()}`}
                          </li>
                        ))}
                      </ul>
                    )}
                    <div className="flex items-center gap-2">
                      <Link href={`/internal/kol/${profile.id}`}>
                        <Button variant="link" className="p-0 h-auto text-sm">查看 KOL 主檔</Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
