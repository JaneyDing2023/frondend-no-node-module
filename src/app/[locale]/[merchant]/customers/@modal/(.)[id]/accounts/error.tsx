"use client";

import ErrorPage from "@/components/ErrorPage/ErrorPage";
import { VegaButton } from "@globalpayments/vega-react";
import { useEffect } from "react";

export default function CustomerAccountsErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error);
  }, [error]);

  return (
    <div>
      <ErrorPage message={error.message} />
      <VegaButton
        variant="primary"
        icon="fa-solid fa-rotate-right"
        onVegaClick={
          // Attempt to recover by trying to re-render the segment
          () => reset()
        }
      >
        Try again
      </VegaButton>
    </div>
  );
}
