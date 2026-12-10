"use client";

import { useEffect, useTransition } from "react";

import ErrorStatus from "@/components/ErrorStatus";

// Captura erros de renderização das páginas (ex.: banco fora do ar).
export default function Error({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const [isRetrying, startTransition] = useTransition();

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mt-8">
      <ErrorStatus
        message="Ocorreu um erro ao carregar os dados!"
        isRetrying={isRetrying}
        onTryAgain={() => startTransition(() => retry())}
      />
    </div>
  );
}
