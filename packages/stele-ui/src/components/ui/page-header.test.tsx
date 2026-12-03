import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { PageHeader } from "./page-header";

describe("PageHeader", () => {
  it("renders h1, description and actions", () => {
    render(() => (
      <PageHeader
        title="Button"
        description="Six options, four sizes"
        actions={<button type="button">Copy</button>}
      />
    ));

    expect(screen.getByRole("heading", { level: 1, name: "Button" })).toBeInTheDocument();
    expect(screen.getByText("Six options, four sizes")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Copy" })).toBeInTheDocument();
    expect(document.querySelector('[data-slot="page-header-actions"]')).not.toBeNull();
  });

  it("Builds bread crumbs and marks the current page", () => {
    render(() => (
      <PageHeader
        title="Button"
        breadcrumbs={[
          { label: "Components", href: "/components" },
          { label: "Button" },
        ]}
      />
    ));

    expect(screen.getByRole("navigation", { name: "Breadcrumbs" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Components" })).toHaveAttribute(
      "href",
      "/components",
    );
    expect(screen.getByText("Button", { selector: '[data-slot="breadcrumb-page"]' })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("in the column on the mobile", () => {
    render(() => <PageHeader title="Button" actions={<button type="button">Okay</button>} />);

    const header = document.querySelector('[data-slot="page-header"]')!;
    expect(header.className).toContain("flex-col");
    expect(header.className).toContain("md:flex-row");
  });

  it("renders additional hildren item described", () => {
    render(() => (
      <PageHeader title="Button">
        <p>Additional line</p>
      </PageHeader>
    ));

    expect(screen.getByText("Additional line")).toBeInTheDocument();
  });

  it("allows the class to be re-defined from the outside and throws out attributes", () => {
    render(() => <PageHeader title="Button" class="custom" data-testid="header" />);

    const header = screen.getByTestId("header");
    expect(header.className).toContain("custom");
    expect(header.tagName).toBe("HEADER");
    expect(header).toHaveAttribute("data-slot", "page-header");
  });

  it("He carries a long title and description, not throws them out of the edge", () => {
    render(() => <PageHeader title="Subject switch" description="Long explanation" />);

    expect(document.querySelector('[data-slot="page-header-title"]')!.className).toContain(
      "wrap-break-word",
    );
    expect(document.querySelector('[data-slot="page-header-description"]')!.className).toContain(
      "wrap-break-word",
    );
  });

  it("allows the re-definition of aria-label crumb navigation via breadcrumbLabel", () => {
    render(() => (
      <PageHeader
        title="Button"
        breadcrumbLabel="Breadcrumb"
        breadcrumbs={[{ label: "Components", href: "/components" }, { label: "Button" }]}
      />
    ));

    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toBeInTheDocument();
  });
});
