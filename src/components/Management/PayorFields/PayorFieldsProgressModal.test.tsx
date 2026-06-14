import { ProgressState } from "@/types/enums/ProgressState";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { screen } from "shadow-dom-testing-library";
import PayorFieldsProgressModal from "./PayorFieldsProgressModal";

describe("PayorFieldsProgressModal", () => {
  it("renders in progress", async () => {
    const result = render(
      <PayorFieldsProgressModal
        modalOpen={true}
        progressState={ProgressState.InProgress}
        setOpen={vi.fn()}
        onTryAgain={vi.fn()}
        errorText={""}
      />
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Editing payor fields...")).toBeDefined();
    expect(
      screen.getByShadowText(
        "Please stay on this screen while your changes are being saved."
      )
    ).toBeDefined();
    expect(result.container.querySelector(".vega-modal-close-btn")).toBeNull();
  });

  it("renders in failure state", async () => {
    const result = render(
      <PayorFieldsProgressModal
        modalOpen={true}
        progressState={ProgressState.Failed}
        setOpen={vi.fn()}
        onTryAgain={vi.fn()}
        errorText="A general error occured in the configuration service"
      />
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Oops! We ran into a snag!")).toBeDefined();
    expect(
      screen.getByShadowText(
        "A general error occured in the configuration service"
      )
    ).toBeDefined();

    expect(
      result.container.querySelector(".vega-modal-close-btn")
    ).toBeDefined();
    expect(screen.getByShadowLabelText("Cancel")).toBeDefined();
    expect(screen.getByShadowLabelText("Back")).toBeDefined();
    expect(screen.getByShadowLabelText("Try Again")).toBeDefined();
  });

  it("renders in successful state", async () => {
    const result = render(
      <PayorFieldsProgressModal
        modalOpen={true}
        progressState={ProgressState.Succeeded}
        setOpen={vi.fn()}
        onTryAgain={vi.fn()}
        errorText=""
      />
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Successful!")).toBeDefined();
    expect(
      result.container.querySelector(".vega-modal-close-btn")
    ).toBeDefined();
    expect(
      screen.getByShadowText("Your payor fields have been edited.")
    ).toBeDefined();
    expect(screen.getByShadowLabelText("Exit to Management")).toBeDefined();
  });
});
