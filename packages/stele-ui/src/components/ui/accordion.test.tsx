import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import {
  Accordion,
  AccordionContent,
  AccordionHeader,
  AccordionItem,
  AccordionTrigger,
} from "./accordion";

function Demo() {
  return (
    <Accordion defaultValue={["a11y"]} collapsible>
      <AccordionItem value="a11y">
        <AccordionHeader>
          <AccordionTrigger>Accessibility</AccordionTrigger>
        </AccordionHeader>
        <AccordionContent>Keyboard and ARIA are described below</AccordionContent>
      </AccordionItem>
      <AccordionItem value="api">
        <AccordionHeader>
          <AccordionTrigger>API</AccordionTrigger>
        </AccordionHeader>
        <AccordionContent>Table of props</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

describe("Accordion", () => {
  it("renders sections with headings and triggers", () => {
    render(() => <Demo />);

    expect(screen.getByRole("heading", { level: 3, name: "Accessibility" })).toBeInTheDocument();
    expect(screen.getAllByRole("button")).toHaveLength(2);
    expect(screen.getByText("Keyboard and ARIA are described below")).toBeInTheDocument();
  });

  it("Notes the Section and its related areas", () => {
    render(() => <Demo />);

    const trigger = screen.getByRole("button", { name: "Accessibility" });
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(trigger).toHaveAttribute("aria-controls");

    const panel = screen.getByRole("region");
    expect(panel).toHaveAttribute("aria-labelledby", trigger.id);
    expect(panel).toHaveTextContent("Keyboard and ARIA are described below");

    const inner = screen.getByText("Keyboard and ARIA are described below");
    expect(inner.className).toContain("pb-4");
  });

  it("calls both onChange and onValueChange when the section is switched", () => {
    const onChange = vi.fn();
    const onValueChange = vi.fn();

    render(() => (
      <Accordion defaultValue={["a11y"]} onChange={onChange} onValueChange={onValueChange}>
        <AccordionItem value="a11y">
          <AccordionHeader>
            <AccordionTrigger>Accessibility</AccordionTrigger>
          </AccordionHeader>
          <AccordionContent>Description</AccordionContent>
        </AccordionItem>
        <AccordionItem value="api">
          <AccordionHeader>
            <AccordionTrigger>API</AccordionTrigger>
          </AccordionHeader>
          <AccordionContent>Props</AccordionContent>
        </AccordionItem>
      </Accordion>
    ));

    screen.getByRole("button", { name: "API" }).click();

    expect(onChange).toHaveBeenCalledWith(["api"]);
    expect(onValueChange).toHaveBeenCalledWith(["api"]);
  });

  it("changes sections by click and closes the previous", () => {
    render(() => <Demo />);

    screen.getByRole("button", { name: "API" }).click();

    expect(screen.getByRole("button", { name: "API" })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: "Accessibility" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    const closed = screen
      .getByText("Keyboard and ARIA are described below")
      .closest('[data-slot="accordion-content"]');
    expect(closed).toHaveAttribute("inert");
    expect(screen.getByRole("region")).toHaveTextContent("Table of props");
  });

  it("does not reveal the disabled section", () => {
    render(() => (
      <Accordion>
        <AccordionItem value="locked" disabled>
          <AccordionHeader>
            <AccordionTrigger>Inaccessible Section</AccordionTrigger>
          </AccordionHeader>
          <AccordionContent>Hidden</AccordionContent>
        </AccordionItem>
      </Accordion>
    ));

    const trigger = screen.getByRole("button", { name: "Inaccessible Section" });
    expect(trigger).toBeDisabled();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("allows the class to be re-defined from the outside and throws out attributes", () => {
    render(() => (
      <Accordion class="custom" data-testid="accordion" aria-label="Frequent issues">
        <AccordionItem value="one" class="custom-item">
          <AccordionHeader>
            <AccordionTrigger class="custom-trigger">Question</AccordionTrigger>
          </AccordionHeader>
          <AccordionContent>Response</AccordionContent>
        </AccordionItem>
      </Accordion>
    ));

    expect(screen.getByTestId("accordion").className).toContain("custom");
    expect(screen.getByTestId("accordion")).toHaveAttribute("aria-label", "Frequent issues");
    expect(screen.getByRole("button", { name: "Question" }).className).toContain("custom-trigger");
  });
});
