'use client';

import { useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { getInstagramAvatarUrl, getAvatarDisplayUrl } from '@/lib/avatar';
import { Plus, Trash2 } from 'lucide-react';

// ============================================
// Zod Schema：六大指標 + 合作過的客戶與專案
// ============================================
const pastCollaborationSchema = z.object({
  client_name: z.string().optional(),
  project_name: z.string().optional(),
});

const kolFormSchema = z.object({
  name: z.string().min(2, 'KOL 名稱至少需要 2 個字元').max(100, 'KOL 名稱最多 100 個字元'),
  category: z.enum(['親子', '美妝', '3C', '生活', '美食', '知識'], { required_error: '請選擇分類' }),
  gender: z.enum(['male', 'female', 'other', '']).optional(),
  tags: z.string().optional(),
  contact_email: z.string().email().optional().or(z.literal('')),
  mailing_address: z.string().optional(),
  avatar_url: z.union([z.string().url(), z.literal('')]).optional(),
  ig_link: z.string().optional().refine((val) => !val || z.string().url().safeParse(val).success, '請輸入有效的 URL'),
  // 1. 粉絲規模（優先 IG，備用 YT/FB）
  ig_followers: z.number().min(0).optional().or(z.literal('')),
  fb_followers: z.number().min(0).optional().or(z.literal('')),
  yt_followers: z.number().min(0).optional().or(z.literal('')),
  // 2. 互動品質（轉為百分比）
  ig_engagement_rate: z.number().min(0).max(100).optional().or(z.literal('')),
  fb_engagement_rate: z.number().min(0).max(100).optional().or(z.literal('')),
  view_rate: z.number().min(0).max(100).optional().or(z.literal('')),
  // 3. 受眾輪廓（男:女%、主要年齡）
  audience_male_pct: z.number().min(0).max(100).optional().or(z.literal('')),
  audience_female_pct: z.number().min(0).max(100).optional().or(z.literal('')),
  audience_primary_age: z.string().optional(),
  // 4. 外部價格（過濾成本／內部）
  internal_cost: z.number().min(0).optional().or(z.literal('')),
  external_quote: z.number().min(0).optional().or(z.literal('')),
  // 5. 預估成效（若無數據標記 N/A）
  estimated_views_min: z.number().min(0).optional().or(z.literal('')),
  estimated_views_max: z.number().min(0).optional().or(z.literal('')),
  recent_views_3m: z.string().optional(),
  // 6. 風格參考（提取 URL）
  portfolio_links: z.string().optional(),
  // 專案組合（選填）
  deliverable_tags: z.array(z.string()).optional(),
  package_description: z.string().optional(),
  internal_note: z.string().optional(),
  // 合作過的客戶與專案
  past_collaborations: z.array(pastCollaborationSchema).optional(),
  // 人選的資訊介紹
  bio: z.string().optional(),
});

type KolFormValues = z.infer<typeof kolFormSchema>;

const DELIVERABLE_TAG_OPTIONS = [
  { id: 'IG Post', label: 'IG Post' },
  { id: 'IG Reels', label: 'IG Reels' },
  { id: 'IG Story', label: 'IG Story' },
  { id: 'FB Post', label: 'FB Post' },
  { id: 'YT Video', label: 'YT Video' },
  { id: 'Podcast', label: 'Podcast' },
] as const;

function getDefaultValues(profile?: {
  id: string;
  name: string;
  category: string | null;
  avatar_url: string | null;
  platform_links: { instagram?: string };
  fans_metrics: { instagram?: number; facebook?: number; youtube?: number };
  engagement_metrics?: { instagram?: { engagement_rate?: number }; facebook?: { engagement_rate?: number }; youtube?: { view_rate?: number } };
  audience_data: { gender_ratio?: { male?: number; female?: number }; age_distribution?: Record<string, number> };
  internal_note: string | null;
  portfolio_urls?: string[];
  past_collaborations?: { client_name: string; project_name: string }[];
  bio?: string | null;
  default_cost_price?: number | null;
  default_quote_price?: number | null;
  default_package_description?: string | null;
} | null): KolFormValues {
  if (!profile) {
    return {
      name: '', category: '美妝', gender: '', tags: '', contact_email: '', mailing_address: '',
      avatar_url: '', ig_link: '', ig_followers: '', fb_followers: '', yt_followers: '',
      ig_engagement_rate: '', fb_engagement_rate: '', view_rate: '', audience_male_pct: '', audience_female_pct: '', audience_primary_age: '',
      internal_cost: '', external_quote: '', estimated_views_min: '', estimated_views_max: '', recent_views_3m: '', portfolio_links: '',
      deliverable_tags: [], package_description: '', internal_note: '', past_collaborations: [], bio: '',
    };
  }
  const gr = profile.audience_data?.gender_ratio;
  const age = profile.audience_data?.age_distribution;
  const primaryAge = age && Object.keys(age).length ? Object.entries(age).sort((a, b) => b[1] - a[1])[0]?.[0] : '';
  const p = profile as { gender?: string; tags?: string[]; contact_info?: { email?: string; mailing_address?: string } };
  return {
    name: profile.name,
    category: (profile.category as KolFormValues['category']) ?? undefined,
    gender: (p.gender as KolFormValues['gender']) ?? '',
    tags: Array.isArray(p.tags) ? p.tags.join(', ') : '',
    contact_email: p.contact_info?.email ?? '',
    mailing_address: p.contact_info?.mailing_address ?? '',
    avatar_url: profile.avatar_url ?? '',
    ig_link: profile.platform_links?.instagram ?? '',
    ig_followers: profile.fans_metrics?.instagram ?? '',
    fb_followers: profile.fans_metrics?.facebook ?? '',
    yt_followers: profile.fans_metrics?.youtube ?? '',
    ig_engagement_rate: (profile.engagement_metrics as { instagram?: { engagement_rate?: number } })?.instagram?.engagement_rate ?? '',
    fb_engagement_rate: (profile.engagement_metrics as { facebook?: { engagement_rate?: number } })?.facebook?.engagement_rate ?? '',
    view_rate: (profile.engagement_metrics as { youtube?: { view_rate?: number } })?.youtube?.view_rate ?? '',
    audience_male_pct: gr?.male ?? '',
    audience_female_pct: gr?.female ?? '',
    audience_primary_age: primaryAge,
    internal_cost: profile.default_cost_price ?? '',
    external_quote: profile.default_quote_price ?? '',
    estimated_views_min: '', estimated_views_max: '', recent_views_3m: '',
    portfolio_links: profile.portfolio_urls?.join('\n') ?? '',
    deliverable_tags: [], package_description: profile.default_package_description ?? '', internal_note: profile.internal_note ?? '',
    past_collaborations: profile.past_collaborations ?? [], bio: profile.bio ?? '',
  };
}

interface KOLFormProps {
  /** 若有傳入則為編輯模式 */
  profileId?: string;
}

export function KOLForm({ profileId }: KOLFormProps) {
  const router = useRouter();
  const isEdit = !!profileId;
  const form = useForm<KolFormValues>({
    resolver: zodResolver(kolFormSchema),
    defaultValues: getDefaultValues(null),
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'past_collaborations',
  });

  useEffect(() => {
    if (!profileId || typeof window === 'undefined') return;
    const { getClientProfileById } = require('@/lib/data/client-store');
    const profile = getClientProfileById(profileId);
    if (profile) form.reset(getDefaultValues(profile));
  }, [profileId]);

  const onSubmit = async (values: KolFormValues) => {
    try {
      const num = (v: unknown) => (v === '' || v == null ? undefined : Number(v));
      const str = (v: unknown) => (v === '' || v == null ? undefined : String(v));
      const avatarUrl = (values.avatar_url === '' || !values.avatar_url) ? null : values.avatar_url;
      const igLink = str(values.ig_link) || undefined;

      const fans_metrics: Record<string, number> = {};
      if (typeof values.ig_followers === 'number') fans_metrics.instagram = values.ig_followers;
      if (typeof values.fb_followers === 'number') fans_metrics.facebook = values.fb_followers;
      if (typeof values.yt_followers === 'number') fans_metrics.youtube = values.yt_followers;

      const engagement_metrics: Record<string, unknown> = {};
      if (typeof values.ig_engagement_rate === 'number')
        engagement_metrics.instagram = { engagement_rate: values.ig_engagement_rate };
      if (typeof values.fb_engagement_rate === 'number')
        engagement_metrics.facebook = { engagement_rate: values.fb_engagement_rate };
      if (typeof values.view_rate === 'number')
        engagement_metrics.youtube = { view_rate: values.view_rate };

      const gender_ratio: { male?: number; female?: number } = {};
      if (typeof values.audience_male_pct === 'number') gender_ratio.male = values.audience_male_pct;
      if (typeof values.audience_female_pct === 'number') gender_ratio.female = values.audience_female_pct;
      const audience_data =
        Object.keys(gender_ratio).length > 0 || values.audience_primary_age
          ? {
              gender_ratio: Object.keys(gender_ratio).length > 0 ? gender_ratio : undefined,
              age_distribution: values.audience_primary_age
                ? { [values.audience_primary_age]: 100 }
                : undefined,
            }
          : {};

      const portfolio_urls = values.portfolio_links
        ? values.portfolio_links
            .split(/[\n,]/)
            .map((s) => s.trim())
            .filter((s) => s.startsWith('http'))
        : undefined;

      const past_collaborations = (values.past_collaborations ?? [])
        .filter((p) => (p.client_name ?? '').trim() && (p.project_name ?? '').trim())
        .map((p) => ({ client_name: (p.client_name ?? '').trim(), project_name: (p.project_name ?? '').trim() }));

      const contact_info: { email?: string; mailing_address?: string } = {};
      if (values.contact_email && String(values.contact_email).trim()) contact_info.email = String(values.contact_email).trim();
      if (values.mailing_address && String(values.mailing_address).trim()) contact_info.mailing_address = String(values.mailing_address).trim();
      const tagsArr = values.tags ? String(values.tags).split(/[,，]/).map((s) => s.trim()).filter(Boolean) : undefined;
      const genderValue: 'male' | 'female' | 'other' | undefined =
        values.gender === 'male' || values.gender === 'female' || values.gender === 'other'
          ? values.gender
          : undefined;
      const numOpt = (v: unknown) => (v === '' || v == null ? undefined : Number(v));
      const payload = {
        name: values.name,
        avatar_url: avatarUrl ?? null,
        category: values.category,
        gender: genderValue,
        tags: tagsArr?.length ? tagsArr : undefined,
        platform_links: igLink ? { instagram: igLink } : {},
        fans_metrics,
        engagement_metrics: Object.keys(engagement_metrics).length > 0 ? engagement_metrics : undefined,
        audience_data,
        contact_info: Object.keys(contact_info).length > 0 ? contact_info : {},
        status: 'active' as const,
        internal_note: values.internal_note || null,
        portfolio_urls: portfolio_urls?.length ? portfolio_urls : undefined,
        past_collaborations: past_collaborations.length ? past_collaborations : undefined,
        bio: values.bio?.trim() || null,
        default_cost_price: numOpt(values.internal_cost) ?? null,
        default_quote_price: numOpt(values.external_quote) ?? null,
        default_package_description: values.package_description?.trim() || null,
      };

      if (isEdit && profileId) {
        const { updateProfile } = await import('@/lib/data/client-store');
        updateProfile(profileId, payload);
        alert('已更新');
        router.push(`/internal/kol/${profileId}`);
      } else {
        const { addProfile } = await import('@/lib/data/client-store');
        addProfile(payload);
        alert('儲存成功！（已寫入本機）');
        router.push('/internal/kol');
      }
    } catch (error) {
      console.error('儲存失敗:', error);
      alert('儲存失敗，請稍後再試');
    }
  };

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>{isEdit ? '編輯 KOL 資料' : '新增 KOL 資料'}</CardTitle>
        <p className="text-sm text-muted-foreground">含六大指標、人選介紹與合作過的客戶／專案</p>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            {/* 基本資料 */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold border-b pb-2">基本資料</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem>
                    <FormLabel>KOL 名稱 *</FormLabel>
                    <FormControl><Input placeholder="KOL 名稱" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="gender" render={({ field }) => (
                  <FormItem>
                    <FormLabel>性別</FormLabel>
                    <Select
                      onValueChange={(v) => field.onChange(v === '__none__' ? undefined : v)}
                      value={
                        field.value === 'male' || field.value === 'female' || field.value === 'other'
                          ? field.value
                          : '__none__'
                      }
                    >
                      <FormControl>
                        <SelectTrigger><SelectValue placeholder="選填" /></SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="__none__">—</SelectItem>
                        <SelectItem value="female">女</SelectItem>
                        <SelectItem value="male">男</SelectItem>
                        <SelectItem value="other">其他</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="category" render={({ field }) => (
                  <FormItem>
                    <FormLabel>分類 *</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger><SelectValue placeholder="請選擇" /></SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {['親子', '美妝', '3C', '生活', '美食', '知識'].map((c) => (
                          <SelectItem key={c} value={c}>{c}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="ig_link" render={({ field }) => (
                  <FormItem>
                    <FormLabel>IG 連結</FormLabel>
                    <FormControl><Input type="url" placeholder="https://instagram.com/..." {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="avatar_url" render={({ field }) => (
                  <FormItem>
                    <FormLabel>頭像網址</FormLabel>
                    <FormControl>
                      <div className="space-y-2">
                        <Input placeholder="貼上頭像圖片網址，或使用下方方式取得" {...field} />
                        <div className="flex flex-wrap gap-2">
                          <Button type="button" variant="secondary" size="sm" onClick={() => {
                            const ig = form.getValues('ig_link');
                            if (!ig) { alert('請先填寫 IG 連結'); return; }
                            const url = getInstagramAvatarUrl(ig);
                            if (url) form.setValue('avatar_url', url);
                          }}>試用 Unavatar 帶入</Button>
                          <Button type="button" variant="outline" size="sm" onClick={async () => {
                            try {
                              const text = await navigator.clipboard.readText();
                              if (text && (text.startsWith('http://') || text.startsWith('https://'))) {
                                form.setValue('avatar_url', text);
                              } else {
                                const manual = window.prompt('請貼上頭像圖片網址（Ctrl+V）', '');
                                if (manual && (manual.startsWith('http://') || manual.startsWith('https://'))) form.setValue('avatar_url', manual.trim());
                                else if (manual !== null) alert('請輸入有效的 http 或 https 網址');
                              }
                            } catch {
                              const manual = window.prompt('無法讀取剪貼簿。請將網址貼上後按確定：', '');
                              if (manual && (manual.startsWith('http://') || manual.startsWith('https://'))) form.setValue('avatar_url', manual.trim());
                            }
                          }}>貼上頭像網址</Button>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          建議：開啟 KOL 的 IG 個人頁 → 使用「複製頭像網址」書籤小工具（
                          <a href="/internal/avatar-helper" target="_blank" rel="noopener noreferrer" className="underline">設定方式</a>
                          ）→ 回到此頁按「貼上頭像網址」。若按鈕無法使用，請在欄位中直接 Ctrl+V (Mac: Cmd+V) 貼上。
                        </p>
                        {field.value && (
                          <img
                            src={getAvatarDisplayUrl(field.value) ?? field.value}
                            alt="頭像預覽"
                            className="w-16 h-16 rounded-full object-cover border"
                            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                          />
                        )}
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
              <FormField control={form.control} name="tags" render={({ field }) => (
                <FormItem>
                  <FormLabel>標籤（逗號分隔，供 PM 快速篩選）</FormLabel>
                  <FormControl><Input placeholder="例：美妝, 高互動, S級" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="contact_email" render={({ field }) => (
                <FormItem>
                  <FormLabel>聯絡 Email（內部用，卡片不顯示）</FormLabel>
                  <FormControl><Input type="email" placeholder="選填" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="mailing_address" render={({ field }) => (
                <FormItem>
                  <FormLabel>寄件地址（PM 聯繫用）</FormLabel>
                  <FormControl><Input placeholder="選填，方便寄送合約或禮品" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="bio" render={({ field }) => (
                <FormItem>
                  <FormLabel>人選的資訊介紹</FormLabel>
                  <FormControl>
                    <Textarea placeholder="簡介、經歷、專長等，供客戶快速了解" rows={3} className="resize-none" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>

            {/* 1. 粉絲規模 */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold border-b pb-2">1. 粉絲規模（優先 IG，備用 YT／FB）</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField control={form.control} name="ig_followers" render={({ field }) => (
                  <FormItem>
                    <FormLabel>IG 粉絲數</FormLabel>
                    <FormControl>
                      <Input type="number" min={0} placeholder="0" value={field.value ?? ''}
                        onChange={(e) => field.onChange(e.target.value === '' ? '' : Number(e.target.value))} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="fb_followers" render={({ field }) => (
                  <FormItem>
                    <FormLabel>FB 粉絲數</FormLabel>
                    <FormControl>
                      <Input type="number" min={0} placeholder="0" value={field.value ?? ''}
                        onChange={(e) => field.onChange(e.target.value === '' ? '' : Number(e.target.value))} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="yt_followers" render={({ field }) => (
                  <FormItem>
                    <FormLabel>YT 粉絲／訂閱數</FormLabel>
                    <FormControl>
                      <Input type="number" min={0} placeholder="0" value={field.value ?? ''}
                        onChange={(e) => field.onChange(e.target.value === '' ? '' : Number(e.target.value))} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
            </div>

            {/* 2. 互動品質 */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold border-b pb-2">2. 互動品質（轉為百分比）</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField control={form.control} name="ig_engagement_rate" render={({ field }) => (
                  <FormItem>
                    <FormLabel>IG 互動率 %</FormLabel>
                    <FormControl>
                      <Input type="number" min={0} max={100} step={0.1} placeholder="例：2.5" value={field.value ?? ''}
                        onChange={(e) => field.onChange(e.target.value === '' ? '' : Number(e.target.value))} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="fb_engagement_rate" render={({ field }) => (
                  <FormItem>
                    <FormLabel>FB 互動率 %</FormLabel>
                    <FormControl>
                      <Input type="number" min={0} max={100} step={0.1} placeholder="例：1.5" value={field.value ?? ''}
                        onChange={(e) => field.onChange(e.target.value === '' ? '' : Number(e.target.value))} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="view_rate" render={({ field }) => (
                  <FormItem>
                    <FormLabel>觀看率 %（如 YT）</FormLabel>
                    <FormControl>
                      <Input type="number" min={0} max={100} step={0.1} placeholder="例：4" value={field.value ?? ''}
                        onChange={(e) => field.onChange(e.target.value === '' ? '' : Number(e.target.value))} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
            </div>

            {/* 3. 受眾輪廓 */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold border-b pb-2">3. 受眾輪廓（男:女 %、主要年齡）</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField control={form.control} name="audience_male_pct" render={({ field }) => (
                  <FormItem>
                    <FormLabel>男性 %</FormLabel>
                    <FormControl>
                      <Input type="number" min={0} max={100} placeholder="例：35" value={field.value ?? ''}
                        onChange={(e) => field.onChange(e.target.value === '' ? '' : Number(e.target.value))} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="audience_female_pct" render={({ field }) => (
                  <FormItem>
                    <FormLabel>女性 %</FormLabel>
                    <FormControl>
                      <Input type="number" min={0} max={100} placeholder="例：62" value={field.value ?? ''}
                        onChange={(e) => field.onChange(e.target.value === '' ? '' : Number(e.target.value))} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="audience_primary_age" render={({ field }) => (
                  <FormItem>
                    <FormLabel>主要年齡層</FormLabel>
                    <FormControl><Input placeholder="例：25-34" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
            </div>

            {/* 4. 外部價格 */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold border-b pb-2">4. 外部價格（對外報價；內部成本僅內部可見）</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField control={form.control} name="internal_cost" render={({ field }) => (
                  <FormItem>
                    <FormLabel>內部成本</FormLabel>
                    <FormControl>
                      <Input type="number" min={0} placeholder="0" value={field.value ?? ''}
                        onChange={(e) => field.onChange(e.target.value === '' ? '' : Number(e.target.value))} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="external_quote" render={({ field }) => (
                  <FormItem>
                    <FormLabel>對外報價</FormLabel>
                    <FormControl>
                      <Input type="number" min={0} placeholder="0" value={field.value ?? ''}
                        onChange={(e) => field.onChange(e.target.value === '' ? '' : Number(e.target.value))} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
            </div>

            {/* 5. 預估成效 */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold border-b pb-2">5. 預估成效（若無數據可留空，顯示時標記 N/A）</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField control={form.control} name="estimated_views_min" render={({ field }) => (
                  <FormItem>
                    <FormLabel>預估觀看數（最小）</FormLabel>
                    <FormControl>
                      <Input type="number" min={0} placeholder="例：80000" value={field.value ?? ''}
                        onChange={(e) => field.onChange(e.target.value === '' ? '' : Number(e.target.value))} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="estimated_views_max" render={({ field }) => (
                  <FormItem>
                    <FormLabel>預估觀看數（最大）</FormLabel>
                    <FormControl>
                      <Input type="number" min={0} placeholder="例：120000" value={field.value ?? ''}
                        onChange={(e) => field.onChange(e.target.value === '' ? '' : Number(e.target.value))} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="recent_views_3m" render={({ field }) => (
                  <FormItem>
                    <FormLabel>觀看數（近 3 個月）</FormLabel>
                    <FormControl><Input placeholder="例：7–9 萬" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
            </div>

            {/* 6. 風格參考 */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold border-b pb-2">6. 風格參考（參考 Ref／連結，一行一筆或逗號分隔）</h3>
              <FormField control={form.control} name="portfolio_links" render={({ field }) => (
                <FormItem>
                  <FormLabel>參考連結</FormLabel>
                  <FormControl>
                    <Textarea placeholder="https://instagram.com/p/xxx&#10;https://youtube.com/watch?v=xxx" rows={3} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>

            {/* 合作過的客戶與專案 */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold border-b pb-2">合作過的客戶與專案</h3>
              {fields.map((item, index) => (
                <div key={item.id} className="flex gap-2 items-end">
                  <FormField control={form.control} name={`past_collaborations.${index}.client_name`} render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormLabel>客戶名稱</FormLabel>
                      <FormControl><Input placeholder="客戶／品牌名稱" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name={`past_collaborations.${index}.project_name`} render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormLabel>專案名稱</FormLabel>
                      <FormControl><Input placeholder="專案名稱" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}><Trash2 className="w-4 h-4" /></Button>
                </div>
              ))}
              <Button type="button" variant="outline" size="sm" onClick={() => append({ client_name: '', project_name: '' })}>
                <Plus className="w-4 h-4 mr-2" />新增一筆合作紀錄
              </Button>
            </div>

            {/* 專案組合（選填）：僅標記常用合作形式，實際價格與數量於專案中填寫 */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold border-b pb-2">常用專案組合（選填）</h3>
              <FormField control={form.control} name="deliverable_tags" render={() => (
                <FormItem>
                  <FormLabel>常用合作形式</FormLabel>
                  <p className="text-xs text-muted-foreground mb-2">
                    這裡只標記人選常見的專案組合類型，實際「單一則價格」與「本次合作數量」會在每個專案的「新增合作人選 &gt; 專案組合」中填寫（單一則價格 × 本次合作數量）。
                  </p>
                  <div className="flex flex-wrap gap-4">
                    {DELIVERABLE_TAG_OPTIONS.map((item) => (
                      <FormField key={item.id} control={form.control} name="deliverable_tags" render={({ field }) => (
                        <FormItem className="flex flex-row items-center space-x-2">
                          <FormControl>
                            <Checkbox
                              checked={field.value?.includes(item.id)}
                              onCheckedChange={(checked) =>
                                checked ? field.onChange([...(field.value ?? []), item.id]) : field.onChange((field.value ?? []).filter((v) => v !== item.id))
                              }
                            />
                          </FormControl>
                          <FormLabel className="font-normal">{item.label}</FormLabel>
                        </FormItem>
                      )} />
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="package_description" render={({ field }) => (
                <FormItem>
                  <FormLabel>方案說明</FormLabel>
                  <FormControl><Textarea placeholder="例如：圖文雙平台+1限動" rows={2} {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>

            <FormField control={form.control} name="internal_note" render={({ field }) => (
              <FormItem>
                <FormLabel>內部備註</FormLabel>
                <FormControl><Textarea placeholder="內部備註..." rows={3} {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <div className="flex justify-end">
              <Button type="submit" size="lg">儲存</Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
