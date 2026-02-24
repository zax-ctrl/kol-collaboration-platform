import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { createClient } from '@supabase/supabase-js';
import { Database } from '@/types/database';

// 用於客戶端元件
export function createSupabaseClient() {
  // 如果使用 Supabase Auth Helpers
  // return createClientComponentClient<Database>();
  
  // 暫時使用直接連接（需要設定環境變數）
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
  
  if (!supabaseUrl || !supabaseAnonKey) {
    console.warn('Supabase 環境變數未設定，將使用模擬資料');
    return null;
  }
  
  return createClient<Database>(supabaseUrl, supabaseAnonKey);
}

// 用於伺服器端（API Routes）
export function createSupabaseServerClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  
  if (!supabaseUrl || !supabaseServiceKey) {
    console.warn('Supabase 服務端環境變數未設定');
    return null;
  }
  
  return createClient<Database>(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
