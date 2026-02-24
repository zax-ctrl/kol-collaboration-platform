'use client';

/**
 * 各頁面頂部顯示的頁面名稱與說明，方便與需求對應統一。
 * 使用方式：<PageTitle name="專案管理列表" description="管理所有專案並取得客戶連結" />
 */
export function PageTitle({
  name,
  description,
}: {
  name: string;
  description?: string;
}) {
  return (
    <div className="mb-6">
      <h1 className="text-2xl font-bold tracking-tight">{name}</h1>
      {description && (
        <p className="text-sm text-muted-foreground mt-1">{description}</p>
      )}
    </div>
  );
}
