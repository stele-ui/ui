import { fireEvent, render, screen } from "@solidjs/testing-library";
import { afterEach, describe, expect, it } from "vitest";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "./sidebar";

const originalMatchMedia = window.matchMedia;

/** Mobile mode: jsdom default response `matches: false`. */
function mockMobile(matches: boolean) {
  window.matchMedia = ((query: string) => ({
    matches,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}

afterEach(() => {
  window.matchMedia = originalMatchMedia;
});

function Demo(props: { collapsible?: "icon" | "offcanvas" | "none" }) {
  return (
    <SidebarProvider collapsible={props.collapsible ?? "offcanvas"}>
      <Sidebar>
        <SidebarHeader>
          <SidebarTrigger />
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Components</SidebarGroupLabel>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton href="/components/button" active>
                  Button
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton>Settings</SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <p>Page contents</p>
      </SidebarInset>
    </SidebarProvider>
  );
}

describe("Sidebar", () => {
  it("renders panel, items and content close", () => {
    render(() => <Demo />);

    const sidebar = screen.getByRole("complementary");
    expect(sidebar).toHaveAttribute("data-slot", "sidebar");
    expect(sidebar).toHaveAttribute("data-state", "expanded");
    expect(screen.getByRole("link", { name: "Button" })).toHaveAttribute(
      "href",
      "/components/button",
    );
    expect(screen.getByRole("button", { name: "Settings" })).toBeInTheDocument();
    expect(screen.getByText("Page contents")).toBeInTheDocument();
  });

  it("Notes active paragraph aria-surrent", () => {
    render(() => <Demo />);

    expect(screen.getByRole("link", { name: "Button" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("button", { name: "Settings" })).not.toHaveAttribute("aria-current");
  });

  it("turns the panel with a button in the hat", () => {
    render(() => <Demo />);

    const sidebar = screen.getByRole("complementary");
    const trigger = screen.getByRole("button", { name: "Cut menu" });
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    trigger.click();

    expect(sidebar).toHaveAttribute("data-state", "collapsed");
    expect(screen.getByRole("button", { name: "Show menu" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });

  it("In icon mode, leaves a narrow strip under icons", () => {
    render(() => <Demo collapsible="icon" />);

    const sidebar = screen.getByRole("complementary");
    // As long as the panel is open, the roll-out mode is not in effect: signatures and
    // The band headings are on the spot, the narrow strip hasn’t turned on yet.
    expect(sidebar).not.toHaveAttribute("data-collapsible");
    expect(sidebar.className).toContain("w-sidebar");

    screen.getByRole("button", { name: "Cut menu" }).click();

    expect(sidebar).toHaveAttribute("data-collapsible", "icon");
    expect(sidebar.className).toContain("w-sidebar-icon");
  });

  it("Saves the available name and number of the paragraph when signature to span or given to the tooltip", () => {
    render(() => (
      <SidebarProvider collapsible="icon">
        <Sidebar>
          <SidebarHeader>
            <SidebarTrigger />
          </SidebarHeader>
          <SidebarContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton href="/components/button">
                  <svg aria-hidden="true" />
                  <span>Button</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Open Settings">
                  <svg aria-hidden="true" />
                  <span>Settings</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>
    ));

    screen.getByRole("button", { name: "Cut menu" }).click();

    const link = screen.getByRole("link", { name: "Button" });
    expect(link.className).toContain("group-data-[collapsible=icon]/sidebar:[&>span]:sr-only");
    expect(link).toHaveAttribute("title", "Button");

    const settingsBtn = screen.getByRole("button", { name: "Settings" });
    expect(settingsBtn).toHaveAttribute("title", "Open Settings");
  });

  it("On a mobile, travels over content with blackout and synchronizes the aria-expanded trigger with an openMobile", () => {
    mockMobile(true);
    render(() => <Demo />);

    const sidebar = screen.getByRole("complementary");
    expect(sidebar).toHaveAttribute("data-mobile");
    expect(sidebar.className).toContain("bg-card");
    // The panel goes inside the frame, not from the edge of the window.
    expect(sidebar.className).toContain("absolute");
    expect(sidebar.className).toContain("-translate-x-full");
    expect(screen.queryByRole("button", { name: "Close menu" })).not.toBeInTheDocument();

    const triggerClosed = screen.getByRole("button", { name: "Show menu" });
    expect(triggerClosed).toHaveAttribute("aria-expanded", "false");
    triggerClosed.click();

    expect(sidebar.className).toContain("translate-x-0");
    expect(screen.getByRole("button", { name: "Cut menu" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    const backdrop = screen.getByRole("button", { name: "Close menu" });
    expect(backdrop.className).toContain("bg-overlay");

    fireEvent.click(backdrop);

    expect(screen.queryByRole("button", { name: "Close menu" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Show menu" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });

  it("allows the class to be re-defined from the outside and throws out attributes", () => {
    render(() => (
      <SidebarProvider class="custom-provider" data-testid="provider">
        <Sidebar class="custom-sidebar" aria-label="Side navigation" data-testid="sidebar">
          <SidebarMenuButton class="custom-button">Item</SidebarMenuButton>
        </Sidebar>
      </SidebarProvider>
    ));

    expect(screen.getByTestId("provider").className).toContain("custom-provider");
    expect(screen.getByTestId("sidebar").className).toContain("custom-sidebar");
    expect(screen.getByTestId("sidebar")).toHaveAttribute("aria-label", "Side navigation");
    expect(screen.getByRole("button", { name: "Item" }).className).toContain("custom-button");
  });
});
