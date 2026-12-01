"use client";
import React, { useState } from "react";
import { IoIosArrowUp } from "react-icons/io";

interface CollapsibleButtonProps {
  title: string;
  children?: React.ReactNode;
}

const CollapsibleButton = ({ title, children }: CollapsibleButtonProps) => {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div>
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        className="flex h-14 w-full items-center justify-between border-b border-green-900/20 bg-green-800 px-4 text-left text-sm font-medium text-white transition hover:bg-green-900"
      >
        <span>{title}</span>
        <IoIosArrowUp
          className={`h-4 w-4 transition-transform duration-300 ${
            isOpen ? "rotate-0" : "rotate-180"
          }`}
        />
      </button>

      <div
        className={`overflow-hidden transition-all duration-300 ${
          isOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="flex flex-col bg-green-50">{children}</div>
      </div>
    </div>
  );
};

export default CollapsibleButton;
