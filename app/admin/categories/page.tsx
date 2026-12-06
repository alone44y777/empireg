
import Link from "next/link";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Layers, Plus, ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/auth/admin";
import DeleteCategoryButton from "./delete-category-button";

export const metadata = {
  title: "Manage Categories | NexGen Community",
  robots: { index: false, follow: false },
};

function clean(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

function makeSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

async function notifyCategoryChange(title: string, message: string) {
  try {
    const adminClient = createAdminClient();

    const { data: users, error } = await adminClient
      .from("profiles")
      .select("id");

    if (error || !users?.length) return false;

    for (let i = 0; i < users.length; i += 500) {
      const batch = users.slice(i, i + 500).map((user) => ({
        user_id: user.id,
        title,
        message,
      }));

      const { error: insertError } = await adminClient
        .from("notifications")
        .insert(batch);

      if (insertError) return false;
    }

    return true;
  } catch {
    return false;
  }
}

async function createCategory(formData: FormData) {
  "use server";

  await requireAdmin();
  const supabase = await createClient();

  const name = clean(formData.get("name"));
  const description = clean(formData.get("description"));
  const slug = makeSlug(clean(formData.get("slug")) || name);

  if (!name || !slug) {
    redirect("/admin/categories?message=Name%20and%20slug%20are%20required");
  }

  const { error } = await supabase.from("categories").insert({
    name,
    slug,
    description: description || null,
    is_active: true,
  });

  if (error) {
    redirect("/admin/categories?message=Could%20not%20add%20category");
  }

  await notifyCategoryChange(
    "New Category Added",
    `A new category "${name}" has been added to NexGen Community.`
  );

  revalidatePath("/admin/categories");
  revalidatePath("/categories");
  revalidatePath("/dashboard/notifications");

  redirect("/admin/categories?message=Category%20added");
}

async function updateCategory(formData: FormData) {
  "use server";

  await requireAdmin();
  const supabase = await createClient();

  const id = clean(formData.get("id"));
  const name = clean(formData.get("name"));
  const description = clean(formData.get("description"));
  const slug = makeSlug(clean(formData.get("slug")) || name);

  if (!id || !name || !slug) {
    redirect("/admin/categories?message=Invalid%20category%20details");
  }

  const { error } = await supabase
    .from("categories")
    .update({
      name,
      slug,
      description: description || null,
    })
    .eq("id", id);

  if (error) {
    redirect("/admin/categories?message=Could%20not%20update%20category");
  }

  await notifyCategoryChange(
    "Category Updated",
    `The category "${name}" has been updated.`
  );

  revalidatePath("/admin/categories");
  revalidatePath("/categories");
  revalidatePath("/dashboard/notifications");

  redirect("/admin/categories?message=Category%20updated");
}

async function toggleCategory(formData: FormData) {
  "use server";

  await requireAdmin();
  const supabase = await createClient();

  const id = clean(formData.get("id"));
  const active = clean(formData.get("active")) === "true";

  if (!id) {
    redirect("/admin/categories?message=Invalid%20category");
  }

  const { error } = await supabase
    .from("categories")
    .update({ is_active: !active })
    .eq("id", id);

  if (error) {
    redirect("/admin/categories?message=Could%20not%20change%20status");
  }

  await notifyCategoryChange(
    active ? "Category Hidden" : "Category Activated",
    active
      ? "A category has been hidden by the administration."
      : "A category has been activated and is now available."
  );

  revalidatePath("/admin/categories");
  revalidatePath("/categories");
  revalidatePath("/dashboard/notifications");

  redirect("/admin/categories?message=Status%20updated");
}

async function deleteCategory(formData: FormData) {
  "use server";

  await requireAdmin();
  const supabase = await createClient();

  const id = clean(formData.get("id"));

  if (!id) {
    redirect("/admin/categories?message=Invalid%20category");
  }

  const { count, error: checkError } = await supabase
    .from("listings")
    .select("id", { count: "exact", head: true })
    .eq("category_id", id);

  if (checkError) {
    redirect("/admin/categories?message=Could%20not%20check%20category%20listings");
  }

  if ((count ?? 0) > 0) {
    redirect("/admin/categories?message=Category%20has%20listings.%20Hide%20it%20instead");
  }

  const { error } = await supabase
    .from("categories")
    .delete()
    .eq("id", id);

  if (error) {
    redirect("/admin/categories?message=Could%20not%20delete%20category");
  }

  await notifyCategoryChange(
    "Category Deleted",
    "A category has been removed from NexGen Community."
  );

  revalidatePath("/admin/categories");
  revalidatePath("/categories");
  revalidatePath("/dashboard/notifications");

  redirect("/admin/categories?message=Category%20deleted");
}

export default async function AdminCategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ message?: string }>;
}) {
  await requireAdmin();

  const { message } = await searchParams;
  const supabase = await createClient();

  const { data: categories, error } = await supabase
    .from("categories")
    .select("id, name, slug, description, is_active, created_at")
    .order("name", { ascending: true });

  return (
    <main className="min-h-screen bg-[#080b14] px-4 py-8 text-white sm:px-8">
      <div className="mx-auto max-w-5xl">

        <Link
          href="/admin"
          className="mb-8 inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white"
        >
          <ArrowLeft size={17} /> Back to Admin
        </Link>

        <div className="mb-8 flex items-center gap-3">
          <div className="rounded-xl bg-purple-500/15 p-3 text-purple-300">
            <Layers size={25} />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Category Management</h1>
            <p className="text-sm text-gray-400">
              Manage your platform categories
            </p>
          </div>
        </div>

        {message && (
          <div className="mb-6 rounded-xl border border-purple-500/30 bg-purple-500/10 p-4 text-sm text-purple-200">
            {message}
          </div>
        )}

        <section className="mb-8 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <h2 className="mb-5 flex items-center gap-2 text-lg font-semibold">
            <Plus size={20} className="text-purple-400" />
            Add New Category
          </h2>

          <form action={createCategory} className="space-y-4">
            <input
              name="name"
              required
              maxLength={80}
              placeholder="Category name"
              className="w-full rounded-xl border border-white/10 bg-[#101525] p-3 outline-none focus:border-purple-500"
            />

            <input
              name="slug"
              maxLength={100}
              placeholder="Slug (optional, e.g. ai-tools)"
              className="w-full rounded-xl border border-white/10 bg-[#101525] p-3 outline-none focus:border-purple-500"
            />

            <textarea
              name="description"
              maxLength={500}
              rows={3}
              placeholder="Category description"
              className="w-full rounded-xl border border-white/10 bg-[#101525] p-3 outline-none focus:border-purple-500"
            />

            <button
              type="submit"
              className="w-full rounded-xl bg-purple-600 px-5 py-3 font-semibold hover:bg-purple-500 sm:w-auto"
            >
              Add Category
            </button>
          </form>
        </section>

        <section>
          <h2 className="mb-4 text-lg font-semibold">
            Existing Categories ({categories?.length ?? 0})
          </h2>

          {error ? (
            <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-300">
              Could not load categories. Check database permissions.
            </p>
          ) : !categories?.length ? (
            <p className="rounded-xl border border-white/10 p-5 text-gray-400">
              No categories found.
            </p>
          ) : (
            <div className="space-y-4">
              {categories.map((category) => (
                <article
                  key={category.id}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5"
                >
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-semibold">{category.name}</h3>
                      <p className="mt-1 text-xs text-gray-500">
                        Slug: {category.slug}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs ${
                        category.is_active
                          ? "bg-green-500/10 text-green-300"
                          : "bg-gray-500/10 text-gray-400"
                      }`}
                    >
                      {category.is_active ? "Active" : "Hidden"}
                    </span>
                  </div>

                  <form action={updateCategory} className="space-y-3">
                    <input
                      type="hidden"
                      name="id"
                      value={category.id}
                    />

                    <input
                      name="name"
                      required
                      maxLength={80}
                      defaultValue={category.name}
                      className="w-full rounded-lg border border-white/10 bg-[#101525] p-3 text-sm outline-none focus:border-purple-500"
                    />

                    <input
                      name="slug"
                      required
                      maxLength={100}
                      defaultValue={category.slug}
                      className="w-full rounded-lg border border-white/10 bg-[#101525] p-3 text-sm outline-none focus:border-purple-500"
                    />

                    <textarea
                      name="description"
                      maxLength={500}
                      rows={2}
                      defaultValue={category.description ?? ""}
                      placeholder="Description"
                      className="w-full rounded-lg border border-white/10 bg-[#101525] p-3 text-sm outline-none focus:border-purple-500"
                    />

                    <button
                      type="submit"
                      className="rounded-lg border border-purple-500/30 px-4 py-2 text-sm text-purple-300 hover:bg-purple-500/10"
                    >
                      Save Changes
                    </button>
                  </form>

                  <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-4">
                    <form action={toggleCategory}>
                      <input
                        type="hidden"
                        name="id"
                        value={category.id}
                      />
                      <input
                        type="hidden"
                        name="active"
                        value={String(category.is_active)}
                      />
                      <button
                        type="submit"
                        className="rounded-lg bg-white/10 px-4 py-2 text-sm hover:bg-white/15"
                      >
                        {category.is_active ? "Hide Category" : "Show Category"}
                      </button>
                    </form>

                    <DeleteCategoryButton
                      action={deleteCategory}
                      categoryId={category.id}
                    />
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <footer className="mt-12 border-t border-white/10 pt-6 text-center text-xs text-gray-600">
          POWERED BY EMPIRE TECH ZONE
        </footer>
      </div>
    </main>
  );
}
