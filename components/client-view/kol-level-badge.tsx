'use client';

import { Badge } from '@/components/ui/badge';
import { KOLLevel } from '@/types/database';
import { Crown, Star, TrendingUp, Users } from 'lucide-react';

interface KOLLevelBadgeProps {
  level: KOLLevel;
  totalFans?: number;
}

/**
 * KOL Level 徽章元件
 * 根據等級顯示不同的顏色和圖示
 */
export function KOLLevelBadge({ level, totalFans }: KOLLevelBadgeProps) {
  const levelConfig = {
    'S-Level': {
      variant: 'default' as const,
      className: 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white',
      icon: Crown,
      label: 'S-Level',
    },
    'A-Level': {
      variant: 'default' as const,
      className: 'bg-gradient-to-r from-purple-500 to-pink-500 text-white',
      icon: Star,
      label: 'A-Level',
    },
    'B-Level': {
      variant: 'default' as const,
      className: 'bg-blue-500 text-white',
      icon: TrendingUp,
      label: 'B-Level',
    },
    'C-Level': {
      variant: 'secondary' as const,
      className: 'bg-gray-500 text-white',
      icon: Users,
      label: 'C-Level',
    },
  };

  const config = levelConfig[level];
  const Icon = config.icon;

  return (
    <Badge className={config.className} variant={config.variant}>
      <Icon className="w-3 h-3 mr-1" />
      {config.label}
      {totalFans && (
        <span className="ml-1 text-xs opacity-90">
          ({totalFans >= 1000000 ? `${(totalFans / 1000000).toFixed(1)}M` : totalFans >= 1000 ? `${(totalFans / 1000).toFixed(0)}K` : totalFans.toLocaleString()})
        </span>
      )}
    </Badge>
  );
}
