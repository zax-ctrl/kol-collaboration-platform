/**
 * Dashboard 統計：平台、內容形式、分類、級距
 * 供 PM 主控台與客戶 Demo 使用
 */

import type { Profile, Collaboration } from '@/types/database';
import { getFanScale, getInteractionQualityPercent, getEngagementStats } from '@/lib/metrics';
import { calculateKOLLevel } from '@/types/database';

const PLATFORMS = ['instagram', 'facebook', 'youtube'] as const;
const FORMAT_TAGS = ['IG Post', 'IG Reels', 'IG Story', 'FB Post', 'YT Video', 'Podcast'] as const;
const CATEGORIES = ['親子', '美妝', '3C', '生活', '美食', '知識'] as const;

export interface PlatformStat {
  platform: string;
  label: string;
  count: number;
  avgFans: number;
  avgEngagement: number | null;
}

export interface FormatStat {
  tag: string;
  count: number;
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
  totalCollaborations: number;
}

function getTotalFans(p: Profile): number {
  return (p.fans_metrics.instagram ?? 0) + (p.fans_metrics.facebook ?? 0) + (p.fans_metrics.youtube ?? 0);
}

export function getDashboardStats(
  profiles: Profile[],
  collaborations: Collaboration[]
): DashboardStats {
  const totalKOL = profiles.length;
  const totalCollaborations = collaborations.length;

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
    return { platform: platformKey, label, count, avgFans, avgEngagement };
  });

  const formatCount: Record<string, number> = {};
  FORMAT_TAGS.forEach((tag) => {
    formatCount[tag] = 0;
  });
  collaborations.forEach((c) => {
    if (c.deliverable_items?.length) {
      c.deliverable_items.forEach((item) => {
        const tag = item.tag;
        if (FORMAT_TAGS.includes(tag as (typeof FORMAT_TAGS)[number])) {
          formatCount[tag] = (formatCount[tag] ?? 0) + 1;
        }
      });
    } else if (c.deliverable_tags?.length) {
      c.deliverable_tags.forEach((tag) => {
        if (FORMAT_TAGS.includes(tag as (typeof FORMAT_TAGS)[number])) {
          formatCount[tag] = (formatCount[tag] ?? 0) + 1;
        }
      });
    }
  });
  const format: FormatStat[] = FORMAT_TAGS.map((tag) => ({
    tag,
    count: formatCount[tag] ?? 0,
  }));

  const categoryCount: Record<string, number> = {};
  CATEGORIES.forEach((c) => {
    categoryCount[c] = profiles.filter((p) => p.category === c).length;
  });
  const category: CategoryStat[] = CATEGORIES.map((c) => ({
    category: c,
    count: categoryCount[c] ?? 0,
  }));

  const engagementResult = getEngagementStats(profiles, 'instagram');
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
    totalCollaborations,
  };
}
