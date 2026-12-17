export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/^\/+/, "");

    if (!path) {
      return new Response("Worker is ready for itsraju004/comics", {
        status: 200,
      });
    }

    const githubRawUrl = `https://raw.githubusercontent.com/itsraju004/comics/main/${path}`;
    const cache = caches.default;
    const cacheKey = new Request(url.toString(), request);

    const cachedResponse = await cache.match(cacheKey);
    if (cachedResponse) {
      return cachedResponse;
    }

    const originRes = await fetch(githubRawUrl);
    if (!originRes.ok) {
      return new Response("PDF not found", { status: originRes.status });
    }

    const headers = new Headers(originRes.headers);
    headers.set("Content-Type", "application/pdf");
    headers.set("Access-Control-Allow-Origin", "*");
    headers.set("Cache-Control", "public, max-age=86400");

    const response = new Response(originRes.body, {
      status: 200,
      headers,
    });

    ctx.waitUntil(cache.put(cacheKey, response.clone()));
    return response;
  },
};
