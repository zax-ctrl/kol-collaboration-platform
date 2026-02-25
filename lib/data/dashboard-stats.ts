/**
 * Dashboard 統計：以六大指標為主
 * - KOL 總數：登錄的 KOL 總數
 * - 依平台：顆粒最大為平台，可下鑽各等級 KOL 平均數值
 * - 依內容形式：各項指標平均值 + 平均 Cost（報價／成本）
 */

import type { Profile, Collaboration } from '@/types/database';
import { getInteractionQualityPercent } from '@/lib/metrics';
import { calculateKOLLevel } from '@/types/database';

const PLATFORMS = ['instagram', 'facebook', 'youtube'] as const;
const FORMAT_TAGS = ['IG Post', 'IG Reels', 'IG Story', 'FB Post', 'YT Video', 'Podcast'] as const;
const CATEGORIES = ['親子', '美妝', '3C', '生活', '美食', '知識'] as const;

export interface PlatformLevelBreakdown {
  level: string;
  count: number;
  avgFans: number;
  avgEngagement: number | null;
}

export interface PlatformStat {
  platform: string;
  label: string;
  count: number;
  avgFans: number;
  avgEngagement: number | null;
  /** 各等級 KOL 平均數值（可下鑽） */
  levelBreakdown: PlatformLevelBreakdown[];
}

/** 依內容形式：六大指標量化 + 平均 Cost */
export interface FormatStat {
  tag: string;
  collaborationCount: number;
  avgFans: number;
  avgEngagement: number | null;
  avgQuotePrice: number;
  avgCostPrice: number;
  avgEstimatedReach: number | null;
  avgPastViews: number | null;
  avgPastReach: number | null;
}

export interface CategoryStat {
  category: string;
  count: number;
}

export interface LevelStat {
  level: string;
  count: number;
  avgEngagement: number | null;
}

export interface DashboardStats {
  platform: PlatformStat[];
  format: FormatStat[];
  category: CategoryStat[];
  level: LevelStat[];
  totalKOL: number;
}

function getTotalFans(p: Profile): number {
  return (p.fans_metrics.instagram ?? 0) + (p.fans_metrics.facebook ?? 0) + (p.fans_metrics.youtube ?? 0);
}

function getProfileMap(profiles: Profile[]): Map<string, Profile> {
  const map = new Map<string, Profile>();
  profiles.forEach((p) => map.set(p.id, p));
  return map;
}

