'use client';

import { useState, useMemo } from 'react';
import { useInternalData } from '@/hooks/use-internal-data';
import { getClientProfileById } from '@/lib/data/client-store';
import type { CollaborationType } from '@/types/database';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getAvatarDisplayUrl } from '@/lib/avatar';

const COLLABORATION_TYPES: { value: CollaborationType; label: string }[] = [
  { value: '品牌代言', label: '品牌代言' },
  { value: '單次業配', label: '單次業配' },
  { value: '長期合作', label: '長期合作' },
  { value: '直播', label: '直播' },
  { value: '活動出席', label: '活動出席' },
  { value: '內容授權', label: '內容授權' },
  { value: '其他', label: '其他' },
];

/**
 * 對照與對比：依品牌、合作類型檢視專案與人選，確保合作人選一致性
 */
export default function InternalComparePage() {
  const { campaigns, collaborations } = useInternalData();
  const [brandFilter, setBrandFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  const brands = useMemo(() => {
    const set = new Set(campaigns.map((c) => c.brand || c.client_name).filter(Boolean));
    return Array.from(set).sort();
  }, [campaigns]);

  const filteredCampaigns = useMemo(() => {
    return campaigns.filter((c) => {
      const matchBrand = brandFilter === 'all' || (c.brand || c.client_name) === brandFilter;
      const matchType = typeFilter === 'all' || c.collaboration_type === typeFilter;
      return matchBrand && matchType;
    });
  }, [campaigns, brandFilter, typeFilter]);

  const campaignIds = useMemo(() => filteredCampaigns.map((c) => c.id), [filteredCampaigns]);
  const filteredCollaborations = useMemo(() => {
    return collaborations.filter((col) => campaignIds.includes(col.campaign_id));
  }, [collaborations, campaignIds]);

  const rows = useMemo(() => {
    const byProfile = new Map<string, { profile: ReturnType<typeof getClientProfileById>; campaigns: string[] }>();
    for (const col of filteredCollaborations) {
      const profile = getClientProfileById(col.profile_id);
      const campaign = filteredCampaigns.find((c) => c.id === col.campaign_id);
      if (!profile || !campaign) continue;
      const key = profile.id;
      if (!byProfile.has(key)) {
        byProfile.set(key, { profile, campaigns: [] });
      }
      byProfile.get(key)!.campaigns.push(campaign.name);
    }
    return Array.from(byProfile.entries()).map(([id, { profile, campaigns: names }]) => ({
      id,
      name: profile!.name,
      category: profile!.category,
      avatar_url: profile!.avatar_url,
      campaigns: names,
    }));
  }, [filteredCollaborations, filteredCampaigns]);

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-2">對照與對比</h1>
      <p className="text-muted-foreground mb-6">
        依品牌、合作類型篩選專案，檢視合作人選分布，確保人選一致性。
      </p>

      <div className="flex flex-wrap gap-4 mb-6">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">品牌</span>
          <Select value={brandFilter} onValueChange={setBrandFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="全部" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部</SelectItem>
              {brands.map((b) => (
                <SelectItem key={b} value={b}>{b}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">合作類型</span>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="全部" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部</SelectItem>
              {COLLABORATION_TYPES.map((t) => (
                <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>人選 × 專案對照表</CardTitle>
          <p className="text-sm text-muted-foreground">
            共 {filteredCampaigns.length} 個專案、{rows.length} 位合作人選
          </p>
        </CardHeader>
        <CardContent>
          {rows.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">無符合條件的資料</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">頭像</TableHead>
                  <TableHead>KOL</TableHead>
                  <TableHead>分類</TableHead>
                  <TableHead>合作專案</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell>
                      {row.avatar_url ? (
                        <img src={getAvatarDisplayUrl(row.avatar_url) ?? row.avatar_url} alt="" className="w-10 h-10 rounded-full object-cover" />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-muted-foreground text-xs">
                          {row.name.charAt(0)}
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="font-medium">{row.name}</TableCell>
                    <TableCell>{row.category ?? '—'}</TableCell>
                    <TableCell className="text-muted-foreground">{row.campaigns.join('、')}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
