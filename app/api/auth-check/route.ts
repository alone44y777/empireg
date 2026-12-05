
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({
      loggedIn: false,
      error: authError?.message || "No server session",
    });
  }

  const { data: roles, error: roleError } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id);

  return NextResponse.json({
    loggedIn: true,
    email: user.email,
    roles,
    roleError: roleError?.message || null,
  });
      }
