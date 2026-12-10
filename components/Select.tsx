import type { ComponentProps } from "react";

import { fieldBase } from "./fieldStyles";

export default function Select({
  className = "",
  children,
  ...props
}: ComponentProps<"select">) {
  return (
    <select
      className={`${fieldBase} disabled:opacity-100 ${className}`}
      {...props}
    >
      {children}
    </select>
  );
}
