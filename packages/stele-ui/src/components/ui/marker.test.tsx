import { render, screen } from "@solidjs/testing-library";
import { Wrench } from "lucide-solid";
import { describe, expect, it } from "vitest";
import { Marker } from "./marker";

describe("Marker", () => {
  it("renders the divider with an accessible name and signature", () => {
    render(() => <Marker>Commencement of dialogue</Marker>);

    const separator = screen.getByRole("separator", { name: "Commencement of dialogue" });
    expect(separator).toHaveAttribute("data-slot", "marker");
    expect(separator).toHaveAttribute("data-variant", "separator");
    expect(separator).toHaveAttribute("aria-orientation", "horizontal");
    expect(screen.getByText("Commencement of dialogue")).toHaveAttribute("data-slot", "marker-label");
  });

  it("Takes a name from the prop label when the signature is collected from the markings", () => {
    render(() => (
      <Marker label="Step of the tool" icon={<Wrench />}>
        <span>Reading Files</span>
      </Marker>
    ));

    expect(screen.getByRole("separator", { name: "Step of the tool" })).toBeInTheDocument();
    expect(screen.getByText("Reading Files")).toBeInTheDocument();
  });

  it("in the non-note version, text as a normal content with authorized transfer", () => {
    render(() => <Marker variant="note">Model switched to Steel 4</Marker>);

    expect(screen.queryByRole("separator")).not.toBeInTheDocument();
    const label = screen.getByText("Model switched to Steel 4");
    expect(label.className).toContain("text-center");
    expect(label.className).not.toContain("whitespace-nowrap");
    const note = label.closest("[data-slot=marker]");
    expect(note).toHaveAttribute("data-variant", "note");
    expect(note?.className).toContain("text-muted-foreground");
  });

  it("allows the role and class to be re-defined", () => {
    render(() => <Marker class="custom-class" data-testid="marker" role="status" />);
    const marker = screen.getByTestId("marker");
    expect(marker.className).toContain("custom-class");
    expect(marker).toHaveAttribute("role", "status");
  });
});
