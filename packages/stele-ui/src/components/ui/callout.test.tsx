import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Info } from "lucide-solid";
import { Callout, CalloutDescription, CalloutIcon, CalloutTitle } from "./callout";

describe("Callout", () => {
  it("is branded as a title and explanation", () => {
    render(() => (
      <Callout>
        <CalloutTitle>As considered limit</CalloutTitle>
        <CalloutDescription>Only active tasks in 30 days are considered.</CalloutDescription>
      </Callout>
    ));

    const callout = screen.getByRole("note");
    expect(callout).toHaveAttribute("data-slot", "callout");
    expect(callout.className).toContain("border-l-2");
    expect(callout.className).toContain("bg-surface");
    expect(screen.getByText("As considered limit")).toHaveAttribute("data-slot", "callout-title");
  });

  it("No iconic racks", () => {
    const { container } = render(() => (
      <Callout>
        <CalloutDescription>It’s just a recoup.</CalloutDescription>
      </Callout>
    ));

    expect(container.querySelector("[data-slot=callout-icon]")).toBeNull();
  });

  it("Applys the icon-advantage option", () => {
    const { container } = render(() => (
      <Callout variant="warning">
        <CalloutIcon>
          <Info />
        </CalloutIcon>
        <CalloutTitle>Careful</CalloutTitle>
      </Callout>
    ));

    const callout = screen.getByRole("note");
    expect(callout.className).toContain("border-l-warning");
    expect(callout).toHaveAttribute("data-variant", "warning");
    expect(container.querySelector("[data-slot=callout-icon]")).toHaveAttribute("aria-hidden", "true");
  });

  it("Keeps parts without indenting the paragraph, the page printing does not change them", () => {
    render(() => (
      <Callout>
        <CalloutTitle>As considered limit</CalloutTitle>
        <CalloutDescription>Only active tasks in 30 days are considered.</CalloutDescription>
      </Callout>
    ));

    // Parts are `<p>`:: without `m-0` They catch `margin-block` from prose-steel
    // The owner pages and travels 24px.
    expect(screen.getByText("As considered limit").className).toContain("m-0");
    expect(screen.getByText("Only active tasks in 30 days are considered.").className).toContain(
      "m-0",
    );
  });

  it("Redefined by the class outside and dropped attributes", () => {
    render(() => (
      <Callout class="custom-callout" data-testid="callout" aria-label="Make">
        <CalloutDescription>Text</CalloutDescription>
      </Callout>
    ));

    const callout = screen.getByTestId("callout");
    expect(callout.className).toContain("custom-callout");
    expect(callout).toHaveAttribute("aria-label", "Make");
  });
});