export function getDashboardStats(
  profiles: Profile[],
  collaborations: Collaboration[]
): DashboardStats {
  const totalKOL = profiles.length;
  const profileMap = getProfileMap(profiles);

  const platform: PlatformStat[] = PLATFORMS.map((platformKey) => {
    const label = platformKey === 'instagram' ? 'Instagram' : platformKey === 'facebook' ? 'Facebook' : 'YouTube';
    const withPlatform = profiles.filter((p) => {
      const v = p.fans_metrics[platformKey];
      return v != null && v > 0;
    });
    const count = withPlatform.length;
    const avgFans =
      count > 0
        ? Math.round(
            withPlatform.reduce((sum, p) => sum + (p.fans_metrics[platformKey] ?? 0), 0) / count
          )
        : 0;
    const rates = withPlatform
      .map((p) => getInteractionQualityPercent(p.engagement_metrics, platformKey))
      .filter((r): r is number => r != null);
    const avgEngagement = rates.length > 0 ? Math.round((rates.reduce((a, b) => a + b, 0) / rates.length) * 10) / 10 : null;

    const byLevel: Record<string, { fans: number[]; engagement: number[] }> = {};
    withPlatform.forEach((p) => {
      const totalFans = getTotalFans(p);
      const level = calculateKOLLevel(totalFans);
      if (!byLevel[level]) byLevel[level] = { fans: [], engagement: [] };
      const fanVal = p.fans_metrics[platformKey] ?? 0;
      byLevel[level].fans.push(fanVal);
      const eng = getInteractionQualityPercent(p.engagement_metrics, platformKey);
      if (eng != null) byLevel[level].engagement.push(eng);
    });
    const levelBreakdown: PlatformLevelBreakdown[] = (['S-Level', 'A-Level', 'B-Level', 'C-Level'] as const).map(
      (lev) => {
        const data = byLevel[lev];
        const countLev = data ? data.fans.length : 0;
        const avgFansLev = data && data.fans.length > 0
          ? Math.round(data.fans.reduce((a, b) => a + b, 0) / data.fans.length)
          : 0;
        const avgEngLev =
          data && data.engagement.length > 0
            ? Math.round((data.engagement.reduce((a, b) => a + b, 0) / data.engagement.length) * 10) / 10
            : null;
        return { level: lev, count: countLev, avgFans: avgFansLev, avgEngagement: avgEngLev };
      }
    );

    return {
      platform: platformKey,
      label,
      count,
      avgFans,
      avgEngagement,
      levelBreakdown,
    };
  });

  type FormatAcc = {
    quotePrices: number[];
    costPrices: number[];
    fans: number[];
    engagement: number[];
    estimatedReach: number[];
    pastViews: number[];
    pastReach: number[];
  };
  const formatAcc: Record<string, FormatAcc> = {};
  FORMAT_TAGS.forEach((tag) => {
    formatAcc[tag] = {
      quotePrices: [],
      costPrices: [],
      fans: [],
      engagement: [],
      estimatedReach: [],
      pastViews: [],
      pastReach: [],
    };
  });

  collaborations.forEach((c) => {
    const profile = profileMap.get(c.profile_id);
    if (!profile) return;
    const eng = getInteractionQualityPercent(profile.engagement_metrics, 'instagram');
    const tags: string[] = [];
    if (c.deliverable_items?.length) {
      c.deliverable_items.forEach((item) => tags.push(item.tag));
    } else if (c.deliverable_tags?.length) {
      tags.push(...c.deliverable_tags);
    }
    const costPrice = (c as { cost_price?: number }).cost_price ?? 0;
    tags.forEach((tag) => {
      if (!FORMAT_TAGS.includes(tag as (typeof FORMAT_TAGS)[number])) return;
      const acc = formatAcc[tag];
      acc.quotePrices.push(c.quote_price);
      acc.costPrices.push(costPrice);
      acc.fans.push(getTotalFans(profile));
      if (eng != null) acc.engagement.push(eng);
      if (c.estimated_reach != null && c.estimated_reach > 0) acc.estimatedReach.push(c.estimated_reach);
      if (c.past_performance_views != null && c.past_performance_views > 0) acc.pastViews.push(c.past_performance_views);
      if (c.past_performance_reach != null && c.past_performance_reach > 0) acc.pastReach.push(c.past_performance_reach);
    });
  });

  const format: FormatStat[] = FORMAT_TAGS.map((tag) => {
    const acc = formatAcc[tag];
    const n = acc.quotePrices.length;
    const avg = (arr: number[]) => (arr.length > 0 ? arr.reduce((a, b) => a + b, 0) / arr.length : 0);
    const avgRound = (arr: number[]) => Math.round(avg(arr));
    return {
      tag,
      collaborationCount: n,
      avgFans: n > 0 ? avgRound(acc.fans) : 0,
      avgEngagement: acc.engagement.length > 0 ? Math.round(avg(acc.engagement) * 10) / 10 : null,
      avgQuotePrice: n > 0 ? Math.round(avg(acc.quotePrices)) : 0,
      avgCostPrice: n > 0 ? Math.round(avg(acc.costPrices)) : 0,
      avgEstimatedReach: acc.estimatedReach.length > 0 ? Math.round(avg(acc.estimatedReach)) : null,
      avgPastViews: acc.pastViews.length > 0 ? Math.round(avg(acc.pastViews)) : null,
      avgPastReach: acc.pastReach.length > 0 ? Math.round(avg(acc.pastReach)) : null,
    };
  });

  const categoryCount: Record<string, number> = {};
  CATEGORIES.forEach((c) => {
    categoryCount[c] = profiles.filter((p) => p.category === c).length;
  });
  const category: CategoryStat[] = CATEGORIES.map((c) => ({
    category: c,
    count: categoryCount[c] ?? 0,
  }));

  const levelCount: Record<string, number> = {};
  const levelRates: Record<string, number[]> = {};
  profiles.forEach((p) => {
    const totalFans = getTotalFans(p);
    const level = calculateKOLLevel(totalFans);
    levelCount[level] = (levelCount[level] ?? 0) + 1;
    const rate = getInteractionQualityPercent(p.engagement_metrics, 'instagram');
    if (rate != null) {
      if (!levelRates[level]) levelRates[level] = [];
      levelRates[level].push(rate);
    }
  });
  const level: LevelStat[] = (['S-Level', 'A-Level', 'B-Level', 'C-Level'] as const).map((lev) => {
    const count = levelCount[lev] ?? 0;
    const rates = levelRates[lev] ?? [];
    const avgEngagement =
      rates.length > 0 ? Math.round((rates.reduce((a, b) => a + b, 0) / rates.length) * 10) / 10 : null;
    return { level: lev, count, avgEngagement };
  });

  return {
    platform,
    format,
    category,
    level,
    totalKOL,
  };
}
