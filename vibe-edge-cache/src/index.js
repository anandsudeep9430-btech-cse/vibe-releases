/**
 * Vibe Edge Cache — Optional Cloudflare Workers Caching Proxy
 * Shields upstream music & lyrics APIs from per-IP rate limits on shared college/office Wi-Fi.
 * Strictly allow-lists trusted public read-only music/lyrics hosts (zero open-proxy abuse).
 *
 * Deploy: npx wrangler deploy
 */
const ALLOWED_HOSTS = new Set([
  'www.jiosaavn.com',
  'saavn.sumit.co',
  'saavn.dev',
  'lrclib.net',
  'itunes.apple.com',
]);

function ttlForUrl(target, env) {
  const s = target.toLowerCase();
  if (s.includes('lrclib.net') || s.includes('lyrics.getlyrics')) {
    return parseInt(env.CACHE_TTL_LYRICS_SEC || '2592000', 10);
  }
  if (s.includes('gettrending') || s.includes('gethomepagedata') || s.includes('playlist.getdetails') || s.includes('itunes.apple.com')) {
    return parseInt(env.CACHE_TTL_CHARTS_SEC || '21600', 10);
  }
  return parseInt(env.CACHE_TTL_SEARCH_SEC || '900', 10);
}

export default {
  async fetch(request, env, ctx) {
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: {
          'Access-Control-Allow-Origin': env.ALLOWED_ORIGINS || '*',
          'Access-Control-Allow-Methods': 'GET, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, User-Agent',
        },
      });
    }

    if (request.method !== 'GET') {
      return new Response(JSON.stringify({ error: 'Method not allowed' }), {
        status: 405,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const reqUrl = new URL(request.url);
    const rawTarget = reqUrl.searchParams.get('target');
    if (!rawTarget) {
      return new Response(JSON.stringify({ ok: true, service: 'vibe-edge-cache' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    let target;
    try {
      target = new URL(rawTarget);
    } catch {
      return new Response(JSON.stringify({ error: 'Invalid target URL' }), { status: 400 });
    }

    if (target.protocol !== 'https:' || !ALLOWED_HOSTS.has(target.hostname)) {
      return new Response(JSON.stringify({ error: 'Host not allow-listed' }), { status: 403 });
    }

    const ttl = ttlForUrl(rawTarget, env);
    const cache = caches.default;
    const cacheKey = new Request(reqUrl.toString(), { method: 'GET' });
    const cached = await cache.match(cacheKey);
    if (cached) {
      const hit = new Response(cached.body, cached);
      hit.headers.set('X-Vibe-Cache', 'HIT');
      return hit;
    }

    const upstream = await fetch(target.toString(), {
      method: 'GET',
      headers: {
        'Accept': 'application/json, text/plain, */*',
        'User-Agent': request.headers.get('User-Agent') || 'Vibe/1.0 (+https://vibemusicplayer.github.io/)',
      },
      cf: { cacheEverything: true, cacheTtl: ttl },
    });

    const headers = new Headers(upstream.headers);
    headers.set('Access-Control-Allow-Origin', env.ALLOWED_ORIGINS || '*');
    headers.set('Cache-Control', `public, max-age=${ttl}, s-maxage=${ttl}`);
    headers.set('X-Vibe-Cache', 'MISS');

    const response = new Response(upstream.body, {
      status: upstream.status,
      headers,
    });

    if (upstream.ok) {
      ctx.waitUntil(cache.put(cacheKey, response.clone()));
    }
    return response;
  },
};
