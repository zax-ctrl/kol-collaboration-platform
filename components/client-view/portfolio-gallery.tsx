'use client';

import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ExternalLink, X } from 'lucide-react';

interface PortfolioGalleryProps {
  portfolioUrls?: string[];
  postUrl?: string | null;
}

/**
 * 作品集畫廊元件
 * 顯示風格參考與過往作品縮圖
 */
export function PortfolioGallery({
  portfolioUrls = [],
  postUrl,
}: PortfolioGalleryProps) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const allUrls = postUrl ? [postUrl, ...portfolioUrls] : portfolioUrls;

  if (allUrls.length === 0) {
    return (
      <div className="text-sm text-muted-foreground text-center py-4">
        暫無作品參考
      </div>
    );
  }

  // 從 Instagram URL 提取圖片預覽
  const getImageUrl = (url: string) => {
    // 簡化處理：實際應該使用 Instagram API 或 OEmbed
    // 這裡先返回一個佔位符
    return `https://via.placeholder.com/300x300?text=${encodeURIComponent(url)}`;
  };

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {allUrls.map((url, index) => (
          <Card
            key={index}
            className="cursor-pointer hover:shadow-lg transition-shadow overflow-hidden"
            onClick={() => setSelectedImage(url)}
          >
            <CardContent className="p-0">
              <div className="relative aspect-square">
                <img
                  src={getImageUrl(url)}
                  alt={`作品 ${index + 1}`}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    // 如果圖片載入失敗，顯示預設圖片
                    (e.target as HTMLImageElement).src =
                      'https://via.placeholder.com/300x300?text=作品預覽';
                  }}
                />
                <div className="absolute inset-0 bg-black/0 hover:bg-black/10 transition-colors flex items-center justify-center">
                  <ExternalLink className="w-6 h-6 text-white opacity-0 hover:opacity-100 transition-opacity" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 圖片預覽 Modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedImage(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh]">
            <Button
              variant="ghost"
              size="icon"
              className="absolute -top-12 right-0 text-white hover:bg-white/20"
              onClick={() => setSelectedImage(null)}
            >
              <X className="w-6 h-6" />
            </Button>
            <img
              src={getImageUrl(selectedImage)}
              alt="作品預覽"
              className="max-w-full max-h-[90vh] object-contain rounded-lg"
            />
            <div className="mt-4 text-center">
              <a
                href={selectedImage}
                target="_blank"
                rel="noopener noreferrer"
                className="text-white hover:underline flex items-center justify-center gap-2"
              >
                在新視窗開啟 <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
