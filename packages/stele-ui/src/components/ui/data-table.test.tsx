import { createSignal } from "solid-js";
import { fireEvent, render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { DataTable, type DataTableColumn } from "./data-table";

type Model = { id: string; name: string; score: number };

const DATA: Model[] = [
  { id: "1", name: "Stele", score: 30 },
  { id: "2", name: "Rosherh", score: 10 },
  { id: "3", name: "Kobalte", score: 20 },
];

const COLUMNS: DataTableColumn<Model>[] = [
  { accessorKey: "name", header: "Model" },
  { accessorKey: "score", header: "Voices" },
];

const getRowId = (row: Model) => row.id;

describe("DataTable", () => {
  it("renders the rows and the cap of the table", () => {
    render(() => <DataTable data={DATA} columns={COLUMNS} getRowId={getRowId} />);

    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: /Model/ })).toBeInTheDocument();
    // The column’s signature is hidden only by the classes, so we’re looking for the cell’s name from the entrance.
    expect(screen.getByRole("cell", { name: /Rosherh/ })).toBeInTheDocument();
    expect(screen.getAllByRole("row")).toHaveLength(DATA.length + 1);
  });

  it("sorts by click and gives direction via aria-sort", () => {
    const { container } = render(() => (
      <DataTable data={DATA} columns={COLUMNS} getRowId={getRowId} />
    ));

    const head = screen.getByRole("columnheader", { name: /Model/ });
    expect(head).toHaveAttribute("aria-sort", "none");

    fireEvent.click(screen.getByRole("button", { name: /Model/ }));

    expect(head).toHaveAttribute("aria-sort", "ascending");
    const firstRow = container.querySelector("[data-slot=data-table-row]");
    expect(firstRow?.textContent).toContain("Kobalte");
  });

  it("Selects rows with cupboxes", () => {
    const { container } = render(() => (
      <DataTable data={DATA} columns={COLUMNS} selectable getRowId={getRowId} />
    ));

    const checkbox = screen.getByRole("checkbox", { name: "Select Line 2" });
    fireEvent.click(checkbox);

    const rows = container.querySelectorAll("[data-slot=data-table-row]");
    expect(rows[1]).toHaveAttribute("data-state", "selected");
    expect(container.querySelector("[data-slot=data-table-pagination]")).toHaveTextContent(
      "Selected 1 of 3",
    );
  });

  it("leaves pages and shuts down the edges", () => {
    const { container } = render(() => (
      <DataTable data={DATA} columns={COLUMNS} pageSize={2} getRowId={getRowId} />
    ));

    expect(container.querySelector("[data-slot=data-table-pagination]")).toHaveTextContent(
      "Page 1 of 2",
    );
    expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: "Next Page" }));

    expect(screen.getByRole("cell", { name: /Kobalte/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next Page" })).toBeDisabled();
  });

  it("Shows empty state and download skeleton", () => {
    const { unmount } = render(() => (
      <DataTable data={[]} columns={COLUMNS} emptyMessage="No mode" />
    ));
    expect(screen.getByText("No mode")).toBeInTheDocument();
    unmount();

    const { container } = render(() => (
      <DataTable data={[]} columns={COLUMNS} loading loadingRows={2} />
    ));
    expect(container.querySelectorAll(".animate-pulse").length).toBeGreaterThan(0);
    expect(screen.queryByText("Nothing found")).toBeNull();
  });

  it("Turns the lines into mobile cards and leaves the screenr hat", () => {
    const { container } = render(() => (
      <DataTable data={DATA} columns={COLUMNS} getRowId={getRowId} class="custom" />
    ));

    expect(container.querySelector("[data-slot=data-table]")?.className).toContain("custom");
    expect(container.querySelector("thead")?.className).toContain("max-md:sr-only");
    expect(container.querySelector("[data-slot=table]")?.className).toContain("max-md:block");
    expect(container.querySelector("[data-slot=data-table-cell-label]")).toHaveTextContent("Model");
    expect(container.querySelector("[data-slot=data-table-row]")?.className).toContain("max-md:");
  });

  it("Throws arbitrary attributes and rendezvouss the shot with data-slot", () => {
    render(() => (
      <DataTable
        data={DATA}
        columns={COLUMNS}
        caption="March Rating"
        data-testid="models"
        aria-label="Models"
      />
    ));

    expect(screen.getByTestId("models")).toHaveAttribute("aria-label", "Models");
    expect(screen.getByText("March Rating")).toHaveAttribute("data-slot", "table-caption");
  });

  it("Synchronizes pageSize for dynamic change of the missing", () => {
    const [size, setSize] = createSignal(2);
    const { container } = render(() => (
      <DataTable data={DATA} columns={COLUMNS} pageSize={size()} getRowId={getRowId} />
    ));

    expect(container.querySelectorAll("[data-slot=data-table-row]")).toHaveLength(2);
    setSize(1);
    expect(container.querySelectorAll("[data-slot=data-table-row]")).toHaveLength(1);
  });
});
