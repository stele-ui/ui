import { render, screen } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { ThumbsUp } from "lucide-solid";
import { describe, expect, it, vi } from "vitest";
import { Bubble, BubbleAttachments, BubbleContent, BubbleReaction, BubbleReactions } from "./bubble";
import { Message, MessageContent } from "./message";

describe("Bubble", () => {
  it("renders with text and default option", () => {
    render(() => (
      <Bubble>
        <BubbleContent>Get the quarter report</BubbleContent>
      </Bubble>
    ));

    const bubble = screen.getByText("Get the quarter report").parentElement;
    expect(bubble).toHaveAttribute("data-slot", "bubble");
    expect(bubble).toHaveAttribute("data-variant", "outline");
    expect(bubble?.className).toContain("rounded-md");
  });

  it("takes the surface from the message", () => {
    render(() => (
      <Message role="user">
        <MessageContent>
          <Bubble>My line</Bubble>
        </MessageContent>
      </Message>
    ));

    const bubble = screen.getByText("My line");
    expect(bubble).toHaveAttribute("data-variant", "filled");
    expect(bubble.className).toContain("bg-tag");
  });

  it("Supports ghost and filled off-mail options", () => {
    render(() => (
      <>
        <Bubble variant="ghost" data-testid="ghost">
          Service box
        </Bubble>
        <Bubble variant="filled" data-testid="filled">
          Reline
        </Bubble>
      </>
    ));

    expect(screen.getByTestId("ghost").className).toContain("bg-transparent");
    expect(screen.getByTestId("filled").className).toContain("bg-tag");
  });

  it("Investing and responding", () => {
    render(() => (
      <Bubble>
        <BubbleContent>Done</BubbleContent>
        <BubbleAttachments>
          <span>report.pdf</span>
        </BubbleAttachments>
        <BubbleReactions>
          <BubbleReaction icon={<ThumbsUp />} count={2} aria-label="Useful" pressed />
        </BubbleReactions>
      </Bubble>
    ));

    const attachmentsGroup = screen.getByRole("group", { name: "Investments" });
    expect(attachmentsGroup).toHaveAttribute("data-slot", "bubble-attachments");
    expect(screen.getByText("report.pdf").parentElement).toBe(attachmentsGroup);
    expect(screen.getByRole("group", { name: "Reactions" })).toBeInTheDocument();

    const reaction = screen.getByRole("button", { name: "Useful" });
    expect(reaction).toHaveAttribute("aria-pressed", "true");
    expect(reaction).toHaveTextContent("2");
  });

  it("Switches the click reaction", () => {
    const [pressed, setPressed] = createSignal(false);
    render(() => (
      <BubbleReaction
        icon={<ThumbsUp />}
        aria-label="Useful"
        pressed={pressed()}
        onClick={() => setPressed((value) => !value)}
      />
    ));

    const reaction = screen.getByRole("button", { name: "Useful" });
    expect(reaction).toHaveAttribute("aria-pressed", "false");
    reaction.click();
    expect(reaction).toHaveAttribute("aria-pressed", "true");
  });

  it(":: Holds the answer: lists, paragraphs and code", () => {
    render(() => (
      <Bubble>
        <BubbleContent>
          <p>First paragraph</p>
          <ul>
            <li>List item</li>
          </ul>
          <pre>
            <code>const a = 1;</code>
          </pre>
        </BubbleContent>
      </Bubble>
    ));

    const content = screen.getByText("First paragraph").parentElement;
    expect(content).toHaveAttribute("data-slot", "bubble-content");
    // Lists and paragraphs come in ready-to-mark, so styles live
    // in BubbleContent classes, not demo classes.
    expect(content?.className).toContain("[&_ul]:list-disc");
    expect(content?.className).toContain("[&_p]:my-2");
    expect(content?.className).toContain("whitespace-pre-wrap");
    expect(screen.getByText("const a = 1;")).toBeInTheDocument();
  });

  it("Re-identifies class and drops attributes", () => {
    const onClick = vi.fn();
    render(() => (
      <Bubble class="custom-class" data-testid="bubble" onClick={onClick}>
        Text
      </Bubble>
    ));

    const bubble = screen.getByTestId("bubble");
    expect(bubble.className).toContain("custom-class");
    bubble.click();
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
