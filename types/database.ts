/**
 * Database TypeScript Types
 * 對應 Supabase Database Schema 的型別定義
 * 
 * 重要：此檔案定義完整的資料庫結構
 * 請在 API 層級根據 Internal/External 權限過濾敏感欄位
 */

// ============================================
// JSONB 結構型別定義
// ============================================

/**
 * Platform Links JSONB 結構
 * 存放各平台的連結網址
 */
export interface PlatformLinks {
  instagram?: string;
  facebook?: string;
  youtube?: string;
  tiktok?: string;
  [key: string]: string | undefined;
}

/**
 * Fans Metrics JSONB 結構
 * 存放各平台的粉絲數統計
 */
export interface FansMetrics {
  instagram?: number;
  facebook?: number;
  youtube?: number;
  tiktok?: number;
  [key: string]: number | undefined;
}

/**
 * Engagement Metrics JSONB 結構
 * 存放各平台的互動率/觀看率
 */
export interface EngagementMetrics {
  instagram?: {
    engagement_rate?: number; // 互動率 (%)
    avg_views?: number; // 平均觀看數
  };
  facebook?: {
    engagement_rate?: number;
    avg_views?: number;
  };
  youtube?: {
    view_rate?: number; // 觀看率 (%)
    avg_views?: number;
  };
  [key: string]: any;
}

/**
 * KOL Level 等級定義
 */
export type KOLLevel = 'S-Level' | 'A-Level' | 'B-Level' | 'C-Level';

/**
 * KOL Level 計算邏輯
 */
export function calculateKOLLevel(totalFans: number): KOLLevel {
  if (totalFans >= 1000000) return 'S-Level';
  if (totalFans >= 500000) return 'A-Level';
  if (totalFans >= 100000) return 'B-Level';
  return 'C-Level';
}

/**
 * Audience Data JSONB 結構
 * 存放受眾分析資料
 */
export interface AudienceData {
  gender_ratio?: {
    male?: number;
    female?: number;
    other?: number;
  };
  age_distribution?: {
    [ageRange: string]: number; // e.g., "18-24": 30, "25-34": 40
  };
  [key: string]: unknown;
}

/**
 * Contact Info JSONB 結構 (內部機密)
 * 存放 KOL 的聯絡資訊
 */
export interface ContactInfo {
  email?: string;
  phone?: string;
  line_id?: string;
  wechat?: string;
  address?: string;
  /** 寄件地址（PM 聯繫用） */
  mailing_address?: string;
  agent_name?: string;
  agent_contact?: string;
  [key: string]: string | undefined;
}

/** 合作過的客戶與專案（單筆） */
export interface PastCollaboration {
  client_name: string;
  project_name: string;
}

// ============================================
// Database Tables 完整型別定義
// ============================================

/**
 * Profile (KOL 主檔) - 完整資料結構
 * 注意：包含內部機密資料 contact_info
 * 六大指標：粉絲規模(fans_metrics)、互動品質(engagement_metrics)、受眾輪廓(audience_data)、
 * 外部價格(由 collaboration 提供)、預估成效(estimated_views 等)、風格參考(portfolio_urls)
 */
/** KOL 性別（PM 管理用，客戶端不顯示） */
export type ProfileGender = 'male' | 'female' | 'other' | '';

export interface Profile {
  id: string;
  name: string;
  avatar_url: string | null;
  category: string | null;
  /** KOL 性別 */
  gender?: ProfileGender | null;
  /** 標籤，供 PM 快速篩選人選（如：美妝、高互動、S級） */
  tags?: string[];
  platform_links: PlatformLinks;
  fans_metrics: FansMetrics;
  engagement_metrics?: EngagementMetrics; // 互動率/觀看率（指標 2）
  audience_data: AudienceData; // 受眾輪廓（指標 3）
  contact_info: ContactInfo; // ⚠️ 內部機密，External API 必須排除
  kol_level?: KOLLevel; // KOL 等級（S-Level, A-Level 等）
  status: 'active' | 'blocked';
  internal_note: string | null;
  portfolio_urls?: string[]; // 作品集／風格參考連結（指標 6）
  /** 合作過的客戶與專案列表 */
  past_collaborations?: PastCollaboration[];
  /** 人選的資訊介紹（簡介／經歷） */
  bio?: string | null;
  /** 參考：內部成本（用於 KOL 主檔預填，實際以專案合作為準） */
  default_cost_price?: number | null;
  /** 參考：對外報價（用於 KOL 主檔預填，實際以專案合作為準） */
  default_quote_price?: number | null;
  /** 參考：方案說明（用於 KOL 主檔預填，實際以專案合作為準） */
  default_package_description?: string | null;
  created_at: string;
  updated_at: string;
}

