import { fireEvent, render, screen, waitFor } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { describe, expect, it, vi } from "vitest";
import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarItemIndicator,
  MenubarLabel,
  MenubarMenu,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from "./menubar";

/** Opens the menu on its trigger. Kobalte opens the menu on pointerdown. */
async function openMenu(name: string) {
  fireEvent.pointerDown(screen.getByRole("menuitem", { name }), { button: 0 });
  return screen.findByRole("menu");
}

/**
 * Open menu active item. Search inside the panel: the menu line has its own
 * elements with a role `menuitem`, And they get it, too `data-highlighted`.
 */
function highlighted() {
  return document.querySelector(
    "[data-slot='menubar-content'] [role^='menuitem'][data-highlighted]",
  );
}

function MenubarFixture() {
  const [wordWrap, setWordWrap] = createSignal(true);

  return (
    <Menubar>
      <MenubarMenu>
        <MenubarTrigger>File</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>
            New File
            <MenubarShortcut>⌘N</MenubarShortcut>
          </MenubarItem>
          <MenubarItem>Open...</MenubarItem>
          <MenubarSeparator />
          <MenubarItem disabled>Re-establish</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>View</MenubarTrigger>
        <MenubarContent>
          <MenubarCheckboxItem checked={wordWrap()} onChange={setWordWrap}>
            <MenubarItemIndicator>
              <span aria-hidden="true">✓</span>
            </MenubarItemIndicator>
            Transfer of lines
          </MenubarCheckboxItem>
          <MenubarSub>
            <MenubarSubTrigger>Scale</MenubarSubTrigger>
            <MenubarSubContent>
              <MenubarItem>100 %</MenubarItem>
            </MenubarSubContent>
          </MenubarSub>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  );
}

