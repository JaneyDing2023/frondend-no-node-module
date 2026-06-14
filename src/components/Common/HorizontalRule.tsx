"use client";

export default function HorizontalRule({ width }: { width: string }) {
  return (
    <hr
      style={{
        color: "bg-color",
        width: width,
        border: "none",
        borderTop: "1px solid",
      }}
    />
  );
}
