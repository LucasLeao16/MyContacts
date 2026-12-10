import type { ReactNode } from "react";

import Spinner from "./Spinner";

type FormGroupProps = {
  children: ReactNode;
  error?: string | null;
  isLoading?: boolean;
};

export default function FormGroup({
  children,
  error = null,
  isLoading = false,
}: FormGroupProps) {
  return (
    <div>
      <div className="relative">
        {children}
        {isLoading && (
          <div className="absolute top-[18px] right-4">
            <Spinner size={16} />
          </div>
        )}
      </div>
      {error && (
        <small className="mt-2 block text-xs text-danger">{error}</small>
      )}
    </div>
  );
}