/** 合作類型（用於專案對照與對比） */
export type CollaborationType =
  | '品牌代言'
  | '單次業配'
  | '長期合作'
  | '直播'
  | '活動出席'
  | '內容授權'
  | '其他';

/**
 * Campaign (專案主檔)
 * brand、collaboration_type 供依品牌/合作類型對照與對比
 */
export interface Campaign {
  id: string;
  name: string;
  client_name: string;
  total_budget: number;
  /** 品牌（可與 client_name 相同或更細分） */
  brand?: string;
  /** 合作類型：用於篩選與對照 */
  collaboration_type?: CollaborationType;
  /** 客戶專用檢視連結的 token，僅持有此連結的客戶可免登入瀏覽該專案 */
  client_view_token?: string | null;
  created_at: string;
  updated_at: string;
}

/** 專案組合單一項目：可設單價、數量，可勾選為贈送 */
export interface DeliverableItem {
  tag: string; // 如 'IG Post', 'IG Reels'
  unit_price: number;
  quantity: number;
  is_gift?: boolean; // 贈送不計入總價
}

/** 廣告主授權範圍：單平台(IG/FB/YT) 或 雙平台 */
export type AuthorizationScope = 'single_ig' | 'single_fb' | 'single_yt' | 'dual';

/**
 * Collaboration (合作紀錄與報價 Combo 表) - 完整資料結構
 * 注意：包含內部成本 cost_price
 */
export interface Collaboration {
  id: string;
  campaign_id: string;
  profile_id: string;
  cost_price: number; // ⚠️ 內部成本，External API 必須排除
  quote_price: number; // 外部報價（可為 deliverable_items 加總或舊版 unit_price×quantity）
  /** 單價（舊版，與 quantity 一併；有 deliverable_items 時以明細為準） */
  unit_price?: number;
  /** 數量（舊版） */
  quantity?: number;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  /** 客戶在連結頁面勾選「想要合作」的人選，由 PM 後續處理 */
  client_selected?: boolean;
  deliverable_tags: string[]; // 保留相容；有 deliverable_items 時可由此衍生
  /** 專案組合明細：每項可設單價、數量、是否贈送，總價 = 加總（非贈送項） */
  deliverable_items?: DeliverableItem[];
  package_description: string | null;
  /** 是否有廣告主授權 */
  advertiser_authorization?: boolean;
  /** 授權範圍：單平台(IG/FB/YT) 或 雙平台 */
  authorization_scope?: AuthorizationScope;
  /** 授權時間（如 2 週、3 個月，由廣告主授權單位+數量帶入） */
  authorization_duration?: string | null;
  estimated_performance: string | null;
  /** 過往成效：平均觀看數（填寫） */
  past_performance_views?: number | null;
  /** 過往成效：平均觸及（填寫） */
  past_performance_reach?: number | null;
  estimated_views?: {
    min: number; // 預估最小觀看數
    max: number; // 預估最大觀看數
  };
  /** 預估觸及 Reach（與 KOL 合作可取得的資料） */
  estimated_reach?: number | null;
  /** Reach 資料更新時間 (ISO 字串) */
  reach_updated_at?: string | null;
  cpv?: number; // Cost Per View (每次觀看成本)
  post_url: string | null;
  portfolio_refs?: string[]; // 風格參考連結
  created_at: string;
  updated_at: string;
}

// ============================================
// External API 型別定義 (已過濾敏感資料)
// ============================================

/**
 * Profile - External 版本 (不包含內部機密資料)
 */
