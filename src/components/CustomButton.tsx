import { cn } from "@/lib/utils";
import React from "react";

interface CustomButtonProps {
  onClickFunction?: () => void;
  buttonText: string;
  buttonColor?: string;
  buttonHoverColor?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  className?: string;
  type?: "button" | "submit" | "reset";
}

const CustomButton = ({
  onClickFunction,
  buttonText,
  buttonColor,
  icon,
  className,
  buttonHoverColor,
  disabled,
  type = "button"
}: CustomButtonProps) => {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClickFunction}
      className={cn(
        "group relative flex h-10 w-1/4 items-center justify-center gap-2 overflow-hidden rounded-md px-4 py-1 text-sm font-medium text-white",
        buttonColor || "bg-green-800",
        disabled && "cursor-not-allowed bg-primary-color/70",
        className
      )}
    >
      <span
        className={cn(
          "absolute inset-0 z-0 -translate-x-full transform transition-transform duration-500 ease-out group-hover:translate-x-0",
          buttonHoverColor || "bg-black"
        )}
      />
      <span className="relative z-10 flex items-center gap-2">
        {icon && <span>{icon}</span>}
        {buttonText}
      </span>
    </button>
  );
};

export default CustomButton;
