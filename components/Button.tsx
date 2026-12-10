import type { ReactNode } from "react";

import Spinner from "./Spinner";

const variants = {
  primary:
    "bg-primary enabled:hover:bg-primary-light enabled:active:bg-primary-dark",
  danger:
    "bg-danger enabled:hover:bg-danger-light enabled:active:bg-danger-dark",
};

type ButtonProps = {
  type?: "button" | "submit";
  disabled?: boolean;
  isLoading?: boolean;
  danger?: boolean;
  className?: string;
  children: ReactNode;
  onClick?: () => void;
};

export default function Button({
  type = "button",
  disabled = false,
  isLoading = false,
  danger = false,
  className = "",
  children,
  onClick,
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      onClick={onClick}
      className={`flex h-[52px] cursor-pointer items-center justify-center rounded px-4 text-base font-bold text-white shadow-card transition-colors duration-200 ease-in outline-none disabled:cursor-default disabled:bg-[#ccc] ${variants[danger ? "danger" : "primary"]} ${className}`}
    >
      {isLoading ? <Spinner size={16} /> : children}
    </button>
  );
}
