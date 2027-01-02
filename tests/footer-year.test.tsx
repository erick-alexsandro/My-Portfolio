// @vitest-environment jsdom

import { act, cleanup, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import { CurrentYear } from "@/components/layout/current-year";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

it("hydrates a cached server year and updates when the year changes", () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2030, 11, 31, 23, 59, 30));
  const container = document.createElement("div");
  document.body.append(container);
  const component = <CurrentYear initialYear={2029} />;
  container.innerHTML = renderToString(component);
  expect(container.textContent).toBe("2029");
  const onRecoverableError = vi.fn();
  render(component, { container, hydrate: true, onRecoverableError });
  expect(screen.getByText("2030")).toBeTruthy();
  expect(onRecoverableError).not.toHaveBeenCalled();

  act(() => vi.advanceTimersByTime(60_000));
  expect(screen.getByText("2031")).toBeTruthy();
});
