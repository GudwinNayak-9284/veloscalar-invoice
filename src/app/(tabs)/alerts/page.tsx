"use client";

import React from "react";
import { useAppDispatch, useAppSelector, useRole } from "@/lib/store/hooks";
import { selectNotificationsByRole, markRead, markAllRead } from "@/lib/store/slices/notificationsSlice";
import { Bell, Check, Info, ShieldAlert, BadgeCheck, UserPlus, CheckCheck } from "lucide-react";
import clsx from "clsx";

export default function ClientAlertsPage() {
  const dispatch = useAppDispatch();
  const role = useRole();
  const notifications = useAppSelector((state) =>
    role ? selectNotificationsByRole(role)(state) : []
  );

  const handleMarkAllRead = () => {
    if (role) {
      dispatch(markAllRead(role));
    }
  };

  if (!role) return null;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 p-4 animate-fade-in sm:p-6 md:p-8">
      <div className="flex justify-between items-center border-b border-rule pb-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-ink">Actionable Alerts</h1>
          <p className="text-xs text-ink-soft mt-0.5">Payment due reminders, confirmations, and billing updates.</p>
        </div>
        {notifications.some((n) => !n.read) && (
          <button
            onClick={handleMarkAllRead}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-paper hover:bg-paper-raised text-ink border border-rule rounded-lg text-xs font-semibold transition-colors cursor-pointer"
          >
            <CheckCheck size={14} /> Mark all read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="ledger-card p-12 text-center text-ink-soft text-sm">
          No notifications or payment reminders at the moment.
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notif) => {
            const IconMap = {
              invoice_paid: BadgeCheck,
              invoice_overdue: ShieldAlert,
              new_customer: UserPlus,
              bill_received: Info,
              payment_due: Bell,
              payment_confirmed: Check,
            };

            const Icon = IconMap[notif.type as keyof typeof IconMap] || Info;

            return (
              <div
                key={notif.id}
                onClick={() => dispatch(markRead(notif.id))}
                className={clsx(
                  "ledger-card p-4 flex gap-4 items-start transition-all duration-200 border cursor-pointer",
                  notif.read ? "bg-paper-raised border-rule/60 opacity-80" : "bg-ledger-tint/10 border-accent/30 shadow-sm"
                )}
              >
                <div
                  className={clsx(
                    "p-2.5 rounded-lg shrink-0",
                    notif.type === "invoice_paid" && "bg-ledger-tint text-ledger",
                    notif.type === "invoice_overdue" && "bg-stamp-red-tint text-stamp-red",
                    notif.type === "new_customer" && "bg-info-tint text-info",
                    notif.type === "payment_due" && "bg-brass-tint text-brass",
                    notif.type === "payment_confirmed" && "bg-ledger-tint text-ledger",
                    notif.type === "bill_received" && "bg-ledger-tint text-ledger"
                  )}
                >
                  <Icon size={18} />
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex justify-between items-start gap-2">
                    <h4 className="font-semibold text-sm text-ink">{notif.title}</h4>
                    {!notif.read && <span className="pulse-dot mt-1 shrink-0" />}
                  </div>
                  <p className="text-xs text-ink-soft leading-relaxed">{notif.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
