'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import type { Profile, ProfileExternal } from '@/types/database';
import { getAvatarDisplayUrl } from '@/lib/avatar';
import { Instagram, Facebook, Youtube } from 'lucide-react';
import Link from 'next/link';
import {
  getFanScale,
  getInteractionQualityPercent,
  formatAudienceProfile,
  formatEstimatedEffectiveness,
  extractStyleRefUrls,
} from '@/lib/metrics';

interface KOLCardProps {
  kol: Profile | ProfileExternal;
  showInternalInfo?: boolean;
  /** 若有合作方案可傳入，卡片可顯示報價與預估成效 */
  quotePrice?: number | null;
  estimatedViews?: { min: number; max: number } | null;
  /** 預估觸及（Reach），可與預估觀看一併顯示於預估成效 */
  estimatedReach?: number | null;
  /** 客戶專案檢視時：詳情連結（取代預設 internal/external 路徑） */
  detailHref?: string;
  /** 客戶專案檢視時：勾選想要合作的人選 */
  checkbox?: { checked: boolean; onCheckedChange: (checked: boolean) => void };
  /** 價格欄位顯示名稱，例如客戶端顯示「預算」 */
  priceLabel?: string;
}

const METRIC_LABELS = [
  { key: 'fan', label: '粉絲規模', color: 'border-l-blue-500 bg-blue-500/5' },
  { key: 'engagement', label: '互動品質', color: 'border-l-emerald-500 bg-emerald-500/5' },
  { key: 'audience', label: '受眾輪廓', color: 'border-l-violet-500 bg-violet-500/5' },
  { key: 'price', label: '外部價格', color: 'border-l-amber-500 bg-amber-500/5' },
  { key: 'effect', label: '預估成效', color: 'border-l-cyan-500 bg-cyan-500/5' },
  { key: 'style', label: '風格參考', color: 'border-l-rose-500 bg-rose-500/5' },
] as const;

/**
 * KOL 卡片：以六大指標數據條列為主，便於外商客戶快速辨識與比較
 */
