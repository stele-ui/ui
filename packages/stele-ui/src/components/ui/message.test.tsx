import { render, screen } from "@solidjs/testing-library";
import { Copy } from "lucide-solid";
import { describe, expect, it, vi } from "vitest";
import { Bubble } from "./bubble";
import {
  Message,
  MessageAction,
  MessageActions,
  MessageAuthor,
  MessageAvatar,
  MessageContent,
  MessageHeader,
  MessageTime,
} from "./message";

describe("Message", () => {
  it("renders the user message with all slots and available name", () => {
    render(() => (
      <Message role="user">
        <MessageAvatar>R</MessageAvatar>
        <MessageContent>
          <MessageHeader>
            <MessageAuthor>You</MessageAuthor>
            <MessageTime datetime="2026-11-29T12:04:00Z">12:04</MessageTime>
          </MessageHeader>
          <Bubble>How does Solid work?</Bubble>
        </MessageContent>
      </Message>
    ));

    const message = screen.getByRole("article", { name: "User message" });
    expect(message).toHaveAttribute("data-slot", "message");
    expect(message).toHaveAttribute("data-role", "user");
    expect(screen.getByText("You")).toHaveAttribute("data-slot", "message-author");
    expect(screen.getByText("12:04")).toHaveAttribute("data-slot", "message-time");
    expect(screen.getByText("How does Solid work?")).toHaveAttribute("data-variant", "filled");
  });

  it("The model response is pressed left and painted on the card surface", () => {
    render(() => (
      <Message role="assistant">
        <MessageContent>
          <Bubble>Solid updates DoM point</Bubble>
        </MessageContent>
      </Message>
    ));

    const message = screen.getByRole("article", { name: "Assistant’s message" });
    expect(message.className).toContain("flex-row");

    const bubble = screen.getByText("Solid updates DoM point");
    expect(bubble.className).toContain("bg-card");
    expect(bubble.className).toContain("border-border");
  });

  it("causes action and gives the state of evaluation via aria-pressed", () => {
    const onCopy = vi.fn();
    render(() => (
      <Message role="assistant">
        <MessageContent>
          <Bubble>Response</Bubble>
          <MessageActions>
            <MessageAction aria-label="Copy" onClick={onCopy}>
              <Copy />
            </MessageAction>
            <MessageAction aria-label="Good answer" pressed />
          </MessageActions>
        </MessageContent>
      </Message>
    ));

    expect(screen.getByRole("group", { name: "Actions with communication" })).toBeInTheDocument();

    screen.getByRole("button", { name: "Copy" }).click();
    expect(onCopy).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Good answer" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "Copy" })).not.toHaveAttribute("aria-pressed");
  });

  it("Service message marked with a system role", () => {
    render(() => <Message role="system" data-testid="system" class="custom-class" />);
    const message = screen.getByTestId("system");
    expect(message).toHaveAttribute("data-role", "system");
    expect(message.className).toContain("custom-class");
  });

  it("allows the re-determination of the available name and alignment", () => {
    render(() => <Message role="user" align="start" aria-label="Your line" />);
    const message = screen.getByRole("article", { name: "Your line" });
    expect(message.className).toContain("flex-row");
  });
});
