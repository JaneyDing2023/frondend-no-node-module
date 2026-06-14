"use client";

export default function Error({
  error,
}: {
  error: Error & { digest?: string };
}) {
  return (
    <>
      <h2>Something went wrong!</h2>
      <p>{JSON.stringify(error)}</p>
    </>
  );
}
