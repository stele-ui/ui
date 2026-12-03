import { render, screen, waitFor } from "@solidjs/testing-library";
import { createSignal, For } from "solid-js";
import { describe, expect, it, vi } from "vitest";
import { MessageScroller } from "./message-scroller";

/** jsdom can’t spin: replace the area metrics and the event. */
function scrollTo(viewport: HTMLElement, metrics: { scrollTop: number; scrollHeight: number }) {
  Object.defineProperty(viewport, "scrollHeight", {
    value: metrics.scrollHeight,
    configurable: true,
  });
  Object.defineProperty(viewport, "clientHeight", { value: 400, configurable: true });
  viewport.scrollTop = metrics.scrollTop;
  viewport.dispatchEvent(new Event("scroll"));
}

function getViewport(): HTMLElement {
  const viewport = document.querySelector<HTMLElement>("[data-slot=message-scroller-viewport]");
  if (!viewport) throw new Error("No scroll area found");
  return viewport;
}

describe("MessageScroller", () => {
  it("renders the tape as a live region and not “roll“ to the page", () => {
    render(() => (
      <MessageScroller aria-label="Dialogue">
        <p>First message</p>
      </MessageScroller>
    ));

    const viewport = screen.getByRole("log", { name: "Dialogue" });
    expect(viewport).toHaveAttribute("aria-live", "polite");
    expect(viewport.className).toContain("overscroll-contain");
    expect(viewport.className).toContain("overflow-y-auto");

    const content = viewport.querySelector("[data-slot=message-scroller-content]");
    expect(content).toHaveTextContent("First message");
  });

  it("Marks the aria-busy tape during the generation", () => {
    render(() => <MessageScroller busy aria-label="Dialogue" />);
    expect(screen.getByRole("log", { name: "Dialogue" })).toHaveAttribute("aria-busy", "true");
  });

  it("does not show the return button while the user is downstairs", () => {
    render(() => <MessageScroller aria-label="Dialogue" />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("Shows the button with the number of new messages when the user reads history", async () => {
    render(() => (
      <MessageScroller aria-label="Dialogue" newMessageCount={3}>
        <p>Communication</p>
      </MessageScroller>
    ));

    scrollTo(getViewport(), { scrollTop: 0, scrollHeight: 1000 });

    const button = await screen.findByRole("button", { name: /new: 3/ });
    expect(button).toHaveAttribute("data-slot", "message-scroller-button");
    expect(button).toHaveTextContent("3");
  });

  it("Considers new messages themselves and drops the counter when returned", async () => {
    const [messages, setMessages] = createSignal<string[]>([]);
    render(() => (
      <MessageScroller aria-label="Dialogue">
        <For each={messages()}>{(text) => <p>{text}</p>}</For>
      </MessageScroller>
    ));

    const viewport = getViewport();
    scrollTo(viewport, { scrollTop: 0, scrollHeight: 1000 });

    setMessages(["One", "Two"]);
    const button = await screen.findByRole("button", { name: /new: 2/ });

    button.click();
    await waitFor(() => expect(screen.queryByRole("button")).not.toBeInTheDocument());
    expect(viewport.scrollTop).toBe(1000);
  });

  it("does not twist the counter when internal mutations of the existing message", async () => {
    render(() => (
      <MessageScroller aria-label="Dialogue">
        <div data-testid="existing-msg">
          <span>Printing...</span>
        </div>
      </MessageScroller>
    ));

    const viewport = getViewport();
    scrollTo(viewport, { scrollTop: 0, scrollHeight: 1000 });

    // A new DOM element (e.g. replacement indicator by bubble) appears inside the existing message)
    screen.getByTestId("existing-msg").append(document.createElement("p"));

    // Return button visible, but no new messages
    const button = await screen.findByRole("button", { name: "Latest reports" });
    expect(button).not.toHaveTextContent(/\d+/);
  });

  it("does not shut down the car scroll from the wheel down or touch the bottom of the tape", async () => {
    render(() => (
      <MessageScroller aria-label="Dialogue">
        <p>First</p>
      </MessageScroller>
    ));

    const viewport = getViewport();
    const inner = viewport.querySelector("[data-slot=message-scroller-content]");
    scrollTo(viewport, { scrollTop: 600, scrollHeight: 1000 });

    viewport.dispatchEvent(new WheelEvent("wheel", { deltaY: 80, bubbles: true }));
    viewport.dispatchEvent(new Event("touchstart", { bubbles: true }));

    Object.defineProperty(viewport, "scrollHeight", { value: 1200, configurable: true });
    inner?.append(document.createElement("p"));

    await waitFor(() => expect(viewport.scrollTop).toBe(1200));
  });

  it("load history at the upper limit and keep reading position", async () => {
    const onLoadMore = vi.fn();
    render(() => <MessageScroller aria-label="Dialogue" onLoadMore={onLoadMore} />);

    const viewport = getViewport();
    scrollTo(viewport, { scrollTop: 0, scrollHeight: 1000 });
    expect(onLoadMore).toHaveBeenCalledTimes(1);

    // The box of history up: the reading point should not jump to the beginning.
    Object.defineProperty(viewport, "scrollHeight", { value: 1400, configurable: true });
    viewport
      .querySelector("[data-slot=message-scroller-content]")
      ?.append(document.createElement("p"));

    await waitFor(() => expect(viewport.scrollTop).toBe(400));
  });

  it("does not drag down if the ribbon height has returned the distance to the “clicking“ threshold", async () => {
    render(() => (
      <MessageScroller aria-label="Dialogue">
        <p>Communication</p>
      </MessageScroller>
    ));

    const viewport = getViewport();
    const inner = viewport.querySelector("[data-slot=message-scroller-content]");
    // A man has gone up 100px and reads history.
    scrollTo(viewport, { scrollTop: 0, scrollHeight: 500 });
    viewport.dispatchEvent(new WheelEvent("wheel", { deltaY: -100, bubbles: true }));

    // The answer is printed: the tape is growing, and arithmetic says “you’re down“ again
    // (20px less than 24px) No sign of manual rolling
    // The tape would go down, even though a man reads history.
    Object.defineProperty(viewport, "scrollHeight", { value: 420, configurable: true });
    inner?.append(document.createElement("p"));

    expect(await screen.findByRole("button", { name: /new: 1/ })).toBeInTheDocument();
    expect(viewport.scrollTop).toBe(0);
  });

  it("transmits arbitrary attributes and the external class", () => {
    render(() => <MessageScroller class="custom-class" data-testid="scroller" />);
    const root = screen.getByTestId("scroller");
    expect(root.className).toContain("custom-class");
    expect(root).toHaveAttribute("data-slot", "message-scroller");
  });
});
