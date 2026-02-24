'use client';

import { useParams } from 'next/navigation';
import { useMemo, useState } from 'react';
import { getCampaignByClientViewToken, getCollaborationsByCampaignId, getClientProfileById, updateCollaboration } from '@/lib/data/client-store';
import { toProfileExternal, toCollaborationExternal } from '@/types/database';
import type { CollaborationFullExternal } from '@/types/database';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PageTitle } from '@/components/ui/page-title';
import { KOLCard } from '@/components/kol/kol-card';
import { FolderOpen, Download, CheckCircle2 } from 'lucide-react';
import * as XLSX from 'xlsx';

/** 頁面名稱：客戶專案檢視（合作人選勾選） */
const PAGE_NAME = '客戶專案檢視（合作人選勾選）';

export default function ViewByTokenPage() {
  const params = useParams();
  const token = params.token as string;
  const [refresh, setRefresh] = useState(0);

  const { campaign, collaborations } = useMemo(() => {
    const campaign = getCampaignByClientViewToken(token);
    if (!campaign) return { campaign: null, collaborations: [] };
    const collabs = getCollaborationsByCampaignId(campaign.id);
    return { campaign, collaborations: collabs };
  }, [token, refresh]);

  const list: CollaborationFullExternal[] = useMemo(() => {
    if (!campaign) return [];
    return collaborations.map((col) => {
      const profile = getClientProfileById(col.profile_id);
      if (!profile) return null;
      return {
        ...toCollaborationExternal(col),
        campaign,
        profile: toProfileExternal(profile),
      };
    }).filter(Boolean) as CollaborationFullExternal[];
  }, [campaign, collaborations]);

  const selectedList = useMemo(() => list.filter((col) => col.client_selected), [list]);
  const totalBudget = useMemo(() => selectedList.reduce((sum, col) => sum + col.quote_price, 0), [selectedList]);

  const handleExportExcel = () => {
    if (!campaign || list.length === 0) return;
    const rows: (string | number)[][] = [
      ['專案名稱', campaign.name, '客戶', campaign.client_name],
      [],
      ['KOL名稱', '分類', '建議報價', '專案組合摘要', '本次合作數量', '過往成效觀看', '過往成效觸及', '預估觸及', '客戶勾選'],
    ];
    list.forEach((col) => {
      const combo = col.deliverable_items?.length
        ? col.deliverable_items.map((i) => `${i.tag}×${i.quantity}${i.is_gift ? '(贈)' : ''}`).join('；') || '—'
        : '—';
      const totalQty = col.deliverable_items?.reduce((s, i) => s + i.quantity, 0) ?? '—';
      rows.push([
        col.profile.name,
        col.profile.category || '—',
        col.quote_price,
        combo,
        totalQty,
        col.past_performance_views ?? '—',
        col.past_performance_reach ?? '—',
        col.estimated_reach ?? '—',
        col.client_selected ? '是' : '否',
      ]);
    });
    const ws = XLSX.utils.aoa_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, '合作人選');
    XLSX.writeFile(wb, `${campaign.name}_合作人選.xlsx`);
  };

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center text-muted-foreground">
            連結不完整，請使用專案負責人提供的完整連結。
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center text-muted-foreground">
            連結無效或已過期，請向專案負責人索取最新連結。
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="container max-w-4xl mx-auto px-4 py-8">
        <PageTitle name={PAGE_NAME} description="勾選想要合作的人選，可匯出 Excel 進行內部比較。" />
        <Card className="mb-6">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <FolderOpen className="w-6 h-6" />
                  {campaign.name}
                </CardTitle>
                <p className="text-muted-foreground">
                  {campaign.client_name}
                  {campaign.brand && ` · ${campaign.brand}`}
                </p>
              </div>
              {list.length > 0 && (
                <Button variant="outline" size="sm" onClick={handleExportExcel}>
                  <Download className="w-4 h-4 mr-2" />
                  下載 Excel
                </Button>
              )}
            </div>
          </CardHeader>
        </Card>

        <h2 className="text-lg font-semibold mb-4">合作人選（可勾選想要合作的人選）</h2>
        {list.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              此專案尚無合作人選
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {list.map((col) => (
              <KOLCard
                key={col.id}
                kol={col.profile}
                showInternalInfo={false}
                quotePrice={col.quote_price}
                estimatedViews={col.estimated_views ?? undefined}
                estimatedReach={col.estimated_reach ?? undefined}
                detailHref={`/view/${token}/kol/${col.profile_id}`}
                priceLabel="預算"
                checkbox={{
                  checked: !!col.client_selected,
                  onCheckedChange: (checked) => {
                    updateCollaboration(col.id, { client_selected: checked });
                    setRefresh((r) => r + 1);
                  },
                }}
              />
            ))}
          </div>
        )}

        {list.length > 0 && (
          <Card className="mt-8 border-primary/20 bg-primary/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5" />
                已勾選人選與預算
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                以下為您勾選想要合作的人選及其預算，最下方為預算加總。
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              {selectedList.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4">尚未勾選任何人選，請在上方卡片勾選想要合作的人選。</p>
              ) : (
                <>
                  <ul className="space-y-2">
                    {selectedList.map((col) => (
                      <li key={col.id} className="flex justify-between items-center py-2 border-b border-border last:border-0">
                        <span className="font-medium">{col.profile.name}</span>
                        <span className="tabular-nums font-semibold text-primary">NT$ {col.quote_price.toLocaleString()}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="flex justify-between items-center pt-4 border-t-2 border-primary/30">
                    <span className="font-semibold">預算加總</span>
                    <span className="text-2xl font-bold text-primary tabular-nums">NT$ {totalBudget.toLocaleString()}</span>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
