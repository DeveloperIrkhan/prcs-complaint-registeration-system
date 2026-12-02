"use client";

import { cn } from "@/lib/utils";
import { motion, animate, useMotionValue, useTransform } from "framer-motion";
import { CheckCircle2, Clock3, FileStack, LoaderCircle } from "lucide-react";
import Link from "next/link";
import React, { useEffect, useState } from "react";

export type DashboardIcon =
  | "total"
  | "completed"
  | "in_progress"
  | "pending";

const icons = {
  total: FileStack,
  completed: CheckCircle2,
  in_progress: LoaderCircle,
  pending: Clock3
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
  const count = useMotionValue(0);
  const rounded = useTransform(count, (latest) => Math.floor(latest));
  const [displayNumber, setDisplayNumber] = useState(0);

  useEffect(() => {
    const controls = animate(count, totalNumber, {
      duration: 1,
      ease: "easeOut"
    });

    const unsubscribe = rounded.on("change", (v) => {
      setDisplayNumber(v);
    });

    return () => {
      controls.stop();
      unsubscribe();
    };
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
          <motion.h2 className="text-2xl font-bold md:text-3xl">
            {displayNumber}
          </motion.h2>
          <h3 className="text-base font-semibold md:text-lg">{heading}</h3>
          <p className="text-sm opacity-80">{text}</p>
        </div>
      </div>
    </Link>
  );
};

export default DashboardCard;
