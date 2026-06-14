import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { screen } from "shadow-dom-testing-library";
import { describe, expect, it, vi } from "vitest";
import MaintenanceMessageDateTimeSelection from "./MaintenanceMessageDateTimeSelection";
import { IMaintenanceMessageEntry } from "./MaintenanceMessageEntryContent.types";

describe("MaintenanceMessageDateTimeSelection", () => {
  const mockSetNewMessageData = vi.fn();

  const defaultMessageData: IMaintenanceMessageEntry = {
    startDate: "01-01-2024",
    startTime: "10:00",
    endDate: "01-02-2024",
    endTime: "12:00",
  } as IMaintenanceMessageEntry;

  it("should render start and end date-time section", async () => {
    const result = render(
      <MaintenanceMessageDateTimeSelection
        newMessageData={defaultMessageData}
        setNewMessageData={mockSetNewMessageData}
      />
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByText("Start Date and Time")).toBeInTheDocument();
    expect(
      result.container.querySelector('[label="Start Date"]')
    ).toBeDefined();
    expect(
      result.container.querySelector('[label="Start Time"]')
    ).toBeDefined();

    expect(screen.getByText("End Date and Time")).toBeInTheDocument();
    expect(result.container.querySelector('[label="End Date"]')).toBeDefined();
    expect(result.container.querySelector('[label="End Time"]')).toBeDefined();
  });

  it("should display current values in date and time pickers", async () => {
    const result = render(
      <MaintenanceMessageDateTimeSelection
        newMessageData={defaultMessageData}
        setNewMessageData={mockSetNewMessageData}
      />
    );

    await waitForVegaReady(result, 500);

    expect(
      result.container.querySelector('[data-vega-form="startDatePicker"]')
    ).toHaveValue("01-01-2024");
    expect(
      result.container.querySelector('[data-vega-form="startTimePicker"]')
    ).toHaveValue("10:00");
    expect(
      result.container.querySelector('[data-vega-form="endDatePicker"]')
    ).toHaveValue("01-02-2024");
    expect(
      result.container.querySelector('[data-vega-form="endTimePicker"]')
    ).toHaveValue("12:00");
  });

  it("should have required attribute on all pickers", async () => {
    const result = render(
      <MaintenanceMessageDateTimeSelection
        newMessageData={defaultMessageData}
        setNewMessageData={mockSetNewMessageData}
      />
    );

    await waitForVegaReady(result, 500);

    expect(
      result.container.querySelector('[data-vega-form="startDatePicker"]')
    ).toHaveAttribute("required");
    expect(
      result.container.querySelector('[data-vega-form="startTimePicker"]')
    ).toHaveAttribute("required");
    expect(
      result.container.querySelector('[data-vega-form="endDatePicker"]')
    ).toHaveAttribute("required");
    expect(
      result.container.querySelector('[data-vega-form="endTimePicker"]')
    ).toHaveAttribute("required");
  });

  it("should render with empty message data", async () => {
    const emptyData = {
      startDate: "",
      startTime: "",
      endDate: "",
      endTime: "",
    } as IMaintenanceMessageEntry;

    const result = render(
      <MaintenanceMessageDateTimeSelection
        newMessageData={emptyData}
        setNewMessageData={mockSetNewMessageData}
      />
    );

    await waitForVegaReady(result, 500);

    expect(
      result.container.querySelector('[data-vega-form="startDatePicker"]')
    ).toBeDefined();
    expect(
      result.container.querySelector('[data-vega-form="endDatePicker"]')
    ).toBeDefined();
  });
});
