'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { CollaborationFullExternal, calculateKOLLevel } from '@/types/database';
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

/**
 * External KOL 詳情頁面（客戶視角）
 * 重點展示 6 大決策關鍵指標
 */
export default function ExternalKOLDetailPage() {
  const params = useParams();
  const [collaboration, setCollaboration] = useState<CollaborationFullExternal | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 取得該 KOL 的合作方案
        const response = await fetch('/api/external/collaborations');
        if (!response.ok) throw new Error('取得資料失敗');
        const data = await response.json();
        
        // 找到對應的合作方案
        const found = data.find((c: CollaborationFullExternal) => 
          c.profile_id === params.id || c.id === params.id
        );
        
        if (found) {
          setCollaboration(found);
        }
      } catch (error) {
        console.error('取得資料失敗:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [params.id]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">載入中...</div>
      </div>
    );
  }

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

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* 返回按鈕 */}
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

      {/* KOL 基本資訊 */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-start gap-6">
            {profile.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt={profile.name}
                className="w-24 h-24 rounded-full object-cover"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center">
                <span className="text-4xl font-bold text-muted-foreground">
                  {profile.name.charAt(0)}
                </span>
              </div>
            )}
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <CardTitle className="text-3xl">{profile.name}</CardTitle>
                <KOLLevelBadge level={kolLevel} totalFans={totalFans} />
              </div>
              {profile.category && (
                <Badge variant="outline" className="text-lg px-3 py-1">
                  {profile.category}
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* 6 大決策關鍵指標 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. 粉絲規模與量級 */}
        <Card>
          <CardHeader>
            <CardTitle>粉絲規模</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              {profile.fans_metrics.instagram && (
                <div className="text-center">
                  <Instagram className="w-6 h-6 mx-auto mb-2 text-pink-500" />
                  <div className="text-2xl font-bold">
                    {(profile.fans_metrics.instagram / 1000).toFixed(0)}K
                  </div>
                  <div className="text-xs text-muted-foreground">IG 粉絲</div>
                </div>
              )}
              {profile.fans_metrics.facebook && (
                <div className="text-center">
                  <Facebook className="w-6 h-6 mx-auto mb-2 text-blue-500" />
                  <div className="text-2xl font-bold">
                    {(profile.fans_metrics.facebook / 1000).toFixed(0)}K
                  </div>
                  <div className="text-xs text-muted-foreground">FB 粉絲</div>
                </div>
              )}
              {profile.fans_metrics.youtube && (
                <div className="text-center">
                  <Youtube className="w-6 h-6 mx-auto mb-2 text-red-500" />
                  <div className="text-2xl font-bold">
                    {(profile.fans_metrics.youtube / 1000).toFixed(0)}K
                  </div>
                  <div className="text-xs text-muted-foreground">YT 訂閱</div>
                </div>
              )}
            </div>
            <div className="pt-4 border-t text-center">
              <div className="text-sm text-muted-foreground mb-1">總粉絲數</div>
              <div className="text-3xl font-bold text-primary">
                {totalFans.toLocaleString()}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 2. 互動率/觀看率 */}
        <Card>
          <CardHeader>
            <CardTitle>互動表現</CardTitle>
          </CardHeader>
          <CardContent>
            <EngagementRate
              engagementMetrics={profile.engagement_metrics}
              platform="instagram"
            />
          </CardContent>
        </Card>

        {/* 3. 受眾輪廓 */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>受眾輪廓</CardTitle>
          </CardHeader>
          <CardContent>
            <AudienceDemographics audienceData={profile.audience_data} />
          </CardContent>
        </Card>

        {/* 4. 外部報價 */}
        <QuoteDisplay
          quotePrice={collaboration.quote_price}
          deliverableTags={collaboration.deliverable_tags}
          deliverableItems={collaboration.deliverable_items}
          packageDescription={collaboration.package_description}
          advertiserAuthorization={collaboration.advertiser_authorization}
          authorizationScope={collaboration.authorization_scope}
          authorizationDuration={collaboration.authorization_duration}
        />

        {/* 5. 預估成效 */}
        <PerformanceEstimate
          pastPerformanceViews={collaboration.past_performance_views}
          pastPerformanceReach={collaboration.past_performance_reach}
          estimatedViews={collaboration.estimated_views}
          estimatedPerformance={collaboration.estimated_performance}
          quotePrice={collaboration.quote_price}
          cpv={collaboration.cpv}
          estimatedReach={collaboration.estimated_reach}
        />

        {/* 6. 風格參考與過往作品 */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>風格參考與過往作品</CardTitle>
          </CardHeader>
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
