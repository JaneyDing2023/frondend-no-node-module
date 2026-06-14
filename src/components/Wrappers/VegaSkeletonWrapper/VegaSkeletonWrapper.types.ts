import { JSX } from "@globalpayments/vega";
import { StyleReactProps } from "@globalpayments/vega-react/dist/react-component-lib/interfaces";

export type VegaSkeletonWrapperProps = JSX.VegaSkeleton &
  Omit<React.HTMLAttributes<HTMLVegaSkeletonElement>, "style"> &
  StyleReactProps &
  React.RefAttributes<HTMLVegaSkeletonElement>;
