import React from "react";

interface CustomToggleButtonProps {
  isActive: boolean;
  setIsActive: (active: boolean) => void;
}

const CustomToggleButton = ({
  isActive,
  setIsActive
}: CustomToggleButtonProps) => {
  return (
    <label className="relative inline-flex cursor-pointer items-center">
      <input
        type="checkbox"
        checked={isActive}
        onChange={(event) => setIsActive(event.target.checked)}
        className="peer sr-only"
        aria-label={isActive ? "Deactivate user" : "Activate user"}
      />
      <span className="h-2 w-12 rounded-full bg-gray-300 transition peer-checked:bg-green-200" />
      <span
        className={`absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full transition-all ${
          isActive ? "translate-x-8 bg-green-800" : "translate-x-2 bg-gray-400"
        }`}
      />
    </label>
  );
};

export default CustomToggleButton;
