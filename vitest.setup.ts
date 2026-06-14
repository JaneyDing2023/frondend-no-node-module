import "@testing-library/dom";
import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { TextEncoder } from "node:util";
import ResizeObserver from "resize-observer-polyfill";
import { afterEach, expect } from "vitest";
import {
  vegaToBeRequired,
  vegaToHaveColor,
  vegaToHaveIcon,
} from "./src/customVitestMatchers";
import "./src/vitestGlobalMocks";

global.ReadableStream = ReadableStream;
global.ResizeObserver = ResizeObserver;
global.TextEncoder = TextEncoder as typeof global.TextEncoder;
global.TextDecoder = TextDecoder;

expect.extend({
  vegaToBeRequired,
  vegaToHaveColor,
  vegaToHaveIcon,
});

afterEach(() => {
  cleanup();
});

// Global error handler to catch unhandled promise rejections
globalThis.addEventListener("unhandledrejection", (event) => {
  console.warn("Unhandled promise rejection:", event.reason);
  event.preventDefault();
});
