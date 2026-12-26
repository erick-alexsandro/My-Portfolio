// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Gallery } from "@/components/gallery/gallery";

const images = [
  { key: "first.png", src: "/first.png", alt: "First image" },
  { key: "second.png", src: "/second.png", alt: "Second image" },
];
const gallery = <Gallery images={images} seed={421} locale="en" />;

describe("gallery client behavior", () => {
  beforeEach(() => {
    // jsdom does not implement native dialog methods or default Escape behavior.
    Object.defineProperties(HTMLDialogElement.prototype, {
      showModal: {
        configurable: true,
        value(this: HTMLDialogElement) {
          this.open = true;
        },
      },
      close: {
        configurable: true,
        value(this: HTMLDialogElement) {
          this.open = false;
        },
      },
    });
  });

  afterEach(() => {
    cleanup();
    Reflect.deleteProperty(HTMLDialogElement.prototype, "showModal");
    Reflect.deleteProperty(HTMLDialogElement.prototype, "close");
    vi.restoreAllMocks();
  });

  it.each(["close button", "cancel event", "backdrop"])(
    "opens the selected image and restores focus after %s dismissal",
    (method) => {
      render(gallery);
      const trigger = screen.getByRole("button", {
        name: "Open image: Second image",
      });
      trigger.focus();
      fireEvent.click(trigger);

      const dialog = screen.getByRole("dialog", {
        name: "Image viewer: Second image",
      });
      const close = screen.getByRole("button", { name: "Close image" });
      expect(dialog.hasAttribute("open")).toBe(true);
      expect(dialog.querySelector("img")?.getAttribute("src")).toBe(
        "/second.png",
      );
      expect(document.activeElement).toBe(close);

      if (method === "close button") fireEvent.click(close);
      if (method === "cancel event") {
        // Native Escape dispatches cancel; jsdom cannot generate it from a key.
        fireEvent(dialog, new Event("cancel", { cancelable: true }));
      }
      if (method === "backdrop") {
        vi.spyOn(dialog, "getBoundingClientRect").mockReturnValue(
          new DOMRect(100, 100, 200, 200),
        );
        fireEvent.pointerDown(dialog, { clientX: 150, clientY: 150 });
        fireEvent.click(dialog, { clientX: 150, clientY: 150 });
        expect(screen.getByRole("dialog")).toBe(dialog);
        fireEvent.pointerDown(dialog, { clientX: 10, clientY: 10 });
        fireEvent.click(dialog, { clientX: 10, clientY: 10 });
      }

      expect(screen.queryByRole("dialog")).toBeNull();
      expect(document.activeElement).toBe(trigger);
    },
  );

  it("hydrates the gallery's server markup with the same seed and image order", () => {
    const container = document.createElement("div");
    document.body.append(container);
    container.innerHTML = renderToString(gallery);
    const before = container.innerHTML;
    const onRecoverableError = vi.fn();
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});

    render(gallery, { container, hydrate: true, onRecoverableError });

    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(consoleError).not.toHaveBeenCalled();
    expect(container.innerHTML).toBe(before);
    expect(
      [...container.querySelectorAll("[data-gallery-key]")].map((button) =>
        button.getAttribute("data-gallery-key"),
      ),
    ).toEqual(images.map((image) => image.key));
    fireEvent.click(
      screen.getByRole("button", { name: "Open image: First image" }),
    );
    expect(screen.getByRole("dialog")).toBeTruthy();
  });
});
