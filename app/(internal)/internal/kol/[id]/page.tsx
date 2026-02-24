'use client';

import { useParams, useRouter } from 'next/navigation';
import { getClientProfileById, deleteProfile } from '@/lib/data/client-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PageTitle } from '@/components/ui/page-title';
import { ArrowLeft, Instagram, Facebook, Youtube, Mail, Phone, MapPin, ExternalLink, Pencil, Trash2, Users, BarChart3, Link2 } from 'lucide-react';
import Link from 'next/link';
import { getAvatarDisplayUrl } from '@/lib/avatar';
import { getFanScale, getInteractionQualityPercent } from '@/lib/metrics';
import { formatAudienceProfile } from '@/lib/metrics';

/** 頁面名稱：KOL 詳情（PM） */
const PAGE_NAME = 'KOL 詳情（PM）';

export default function InternalKOLDetailPage() {
  const params = useParams();
  const router = useRouter();
  const kol = getClientProfileById(params.id as string);

  const handleDelete = () => {
    if (!confirm('確定要刪除此 KOL？其相關合作紀錄也會一併刪除。')) return;
    if (!kol) return;
    const ok = deleteProfile(kol.id);
    if (ok) {
      router.push('/internal/kol');
    } else {
      alert('刪除失敗');
    }
  };

  if (!kol) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">找不到此 KOL</div>
        <Link href="/internal/kol"><Button variant="ghost" className="mt-4">返回列表</Button></Link>
      </div>
    );
  }

  const fanScale = getFanScale(kol.fans_metrics);
  const engagementPercent = getInteractionQualityPercent(kol.engagement_metrics);
  const audienceText = formatAudienceProfile(kol.audience_data);
  const genderLabel = (kol as { gender?: string }).gender === 'female' ? '女' : (kol as { gender?: string }).gender === 'male' ? '男' : (kol as { gender?: string }).gender === 'other' ? '其他' : null;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <PageTitle name={PAGE_NAME} description={`KOL：${kol.name}。依觀看邏輯呈現基本資訊、平台、互動、受眾與聯絡方式。`} />
      <div className="flex items-center gap-2 mb-4">
        <Link href="/internal/kol">
          <Button variant="ghost">
            <ArrowLeft className="w-4 h-4 mr-2" />
            返回列表
          </Button>
        </Link>
        <Link href={`/internal/kol/${kol.id}/edit`}>
          <Button className="bg-amber-600 hover:bg-amber-700 text-white">
            <Pencil className="w-4 h-4 mr-2" />
            編輯
          </Button>
        </Link>
        <Button variant="destructive" onClick={handleDelete}>
          <Trash2 className="w-4 h-4 mr-2" />
          刪除
        </Button>
      </div>

      {/* 1. 基本資訊 */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-start gap-6">
            {kol.avatar_url ? (
              <img src={getAvatarDisplayUrl(kol.avatar_url) ?? kol.avatar_url} alt={kol.name} className="w-24 h-24 rounded-full object-cover" />
            ) : (
              <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center">
                <span className="text-4xl font-bold text-muted-foreground">{kol.name.charAt(0)}</span>
              </div>
            )}
            <div className="flex-1">
              <CardTitle className="text-3xl mb-2">{kol.name}</CardTitle>
              <div className="flex items-center gap-2 flex-wrap">
                {kol.category && <Badge variant="outline" className="text-lg px-3 py-1">{kol.category}</Badge>}
                {genderLabel && <Badge variant="secondary" className="text-lg px-3 py-1">{genderLabel}</Badge>}
                {(kol as { tags?: string[] }).tags?.length
                  ? (kol as { tags?: string[] }).tags!.map((t) => (
                      <Badge key={t} variant="outline" className="text-sm">{t}</Badge>
                    ))
                  : null}
                <Badge variant={kol.status === 'active' ? 'default' : 'secondary'} className="text-lg px-3 py-1">
                  {kol.status === 'active' ? '啟用' : '停用'}
                </Badge>
              </div>
            </div>
          </div>
        </CardHeader>
        {kol.bio && (
          <CardContent className="pt-0">
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
              <h4 className="text-sm font-semibold text-slate-700 mb-1">人選介紹</h4>
              <p className="text-sm text-slate-600 whitespace-pre-wrap">{kol.bio}</p>
            </div>
          </CardContent>
        )}
      </Card>

      {/* 2. 平台與粉絲 */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Link2 className="w-5 h-5" />
            平台與粉絲數
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {kol.platform_links.instagram && (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Instagram className="w-5 h-5" />
                <span className="font-medium">Instagram</span>
              </div>
              <div className="text-right">
                <a href={kol.platform_links.instagram} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline flex items-center gap-1">
                  查看 <ExternalLink className="w-4 h-4" />
                </a>
                {kol.fans_metrics.instagram != null && (
                  <div className="text-sm text-muted-foreground">{kol.fans_metrics.instagram.toLocaleString()} 粉絲</div>
                )}
              </div>
            </div>
          )}
          {kol.platform_links.facebook && (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Facebook className="w-5 h-5" />
                <span className="font-medium">Facebook</span>
              </div>
              <div className="text-right">
                <a href={kol.platform_links.facebook} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline flex items-center gap-1">
                  查看 <ExternalLink className="w-4 h-4" />
                </a>
                {kol.fans_metrics.facebook != null && (
                  <div className="text-sm text-muted-foreground">{kol.fans_metrics.facebook.toLocaleString()} 粉絲</div>
                )}
              </div>
            </div>
          )}
          {kol.platform_links.youtube && (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Youtube className="w-5 h-5" />
                <span className="font-medium">YouTube</span>
              </div>
              <div className="text-right">
                <a href={kol.platform_links.youtube} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline flex items-center gap-1">
                  查看 <ExternalLink className="w-4 h-4" />
                </a>
                {kol.fans_metrics.youtube != null && (
                  <div className="text-sm text-muted-foreground">{kol.fans_metrics.youtube.toLocaleString()} 訂閱</div>
                )}
              </div>
            </div>
          )}
          <div className="pt-2 border-t">
            <div className="text-sm text-muted-foreground">總粉絲規模（取各平台最大）</div>
            <div className="text-xl font-semibold">{fanScale > 0 ? fanScale.toLocaleString() : '—'}</div>
          </div>
        </CardContent>
      </Card>

      {/* 3. 互動與成效 */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            互動與成效
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">互動率（IG 優先）</span>
            <span className="font-semibold">{engagementPercent != null ? `${engagementPercent}%` : '—'}</span>
          </div>
          <p className="text-sm text-muted-foreground">
            報價、過往成效與觸及（Reach）依各專案合作方案填寫，請至「專案詳情」或「新增合作人選」檢視／編輯。
          </p>
        </CardContent>
      </Card>

      {/* 4. 受眾輪廓 */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            受眾輪廓
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm">{audienceText || '—'}</p>
          {kol.audience_data.gender_ratio && (
            <div className="mt-4 space-y-2">
              {kol.audience_data.gender_ratio.female != null && (
                <div>
                  <div className="flex justify-between text-sm mb-1"><span>女性</span><span>{kol.audience_data.gender_ratio.female}%</span></div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div className="bg-primary h-2 rounded-full" style={{ width: `${kol.audience_data.gender_ratio.female}%` }} />
                  </div>
                </div>
              )}
              {kol.audience_data.gender_ratio.male != null && (
                <div>
                  <div className="flex justify-between text-sm mb-1"><span>男性</span><span>{kol.audience_data.gender_ratio.male}%</span></div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div className="bg-primary h-2 rounded-full" style={{ width: `${kol.audience_data.gender_ratio.male}%` }} />
                  </div>
                </div>
              )}
            </div>
          )}
          {kol.audience_data.age_distribution && Object.keys(kol.audience_data.age_distribution).length > 0 && (
            <div className="mt-4">
              <h4 className="text-sm font-semibold mb-2">年齡分布</h4>
              <div className="space-y-2">
                {Object.entries(kol.audience_data.age_distribution).map(([age, percentage]) => (
                  <div key={age}>
                    <div className="flex justify-between text-sm mb-1"><span>{age} 歲</span><span>{percentage}%</span></div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div className="bg-primary h-2 rounded-full" style={{ width: `${percentage}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 5. 聯絡與寄件資訊 */}
      <Card className="mb-6">
        <CardHeader><CardTitle>聯絡與寄件資訊</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {kol.contact_info.email && (
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-muted-foreground shrink-0" />
              <a href={`mailto:${kol.contact_info.email}`} className="text-primary hover:underline">{kol.contact_info.email}</a>
            </div>
          )}
          {kol.contact_info.phone && (
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-muted-foreground shrink-0" />
              <a href={`tel:${kol.contact_info.phone}`} className="text-primary hover:underline">{kol.contact_info.phone}</a>
            </div>
          )}
          {(kol.contact_info as { mailing_address?: string }).mailing_address && (
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{(kol.contact_info as { mailing_address?: string }).mailing_address}</p>
            </div>
          )}
          {kol.contact_info.line_id && (
            <div className="flex items-center gap-2">
              <span className="font-medium">LINE ID:</span>
              <span>{kol.contact_info.line_id}</span>
            </div>
          )}
          {kol.contact_info.agent_name && (
            <div className="pt-2 border-t">
              <div className="text-sm text-muted-foreground mb-1">經紀人</div>
              <div className="font-medium">{kol.contact_info.agent_name}</div>
              {kol.contact_info.agent_contact && <div className="text-sm text-muted-foreground">{kol.contact_info.agent_contact}</div>}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 6. 合作過的客戶與專案 */}
      {kol.past_collaborations && kol.past_collaborations.length > 0 && (
        <Card className="mb-6">
          <CardHeader><CardTitle>合作過的客戶與專案</CardTitle></CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              {kol.past_collaborations.map((p, i) => (
                <li key={i} className="flex justify-between">
                  <span className="font-medium">{p.client_name}</span>
                  <span className="text-muted-foreground">{p.project_name}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* 7. 內部備註 */}
      {kol.internal_note && (
        <Card className="mb-6">
          <CardHeader><CardTitle>內部備註</CardTitle></CardHeader>
          <CardContent>
            <p className="text-sm whitespace-pre-wrap">{kol.internal_note}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