export interface ProfileExternal {
  id: string;
  name: string;
  avatar_url: string | null;
  category: string | null;
  platform_links: PlatformLinks;
  fans_metrics: FansMetrics;
  engagement_metrics?: EngagementMetrics; // 互動率/觀看率（客戶需要）
  audience_data: AudienceData;
  kol_level?: KOLLevel; // KOL 等級（客戶需要）
  portfolio_urls?: string[]; // 作品集連結（客戶需要）
  past_collaborations?: PastCollaboration[];
  bio?: string | null; // 人選的資訊介紹（客戶可閱）
  // contact_info 已排除 ⚠️
  status: 'active' | 'blocked';
  // internal_note 已排除 ⚠️
  created_at: string;
  updated_at: string;
}

/**
 * Collaboration - External 版本 (不包含內部成本)
 */
export interface CollaborationExternal {
  id: string;
  campaign_id: string;
  profile_id: string;
  // cost_price 已排除 ⚠️
  quote_price: number;
  unit_price?: number;
  quantity?: number;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  /** 客戶勾選想要合作 */
  client_selected?: boolean;
  deliverable_tags: string[];
  deliverable_items?: DeliverableItem[];
  package_description: string | null;
  advertiser_authorization?: boolean;
  authorization_scope?: AuthorizationScope;
  authorization_duration?: string | null;
  estimated_performance: string | null;
  past_performance_views?: number | null;
  past_performance_reach?: number | null;
  estimated_views?: {
    min: number;
    max: number;
  };
  estimated_reach?: number | null;
  reach_updated_at?: string | null;
  cpv?: number; // Cost Per View（客戶需要）
  portfolio_refs?: string[]; // 風格參考連結（客戶需要）
  post_url: string | null;
  created_at: string;
  updated_at: string;
}

// ============================================
// 關聯查詢型別定義
// ============================================

/**
 * Collaboration with Profile (包含 KOL 資料)
 */
export interface CollaborationWithProfile extends Collaboration {
  profile: Profile;
}

/**
 * Collaboration with Profile - External 版本
 */
export interface CollaborationWithProfileExternal extends CollaborationExternal {
  profile: ProfileExternal;
}

/**
 * Collaboration with Campaign (包含專案資料)
 */
export interface CollaborationWithCampaign extends Collaboration {
  campaign: Campaign;
}

/**
 * Collaboration with Campaign and Profile (完整關聯)
 */
export interface CollaborationFull extends Collaboration {
  campaign: Campaign;
  profile: Profile;
}

/**
 * Collaboration with Campaign and Profile - External 版本
 */
export interface CollaborationFullExternal extends CollaborationExternal {
  campaign: Campaign;
  profile: ProfileExternal;
}

// ============================================
// Supabase Database 型別對應
// ============================================

/**
 * Supabase Database Schema 型別定義
 * 用於 Supabase Client 的型別推斷
 */
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Omit<Profile, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Profile, 'id' | 'created_at' | 'updated_at'>>;
      };
      campaigns: {
        Row: Campaign;
        Insert: Omit<Campaign, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Campaign, 'id' | 'created_at' | 'updated_at'>>;
      };
      collaborations: {
        Row: Collaboration;
        Insert: Omit<Collaboration, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Collaboration, 'id' | 'created_at' | 'updated_at'>>;
      };
    };
  };
}

// ============================================
// 工具型別：從完整型別轉換為 External 型別
// ============================================

/**
 * 將 Profile 轉換為 External 版本（移除敏感資料）
 */
export function toProfileExternal(profile: Profile): ProfileExternal {
  const { contact_info, internal_note, gender, tags, ...externalProfile } = profile;
  return externalProfile;
}

/**
 * 將 Collaboration 轉換為 External 版本（移除敏感資料）
 */
export function toCollaborationExternal(
  collaboration: Collaboration
): CollaborationExternal {
  const { cost_price, ...externalCollaboration } = collaboration;
  return externalCollaboration;
}

/**
 * 將 CollaborationWithProfile 轉換為 External 版本
 */
export function toCollaborationWithProfileExternal(
  collaboration: CollaborationWithProfile
): CollaborationWithProfileExternal {
  return {
    ...toCollaborationExternal(collaboration),
    profile: toProfileExternal(collaboration.profile),
  };
}

/**
 * 將 CollaborationFull 轉換為 External 版本
 */
export function toCollaborationFullExternal(
  collaboration: CollaborationFull
): CollaborationFullExternal {
  return {
    ...toCollaborationExternal(collaboration),
    campaign: collaboration.campaign,
    profile: toProfileExternal(collaboration.profile),
  };
}
