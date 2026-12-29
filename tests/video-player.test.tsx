// @vitest-environment jsdom

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { createRef } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import VideoPlayer, {
  type VideoPlayerHandle,
} from "@/components/ui/video-player";

const media = {
  src: "/images/cover.png",
  video: "/preview.mp4",
  alt: "Example project",
};
let observer: IntersectionObserverCallback;
let reducedMotion = false;
let paused = true;

beforeEach(() => {
  paused = true;
  reducedMotion = false;
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({
      matches: reducedMotion,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: IntersectionObserverCallback) {
        observer = callback;
      }
      observe() {}
      disconnect() {}
    },
  );
  vi.spyOn(document, "hidden", "get").mockReturnValue(false);
  vi.spyOn(HTMLMediaElement.prototype, "paused", "get").mockImplementation(
    () => paused,
  );
  vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(function (
    this: HTMLMediaElement,
  ) {
    paused = false;
    this.dispatchEvent(new Event("play"));
    return Promise.resolve();
  });
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(function (
    this: HTMLMediaElement,
  ) {
    paused = true;
    this.dispatchEvent(new Event("pause"));
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function visibility(isIntersecting: boolean) {
  act(() =>
    observer(
      [{ isIntersecting } as IntersectionObserverEntry],
      {} as IntersectionObserver,
    ),
  );
}

describe("project video autoplay", () => {
  it("starts a detail video muted on first visibility and respects a manual pause", () => {
    const { container } = render(<VideoPlayer {...media} variant="detail" />);
    visibility(false);
    expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
    visibility(true);
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(1);
    expect(container.querySelector("video")?.muted).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Pause" }));
    visibility(false);
    visibility(true);
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Play" })).toBeTruthy();
  });

  it("preserves hover or focus-driven preview playback", () => {
    const ref = createRef<VideoPlayerHandle>();
    render(
      <VideoPlayer {...media} variant="preview" control="parent" ref={ref} />,
    );
    visibility(true);
    expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
    act(() => ref.current?.play());
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(1);
  });

  it("allows manual playback with reduced motion enabled", () => {
    reducedMotion = true;
    render(<VideoPlayer {...media} variant="detail" />);
    visibility(true);
    expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Play" }));
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(1);
  });
});
