import QuickAction from "@/components/QuickActions/QuickAction";
import { render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";

describe("QuickAction", () => {
  it("renders the provided label", async () => {
    const label = "TestLabel";

    render(
      <NextIntlClientProvider locale="en">
        <QuickAction label={label} href="/test" />
      </NextIntlClientProvider>
    );

    expect(screen.getByText(label)).toBeDefined();
  });

  it("renders the provided description", async () => {
    const description = "Test Description";

    render(
      <NextIntlClientProvider locale="en">
        <QuickAction label="Test" description={description} href="/test" />
      </NextIntlClientProvider>
    );

    expect(screen.getByText(description)).toBeDefined();
  });

  it("renders the supplied child component", async () => {
    render(
      <NextIntlClientProvider locale="en">
        <QuickAction label="Test" href="/test">
          <div>child</div>
        </QuickAction>
      </NextIntlClientProvider>
    );

    expect(
      screen.getByText((content, element) => {
        return element?.tagName.toLowerCase() === "div" && content === "child";
      })
    ).toBeDefined();
  });

  it("renders an anchor tag with the supplied href", async () => {
    render(
      <NextIntlClientProvider locale="en">
        <QuickAction label="Test" href="/test">
          <div>child</div>
        </QuickAction>
      </NextIntlClientProvider>
    );

    await screen.findAllByRole("link");

    const allLinks = screen.getAllByRole("link");
    expect(allLinks[0]).toHaveAttribute("href", "/en/test");
    expect(allLinks[1]).toHaveAttribute("href", "/en/test");
  });
});
