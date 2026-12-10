import { fieldBase, fieldError } from "./fieldStyles";

export default function Input({ error = false, className = "", ...props }) {
  return (
    <input
      aria-invalid={error || undefined}
      className={`${fieldBase} ${error ? fieldError : ""} ${className}`}
      {...props}
    />
  );
}
