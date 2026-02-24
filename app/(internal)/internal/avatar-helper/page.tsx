'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

/**
 * 書籤小工具：在 Instagram 個人頁執行後，可複製該帳號頭像網址
 * 因 IG 會阻擋第三方爬蟲，改由「使用者在 IG 頁面執行小工具」取得，不違反同源與實務限制
 */
const BOOKMARKLET_CODE = `javascript:(function(){var m=document.querySelector('meta[property="og:image"]');var u=m&&m.content?m.content:(function(){var imgs=document.querySelectorAll('header img, img[style*="border-radius"]');for(var i=0;i<imgs.length;i++){var s=imgs[i].src||imgs[i].getAttribute('data-src');if(s&&s.indexOf('cdninstagram')!==-1)return s;}return null;})();if(u){navigator.clipboard.writeText(u).then(function(){alert('頭像網址已複製到剪貼簿');}).catch(function(){prompt('請手動複製以下網址：',u);});}else{alert('無法取得頭像，請確認在 Instagram 個人主頁（網址為 instagram.com/使用者名稱）');})();`;

export default function AvatarHelperPage() {
  return (
    <div className="container max-w-2xl py-8">
      <Link href="/internal/kol/new">
        <Button variant="ghost" className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          返回新增 KOL
        </Button>
      </Link>

      <Card>
        <CardHeader>
          <CardTitle>從 IG 取得頭像網址（書籤小工具）</CardTitle>
          <p className="text-sm text-muted-foreground">
            因 Instagram 會阻擋第三方抓取，改由「你在 IG 個人頁執行小工具」複製頭像網址，再貼回表單。
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="font-semibold mb-2">步驟一：加入書籤列</h3>
            <p className="text-sm text-muted-foreground mb-2">
              將下面按鈕拖曳到瀏覽器的「書籤列」；或右鍵 → 加入書籤。
            </p>
            <a
              href={BOOKMARKLET_CODE}
              className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              複製頭像網址
            </a>
          </div>

          <div>
            <h3 className="font-semibold mb-2">步驟二：在 IG 個人頁執行</h3>
            <ol className="list-decimal list-inside text-sm text-muted-foreground space-y-1">
              <li>開新分頁，前往該 KOL 的 Instagram 個人主頁（網址為 instagram.com/使用者名稱）</li>
              <li>點一下書籤列上的「複製頭像網址」</li>
              <li>若成功，會出現「頭像網址已複製到剪貼簿」；若失敗，請確認是在「個人主頁」而非貼文頁</li>
            </ol>
          </div>

          <div>
            <h3 className="font-semibold mb-2">步驟三：貼回表單</h3>
            <p className="text-sm text-muted-foreground">
              回到「新增 KOL」表單，在頭像網址區塊按「貼上頭像網址」，或直接在欄位中 Ctrl+V（Mac：Cmd+V）貼上。
            </p>
          </div>

          <p className="text-xs text-muted-foreground border-t pt-4">
            此方式在你的瀏覽器內執行，不經過我們伺服器，也不對 IG 做爬蟲，僅讀取你已開啟的頁面內容。
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
