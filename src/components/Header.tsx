"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, ChevronRight, LogOut, ReceiptText, Search } from "lucide-react";
import {
  useAppDispatch,
  useAppSelector,
  useCurrentUser,
  useRole,
} from "@/lib/store/hooks";
import { logout } from "@/lib/store/slices/authSlice";
import { selectUnreadCount } from "@/lib/store/slices/notificationsSlice";

const titles: Record<string, string> = {
  "/home": "Home",
  "/invoices": "Invoices",
  "/customers": "Customers",
  "/reports": "Reports",
  "/notifications": "Notifications",
  "/settings": "Organization Profile",
  "/bills": "Bills",
  "/alerts": "Alerts",
  "/client-settings": "Client Profile",
};

function titleForPath(pathname: string) {
  const match = Object.entries(titles)
    .filter(([path]) => pathname === path || pathname.startsWith(`${path}/`))
    .sort(([a], [b]) => b.length - a.length)[0];

  return match?.[1] ?? "Veloscalar";
}

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const role = useRole();
  const user = useCurrentUser();
  const unreadCount = useAppSelector((state) =>
    role ? selectUnreadCount(role)(state) : 0
  );

  if (!role || !user) return null;

  const alertsHref = role === "organization" ? "/notifications" : "/alerts";
  const isHome = pathname === "/home";
  const pageTitle = titleForPath(pathname);
  const firstName = user.name.split(" ")[0] || user.name;

  const handleLogout = () => {
    dispatch(logout());
    router.push("/role");
  };

  return (
    <header className="no-print sticky top-0 z-20 hidden h-20 border-b border-rule bg-white/90 px-6 backdrop-blur md:flex md:items-center">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4">
        <div className="min-w-0">
          {isHome ? (
            <>
              <h1 className="truncate text-base font-bold text-ink">
                Good afternoon, {firstName}
              </h1>
              <p className="mt-1 truncate text-xs text-ink-soft">
                Here&apos;s your business overview for today.
              </p>
            </>
          ) : (
            <>
              <h1 className="text-2xl font-bold text-ink">{pageTitle}</h1>
              <div className="mt-1 flex items-center gap-1.5 text-xs text-ink-soft">
                <Link href="/home" className="hover:text-ink">
                  Home
                </Link>
                <ChevronRight size={13} />
                <span>{pageTitle}</span>
              </div>
            </>
          )}
        </div>

        <div className="hidden flex-1 justify-center lg:flex">
          <label className="flex h-10 w-full max-w-sm items-center gap-2 rounded-md border border-rule bg-paper-raised px-3 text-ink-soft">
            <Search size={16} />
            <input
              type="search"
              aria-label="Search"
              placeholder="Search invoices, customers..."
              className="min-w-0 flex-1 bg-transparent text-xs text-ink outline-none placeholder:text-ink-soft"
            />
            <span className="rounded border border-rule bg-white px-1.5 py-0.5 text-[10px] font-bold text-ink-soft">
              Ctrl K
            </span>
          </label>
        </div>

        <div className="flex items-center gap-2">
          {role === "client" && (
            <Link
              href="/bills"
              className="btn-secondary flex items-center gap-1.5 px-3.5 py-2 text-xs"
            >
              <ReceiptText size={15} />
              Review Bills
            </Link>
          )}

          <Link
            href={alertsHref}
            className="relative rounded border border-rule bg-paper-raised p-2 text-ink-soft transition-colors hover:text-ink"
            aria-label="Notifications"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full border border-ink bg-stamp-red px-1 text-[9px] font-bold text-paper-raised">
                {unreadCount}
              </span>
            )}
          </Link>

          <div className="flex items-center gap-2 rounded border border-rule bg-paper-raised px-2.5 py-1.5">
            <span
              className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white"
              style={{ backgroundColor: user.avatarColor }}
            >
              {user.name.slice(0, 1).toUpperCase()}
            </span>
            <div className="max-w-36">
              <p className="truncate text-xs font-bold text-ink">{user.name}</p>
              <p className="truncate text-[10px] text-ink-soft">
                {user.email || user.phone}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="rounded border border-rule bg-paper-raised p-2 text-ink-soft transition-colors hover:bg-stamp-red-tint hover:text-stamp-red"
            aria-label="Sign out"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}
