import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/client';
import {
  CollaborationFullExternal,
  toCollaborationFullExternal,
} from '@/types/database';

/**
 * External API - 合作方案列表（已過濾敏感資料）
 * 返回報價、預算、預估成效等資訊，不包含內部成本
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = createSupabaseServerClient();

    if (!supabase) {
      // 開發階段：返回模擬資料
      const mockCollaborations: CollaborationFullExternal[] = [
        {
          id: '1',
          campaign_id: 'campaign-1',
          profile_id: '1',
          quote_price: 15000,
          status: 'pending',
          deliverable_tags: ['IG Post', 'IG Reels'],
          package_description: '圖文雙平台+1限動',
          estimated_performance: '預估觸及 50,000+ 人次，互動率 5-8%',
          estimated_views: {
            min: 45000,
            max: 60000,
          },
          cpv: 0.33,
          portfolio_refs: [
            'https://instagram.com/p/example1',
            'https://instagram.com/p/example2',
          ],
          post_url: null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          campaign: {
            id: 'campaign-1',
            name: '2024 春季美妝新品推廣',
            client_name: '美妝品牌 A',
            total_budget: 100000,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
          profile: {
            id: '1',
            name: '王小明',
            avatar_url: null,
            category: '美妝',
            platform_links: {
              instagram: 'https://instagram.com/wangxiaoming',
            },
            fans_metrics: {
              instagram: 50000,
            },
            engagement_metrics: {
              instagram: {
                engagement_rate: 3.5,
                avg_views: 3500,
              },
            },
            audience_data: {
              gender_ratio: {
                female: 75,
                male: 25,
              },
              age_distribution: {
                '18-24': 30,
                '25-34': 50,
                '35-44': 20,
              },
            },
            kol_level: 'B-Level',
            portfolio_urls: [
              'https://instagram.com/p/example1',
              'https://instagram.com/p/example2',
            ],
            status: 'active',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
        },
        {
          id: '2',
          campaign_id: 'campaign-1',
          profile_id: '2',
          quote_price: 12000,
          status: 'confirmed',
          deliverable_tags: ['IG Post', 'FB Post'],
          package_description: '雙平台圖文發布',
          estimated_performance: '預估觸及 40,000+ 人次，互動率 4-6%',
          post_url: 'https://instagram.com/p/example',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          campaign: {
            id: 'campaign-1',
            name: '2024 春季美妝新品推廣',
            client_name: '美妝品牌 A',
            total_budget: 100000,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
          profile: {
            id: '2',
            name: '李小花',
            avatar_url: null,
            category: '親子',
            platform_links: {
              instagram: 'https://instagram.com/lixiaohua',
              facebook: 'https://facebook.com/lixiaohua',
            },
            fans_metrics: {
              instagram: 30000,
              facebook: 20000,
            },
            audience_data: {},
            status: 'active',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
        },
      ];

      return NextResponse.json(mockCollaborations);
    }

    // 查詢合作方案，關聯 KOL 和專案資訊
    const { data, error } = await supabase
      .from('collaborations')
      .select(
        `
        id,
        campaign_id,
        profile_id,
        quote_price,
        status,
        deliverable_tags,
        package_description,
        estimated_performance,
        post_url,
        created_at,
        updated_at,
        campaign:campaigns (
          id,
          name,
          client_name,
          total_budget,
          created_at,
          updated_at
        ),
        profile:profiles (
          id,
          name,
          avatar_url,
          category,
          platform_links,
          fans_metrics,
          audience_data,
          status,
          created_at,
          updated_at
        )
      `
      )
      .eq('status', 'pending') // 只返回待確認的方案
      .order('created_at', { ascending: false });

    if (error) throw error;

    // 轉換為 External 型別（排除 cost_price）
    const externalCollaborations: CollaborationFullExternal[] = (
      data || []
    ).map((collab: any) => toCollaborationFullExternal(collab));

    return NextResponse.json(externalCollaborations);
  } catch (error) {
    console.error('取得合作方案列表失敗:', error);
    return NextResponse.json(
      { error: '取得合作方案列表失敗' },
      { status: 500 }
    );
  }
}
