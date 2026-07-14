import Link from "next/link";
import { FilePlus2 } from "lucide-react";

export default function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-md border border-dashed border-rule-strong bg-paper-raised px-6 py-16 text-center">
      <FilePlus2 size={28} className="text-ink-soft" />
      <div>
        <p className="font-medium text-ink">No invoices yet</p>
        <p className="mt-1 text-sm text-ink-soft">
          Create your first invoice to start tracking what&apos;s owed.
        </p>
      </div>
      <Link
        href="/invoices/new"
        className="mt-2 rounded bg-ledger px-4 py-2 text-sm font-semibold text-paper-raised hover:bg-ledger-dark"
      >
        New Invoice
      </Link>
    </div>
  );
}
