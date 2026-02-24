/**
 * 六項數據指標的處理方式（依內部規範）
 * - 粉絲規模：取最大值或依專案平台
 * - 互動品質：轉為百分比數值
 * - 受眾輪廓：解析字串 (男:女%、主要年齡)
 * - 外部價格：過濾掉成本、內部（客戶端僅顯示 quote_price）
 * - 預估成效：若無數據標記 N/A
 * - 風格參考：提取 URL
 */

import type { FansMetrics, EngagementMetrics, AudienceData, KOLLevel } from '@/types/database';
import { calculateKOLLevel } from '@/types/database';

/** 專案指定平台（用於粉絲規模「依專案平台」） */
export type ProjectPlatform = 'instagram' | 'facebook' | 'youtube';

// --- 1. 粉絲規模 (Fan Scale) ---
/** 優先讀取 IG Follower，備用 YT Fans / FB Fans；取最大值或依專案平台 */
export function getFanScale(
  fansMetrics: FansMetrics,
  options?: { platform?: ProjectPlatform; useMax?: boolean }
): number {
  const { instagram = 0, youtube = 0, facebook = 0 } = fansMetrics;
  if (options?.platform) {
    const v = fansMetrics[options.platform];
    return typeof v === 'number' ? v : 0;
  }
  if (options?.useMax !== false) {
    return Math.max(instagram, youtube, facebook);
  }
  return instagram || youtube || facebook;
}

// --- 2. 互動品質 (Interaction Quality) ---
/** 優先 IG 互動率，備用觀看率 / FB 互動率；轉為百分比數值 */
export function getInteractionQualityPercent(
  engagementMetrics?: EngagementMetrics,
  platform: 'instagram' | 'facebook' | 'youtube' = 'instagram'
): number | null {
  if (!engagementMetrics) return null;
  const ig = engagementMetrics.instagram as { engagement_rate?: number } | undefined;
  const fb = engagementMetrics.facebook as { engagement_rate?: number } | undefined;
  const yt = engagementMetrics.youtube as { view_rate?: number } | undefined;
  const value =
    platform === 'instagram' && ig?.engagement_rate != null
      ? ig.engagement_rate
      : platform === 'facebook' && fb?.engagement_rate != null
        ? fb.engagement_rate
        : platform === 'youtube' && yt?.view_rate != null
          ? yt.view_rate
          : ig?.engagement_rate ?? yt?.view_rate ?? fb?.engagement_rate ?? null;
  return value != null ? Number(value) : null;
}

/** 用於統計的簡化 Profile（需有 engagement_metrics、category、fans_metrics） */
export interface ProfileForEngagementStats {
  engagement_metrics?: EngagementMetrics;
  category?: string | null;
  fans_metrics: FansMetrics;
}

export interface EngagementStatsResult {
  platformAvg: number | null;
  byCategory: Record<string, { avg: number; count: number }>;
  byLevel: Record<string, { avg: number; count: number }>;
  allRates: number[];
}

/**
 * 從多個 KOL 計算互動品質統計：平台平均、依類別平均、依等級平均
 */
export function getEngagementStats(
  profiles: ProfileForEngagementStats[],
  platform: 'instagram' | 'facebook' | 'youtube' = 'instagram'
): EngagementStatsResult {
  const allRates: number[] = [];
  const byCategory: Record<string, number[]> = {};
  const byLevel: Record<string, number[]> = {};

  for (const p of profiles) {
    const rate = getInteractionQualityPercent(p.engagement_metrics, platform);
    if (rate == null) continue;
    allRates.push(rate);
    const cat = p.category || '未分類';
    if (!byCategory[cat]) byCategory[cat] = [];
    byCategory[cat].push(rate);
    const totalFans =
      (p.fans_metrics.instagram ?? 0) + (p.fans_metrics.facebook ?? 0) + (p.fans_metrics.youtube ?? 0);
    const level = calculateKOLLevel(totalFans);
    if (!byLevel[level]) byLevel[level] = [];
    byLevel[level].push(rate);
  }

  const platformAvg =
    allRates.length > 0 ? allRates.reduce((a, b) => a + b, 0) / allRates.length : null;
  const byCategoryResult: Record<string, { avg: number; count: number }> = {};
  for (const [cat, arr] of Object.entries(byCategory)) {
    byCategoryResult[cat] = {
      avg: arr.reduce((a, b) => a + b, 0) / arr.length,
      count: arr.length,
    };
  }
  const byLevelResult: Record<string, { avg: number; count: number }> = {};
  for (const [lev, arr] of Object.entries(byLevel)) {
    byLevelResult[lev] = {
      avg: arr.reduce((a, b) => a + b, 0) / arr.length,
      count: arr.length,
    };
  }
  return {
    platformAvg,
    byCategory: byCategoryResult,
    byLevel: byLevelResult,
    allRates,
  };
}

