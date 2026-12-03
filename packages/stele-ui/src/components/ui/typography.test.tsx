import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Typography } from "./typography";

describe("Typography", () => {
  it("Refends the article with the basic library chewing", () => {
    render(() => (
      <Typography data-testid="typography">
        <h2>Installation</h2>
        <p>The component is assigned by one team.</p>
      </Typography>
    ));

    const typography = screen.getByTestId("typography");
    expect(typography).toHaveAttribute("data-slot", "typography");
    expect(typography.className).toContain("text-sm");
    expect(screen.getByRole("heading", { name: "Installation", level: 2 })).toBeInTheDocument();
  });

  it("Creates lists, online code and tables", () => {
    render(() => (
      <Typography data-testid="typography">
        <ul>
          <li>First paragraph</li>
        </ul>
        <p>
          Flag <code>--background</code>
        </p>
        <table>
          <thead>
            <tr>
              <th>Prop</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>size</td>
            </tr>
          </tbody>
        </table>
      </Typography>
    ));

    expect(screen.getByRole("list")).toBeInTheDocument();
    expect(screen.getByText("--background").tagName).toBe("CODE");
    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "Prop" })).toBeInTheDocument();
  });

  it("Marks links and blocks with logical axis", () => {
    render(() => (
      <Typography data-testid="typography">
        <p>
          <a href="/docs">Documentation</a>
        </p>
        <blockquote>Quoted from contract</blockquote>
      </Typography>
    ));

    expect(screen.getByRole("link", { name: "Documentation" })).toBeInTheDocument();
    expect(screen.getByTestId("typography").className).toContain("[&_blockquote]:border-s-2");
    expect(screen.getByTestId("typography").className).toContain("[&_a]:underline");
  });

  it("allows the class to be re-defined from the outside and throws out attributes", () => {
    render(() => <Typography class="custom" aria-label="Component description" data-testid="t" />);

    const typography = screen.getByTestId("t");
    expect(typography.className).toContain("custom");
    expect(typography).toHaveAttribute("aria-label", "Component description");
  });

  it("Keeps the headings h1 to h6 steps without going below 14px", () => {
    render(() => (
      <Typography data-testid="typography">
        <h1>First</h1>
        <h2>Second</h2>
        <h3>Third</h3>
        <h4>Fourth</h4>
        <h5>Fifth</h5>
        <h6>Sixth</h6>
      </Typography>
    ));

    const className = screen.getByTestId("typography").className;
    expect(className).toContain("[&_h1]:text-2xl");
    expect(className).toContain("[&_h2]:text-xl");
    expect(className).toContain("[&_h3]:text-h3");
    // The kegle does not grow below level three: h4–h6 remains 14px.
    expect(className).toContain("[&_h4]:text-sm");
    expect(className).toContain("[&_h5]:text-sm");
    expect(className).toContain("[&_h6]:text-sm");
    expect(className).toContain("[&_h6]:text-muted-foreground");
  });

  it("does not hit the first block from above and keeps a step of 20px between blocks", () => {
    render(() => <Typography data-testid="typography" />);

    const className = screen.getByTestId("typography").className;
    expect(className).toContain("[&>*:first-child]:mt-0");
    expect(className).toContain("[&>*+*]:mt-5");
    // After the title, the text is closer than the blocks to each other.
    expect(className).toContain(
      "[&_:is(h1,h2,h3,h4,h5,h6)+:is(p,ul,ol,blockquote,pre,table,figure)]:mt-2.5",
    );
  });

  it("gives the listed person his retreat and spins the code block", () => {
    render(() => (
      <Typography data-testid="typography">
        <ul>
          <li>
            External item
            <ul>
              <li>Introductory paragraph</li>
            </ul>
          </li>
        </ul>
        <pre>
          <code>const value = 1;</code>
        </pre>
      </Typography>
    ));

    const className = screen.getByTestId("typography").className;
    expect(className).toContain("[&_li>ul]:ps-5.5");
    expect(className).toContain("[&_pre]:overflow-x-auto");
    // The long online code is moving, not stretching the page.
    expect(className).toContain("wrap-break-word");
    expect(className).not.toContain("[&_code]:whitespace-nowrap");
  });
});
