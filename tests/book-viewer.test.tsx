// @vitest-environment jsdom

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BookSection } from "@/components/sections/book-section";
import { dominantCoverColor } from "@/lib/book/cover-color";
import {
  advanceBookHinges,
  bookHingesSettled,
  initialBookPose,
  restingBookHinges,
} from "@/lib/book/book-motion";

const observers: {
  target?: Element;
  callback: IntersectionObserverCallback;
}[] = [];
let reducedMotion = false;

beforeEach(() => {
  observers.length = 0;
  reducedMotion = false;
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      private entry: (typeof observers)[number];
      constructor(callback: IntersectionObserverCallback) {
        this.entry = { callback };
        observers.push(this.entry);
      }
      observe(target: Element) {
        this.entry.target = target;
      }
      disconnect() {}
    },
  );
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({
      matches: reducedMotion,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function enterViewport(target: Element) {
  const observer = observers.find((item) => item.target === target);
  if (!observer) throw new Error("Missing viewport observer");
  act(() =>
    observer.callback(
      [{ isIntersecting: true } as IntersectionObserverEntry],
      {} as IntersectionObserver,
    ),
  );
}

describe("homepage book viewer", () => {
  const title = "Example book";
  const cover =
    "https://example.supabase.co/storage/v1/object/public/books/cover.png";

  it("loads near the viewport and starts its entrance only when visible", async () => {
    const { container } = render(
      <BookSection title={title} cover={cover} locale="en" />,
    );
    expect(screen.getByText(title)).toBeTruthy();
    expect(screen.getByText("Book I’m reading")).toBeTruthy();
    expect(screen.queryByRole("heading")).toBeNull();
    expect(container.querySelector("img")).toBeNull();

    enterViewport(container.querySelector("section")!);
    const stage = await screen.findByRole("group", {
      name: `3D view of ${title}`,
    });
    const model = stage.querySelector<HTMLElement>("[data-book-model]")!;
    expect(model.querySelector("img")?.src).toBe(cover);
    expect(stage.getAttribute("data-book-state")).toBe("waiting");
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByText(/Drag or use/)).toBeNull();
    expect(stage.tabIndex).toBe(-1);

    enterViewport(stage);
    expect(stage.getAttribute("data-book-state")).toBe("entering");
    // jsdom lacks AnimationEvent, so React listens for the WebKit fallback.
    fireEvent(model, new Event("webkitAnimationEnd", { bubbles: true }));
    expect(stage.getAttribute("data-book-state")).toBe("ready");
    expect(model.style.getPropertyValue("--book-yaw")).toBe("-12deg");
    expect(model.style.getPropertyValue("--book-opening")).toBe("3deg");
    expect(stage.tabIndex).toBe(0);
  });

  it("skips entrance motion, limits orbit, and does not intercept zoom or scrolling", async () => {
    reducedMotion = true;
    const { container } = render(
      <BookSection title={title} cover={cover} locale="pt-br" />,
    );
    enterViewport(container.querySelector("section")!);
    const stage = await screen.findByRole("group", {
      name: `Visualização 3D de ${title}`,
    });
    enterViewport(stage);
    expect(stage.getAttribute("data-book-state")).toBe("ready");

    const model = stage.querySelector<HTMLElement>("[data-book-model]")!;
    for (let index = 0; index < 10; index++) {
      fireEvent.keyDown(stage, { key: "ArrowUp" });
    }
    expect(model.style.getPropertyValue("--book-pitch")).toBe("85deg");
    expect(screen.getByText("Livro que estou lendo")).toBeTruthy();
    fireEvent.keyDown(stage, { key: "ArrowRight" });
    expect(model.style.getPropertyValue("--book-yaw")).toBe("3deg");
    fireEvent.keyDown(stage, { key: "Home" });
    expect(model.style.getPropertyValue("--book-yaw")).toBe("-12deg");
    expect(model.style.getPropertyValue("--book-opening")).toBe("3deg");
    for (let index = 0; index < 12; index++)
      fireEvent.keyDown(stage, { key: "ArrowRight" });
    expect(model.style.getPropertyValue("--book-opening")).toBe("42deg");
    for (let index = 0; index < 12; index++)
      fireEvent.keyDown(stage, { key: "ArrowRight" });
    expect(model.style.getPropertyValue("--book-opening")).toBe("3deg");
    const originalStyle = model.getAttribute("style");
    expect(fireEvent.keyDown(stage, { key: "+" })).toBe(true);
    expect(fireEvent.keyDown(stage, { key: "-" })).toBe(true);
    expect(fireEvent.wheel(stage, { deltaY: -1000 })).toBe(true);
    expect(fireEvent.wheel(model, { deltaY: -1000 })).toBe(true);
    expect(model.getAttribute("style")).toBe(originalStyle);
    expect(model.parentElement?.style.getPropertyValue("--book-zoom")).toBe("");
  });

  it("uses the dominant cover color for the book material and keeps only the spine title", async () => {
    const pixels = new Uint8ClampedArray([
      248, 248, 248, 255, 253, 252, 250, 255, 250, 250, 249, 255, 20, 70, 180,
      255, 0, 0, 0, 0,
    ]);
    expect(dominantCoverColor(pixels)).toEqual({
      color: "rgb(250, 250, 249)",
      ink: "#17191a",
    });
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
      drawImage: vi.fn(),
      getImageData: () => ({ data: pixels }),
    } as unknown as CanvasRenderingContext2D);
    const { container } = render(
      <BookSection title={title} cover={cover} locale="en" />,
    );
    enterViewport(container.querySelector("section")!);
    const stage = await screen.findByRole("group", {
      name: `3D view of ${title}`,
    });
    const model = stage.querySelector<HTMLElement>("[data-book-model]")!;
    const image = model.querySelector("img")!;
    Object.defineProperties(image, {
      naturalWidth: { value: 400 },
      naturalHeight: { value: 600 },
    });
    fireEvent.load(image);
    expect(model.style.getPropertyValue("--book-color")).toBe(
      "rgb(250, 250, 249)",
    );
    expect(model.style.getPropertyValue("--book-ink")).toBe("#17191a");
    expect(model.textContent).toBe(title);
    expect(model.querySelector("[data-book-back-cover]")?.textContent).toBe("");
  });

  it("drives each page hinge independently while dragging and settles after release", async () => {
    const frames = new Map<number, FrameRequestCallback>();
    let nextFrame = 0;
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
      frames.set(++nextFrame, callback);
      return nextFrame;
    });
    vi.stubGlobal("cancelAnimationFrame", (id: number) => frames.delete(id));
    const { container } = render(
      <BookSection title={title} cover={cover} locale="en" />,
    );
    enterViewport(container.querySelector("section")!);
    const stage = await screen.findByRole("group", {
      name: `3D view of ${title}`,
    });
    Object.defineProperty(stage, "setPointerCapture", { value: vi.fn() });
    const model = stage.querySelector<HTMLElement>("[data-book-model]")!;
    enterViewport(stage);
    fireEvent(model, new Event("webkitAnimationEnd", { bubbles: true }));
    const angle = (name: string) =>
      parseFloat(model.style.getPropertyValue(name));
    let time = performance.now();
    function animate(count: number) {
      act(() => {
        for (let index = 0; index < count; index++) {
          time += 16;
          const callbacks = [...frames.values()];
          frames.clear();
          callbacks.forEach((callback) => callback(time));
        }
      });
    }
    fireEvent.pointerDown(stage, {
      pointerId: 1,
      button: 0,
      clientX: 100,
      clientY: 100,
    });
    fireEvent.pointerMove(stage, { pointerId: 1, clientX: 150, clientY: 100 });
    expect(stage.getAttribute("data-dragging")).toBe("true");
    expect(angle("--book-opening")).toBe(3);
    animate(6);
    const opened = angle("--book-opening");
    expect(opened).toBeGreaterThan(5);
    expect(angle("--upper-page-angle")).toBeGreaterThan(1.5);
    expect(angle("--lower-page-angle")).toBeGreaterThan(0.36);
    expect(angle("--upper-page-angle")).not.toBeCloseTo(opened * 0.5);
    fireEvent.pointerMove(stage, { pointerId: 1, clientX: 100, clientY: 100 });
    animate(20);
    expect(angle("--book-opening")).toBeLessThan(opened);
    fireEvent.pointerCancel(stage, { pointerId: 1 });
    animate(180);
    expect(stage.getAttribute("data-dragging")).toBe("false");
    expect(angle("--book-opening")).toBe(3);
    expect(angle("--upper-page-angle")).toBe(1.5);
    expect(angle("--lower-page-angle")).toBeCloseTo(0.36);
    expect(frames.size).toBe(0);
  });

  it("keeps the individual hinged stacks inside the cover during rapid reversals", () => {
    const rest = restingBookHinges(initialBookPose);
    let hinges = rest;
    for (const drive of [1, -1, 1, -1, 0]) {
      for (let step = 0; step < 24; step++) {
        hinges = advanceBookHinges(hinges, rest, drive, 0.016);
        expect(hinges.lower.angle).toBeGreaterThanOrEqual(0);
        expect(hinges.upper.angle).toBeGreaterThanOrEqual(hinges.lower.angle);
        expect(hinges.cover.angle).toBeGreaterThanOrEqual(hinges.upper.angle);
        expect(hinges.cover.angle).toBeLessThanOrEqual(68);
      }
    }
    for (let step = 0; step < 180; step++)
      hinges = advanceBookHinges(hinges, rest, 0, 0.016);
    expect(bookHingesSettled(hinges, rest)).toBe(true);
  });
});
