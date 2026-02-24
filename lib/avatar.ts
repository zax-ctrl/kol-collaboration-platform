/**
 * 快速抓取 KOL 頭像（用於內容展示）
 * 從 Instagram 個人頁連結取得頭像 URL
 */

/** 從 IG 連結解析使用者名稱 */
export function parseInstagramUsername(url: string): string | null {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  const patterns = [
    /instagram\.com\/([^/?]+)/i,
    /instagr\.am\/([^/?]+)/i,
  ];
  for (const re of patterns) {
    const m = trimmed.match(re);
    if (m?.[1] && m[1] !== 'p' && m[1] !== 'reel' && m[1] !== 'stories') return m[1];
  }
  return null;
}

/**
 * 取得 Instagram 頭像 URL（使用 Unavatar 公開服務）
 * 用於快速帶入 KOL 頭像，供展示使用
 */
export function getInstagramAvatarUrl(profileUrlOrUsername: string): string {
  const username = parseInstagramUsername(profileUrlOrUsername) || profileUrlOrUsername.replace(/^@/, '').trim();
  if (!username) return '';
  return `https://unavatar.io/instagram/${encodeURIComponent(username)}`;
}

/** 需走代理的網域（避免破圖） */
const PROXY_DOMAINS = ['unavatar.io', 'unavatar.io/', 'cdninstagram.com', 'fbcdn.net'];

/**
 * 取得頭像顯示用 URL：Unavatar / 部分 CDN 改走本站 API 代理，避免 CORS／防熱連結破圖
 */
export function getAvatarDisplayUrl(avatarUrl: string | null | undefined): string | null {
  if (!avatarUrl || typeof avatarUrl !== 'string') return null;
  const trimmed = avatarUrl.trim();
  if (!trimmed) return null;
  const useProxy = PROXY_DOMAINS.some((d) => trimmed.includes(d));
  if (useProxy) return `/api/avatar?url=${encodeURIComponent(trimmed)}`;
  return trimmed;
}
