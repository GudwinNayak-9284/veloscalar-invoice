import { BillStatus, EffectiveStatus } from "@/lib/types";
import clsx from "clsx";

type AnyStatus = EffectiveStatus | BillStatus;

const STYLES: Record<AnyStatus, { label: string; className: string }> = {
  draft: {
    label: "Draft",
    className: "border-rule bg-paper text-ink-soft",
  },
  sent: {
    label: "Sent",
    className: "border-brass bg-brass-tint text-brass",
  },
  pending: {
    label: "Pending",
    className: "border-brass bg-brass-tint text-brass",
  },
  overdue: {
    label: "Overdue",
    className: "border-stamp-red bg-stamp-red-tint text-stamp-red",
  },
  paid: {
    label: "Paid",
    className: "border-ledger bg-ledger-tint text-ledger",
  },
};

export default function StatusStamp({
  status,
  size = "sm",
}: {
  status: AnyStatus;
  size?: "sm" | "lg";
}) {
  const style = STYLES[status] ?? {
    label: status,
    className: "border-rule bg-paper text-ink-soft",
  };
  return (
    <span
      className={clsx(
        "inline-flex items-center justify-center rounded-full border px-2.5 py-1 text-[11px] font-bold leading-none",
        size === "lg" && "px-3 py-1.5 text-sm",
        style.className
      )}
    >
      {style.label}
    </span>
  );
}