describe("Menubar", () => {
  it("Resends the menu line and opens the menu by trigger", async () => {
    render(() => <MenubarFixture />);

    expect(screen.getByRole("menubar")).toHaveAttribute("data-slot", "menubar");
    expect(screen.getByRole("menuitem", { name: "File" })).toHaveAttribute(
      "data-slot",
      "menubar-trigger",
    );

    const menu = await openMenu("File");
    expect(menu).toHaveAttribute("data-slot", "menubar-content");
    expect(menu.className).toContain("shadow-popover");
    expect(menu.className).toContain("z-(--z-popover)");
  });

  it("Switches menus to left and right", async () => {
    render(() => <MenubarFixture />);

    const menu = await openMenu("File");
    menu.focus();

    fireEvent.keyDown(menu, { key: "ArrowRight" });

    await waitFor(() =>
      expect(screen.getByRole("menuitem", { name: "View" })).toHaveAttribute("data-expanded"),
    );
    expect(screen.getByRole("menuitemcheckbox", { name: "Transfer of lines" })).toBeInTheDocument();

    const next = screen.getByRole("menu");
    next.focus();
    fireEvent.keyDown(next, { key: "ArrowLeft" });

    await waitFor(() =>
      expect(screen.getByRole("menuitem", { name: "File" })).toHaveAttribute("data-expanded"),
    );
  });

  it("He’s going around shooting, Home/End looking for the first letter", async () => {
    render(() => <MenubarFixture />);

    const menu = await openMenu("File");

    fireEvent.keyDown(menu, { key: "ArrowDown" });
    await waitFor(() => expect(highlighted()).toHaveTextContent("New File"));

    // End leads to the last available point: Disabled point is passed.
    fireEvent.keyDown(menu, { key: "End" });
    await waitFor(() => expect(highlighted()).toHaveTextContent("Open"));

    menu.focus();
    fireEvent.keyDown(menu, { key: "n" });
    await waitFor(() => expect(highlighted()).toHaveTextContent("New File"));
  });

  it("Selects a paragraph and does not choose to choose a paragraph", async () => {
    const onSelect = vi.fn();
    const onDisabledSelect = vi.fn();

    render(() => (
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger>Edit</MenubarTrigger>
          <MenubarContent>
            <MenubarItem onSelect={onSelect}>Cancel</MenubarItem>
            <MenubarItem disabled onSelect={onDisabledSelect}>
              Retry
            </MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    ));

    await openMenu("Edit");

    fireEvent.pointerUp(screen.getByRole("menuitem", { name: "Cancel" }), { button: 0 });
    expect(onSelect).toHaveBeenCalledTimes(1);

    const disabled = screen.getByRole("menuitem", { name: "Retry" });
    expect(disabled).toHaveAttribute("aria-disabled", "true");
    fireEvent.pointerUp(disabled, { button: 0 });
    expect(onDisabledSelect).not.toHaveBeenCalled();
  });

  it("Switches the tick and opens the switch", async () => {
    render(() => <MenubarFixture />);

    await openMenu("View");

    const checkbox = screen.getByRole("menuitemcheckbox", { name: "Transfer of lines" });
    expect(checkbox).toHaveAttribute("aria-checked", "true");

    fireEvent.pointerUp(checkbox, { button: 0 });
    await waitFor(() => expect(checkbox).toHaveAttribute("aria-checked", "false"));

    const menu = screen.getByRole("menu");
    menu.focus();
    fireEvent.keyDown(menu, { key: "ArrowDown" });
    await waitFor(() => expect(highlighted()).toHaveTextContent("Scale"));

    fireEvent.keyDown(highlighted() as Element, { key: "ArrowRight" });
    await waitFor(() => expect(screen.getAllByRole("menu")).toHaveLength(2));
    expect(screen.getByRole("menuitem", { name: "100 %" })).toHaveAttribute(
      "data-slot",
      "menubar-item",
    );
  });

  it("Separate groups by a divider and drop the class with attributes", async () => {
    render(() => (
      <Menubar class="custom-menubar" data-testid="menubar">
        <MenubarMenu>
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarContent class="custom-content" data-testid="content">
            <MenubarItem class="custom-item" data-testid="item">
              New File
              <MenubarShortcut>⌘N</MenubarShortcut>
            </MenubarItem>
            <MenubarSeparator />
            <MenubarItem>Open...</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    ));

    const menubar = screen.getByTestId("menubar");
    expect(menubar.className).toContain("custom-menubar");
    expect(menubar.className).toContain("h-control-md");

    const menu = await openMenu("File");
    expect(menu).toHaveAttribute("data-testid", "content");
    expect(menu.className).toContain("custom-content");
    expect(screen.getByTestId("item").className).toContain("custom-item");
    expect(screen.getByRole("separator")).toHaveAttribute("data-slot", "menubar-separator");
    expect(screen.getByText("⌘N")).toHaveAttribute("data-slot", "menubar-shortcut");
  });

  it("Supports the dangerous option and the iconic retreat", async () => {
    render(() => (
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarContent>
            <MenubarItem variant="destructive" data-testid="danger">
              Remove Project
            </MenubarItem>
            <MenubarItem inset data-testid="inset">
              With retreat
            </MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    ));

    fireEvent.pointerDown(screen.getByRole("menuitem", { name: "File" }), { button: 0 });
    await screen.findByRole("menu");

    const danger = screen.getByTestId("danger");
    expect(danger.className).toContain("text-destructive");
    expect(danger).toHaveAttribute("data-variant", "destructive");

    const inset = screen.getByTestId("inset");
    expect(inset.className).toContain("pl-8");
    expect(inset).toHaveAttribute("data-inset", "");
  });

  it("Supports inset at MenubarLabel and MenubarSubTrigger", async () => {
    render(() => (
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarContent>
            <MenubarGroup>
              <MenubarLabel inset data-testid="inset-label">
                Section
              </MenubarLabel>
              <MenubarSub>
                <MenubarSubTrigger inset data-testid="inset-sub">
                  More
                </MenubarSubTrigger>
                <MenubarSubContent>
                  <MenubarItem>Item</MenubarItem>
                </MenubarSubContent>
              </MenubarSub>
            </MenubarGroup>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    ));

    fireEvent.pointerDown(screen.getByRole("menuitem", { name: "File" }), { button: 0 });
    await screen.findByRole("menu");

    const label = screen.getByTestId("inset-label");
    expect(label).toHaveAttribute("data-inset", "");
    expect(label.className).toContain("pl-8");

    const sub = screen.getByTestId("inset-sub");
    expect(sub).toHaveAttribute("data-inset", "");
    expect(sub.className).toContain("pl-8");
  });
});
