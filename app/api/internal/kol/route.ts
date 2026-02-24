import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/client';
import { Profile } from '@/types/database';

/**
 * Internal API - KOL 管理
 * GET: 取得 KOL 列表（完整資料，包含內部機密）
 * POST: 新增 KOL
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = createSupabaseServerClient();
    
    if (!supabase) {
      // 開發階段：返回模擬資料
      const mockKols: Profile[] = [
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
          audience_data: {},
          contact_info: {
            email: 'wang@example.com',
            phone: '0912-345-678',
          },
          status: 'active',
          internal_note: '配合度高，適合美妝類專案',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ];
      
      return NextResponse.json(mockKols);
    }

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return NextResponse.json(data);
  } catch (error) {
    console.error('取得 KOL 列表失敗:', error);
    return NextResponse.json(
      { error: '取得 KOL 列表失敗' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const supabase = createSupabaseServerClient();

    if (!supabase) {
      // 開發階段：模擬儲存
      console.log('模擬儲存 KOL:', body);
      return NextResponse.json({
        id: Date.now().toString(),
        ...body,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
    }

    // 轉換表單資料為資料庫格式
    const profileData = {
      name: body.name,
      category: body.category,
      platform_links: {
        instagram: body.ig_link || undefined,
      },
      fans_metrics: {
        instagram: body.ig_followers || undefined,
      },
      audience_data: {},
      contact_info: body.contact_info || {},
      status: 'active' as const,
      internal_note: body.internal_note || null,
    };

    const { data, error } = await supabase
      .from('profiles')
      .insert(profileData as any)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    console.error('新增 KOL 失敗:', error);
    return NextResponse.json(
      { error: '新增 KOL 失敗' },
      { status: 500 }
    );
  }
}
