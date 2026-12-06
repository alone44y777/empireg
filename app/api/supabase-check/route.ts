// Latest deployment test
export async function GET() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (!supabaseUrl) {
    return Response.json(
      { reachable: false, message: "Supabase URL missing" },
      { status: 500 }
    );
  }

  try {
    const response = await fetch(
      `${supabaseUrl}/auth/v1/health`,
      { cache: "no-store" }
    );

    return Response.json({
      reachable: true,
      upstreamStatus: response.status,
      message: "Vercel can reach Supabase",
    });
  } catch {
    return Response.json(
      {
        reachable: false,
        message: "Vercel cannot reach Supabase",
      },
      { status: 502 }
    );
  }
}
