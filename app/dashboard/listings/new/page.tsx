
"use client";

import { useEffect, useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { ArrowLeft, Send, Link as LinkIcon } from "lucide-react";

type Category = {
  id: string;
  name: string;
};

export default function NewListingPage() {
  const supabase = createClient();
  const router = useRouter();

  const [categories, setCategories] = useState<Category[]>([]);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [thumbnail, setThumbnail] = useState("");
  const [loading, setLoading] = useState(false);
  const [categoryLoading, setCategoryLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadCategories() {
      const { data, error } = await supabase
        .from("categories")
        .select("id, name")
        .eq("is_active", true)
        .order("name");

      if (error) {
        console.error("Category loading error:", error);
        setMessage("Category loading failed: " + error.message);
      } else {
        setCategories(data || []);
        if (!data || data.length === 0) {
          setMessage("No active categories found.");
        }
      }

      setCategoryLoading(false);
    }

    loadCategories();
  }, [supabase]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");

    if (!title.trim() || !url.trim() || !categoryId) {
      setMessage("Please fill all required fields.");
      return;
    }

    let validUrl = url.trim();

    if (!/^https?:\/\//i.test(validUrl)) {
      validUrl = "https://" + validUrl;
    }

    try {
      new URL(validUrl);
    } catch {
      setMessage("Please enter a valid URL.");
      return;
    }

    setLoading(true);

    const { data: authData, error: authError } =
      await supabase.auth.getUser();

    if (authError || !authData.user) {
      setLoading(false);
      router.push("/login");
      return;
    }

    const { error } = await supabase.from("listings").insert({
      user_id: authData.user.id,
      title: title.trim(),
      url: validUrl,
      description: description.trim(),
      category_id: categoryId,
      image_url: thumbnail.trim() || null,
      status: "pending",
    });

    setLoading(false);

    if (error) {
      console.error("Listing submission error:", error);
      setMessage("Submission failed: " + error.message);
      return;
    }

    setMessage("Your listing has been submitted for review!");
    setTitle("");
    setUrl("");
    setDescription("");
    setCategoryId("");
    setThumbnail("");
  }

  return (
    <main className="min-h-screen bg-[#080b14] px-5 py-8 text-white">
      <div className="mx-auto max-w-2xl">
        <Link
          href="/dashboard"
          className="mb-8 inline-flex items-center gap-2 text-sm text-gray-400 hover:text-cyan-300"
        >
          <ArrowLeft size={17} /> Back to Dashboard
        </Link>

        <div className="mb-8">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-300">
            <LinkIcon size={24} />
          </div>

          <h1 className="text-3xl font-black">
            Submit a <span className="text-cyan-400">Listing</span>
          </h1>

          <p className="mt-2 text-sm text-gray-400">
            Share your community, website or useful tool with everyone.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-white/10 bg-white/[0.04] p-6"
        >
          <div>
            <label className="mb-2 block text-sm font-medium">
              Listing Title *
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              maxLength={100}
              placeholder="Enter listing name"
              className="w-full rounded-xl border border-white/10 bg-[#101522] px-4 py-3 outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Website / Community URL *
            </label>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              required
              placeholder="https://example.com"
              className="w-full rounded-xl border border-white/10 bg-[#101522] px-4 py-3 outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Category *
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              required
              disabled={categoryLoading}
              className="w-full rounded-xl border border-white/10 bg-[#101522] px-4 py-3 text-white outline-none focus:border-cyan-400 disabled:opacity-50"
            >
              <option value="">
                {categoryLoading ? "Loading categories..." : "Select a category"}
              </option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={1000}
              rows={4}
              placeholder="Tell people about your listing..."
              className="w-full resize-none rounded-xl border border-white/10 bg-[#101522] px-4 py-3 outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Thumbnail Image URL (Optional)
            </label>
            <input
              type="url"
              value={thumbnail}
              onChange={(e) => setThumbnail(e.target.value)}
              placeholder="https://example.com/image.png"
              className="w-full rounded-xl border border-white/10 bg-[#101522] px-4 py-3 outline-none focus:border-cyan-400"
            />
          </div>

          {message && (
            <p className="rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-cyan-300">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || categoryLoading || categories.length === 0}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 px-5 py-3.5 font-bold text-black transition hover:bg-cyan-300 disabled:opacity-50"
          >
            <Send size={17} />
            {loading ? "Submitting..." : "Submit for Review"}
          </button>

          <p className="text-center text-xs text-gray-500">
            Your listing will remain pending until an administrator reviews it.
          </p>
        </form>
      </div>
    </main>
  );
}
