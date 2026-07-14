"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import {
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  LockKeyhole,
  UserRound,
} from "lucide-react";
import { useAppDispatch, useRole } from "@/lib/store/hooks";
import { setRole } from "@/lib/store/slices/roleSlice";
import type { Role } from "@/lib/types";

const roles: {
  key: Role;
  title: string;
  description: string;
  icon: typeof Building2;
  features: string[];
}[] = [
  {
    key: "organization",
    title: "Organization",
    description: "For businesses and teams creating invoices and managing operations.",
    icon: Building2,
    features: [
      "Create and send invoices",
      "Manage customers and payments",
      "View reports and analytics",
    ],
  },
  {
    key: "client",
    title: "Client",
    description: "For clients to view invoices, settle dues, and track payments.",
    icon: UserRound,
    features: [
      "View and download invoices",
      "Track payments and due dates",
      "Receive alerts and notifications",
    ],
  },
];

export default function RolePage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const persistedRole = useRole();
  const [selected, setSelected] = useState<Role>(persistedRole ?? "organization");

  const selectedRole = roles.find((role) => role.key === selected) ?? roles[0];

  const handleContinue = () => {
    dispatch(setRole(selected));
    router.push("/login");
  };

  return (
    <div className="mx-auto w-full max-w-[27rem] pb-[6.25rem] pt-3 font-body sm:py-8 md:max-w-3xl md:pb-8">
      <header className="text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-rule bg-white shadow-[0_8px_22px_rgba(31,42,36,0.10)] sm:h-16 sm:w-16">
          <Image
            src="/icons/icon-192.png"
            alt="Veloscalar logo"
            width={44}
            height={44}
            priority
            className="h-9 w-9 rounded-lg object-contain sm:h-12 sm:w-12"
          />
        </div>
        <p className="mt-1.5 text-[11px] font-bold text-ledger sm:text-sm">
          Veloscalar
        </p>
        <h1 className="mt-4 text-2xl font-bold leading-tight text-ink sm:text-[2.45rem]">
          Choose your workspace
        </h1>
        <p className="mx-auto mt-2 max-w-[15rem] text-[12px] leading-5 text-ink-soft sm:mt-3 sm:max-w-sm sm:text-base sm:leading-6">
          Select the role that best matches how you&apos;ll use Veloscalar today.
        </p>
      </header>

      <div className="mt-5 grid gap-3 sm:mt-10 md:grid-cols-2 md:gap-4">
        {roles.map((role) => {
          const Icon = role.icon;
          const active = selected === role.key;

          return (
            <button
              key={role.key}
              type="button"
              onClick={() => setSelected(role.key)}
              className={clsx(
                "relative min-h-0 rounded-lg border bg-white p-4 text-left font-body transition-all md:min-h-[17rem] md:p-6",
                active
                  ? "border-ledger shadow-[0_16px_32px_rgba(31,90,61,0.12)] ring-1 ring-ledger/20"
                  : "border-rule shadow-[0_12px_28px_rgba(31,42,36,0.05)] hover:border-rule-strong hover:shadow-[0_16px_38px_rgba(31,42,36,0.08)]"
              )}
              aria-pressed={active}
            >
              {active && (
                <span className="absolute right-4 top-4 flex h-6 w-6 items-center justify-center rounded-full bg-ledger text-white md:right-5 md:top-5 md:h-7 md:w-7">
                  <Check size={14} strokeWidth={3} />
                </span>
              )}

              <div className="flex items-start gap-3 md:block">
                <div
                  className={clsx(
                    "flex h-12 w-12 shrink-0 items-center justify-center rounded-full border md:h-14 md:w-14",
                    active
                      ? "border-ledger/20 bg-ledger-tint text-ledger"
                      : "border-rule bg-paper text-ink-soft"
                  )}
                >
                  <Icon size={22} />
                </div>

                <div className="min-w-0 pr-7 md:pr-0">
                  <h2 className="text-base font-bold leading-tight text-ink md:mt-5 md:text-xl">
                    {role.title}
                  </h2>
                  <p className="mt-1 text-[11px] leading-5 text-ink-soft md:mt-2 md:min-h-[3rem] md:text-sm md:leading-6">
                    {role.description}
                  </p>
                </div>
              </div>

              <div className="mt-3 border-t border-rule pt-3 md:mt-5 md:pt-5">
                <ul className="space-y-2 md:space-y-3">
                  {role.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2.5 text-[11px] font-medium leading-4 text-ink md:gap-3 md:text-sm md:leading-5"
                    >
                      <CheckCircle2
                        size={14}
                        className="mt-0.5 shrink-0 text-ledger"
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-5 flex items-center justify-center gap-2 px-2 text-[11px] text-ink-soft sm:mt-7 sm:text-sm">
        <LockKeyhole size={14} className="shrink-0 text-ink-soft" />
        <span className="text-center">
          You can switch roles anytime from Settings.
        </span>
      </div>

      <button
        type="button"
        onClick={handleContinue}
        className="mx-auto mt-6 hidden w-full max-w-md items-center justify-center gap-2 rounded-md bg-ledger px-5 py-3 text-sm font-bold text-white shadow-[0_10px_24px_rgba(31,90,61,0.22)] transition-colors hover:bg-ledger-dark md:flex md:text-base"
      >
        Continue as {selectedRole.title}
        <ArrowRight size={17} />
      </button>

      <div className="fixed inset-x-0 bottom-0 z-30 bg-[#fbfbf8]/95 px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 shadow-[0_-12px_30px_rgba(31,42,36,0.10)] backdrop-blur md:hidden">
        <button
          type="button"
          onClick={handleContinue}
          className="mx-auto flex w-full max-w-md items-center justify-center gap-2 rounded-md bg-ledger px-5 py-3.5 text-sm font-bold text-white shadow-[0_10px_24px_rgba(31,90,61,0.22)] transition-colors hover:bg-ledger-dark"
        >
          Continue as {selectedRole.title}
          <ArrowRight size={17} />
        </button>
      </div>
    </div>
  );
}
