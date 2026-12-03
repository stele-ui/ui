import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "./table";

function renderTable() {
  return render(() => (
    <Table aria-label="Models">
      <TableCaption>March 2026 data</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Model</TableHead>
          <TableHead class="text-right">Voices</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow data-state="selected">
          <TableCell>stele-ui</TableCell>
          <TableCell class="mono">1 204</TableCell>
        </TableRow>
        <TableRow>
          <TableCell>rosherh</TableCell>
          <TableCell class="mono">860</TableCell>
        </TableRow>
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell>Total</TableCell>
          <TableCell class="mono">2 064</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  ));
}

describe("Table", () => {
  it("Re-deletion of the table with hat, body and basement", () => {
    renderTable();

    expect(screen.getByRole("table", { name: "Models" })).toHaveAttribute("data-slot", "table");
    expect(screen.getByRole("columnheader", { name: "Model" })).toHaveAttribute(
      "data-slot",
      "table-head",
    );
    expect(screen.getByRole("cell", { name: "stele-ui" })).toHaveAttribute(
      "data-slot",
      "table-cell",
    );
    expect(screen.getByText("March 2026 data")).toHaveAttribute("data-slot", "table-caption");
    expect(screen.getByText("Total").closest("tfoot")).toHaveAttribute("data-slot", "table-footer");
  });

  it("has a 44px hat, lines 56px and hailine dividers", () => {
    const { container } = renderTable();

    const head = container.querySelector("[data-slot=table-head]");
    expect(head?.className).toContain("h-control-lg");
    expect(head?.className).toContain("bg-surface");
    expect(head?.className).toContain("label-mono");
    expect(head?.className).toContain("sticky");
    expect(head?.className).toContain("top-(--spacing-header)");

    const cell = container.querySelector("[data-slot=table-cell]");
    expect(cell?.className).toContain("h-row");
    expect(cell?.className).toContain("border-b");
    expect(cell?.className).toContain("border-border");
  });

  it("Lights the selected line through the data-state", () => {
    const { container } = renderTable();

    const [selected, plain] = container.querySelectorAll("tbody [data-slot=table-row]");
    expect(selected).toHaveAttribute("data-state", "selected");
    expect(plain?.className).toContain("data-[state=selected]:bg-surface");
  });

  it("takes class from the outside and arbitrary attributes", () => {
    const { container } = render(() => (
      <Table class="custom" data-testid="table" aria-label="Empty" />
    ));

    expect(container.querySelector("[data-slot=table]")?.className).toContain("custom");
    expect(screen.getByTestId("table")).toHaveAttribute("aria-label", "Empty");
  });
});
