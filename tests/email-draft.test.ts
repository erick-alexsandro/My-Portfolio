import { afterEach, expect, it, vi } from "vitest";
import { launchEmailDraft } from "@/lib/email-draft";

afterEach(() => vi.unstubAllGlobals());

it("hands the encoded draft to the browser as a mailto URL", () => {
  const assign = vi.fn();
  vi.stubGlobal("window", { location: { assign } });

  const result = launchEmailDraft(
    "portfolio@example.com",
    {
      mailtoSubjectPrefix: "Portfolio message from",
      mailtoNameLabel: "Name",
      mailtoEmailLabel: "Email",
      mailtoMessageLabel: "Message",
    },
    {
      name: "Alex & Sam",
      email: "alex+test@example.com",
      message: "Hello!\nCan we discuss A & B?",
    },
  );

  expect(result).toBeUndefined();
  expect(assign).toHaveBeenCalledTimes(1);
  const url = new URL(assign.mock.calls[0]?.[0]);
  expect(url.protocol).toBe("mailto:");
  expect(url.pathname).toBe("portfolio@example.com");
  expect(url.searchParams.get("subject")).toBe(
    "Portfolio message from Alex & Sam",
  );
  expect(url.searchParams.get("body")).toBe(
    "Name: Alex & Sam\nEmail: alex+test@example.com\n\nMessage:\nHello!\nCan we discuss A & B?",
  );
});
