import { fireEvent, render, screen, waitFor } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "./command";

/** Filtered palette: two sections, key words and an inaccessible paragraph. */
function CommandFixture(props: { onSelect?: (value: string) => void }) {
  return (
    <Command>
      <CommandInput placeholder="Find the component..." />
      <CommandList>
        <CommandEmpty>Nothing found</CommandEmpty>
        <CommandGroup heading="Overlays">
          <CommandItem keywords={["dialog", "Modular"]} onSelect={props.onSelect}>
            Dialog
            <CommandShortcut>⌘D</CommandShortcut>
          </CommandItem>
          <CommandItem keywords={["dropdown", "menu"]} onSelect={props.onSelect}>
            Dropdown menu
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Forms">
          <CommandItem keywords={["input", "Field"]} disabled onSelect={props.onSelect}>
            Induction field
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  );
}

const input = () => screen.getByRole("combobox") as HTMLInputElement;

/** Visible items on the list: The hidden are not part of the list. */
const options = () => screen.queryAllByRole("option");

describe("Command", () => {
  it("renders search field and list with a list of the Listbox", () => {
    render(() => <CommandFixture />);

    expect(input()).toHaveAttribute("aria-expanded", "true");
    expect(input()).toHaveAttribute("aria-autocomplete", "list");
    expect(screen.getByRole("listbox", { name: "Command List" })).toHaveAttribute(
      "data-slot",
      "command-list",
    );
    expect(options()).toHaveLength(3);
    expect(screen.getByRole("group", { name: "Overlays" })).toBeInTheDocument();
    expect(screen.getByRole("separator")).toHaveAttribute("data-slot", "command-separator");
  });

  it("filter by name and key words", async () => {
    render(() => <CommandFixture />);

    fireEvent.input(input(), { target: { value: "menu" } });
    await waitFor(() => expect(options()).toHaveLength(1));
    expect(screen.getByRole("option", { name: /Dropdown menu/ })).toBeInTheDocument();

    // Key word in English: “dialog“ finds “dialogue“.
    fireEvent.input(input(), { target: { value: "dialog" } });
    await waitFor(() => expect(options()).toHaveLength(1));
    expect(screen.getByRole("option", { name: /Dialog/ })).toBeInTheDocument();
  });

  it("Understands the unclear request", async () => {
    render(() => <CommandFixture />);

    // “Dl“ is a sub-order of the “Dialog“ characters.
    fireEvent.input(input(), { target: { value: "dlg" } });

    await waitFor(() => expect(options()).toHaveLength(1));
    expect(screen.getByRole("option", { name: /Dialog/ })).toBeInTheDocument();
  });

  it("Shows empty state and hides empty groups", async () => {
    render(() => <CommandFixture />);

    fireEvent.input(input(), { target: { value: "Zebras" } });

    await waitFor(() => expect(options()).toHaveLength(0));
    expect(screen.getByText("Nothing found")).toHaveAttribute("data-slot", "command-empty");
    expect(screen.queryByRole("group", { name: "Overlays" })).not.toBeInTheDocument();
    expect(screen.queryByRole("separator")).not.toBeInTheDocument();
  });

  it("He goes by arrow, Home and End and picks on Enter", async () => {
    const onSelect = vi.fn();
    render(() => <CommandFixture onSelect={onSelect} />);

    expect(screen.getByRole("option", { name: /Dialog/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(input()).toHaveAttribute("aria-activedescendant");

    fireEvent.keyDown(input(), { key: "ArrowDown" });
    await waitFor(() =>
      expect(screen.getByRole("option", { name: /Dropdown menu/ })).toHaveAttribute(
        "aria-selected",
        "true",
      ),
    );

    // End leads to the last available point: Disabled “field of entry“ is passed.
    fireEvent.keyDown(input(), { key: "End" });
    await waitFor(() =>
      expect(screen.getByRole("option", { name: /Dropdown menu/ })).toHaveAttribute(
        "aria-selected",
        "true",
      ),
    );

    fireEvent.keyDown(input(), { key: "Home" });
    await waitFor(() =>
      expect(screen.getByRole("option", { name: /Dialog/ })).toHaveAttribute(
        "aria-selected",
        "true",
      ),
    );

    fireEvent.keyDown(input(), { key: "Enter" });
    expect(onSelect).toHaveBeenCalledWith("Dialog");
  });

  it("misses disable points when navigation", async () => {
    const onSelect = vi.fn();
    render(() => (
      <Command>
        <CommandInput />
        <CommandList>
          <CommandItem onSelect={onSelect}>First</CommandItem>
          <CommandItem disabled onSelect={onSelect}>
            Unaffordable
          </CommandItem>
          <CommandItem onSelect={onSelect}>Third</CommandItem>
        </CommandList>
      </Command>
    ));

    const disabled = screen.getByRole("option", { name: "Unaffordable" });
    expect(disabled).toHaveAttribute("aria-disabled", "true");

    fireEvent.keyDown(input(), { key: "ArrowUp" });
    await waitFor(() =>
      expect(screen.getByRole("option", { name: "Third" })).toHaveAttribute(
        "aria-selected",
        "true",
      ),
    );

    fireEvent.pointerUp(disabled, { button: 0 });
    fireEvent.click(disabled);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("Selects a point by click and click", async () => {
    const onSelect = vi.fn();
    render(() => <CommandFixture onSelect={onSelect} />);

    const item = screen.getByRole("option", { name: /Dropdown menu/ });
    fireEvent.pointerMove(item);
    await waitFor(() => expect(item).toHaveAttribute("aria-selected", "true"));

    fireEvent.click(item);
    expect(onSelect).toHaveBeenCalledWith("Dropdown menu");
  });

  it("allows the class to be re-defined and drops attributes", () => {
    render(() => (
      <Command class="custom-command" data-testid="command">
        <CommandInput class="custom-input" wrapperClass="custom-wrapper" data-testid="input" />
        <CommandList class="custom-list" data-testid="list">
          <CommandItem class="custom-item" value="Item" data-testid="item">
            Item
          </CommandItem>
        </CommandList>
      </Command>
    ));

    expect(screen.getByTestId("command").className).toContain("custom-command");
    expect(screen.getByTestId("command").className).toContain("shadow-popover");
    expect(screen.getByTestId("input").className).toContain("custom-input");
    expect(document.querySelector('[data-slot="command-input-wrapper"]')?.className).toContain(
      "custom-wrapper",
    );
    expect(screen.getByTestId("list").className).toContain("custom-list");
    expect(screen.getByTestId("item").className).toContain("custom-item");
    expect(screen.getByText("Item")).toHaveAttribute("data-slot", "command-item");
  });

  it("Works in a mode window and closes on Escape", async () => {
    render(() => (
      <CommandDialog defaultOpen description="Quick action with project">
        <CommandInput placeholder="Find a team..." />
        <CommandList>
          <CommandItem>Open Settings</CommandItem>
        </CommandList>
      </CommandDialog>
    ));

    const dialog = await screen.findByRole("dialog", { name: "Command palette" });
    expect(dialog).toHaveAttribute("data-slot", "dialog-content");
    expect(dialog).toHaveAccessibleDescription("Quick action with project");
    expect(screen.getByPlaceholderText("Find a team...")).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Open Settings" })).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("Supports the managed vale and onValueChange request in the Common", async () => {
    const onValueChange = vi.fn();
    render(() => (
      <Command value="menu" onValueChange={onValueChange}>
        <CommandInput />
        <CommandList>
          <CommandItem>Dialog</CommandItem>
          <CommandItem>Dropdown menu</CommandItem>
        </CommandList>
      </Command>
    ));

    expect(input().value).toBe("menu");
    expect(options()).toHaveLength(1);
    expect(screen.getByRole("option", { name: "Dropdown menu" })).toBeInTheDocument();

    fireEvent.input(input(), { target: { value: "dialogue" } });
    expect(onValueChange).toHaveBeenCalledWith("dialogue");
  });

  it("Supports the title, description and showCloseButton in CommonDialog", async () => {
    render(() => (
      <CommandDialog
        defaultOpen
        title="Rapid transition"
        description="Searching for pages and actions"
        showCloseButton
      >
        <CommandInput />
        <CommandList>
          <CommandItem>Home</CommandItem>
        </CommandList>
      </CommandDialog>
    ));

    const dialog = await screen.findByRole("dialog", { name: "Rapid transition" });
    expect(dialog).toHaveAccessibleDescription("Searching for pages and actions");
    expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
  });
});
