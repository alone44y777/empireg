
import { NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ path: string[] }>;
};

async function proxyAuth(
  request: NextRequest,
  context: RouteContext
) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const apiKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !apiKey) {
    return Response.json(
      { error: "Supabase environment variables are missing." },
      { status: 500 }
    );
  }

  try {
    const { path } = await context.params;

    if (
      !Array.isArray(path) ||
      path.length === 0 ||
      path.some((part) => !part || part === "." || part === "..")
    ) {
      return Response.json(
        { error: "Invalid Auth path." },
        { status: 400 }
      );
    }

    const authPath = path.map(encodeURIComponent).join("/");
    const targetUrl = new URL(
      `/auth/v1/${authPath}${request.nextUrl.search}`,
      supabaseUrl
    );

    const headers = new Headers();

    const allowedHeaders = [
      "apikey",
      "authorization",
      "content-type",
      "accept",
      "x-client-info",
      "x-supabase-api-version",
      "prefer",
    ];

    for (const name of allowedHeaders) {
      const value = request.headers.get(name);

      if (value) {
        headers.set(name, value);
      }
    }

    headers.set("apikey", apiKey);

    const method = request.method;
    const body =
      method === "GET" || method === "HEAD"
        ? undefined
        : await request.arrayBuffer();

    const upstream = await fetch(targetUrl, {
      method,
      headers,
      body,
      cache: "no-store",
      redirect: "manual",
    });

    const responseHeaders = new Headers();

    const responseHeaderNames = [
      "content-type",
      "cache-control",
      "location",
      "retry-after",
      "www-authenticate",
    ];

    for (const name of responseHeaderNames) {
      const value = upstream.headers.get(name);

      if (value) {
        responseHeaders.set(name, value);
      }
    }

    responseHeaders.set("cache-control", "no-store");

    return new Response(
      method === "HEAD" ? null : upstream.body,
      {
        status: upstream.status,
        headers: responseHeaders,
      }
    );
  } catch (error) {
    console.error("Supabase Auth proxy error:", error);

    return Response.json(
      { error: "Unable to connect to Supabase Auth." },
      { status: 502 }
    );
  }
}

export async function GET(request: NextRequest, context: RouteContext) {
  return proxyAuth(request, context);
}

export async function POST(request: NextRequest, context: RouteContext) {
  return proxyAuth(request, context);
}

export async function PUT(request: NextRequest, context: RouteContext) {
  return proxyAuth(request, context);
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  return proxyAuth(request, context);
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  return proxyAuth(request, context);
}

export async function HEAD(request: NextRequest, context: RouteContext) {
  return proxyAuth(request, context);
    }
    
