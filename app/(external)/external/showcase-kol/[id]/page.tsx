'use client';

import { useParams } from 'next/navigation';
import { useMemo } from 'react';
import { getExternalCollaborationByProfileId, getExternalKols } from '@/lib/data/get-data';
import { calculateKOLLevel } from '@/types/database';
import { getEngagementStats, getEngagementPercentile, getInteractionQualityPercent } from '@/lib/metrics';
import type { EngagementStatsDisplay } from '@/components/client-view/engagement-rate';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Instagram, Facebook, Youtube } from 'lucide-react';
import Link from 'next/link';
import { KOLLevelBadge } from '@/components/client-view/kol-level-badge';
import { EngagementRate } from '@/components/client-view/engagement-rate';
import { AudienceDemographics } from '@/components/client-view/audience-demographics';
import { QuoteDisplay } from '@/components/client-view/quote-display';
import { PerformanceEstimate } from '@/components/client-view/performance-estimate';
import { PortfolioGallery } from '@/components/client-view/portfolio-gallery';
import { getAvatarDisplayUrl } from '@/lib/avatar';

/**
 * 客戶端 KOL 詳情頁（依六項指標展示）
 * 使用靜態基礎資料，僅顯示外部報價與可公開資訊
 */
export default function ExternalShowcaseKOLDetailPage() {
  const params = useParams();
  const collaboration = useMemo(
    () => getExternalCollaborationByProfileId(params.id as string),
    [params.id]
  );

  if (!collaboration) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">找不到此 KOL 的合作方案</div>
      </div>
    );
  }

  const profile = collaboration.profile;
  const totalFans =
    (profile.fans_metrics.instagram || 0) +
    (profile.fans_metrics.facebook || 0) +
    (profile.fans_metrics.youtube || 0);
  const kolLevel = profile.kol_level || calculateKOLLevel(totalFans);

  const engagementStatsDisplay = useMemo((): EngagementStatsDisplay | undefined => {
    const allKols = getExternalKols();
    const stats = getEngagementStats(allKols, 'instagram');
    const currentRate = getInteractionQualityPercent(profile.engagement_metrics, 'instagram');
    if (currentRate == null && stats.platformAvg == null) return undefined;
    const categoryAvg = profile.category ? stats.byCategory[profile.category]?.avg ?? null : null;
    const levelAvg = stats.byLevel[kolLevel]?.avg ?? null;
    const percentile = currentRate != null && stats.allRates.length > 0 ? getEngagementPercentile(currentRate, stats.allRates) : null;
    return {
      platformAvg: stats.platformAvg ?? undefined,
      categoryAvg: categoryAvg ?? undefined,
      levelAvg: levelAvg ?? undefined,
      percentile: percentile ?? undefined,
    };
  }, [profile.engagement_metrics, profile.category, kolLevel]);

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="flex gap-2 mb-6">
        <Link href="/external/proposals">
          <Button variant="ghost">
            <ArrowLeft className="w-4 h-4 mr-2" />
            返回提案列表
          </Button>
        </Link>
        <Link href="/external/showcase">
          <Button variant="ghost">
            <ArrowLeft className="w-4 h-4 mr-2" />
            返回 KOL 展示
          </Button>
        </Link>
      </div>

      <Card className="mb-6 border-l-4 border-l-primary/50">
        <CardHeader>
          <div className="flex items-start gap-6">
            {profile.avatar_url ? (
              <img src={getAvatarDisplayUrl(profile.avatar_url) ?? profile.avatar_url} alt={profile.name} className="w-24 h-24 rounded-full object-cover" />
            ) : (
              <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center">
                <span className="text-4xl font-bold text-muted-foreground">{profile.name.charAt(0)}</span>
              </div>
            )}
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <CardTitle className="text-3xl">{profile.name}</CardTitle>
                <KOLLevelBadge level={kolLevel} totalFans={totalFans} />
              </div>
              {profile.category && (
                <Badge variant="outline" className="text-lg px-3 py-1">{profile.category}</Badge>
              )}
            </div>
          </div>
        </CardHeader>
        {profile.bio && (
          <CardContent className="pt-0">
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-4">
              <h4 className="text-sm font-semibold text-slate-700 mb-2">人選的資訊介紹</h4>
              <p className="text-sm text-slate-600 whitespace-pre-wrap">{profile.bio}</p>
            </div>
          </CardContent>
        )}
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>粉絲規模</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              {profile.fans_metrics.instagram != null && (
                <div className="text-center">
                  <Instagram className="w-6 h-6 mx-auto mb-2 text-pink-500" />
                  <div className="text-2xl font-bold">{(profile.fans_metrics.instagram / 1000).toFixed(0)}K</div>
                  <div className="text-xs text-muted-foreground">IG 粉絲</div>
                </div>
              )}
              {profile.fans_metrics.facebook != null && (
                <div className="text-center">
                  <Facebook className="w-6 h-6 mx-auto mb-2 text-blue-500" />
                  <div className="text-2xl font-bold">{(profile.fans_metrics.facebook / 1000).toFixed(0)}K</div>
                  <div className="text-xs text-muted-foreground">FB 粉絲</div>
                </div>
              )}
              {profile.fans_metrics.youtube != null && (
                <div className="text-center">
                  <Youtube className="w-6 h-6 mx-auto mb-2 text-red-500" />
                  <div className="text-2xl font-bold">{(profile.fans_metrics.youtube / 1000).toFixed(0)}K</div>
                  <div className="text-xs text-muted-foreground">YT 訂閱</div>
                </div>
              )}
            </div>
            <div className="pt-4 border-t text-center">
              <div className="text-sm text-muted-foreground mb-1">總粉絲數</div>
              <div className="text-3xl font-bold text-primary">{totalFans.toLocaleString()}</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>互動表現</CardTitle></CardHeader>
          <CardContent>
            <EngagementRate
              engagementMetrics={profile.engagement_metrics}
              platform="instagram"
              stats={engagementStatsDisplay}
            />
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>受眾輪廓</CardTitle></CardHeader>
          <CardContent>
            <AudienceDemographics audienceData={profile.audience_data} />
          </CardContent>
        </Card>

        <QuoteDisplay
          quotePrice={collaboration.quote_price}
          deliverableTags={collaboration.deliverable_tags}
          deliverableItems={collaboration.deliverable_items}
          packageDescription={collaboration.package_description}
          advertiserAuthorization={collaboration.advertiser_authorization}
          authorizationScope={collaboration.authorization_scope}
          authorizationDuration={collaboration.authorization_duration}
        />

        <PerformanceEstimate
          pastPerformanceViews={collaboration.past_performance_views}
          pastPerformanceReach={collaboration.past_performance_reach}
          estimatedViews={collaboration.estimated_views}
          estimatedPerformance={collaboration.estimated_performance}
          quotePrice={collaboration.quote_price}
          cpv={collaboration.cpv}
          estimatedReach={collaboration.estimated_reach}
          reachUpdatedAt={collaboration.reach_updated_at}
        />

        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>風格參考與過往作品</CardTitle></CardHeader>
          <CardContent>
            <PortfolioGallery
              portfolioUrls={collaboration.portfolio_refs || profile.portfolio_urls}
              postUrl={collaboration.post_url}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
