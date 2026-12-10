import type { ComponentProps } from "react";

import { fieldBase, fieldError } from "./fieldStyles";

type InputProps = ComponentProps<"input"> & { error?: boolean };

export default function Input({
  error = false,
  className = "",
  ...props
}: InputProps) {
  return (
    <input
      aria-invalid={error || undefined}
      className={`${fieldBase} ${error ? fieldError : ""} ${className}`}
      {...props}
    />
  );
}
