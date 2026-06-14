import { useSetLoadingIndicator } from "@/hooks/useSetLoadingIndicator";
import LoadingProvider, {
  LoadingActionsContext,
} from "@/providers/LoadingProvider";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useContext } from "react";
import { screen } from "shadow-dom-testing-library";

// filepath: c:\Bolletta.VTPlus\frontend\src\providers\LoadingProvider.test.tsx

describe("LoadingProvider", () => {
  it("renders children correctly", async () => {
    const result = render(
      <LoadingProvider>
        <div data-testid="child">Child Content</div>
      </LoadingProvider>
    );

    await waitForVegaReady(result, 5000);

    expect(screen.getByTestId("child")).toHaveTextContent("Child Content");
  });

  it("does not show loading indicator by default", async () => {
    const result = render(
      <LoadingProvider>
        <div data-testid="child">Child Content</div>
      </LoadingProvider>
    );

    await waitForVegaReady(result, 5000);

    expect(
      screen.queryByShadowText("Swapping Merchants")
    ).not.toBeInTheDocument();
  });

  it("shows loading indicator when setLoadingIndicator is called with true", async () => {
    const user = userEvent.setup();
    const TestComponent = () => {
      const setLoadingIndicator = useSetLoadingIndicator();
      return (
        <button
          onClick={() => setLoadingIndicator(true, "Swapping Merchants")}
          data-testid="show-loading"
        >
          Show Loading
        </button>
      );
    };

    const result = render(
      <LoadingProvider>
        <TestComponent />
      </LoadingProvider>
    );
    await waitForVegaReady(result, 5000);

    const button = screen.getByTestId("show-loading");

    await user.click(button);

    const loader = result.container.querySelector("#loading-indicator");

    expect(loader).toBeInTheDocument();
    expect(loader).toHaveAttribute("label", "Swapping Merchants");
  });

  it("hides loading indicator when setLoadingIndicator is called with false", async () => {
    const user = userEvent.setup();
    const TestComponent = () => {
      const setLoadingIndicator = useContext(LoadingActionsContext);
      return (
        <button
          onClick={() => setLoadingIndicator({ isLoading: false, text: "" })}
          data-testid="hide-loading"
        >
          Hide Loading
        </button>
      );
    };

    const result = render(
      <LoadingProvider>
        <TestComponent />
      </LoadingProvider>
    );

    await waitForVegaReady(result, 5000);

    const button = screen.getByTestId("hide-loading");
    await user.click(button);

    expect(
      screen.queryByShadowText("Swapping Merchants")
    ).not.toBeInTheDocument();
  });
});
