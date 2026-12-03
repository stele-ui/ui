import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Inbox } from "lucide-solid";
import { Empty } from "./empty";

describe("Empty", () => {
  it("without props shows meaningful text, not plug", () => {
    render(() => <Empty />);

    const empty = screen.getByText("No data yet").closest("[data-slot=empty]");
    expect(empty).toHaveAttribute("data-slot", "empty");
    expect(screen.getByText("New data will appear here when available.")).toBeInTheDocument();
  });

  it("He’s not talking to the screenr until they ask him to speak", () => {
    render(() => <Empty title="Static void" />);

    // Static block is part of the markup, not Live-region: otherwise page
    // With four empty states, it’ll be all four at once.
    expect(screen.getByText("Static void").closest("[data-slot=empty]")).not.toHaveAttribute(
      "role",
    );
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("c Announci declares state as status", () => {
    render(() => <Empty announce title="No application yet" />);

    expect(screen.getByRole("status")).toHaveAttribute("data-slot", "empty");
  });

  it("lets you play the role manually and it’s stronger than announce", () => {
    render(() => <Empty announce role="note" aria-label="A Clear List" />);

    expect(screen.getByRole("note", { name: "A Clear List" })).toBeInTheDocument();
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("it sets the icon, title, description and action", () => {
    const { container } = render(() => (
      <Empty
        icon={<Inbox />}
        title="No application yet"
        description="Send the first application, she’ll be here."
        action={<button type="button">Create Application</button>}
      />
    ));

    expect(screen.getByText("No application yet")).toHaveAttribute("data-slot", "empty-title");
    expect(screen.getByText("Send the first application, she’ll be here.")).toHaveAttribute(
      "data-slot",
      "empty-description",
    );
    expect(container.querySelector("[data-slot=empty-icon]")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByRole("button", { name: "Create Application" })).toBeInTheDocument();
  });

  it("Supports compact size and grade redefinition", () => {
    render(() => <Empty size="sm" class="custom-empty" title="Empty" />);

    const empty = screen.getByText("Empty").closest("[data-slot=empty]");
    expect(empty?.className).toContain("py-8");
    expect(empty?.className).toContain("custom-empty");
  });

  it("does not deviate from the paragraph, the printing of the page does not change it", () => {
    render(() => <Empty title="No application yet" description="Send the first application." />);

    // Description — this `<p>`:: without `m-0` It’s catching `margin-block` from prose-steel
    // The host page and it’s getting off the headline.
    expect(screen.getByText("Send the first application.").className).toContain("m-0");
  });

  it("Throws away arbitrary attributes", () => {
    render(() => <Empty data-testid="empty" aria-label="A Clear List" />);

    expect(screen.getByTestId("empty")).toHaveAttribute("aria-label", "A Clear List");
  });
});
