import { fireEvent, render, screen, waitFor } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "./hover-card";

describe("HoverCard", () => {
  it("раскрывает превью по наведению", async () => {
    render(() => (
      <HoverCard openDelay={0}>
        <HoverCardTrigger href="/u/rosherh">@rosherh</HoverCardTrigger>
        <HoverCardContent>
          <p class="text-sm font-bold">Рушер</p>
          <p class="text-sm text-muted-foreground">Автор кита Stele UI</p>
        </HoverCardContent>
      </HoverCard>
    ));

    expect(document.querySelector('[data-slot="hover-card-content"]')).toBeNull();

    fireEvent.pointerEnter(screen.getByRole("link", { name: "@rosherh" }));

    const content = await waitFor(() => {
      const node = document.querySelector('[data-slot="hover-card-content"]');
      expect(node).not.toBeNull();
      return node as HTMLElement;
    });

    expect(content).toHaveTextContent("Автор кита Stele UI");
    expect(content.className).toContain("shadow-popover");
  });

  it("закрывается по Escape", async () => {
    render(() => (
      <HoverCard openDelay={0}>
        <HoverCardTrigger href="/u/rosherh">@rosherh</HoverCardTrigger>
        <HoverCardContent>Превью</HoverCardContent>
      </HoverCard>
    ));

    fireEvent.pointerEnter(screen.getByRole("link", { name: "@rosherh" }));
    await waitFor(() =>
      expect(document.querySelector('[data-slot="hover-card-content"]')).not.toBeNull(),
    );

    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() =>
      expect(document.querySelector('[data-slot="hover-card-content"]')).toBeNull(),
    );
  });

  it("остаётся ссылкой и пробрасывает атрибуты с классом", async () => {
    render(() => (
      <HoverCard openDelay={0}>
        <HoverCardTrigger href="/u/rosherh" class="custom-trigger" data-testid="trigger">
          @rosherh
        </HoverCardTrigger>
        <HoverCardContent class="custom-card" data-testid="card">
          Превью
        </HoverCardContent>
      </HoverCard>
    ));

    const trigger = screen.getByTestId("trigger");
    expect(trigger).toHaveAttribute("href", "/u/rosherh");
    expect(trigger.className).toContain("custom-trigger");
    expect(trigger.className).toContain("underline");

    fireEvent.pointerEnter(trigger);

    const card = await screen.findByTestId("card");
    expect(card.className).toContain("custom-card");
    expect(card.className).toContain("w-80");
  });
});
