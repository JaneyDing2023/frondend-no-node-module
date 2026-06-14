import { JSX } from "@globalpayments/vega";
import { StyleReactProps } from "@globalpayments/vega-react/dist/react-component-lib/interfaces";
import { ReactNode } from "react";

export type VegaModalWrapperProps = Omit<
  React.HTMLAttributes<HTMLVegaModalElement>,
  "style"
> &
  Omit<JSX.VegaModal, "open"> &
  StyleReactProps &
  React.RefAttributes<HTMLVegaModalElement> & {
    /**
     *
     * @param onCancel callback that will close the modal and invoke the handler supplied to the modal's onClose prop.
     * @param onFinish callback that will close the modal.
     * @returns
     */
    contentSlot?: (onCancel: VoidFunction, onFinish: VoidFunction) => ReactNode;
    onClose?: VoidFunction;
    onFinished?: VoidFunction;
  };
