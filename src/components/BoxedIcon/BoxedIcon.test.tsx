import { render } from "@testing-library/react";
import BoxedIcon from "@/components/BoxedIcon/BoxedIcon";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";

describe("BoxedIcon", () => {
  it("renders with defaults", async () => {
    const result = render(<BoxedIcon />);

    await waitForVegaReady(result, 1000);

    expect(result.container.querySelector("vega-icon")).vegaToHaveColor(
      "text-white"
    );
    expect(result.container.querySelector("vega-icon")).not.vegaToHaveIcon(
      "fa-regular fa-house"
    );
  });

  it("renders with icon", async () => {
    const result = render(<BoxedIcon icon="fa-regular fa-house" />);

    await waitForVegaReady(result, 1000);

    expect(result.container.querySelector("vega-icon")).vegaToHaveIcon(
      "fa-regular fa-house"
    );
  });
});
