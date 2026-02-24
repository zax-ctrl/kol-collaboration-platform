'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Profile } from '@/types/database';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Instagram, Facebook, Youtube, Mail, Phone, ExternalLink } from 'lucide-react';
import Link from 'next/link';

/**
 * Internal KOL 詳情頁面（PM 使用）
 * 顯示單個 KOL 的完整資訊，包括所有內部機密資料
 */
export default function KOLDetailPage() {
  const params = useParams();
  const [kol, setKol] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchKOL = async () => {
      try {
        const response = await fetch(`/api/internal/kol/${params.id}`);
        if (!response.ok) throw new Error('取得資料失敗');
        const data = await response.json();
        setKol(data);
      } catch (error) {
        console.error('取得 KOL 詳情失敗:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchKOL();
  }, [params.id]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">載入中...</div>
      </div>
    );
  }

  if (!kol) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">找不到此 KOL</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* 返回按鈕 */}
      <Link href="/internal/kol">
        <Button variant="ghost" className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          返回列表
        </Button>
      </Link>

      {/* 基本資訊 */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-start gap-6">
            {kol.avatar_url ? (
              <img
                src={kol.avatar_url}
                alt={kol.name}
                className="w-24 h-24 rounded-full object-cover"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center">
                <span className="text-4xl font-bold text-muted-foreground">
                  {kol.name.charAt(0)}
                </span>
              </div>
            )}
            <div className="flex-1">
              <CardTitle className="text-3xl mb-2">{kol.name}</CardTitle>
              <div className="flex items-center gap-2">
                {kol.category && (
                  <Badge variant="outline" className="text-lg px-3 py-1">
                    {kol.category}
                  </Badge>
                )}
                <Badge
                  variant={kol.status === 'active' ? 'default' : 'secondary'}
                  className="text-lg px-3 py-1"
                >
                  {kol.status === 'active' ? '啟用' : '停用'}
                </Badge>
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 平台資訊 */}
        <Card>
          <CardHeader>
            <CardTitle>平台資訊</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {kol.platform_links.instagram && (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Instagram className="w-5 h-5" />
                  <span className="font-medium">Instagram</span>
                </div>
                <div className="text-right">
                  <a
                    href={kol.platform_links.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline flex items-center gap-1"
                  >
                    查看 <ExternalLink className="w-4 h-4" />
                  </a>
                  {kol.fans_metrics.instagram && (
                    <div className="text-sm text-muted-foreground">
                      {kol.fans_metrics.instagram.toLocaleString()} 粉絲
                    </div>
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
                  <a
                    href={kol.platform_links.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline flex items-center gap-1"
                  >
                    查看 <ExternalLink className="w-4 h-4" />
                  </a>
                  {kol.fans_metrics.facebook && (
                    <div className="text-sm text-muted-foreground">
                      {kol.fans_metrics.facebook.toLocaleString()} 粉絲
                    </div>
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
                  <a
                    href={kol.platform_links.youtube}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline flex items-center gap-1"
                  >
                    查看 <ExternalLink className="w-4 h-4" />
                  </a>
                  {kol.fans_metrics.youtube && (
                    <div className="text-sm text-muted-foreground">
                      {kol.fans_metrics.youtube.toLocaleString()} 訂閱
                    </div>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* 聯絡資訊（內部機密） */}
        <Card>
          <CardHeader>
            <CardTitle>聯絡資訊</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {kol.contact_info.email && (
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-muted-foreground" />
                <span className="font-medium">Email:</span>
                <a
                  href={`mailto:${kol.contact_info.email}`}
                  className="text-primary hover:underline"
                >
                  {kol.contact_info.email}
                </a>
              </div>
            )}
            {kol.contact_info.phone && (
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-muted-foreground" />
                <span className="font-medium">電話:</span>
                <a
                  href={`tel:${kol.contact_info.phone}`}
                  className="text-primary hover:underline"
                >
                  {kol.contact_info.phone}
                </a>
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
                {kol.contact_info.agent_contact && (
                  <div className="text-sm text-muted-foreground">
                    {kol.contact_info.agent_contact}
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* 受眾分析 */}
        {kol.audience_data.gender_ratio && (
          <Card>
            <CardHeader>
              <CardTitle>受眾分析</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {kol.audience_data.gender_ratio && (
                  <div>
                    <h4 className="text-sm font-semibold mb-2">性別分布</h4>
                    <div className="space-y-2">
                      {kol.audience_data.gender_ratio.female && (
                        <div>
                          <div className="flex justify-between text-sm mb-1">
                            <span>女性</span>
                            <span>{kol.audience_data.gender_ratio.female}%</span>
                          </div>
                          <div className="w-full bg-muted rounded-full h-2">
                            <div
                              className="bg-primary h-2 rounded-full"
                              style={{
                                width: `${kol.audience_data.gender_ratio.female}%`,
                              }}
                            />
                          </div>
                        </div>
                      )}
                      {kol.audience_data.gender_ratio.male && (
                        <div>
                          <div className="flex justify-between text-sm mb-1">
                            <span>男性</span>
                            <span>{kol.audience_data.gender_ratio.male}%</span>
                          </div>
                          <div className="w-full bg-muted rounded-full h-2">
                            <div
                              className="bg-primary h-2 rounded-full"
                              style={{
                                width: `${kol.audience_data.gender_ratio.male}%`,
                              }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
                {kol.audience_data.age_distribution && (
                  <div>
                    <h4 className="text-sm font-semibold mb-2">年齡分布</h4>
                    <div className="space-y-2">
                      {Object.entries(kol.audience_data.age_distribution).map(
                        ([age, percentage]) => (
                          <div key={age}>
                            <div className="flex justify-between text-sm mb-1">
                              <span>{age} 歲</span>
                              <span>{percentage}%</span>
                            </div>
                            <div className="w-full bg-muted rounded-full h-2">
                              <div
                                className="bg-primary h-2 rounded-full"
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* 內部備註 */}
        {kol.internal_note && (
          <Card>
            <CardHeader>
              <CardTitle>內部備註</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm whitespace-pre-wrap">{kol.internal_note}</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
