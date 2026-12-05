
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const ADMIN_ROLES = ["super_admin", "admin"];

export async function requireAdmin() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: roles, error: roleError } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .in("role", ADMIN_ROLES);

  if (roleError || !roles || roles.length === 0) {
    redirect("/dashboard");
  }

  const isSuperAdmin = roles.some(
    (item) => item.role === "super_admin"
  );

  return {
    user,
    roles: roles.map((item) => item.role),
    isSuperAdmin,
  };
}
