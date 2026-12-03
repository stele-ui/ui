import { fireEvent, render, screen, waitFor } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { describe, expect, it, vi } from "vitest";
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuItemIndicator,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "./context-menu";
import { Dialog, DialogContent, DialogTitle } from "./dialog";

/**
 * Kobalte does not support `defaultOpen` The context menu: It’s always
 * Undiscovered by event `contextmenu` from your own field.
 */
async function openMenu() {
  fireEvent.contextMenu(screen.getByText("Pre-view area"));
  return screen.findByRole("menu");
}

/** An active menu item is the one marked with data-hyghlighted. */
function highlighted() {
  return document.querySelector("[role^='menuitem'][data-highlighted]");
}

describe("ContextMenu", () => {
  it("Opened by right click and closed on Escape", async () => {
    render(() => (
      <ContextMenu>
        <ContextMenuTrigger>Pre-view area</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem>Copy</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    ));

    expect(screen.queryByRole("menu")).not.toBeInTheDocument();

    const menu = await openMenu();
    expect(menu).toHaveAttribute("data-slot", "context-menu-content");
    expect(menu.className).toContain("shadow-popover");
    expect(menu.className).toContain("z-(--z-popover)");
    expect(screen.getByText("Pre-view area")).toHaveAttribute(
      "data-slot",
      "context-menu-trigger",
    );

    fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
  });

  it("Opened from the Shift+F10 keyboard", async () => {
    render(() => (
      <ContextMenu>
        <ContextMenuTrigger>Pre-view area</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem>Copy</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    ));

    const trigger = screen.getByText("Pre-view area");

    // The area has to be focused: otherwise, the default is not reached by the Shift+F10 in the browser.
    expect(trigger).toHaveAttribute("tabindex", "0");
    trigger.focus();
    expect(document.activeElement).toBe(trigger);

    fireEvent.keyDown(trigger, {
      key: "F10",
      shiftKey: true,
    });

    expect(await screen.findByRole("menu")).toBeInTheDocument();
  });

  it("He’s got a gunman, Home and End, looking for the first letter", async () => {
    render(() => (
      <ContextMenu>
        <ContextMenuTrigger>Pre-view area</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem>Copy</ContextMenuItem>
          <ContextMenuItem>Do</ContextMenuItem>
          <ContextMenuItem>Archive</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    ));

    const menu = await openMenu();

    fireEvent.keyDown(menu, { key: "ArrowDown" });
    await waitFor(() => expect(highlighted()).toHaveTextContent("Copy"));

    fireEvent.keyDown(menu, { key: "ArrowDown" });
    await waitFor(() => expect(highlighted()).toHaveTextContent("Do"));

    fireEvent.keyDown(menu, { key: "End" });
    await waitFor(() => expect(highlighted()).toHaveTextContent("Archive"));

    fireEvent.keyDown(menu, { key: "Home" });
    await waitFor(() => expect(highlighted()).toHaveTextContent("Copy"));

    // The timeahead works when it’s focused on the panel, and in the browser, it gets it when it opens.
    menu.focus();
    fireEvent.keyDown(menu, { key: "D" });
    await waitFor(() => expect(highlighted()).toHaveTextContent("Do"));
  });

  it("Selects the point with mouse and does not choose disabled", async () => {
    const onSelect = vi.fn();
    const onDisabledSelect = vi.fn();

    render(() => (
      <ContextMenu>
        <ContextMenuTrigger>Pre-view area</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem onSelect={onSelect}>
            Copy
            <ContextMenuShortcut>⌘C</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem disabled onSelect={onDisabledSelect}>
            Archive
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    ));

    await openMenu();

    fireEvent.pointerUp(screen.getByRole("menuitem", { name: /Copy/ }), { button: 0 });
    expect(onSelect).toHaveBeenCalledTimes(1);

    const disabled = screen.getByRole("menuitem", { name: "Archive" });
    expect(disabled).toHaveAttribute("aria-disabled", "true");
    fireEvent.pointerUp(disabled, { button: 0 });
    expect(onDisabledSelect).not.toHaveBeenCalled();

    expect(screen.getByText("⌘C")).toHaveAttribute("data-slot", "context-menu-shortcut");
  });

  it("Switches the flag and the radio group", async () => {
    const [checked, setChecked] = createSignal(false);
    const [zoom, setZoom] = createSignal("100");

    render(() => (
      <ContextMenu>
        <ContextMenuTrigger>Pre-view area</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuCheckboxItem checked={checked()} onChange={setChecked}>
            <ContextMenuItemIndicator>
              <span aria-hidden="true">✓</span>
            </ContextMenuItemIndicator>
            Show Grid
          </ContextMenuCheckboxItem>
          <ContextMenuGroup>
            <ContextMenuLabel>Scale</ContextMenuLabel>
            <ContextMenuRadioGroup value={zoom()} onChange={setZoom}>
              <ContextMenuRadioItem value="100">100 %</ContextMenuRadioItem>
              <ContextMenuRadioItem value="200">200 %</ContextMenuRadioItem>
            </ContextMenuRadioGroup>
          </ContextMenuGroup>
        </ContextMenuContent>
      </ContextMenu>
    ));

    await openMenu();

    const checkbox = screen.getByRole("menuitemcheckbox", { name: "Show Grid" });
    fireEvent.pointerUp(checkbox, { button: 0 });
    await waitFor(() => expect(checkbox).toHaveAttribute("aria-checked", "true"));

    const double = screen.getByRole("menuitemradio", { name: "200 %" });
    fireEvent.pointerUp(double, { button: 0 });
    await waitFor(() => expect(double).toHaveAttribute("aria-checked", "true"));
    expect(screen.getByRole("menuitemradio", { name: "100 %" })).toHaveAttribute(
      "aria-checked",
      "false",
    );

    expect(screen.getByText("Scale")).toHaveAttribute("data-slot", "context-menu-label");
  });

  it("Segregates groups by the divider", async () => {
    render(() => (
      <ContextMenu>
        <ContextMenuTrigger>Pre-view area</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem>Copy</ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem>Delete</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    ));

    await openMenu();
    expect(screen.getByRole("separator")).toHaveAttribute(
      "data-slot",
      "context-menu-separator",
    );
  });

  it("Opens the switch", async () => {
    render(() => (
      <ContextMenu>
        <ContextMenuTrigger>Pre-view area</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuSub>
            <ContextMenuSubTrigger icon={<span>↗</span>}>Exports</ContextMenuSubTrigger>
            <ContextMenuSubContent>
              <ContextMenuItem icon={<span>↧</span>}>In PNG</ContextMenuItem>
            </ContextMenuSubContent>
          </ContextMenuSub>
        </ContextMenuContent>
      </ContextMenu>
    ));

    const menu = await openMenu();

    fireEvent.keyDown(menu, { key: "ArrowDown" });
    await waitFor(() => expect(highlighted()).toHaveTextContent("Exports"));

    fireEvent.keyDown(highlighted() as Element, { key: "ArrowRight" });

    await waitFor(() => expect(screen.getAllByRole("menu")).toHaveLength(2));
    const item = screen.getByRole("menuitem", { name: "In PNG" });
    expect(item).toHaveAttribute("data-slot", "context-menu-item");
    expect(menu).not.toContainElement(item);
  });

  it("allows the class to be re-defined and drops attributes", async () => {
    render(() => (
      <ContextMenu>
        <ContextMenuTrigger class="custom-area" data-testid="area">
          Pre-view area
        </ContextMenuTrigger>
        <ContextMenuContent class="custom-menu" data-testid="menu">
          <ContextMenuItem class="custom-item">Item</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    ));

    expect(screen.getByTestId("area").className).toContain("custom-area");

    const menu = await openMenu();
    expect(menu).toHaveAttribute("data-testid", "menu");
    expect(menu.className).toContain("custom-menu");
    expect(screen.getByText("Item").className).toContain("custom-item");
  });

  it("does not fail to be a subtly dialogue", async () => {
    render(() => (
      <Dialog defaultOpen>
        <DialogContent>
          <DialogTitle>Context menu dialog</DialogTitle>
          <ContextMenu>
            <ContextMenuTrigger>Pre-view area</ContextMenuTrigger>
            <ContextMenuContent>
              <ContextMenuItem>Copy</ContextMenuItem>
            </ContextMenuContent>
          </ContextMenu>
        </DialogContent>
      </Dialog>
    ));

    const dialog = await screen.findByRole("dialog", { name: "Context menu dialog" });
    expect(dialog.className).toContain("z-(--z-overlay)");

    const menu = await openMenu();

    expect(menu.className).toContain("z-(--z-popover)");
    expect(menu.closest('[aria-hidden="true"]')).toBeNull();
  });

  it("Supports the dangerous option and the iconic retreat", async () => {
    render(() => (
      <ContextMenu>
        <ContextMenuTrigger>Pre-view area</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem variant="destructive" data-testid="danger">
            Delete
          </ContextMenuItem>
          <ContextMenuItem inset data-testid="inset">
            With retreat
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    ));

    await openMenu();

    const danger = screen.getByTestId("danger");
    expect(danger.className).toContain("text-destructive");
    expect(danger).toHaveAttribute("data-variant", "destructive");

    const inset = screen.getByTestId("inset");
    expect(inset.className).toContain("pl-8");
    expect(inset).toHaveAttribute("data-inset", "");
  });

  it("Supports inset at ContextMenuLabel and ContextMenuSubTrigger", async () => {
    render(() => (
      <ContextMenu>
        <ContextMenuTrigger>Pre-view area</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuGroup>
            <ContextMenuLabel inset data-testid="inset-label">
              Section
            </ContextMenuLabel>
            <ContextMenuSub>
              <ContextMenuSubTrigger inset data-testid="inset-sub">
                More
              </ContextMenuSubTrigger>
              <ContextMenuSubContent>
                <ContextMenuItem>Item</ContextMenuItem>
              </ContextMenuSubContent>
            </ContextMenuSub>
          </ContextMenuGroup>
        </ContextMenuContent>
      </ContextMenu>
    ));

    await openMenu();

    const label = screen.getByTestId("inset-label");
    expect(label).toHaveAttribute("data-inset", "");
    expect(label.className).toContain("pl-8");

    const sub = screen.getByTestId("inset-sub");
    expect(sub).toHaveAttribute("data-inset", "");
    expect(sub.className).toContain("pl-8");
  });
});
