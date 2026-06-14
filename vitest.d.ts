import "vitest";

interface CustomMatchers<R = unknown> {
  vegaToBeRequired(): R;

  vegaToHaveColor(color: string): R;

  vegaToHaveIcon(icon: string): R;
}

declare module "vitest" {
  type Assertion<T = unknown> = CustomMatchers<T>;

  type AsymmetricMatchersContaining = CustomMatchers;
}
