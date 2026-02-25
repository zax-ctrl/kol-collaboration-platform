'use client';

import { useMemo } from 'react';
import { getClientProfiles, getClientCollaborations } from '@/lib/data/client-store';
import { getDashboardStats } from '@/lib/data/dashboard-stats';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageTitle } from '@/components/ui/page-title';
import { BarChart3, Users, Instagram, Facebook, Youtube, Video } from 'lucide-react';

const PAGE_NAME = '數據 Dashboard';
const FORMAT_LABELS: Record<string, string> = {
  'IG Post': '貼文',
  'IG Reels': 'Reels',
  'IG Story': '限動',
  'FB Post': 'FB 貼文',
  'YT Video': '影音',
  Podcast: 'Podcast',
};

export default function DashboardPage() {
  const profiles = getClientProfiles();
  const collaborations = getClientCollaborations();
  const stats = useMemo(
    () => getDashboardStats(profiles, collaborations),
    [profiles, collaborations]
  );

  const platformIcons: Record<string, React.ReactNode> = {
    instagram: <Instagram className="w-5 h-5" />,
    facebook: <Facebook className="w-5 h-5" />,
    youtube: <Youtube className="w-5 h-5" />,
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <PageTitle
        name={PAGE_NAME}
        description="依平台、內容形式、分類、級距統計 KOL 與合作案，供篩選與配對參考。"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        <Card>
          <CardContent className="pt-6 flex items-center gap-4">
            <div className="rounded-full bg-primary/10 p-3">
              <Users className="w-8 h-8 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">KOL 總數</p>
              <p className="text-3xl font-bold">{stats.totalKOL}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 flex items-center gap-4">
            <div className="rounded-full bg-primary/10 p-3">
              <BarChart3 className="w-8 h-8 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">合作案總數</p>
              <p className="text-3xl font-bold">{stats.totalCollaborations}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            依平台統計
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {stats.platform.map((p) => (
              <div
                key={p.platform}
                className="rounded-lg border p-4 flex items-start gap-3"
              >
                <div className="text-muted-foreground">
                  {platformIcons[p.platform] ?? null}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium">{p.label}</p>
                  <p className="text-2xl font-bold">{p.count}</p>
                  <p className="text-xs text-muted-foreground">
                    KOL 數 · 平均粉絲 {p.avgFans.toLocaleString()}
                    {p.avgEngagement != null && ` · 平均互動率 ${p.avgEngagement}%`}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Video className="w-5 h-5" />
            依內容形式統計（合作案數）
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            影音、貼文、限動等形式的合作案數量
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {stats.format.map((f) => (
              <div
                key={f.tag}
                className="rounded-lg border bg-muted/30 p-3 text-center"
              >
                <p className="text-xs text-muted-foreground">
                  {FORMAT_LABELS[f.tag] ?? f.tag}
                </p>
                <p className="text-xl font-bold">{f.count}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>依分類統計</CardTitle>
            <p className="text-sm text-muted-foreground">
              親子、美妝、3C 等類型 KOL 數量
            </p>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {stats.category.map((c) => (
                <li
                  key={c.category}
                  className="flex justify-between items-center py-2 border-b last:border-0"
                >
                  <span>{c.category}</span>
                  <span className="font-semibold tabular-nums">{c.count}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>依粉絲級距統計</CardTitle>
            <p className="text-sm text-muted-foreground">
              S / A / B / C 級 · 平均互動率（IG）
            </p>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {stats.level.map((l) => (
                <li
                  key={l.level}
                  className="flex justify-between items-center py-2 border-b last:border-0"
                >
                  <span>{l.level}</span>
                  <span className="tabular-nums">
                    {l.count} 位
                    {l.avgEngagement != null && (
                      <span className="text-muted-foreground ml-2">
                        平均互動 {l.avgEngagement}%
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
