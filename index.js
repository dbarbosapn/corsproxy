/**
 * Simple CORS Proxy for Cloudflare Workers
 * Allows cross-origin requests to any URL with proper CORS headers
 */

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // Handle preflight OPTIONS requests
    if (request.method === "OPTIONS") {
      return handleOptions(request);
    }

    // Extract target URL from query parameter or path
    let targetUrl;

    // Method 1: Use query parameter ?url=...
    const urlParam = url.searchParams.get("url");
    if (urlParam) {
      try {
        targetUrl = new URL(urlParam);
      } catch (e) {
        return new Response("Invalid URL parameter", { status: 400 });
      }
    } else {
      return new Response("Invalid request", { status: 400 });
    }

    // Create new request to target URL
    const modifiedRequest = new Request(targetUrl.toString(), {
      method: request.method,
      headers: request.headers,
      body: request.body,
    });

    try {
      // Fetch from target URL
      const response = await fetch(modifiedRequest);

      // Create new response with CORS headers
      const modifiedResponse = new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers: {
          ...response.headers,
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
          "Access-Control-Allow-Headers": "*",
          "Access-Control-Max-Age": "86400",
        },
      });

      return modifiedResponse;
    } catch (error) {
      return new Response(`Error fetching URL: ${error.message}`, {
        status: 500,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Content-Type": "text/plain",
        },
      });
    }
  },
};

/**
 * Handle CORS preflight OPTIONS requests
 */
function handleOptions(request) {
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
      "Access-Control-Allow-Headers":
        request.headers.get("Access-Control-Request-Headers") || "*",
      "Access-Control-Max-Age": "86400",
    },
  });
}
