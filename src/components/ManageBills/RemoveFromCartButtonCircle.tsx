"use client";

import IconButtonCircle from "../Common/IconButtonCircle/IconButtonCircle";

export default function RemoveFromCartButtonCircle({
  onClick,
}: {
  onClick: VoidFunction;
}) {
  return (
    <IconButtonCircle
      icon="fa-regular fa-cart-minus"
      iconColor="text-danger-link"
      label="Remove from cart"
      onVegaClick={onClick}
    />
  );
}
