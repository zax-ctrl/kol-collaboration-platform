'use client';

import { useRouter, useParams } from 'next/navigation';
import { useForm, useFieldArray, type UseFormReturn } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useMemo, useState } from 'react';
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
import { getClientCampaignById, getClientProfiles, addProfile, addCollaboration } from '@/lib/data/client-store';
import { getInstagramAvatarUrl, getAvatarDisplayUrl } from '@/lib/avatar';
import { useInternalData } from '@/hooks/use-internal-data';
import type { AuthorizationScope } from '@/types/database';
import type { Profile } from '@/types/database';
import { PageTitle } from '@/components/ui/page-title';
import { Plus, Trash2, Search, User } from 'lucide-react';

const DELIVERABLE_TAG_OPTIONS = [
  { id: 'IG Post', label: 'IG Post' },
  { id: 'IG Reels', label: 'IG Reels' },
  { id: 'IG Story', label: 'IG Story' },
  { id: 'FB Post', label: 'FB Post' },
  { id: 'YT Video', label: 'YT Video' },
  { id: 'Podcast', label: 'Podcast' },
] as const;

const AUTHORIZATION_SCOPES: { value: AuthorizationScope; label: string }[] = [
  { value: 'single_ig', label: '單平台' },
  { value: 'dual', label: '雙平台' },
];

const AD_AUTH_UNITS = [
  { value: 'week', label: '一週' },
  { value: 'month', label: '一個月' },
] as const;

const deliverableItemSchema = z.object({
  tag: z.string().min(1, '請選擇項目'),
  unit_price: z.number().min(0),
  quantity: z.number().min(0),
  is_gift: z.boolean().optional(),
});

const collaborationSchema = z.object({
  cost_price: z.string().default('').transform((s) => Math.max(0, Number(s) || 0)),
  deliverable_items: z.array(deliverableItemSchema).min(1, '至少新增一項專案組合'),
  package_description: z.string().optional(),
  authorization_scope: z.enum(['single_ig', 'single_fb', 'single_yt', 'dual', '']).optional(),
  advertiser_authorization_unit: z.enum(['week', 'month', '']).optional(),
  advertiser_authorization_quantity: z.number().min(0).optional().or(z.literal('')),
  past_performance_views: z.number().min(0).optional().or(z.literal('')),
  past_performance_reach: z.number().min(0).optional().or(z.literal('')),
  estimated_reach: z.number().min(0).optional().or(z.literal('')),
});

const addKolFormSchema = z.object({
  profile_id: z.string().optional(),
  name: z.string().optional(),
  category: z.enum(['親子', '美妝', '3C', '生活', '美食', '知識']).optional(),
  avatar_url: z.string().optional(),
  ig_link: z.string().optional(),
  ig_followers: z.number().min(0).optional().or(z.literal('')),
  contact_email: z.string().email().optional().or(z.literal('')),
  internal_note: z.string().optional(),
  bio: z.string().optional(),
  ...collaborationSchema.shape,
}).refine((data) => data.profile_id || (data.name && data.name.trim().length >= 2), {
  message: '請以關鍵字搜尋並選擇已建檔 KOL，或輸入 KOL 名稱（至少 2 字元）建立新 KOL',
  path: ['name'],
});

type AddKolFormValues = z.input<typeof addKolFormSchema>;

function buildAuthorizationDuration(unit: 'week' | 'month' | '', quantity: number | ''): string | null {
  if (!unit || quantity === '' || Number(quantity) <= 0) return null;
  const n = Number(quantity);
  if (unit === 'week') return `${n} 週`;
  return `${n} 個月`;
}

/** 依關鍵字篩選 KOL（名稱、分類、標籤） */
function filterProfilesByKeyword(profiles: Profile[], keyword: string): Profile[] {
  const k = keyword.trim().toLowerCase();
  if (!k) return profiles;
  return profiles.filter(
    (p) =>
      p.name.toLowerCase().includes(k) ||
      (p.category && p.category.toLowerCase().includes(k)) ||
      (p.tags && p.tags.some((t) => t.toLowerCase().includes(k)))
  );
}

