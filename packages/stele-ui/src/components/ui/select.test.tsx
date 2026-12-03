import { fireEvent, render, screen, waitFor, within } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { Field, FieldDescription, FieldError, FieldLabel } from "./field";
import {
  Select,
  SelectContent,
  SelectIcon,
  SelectItem,
  SelectItemIndicator,
  SelectItemLabel,
  SelectGroup,
  SelectListbox,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "./select";

type Country = { code: string; name: string };

const COUNTRIES: Country[] = [
  { code: "ru", name: "Russia" },
  { code: "de", name: "Germany" },
  { code: "jp", name: "Japan" },
];

/** The model list is exactly what demo shows in the dock. */
function Countries(props: {
  onChange?: (value: Country | null) => void;
  disabled?: boolean;
  invalid?: boolean;
  rootClass?: string;
  triggerClass?: string;
  "aria-label"?: string;
  "data-testid"?: string;
}) {
  return (
    <Select
      options={COUNTRIES}
      optionValue="code"
      optionTextValue="name"
      placeholder="Select Country"
      onChange={props.onChange}
      disabled={props.disabled}
      invalid={props.invalid}
      class={props.rootClass}
      itemComponent={(itemProps) => (
        <SelectItem item={itemProps.item}>
          <SelectItemLabel>{itemProps.item.rawValue.name}</SelectItemLabel>
          <SelectItemIndicator />
        </SelectItem>
      )}
    >
      <SelectTrigger
        aria-label={props["aria-label"]}
        data-testid={props["data-testid"]}
        class={props.triggerClass}
      >
        <SelectValue<Country>>{(state) => state.selectedOption().name}</SelectValue>
        <SelectIcon />
      </SelectTrigger>
      <SelectContent>
        <SelectListbox />
      </SelectContent>
    </Select>
  );
}

/** Opens the list to mouse the same way Kobalte does: the choice is based on the pointerup. */
function openByPointer(trigger: HTMLElement) {
  fireEvent.pointerDown(trigger, { pointerId: 1, pointerType: "mouse", button: 0 });
}

describe("Select", () => {
  it("renders trigger with an accessible name and playholdr", () => {
    render(() => <Countries />);

    // The empty value of Kobalte declares the trigger as a playholdr.
    const trigger = screen.getByRole("button", { name: "Select Country" });
    expect(trigger).toHaveAttribute("data-slot", "select-trigger");
    expect(trigger).toHaveAttribute("aria-haspopup", "listbox");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toBeEnabled();

    const value = document.querySelector('[data-slot="select-value"]');
    expect(value).toHaveAttribute("data-placeholder");
    expect(value?.className).toContain("data-placeholder:text-muted-foreground");
  });

  it("Opens the list and selects the item", async () => {
    const onChange = vi.fn();
    render(() => <Countries onChange={onChange} />);

    const trigger = screen.getByRole("button", { name: "Select Country" });
    openByPointer(trigger);

    const listbox = await screen.findByRole("listbox");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(trigger.getAttribute("aria-controls")).toBe(listbox.id);
    expect(within(listbox).getAllByRole("option")).toHaveLength(COUNTRIES.length);

    const option = within(listbox).getByRole("option", { name: "Japan" });
    fireEvent.pointerUp(option, { pointerId: 1, pointerType: "mouse" });

    await waitFor(() => expect(onChange).toHaveBeenCalledTimes(1));
    expect(onChange.mock.calls[0]?.[0]).toStrictEqual(COUNTRIES[2]);
    // After choosing the trigger, it shows the meaning and declares it as a name.
    expect(screen.getByRole("button", { name: "Japan" })).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
  });

  it("Selects keyboard point", async () => {
    const onChange = vi.fn();
    render(() => <Countries onChange={onChange} />);

    const trigger = screen.getByRole("button");
    fireEvent.keyDown(trigger, { key: "ArrowDown" });

    await screen.findByRole("listbox");
    // The keyboard opening focus of Kobalte is on the first point.
    const option = document.activeElement as HTMLElement;
    expect(option).toHaveAttribute("role", "option");

    fireEvent.keyDown(option, { key: "Enter" });

    await waitFor(() => expect(onChange).toHaveBeenCalledTimes(1));
    expect(onChange.mock.calls[0]?.[0]).toStrictEqual(COUNTRIES[0]);
  });

  it("does not open in disabled state", () => {
    render(() => <Countries disabled />);

    const trigger = screen.getByRole("button");
    expect(trigger).toBeDisabled();
    expect(trigger).toHaveAttribute("data-disabled");

    openByPointer(trigger);
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("allows classes to be re-defined and throws arbitrary attributes", async () => {
    render(() => (
      <Countries
        rootClass="root-class"
        triggerClass="custom-class"
        aria-label="Country"
        data-testid="country"
      />
    ));

    const trigger = screen.getByTestId("country");
    expect(trigger.className).toContain("custom-class");
    expect(trigger.className).toContain("h-control-md");
    expect(trigger).toHaveAttribute("aria-label", "Country");
    expect(document.querySelector('[data-slot="select"]')?.className).toContain("root-class");

    openByPointer(trigger);
    const listbox = await screen.findByRole("listbox");
    expect(listbox).toHaveAttribute("data-slot", "select-listbox");
  });

  it("Supports the clusters of items", async () => {
    const onChange = vi.fn();
    render(() => (
      <Select
        options={[
          { region: "Europe", items: [{ code: "de", name: "Germany" }] },
          { region: "Asia", items: [{ code: "jp", name: "Japan" }] },
        ]}
        optionValue="code"
        optionTextValue="name"
        optionGroupChildren="items"
        onChange={onChange}
        itemComponent={(itemProps) => (
          <SelectItem item={itemProps.item}>
            <SelectItemLabel>{itemProps.item.rawValue.name}</SelectItemLabel>
            <SelectItemIndicator />
          </SelectItem>
        )}
        sectionComponent={(sectionProps) => (
          <SelectGroup>{sectionProps.section.rawValue.region}</SelectGroup>
        )}
      >
        <SelectTrigger aria-label="Country">
          <SelectValue<Country>>{(state) => state.selectedOption().name}</SelectValue>
          <SelectIcon />
        </SelectTrigger>
        <SelectContent>
          <SelectListbox />
        </SelectContent>
      </Select>
    ));

    openByPointer(screen.getByRole("button"));
    const listbox = await screen.findByRole("listbox");

    const groupLabel = within(listbox).getByText("Europe");
    expect(groupLabel).toHaveAttribute("data-slot", "select-group-label");
    expect(groupLabel.parentElement).toHaveAttribute("data-slot", "select-group");

    fireEvent.pointerUp(within(listbox).getByRole("option", { name: "Japan" }), {
      pointerId: 1,
      pointerType: "mouse",
    });
    await waitFor(() => expect(onChange).toHaveBeenCalledTimes(1));
    expect(onChange.mock.calls[0]?.[0]).toStrictEqual({ code: "jp", name: "Japan" });
  });

  it("Supports the selection of multiple values", async () => {
    const onChange = vi.fn();
    render(() => (
      <Select
        multiple
        options={COUNTRIES}
        optionValue="code"
        optionTextValue="name"
        onChange={onChange}
        itemComponent={(itemProps) => (
          <SelectItem item={itemProps.item}>
            <SelectItemLabel>{itemProps.item.rawValue.name}</SelectItemLabel>
            <SelectItemIndicator />
          </SelectItem>
        )}
      >
        <SelectTrigger aria-label="Countries">
          <SelectValue<Country>>
            {(state) => state.selectedOptions().map((country) => country.name).join(", ")}
          </SelectValue>
          <SelectIcon />
        </SelectTrigger>
        <SelectContent>
          <SelectListbox />
        </SelectContent>
      </Select>
    ));

    openByPointer(screen.getByRole("button"));
    const listbox = await screen.findByRole("listbox");

    fireEvent.pointerUp(within(listbox).getByRole("option", { name: "Russia" }), {
      pointerId: 1,
      pointerType: "mouse",
    });
    await waitFor(() => expect(onChange).toHaveBeenCalledTimes(1));
    expect(onChange.mock.calls[0]?.[0]).toStrictEqual([COUNTRIES[0]]);
  });

  it("In Field receives id, description and error", () => {
    render(() => (
      <Field invalid>
        <FieldLabel>Country</FieldLabel>
        <Select
          options={COUNTRIES}
          optionValue="code"
          optionTextValue="name"
          itemComponent={(itemProps) => (
            <SelectItem item={itemProps.item}>
              <SelectItemLabel>{itemProps.item.rawValue.name}</SelectItemLabel>
            </SelectItem>
          )}
        >
          <SelectTrigger>
            <SelectValue<Country>>{(state) => state.selectedOption().name}</SelectValue>
            <SelectIcon />
          </SelectTrigger>
          <SelectContent>
            <SelectListbox />
          </SelectContent>
        </Select>
        <FieldDescription>Nationality from passport</FieldDescription>
        <FieldError>No country selected</FieldError>
      </Field>
    ));

    const trigger = screen.getByRole("button");
    const describedBy = trigger.getAttribute("aria-describedby") ?? "";

    expect(trigger).toHaveAttribute("id", screen.getByText("Country").getAttribute("for"));
    expect(trigger).toHaveAttribute("aria-invalid", "true");
    expect(trigger).toHaveAttribute("data-invalid");
    expect(describedBy.split(" ")).toContain(screen.getByText("Nationality from passport").id);
    expect(describedBy.split(" ")).toContain(screen.getByRole("alert").id);
  });

  it("Inside `<Field>` Trigger has a label name, not just a value", () => {
    // `aria-labelledby` Kobalte interrupts the nasal `label[for]`, so
    // The screenr only declares the selected value
    // And the field is left nameless
    // match id: used to look at the test `id` And did not catch any defect.
    render(() => (
      <Field>
        <FieldLabel>Country</FieldLabel>
        <Select<Country>
          options={COUNTRIES}
          optionValue="code"
          optionTextValue="name"
          defaultValue={COUNTRIES[0]}
          itemComponent={(itemProps) => (
            <SelectItem item={itemProps.item}>
              <SelectItemLabel>{itemProps.item.rawValue.name}</SelectItemLabel>
            </SelectItem>
          )}
        >
          <SelectTrigger>
            <SelectValue<Country>>{(state) => state.selectedOption().name}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectListbox />
          </SelectContent>
        </Select>
      </Field>
    ));

    // Name = field mark + Current value as per `<select>`.
    expect(screen.getByRole("button", { name: "Country Russia" })).toBeInTheDocument();
  });

  it("Accepts the size of the trigger and holds the library scale", () => {
    render(() => (
      <Select<Country>
        options={COUNTRIES}
        optionValue="code"
        optionTextValue="name"
        itemComponent={(itemProps) => (
          <SelectItem item={itemProps.item}>
            <SelectItemLabel>{itemProps.item.rawValue.name}</SelectItemLabel>
          </SelectItem>
        )}
      >
        <SelectTrigger size="sm" aria-label="Country">
          <SelectValue<Country>>{(state) => state.selectedOption().name}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectListbox />
        </SelectContent>
      </Select>
    ));

    // 28px is the same step as y `Input size="sm"`.
    expect(screen.getByRole("button", { name: /Country/ }).className).toContain("h-control-sm");
  });

  it("The focus ring on the list is going out: the focus sign is a lit point", async () => {
    render(() => <Countries aria-label="Country" />);

    fireEvent.pointerDown(screen.getByRole("button", { name: /Country/ }), {
      button: 0,
      ctrlKey: false,
    });
    const listbox = await screen.findByRole("listbox");

    // Kobalte moves the focus to the focus itself `<ul>`; the general rule of the topic would draw
    // ♪ round the front of the frame 2px in color ♪ `--ring` - on the bright topic black.
    expect(listbox.className).toContain("outline-none");
    expect(listbox.tabIndex).toBe(0);
  });

  it("Lights the trigger in the invalid state outside Field and rendezvous SelectSeparchor", () => {
    render(() => (
      <div>
        <Countries invalid aria-label="Country" />
        <SelectSeparator class="custom-sep" data-testid="sep" />
      </div>
    ));

    const trigger = screen.getByRole("button", { name: /Country/ });
    expect(trigger).toHaveAttribute("data-invalid");
    expect(trigger.className).toContain("data-invalid:border-destructive");

    const sep = screen.getByTestId("sep");
    expect(sep).toHaveAttribute("data-slot", "select-separator");
    expect(sep.className).toContain("border-border");
    expect(sep.className).toContain("custom-sep");
  });
});
