'use client';

import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { EngagementMetrics } from '@/types/database';
import { TrendingUp, TrendingDown, Minus, BarChart3 } from 'lucide-react';

export interface EngagementStatsDisplay {
  platformAvg?: number | null;
  categoryAvg?: number | null;
  levelAvg?: number | null;
  percentile?: number | null;
}

interface EngagementRateProps {
  engagementMetrics?: EngagementMetrics;
  platform?: 'instagram' | 'facebook' | 'youtube';
  /** 選填：平台平均、類別平均、等級平均、優於 X% */
  stats?: EngagementStatsDisplay;
}

/**
 * 互動率/觀看率顯示元件
 * 使用進度條和顏色標示
 */
export function EngagementRate({
  engagementMetrics,
  platform = 'instagram',
  stats,
}: EngagementRateProps) {
  const getEngagementRate = () => {
    if (!engagementMetrics) return null;
    
    const platformData = engagementMetrics[platform];
    if (!platformData) return null;

    // 統一格式：轉換為百分比
    if (platform === 'youtube') {
      return (platformData as any).view_rate; // YouTube 使用 view_rate
    }
    return (platformData as any).engagement_rate; // IG/FB 使用 engagement_rate
  };

  const rate = getEngagementRate();
  
  if (rate === null || rate === undefined) {
    return (
      <div className="text-sm text-muted-foreground">資料未提供</div>
    );
  }

  // 統一為百分比格式
  const ratePercent = typeof rate === 'number' ? rate : parseFloat(rate.toString().replace('%', ''));

  // 判斷等級
  const getRateLevel = (rate: number) => {
    if (rate >= 3) return { level: '優異', color: 'bg-green-500', textColor: 'text-green-600' };
    if (rate >= 1.5) return { level: '良好', color: 'bg-blue-500', textColor: 'text-blue-600' };
    if (rate >= 1) return { level: '普通', color: 'bg-yellow-500', textColor: 'text-yellow-600' };
    return { level: '偏低', color: 'bg-orange-500', textColor: 'text-orange-600' };
  };

  const rateLevel = getRateLevel(ratePercent);
  const maxRate = 5; // 進度條最大值（5%）

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">互動率</span>
        <div className="flex items-center gap-2">
          <span className={`text-lg font-bold ${rateLevel.textColor}`}>
            {ratePercent.toFixed(1)}%
          </span>
          <Badge variant="outline" className={rateLevel.textColor}>
            {rateLevel.level}
          </Badge>
        </div>
      </div>
      <Progress value={(ratePercent / maxRate) * 100} className="h-2" />
      <div className="flex items-center gap-1 text-xs text-muted-foreground">
        {ratePercent >= 3 ? (
          <TrendingUp className="w-3 h-3 text-green-600" />
        ) : ratePercent >= 1 ? (
          <Minus className="w-3 h-3 text-yellow-600" />
        ) : (
          <TrendingDown className="w-3 h-3 text-orange-600" />
        )}
        <span>
          {ratePercent >= 3
            ? '互動表現優異'
            : ratePercent >= 1.5
            ? '互動表現良好'
            : ratePercent >= 1
            ? '互動表現普通'
            : '互動表現偏低'}
        </span>
      </div>

      {stats && (stats.platformAvg != null || stats.categoryAvg != null || stats.levelAvg != null || stats.percentile != null) && (
        <div className="pt-3 mt-3 border-t space-y-1.5 text-xs">
          <div className="flex items-center gap-1.5 font-medium text-muted-foreground">
            <BarChart3 className="w-3.5 h-3.5" />
            統計對照
          </div>
          {stats.platformAvg != null && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">平台平均</span>
              <span className="font-medium tabular-nums">{stats.platformAvg.toFixed(1)}%</span>
            </div>
          )}
          {stats.categoryAvg != null && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">所屬類別平均</span>
              <span className="font-medium tabular-nums">{stats.categoryAvg.toFixed(1)}%</span>
            </div>
          )}
          {stats.levelAvg != null && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">同等級平均</span>
              <span className="font-medium tabular-nums">{stats.levelAvg.toFixed(1)}%</span>
            </div>
          )}
          {stats.percentile != null && (
            <div className="flex justify-between text-primary font-medium">
              <span>優於</span>
              <span>{stats.percentile}% 的 KOL</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
