'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { getClientProfiles, getClientCollaborations } from '@/lib/data/client-store';
import type { Profile } from '@/types/database';
import {
  getFanScale,
  getInteractionQualityPercent,
  getEngagementStats,
  getEngagementPercentile,
  formatAudienceProfile,
} from '@/lib/metrics';
import { calculateKOLLevel } from '@/types/database';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PageTitle } from '@/components/ui/page-title';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Filter, Users, ChevronRight, Mail } from 'lucide-react';
import { getAvatarDisplayUrl } from '@/lib/avatar';

const PAGE_NAME = 'KOL 篩選配對';
const CATEGORIES = ['親子', '美妝', '3C', '生活', '美食', '知識'] as const;
const LEVELS = ['S-Level', 'A-Level', 'B-Level', 'C-Level'] as const;

export default function ScreenPage() {
  const profiles = getClientProfiles();
  const collaborations = getClientCollaborations();
  const [category, setCategory] = useState<string>('all');
  const [maleMin, setMaleMin] = useState<string>('');
  const [maleMax, setMaleMax] = useState<string>('');
  const [femaleMin, setFemaleMin] = useState<string>('');
  const [femaleMax, setFemaleMax] = useState<string>('');
  const [selectedLevels, setSelectedLevels] = useState<string[]>([]);
  const [engagementMin, setEngagementMin] = useState<string>('');
  const [showWithPerformanceOnly, setShowWithPerformanceOnly] = useState(false);

  const engagementStats = useMemo(
    () => getEngagementStats(profiles, 'instagram'),
    [profiles]
  );

  const filtered = useMemo(() => {
    let list: Profile[] = [...profiles];

    if (category && category !== 'all') {
      list = list.filter((p) => p.category === category);
    }

    const maleMinN = maleMin === '' ? null : Number(maleMin);
    const maleMaxN = maleMax === '' ? null : Number(maleMax);
    const femaleMinN = femaleMin === '' ? null : Number(femaleMin);
    const femaleMaxN = femaleMax === '' ? null : Number(femaleMax);
    if (maleMinN != null || maleMaxN != null || femaleMinN != null || femaleMaxN != null) {
      list = list.filter((p) => {
        const gr = p.audience_data?.gender_ratio;
        if (!gr) return false;
        const male = gr.male ?? 0;
        const female = gr.female ?? 0;
        if (maleMinN != null && male < maleMinN) return false;
        if (maleMaxN != null && male > maleMaxN) return false;
        if (femaleMinN != null && female < femaleMinN) return false;
        if (femaleMaxN != null && female > femaleMaxN) return false;
        return true;
      });
    }

    if (selectedLevels.length > 0) {
      list = list.filter((p) => {
        const total =
          (p.fans_metrics.instagram ?? 0) +
          (p.fans_metrics.facebook ?? 0) +
          (p.fans_metrics.youtube ?? 0);
        const level = calculateKOLLevel(total);
        return selectedLevels.includes(level);
      });
    }

    const engagementMinN = engagementMin === '' ? null : Number(engagementMin);
    if (engagementMinN != null && !Number.isNaN(engagementMinN)) {
      list = list.filter((p) => {
        const rate = getInteractionQualityPercent(p.engagement_metrics, 'instagram');
        return rate != null && rate >= engagementMinN;
      });
    }

    if (showWithPerformanceOnly) {
      const profileIdsWithPerformance = new Set(
        collaborations
          .filter(
            (c) =>
              (c.past_performance_views != null && c.past_performance_views > 0) ||
              (c.past_performance_reach != null && c.past_performance_reach > 0)
          )
          .map((c) => c.profile_id)
      );
      list = list.filter((p) => profileIdsWithPerformance.has(p.id));
    }

    return list;
  }, [
    profiles,
    collaborations,
    category,
    maleMin,
    maleMax,
    femaleMin,
    femaleMax,
    selectedLevels,
    engagementMin,
    showWithPerformanceOnly,
  ]);

  const toggleLevel = (level: string) => {
    setSelectedLevels((prev) =>
      prev.includes(level) ? prev.filter((l) => l !== level) : [...prev, level]
    );
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <PageTitle
        name={PAGE_NAME}
        description="依客戶需求鎖定族群、級距、互動率，快速篩選合適人選；後續洽詢並取得 KOL 後台實際數據。"
      />

      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5" />
            篩選條件
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            0. 鎖定族群／類型／年齡比 → 1. 粉絲級距 → 2. 互動率（與平台／同類型比）→ 3. 成效 → 4. 洽詢 → 5. 取得後台數據
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <Label className="text-sm font-semibold">0. 鎖定類型與受眾</Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
              <div>
                <Label className="text-xs text-muted-foreground">分類（類型）</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="全部分類" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部分類</SelectItem>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
                <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-xs text-muted-foreground">男性 % 範圍</Label>
                  <div className="flex gap-1 mt-1">
                    <Input
                      type="number"
                      min={0}
                      max={100}
                      placeholder="min"
                      value={maleMin}
                      onChange={(e) => setMaleMin(e.target.value)}
                      className="h-9 w-20"
                    />
                    <Input
                      type="number"
                      min={0}
                      max={100}
                      placeholder="max"
                      value={maleMax}
                      onChange={(e) => setMaleMax(e.target.value)}
                      className="h-9 w-20"
                    />
                  </div>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">女性 % 範圍</Label>
                  <div className="flex gap-1 mt-1">
                    <Input
                      type="number"
                      min={0}
                      max={100}
                      placeholder="min"
                      value={femaleMin}
                      onChange={(e) => setFemaleMin(e.target.value)}
                      className="h-9 w-20"
                    />
                    <Input
                      type="number"
                      min={0}
                      max={100}
                      placeholder="max"
                      value={femaleMax}
                      onChange={(e) => setFemaleMax(e.target.value)}
                      className="h-9 w-20"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div>
            <Label className="text-sm font-semibold">1. 粉絲人數與級距</Label>
            <div className="flex flex-wrap gap-2 mt-2">
              {LEVELS.map((lev) => (
                <label key={lev} className="flex items-center gap-2 cursor-pointer">
                  <Checkbox
                    checked={selectedLevels.includes(lev)}
                    onCheckedChange={() => toggleLevel(lev)}
                  />
                  <span className="text-sm">{lev}</span>
                </label>
              ))}
              <span className="text-xs text-muted-foreground ml-2">
                不勾選 = 不限制級距
              </span>
            </div>
          </div>

          <div>
            <Label className="text-sm font-semibold">2. 平均互動率（與平台／同類型比）</Label>
            <p className="text-xs text-muted-foreground mb-1">
              平台平均：{engagementStats.platformAvg != null ? `${engagementStats.platformAvg.toFixed(1)}%` : '—'}
              {category !== 'all' && engagementStats.byCategory[category] && (
                <> · {category} 平均：{engagementStats.byCategory[category].avg.toFixed(1)}%</>
              )}
            </p>
            <div className="flex items-center gap-2">
              <Label className="text-xs">最低互動率 %</Label>
              <Input
                type="number"
                min={0}
                max={100}
                step={0.1}
                placeholder="0"
                value={engagementMin}
                onChange={(e) => setEngagementMin(e.target.value)}
                className="h-9 w-24"
              />
            </div>
          </div>

          <div>
            <label className="flex items-center gap-2 cursor-pointer">
              <Checkbox
                checked={showWithPerformanceOnly}
                onCheckedChange={(c) => setShowWithPerformanceOnly(!!c)}
              />
              <span className="text-sm">3. 僅顯示有過往成效資料的人選</span>
            </label>
          </div>

          <p className="text-xs text-muted-foreground border-t pt-4">
            4. 洽詢：點選人選進入詳情後可查看聯絡方式 · 5. 取得 KOL 後台實際數據：合作時向 KOL 索取並更新至專案合作紀錄
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            符合條件人選（{filtered.length} 位）
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filtered.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">尚無符合條件的人選，可放寬篩選條件。</p>
          ) : (
            <ul className="space-y-3">
              {filtered.map((p) => {
                const totalFans =
                  (p.fans_metrics.instagram ?? 0) +
                  (p.fans_metrics.facebook ?? 0) +
                  (p.fans_metrics.youtube ?? 0);
                const level = calculateKOLLevel(totalFans);
                const engagementRate = getInteractionQualityPercent(p.engagement_metrics, 'instagram');
                const percentile =
                  engagementRate != null && engagementStats.allRates.length > 0
                    ? getEngagementPercentile(engagementRate, engagementStats.allRates)
                    : null;
                const categoryAvg =
                  p.category && engagementStats.byCategory[p.category]
                    ? engagementStats.byCategory[p.category].avg
                    : null;
                return (
                  <li key={p.id}>
                    <Link href={`/internal/kol/${p.id}`}>
                      <div className="flex items-center gap-4 p-3 rounded-lg border hover:bg-muted/50 transition-colors">
                        {p.avatar_url ? (
                          <img
                            src={getAvatarDisplayUrl(p.avatar_url) ?? p.avatar_url}
                            alt={p.name}
                            className="w-12 h-12 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center text-lg font-bold text-muted-foreground">
                            {p.name.charAt(0)}
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="font-medium">{p.name}</p>
                          <div className="flex flex-wrap gap-2 mt-1">
                            {p.category && (
                              <Badge variant="outline" className="text-xs">
                                {p.category}
                              </Badge>
                            )}
                            <Badge variant="secondary" className="text-xs">
                              {level}
                            </Badge>
                            {engagementRate != null && (
                              <span className="text-xs text-muted-foreground">
                                互動率 {engagementRate}%
                                {percentile != null && `（優於 ${percentile}% 人選）`}
                                {categoryAvg != null && ` · 同類型平均 ${categoryAvg.toFixed(1)}%`}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground mt-1 truncate">
                            {formatAudienceProfile(p.audience_data)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="sm" asChild>
                            <Link href={`/internal/kol/${p.id}`}>
                              詳情 <ChevronRight className="w-4 h-4" />
                            </Link>
                          </Button>
                          {(p as { contact_info?: { email?: string } }).contact_info?.email && (
                            <a
                              href={`mailto:${(p as { contact_info?: { email?: string } }).contact_info?.email}`}
                              onClick={(e) => e.stopPropagation()}
                            >
                              <Button variant="outline" size="sm">
                                <Mail className="w-4 h-4" />
                              </Button>
                            </a>
                          )}
                        </div>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
