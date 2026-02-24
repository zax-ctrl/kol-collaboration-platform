/**
 * 內部建構的基礎資料（靜態）
 * 依六項數據指標規範建立，供內部 PM 與客戶端展示使用，暫不串接 API。
 *
 * 指標對應：
 * - 粉絲規模：fans_metrics (IG 優先, YT/FB 備用) → 取最大值或依專案平台
 * - 互動品質：engagement_metrics (IG 互動率優先) → 轉為百分比
 * - 受眾輪廓：audience_data (男:女% 優先, 年齡備用) → 解析字串
 * - 外部價格：quote_price（客戶端僅顯示此欄，過濾 cost_price）
 * - 預估成效：estimated_views / estimated_performance → 若無數據標記 N/A
 * - 風格參考：portfolio_urls / portfolio_refs → 提取 URL
 */

import type { Profile, Campaign, Collaboration } from '@/types/database';

const now = new Date().toISOString();

export const mockProfiles: Profile[] = [
  {
    id: 'p1',
    name: '王美玲',
    avatar_url: null,
    category: '美妝',
    gender: 'female',
    tags: ['美妝', '高互動'],
    platform_links: { instagram: 'https://instagram.com/sample1', facebook: 'https://facebook.com/sample1' },
    fans_metrics: { instagram: 52000, facebook: 18000 },
    engagement_metrics: {
      instagram: { engagement_rate: 2.8, avg_views: 12000 },
      facebook: { engagement_rate: 1.5 },
    },
    audience_data: {
      gender_ratio: { male: 15, female: 82, other: 3 },
      age_distribution: { '18-24': 35, '25-34': 45, '35-44': 15 },
    },
    contact_info: { email: 'meiling@example.com', phone: '0912-345678', line_id: 'meiling_kol', mailing_address: '台北市信義區信義路五段 100 號' },
    status: 'active',
    internal_note: '配合度高，檔期需提前兩週',
    portfolio_urls: ['https://instagram.com/p/ref1', 'https://instagram.com/p/ref2'],
    past_collaborations: [{ client_name: '美美股份有限公司', project_name: '2024 Q1 美妝品牌曝光' }],
    bio: '美妝與生活風格創作者，擅長產品開箱與妝教，曾與多個美妝品牌合作。',
    created_at: now,
    updated_at: now,
  },
  {
    id: 'p2',
    name: '陳科技',
    avatar_url: null,
    category: '3C',
    platform_links: { youtube: 'https://youtube.com/@techchen', instagram: 'https://instagram.com/techchen' },
    fans_metrics: { youtube: 128000, instagram: 45000 },
    engagement_metrics: {
      youtube: { view_rate: 4.2, avg_views: 85000 },
      instagram: { engagement_rate: 2.1 },
    },
    audience_data: {
      gender_ratio: { male: 68, female: 30, other: 2 },
      age_distribution: { '18-24': 25, '25-34': 50, '35-44': 20 },
    },
    contact_info: { email: 'tech@example.com', line_id: 'tech_kol' },
    status: 'active',
    internal_note: '擅長開箱與教學',
    portfolio_urls: ['https://youtube.com/watch?v=ref1'],
    past_collaborations: [{ client_name: '科技生活館', project_name: '3C 新品開箱合作' }],
    created_at: now,
    updated_at: now,
  },
  {
    id: 'p3',
    name: '林小生活',
    avatar_url: null,
    category: '生活',
    platform_links: { instagram: 'https://instagram.com/life_lin', facebook: 'https://facebook.com/life_lin' },
    fans_metrics: { instagram: 88000, facebook: 32000 },
    engagement_metrics: {
      instagram: { engagement_rate: 3.2, avg_views: 25000 },
      facebook: { engagement_rate: 2.0 },
    },
    audience_data: {
      gender_ratio: { male: 35, female: 62, other: 3 },
      age_distribution: { '25-34': 40, '35-44': 35, '45-54': 18 },
    },
    contact_info: { email: 'life@example.com', phone: '0922-111222' },
    status: 'active',
    internal_note: null,
    portfolio_urls: [],
    created_at: now,
    updated_at: now,
  },
];

export const mockCampaigns: Campaign[] = [
  { id: 'c1', name: '2024 Q1 美妝品牌曝光', client_name: '美美股份有限公司', total_budget: 150000, brand: '美美', collaboration_type: '品牌代言', created_at: now, updated_at: now },
  { id: 'c2', name: '3C 新品開箱合作', client_name: '科技生活館', total_budget: 80000, brand: '科技生活館', collaboration_type: '單次業配', created_at: now, updated_at: now },
];

export const mockCollaborations: Collaboration[] = [
  {
    id: 'col1',
    campaign_id: 'c1',
    profile_id: 'p1',
    cost_price: 12000,
    quote_price: 18000,
    status: 'confirmed',
    deliverable_tags: ['IG Post', 'IG Reels', 'IG Story'],
    package_description: '圖文 1 則 + Reels 1 支 + 限動 3 則',
    estimated_performance: '預估觸及 8–12 萬，互動率約 2.5%',
    estimated_views: { min: 80000, max: 120000 },
    cpv: 0.15,
    post_url: null,
    portfolio_refs: ['https://instagram.com/p/ref1'],
    created_at: now,
    updated_at: now,
  },
  {
    id: 'col2',
    campaign_id: 'c1',
    profile_id: 'p3',
    cost_price: 25000,
    quote_price: 35000,
    status: 'pending',
    deliverable_tags: ['IG Post', 'FB Post'],
    package_description: 'IG + FB 雙平台圖文各 1 則',
    estimated_performance: null,
    estimated_views: { min: 150000, max: 220000 },
    post_url: null,
    portfolio_refs: [],
    created_at: now,
    updated_at: now,
  },
  {
    id: 'col3',
    campaign_id: 'c2',
    profile_id: 'p2',
    cost_price: 35000,
    quote_price: 50000,
    status: 'completed',
    deliverable_tags: ['YT Video', 'IG Reels'],
    package_description: 'YouTube 主片 1 支 + IG Reels 精華',
    estimated_performance: '近 3 個月平均觀看 7–9 萬',
    estimated_views: { min: 70000, max: 90000 },
    cpv: 0.56,
    post_url: 'https://youtube.com/watch?v=done1',
    portfolio_refs: ['https://youtube.com/watch?v=ref1'],
    created_at: now,
    updated_at: now,
  },
];
