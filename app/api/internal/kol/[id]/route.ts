import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/client';

/**
 * Internal API - 單個 KOL 詳情
 * GET: 取得 KOL 詳情（完整資料）
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = createSupabaseServerClient();

    if (!supabase) {
      // 開發階段：返回模擬資料
      const mockKol = {
        id: params.id,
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
          age_distribution: {
            '18-24': 30,
            '25-34': 50,
            '35-44': 20,
          },
        },
        contact_info: {
          email: 'wang@example.com',
          phone: '0912-345-678',
          line_id: 'wangxiaoming',
        },
        status: 'active' as const,
        internal_note: '配合度高，適合美妝類專案',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      return NextResponse.json(mockKol);
    }

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', params.id)
      .single();

    if (error) throw error;
    if (!data) {
      return NextResponse.json({ error: '找不到此 KOL' }, { status: 404 });
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error('取得 KOL 詳情失敗:', error);
    return NextResponse.json(
      { error: '取得 KOL 詳情失敗' },
      { status: 500 }
    );
  }
}
