"use client";

import { cn } from "@/lib/utils";
import { CheckCircle2, Clock3, FileStack, LoaderCircle, XCircle } from "lucide-react";
import Link from "next/link";
import React, { useEffect, useState } from "react";

export type DashboardIcon =
  | "total"
  | "completed"
  | "in_progress"
  | "pending"
  | "rejected";

const icons = {
  total: FileStack,
  completed: CheckCircle2,
  in_progress: LoaderCircle,
  pending: Clock3,
  rejected: XCircle
};

interface IDashboardCardProps {
  heading: string;
  text: string;
  totalNumber: number;
  className?: string;
  status?: string;
  icon: DashboardIcon;
  iconClassName?: string;
}

const DashboardCard = ({
  heading,
  text,
  totalNumber,
  className,
  icon,
  iconClassName,
  status
}: IDashboardCardProps) => {
  const Icon = icons[icon];
  const [displayNumber, setDisplayNumber] = useState(0);

  // Lightweight count-up so the dashboard route does not pull in an animation
  // library. Ease-out over 700ms, skipped when the value is unchanged.
  useEffect(() => {
    let frame = 0;
    const duration = 700;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);

      setDisplayNumber(Math.round(eased * totalNumber));

      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };

    frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);
  }, [totalNumber]);

  return (
    <Link
      href={`/dashboard/view-complaints/${status ?? "all"}`}
      className={cn(
        "group flex cursor-pointer flex-col items-center justify-center rounded-xl px-4 py-5 shadow-sm transition",
        className
      )}
    >
      <div className="flex w-full items-center gap-4">
        <div
          className={cn(
            "flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/70 text-current ring-1 ring-black/5",
            iconClassName
          )}
        >
          <Icon size={28} strokeWidth={1.8} />
        </div>

        <div className="flex flex-col gap-1 text-start">
          <h2 className="text-2xl font-bold md:text-3xl">{displayNumber}</h2>
          <h3 className="text-base font-semibold md:text-lg">{heading}</h3>
          <p className="text-sm opacity-80">{text}</p>
        </div>
      </div>
    </Link>
  );
};

export default DashboardCard;
