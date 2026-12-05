
"use client";

import { useState, useTransition } from "react";
import { banUser, unbanUser } from "./actions";

type Props = {
  userId: string;
  isBanned: boolean;
  isSuperAdmin: boolean;
};

export default function UserActions({
  userId,
  isBanned,
  isSuperAdmin,
}: Props) {
  const [reason, setReason] = useState("");
  const [duration, setDuration] = useState("7d");
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  if (isSuperAdmin) {
    return <p>Protected Super Admin Account</p>;
  }

  function handleBan() {
    const formData = new FormData();
    formData.set("user_id", userId);
    formData.set("reason", reason);
    formData.set("duration", duration);

    startTransition(async () => {
      try {
        const result = await banUser(formData);
        setMessage(result.message);
        setReason("");
      } catch (error) {
        setMessage(
          error instanceof Error ? error.message : "Ban failed."
        );
      }
    });
  }

  function handleUnban() {
    const formData = new FormData();
    formData.set("user_id", userId);

    startTransition(async () => {
      try {
        const result = await unbanUser(formData);
        setMessage(result.message);
      } catch (error) {
        setMessage(
          error instanceof Error ? error.message : "Unban failed."
        );
      }
    });
  }

  return (
    <div className="user-actions">
      {isBanned ? (
        <button
          type="button"
          disabled={isPending}
          onClick={handleUnban}
        >
          {isPending ? "Please wait..." : "Unban User"}
        </button>
      ) : (
        <>
          <textarea
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="Enter ban reason..."
            maxLength={1000}
          />

          <select
            value={duration}
            onChange={(event) => setDuration(event.target.value)}
          >
            <option value="24h">24 Hours</option>
            <option value="7d">7 Days</option>
            <option value="30d">30 Days</option>
            <option value="permanent">Permanent</option>
          </select>

          <button
            type="button"
            disabled={isPending || reason.trim().length < 3}
            onClick={handleBan}
          >
            {isPending ? "Please wait..." : "Ban User"}
          </button>
        </>
      )}

      {message && <p role="status">{message}</p>}
    </div>
  );
}
