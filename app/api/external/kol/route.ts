import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/client';
import { ProfileExternal, toProfileExternal } from '@/types/database';
import { Profile } from '@/types/database';

/**
 * External API - KOL 列表（已過濾敏感資料）
 * 僅返回公開資訊，不包含 contact_info 和 internal_note
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = createSupabaseServerClient();

    if (!supabase) {
      // 開發階段：返回模擬資料（已過濾）
      const mockKols: ProfileExternal[] = [
        {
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
          audience_data: {
            gender_ratio: {
              female: 75,
              male: 25,
            },
          },
          status: 'active',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        {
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
      ];

      return NextResponse.json(mockKols);
    }

    // 只選擇公開欄位，排除敏感資料
    const { data, error } = await supabase
      .from('profiles')
      .select(
        'id, name, avatar_url, category, platform_links, fans_metrics, audience_data, status, created_at, updated_at'
      )
      .eq('status', 'active') // 只返回啟用的 KOL
      .order('created_at', { ascending: false });

    if (error) throw error;

    // 確保轉換為 External 型別（雖然已經排除了敏感欄位，但為了型別安全）
    const externalKols: ProfileExternal[] = (data || []).map((kol) =>
      toProfileExternal(kol as Profile)
    );

    return NextResponse.json(externalKols);
  } catch (error) {
    console.error('取得 KOL 列表失敗:', error);
    return NextResponse.json(
      { error: '取得 KOL 列表失敗' },
      { status: 500 }
    );
  }
}
