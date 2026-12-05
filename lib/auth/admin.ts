
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const ADMIN_ROLES = ["super_admin", "admin"] as const;

export async function requireAdmin() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login?next=/admin");
  }

  const { data: roleData, error: roleError } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id);

  if (roleError) {
    console.error("Admin role lookup failed:", {
      userId: user.id,
      message: roleError.message,
      code: roleError.code,
    });

    throw new Error(
      "Unable to verify admin permissions. Please check user_roles access."
    );
  }

  const roles = (roleData || [])
    .map((item) => item.role)
    .filter((role): role is string =>
      ADMIN_ROLES.includes(role as (typeof ADMIN_ROLES)[number])
    );

  if (roles.length === 0) {
    redirect("/dashboard");
  }

  const isSuperAdmin = roles.includes("super_admin");

  return {
    user,
    roles,
    isSuperAdmin,
  };
}
