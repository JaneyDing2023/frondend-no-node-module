"use client";

import ErrorCard from "@/components/ErrorCard/ErrorCard";

export default function MerchantError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <ErrorCard message={error.message} onClose={reset} />;
}
