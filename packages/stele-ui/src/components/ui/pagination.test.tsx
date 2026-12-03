import { render, screen } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { describe, expect, it, vi } from "vitest";
import { Pagination } from "./pagination";

describe("Pagination", () => {
  it("Re-navigate navigation with accessible names and page buttons", () => {
    render(() => <Pagination count={5} defaultPage={1} />);

    const nav = screen.getByRole("navigation", { name: "Pugging" });
    expect(nav).toHaveAttribute("data-slot", "pagination");
    expect(screen.getByRole("button", { name: "Back" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Page 5" })).toBeInTheDocument();
  });

  it("Marks the current page of the aria-current", () => {
    render(() => <Pagination count={5} defaultPage={2} />);

    expect(screen.getByRole("button", { name: "Page 2" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("button", { name: "Page 3" })).not.toHaveAttribute("aria-current");
  });

  it("it’s got a long range of laminated pins", () => {
    render(() => <Pagination count={20} defaultPage={10} />);

    expect(document.querySelector('[data-slot="pagination-ellipsis"]')).not.toBeNull();
    expect(screen.getByRole("button", { name: "Page 1" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Page 20" })).toBeInTheDocument();
  });

  it("Reports a change of page outside", () => {
    const onPageChange = vi.fn();
    render(() => <Pagination count={5} defaultPage={1} onPageChange={onPageChange} />);

    screen.getByRole("button", { name: "Page 3" }).click();
    expect(onPageChange).toHaveBeenCalledWith(3);
  });

  it("Switchs the page in controlled mode", () => {
    const [page, setPage] = createSignal(1);
    render(() => <Pagination count={5} page={page()} onPageChange={setPage} />);

    screen.getByRole("button", { name: "Next" }).click();
    expect(page()).toBe(2);
    expect(screen.getByRole("button", { name: "Page 2" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("blocks back on the front page and throws out the attributes", () => {
    render(() => <Pagination count={5} defaultPage={1} data-testid="pagination" />);

    expect(screen.getByRole("button", { name: "Back" })).toBeDisabled();
    expect(screen.getByTestId("pagination")).toHaveAttribute("data-slot", "pagination");
  });

  it("allows the class to be re-defined from the outside", () => {
    render(() => <Pagination count={3} defaultPage={1} class="custom" data-testid="pagination" />);
    expect(screen.getByTestId("pagination").className).toContain("custom");
  });

  it("Localize signatures, including hidden at the laceration and page numbers", () => {
    render(() => (
      <Pagination
        count={20}
        defaultPage={10}
        labels={{
          navigation: "Pagination",
          previous: "Previous",
          next: "Next",
          ellipsis: "More pages",
          page: (p) => `Page ${p}`,
        }}
      />
    ));

    expect(screen.getByRole("navigation", { name: "Pagination" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Page 10" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("button", { name: "Page 1" })).toBeInTheDocument();
    // A laceration in the range of two, and both get one localized signature.
    expect(screen.getAllByText("More pages")).toHaveLength(2);
    expect(screen.queryByText("Missing pages")).not.toBeInTheDocument();
  });

  it("Moves the row and removes the list markers from the printer’s office", () => {
    render(() => <Pagination count={20} defaultPage={10} data-testid="pagination" />);

    const root = screen.getByTestId("pagination");
    // The list is built by Kobalte, so it is designed by a selectionist, by descendant:
    // other `.prose` The parent would return the dots to the left of the rooms.
    expect(root.className).toContain("[&>ul]:list-none");
    expect(root.className).toContain("[&>ul]:p-0");
    expect(root.className).toContain("[&>ul]:flex-wrap");
  });
});
