'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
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
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { addCampaign } from '@/lib/data/client-store';
import type { CollaborationType } from '@/types/database';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

const COLLABORATION_TYPES: { value: CollaborationType; label: string }[] = [
  { value: '品牌代言', label: '品牌代言' },
  { value: '單次業配', label: '單次業配' },
  { value: '長期合作', label: '長期合作' },
  { value: '直播', label: '直播' },
  { value: '活動出席', label: '活動出席' },
  { value: '內容授權', label: '內容授權' },
  { value: '其他', label: '其他' },
];

const schema = z.object({
  name: z.string().min(2, '專案名稱至少 2 字元'),
  client_name: z.string().min(2, '客戶名稱至少 2 字元'),
  total_budget: z.number().min(0, '預算不可為負'),
  brand: z.string().optional(),
  collaboration_type: z
    .enum(['品牌代言', '單次業配', '長期合作', '直播', '活動出席', '內容授權', '其他', ''] as const)
    .optional(),
});

type FormValues = z.infer<typeof schema>;

export default function NewCampaignPage() {
  const router = useRouter();
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      client_name: '',
      total_budget: 0,
      brand: '',
      collaboration_type: undefined,
    },
  });

  const onSubmit = (values: FormValues) => {
    const raw = values.collaboration_type;
    const type: CollaborationType | undefined =
      raw && String(raw).trim() ? (raw as CollaborationType) : undefined;
    const campaign = addCampaign({
      name: values.name,
      client_name: values.client_name,
      total_budget: values.total_budget,
      brand: values.brand?.trim() || undefined,
      collaboration_type: type,
    });
    router.push(`/internal/campaigns/${campaign.id}`);
  };

  return (
    <div className="container max-w-xl mx-auto px-4 py-8">
      <div className="flex items-center gap-2 mb-6">
        <Link href="/internal/campaigns">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <h1 className="text-2xl font-bold">新增專案</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>建立新專案</CardTitle>
          <p className="text-sm text-muted-foreground">
            建立後可在此專案下新增合作人選（KOL），並以單價 × 數量管理報價。
          </p>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>專案名稱 *</FormLabel>
                    <FormControl>
                      <Input placeholder="例：2024 Q1 美妝品牌曝光" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="client_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>客戶名稱 *</FormLabel>
                    <FormControl>
                      <Input placeholder="例：美美股份有限公司" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="total_budget"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>專案預算 (NT$) *</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        {...field}
                        onChange={(e) => field.onChange(Number(e.target.value) || 0)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="brand"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>品牌（選填）</FormLabel>
                    <FormControl>
                      <Input placeholder="可與客戶名稱相同或更細分" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="collaboration_type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>合作類型（選填）</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value ?? ''}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="請選擇" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {COLLABORATION_TYPES.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex gap-2 pt-2">
                <Button type="submit">建立專案</Button>
                <Link href="/internal/campaigns">
                  <Button type="button" variant="outline">取消</Button>
                </Link>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
