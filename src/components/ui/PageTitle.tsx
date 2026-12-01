import { cn } from "@/lib/utils";
import React from "react";

interface TitleProps {
  className?: string;
  children: React.ReactNode;
}

const PageTitle = ({ className, children }: TitleProps) => {
  return (
    <section
      className={cn(
        "my-2 font-mona-sans text-[15px] font-bold tracking-wider text-green-800 capitalize md:my-3 md:text-2xl",
        className
      )}
    >
      {children}
    </section>
  );
};

export default PageTitle;
