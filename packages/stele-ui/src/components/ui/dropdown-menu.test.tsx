import { fireEvent, render, screen, waitFor } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { describe, expect, it, vi } from "vitest";
import { Dialog, DialogContent, DialogTitle } from "./dialog";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuGroup,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuItemIndicator,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "./dropdown-menu";

/** Opens the menu and returns the panel. Kobalte opens the menu on pointerdown. */
async function openMenu() {
  fireEvent.pointerDown(screen.getByRole("button", { name: "Actions" }), { button: 0 });
  return screen.findByRole("menu");
}

/** An active menu item is the one marked with data-hyghlighted. */
function highlighted() {
  return document.querySelector('[role="menuitem"][data-highlighted], [role="menuitemcheckbox"][data-highlighted], [role="menuitemradio"][data-highlighted]');
}

describe("DropdownMenu", () => {
  it("Opens click and closes on Escape", async () => {
    render(() => (
      <DropdownMenu>
        <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Copy</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ));

    expect(screen.queryByRole("menu")).not.toBeInTheDocument();

    const menu = await openMenu();
    expect(menu).toHaveAttribute("data-slot", "dropdown-menu-content");
    expect(menu.className).toContain("shadow-popover");
    expect(menu.className).toContain("z-(--z-popover)");

    fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
  });

  it("He’s a gunman, Home and End", async () => {
    render(() => (
      <DropdownMenu defaultOpen>
        <DropdownMenuContent>
          <DropdownMenuItem>Copy</DropdownMenuItem>
          <DropdownMenuItem>Do</DropdownMenuItem>
          <DropdownMenuItem>Archive</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ));

    const menu = await screen.findByRole("menu");

    fireEvent.keyDown(menu, { key: "ArrowDown" });
    await waitFor(() => expect(highlighted()).toHaveTextContent("Copy"));

    fireEvent.keyDown(menu, { key: "ArrowDown" });
    await waitFor(() => expect(highlighted()).toHaveTextContent("Do"));

    fireEvent.keyDown(menu, { key: "End" });
    await waitFor(() => expect(highlighted()).toHaveTextContent("Archive"));

    fireEvent.keyDown(menu, { key: "Home" });
    await waitFor(() => expect(highlighted()).toHaveTextContent("Copy"));

    fireEvent.keyDown(menu, { key: "ArrowUp" });
    await waitFor(() => expect(highlighted()).toHaveTextContent("Archive"));
  });

  it("Finds the first letter paragraph", async () => {
    render(() => (
      <DropdownMenu defaultOpen>
        <DropdownMenuContent>
          <DropdownMenuItem>Copy</DropdownMenuItem>
          <DropdownMenuItem>Do</DropdownMenuItem>
          <DropdownMenuItem>Archive</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ));

    const menu = await screen.findByRole("menu");
    // In the browser, the panel is focused when opening; in jsdom, focus manually.
    menu.focus();

    fireEvent.keyDown(menu, { key: "D" });
    await waitFor(() => expect(highlighted()).toHaveTextContent("Do"));
  });

  it("Selects the mouse and keyboard point", async () => {
    const onSelect = vi.fn();
    render(() => (
      <DropdownMenu defaultOpen>
        <DropdownMenuContent>
          <DropdownMenuItem onSelect={onSelect}>
            Copy
            <DropdownMenuShortcut>⌘C</DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ));

    const menu = await screen.findByRole("menu");

    fireEvent.keyDown(menu, { key: "ArrowDown" });
    fireEvent.keyDown(highlighted() as Element, { key: "Enter" });

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(screen.getByText("⌘C")).toHaveAttribute("data-slot", "dropdown-menu-shortcut");
  });

  it("does not choose a disabled point", async () => {
    const onSelect = vi.fn();
    render(() => (
      <DropdownMenu defaultOpen>
        <DropdownMenuContent>
          <DropdownMenuItem disabled onSelect={onSelect}>
            Archive
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ));

    await screen.findByRole("menu");
    const item = screen.getByRole("menuitem", { name: "Archive" });

    expect(item).toHaveAttribute("aria-disabled", "true");
    expect(item).toHaveAttribute("data-disabled");

    fireEvent.pointerUp(item, { button: 0 });
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("Switches the flag and the radio group", async () => {
    const [checked, setChecked] = createSignal(false);
    const [density, setDensity] = createSignal("compact");

    render(() => (
      <DropdownMenu defaultOpen>
        <DropdownMenuContent>
          <DropdownMenuCheckboxItem checked={checked()} onChange={setChecked}>
            <DropdownMenuItemIndicator>
              <span aria-hidden="true">✓</span>
            </DropdownMenuItemIndicator>
            Show Grid
          </DropdownMenuCheckboxItem>
          <DropdownMenuSeparator />
          <DropdownMenuRadioGroup value={density()} onChange={setDensity}>
            <DropdownMenuRadioItem value="compact">Compact</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="normal">Usually</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    ));

    await screen.findByRole("menu");

    const checkbox = screen.getByRole("menuitemcheckbox", { name: "Show Grid" });
    expect(checkbox).toHaveAttribute("aria-checked", "false");

    fireEvent.pointerUp(checkbox, { button: 0 });
    await waitFor(() => expect(checkbox).toHaveAttribute("aria-checked", "true"));
    expect(checkbox).toHaveAttribute("data-checked");

    const normal = screen.getByRole("menuitemradio", { name: "Usually" });
    fireEvent.pointerUp(normal, { button: 0 });

    await waitFor(() => expect(normal).toHaveAttribute("aria-checked", "true"));
    expect(screen.getByRole("menuitemradio", { name: "Compact" })).toHaveAttribute(
      "aria-checked",
      "false",
    );
  });

  it("Segregates groups by partition and title", async () => {
    render(() => (
      <DropdownMenu defaultOpen>
        <DropdownMenuContent>
          <DropdownMenuGroup>
            <DropdownMenuLabel>File</DropdownMenuLabel>
            <DropdownMenuItem>Open</DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem>Delete</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ));

    await screen.findByRole("menu");

    expect(screen.getByRole("separator")).toHaveAttribute("data-slot", "dropdown-menu-separator");
    expect(screen.getByText("File")).toHaveAttribute("data-slot", "dropdown-menu-label");
  });

  it("Opens the keyboard switch", async () => {
    render(() => (
      <DropdownMenu defaultOpen>
        <DropdownMenuContent>
          <DropdownMenuItem>Copy</DropdownMenuItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>Exports</DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuItem>In PNG</DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        </DropdownMenuContent>
      </DropdownMenu>
    ));

    const menu = await screen.findByRole("menu");

    fireEvent.keyDown(menu, { key: "ArrowDown" });
    fireEvent.keyDown(menu, { key: "ArrowDown" });
    await waitFor(() => expect(highlighted()).toHaveTextContent("Exports"));

    fireEvent.keyDown(highlighted() as Element, { key: "ArrowRight" });

    await waitFor(() => expect(screen.getAllByRole("menu")).toHaveLength(2));
    const item = screen.getByRole("menuitem", { name: "In PNG" });
    expect(item).toHaveAttribute("data-slot", "dropdown-menu-item");
    expect(menu).not.toContainElement(item);
  });

  it("allows the class to be re-defined and drops attributes", async () => {
    render(() => (
      <DropdownMenu defaultOpen>
        <DropdownMenuContent class="custom-menu" data-testid="menu">
          <DropdownMenuItem class="custom-item" data-testid="item">
            Item
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ));

    const menu = await screen.findByTestId("menu");
    expect(menu.className).toContain("custom-menu");

    const item = screen.getByTestId("item");
    expect(item.className).toContain("custom-item");
    expect(item.className).toContain("rounded-md");
  });

  it("does not fail to be a subtly dialogue", async () => {
    render(() => (
      <Dialog defaultOpen>
        <DialogContent>
          <DialogTitle>menu dialog</DialogTitle>
          <DropdownMenu>
            <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>Do</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </DialogContent>
      </Dialog>
    ));

    const dialog = await screen.findByRole("dialog", { name: "menu dialog" });
    expect(dialog.className).toContain("z-(--z-overlay)");

    const menu = await openMenu();

    expect(menu.className).toContain("z-(--z-popover)");
    // The menu is the top layer: the dialogue should not hide it from the screen reader.
    expect(menu.closest('[aria-hidden="true"]')).toBeNull();
  });

  it("Supports the dangerous option and the iconic retreat", async () => {
    render(() => (
      <DropdownMenu defaultOpen>
        <DropdownMenuContent>
          <DropdownMenuItem variant="destructive" data-testid="danger">
            Remove Project
          </DropdownMenuItem>
          <DropdownMenuItem inset data-testid="inset">
            With retreat
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ));

    const danger = await screen.findByTestId("danger");
    expect(danger.className).toContain("text-destructive");
    expect(danger).toHaveAttribute("data-variant", "destructive");

    // `inset` The text is moved to the location of the checkbox, and the lines in the menu are levelled.
    const inset = screen.getByTestId("inset");
    expect(inset.className).toContain("pl-8");
    expect(inset).toHaveAttribute("data-inset", "");
  });

  it("Supports inset for DropdownMenuLabel and DropdownMenuSubTrigger", async () => {
    render(() => (
      <DropdownMenu defaultOpen>
        <DropdownMenuContent>
          <DropdownMenuGroup>
            <DropdownMenuLabel inset data-testid="inset-label">
              Section
            </DropdownMenuLabel>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger inset data-testid="inset-sub">
                More
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                <DropdownMenuItem>Item</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    ));

    const label = await screen.findByTestId("inset-label");
    expect(label).toHaveAttribute("data-inset", "");
    expect(label.className).toContain("pl-8");

    const sub = screen.getByTestId("inset-sub");
    expect(sub).toHaveAttribute("data-inset", "");
    expect(sub.className).toContain("pl-8");
  });
});
