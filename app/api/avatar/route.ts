/**
 * 頭像圖片代理：避免 Unavatar / IG CDN 因 CORS 或防熱連結導致破圖
 * GET /api/avatar?url=<encoded_image_url>
 * 僅允許 whitelist 網域，避免開放代理風險
 */

function isAllowedUrl(raw: string): boolean {
  try {
    const url = new URL(raw);
    const host = url.hostname.toLowerCase();
    if (host.endsWith('unavatar.io')) return true;
    if (host.includes('cdninstagram.com') || host.includes('fbcdn.net') || host.includes('scontent')) return true;
    return false;
  } catch {
    return false;
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const url = searchParams.get('url');
  if (!url) {
    return new Response('Missing url', { status: 400 });
  }
  let decoded: string;
  try {
    decoded = decodeURIComponent(url);
  } catch {
    return new Response('Invalid url', { status: 400 });
  }
  if (!decoded.startsWith('http://') && !decoded.startsWith('https://')) {
    return new Response('Invalid url', { status: 400 });
  }
  if (!isAllowedUrl(decoded)) {
    return new Response('URL not allowed', { status: 403 });
  }
  try {
    const res = await fetch(decoded, {
      headers: { 'User-Agent': 'KOL-Platform-Avatar-Proxy/1.0' },
      next: { revalidate: 86400 },
    });
    if (!res.ok) {
      return new Response(`Upstream error: ${res.status}`, { status: res.status });
    }
    const contentType = res.headers.get('content-type') || 'image/jpeg';
    const body = await res.arrayBuffer();
    return new Response(body, {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=86400',
      },
    });
  } catch (e) {
    console.error('Avatar proxy error:', e);
    return new Response('Failed to fetch image', { status: 502 });
  }
}
