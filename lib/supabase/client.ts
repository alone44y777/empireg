
import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

  const customFetch: typeof fetch = async (input, init) => {
    const request = new Request(input, init);
    const url = new URL(request.url);
    const supabaseOrigin = new URL(supabaseUrl).origin;

    if (
      url.origin === supabaseOrigin &&
      url.pathname.startsWith("/auth/v1/")
    ) {
      const proxyPath = url.pathname.replace(
        "/auth/v1",
        "/api/supabase-auth"
      );

      const proxyUrl = new URL(
        `${proxyPath}${url.search}`,
        window.location.origin
      );

      return fetch(new Request(proxyUrl, request));
    }

    return fetch(request);
  };

  return createBrowserClient(supabaseUrl, supabaseKey, {
    global: {
      fetch: customFetch,
    },
  });
}
