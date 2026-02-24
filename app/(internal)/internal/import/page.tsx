'use client';

import { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { addProfile } from '@/lib/data/client-store';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Upload, FileSpreadsheet } from 'lucide-react';

const CATEGORIES = ['親子', '美妝', '3C', '生活', '美食', '知識'] as const;

function parseCSVSimple(text: string): string[][] {
  return text.split(/\r?\n/).map((line) => line.split(/[,;\t]/).map((c) => c.replace(/^"|"$/g, '').trim()));
}

export default function InternalImportPage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<{ added: number; errors: string[] } | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    setFile(f || null);
    setResult(null);
  }, []);

  const handleUpload = useCallback(() => {
    if (!file) return;
    setLoading(true);
    setResult(null);
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result);
        const rows = parseCSVSimple(text).filter((row) => row.some((c) => c.length > 0));
        if (rows.length < 2) {
          setResult({ added: 0, errors: ['CSV 至少需要標題列與一筆資料'] });
          setLoading(false);
          return;
        }
        const headers = rows[0].map((h) => h.toLowerCase().replace(/\s/g, '_'));
        const nameIdx = headers.indexOf('name') >= 0 ? headers.indexOf('name') : headers.indexOf('姓名');
        const categoryIdx = headers.indexOf('category') >= 0 ? headers.indexOf('category') : headers.indexOf('分類');
        if (nameIdx < 0 || categoryIdx < 0) {
          setResult({ added: 0, errors: ['CSV 需包含 name（或 姓名）、category（或 分類）欄位'] });
          setLoading(false);
          return;
        }
        const igLinkIdx = headers.indexOf('ig_link') >= 0 ? headers.indexOf('ig_link') : headers.findIndex((h) => h.includes('ig') && h.includes('link'));
        const igFollowersIdx = headers.indexOf('ig_followers') >= 0 ? headers.indexOf('ig_followers') : headers.findIndex((h) => h.includes('粉絲'));
        const engagementIdx = headers.indexOf('engagement_rate') >= 0 ? headers.indexOf('engagement_rate') : headers.findIndex((h) => h.includes('互動'));
        const bioIdx = headers.indexOf('bio') >= 0 ? headers.indexOf('bio') : headers.findIndex((h) => h === '介紹' || h === '人選介紹');
        const avatarIdx = headers.indexOf('avatar_url') >= 0 ? headers.indexOf('avatar_url') : headers.findIndex((h) => h.includes('頭像'));

        const errors: string[] = [];
        let added = 0;
        for (let i = 1; i < rows.length; i++) {
          const row = rows[i];
          const name = (row[nameIdx] || '').trim();
          const categoryRaw = (row[categoryIdx] || '').trim();
          if (!name) {
            errors.push(`第 ${i + 1} 列：缺少姓名`);
            continue;
          }
          const category = CATEGORIES.includes(categoryRaw as any) ? categoryRaw : '美妝';
          const igLink = igLinkIdx >= 0 ? (row[igLinkIdx] || '').trim() : '';
          const igFollowers = igFollowersIdx >= 0 ? parseInt(row[igFollowersIdx] || '0', 10) : undefined;
          const engagementRate = engagementIdx >= 0 ? parseFloat(row[engagementIdx] || '0') : undefined;
          const bio = bioIdx >= 0 ? (row[bioIdx] || '').trim() || null : null;
          const avatarUrl = avatarIdx >= 0 ? (row[avatarIdx] || '').trim() || null : null;

          try {
            addProfile({
              name,
              category,
              avatar_url: avatarUrl || null,
              platform_links: igLink ? { instagram: igLink } : {},
              fans_metrics: igFollowers != null && !Number.isNaN(igFollowers) ? { instagram: igFollowers } : {},
              engagement_metrics:
                engagementRate != null && !Number.isNaN(engagementRate)
                  ? { instagram: { engagement_rate: engagementRate } }
                  : undefined,
              audience_data: {},
              contact_info: {},
              status: 'active',
              internal_note: null,
              bio: bio || null,
            });
            added++;
          } catch (e) {
            errors.push(`第 ${i + 1} 列 (${name})：${String(e)}`);
          }
        }
        setResult({ added, errors });
      } catch (e) {
        setResult({ added: 0, errors: [`解析失敗：${String(e)}`] });
      }
      setLoading(false);
    };
    reader.readAsText(file, 'UTF-8');
  }, [file]);

  return (
    <div className="container max-w-2xl mx-auto px-4 py-8">
      <div className="flex items-center gap-2 mb-6">
        <Link href="/internal">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <h1 className="text-2xl font-bold">資料匯入</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5" />
            CSV 上傳
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            上傳 CSV 可一次新增多筆 KOL。第一列為標題，建議欄位：name（姓名）、category（分類）、ig_link、ig_followers、engagement_rate、bio、avatar_url。
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2 items-center">
            <input
              type="file"
              accept=".csv,.txt"
              onChange={handleFileChange}
              className="text-sm file:mr-2 file:py-2 file:px-4 file:rounded file:border-0 file:bg-primary file:text-primary-foreground"
            />
            <Button onClick={handleUpload} disabled={!file || loading} className="gap-2">
              <Upload className="w-4 h-4" />
              {loading ? '處理中…' : '匯入'}
            </Button>
          </div>
          {result && (
            <div className="rounded-lg border p-4 space-y-2">
              <p className="font-medium text-green-600">成功新增 {result.added} 筆 KOL</p>
              {result.errors.length > 0 && (
                <div className="text-sm text-amber-700">
                  <p className="font-medium">以下列無法匯入：</p>
                  <ul className="list-disc pl-4 mt-1">
                    {result.errors.slice(0, 10).map((err, i) => (
                      <li key={i}>{err}</li>
                    ))}
                    {result.errors.length > 10 && <li>…共 {result.errors.length} 筆錯誤</li>}
                  </ul>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <p className="mt-6 text-sm text-muted-foreground">
        若要從 Google 試算表匯入，請先將表單「下載為 CSV」後上傳。完整說明請見專案根目錄 <code className="bg-muted px-1 rounded">DATA_IMPORT.md</code>。
      </p>
    </div>
  );
}
