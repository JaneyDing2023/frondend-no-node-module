import { IMaintenanceMessageEntry } from "@/components/Management/Maintenance/Shared/MaintenanceMessageEntryContent.types";
import { FormFieldStatusMeta } from "@globalpayments/vega";
import {
  dateRangeValidator,
  dateValidator,
} from "./MaintenanceMessageDateTimeValidation";

function futureDate(daysAhead: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${month}-${day}-${d.getFullYear()}`;
}

function pastDate(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${month}-${day}-${d.getFullYear()}`;
}

function futureTime(minutesAhead: number): string {
  const d = new Date();
  d.setMinutes(d.getMinutes() + minutesAhead);
  const hours = String(d.getHours()).padStart(2, "0");
  const minutes = String(d.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

function pastTime(minutesAgo: number): string {
  const d = new Date();
  d.setMinutes(d.getMinutes() - minutesAgo);
  const hours = String(d.getHours()).padStart(2, "0");
  const minutes = String(d.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

const activeStatus: FormFieldStatusMeta = {
  disabled: false,
  visible: true,
  touched: true,
  modified: true,
};

const disabledStatus: FormFieldStatusMeta = {
  disabled: true,
  visible: true,
  touched: true,
  modified: true,
};

const hiddenStatus: FormFieldStatusMeta = {
  disabled: false,
  visible: false,
  touched: true,
  modified: true,
};

const untouchedStatus: FormFieldStatusMeta = {
  disabled: false,
  visible: true,
  touched: false,
  modified: false,
};

describe("dateValidator", () => {
  describe("canEvaluate", () => {
    it("should return true for string input that is not disabled and is visible", () => {
      const validator = dateValidator(false, "Start", futureDate(1));
      expect(validator.canEvaluate("test", activeStatus)).toBe(true);
    });

    it("should return false for non-string input", () => {
      const validator = dateValidator(false, "Start", futureDate(1));
      expect(validator.canEvaluate(123, activeStatus)).toBe(false);
    });

    it("should return false when disabled", () => {
      const validator = dateValidator(false, "Start", futureDate(1));
      expect(validator.canEvaluate("test", disabledStatus)).toBe(false);
    });

    it("should return false when not visible", () => {
      const validator = dateValidator(false, "Start", futureDate(1));
      expect(validator.canEvaluate("test", hiddenStatus)).toBe(false);
    });
  });

  describe("shouldShowError", () => {
    it("should return true when not disabled, visible, and touched", () => {
      const validator = dateValidator(false, "Start", futureDate(1));
      expect(validator.shouldShowError(activeStatus)).toBe(true);
    });

    it("should return false when disabled", () => {
      const validator = dateValidator(false, "Start", futureDate(1));
      expect(validator.shouldShowError(disabledStatus)).toBe(false);
    });

    it("should return false when not visible", () => {
      const validator = dateValidator(false, "Start", futureDate(1));
      expect(validator.shouldShowError(hiddenStatus)).toBe(false);
    });

    it("should return false when untouched and unmodified", () => {
      const validator = dateValidator(false, "Start", futureDate(1));
      expect(validator.shouldShowError(untouchedStatus)).toBe(false);
    });
  });

  describe("evaluate", () => {
    it("should return valid for a future date without time", async () => {
      const validator = dateValidator(false, "Start", futureDate(1));
      const result = await validator.evaluate();
      expect(result.isValid).toBe(true);
      expect(result.message).toBe("");
    });

    it("should return valid for a date 29 days in the future", async () => {
      const validator = dateValidator(false, "Start", futureDate(29));
      const result = await validator.evaluate();
      expect(result.isValid).toBe(true);
      expect(result.message).toBe("");
    });

    it("should return valid for a future date with future time", async () => {
      const validator = dateValidator(
        false,
        "Start",
        futureDate(1),
        futureTime(30)
      );
      const result = await validator.evaluate();
      expect(result.isValid).toBe(true);
      expect(result.message).toBe("");
    });

    it("should return invalid for a past date without time", async () => {
      const validator = dateValidator(false, "Start", pastDate(2));
      const result = await validator.evaluate();
      expect(result.isValid).toBe(false);
      expect(result.message).toBe("Start date cannot be in the past.");
    });

    it("should return invalid for a past date-time with date message", async () => {
      const validator = dateValidator(
        false,
        "Start",
        pastDate(1),
        pastTime(60)
      );
      const result = await validator.evaluate();
      expect(result.isValid).toBe(false);
      expect(result.message).toBe("Start date-time cannot be in the past.");
    });

    it("should return invalid for a past date-time with space message for time picker", async () => {
      const validator = dateValidator(true, "Start", pastDate(1), pastTime(60));
      const result = await validator.evaluate();
      expect(result.isValid).toBe(false);
      expect(result.message).toBe(" ");
    });

    it("should return invalid for past date with space message for time picker", async () => {
      const validator = dateValidator(true, "Start", pastDate(2));
      const result = await validator.evaluate();
      expect(result.isValid).toBe(false);
      expect(result.message).toBe(" ");
    });

    it("should use End type in error messages", async () => {
      const validator = dateValidator(false, "End", pastDate(2));
      const result = await validator.evaluate();
      expect(result.isValid).toBe(false);
      expect(result.message).toBe("End date cannot be in the past.");
    });

    it("should use End type in date-time error messages", async () => {
      const validator = dateValidator(false, "End", pastDate(1), pastTime(60));
      const result = await validator.evaluate();
      expect(result.isValid).toBe(false);
      expect(result.message).toBe("End date-time cannot be in the past.");
    });

    it("should return valid when date is empty", async () => {
      const validator = dateValidator(false, "Start", "");
      const result = await validator.evaluate();
      expect(result.isValid).toBe(true);
      expect(result.message).toBe("");
    });
  });
});

describe("dateRangeValidator", () => {
  function buildMessageDate(
    overrides: Partial<IMaintenanceMessageEntry> = {}
  ): IMaintenanceMessageEntry {
    return {
      applications: [],
      timeZone: "UTC",
      startDate: "",
      startTime: "",
      endDate: "",
      endTime: "",
      messages: [],
      ...overrides,
    };
  }

  describe("canEvaluate", () => {
    it("should return true for string input that is not disabled and is visible", () => {
      const validator = dateRangeValidator(false, buildMessageDate());
      expect(validator.canEvaluate("test", activeStatus)).toBe(true);
    });

    it("should return false for non-string input", () => {
      const validator = dateRangeValidator(false, buildMessageDate());
      expect(validator.canEvaluate(123, activeStatus)).toBe(false);
    });

    it("should return false when disabled", () => {
      const validator = dateRangeValidator(false, buildMessageDate());
      expect(validator.canEvaluate("test", disabledStatus)).toBe(false);
    });
  });

  describe("shouldShowError", () => {
    it("should return true when not disabled, visible, and touched", () => {
      const validator = dateRangeValidator(false, buildMessageDate());
      expect(validator.shouldShowError(activeStatus)).toBe(true);
    });

    it("should return false when disabled", () => {
      const validator = dateRangeValidator(false, buildMessageDate());
      expect(validator.shouldShowError(disabledStatus)).toBe(false);
    });

    it("should return false when untouched and unmodified", () => {
      const validator = dateRangeValidator(false, buildMessageDate());
      expect(validator.shouldShowError(untouchedStatus)).toBe(false);
    });
  });

  describe("evaluate", () => {
    it("should return valid when end date-time is after start date-time", async () => {
      const messageDate = buildMessageDate({
        startDate: futureDate(1),
        startTime: "10:00",
        endDate: futureDate(2),
        endTime: "10:00",
      });
      const validator = dateRangeValidator(false, messageDate);
      const result = await validator.evaluate();
      expect(result.isValid).toBe(true);
      expect(result.message).toBe("");
    });

    it("should return invalid when end date-time is before start date-time", async () => {
      const messageDate = buildMessageDate({
        startDate: futureDate(2),
        startTime: "10:00",
        endDate: futureDate(1),
        endTime: "10:00",
      });
      const validator = dateRangeValidator(false, messageDate);
      const result = await validator.evaluate();
      expect(result.isValid).toBe(false);
      expect(result.message).toBe("Start date cannot be after end date.");
    });

    it("should return space message for time picker when end is before start", async () => {
      const messageDate = buildMessageDate({
        startDate: futureDate(2),
        startTime: "10:00",
        endDate: futureDate(1),
        endTime: "10:00",
      });
      const validator = dateRangeValidator(true, messageDate);
      const result = await validator.evaluate();
      expect(result.isValid).toBe(false);
      expect(result.message).toBe(" ");
    });

    it("should return invalid when start and end date-time are the same", async () => {
      const date = futureDate(1);
      const messageDate = buildMessageDate({
        startDate: date,
        startTime: "10:00",
        endDate: date,
        endTime: "10:00",
      });
      const validator = dateRangeValidator(false, messageDate);
      const result = await validator.evaluate();
      expect(result.isValid).toBe(false);
      expect(result.message).toBe("Start date cannot be the same as end date.");
    });

    it("should return space message for time picker when dates are the same", async () => {
      const date = futureDate(1);
      const messageDate = buildMessageDate({
        startDate: date,
        startTime: "10:00",
        endDate: date,
        endTime: "10:00",
      });
      const validator = dateRangeValidator(true, messageDate);
      const result = await validator.evaluate();
      expect(result.isValid).toBe(false);
      expect(result.message).toBe(" ");
    });

    it("should return valid when any date or time field is missing", async () => {
      const messageDate = buildMessageDate({
        startDate: futureDate(1),
        startTime: "10:00",
        endDate: "",
        endTime: "",
      });
      const validator = dateRangeValidator(false, messageDate);
      const result = await validator.evaluate();
      expect(result.isValid).toBe(true);
      expect(result.message).toBe("");
    });

    it("should return valid when only start fields are provided", async () => {
      const messageDate = buildMessageDate({
        startDate: futureDate(1),
        startTime: "10:00",
      });
      const validator = dateRangeValidator(false, messageDate);
      const result = await validator.evaluate();
      expect(result.isValid).toBe(true);
      expect(result.message).toBe("");
    });
  });
});
