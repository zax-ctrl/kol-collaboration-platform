'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { DollarSign, Package } from 'lucide-react';
import type { DeliverableItem } from '@/types/database';

interface QuoteDisplayProps {
  quotePrice: number | null | undefined;
  deliverableTags: string[];
  deliverableItems?: DeliverableItem[] | null;
  packageDescription?: string | null;
  advertiserAuthorization?: boolean;
  authorizationScope?: string | null;
  authorizationDuration?: string | null;
}

const SCOPE_LABELS: Record<string, string> = {
  single_ig: '單平台',
  single_fb: '單平台',
  single_yt: '單平台',
  dual: '雙平台',
};

/**
 * 外部報價顯示元件
 * 大字體顯示金額，並顯示包含的項目（明細或標籤）、授權資訊
 */
export function QuoteDisplay({
  quotePrice,
  deliverableTags,
  deliverableItems,
  packageDescription,
  advertiserAuthorization,
  authorizationScope,
  authorizationDuration,
}: QuoteDisplayProps) {
  if (quotePrice === null || quotePrice === undefined) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="w-5 h-5" />
            報價資訊
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-lg text-muted-foreground">請洽詢</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <DollarSign className="w-5 h-5" />
          建議報價
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-center py-4">
          <div className="text-5xl font-bold text-primary mb-2">
            NT$ {quotePrice.toLocaleString()}
          </div>
          <p className="text-sm text-muted-foreground">含稅報價</p>
        </div>

        <div className="pt-4 border-t">
          <div className="flex items-center gap-2 mb-3">
            <Package className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm font-semibold">專案組合（單一則價格 × 本次合作數量）</span>
          </div>
          {deliverableItems && deliverableItems.length > 0 ? (
            <>
              <div className="rounded-md border overflow-hidden text-sm">
                <table className="w-full">
                  <thead>
                    <tr className="bg-muted/50 border-b">
                      <th className="text-left p-2 font-medium">項目</th>
                      <th className="text-right p-2 font-medium">單一則價格</th>
                      <th className="text-center p-2 font-medium">本次合作數量</th>
                      <th className="text-right p-2 font-medium">小計</th>
                    </tr>
                  </thead>
                  <tbody>
                    {deliverableItems.map((item, i) => (
                      <tr key={i} className="border-b last:border-b-0">
                        <td className="p-2">
                          {item.tag}
                          {item.is_gift && <Badge variant="secondary" className="ml-1 text-xs">贈送</Badge>}
                        </td>
                        <td className="p-2 text-right tabular-nums">
                          {item.is_gift ? '—' : `NT$ ${item.unit_price.toLocaleString()}`}
                        </td>
                        <td className="p-2 text-center tabular-nums">{item.quantity}</td>
                        <td className="p-2 text-right tabular-nums">
                          {!item.is_gift ? `NT$ ${(item.unit_price * item.quantity).toLocaleString()}` : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                本次合作數量：共 {deliverableItems.reduce((sum, i) => sum + i.quantity, 0)} 則
              </p>
            </>
          ) : (
            <div className="flex flex-wrap gap-2">
              {deliverableTags.map((tag) => (
                <Badge key={tag} variant="outline">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
          {packageDescription && (
            <p className="text-sm text-muted-foreground mt-3">
              {packageDescription}
            </p>
          )}
          {(advertiserAuthorization || authorizationScope || authorizationDuration) && (
            <div className="mt-3 pt-3 border-t text-sm text-muted-foreground space-y-0.5">
              {advertiserAuthorization && <p>廣告主授權</p>}
              {authorizationScope && <p>授權範圍：{SCOPE_LABELS[authorizationScope] ?? authorizationScope}</p>}
              {authorizationDuration && <p>授權時間：{authorizationDuration}</p>}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
