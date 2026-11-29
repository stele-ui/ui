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
    <Table aria-label="Модели">
      <TableCaption>Данные за март 2026</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Модель</TableHead>
          <TableHead class="text-right">Голоса</TableHead>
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
          <TableCell>Итого</TableCell>
          <TableCell class="mono">2 064</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  ));
}

describe("Table", () => {
  it("рендерит разметку таблицы с шапкой, телом и подвалом", () => {
    renderTable();

    expect(screen.getByRole("table", { name: "Модели" })).toHaveAttribute("data-slot", "table");
    expect(screen.getByRole("columnheader", { name: "Модель" })).toHaveAttribute(
      "data-slot",
      "table-head",
    );
    expect(screen.getByRole("cell", { name: "stele-ui" })).toHaveAttribute(
      "data-slot",
      "table-cell",
    );
    expect(screen.getByText("Данные за март 2026")).toHaveAttribute("data-slot", "table-caption");
    expect(screen.getByText("Итого").closest("tfoot")).toHaveAttribute("data-slot", "table-footer");
  });

  it("держит шапку 44px, строки 56px и hairline-разделители", () => {
    const { container } = renderTable();

    const head = container.querySelector("[data-slot=table-head]");
    expect(head?.className).toContain("h-control-lg");
    expect(head?.className).toContain("bg-surface");
    expect(head?.className).toContain("label-mono");
    expect(head?.className).toContain("sticky");
    expect(head?.className).toContain("top-[var(--spacing-header)]");

    const cell = container.querySelector("[data-slot=table-cell]");
    expect(cell?.className).toContain("h-row");
    expect(cell?.className).toContain("border-b");
    expect(cell?.className).toContain("border-border");
  });

  it("подсвечивает выделенную строку через data-state", () => {
    const { container } = renderTable();

    const [selected, plain] = container.querySelectorAll("tbody [data-slot=table-row]");
    expect(selected).toHaveAttribute("data-state", "selected");
    expect(plain?.className).toContain("data-[state=selected]:bg-surface");
  });

  it("принимает класс снаружи и произвольные атрибуты", () => {
    const { container } = render(() => (
      <Table class="custom" data-testid="table" aria-label="Пустая" />
    ));

    expect(container.querySelector("[data-slot=table]")?.className).toContain("custom");
    expect(screen.getByTestId("table")).toHaveAttribute("aria-label", "Пустая");
  });
});
