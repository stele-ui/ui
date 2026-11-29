import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Info } from "lucide-solid";
import { Callout, CalloutDescription, CalloutIcon, CalloutTitle } from "./callout";

describe("Callout", () => {
  it("рендерится как ремарка с заголовком и пояснением", () => {
    render(() => (
      <Callout>
        <CalloutTitle>Как считается лимит</CalloutTitle>
        <CalloutDescription>Учитываются только активные задачи за 30 дней.</CalloutDescription>
      </Callout>
    ));

    const callout = screen.getByRole("note");
    expect(callout).toHaveAttribute("data-slot", "callout");
    expect(callout.className).toContain("border-l-2");
    expect(callout.className).toContain("bg-surface");
    expect(screen.getByText("Как считается лимит")).toHaveAttribute("data-slot", "callout-title");
  });

  it("без иконки не рисует слот иконки", () => {
    const { container } = render(() => (
      <Callout>
        <CalloutDescription>Просто ремарка.</CalloutDescription>
      </Callout>
    ));

    expect(container.querySelector("[data-slot=callout-icon]")).toBeNull();
  });

  it("применяет вариант и иконку-акцент", () => {
    const { container } = render(() => (
      <Callout variant="warning">
        <CalloutIcon>
          <Info />
        </CalloutIcon>
        <CalloutTitle>Осторожно</CalloutTitle>
      </Callout>
    ));

    const callout = screen.getByRole("note");
    expect(callout.className).toContain("border-l-warning");
    expect(callout).toHaveAttribute("data-variant", "warning");
    expect(container.querySelector("[data-slot=callout-icon]")).toHaveAttribute("aria-hidden", "true");
  });

  it("держит части без отступов абзаца — типографика страницы их не сдвигает", () => {
    render(() => (
      <Callout>
        <CalloutTitle>Как считается лимит</CalloutTitle>
        <CalloutDescription>Учитываются только активные задачи за 30 дней.</CalloutDescription>
      </Callout>
    ));

    // Части — это `<p>`: без `m-0` они ловят `margin-block` из prose-стилей
    // страницы-хозяина и разъезжаются на 24px.
    expect(screen.getByText("Как считается лимит").className).toContain("m-0");
    expect(screen.getByText("Учитываются только активные задачи за 30 дней.").className).toContain(
      "m-0",
    );
  });

  it("переопределяется классом снаружи и пробрасывает атрибуты", () => {
    render(() => (
      <Callout class="custom-callout" data-testid="callout" aria-label="Ремарка">
        <CalloutDescription>Текст</CalloutDescription>
      </Callout>
    ));

    const callout = screen.getByTestId("callout");
    expect(callout.className).toContain("custom-callout");
    expect(callout).toHaveAttribute("aria-label", "Ремарка");
  });
});
