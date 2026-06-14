"use client";

import IconButtonCircle from "../Common/IconButtonCircle/IconButtonCircle";

export default function EditBillButtonCircle({
  onClick,
}: {
  onClick: VoidFunction;
}) {
  return (
    <IconButtonCircle
      icon="fa-regular fa-pen-to-square"
      label="Edit Bill"
      onVegaClick={onClick}
    />
  );
}
