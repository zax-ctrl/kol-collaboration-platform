'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CollaborationFullExternal, calculateKOLLevel } from '@/types/database';
import {
  Instagram,
  Facebook,
  Youtube,
  DollarSign,
  Target,
  TrendingUp,
  ExternalLink,
} from 'lucide-react';
import Link from 'next/link';
import { KOLLevelBadge } from '@/components/client-view/kol-level-badge';
import { getAvatarDisplayUrl } from '@/lib/avatar';

interface CollaborationCardProps {
  collaboration: CollaborationFullExternal;
}

/**
 * 合作方案卡片元件
 * 用於外部客戶展示頁面，重點顯示報價、預算、預估成效
 */
export function CollaborationCard({ collaboration }: CollaborationCardProps) {
  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'default';
      case 'completed':
        return 'default';
      case 'pending':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return '待確認';
      case 'confirmed':
        return '已確認';
      case 'completed':
        return '已完成';
      case 'cancelled':
        return '已取消';
      default:
        return status;
    }
  };

  const platformIcons: Record<string, any> = {
    'IG Post': Instagram,
    'IG Reels': Instagram,
    'IG Story': Instagram,
    'FB Post': Facebook,
    'YT Video': Youtube,
  };

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <CardTitle className="text-xl">
                {collaboration.profile.name}
              </CardTitle>
              {(() => {
                const totalFans =
                  (collaboration.profile.fans_metrics.instagram || 0) +
                  (collaboration.profile.fans_metrics.facebook || 0) +
                  (collaboration.profile.fans_metrics.youtube || 0);
                const kolLevel =
                  collaboration.profile.kol_level ||
                  calculateKOLLevel(totalFans);
                return <KOLLevelBadge level={kolLevel} totalFans={totalFans} />;
              })()}
            </div>
            <div className="flex items-center gap-2 mb-2">
              {collaboration.profile.category && (
                <Badge variant="outline">{collaboration.profile.category}</Badge>
              )}
              <Badge variant={getStatusBadgeVariant(collaboration.status)}>
                {getStatusText(collaboration.status)}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              {collaboration.campaign.name}
            </p>
          </div>
          {collaboration.profile.avatar_url ? (
            <img
              src={getAvatarDisplayUrl(collaboration.profile.avatar_url) ?? collaboration.profile.avatar_url}
              alt={collaboration.profile.name}
              className="w-16 h-16 rounded-full object-cover"
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
              <span className="text-xl font-bold text-muted-foreground">
                {collaboration.profile.name.charAt(0)}
              </span>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* 專案組合：單一則價格 × 本次合作數量 */}
          <div>
            <h4 className="text-sm font-semibold text-muted-foreground mb-2">
              專案組合（單一則價格 × 本次合作數量）
            </h4>
            {collaboration.deliverable_items && collaboration.deliverable_items.length > 0 ? (
              <ul className="space-y-1.5 text-sm">
                {collaboration.deliverable_items.map((item, i) => {
                  const Icon = platformIcons[item.tag] || Instagram;
                  return (
                    <li key={i} className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5">
                        <Icon className="w-3.5 h-3.5 text-muted-foreground" />
                        {item.tag} · 單一則 NT$ {item.unit_price.toLocaleString()} × 本次 {item.quantity} 則
                        {item.is_gift && <Badge variant="secondary" className="text-xs">贈送</Badge>}
                      </span>
                      {!item.is_gift && (
                        <span className="tabular-nums">NT$ {(item.unit_price * item.quantity).toLocaleString()}</span>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="flex flex-wrap gap-2">
                {collaboration.deliverable_tags?.map((tag) => {
                  const Icon = platformIcons[tag] || Instagram;
                  return (
                    <Badge key={tag} variant="outline" className="gap-1">
                      <Icon className="w-3 h-3" />
                      {tag}
                    </Badge>
                  );
                })}
              </div>
            )}
            {collaboration.package_description && (
              <p className="text-sm text-muted-foreground mt-2">
                {collaboration.package_description}
              </p>
            )}
            {(collaboration.advertiser_authorization || collaboration.authorization_scope || collaboration.authorization_duration) && (
              <div className="mt-2 pt-2 border-t text-xs text-muted-foreground space-y-0.5">
                {collaboration.advertiser_authorization && <p>廣告主授權</p>}
                {collaboration.authorization_scope && (
                  <p>授權範圍：{collaboration.authorization_scope === 'dual' ? '雙平台' : collaboration.authorization_scope === 'single_ig' ? '單平台 IG' : collaboration.authorization_scope === 'single_fb' ? '單平台 FB' : '單平台 YT'}</p>
                )}
                {collaboration.authorization_duration && <p>授權時間：{collaboration.authorization_duration}</p>}
              </div>
            )}
          </div>

          {/* 報價資訊 */}
          <div className="grid grid-cols-2 gap-4 pt-2 border-t">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <DollarSign className="w-4 h-4" />
                <span>
                  {collaboration.deliverable_items && collaboration.deliverable_items.length > 0
                    ? '小計'
                    : collaboration.unit_price != null && collaboration.quantity != null
                    ? '單價 × 數量'
                    : '建議報價'}
                </span>
              </div>
              {collaboration.unit_price != null && collaboration.quantity != null && !(collaboration.deliverable_items && collaboration.deliverable_items.length > 0) && (
                <p className="text-sm text-muted-foreground">
                  單價 NT$ {collaboration.unit_price.toLocaleString()} · 數量 {collaboration.quantity}
                </p>
              )}
              <p className="text-2xl font-bold text-primary">
                NT$ {collaboration.quote_price.toLocaleString()}
              </p>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Target className="w-4 h-4" />
                <span>專案預算</span>
              </div>
              <p className="text-lg font-semibold">
                NT$ {collaboration.campaign.total_budget.toLocaleString()}
              </p>
            </div>
          </div>

          {/* 過往成效 / 預估觸及 */}
          {(collaboration.past_performance_views != null && collaboration.past_performance_views > 0) || (collaboration.past_performance_reach != null && collaboration.past_performance_reach > 0) ? (
            <div className="pt-2 border-t">
              <div className="flex items-start gap-2">
                <TrendingUp className="w-4 h-4 text-primary mt-0.5" />
                <div className="flex-1">
                  <h4 className="text-sm font-semibold mb-1">過往成效</h4>
                  <div className="flex flex-wrap gap-3 text-sm">
                    {collaboration.past_performance_views != null && collaboration.past_performance_views > 0 && (
                      <span>平均觀看 {collaboration.past_performance_views.toLocaleString()}</span>
                    )}
                    {collaboration.past_performance_reach != null && collaboration.past_performance_reach > 0 && (
                      <span>平均觸及 {collaboration.past_performance_reach.toLocaleString()}</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : null}
          {collaboration.estimated_reach != null && collaboration.estimated_reach > 0 && (
            <div className="pt-2 border-t">
              <div className="flex items-start gap-2">
                <TrendingUp className="w-4 h-4 text-primary mt-0.5" />
                <div className="flex-1">
                  <h4 className="text-sm font-semibold mb-1">預估觸及</h4>
                  <p className="text-sm font-medium text-primary">{collaboration.estimated_reach.toLocaleString()}</p>
                </div>
              </div>
            </div>
          )}
          {collaboration.estimated_views && (
            <div className="pt-2 border-t">
              <div className="flex items-start gap-2">
                <TrendingUp className="w-4 h-4 text-primary mt-0.5" />
                <div className="flex-1">
                  <h4 className="text-sm font-semibold mb-1">預估觀看數</h4>
                  <p className="text-sm font-medium text-primary">
                    {collaboration.estimated_views.min.toLocaleString()} ~ {collaboration.estimated_views.max.toLocaleString()}
                  </p>
                  {collaboration.cpv && (
                    <p className="text-xs text-muted-foreground mt-1">CPV: NT$ {collaboration.cpv.toFixed(2)}</p>
                  )}
                </div>
              </div>
            </div>
          )}
          {collaboration.estimated_performance && !collaboration.estimated_views && (
            <div className="pt-2 border-t">
              <div className="flex items-start gap-2">
                <TrendingUp className="w-4 h-4 text-primary mt-0.5" />
                <div className="flex-1">
                  <h4 className="text-sm font-semibold mb-1">預估成效說明</h4>
                  <p className="text-sm text-muted-foreground">{collaboration.estimated_performance}</p>
                </div>
              </div>
            </div>
          )}

          {/* 平台粉絲數 */}
          <div className="pt-2 border-t">
            <h4 className="text-sm font-semibold text-muted-foreground mb-2">
              平台粉絲數
            </h4>
            <div className="flex flex-wrap gap-3 text-sm">
              {collaboration.profile.fans_metrics.instagram && (
                <div className="flex items-center gap-1">
                  <Instagram className="w-4 h-4" />
                  <span>
                    IG: {collaboration.profile.fans_metrics.instagram.toLocaleString()}
                  </span>
                </div>
              )}
              {collaboration.profile.fans_metrics.facebook && (
                <div className="flex items-center gap-1">
                  <Facebook className="w-4 h-4" />
                  <span>
                    FB: {collaboration.profile.fans_metrics.facebook.toLocaleString()}
                  </span>
                </div>
              )}
              {collaboration.profile.fans_metrics.youtube && (
                <div className="flex items-center gap-1">
                  <Youtube className="w-4 h-4" />
                  <span>
                    YT: {collaboration.profile.fans_metrics.youtube.toLocaleString()}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* 結案連結（如果已完成） */}
          {collaboration.post_url && (
            <div className="pt-2 border-t">
              <a
                href={collaboration.post_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm text-primary hover:underline"
              >
                <ExternalLink className="w-4 h-4" />
                查看結案內容
              </a>
            </div>
          )}

          {/* 操作按鈕 */}
          <div className="flex gap-2 pt-4 border-t">
            <Link href={`/external/showcase-kol/${collaboration.profile_id}`}>
              <Button variant="default" size="sm" className="w-full">
                查看完整資訊
              </Button>
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