/** 選定 KOL 後帶入表單 */
function fillFormFromProfile(
  form: UseFormReturn<AddKolFormValues>,
  profile: Profile
) {
  form.setValue('profile_id', profile.id);
  form.setValue('name', profile.name);
  form.setValue('category', (profile.category as AddKolFormValues['category']) ?? '美妝');
  form.setValue('avatar_url', profile.avatar_url ?? '');
  form.setValue('ig_link', profile.platform_links?.instagram ?? '');
  form.setValue('ig_followers', (profile.fans_metrics?.instagram as number) ?? ('' as unknown as number));
  form.setValue('contact_email', profile.contact_info?.email ?? '');
  form.setValue('internal_note', profile.internal_note ?? '');
  form.setValue('bio', profile.bio ?? '');
}

export function AddKolToCampaignForm() {
  const router = useRouter();
  const params = useParams();
  const campaignId = params.id as string;
  const campaign = getClientCampaignById(campaignId);
  const { profiles } = useInternalData();
  const [kolSearch, setKolSearch] = useState('');
  const [showKolList, setShowKolList] = useState(false);

  const filteredProfiles = useMemo(
    () => filterProfilesByKeyword(profiles, kolSearch),
    [profiles, kolSearch]
  );

  const form = useForm<AddKolFormValues>({
    resolver: zodResolver(addKolFormSchema),
    defaultValues: {
      profile_id: '',
      name: '',
      category: '美妝',
      avatar_url: '',
      ig_link: '',
      ig_followers: '' as unknown as number,
      contact_email: '',
      internal_note: '',
      bio: '',
      cost_price: '',
      deliverable_items: [{ tag: 'IG Post', unit_price: 0, quantity: 1, is_gift: false }],
      package_description: '',
      authorization_scope: '',
      advertiser_authorization_unit: '',
      advertiser_authorization_quantity: '' as unknown as number,
      past_performance_views: '' as unknown as number,
      past_performance_reach: '' as unknown as number,
      estimated_reach: '' as unknown as number,
    },
  });

  const selectedProfileId = form.watch('profile_id');

  function computeQuotePrice(items: { unit_price: number; quantity: number; is_gift?: boolean }[]): number {
    return items.reduce((sum, i) => (i.is_gift ? sum : sum + i.unit_price * i.quantity), 0);
  }

  const handleFetchAvatar = () => {
    const igLink = form.getValues('ig_link');
    if (!igLink) {
      alert('請先填寫 IG 連結');
      return;
    }
    const url = getInstagramAvatarUrl(igLink);
    if (url) form.setValue('avatar_url', url);
  };

  const onSubmit = (values: AddKolFormValues) => {
    const parsed = values as unknown as z.infer<typeof addKolFormSchema>;
    let profileId: string;
    if (parsed.profile_id && String(parsed.profile_id).trim()) {
      profileId = parsed.profile_id;
    } else {
      const nameTrim = (parsed.name || '').trim();
      const matches = profiles.filter((p) => p.name.trim() === nameTrim);
      if (matches.length >= 1) {
        profileId = matches[0].id;
      } else {
        const igNum = typeof parsed.ig_followers === 'number' ? parsed.ig_followers : undefined;
        const newProfile = addProfile({
          name: nameTrim,
          avatar_url: parsed.avatar_url || null,
          category: parsed.category || '美妝',
          platform_links: parsed.ig_link ? { instagram: parsed.ig_link } : {},
          fans_metrics: igNum != null ? { instagram: igNum } : {},
          audience_data: {},
          contact_info: parsed.contact_email ? { email: parsed.contact_email } : {},
          status: 'active',
          internal_note: parsed.internal_note || null,
          bio: parsed.bio?.trim() || null,
        });
        profileId = newProfile.id;
      }
    }
    const quotePrice = computeQuotePrice(parsed.deliverable_items);
    const costPrice = typeof parsed.cost_price === 'number' ? parsed.cost_price : Math.max(0, Number(parsed.cost_price) || 0);
    const scopeRaw = parsed.authorization_scope;
    const scope: AuthorizationScope | undefined = scopeRaw && String(scopeRaw).trim() ? (scopeRaw as AuthorizationScope) : undefined;
    const unit = parsed.advertiser_authorization_unit === 'week' || parsed.advertiser_authorization_unit === 'month' ? parsed.advertiser_authorization_unit : '';
    const qty = parsed.advertiser_authorization_quantity;
    const authDuration = buildAuthorizationDuration(unit, qty === '' ? '' : Number(qty));
    const pastViews = parsed.past_performance_views === '' || parsed.past_performance_views === undefined ? undefined : Number(parsed.past_performance_views);
    const pastReach = parsed.past_performance_reach === '' || parsed.past_performance_reach === undefined ? undefined : Number(parsed.past_performance_reach);
    const estReach = parsed.estimated_reach === '' || parsed.estimated_reach === undefined ? undefined : Number(parsed.estimated_reach);
    addCollaboration({
      campaign_id: campaignId,
      profile_id: profileId,
      cost_price: costPrice,
      quote_price: quotePrice,
      status: 'pending',
      deliverable_tags: parsed.deliverable_items.map((i) => i.tag),
      deliverable_items: parsed.deliverable_items.map((i) => ({
        tag: i.tag,
        unit_price: i.unit_price,
        quantity: i.quantity,
        is_gift: i.is_gift ?? false,
      })),
      package_description: parsed.package_description || null,
      authorization_scope: scope,
      authorization_duration: authDuration || null,
      estimated_performance: null,
      past_performance_views: pastViews ?? null,
      past_performance_reach: pastReach ?? null,
      estimated_views: undefined,
      estimated_reach: estReach ?? null,
      reach_updated_at: estReach != null ? new Date().toISOString() : undefined,
      post_url: null,
    });
    router.push(`/internal/campaigns/${campaignId}`);
  };

  if (!campaign) {
    return <div className="container py-8">找不到此專案</div>;
  }

  return (
    <div className="container max-w-3xl py-8">
      <PageTitle
        name="新增合作人選"
        description={`專案：${campaign.name}。搜尋已建檔 KOL 並帶入資訊，或輸入名稱建立新 KOL。`}
      />
      <Card>
        <CardHeader>
          <CardTitle>新增合作人選 · {campaign.name}</CardTitle>
          <p className="text-sm text-muted-foreground">以關鍵字搜尋已建檔 KOL，選取後會自動帶入該 KOL 資訊；或輸入 KOL 名稱建立新 KOL。</p>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* 區塊一：KOL 選擇（可搜尋） */}
              <div className="space-y-2">
                <FormLabel>選擇已建檔 KOL</FormLabel>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="輸入名稱、分類或標籤搜尋..."
                    value={kolSearch}
                    onChange={(e) => {
                      setKolSearch(e.target.value);
                      setShowKolList(true);
                    }}
                    onFocus={() => setShowKolList(true)}
                    className="pl-9"
                  />
                  {showKolList && (
                    <>
                      <div
                        className="fixed inset-0 z-10"
                        role="button"
                        tabIndex={-1}
                        onClick={() => setShowKolList(false)}
                        onKeyDown={(e) => e.key === 'Escape' && setShowKolList(false)}
                        aria-label="關閉"
                      />
                      <div className="absolute top-full left-0 right-0 mt-1 border rounded-md bg-background shadow-lg max-h-60 overflow-auto z-20">
                        {filteredProfiles.length === 0 ? (
                          <p className="p-3 text-sm text-muted-foreground">無符合的 KOL，可於下方輸入 KOL 名稱建立新 KOL</p>
                        ) : (
                          filteredProfiles.slice(0, 50).map((p) => (
                            <button
                              key={p.id}
                              type="button"
                              className={`w-full flex items-center gap-3 p-3 text-left hover:bg-muted/80 border-b last:border-b-0 ${selectedProfileId === p.id ? 'bg-primary/10' : ''}`}
                              onClick={() => {
                                fillFormFromProfile(form, p);
                                setKolSearch(p.name);
                                setShowKolList(false);
                              }}
                            >
                              {p.avatar_url ? (
                                <img src={getAvatarDisplayUrl(p.avatar_url) ?? p.avatar_url} alt="" className="w-10 h-10 rounded-full object-cover" />
                              ) : (
                                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                                  <User className="w-5 h-5 text-muted-foreground" />
                                </div>
                              )}
                              <div>
                                <div className="font-medium">{p.name}</div>
                                <div className="text-xs text-muted-foreground">{p.category ?? '—'} {p.tags?.length ? `· ${p.tags.join(', ')}` : ''}</div>
                              </div>
                            </button>
                          ))
                        )}
                      </div>
                    </>
                  )}
                </div>
                <FormField
                  control={form.control}
                  name="profile_id"
                  render={({ field }) => <input type="hidden" {...field} />}
                />
              </div>

              {/* 區塊二：KOL 名稱（未選已建檔時必填） */}
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>KOL 名稱（未選擇已建檔時必填）</FormLabel>
                    <FormControl>
                      <Input placeholder="請輸入 KOL 名稱" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* 區塊三：選填 KOL 資料 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>分類</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value ?? ''}>
                        <FormControl>
                          <SelectTrigger><SelectValue placeholder="選填" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {['親子', '美妝', '3C', '生活', '美食', '知識'].map((c) => (
                            <SelectItem key={c} value={c}>{c}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
                <div className="flex gap-2 items-end">
                  <FormField
                    control={form.control}
                    name="ig_link"
                    render={({ field }) => (
                      <FormItem className="flex-1">
                        <FormLabel>IG 連結</FormLabel>
                        <FormControl>
                          <Input placeholder="https://instagram.com/..." {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <Button type="button" variant="secondary" onClick={handleFetchAvatar}>抓取頭像</Button>
                </div>
              </div>
              <FormField
                control={form.control}
                name="avatar_url"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>頭像網址</FormLabel>
                    <FormControl>
                      <Input placeholder="貼上頭像網址或由上方抓取" {...field} />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="ig_followers"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>IG 粉絲數</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        value={field.value === undefined || field.value === null || field.value === '' ? '' : field.value}
                        onChange={(e) => field.onChange(e.target.value === '' ? ('' as unknown as number) : Number(e.target.value))}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="contact_email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>聯絡 Email</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="選填" {...field} />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="internal_note"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>內部備註</FormLabel>
                    <FormControl>
                      <Textarea rows={2} {...field} />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="bio"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>人選介紹</FormLabel>
                    <FormControl>
                      <Textarea rows={2} placeholder="簡介、經歷等" {...field} />
                    </FormControl>
                  </FormItem>
                )}
              />

              <hr />

              {/* 區塊四：合作成本 */}
              <FormField
                control={form.control}
                name="cost_price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>內部成本（數字）*</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        placeholder="0"
                        value={field.value === undefined || field.value === null ? '' : String(field.value)}
                        onChange={(e) => field.onChange(e.target.value)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* 區塊五：專案組合（表格式） */}
              <DeliverableItemsTable form={form} />
              <FormField
                control={form.control}
                name="authorization_scope"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>授權範圍</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value ?? ''}>
                      <FormControl>
                        <SelectTrigger><SelectValue placeholder="單平台 / 雙平台" /></SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {AUTHORIZATION_SCOPES.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              <div className="flex flex-wrap items-end gap-2">
                <FormField
                  control={form.control}
                  name="advertiser_authorization_unit"
                  render={({ field }) => (
                    <FormItem className="w-28">
                      <FormLabel>廣告主授權</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value ?? ''}>
                        <FormControl>
                          <SelectTrigger><SelectValue placeholder="單位" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {AD_AUTH_UNITS.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="advertiser_authorization_quantity"
                  render={({ field }) => (
                    <FormItem className="w-24">
                      <FormLabel className="text-xs">數量</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min={0}
                          value={field.value === undefined || field.value === null || field.value === '' ? '' : field.value}
                          onChange={(e) => field.onChange(e.target.value === '' ? ('' as unknown as number) : Number(e.target.value))}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="package_description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>方案說明</FormLabel>
                    <FormControl>
                      <Textarea placeholder="例如：圖文雙平台+1限動" rows={2} {...field} />
                    </FormControl>
                  </FormItem>
                )}
              />
              <div className="flex gap-4 flex-wrap">
                <FormField
                  control={form.control}
                  name="past_performance_views"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>過往成效 · 平均觀看數</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min={0}
                          value={field.value === undefined || field.value === null || field.value === '' ? '' : field.value}
                          onChange={(e) => field.onChange(e.target.value === '' ? ('' as unknown as number) : Number(e.target.value))}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="past_performance_reach"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>過往成效 · 平均觸及</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min={0}
                          value={field.value === undefined || field.value === null || field.value === '' ? '' : field.value}
                          onChange={(e) => field.onChange(e.target.value === '' ? ('' as unknown as number) : Number(e.target.value))}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="estimated_reach"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>預估觸及</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min={0}
                          placeholder="預估觸及人數"
                          value={field.value === undefined || field.value === null || field.value === '' ? '' : field.value}
                          onChange={(e) => field.onChange(e.target.value === '' ? ('' as unknown as number) : Number(e.target.value))}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>

              <Button type="submit">加入此專案</Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}

/** 專案組合：表格式 UI，單一則價格 × 本次合作數量，合作報價為加總（不含贈送） */
function DeliverableItemsTable({ form }: { form: UseFormReturn<AddKolFormValues> }) {
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'deliverable_items',
  });
  const items = form.watch('deliverable_items') ?? [];
  const total = items.reduce((sum, i) => (i.is_gift ? sum : sum + i.unit_price * i.quantity), 0);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div>
          <FormLabel>專案組合 *</FormLabel>
          <p className="text-xs text-muted-foreground mt-0.5">合作報價以單一則價格 × 本次合作數量計算（贈送不計入）</p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => append({ tag: 'IG Post', unit_price: 0, quantity: 1, is_gift: false })}
        >
          <Plus className="w-4 h-4 mr-1" /> 新增一項
        </Button>
      </div>
      <div className="border rounded-md overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-muted/50 border-b">
              <th className="text-left p-2 font-medium w-28">項目</th>
              <th className="text-left p-2 font-medium w-24">單一則價格</th>
              <th className="text-left p-2 font-medium w-24">本次合作數量</th>
              <th className="text-left p-2 font-medium w-16">贈送</th>
              <th className="w-10" />
            </tr>
          </thead>
          <tbody>
            {fields.map((field, index) => (
              <tr key={field.id} className="border-b last:border-b-0">
                <td className="p-2">
                  <FormField
                    control={form.control}
                    name={`deliverable_items.${index}.tag`}
                    render={({ field: fd }) => (
                      <FormItem className="mb-0">
                        <Select onValueChange={fd.onChange} value={fd.value}>
                          <FormControl>
                            <SelectTrigger className="h-9"><SelectValue placeholder="項目" /></SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {DELIVERABLE_TAG_OPTIONS.map((opt) => (
                              <SelectItem key={opt.id} value={opt.id}>{opt.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </td>
                <td className="p-2">
                  <FormField
                    control={form.control}
                    name={`deliverable_items.${index}.unit_price`}
                    render={({ field: fd }) => (
                      <FormItem className="mb-0">
                        <FormControl>
                          <Input
                            type="number"
                            min={0}
                            className="h-9"
                            value={fd.value === undefined || fd.value === null ? '' : String(fd.value)}
                            onChange={(e) => fd.onChange(e.target.value === '' ? 0 : Number(e.target.value))}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </td>
                <td className="p-2">
                  <FormField
                    control={form.control}
                    name={`deliverable_items.${index}.quantity`}
                    render={({ field: fd }) => (
                      <FormItem className="mb-0">
                        <FormControl>
                          <Input
                            type="number"
                            min={0}
                            className="h-9"
                            value={fd.value === undefined || fd.value === null ? '' : String(fd.value)}
                            onChange={(e) => fd.onChange(e.target.value === '' ? 0 : Number(e.target.value))}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </td>
                <td className="p-2">
                  <FormField
                    control={form.control}
                    name={`deliverable_items.${index}.is_gift`}
                    render={({ field: fd }) => (
                      <FormItem className="mb-0 flex items-center">
                        <FormControl>
                          <Checkbox checked={!!fd.value} onCheckedChange={(v) => fd.onChange(!!v)} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </td>
                <td className="p-2">
                  <Button type="button" variant="ghost" size="icon" className="h-9 w-9" onClick={() => remove(index)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-muted-foreground">小計（單一則價格 × 本次合作數量，不含贈送）：NT$ {total.toLocaleString()}</p>
    </div>
  );
}
