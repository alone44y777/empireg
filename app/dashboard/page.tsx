
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  Link2,
  User,
  Heart,
  Bell,
  Plus,
  Globe,
  ShieldCheck,
  ArrowUpRight,
  BadgeCheck,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/login");
  }

  const name =
    user.user_metadata?.full_name || "Community Member";

  const { count: unreadCount, error: notificationError } =
    await supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("is_read", false);

  if (notificationError) {
    console.error(
      "Unread notifications count error:",
      notificationError.message
    );
  }

  const cards = [
    {
      title: "My Listings",
      value: "Manage",
      icon: Link2,
      href: "/dashboard/listings",
    },
    {
      title: "Favorites",
      value: "Saved Items",
      icon: Heart,
      href: "/dashboard/favorites",
    },
    {
      title: "Notifications",
      value:
        unreadCount && unreadCount > 0
          ? `${unreadCount} Unread`
          : "All Caught Up",
      icon: Bell,
      href: "/dashboard/notifications",
      unread: unreadCount ?? 0,
    },
    {
      title: "My Profile",
      value: "Edit Profile",
      icon: User,
      href: "/dashboard/profile",
    },
    {
      title: "Verification Center",
      value: "Request Verified Badge",
      icon: BadgeCheck,
      href: "/dashboard/verification",
    },
  ];

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#080b14",
        color: "#f4f6ff",
        padding: "25px 4%",
      }}
    >
      <style>{`
        .dash-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 16px;
        }

        .dash-card {
          background: #121827;
          border: 1px solid #293248;
          border-radius: 17px;
          padding: 23px;
          transition: .2s;
        }

        .dash-card:hover {
          border-color: #a855f7;
          transform: translateY(-3px);
        }

        .dash-link {
          color: #c4b5fd;
          display: inline-flex;
          align-items: center;
          gap: 7px;
          font-size: 13px;
          margin-top: 20px;
        }

        @media(max-width:750px) {
          .dash-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media(max-width:420px) {
          .dash-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 15,
          flexWrap: "wrap",
          borderBottom: "1px solid #293248",
          paddingBottom: 20,
        }}
      >
        <Link
          href="/"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            fontSize: 19,
            fontWeight: 900,
          }}
        >
          <img
            src="https://files.catbox.moe/fdkpf4.jpg"
            alt="Logo"
            width="42"
            height="42"
            style={{
              borderRadius: 12,
              objectFit: "cover",
            }}
          />
          NEXGEN <span style={{ color: "#c084fc" }}>COMMUNITY</span>
        </Link>

        <Link href="/" style={{ color: "#a5adc0", fontSize: 13 }}>
          <Globe
            size={15}
            style={{
              display: "inline",
              verticalAlign: "middle",
            }}
          />{" "}
          Visit Website
        </Link>
      </header>

      <section style={{ padding: "38px 0 28px" }}>
        <p style={{ color: "#a78bfa", fontSize: 12, fontWeight: 800 }}>
          PERSONAL WORKSPACE
        </p>

        <h1 style={{ fontSize: 30, fontWeight: 900, marginTop: 10 }}>
          Welcome, {name}
        </h1>

        <p style={{ color: "#929bb0", marginTop: 9, fontSize: 14 }}>
          Manage your communities and account from one place.
        </p>
      </section>

      <section
        className="dash-card"
        style={{
          marginBottom: 25,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 20,
          flexWrap: "wrap",
        }}
      >
        <div>
          <p style={{ color: "#929bb0", fontSize: 12 }}>
            SIGNED IN AS
          </p>

          <h3 style={{ marginTop: 8, fontSize: 16 }}>
            {user.email}
          </h3>

          <p style={{ color: "#86efac", fontSize: 12, marginTop: 9 }}>
            <ShieldCheck
              size={14}
              style={{
                display: "inline",
                verticalAlign: "middle",
              }}
            />{" "}
            Account connected
          </p>
        </div>

        <Link
          href="/dashboard/listings/new"
          style={{
            background: "linear-gradient(100deg,#9333ea,#2563eb)",
            padding: "13px 18px",
            borderRadius: 11,
            color: "white",
            fontWeight: 800,
            fontSize: 13,
          }}
        >
          <Plus
            size={16}
            style={{
              display: "inline",
              verticalAlign: "middle",
            }}
          />{" "}
          Submit Listing
        </Link>
      </section>

      <section>
        <h2 style={{ fontSize: 20, fontWeight: 850, marginBottom: 18 }}>
          Your Dashboard
        </h2>

        <div className="dash-grid">
          {cards.map((card) => {
            const Icon = card.icon;

            return (
              <Link
                href={card.href}
                className="dash-card"
                key={card.title}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Icon size={25} color="#c084fc" />

                  {"unread" in card &&
                    typeof card.unread === "number" &&
                    card.unread > 0 && (
                      <span
                        style={{
                          background: "#dc2626",
                          color: "white",
                          borderRadius: 20,
                          padding: "4px 9px",
                          fontSize: 11,
                          fontWeight: 800,
                        }}
                      >
                        {card.unread > 99 ? "99+" : card.unread}
                      </span>
                    )}
                </div>

                <h3 style={{ fontSize: 16, marginTop: 19 }}>
                  {card.title}
                </h3>

                <p
                  style={{
                    fontSize: 12,
                    color: "#929bb0",
                    marginTop: 7,
                  }}
                >
                  {card.value}
                </p>

                <span className="dash-link">
                  Open <ArrowUpRight size={15} />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <footer
        style={{
          borderTop: "1px solid #293248",
          marginTop: 45,
          paddingTop: 22,
          textAlign: "center",
          color: "#778198",
          fontSize: 11,
        }}
      >
        NEXGEN COMMUNITY · POWERED BY EMPIRE TECH ZONE
      </footer>
    </main>
  );
}
