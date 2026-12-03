import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { TriangleAlert } from "lucide-solid";
import { Alert, AlertAction, AlertDescription, AlertIcon, AlertTitle } from "./alert";

describe("Alert", () => {
  it("renders the information message as status with title and description", () => {
    render(() => (
      <Alert>
        <AlertTitle>Black Sea is saved</AlertTitle>
        <AlertDescription>Only your team sees the changes.</AlertDescription>
      </Alert>
    ));

    const alert = screen.getByRole("status");
    expect(alert).toHaveAttribute("data-slot", "alert");
    expect(screen.getByText("Black Sea is saved")).toHaveAttribute("data-slot", "alert-title");
    expect(screen.getByText("Only your team sees the changes.")).toHaveAttribute(
      "data-slot",
      "alert-description",
    );
  });

  it("The urgent option is given to roll=alert and icon slots and actions", () => {
    const { container } = render(() => (
      <Alert variant="destructive">
        <AlertIcon>
          <TriangleAlert />
        </AlertIcon>
        <AlertTitle>Unable to save</AlertTitle>
        <AlertAction>
          <button type="button">Retry</button>
        </AlertAction>
      </Alert>
    ));

    const alert = screen.getByRole("alert");
    expect(alert).toHaveAttribute("data-variant", "destructive");
    expect(alert.className).toContain("border-destructive");
    expect(container.querySelector("[data-slot=alert-icon]")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
  });

  it("allows a role to be replaced when the status message is not", () => {
    render(() => (
      <Alert role="note" aria-label="A clue">
        <AlertTitle>A clue</AlertTitle>
      </Alert>
    ));

    expect(screen.getByRole("note", { name: "A clue" })).toBeInTheDocument();
  });

  it("Applys the option of access and is redefined by the outside class", () => {
    render(() => (
      <Alert variant="success" class="custom-alert">
        <AlertTitle>Done</AlertTitle>
      </Alert>
    ));

    const alert = screen.getByRole("status");
    expect(alert.className).toContain("border-success");
    expect(alert.className).toContain("custom-alert");
  });

  it("it takes effect in a narrow container", () => {
    const { container } = render(() => (
      <Alert variant="warning">
        <AlertIcon>
          <TriangleAlert />
        </AlertIcon>
        <AlertTitle>The place ends</AlertTitle>
        <AlertAction>
          <button type="button">Release</button>
        </AlertAction>
      </Alert>
    ));

    // The root is a container of a request, the action moves to the third line.
    expect(screen.getByRole("alert").className).toContain("@container");
    const action = container.querySelector("[data-slot=alert-action]");
    expect(action?.className).toContain("@max-[22rem]:row-start-3");
    expect(action?.className).toContain("@max-[22rem]:col-start-2");
  });

  it("Throws away arbitrary attributes", () => {
    render(() => (
      <Alert data-testid="alert" aria-live="off">
        <AlertTitle>Text</AlertTitle>
      </Alert>
    ));

    expect(screen.getByTestId("alert")).toHaveAttribute("aria-live", "off");
  });
});