/**
 * 計算此互動率優於多少 % 的 KOL（0–100，越高表示越好）
 */
export function getEngagementPercentile(value: number, allRates: number[]): number | null {
  if (allRates.length === 0) return null;
  const below = allRates.filter((r) => r < value).length;
  return Math.round((below / allRates.length) * 100);
}

// --- 3. 受眾輪廓 (Audience Profile) ---
/** 男:女 (%)，備用主要粉絲年齡；解析為顯示用字串 */
export function formatAudienceProfile(audienceData: AudienceData): string {
  const gr = audienceData.gender_ratio;
  const age = audienceData.age_distribution;
  if (gr && (gr.male != null || gr.female != null)) {
    const male = gr.male ?? 0;
    const female = gr.female ?? 0;
    const parts = [];
    if (male > 0) parts.push(`男 ${male}%`);
    if (female > 0) parts.push(`女 ${female}%`);
    if (parts.length) {
      const ageStr =
        age && Object.keys(age).length > 0
          ? ` · 主要年齡 ${Object.entries(age).sort((a, b) => b[1] - a[1])[0]?.join(' ')}`
          : '';
      return parts.join(' : ') + ageStr;
    }
  }
  if (age && Object.keys(age).length > 0) {
    const top = Object.entries(age).sort((a, b) => b[1] - a[1])[0];
    return top ? `主要年齡 ${top[0]} 歲 ${top[1]}%` : '—';
  }
  return '—';
}

// --- 4. 外部價格 (External Price) ---
/** 客戶端僅顯示外部報價；過濾掉成本、內部（由型別 toCollaborationExternal 與資料層處理） */
export function formatExternalPrice(quotePrice: number): string {
  return `NT$ ${quotePrice.toLocaleString()}`;
}

// --- 5. 預估成效 (Estimated Effectiveness) ---
/** 優先預估數字，備用觀看數(近3個月)；若無數據標記 N/A */
export function formatEstimatedEffectiveness(
  estimatedViews?: { min: number; max: number } | null,
  estimatedPerformance?: string | null
): string {
  if (estimatedViews?.min != null && estimatedViews?.max != null) {
    return `${estimatedViews.min.toLocaleString()} ~ ${estimatedViews.max.toLocaleString()} 次`;
  }
  if (estimatedPerformance && estimatedPerformance.trim()) {
    return estimatedPerformance.trim();
  }
  return 'N/A';
}

// --- 6. 風格參考 (Style Reference) ---
/** 從參考 Ref / 連結欄位提取 URL 陣列 */
export function extractStyleRefUrls(
  portfolioRefs?: string[] | null,
  portfolioUrls?: string[] | null,
  postUrl?: string | null
): string[] {
  const fromRefs = Array.isArray(portfolioRefs) ? portfolioRefs.filter(Boolean) : [];
  const fromPortfolio = Array.isArray(portfolioUrls) ? portfolioUrls.filter(Boolean) : [];
  const combined = [...fromRefs, ...fromPortfolio];
  const urls = combined.filter((s) => {
    const t = s.trim();
    return t.startsWith('http://') || t.startsWith('https://');
  });
  if (postUrl && (postUrl.startsWith('http://') || postUrl.startsWith('https://'))) {
    return [postUrl, ...urls.filter((u) => u !== postUrl)];
  }
  return urls;
}
