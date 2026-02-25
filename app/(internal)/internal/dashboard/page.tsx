'use client';

import { useMemo, useState } from 'react';
import { getClientProfiles, getClientCollaborations } from '@/lib/data/client-store';
import { getDashboardStats } from '@/lib/data/dashboard-stats';
import { PageTitle } from '@/components/ui/page-title';
import {
  BarChart3,
  Users,
  Instagram,
  Facebook,
  Youtube,
  LayoutGrid,
  TrendingUp,
  Activity,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';

const PAGE_NAME = '數據 Dashboard';
const FORMAT_LABELS: Record<string, string> = {
  'IG Post': '貼文',
  'IG Reels': 'Reels',
  'IG Story': '限動',
  'FB Post': 'FB 貼文',
  'YT Video': '影音',
  Podcast: 'Podcast',
};

const PLATFORM_COLORS = {
  instagram: { bg: 'bg-pink-500/20', border: 'border-pink-500/40', text: 'text-pink-400', bar: 'bg-pink-500' },
  facebook: { bg: 'bg-blue-500/20', border: 'border-blue-500/40', text: 'text-blue-400', bar: 'bg-blue-500' },
  youtube: { bg: 'bg-red-500/20', border: 'border-red-500/40', text: 'text-red-400', bar: 'bg-red-500' },
} as const;

const LEVEL_COLORS: Record<string, string> = {
  'S-Level': 'bg-amber-500',
  'A-Level': 'bg-emerald-500',
  'B-Level': 'bg-cyan-500',
  'C-Level': 'bg-slate-500',
};

export default function DashboardPage() {
  const profiles = getClientProfiles();
  const collaborations = getClientCollaborations();
  const stats = useMemo(
    () => getDashboardStats(profiles, collaborations),
    [profiles, collaborations]
  );

  const [expandedPlatform, setExpandedPlatform] = useState<string | null>(null);
  const maxCategoryCount = Math.max(1, ...stats.category.map((c) => c.count));
  const maxLevelCount = Math.max(1, ...stats.level.map((l) => l.count));
  const platformIcons: Record<string, React.ReactNode> = {
    instagram: <Instagram className="w-5 h-5" />,
    facebook: <Facebook className="w-5 h-5" />,
    youtube: <Youtube className="w-5 h-5" />,
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="mb-8 [&_h1]:text-white [&_p]:text-slate-400">
          <PageTitle
            name={PAGE_NAME}
            description="資源總覽與關鍵指標，支援快速決策與資源配置"
          />
        </div>

        {/* KPI 主指標：僅登錄 KOL 總數 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          <div className="group relative rounded-xl border border-cyan-500/30 bg-slate-900/80 backdrop-blur p-6 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-transparent pointer-events-none" />
            <div className="relative flex items-center justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-cyan-400/90 mb-1">
                  資源池
                </p>
                <p className="text-4xl font-bold tabular-nums tracking-tight text-white">
                  {stats.totalKOL}
                </p>
                <p className="text-sm text-slate-400 mt-1">登錄 KOL 總數</p>
              </div>
              <div className="rounded-xl bg-cyan-500/10 p-4 border border-cyan-500/20">
                <Users className="w-10 h-10 text-cyan-400" />
              </div>
            </div>
          </div>
        </div>

        {/* 依平台統計（可展開看各等級 KOL 平均數值） */}
        <section className="mb-10">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
            <BarChart3 className="w-4 h-4" />
            依平台統計 · 可點擊展開各等級平均數值
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {stats.platform.map((p) => {
              const colors = PLATFORM_COLORS[p.platform as keyof typeof PLATFORM_COLORS] ?? PLATFORM_COLORS.instagram;
              const share = stats.totalKOL > 0 ? (p.count / stats.totalKOL) * 100 : 0;
              const isExpanded = expandedPlatform === p.platform;
              return (
                <div
                  key={p.platform}
                  className={`rounded-xl border ${colors.border} ${colors.bg} p-5 transition hover:border-opacity-60`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className={`font-medium ${colors.text}`}>
                      {platformIcons[p.platform]}
                    </span>
                    <span className="text-2xl font-bold tabular-nums text-white">
                      {p.count}
                    </span>
                  </div>
                  <p className="text-sm text-slate-300 mb-3">{p.label}</p>
                  <div className="h-1.5 w-full rounded-full bg-slate-700/50 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${colors.bar} transition-all duration-500`}
                      style={{ width: `${Math.max(share, 4)}%` }}
                    />
                  </div>
                  <div className="mt-3 flex justify-between text-xs text-slate-400">
                    <span>平均粉絲 {p.avgFans.toLocaleString()}</span>
                    {p.avgEngagement != null && (
                      <span className="text-slate-300">互動 {p.avgEngagement}%</span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setExpandedPlatform(isExpanded ? null : p.platform)}
                    className="mt-3 w-full flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 transition"
                  >
                    {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                    {isExpanded ? '收合' : '各等級 KOL 平均數值'}
                  </button>
                  {isExpanded && p.levelBreakdown && p.levelBreakdown.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-slate-700/60 space-y-2">
                      {p.levelBreakdown.map((lev) => (
                        <div key={lev.level} className="flex items-center justify-between text-xs">
                          <span className="text-slate-400">{lev.level}</span>
                          <span className="text-slate-300">
                            人數 {lev.count}
                            {lev.avgFans > 0 && ` · 平均粉絲 ${lev.avgFans.toLocaleString()}`}
                            {lev.avgEngagement != null && ` · 互動 ${lev.avgEngagement}%`}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* 依內容形式：各項指標平均值 + 平均 Cost */}
        <section className="mb-10">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
            <LayoutGrid className="w-4 h-4" />
            依內容形式 · 各項指標平均值與平均 Cost
          </h2>
          <div className="rounded-xl border border-slate-700/60 bg-slate-900/60 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-700/60 text-left text-slate-400">
                    <th className="py-3 px-4 font-medium">形式</th>
                    <th className="py-3 px-4 font-medium text-right">合作案數</th>
                    <th className="py-3 px-4 font-medium text-right">平均粉絲</th>
                    <th className="py-3 px-4 font-medium text-right">平均互動%</th>
                    <th className="py-3 px-4 font-medium text-right">平均報價</th>
                    <th className="py-3 px-4 font-medium text-right">平均 Cost</th>
                    <th className="py-3 px-4 font-medium text-right">平均預估觸及</th>
                    <th className="py-3 px-4 font-medium text-right">過往觀看</th>
                    <th className="py-3 px-4 font-medium text-right">過往觸及</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.format.map((f) => (
                    <tr key={f.tag} className="border-b border-slate-800/60 last:border-0 hover:bg-slate-800/40">
                      <td className="py-3 px-4 font-medium text-slate-200">
                        {FORMAT_LABELS[f.tag] ?? f.tag}
                      </td>
                      <td className="py-3 px-4 text-right tabular-nums text-white">{f.collaborationCount}</td>
                      <td className="py-3 px-4 text-right tabular-nums text-slate-300">
                        {f.avgFans > 0 ? f.avgFans.toLocaleString() : '—'}
                      </td>
                      <td className="py-3 px-4 text-right tabular-nums text-slate-300">
                        {f.avgEngagement != null ? `${f.avgEngagement}%` : '—'}
                      </td>
                      <td className="py-3 px-4 text-right tabular-nums text-cyan-400">
                        {f.avgQuotePrice > 0 ? `NT$ ${f.avgQuotePrice.toLocaleString()}` : '—'}
                      </td>
                      <td className="py-3 px-4 text-right tabular-nums text-amber-400">
                        {f.avgCostPrice > 0 ? `NT$ ${f.avgCostPrice.toLocaleString()}` : '—'}
                      </td>
                      <td className="py-3 px-4 text-right tabular-nums text-slate-300">
                        {f.avgEstimatedReach != null ? f.avgEstimatedReach.toLocaleString() : '—'}
                      </td>
                      <td className="py-3 px-4 text-right tabular-nums text-slate-300">
                        {f.avgPastViews != null ? f.avgPastViews.toLocaleString() : '—'}
                      </td>
                      <td className="py-3 px-4 text-right tabular-nums text-slate-300">
                        {f.avgPastReach != null ? f.avgPastReach.toLocaleString() : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* 分類 + 級距 並排 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <section>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              分類分布
            </h2>
            <div className="rounded-xl border border-slate-700/60 bg-slate-900/60 p-5">
              <ul className="space-y-4">
                {stats.category.map((c) => {
                  const pct = (c.count / maxCategoryCount) * 100;
                  return (
                    <li key={c.category} className="flex items-center gap-4">
                      <span className="w-16 text-sm text-slate-300 shrink-0">
                        {c.category}
                      </span>
                      <div className="flex-1 h-3 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-slate-500 transition-all duration-500"
                          style={{ width: `${Math.max(pct, 4)}%` }}
                        />
                      </div>
                      <span className="w-10 text-right text-sm font-semibold tabular-nums text-white">
                        {c.count}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
              <Activity className="w-4 h-4" />
              粉絲級距 · 平均互動
            </h2>
            <div className="rounded-xl border border-slate-700/60 bg-slate-900/60 p-5">
              <ul className="space-y-4">
                {stats.level.map((l) => {
                  const pct = (l.count / maxLevelCount) * 100;
                  const barColor = LEVEL_COLORS[l.level] ?? 'bg-slate-500';
                  return (
                    <li key={l.level} className="flex items-center gap-4">
                      <span className="w-20 text-sm text-slate-300 shrink-0 font-medium">
                        {l.level}
                      </span>
                      <div className="flex-1 h-3 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${barColor} transition-all duration-500`}
                          style={{ width: `${Math.max(pct, 4)}%` }}
                        />
                      </div>
                      <span className="w-24 text-right text-sm tabular-nums">
                        <span className="text-white font-semibold">{l.count}</span>
                        {l.avgEngagement != null && (
                          <span className="text-slate-400 ml-1">
                            · {l.avgEngagement}%
                          </span>
                        )}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        </div>

        <p className="mt-10 text-center text-xs text-slate-500">
          數據即時反映現有 KOL 與合作案，供資源管理與配對參考
        </p>
      </div>
    </div>
  );
}
