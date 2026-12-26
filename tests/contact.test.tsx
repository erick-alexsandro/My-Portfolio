// @vitest-environment jsdom

import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Contact } from "@/components/sections/contact";
import { launchEmailDraft } from "@/lib/email-draft";
import { dictionarySchema } from "@/lib/content/dictionary-schema";

vi.mock("@/lib/email-draft", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/email-draft")>()),
  launchEmailDraft: vi.fn(),
}));

const copy = dictionarySchema.shape.contact.parse({
  heading: "Contact",
  nameLabel: "Name",
  emailLabel: "Email",
  messageLabel: "Message",
  submitLabel: "Send message",
  submittingLabel: "Sending",
  sentMessage: "Message sent. I will reply soon.",
  errorMessage: "The message could not be sent.",
  mailtoSubjectPrefix: "Portfolio message from",
  mailtoNameLabel: "Name",
  mailtoEmailLabel: "Email",
  mailtoMessageLabel: "Message",
  validation: {
    nameMin: "Enter a name",
    nameMax: "Name too long",
    emailInvalid: "Enter a valid email",
    messageMin: "Write at least 10 characters",
    messageMax: "Message too long",
  },
});

const draft = {
  name: "Alex Example",
  email: "alex@example.com",
  message: "This is my draft message.",
};
const recipient = "portfolio@example.com";

function fillDraft() {
  fireEvent.change(screen.getByLabelText("Name"), {
    target: { value: draft.name },
  });
  fireEvent.change(screen.getByLabelText("Email"), {
    target: { value: draft.email },
  });
  fireEvent.change(screen.getByLabelText("Message"), {
    target: { value: draft.message },
  });
}

function expectRetainedDraft() {
  expect((screen.getByLabelText("Name") as HTMLInputElement).value).toBe(
    draft.name,
  );
  expect((screen.getByLabelText("Email") as HTMLInputElement).value).toBe(
    draft.email,
  );
  expect((screen.getByLabelText("Message") as HTMLTextAreaElement).value).toBe(
    draft.message,
  );
}

describe("contact email handoff", () => {
  beforeEach(() => vi.mocked(launchEmailDraft).mockReset());
  afterEach(cleanup);

  it.each([
    ["en", "Open email app", "Opening your email app…"],
    [
      "pt-br",
      "Abrir aplicativo de e-mail",
      "Abrindo seu aplicativo de e-mail…",
    ],
  ] as const)(
    "retains the draft and reports only opening in %s",
    async (locale, button, message) => {
      render(
        <Contact dict={copy} recipientEmail={recipient} locale={locale} />,
      );
      fillDraft();
      fireEvent.click(screen.getByRole("button", { name: button }));

      await waitFor(() =>
        expect(screen.getByRole("status").textContent).toBe(message),
      );
      expect(launchEmailDraft).toHaveBeenCalledWith(recipient, copy, draft);
      expect(screen.queryByText("Message sent. I will reply soon.")).toBeNull();
      expectRetainedDraft();

      fireEvent.click(screen.getByRole("button", { name: button }));
      await waitFor(() => expect(launchEmailDraft).toHaveBeenCalledTimes(2));
      expectRetainedDraft();
    },
  );

  it("retains the draft when launching fails", async () => {
    vi.mocked(launchEmailDraft).mockImplementationOnce(() => {
      throw new Error("Email app unavailable");
    });
    render(<Contact dict={copy} recipientEmail={recipient} locale="en" />);
    fillDraft();
    fireEvent.click(screen.getByRole("button", { name: "Open email app" }));
    await waitFor(() =>
      expect(screen.getByRole("status").textContent).toBe(
        "Could not open your email app. Please email me directly.",
      ),
    );
    expectRetainedDraft();
  });

  it("does not launch an invalid form", async () => {
    render(<Contact dict={copy} recipientEmail={recipient} locale="en" />);
    fireEvent.click(screen.getByRole("button", { name: "Open email app" }));
    await screen.findByText("Enter a name");
    expect(launchEmailDraft).not.toHaveBeenCalled();
    expect(screen.getByRole("status").textContent).toBe("");
  });
});
