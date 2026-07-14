import { LucideIcon } from "lucide-react";
import clsx from "clsx";

export default function StatCard({
  label,
  value,
  icon: Icon,
  accent,
}: {
  label: string;
  value: string;
  icon: LucideIcon;
  accent?: "ledger" | "brass" | "stamp-red";
}) {
  return (
    <div className="flex items-center gap-3 rounded-md border border-rule-strong bg-paper-raised p-4 sm:gap-4 sm:p-5">
      <div
        className={clsx(
          "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
          accent === "brass" && "bg-brass-tint text-brass",
          accent === "stamp-red" && "bg-stamp-red-tint text-stamp-red",
          (!accent || accent === "ledger") && "bg-ledger-tint text-ledger"
        )}
      >
        <Icon size={18} />
      </div>
      <div className="min-w-0">
        <p className="small-label font-medium text-ink-soft">
          {label}
        </p>
        <p
          className="break-words text-xl text-ink sm:text-2xl"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          {value}
        </p>
      </div>
    </div>
  );
}
