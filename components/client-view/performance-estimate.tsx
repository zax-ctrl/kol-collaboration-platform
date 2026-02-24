'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, Eye, Calculator, Users, Clock } from 'lucide-react';

interface PerformanceEstimateProps {
  /** 過往成效：平均觀看數 */
  pastPerformanceViews?: number | null;
  /** 過往成效：平均觸及 */
  pastPerformanceReach?: number | null;
  estimatedViews?: {
    min: number;
    max: number;
  };
  estimatedPerformance?: string | null;
  quotePrice: number;
  cpv?: number;
  /** 預估觸及 */
  estimatedReach?: number | null;
  reachUpdatedAt?: string | null;
}

function formatReachUpdatedAt(iso: string | null | undefined): string {
  if (!iso) return '';
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('zh-TW', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
  } catch {
    return iso;
  }
}

/**
 * 成效顯示元件：過往成效（填寫數字）+ 預估觸及
 */
export function PerformanceEstimate({
  pastPerformanceViews,
  pastPerformanceReach,
  estimatedViews,
  estimatedPerformance,
  quotePrice,
  cpv,
  estimatedReach,
  reachUpdatedAt,
}: PerformanceEstimateProps) {
  const calculatedCPV = cpv || (estimatedViews?.min ? quotePrice / estimatedViews.min : null) || (pastPerformanceViews && pastPerformanceViews > 0 ? quotePrice / pastPerformanceViews : null);
  const calculatedCPR = estimatedReach != null && estimatedReach > 0 ? quotePrice / estimatedReach : (pastPerformanceReach != null && pastPerformanceReach > 0 ? quotePrice / pastPerformanceReach : null);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5" />
          成效與觸及（Reach）
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* 過往成效（含觀看數與觸及） */}
        {(pastPerformanceViews != null && pastPerformanceViews > 0) || (pastPerformanceReach != null && pastPerformanceReach > 0) ? (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-semibold">過往成效</span>
            </div>
            <div className="flex flex-wrap gap-6">
              {pastPerformanceViews != null && pastPerformanceViews > 0 && (
                <div>
                  <span className="text-xs text-muted-foreground">平均觀看數</span>
                  <div className="text-xl font-bold text-primary">{Number(pastPerformanceViews).toLocaleString()}</div>
                </div>
              )}
              {pastPerformanceReach != null && pastPerformanceReach > 0 && (
                <div>
                  <span className="text-xs text-muted-foreground">平均觸及（Reach）</span>
                  <div className="text-xl font-bold text-primary">{Number(pastPerformanceReach).toLocaleString()}</div>
                </div>
              )}
            </div>
          </div>
        ) : null}

        {/* 預估觀看 / 預估觸及（並列呈現） */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {estimatedViews && (
            <div className="space-y-2 rounded-lg border bg-muted/30 p-3">
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm font-semibold">預估觀看</span>
              </div>
              <div className="text-2xl font-bold text-primary">
                {estimatedViews.min.toLocaleString()} ~ {estimatedViews.max.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">根據過往表現與粉絲互動率估算</p>
            </div>
          )}
          {(estimatedReach != null && estimatedReach > 0) && (
            <div className="space-y-2 rounded-lg border bg-muted/30 p-3">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm font-semibold">預估觸及（Reach）</span>
              </div>
              <div className="text-2xl font-bold text-primary">
                {Number(estimatedReach).toLocaleString()}
              </div>
              {reachUpdatedAt && (
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  更新時間：{formatReachUpdatedAt(reachUpdatedAt)}
                </p>
              )}
            </div>
          )}
        </div>

        {/* CPV / CPR（Cost Per View / Cost Per Reach） */}
        <div className="pt-4 border-t space-y-4">
          <div className="text-sm font-semibold flex items-center gap-2">
            <Calculator className="w-4 h-4 text-muted-foreground" />
            成本指標
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {calculatedCPV && (
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground">CPV（每次觀看成本）</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-bold text-primary">NT$ {calculatedCPV.toFixed(2)}</span>
                  <Badge variant="outline" className="text-xs">每次觀看</Badge>
                </div>
                <p className="text-xs text-muted-foreground">報價 ÷ 預估觀看數</p>
              </div>
            )}
            {calculatedCPR != null && (
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground">CPR（每次觸及成本，Cost Per Reach）</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-bold text-primary">NT$ {calculatedCPR.toFixed(2)}</span>
                  <Badge variant="outline" className="text-xs">每次觸及</Badge>
                </div>
                <p className="text-xs text-muted-foreground">報價 ÷ 預估觸及</p>
              </div>
            )}
          </div>
        </div>

        {/* 文字說明 */}
        {estimatedPerformance && (
          <div className="pt-4 border-t">
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">
              {estimatedPerformance}
            </p>
          </div>
        )}

        {!estimatedReach && !estimatedViews && !estimatedPerformance && (pastPerformanceViews == null || pastPerformanceViews <= 0) && (pastPerformanceReach == null || pastPerformanceReach <= 0) && (
          <div className="text-sm text-muted-foreground text-center py-4">
            N/A
          </div>
        )}
      </CardContent>
    </Card>
  );
}
