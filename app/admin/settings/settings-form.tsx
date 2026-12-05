
"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Globe,
  Megaphone,
  Wrench,
  Save,
  LoaderCircle,
} from "lucide-react";

import {
  saveGeneralSettings,
  saveAnnouncementSettings,
  saveMaintenanceSettings,
} from "./actions";

type Props = {
  general: {
    site_name?: string;
    tagline?: string;
  };
  announcement: {
    enabled?: boolean;
    message?: string;
  };
  maintenance: {
    enabled?: boolean;
    message?: string;
  };
};

export default function SettingsForm({
  general,
  announcement,
  maintenance,
}: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");

  const [siteName, setSiteName] = useState(
    general.site_name || "NexGen Community"
  );
  const [tagline, setTagline] = useState(
    general.tagline || "One Platform. Endless Communities."
  );

  const [announcementEnabled, setAnnouncementEnabled] = useState(
    Boolean(announcement.enabled)
  );
  const [announcementMessage, setAnnouncementMessage] = useState(
    announcement.message || ""
  );

  const [maintenanceEnabled, setMaintenanceEnabled] = useState(
    Boolean(maintenance.enabled)
  );
  const [maintenanceMessage, setMaintenanceMessage] = useState(
    maintenance.message || "We will be back soon."
  );

  function save(
    action: (formData: FormData) => Promise<{ success: boolean; message: string }>,
    formData: FormData
  ) {
    setMessage("");

    startTransition(async () => {
      try {
        const result = await action(formData);
        setMessage(result.message);
        router.refresh();
      } catch (error) {
        setMessage(
          error instanceof Error ? error.message : "Something went wrong."
        );
      }
    });
  }

  function saveGeneral() {
    const data = new FormData();
    data.set("site_name", siteName);
    data.set("tagline", tagline);
    save(saveGeneralSettings, data);
  }

  function saveAnnouncement() {
    const data = new FormData();
    data.set("enabled", String(announcementEnabled));
    data.set("message", announcementMessage);
    save(saveAnnouncementSettings, data);
  }

  function saveMaintenance() {
    const data = new FormData();
    data.set("enabled", String(maintenanceEnabled));
    data.set("message", maintenanceMessage);
    save(saveMaintenanceSettings, data);
  }

  const inputClass =
    "mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-purple-400";

  const buttonClass =
    "mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <div className="space-y-5">
      {message && (
        <div
          role="status"
          className="break-words rounded-xl border border-purple-500/20 bg-purple-500/10 p-4 text-sm text-purple-200"
        >
          {message}
        </div>
      )}

      <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <Globe className="text-purple-300" size={23} />
          <div>
            <h2 className="text-lg font-semibold">General Settings</h2>
            <p className="text-xs text-gray-500">Website identity</p>
          </div>
        </div>

        <label className="text-sm text-gray-300" htmlFor="site-name">
          Website Name
        </label>
        <input
          id="site-name"
          className={inputClass}
          value={siteName}
          onChange={(e) => setSiteName(e.target.value)}
          maxLength={60}
          placeholder="NexGen Community"
        />

        <label className="mt-5 block text-sm text-gray-300" htmlFor="tagline">
          Website Tagline
        </label>
        <input
          id="tagline"
          className={inputClass}
          value={tagline}
          onChange={(e) => setTagline(e.target.value)}
          maxLength={120}
          placeholder="One Platform. Endless Communities."
        />

        <button
          type="button"
          className={buttonClass}
          disabled={pending}
          onClick={saveGeneral}
        >
          {pending ? <LoaderCircle size={17} className="animate-spin" /> : <Save size={17} />}
          Save General Settings
        </button>
      </section>

      <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <Megaphone className="text-amber-300" size={23} />
          <div>
            <h2 className="text-lg font-semibold">Announcement</h2>
            <p className="text-xs text-gray-500">Show a message to visitors</p>
          </div>
        </div>

        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl bg-black/20 p-4">
          <span className="text-sm text-gray-300">Enable Announcement</span>
          <input
            type="checkbox"
            checked={announcementEnabled}
            onChange={(e) => setAnnouncementEnabled(e.target.checked)}
            className="h-5 w-5 accent-purple-500"
          />
        </label>

        <label className="mt-5 block text-sm text-gray-300" htmlFor="announcement">
          Announcement Message
        </label>
        <textarea
          id="announcement"
          className={inputClass}
          value={announcementMessage}
          onChange={(e) => setAnnouncementMessage(e.target.value)}
          maxLength={500}
          rows={4}
          placeholder="Write your announcement..."
        />

        <button
          type="button"
          className={buttonClass}
          disabled={pending}
          onClick={saveAnnouncement}
        >
          {pending ? <LoaderCircle size={17} className="animate-spin" /> : <Save size={17} />}
          Save Announcement
        </button>
      </section>

      <section className="rounded-2xl border border-red-500/20 bg-red-500/[0.03] p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <Wrench className="text-red-300" size={23} />
          <div>
            <h2 className="text-lg font-semibold">Maintenance Mode</h2>
            <p className="text-xs text-gray-500">Website maintenance settings</p>
          </div>
        </div>

        <div className="mb-4 rounded-xl border border-red-500/10 bg-red-500/5 p-3 text-xs leading-5 text-red-200/80">
          Warning: This setting currently saves the maintenance status and message.
          It does not yet block public website access.
        </div>

        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl bg-black/20 p-4">
          <span className="text-sm text-gray-300">Enable Maintenance Mode</span>
          <input
            type="checkbox"
            checked={maintenanceEnabled}
            onChange={(e) => setMaintenanceEnabled(e.target.checked)}
            className="h-5 w-5 accent-red-500"
          />
        </label>

        <label className="mt-5 block text-sm text-gray-300" htmlFor="maintenance">
          Maintenance Message
        </label>
        <textarea
          id="maintenance"
          className={inputClass}
          value={maintenanceMessage}
          onChange={(e) => setMaintenanceMessage(e.target.value)}
          maxLength={500}
          rows={4}
          placeholder="We will be back soon..."
        />

        <button
          type="button"
          className={`${buttonClass} bg-red-600 hover:bg-red-500`}
          disabled={pending}
          onClick={saveMaintenance}
        >
          {pending ? <LoaderCircle size={17} className="animate-spin" /> : <Save size={17} />}
          Save Maintenance Settings
        </button>
      </section>
    </div>
  );
}
