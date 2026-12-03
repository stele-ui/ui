import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Section, SectionDescription, SectionHeader, SectionTitle } from "./section";

describe("Section", () => {
  it("renders section with anchor and retreat to stiky hat", () => {
    render(() => (
      <Section id="api" title="API" description="Component props">
        <p>Table</p>
      </Section>
    ));

    const section = screen.getByText("API").closest("section");
    expect(section).not.toBeNull();
    expect(section).toHaveAttribute("id", "api");
    expect(section).toHaveAttribute("data-slot", "section");
    expect(section!.className).toContain("scroll-mt-header");
    expect(screen.getByText("Table")).toBeInTheDocument();
  });

  it("renders the heading of the h2 step and description", () => {
    render(() => <Section title="Variants" description="Six options for the button" />);

    expect(screen.getByRole("heading", { name: "Variants", level: 2 })).toBeInTheDocument();
    expect(screen.getByText("Six options for the button").className).toContain("text-muted-foreground");
  });

  it("No title or description of hat is rendezvous", () => {
    render(() => <Section data-testid="section">Content only</Section>);

    expect(screen.getByTestId("section")).toBeInTheDocument();
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
  });

  it("is collected manually from parts and takes an external class", () => {
    render(() => (
      <Section class="custom" data-testid="section">
        <SectionHeader>
          <SectionTitle>Accessibility</SectionTitle>
          <SectionDescription>Keyboard and ARIA</SectionDescription>
        </SectionHeader>
      </Section>
    ));

    expect(screen.getByTestId("section").className).toContain("custom");
    expect(screen.getByRole("heading", { name: "Accessibility" })).toBeInTheDocument();
  });

  it("Throws away arbitrary attributes", () => {
    render(() => <Section aria-label="Documentation section" data-testid="section" />);
    expect(screen.getByTestId("section")).toHaveAttribute("aria-label", "Documentation section");
  });

  it("connects section to title via aria-labelledby", () => {
    render(() => <Section title="API" description="Component props" data-testid="section" />);

    const section = screen.getByTestId("section");
    const heading = screen.getByRole("heading", { name: "API" });
    const labelledBy = section.getAttribute("aria-labelledby");

    expect(labelledBy).toBeTruthy();
    expect(heading).toHaveAttribute("id", labelledBy!);
  });

  it("does not sign the section without the title", () => {
    render(() => <Section data-testid="section">Content only</Section>);
    expect(screen.getByTestId("section")).not.toHaveAttribute("aria-labelledby");
  });
});