export function KOLCard({
  kol,
  showInternalInfo = false,
  quotePrice,
  estimatedViews,
  estimatedReach,
  detailHref,
  checkbox,
  priceLabel,
}: KOLCardProps) {
  const fanScale = getFanScale(kol.fans_metrics);
  const engagementPercent = getInteractionQualityPercent(kol.engagement_metrics);
  const audienceText = formatAudienceProfile(kol.audience_data);
  const viewsText = formatEstimatedEffectiveness(estimatedViews ?? undefined, null);
  const effectText =
    estimatedReach != null && estimatedReach > 0
      ? viewsText && viewsText !== '—'
        ? `觀看 ${viewsText} / 觸及 ${estimatedReach.toLocaleString()}`
        : `觸及 ${estimatedReach.toLocaleString()}`
      : viewsText;
  const styleUrls = extractStyleRefUrls(undefined, kol.portfolio_urls, null);
  const priceText = quotePrice != null ? `NT$ ${quotePrice.toLocaleString()}` : '—';
  const priceRowLabel = priceLabel ?? '外部價格';

  const detailLink = detailHref ?? (showInternalInfo ? `/internal/kol/${kol.id}` : `/external/showcase-kol/${kol.id}`);

  return (
    <Card className="hover:shadow-lg transition-shadow border-l-4 border-l-primary/50 overflow-hidden">
      <CardHeader className="pb-2">
        <div className="flex items-start gap-4">
          {checkbox && (
            <Checkbox
              checked={checkbox.checked}
              onCheckedChange={(c) => checkbox.onCheckedChange(!!c)}
              className="shrink-0 mt-1"
            />
          )}
          {kol.avatar_url ? (
            <img src={getAvatarDisplayUrl(kol.avatar_url) ?? kol.avatar_url} alt={kol.name} className="w-14 h-14 rounded-full object-cover shrink-0" />
          ) : (
            <div className="w-14 h-14 rounded-full bg-slate-200 flex items-center justify-center shrink-0">
              <span className="text-xl font-bold text-slate-500">{kol.name.charAt(0)}</span>
            </div>
          )}
          <div className="min-w-0 flex-1">
            <CardTitle className="text-lg leading-tight flex items-baseline justify-between gap-2">
              <span className="truncate">{kol.name}</span>
              {priceLabel && quotePrice != null && (
                <span className="text-sm font-semibold text-slate-900 whitespace-nowrap">
                  {priceLabel} NT$ {quotePrice.toLocaleString()}
                </span>
              )}
            </CardTitle>
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              {kol.category && (
                <Badge variant="outline" className="text-xs bg-slate-100 text-slate-700 border-slate-300">
                  {kol.category}
                </Badge>
              )}
              <Badge
                variant={kol.status === 'active' ? 'default' : 'secondary'}
                className={kol.status === 'active' ? 'bg-emerald-600 text-white' : 'bg-slate-400'}
              >
                {kol.status === 'active' ? '啟用' : '停用'}
              </Badge>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* 人選資訊介紹 */}
        {kol.bio && (
          <p className="text-sm text-slate-600 line-clamp-2 border-b border-slate-100 pb-2">{kol.bio}</p>
        )}

        {/* 六大指標條列（數據為主） */}
        <ul className="space-y-1.5 text-sm">
          <li className={`flex justify-between items-baseline gap-2 px-2 py-1.5 rounded ${METRIC_LABELS[0].color} border-l-2`}>
            <span className="font-medium text-slate-600 shrink-0">粉絲規模</span>
            <span className="font-semibold text-slate-900 tabular-nums">
              {fanScale > 0 ? fanScale.toLocaleString() : '—'}
              {kol.fans_metrics.instagram != null && (
                <span className="text-xs text-slate-500 ml-1">IG</span>
              )}
            </span>
          </li>
          <li className={`flex justify-between items-baseline gap-2 px-2 py-1.5 rounded ${METRIC_LABELS[1].color} border-l-2`}>
            <span className="font-medium text-slate-600 shrink-0">互動品質</span>
            <span className="font-semibold text-slate-900 tabular-nums">
              {engagementPercent != null ? `${engagementPercent}%` : '—'}
            </span>
          </li>
          <li className={`flex justify-between items-baseline gap-2 px-2 py-1.5 rounded ${METRIC_LABELS[2].color} border-l-2`}>
            <span className="font-medium text-slate-600 shrink-0">受眾輪廓</span>
            <span className="font-semibold text-slate-900 text-right truncate max-w-[55%]">{audienceText}</span>
          </li>
          <li className={`flex justify-between items-baseline gap-2 px-2 py-1.5 rounded ${METRIC_LABELS[3].color} border-l-2`}>
            <span className="font-medium text-slate-600 shrink-0">{priceRowLabel}</span>
            <span className="font-semibold text-slate-900 tabular-nums">{priceText}</span>
          </li>
          <li className={`flex justify-between items-baseline gap-2 px-2 py-1.5 rounded ${METRIC_LABELS[4].color} border-l-2`}>
            <span className="font-medium text-slate-600 shrink-0">預估成效</span>
            <span className="font-semibold text-slate-900 text-right truncate max-w-[55%]">{effectText}</span>
          </li>
          <li className={`flex justify-between items-baseline gap-2 px-2 py-1.5 rounded ${METRIC_LABELS[5].color} border-l-2`}>
            <span className="font-medium text-slate-600 shrink-0">風格參考</span>
            <span className="font-semibold text-slate-900 tabular-nums">
              {styleUrls.length > 0 ? `${styleUrls.length} 筆` : '—'}
            </span>
          </li>
        </ul>

        {/* 平台連結（精簡） */}
        <div className="flex flex-wrap gap-2 pt-1">
          {kol.platform_links.instagram && (
            <a
              href={kol.platform_links.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-pink-600 hover:underline"
            >
              <Instagram className="w-3.5 h-3.5" /> IG
            </a>
          )}
          {kol.platform_links.facebook && (
            <a href={kol.platform_links.facebook} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-blue-600 hover:underline">
              <Facebook className="w-3.5 h-3.5" /> FB
            </a>
          )}
          {kol.platform_links.youtube && (
            <a href={kol.platform_links.youtube} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-red-600 hover:underline">
              <Youtube className="w-3.5 h-3.5" /> YT
            </a>
          )}
        </div>

        {/* 內部專用：聯絡與備註（Profile 才有） */}
        {showInternalInfo && 'contact_info' in kol && (kol.contact_info?.email || kol.contact_info?.phone || ('internal_note' in kol && kol.internal_note)) && (
          <div className="pt-2 border-t border-slate-200 space-y-1 text-xs text-slate-500">
            {'contact_info' in kol && kol.contact_info?.email && <div>Email: {kol.contact_info.email}</div>}
            {'contact_info' in kol && kol.contact_info?.phone && <div>電話: {kol.contact_info.phone}</div>}
            {'internal_note' in kol && kol.internal_note && <div className="truncate">備註: {kol.internal_note}</div>}
          </div>
        )}

        <div className="flex gap-2 pt-2">
          <Link href={detailLink} className="flex-1">
            <Button variant="outline" size="sm" className="w-full border-slate-300 text-slate-700">
              查看詳情
            </Button>
          </Link>
          {showInternalInfo && (
            <Link href={`/internal/kol/${kol.id}/edit`}>
              <Button size="sm" className="bg-amber-600 hover:bg-amber-700 text-white">
                編輯
              </Button>
            </Link>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
