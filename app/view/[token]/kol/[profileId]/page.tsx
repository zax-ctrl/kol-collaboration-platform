'use client';

import { useParams } from 'next/navigation';
import { useMemo } from 'react';
import { getCampaignByClientViewToken, getCollaborationsByCampaignId, getClientProfileById } from '@/lib/data/client-store';
import { toProfileExternal, toCollaborationExternal } from '@/types/database';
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
import { PageTitle } from '@/components/ui/page-title';

/** 頁面名稱：客戶 KOL 詳情（合作提案） */
const PAGE_NAME = '客戶 KOL 詳情（合作提案）';

export default function ViewByTokenKolPage() {
  const params = useParams();
  const token = params.token as string;
  const profileId = params.profileId as string;

  const collaboration = useMemo(() => {
    const campaign = getCampaignByClientViewToken(token);
    if (!campaign) return null;
    const collabs = getCollaborationsByCampaignId(campaign.id);
    const col = collabs.find((c) => c.profile_id === profileId);
    if (!col) return null;
    const profile = getClientProfileById(col.profile_id);
    if (!profile) return null;
    const profileExternal = toProfileExternal(profile);
    return {
      ...toCollaborationExternal(col),
      campaign,
      profile: { ...profileExternal, past_collaborations: undefined },
    };
  }, [token, profileId]);

  const profile = collaboration?.profile;
  const totalFans = profile
    ? (profile.fans_metrics.instagram || 0) + (profile.fans_metrics.facebook || 0) + (profile.fans_metrics.youtube || 0)
    : 0;
  const kolLevel = profile?.kol_level || (profile ? calculateKOLLevel(totalFans) : undefined);

  const engagementStatsDisplay = useMemo((): EngagementStatsDisplay | undefined => {
    if (!profile) return undefined;
    const campaign = getCampaignByClientViewToken(token);
    if (!campaign) return undefined;
    const collabs = getCollaborationsByCampaignId(campaign.id);
    const allProfiles = collabs.map((c) => getClientProfileById(c.profile_id)).filter(Boolean);
    const externals = allProfiles.map((p) => toProfileExternal(p!));
    const stats = getEngagementStats(externals, 'instagram');
    const currentRate = getInteractionQualityPercent(profile.engagement_metrics, 'instagram');
    const categoryAvg = profile.category ? stats.byCategory[profile.category]?.avg ?? null : null;
    const levelAvg = kolLevel ? stats.byLevel[kolLevel]?.avg ?? null : null;
    const percentile = currentRate != null && stats.allRates.length > 0 ? getEngagementPercentile(currentRate, stats.allRates) : null;
    return {
      platformAvg: stats.platformAvg ?? undefined,
      categoryAvg: categoryAvg ?? undefined,
      levelAvg: levelAvg ?? undefined,
      percentile: percentile ?? undefined,
    };
  }, [profile, token, kolLevel]);

  if (!collaboration || !profile) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center text-muted-foreground">找不到此人選或連結已失效</div>
        <div className="text-center mt-4">
          <Link href={token ? `/view/${token}` : '/'}>
            <Button variant="ghost">返回</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <PageTitle name={PAGE_NAME} description="單一合作人選：依觀看邏輯呈現基本資訊、平台與粉絲、互動、成效與觸及（Reach）、受眾、報價與風格參考。" />
      <div className="mb-6">
        <Link href={`/view/${token}`}>
          <Button variant="ghost">
            <ArrowLeft className="w-4 h-4 mr-2" />
            返回專案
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
                {kolLevel && <KOLLevelBadge level={kolLevel} totalFans={totalFans} />}
              </div>
              {profile.category && <Badge variant="outline" className="text-lg px-3 py-1">{profile.category}</Badge>}
            </div>
          </div>
          {profile.bio && (
            <CardContent className="pt-0">
              <div className="rounded-lg bg-slate-50 border border-slate-200 p-4">
                <h4 className="text-sm font-semibold text-slate-700 mb-2">人選介紹</h4>
                <p className="text-sm text-slate-600 whitespace-pre-wrap">{profile.bio}</p>
              </div>
            </CardContent>
          )}
        </CardHeader>
      </Card>

      {/* 依觀看邏輯：平台與粉絲 → 互動表現 → 成效與觸及（Reach）→ 受眾 → 報價與方案 → 風格參考 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>平台與粉絲數</CardTitle></CardHeader>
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
