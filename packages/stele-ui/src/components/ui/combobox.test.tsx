import { fireEvent, render, screen, waitFor, within } from "@solidjs/testing-library";
import { For } from "solid-js";
import { describe, expect, it, vi } from "vitest";
import {
  Combobox,
  ComboboxContent,
  ComboboxControl,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemDescription,
  ComboboxItemIndicator,
  ComboboxItemLabel,
  ComboboxListbox,
  ComboboxTrigger,
} from "./combobox";
import { Field, FieldDescription, FieldError, FieldLabel } from "./field";

type City = { name: string; region: string };

const CITIES: City[] = [
  { name: "Moscow", region: "Centre" },
  { name: "Murmansk", region: "North" },
  { name: "Kazan", region: "Tatarstan" },
  { name: "Yakutsk", region: "Yakutia" },
];

/** The model field is exactly what demo shows on the dock. */
function CityPicker(props: {
  onChange?: (value: City | null) => void;
  disabled?: boolean;
  invalid?: boolean;
  rootClass?: string;
  inputClass?: string;
  "data-testid"?: string;
}) {
  return (
    <Combobox
      options={CITIES}
      optionValue="name"
      optionTextValue="name"
      placeholder="Start entering the city"
      allowsEmptyCollection
      onChange={props.onChange}
      disabled={props.disabled}
      invalid={props.invalid}
      class={props.rootClass}
      itemComponent={(itemProps) => (
        <ComboboxItem item={itemProps.item}>
          <ComboboxItemLabel>{itemProps.item.rawValue.name}</ComboboxItemLabel>
          <ComboboxItemDescription>{itemProps.item.rawValue.region}</ComboboxItemDescription>
          <ComboboxItemIndicator />
        </ComboboxItem>
      )}
    >
      <ComboboxControl>
        <ComboboxInput
          aria-label="City"
          data-testid={props["data-testid"]}
          class={props.inputClass}
        />
        <ComboboxTrigger aria-label="Show Cities" />
      </ComboboxControl>
      <ComboboxContent>
        <ComboboxEmpty>Nothing found</ComboboxEmpty>
        <ComboboxListbox />
      </ComboboxContent>
    </Combobox>
  );
}

/** Induction into field as the browser does: value + event `input`. */
function type(input: HTMLElement, value: string) {
  (input as HTMLInputElement).value = value;
  fireEvent.input(input);
}

describe("Combobox", () => {
  it("renders field with accessible name and playholdr", () => {
    render(() => <CityPicker />);

    const input = screen.getByRole("combobox", { name: "City" });
    expect(input).toHaveAttribute("data-slot", "combobox-input");
    expect(input).toHaveAttribute("placeholder", "Start entering the city");
    expect(input.className).toContain("placeholder:text-muted-foreground");
    expect(input).toHaveAttribute("aria-expanded", "false");

    const control = document.querySelector('[data-slot="combobox-control"]');
    expect(control?.className).toContain("h-control-md");
    expect(control?.className).toContain("focus-within:border-ring");
  });

  it("filter the input list", async () => {
    render(() => <CityPicker />);

    const input = screen.getByRole("combobox", { name: "City" });
    type(input, "Murm");

    const listbox = await screen.findByRole("listbox");
    const options = within(listbox).getAllByRole("option");

    expect(options).toHaveLength(1);
    expect(options[0]).toHaveTextContent("Murmansk");
    expect(within(listbox).getByText("North")).toHaveAttribute(
      "data-slot",
      "combobox-item-description",
    );
    expect(screen.queryByText("Nothing found")).not.toBeInTheDocument();
  });

  it("Shows empty state when the filter hasn’t found anything", async () => {
    render(() => <CityPicker />);

    const input = screen.getByRole("combobox", { name: "City" });
    type(input, "Atlantis");

    const listbox = await screen.findByRole("listbox");
    expect(within(listbox).queryAllByRole("option")).toHaveLength(0);
    expect(screen.getByText("Nothing found")).toHaveAttribute(
      "data-slot",
      "combobox-empty",
    );
  });

  it("Selects a point and sets its mark in the field", async () => {
    const onChange = vi.fn();
    render(() => <CityPicker onChange={onChange} />);

    const input = screen.getByRole("combobox", { name: "City" });
    type(input, "Kaz");

    const option = await screen.findByRole("option", { name: /Kazan/ });
    fireEvent.pointerDown(option, { pointerId: 1, pointerType: "mouse" });
    fireEvent.pointerUp(option, { pointerId: 1, pointerType: "mouse" });

    await waitFor(() => expect(onChange).toHaveBeenCalledTimes(1));
    expect(onChange.mock.calls[0]?.[0]).toStrictEqual(CITIES[2]);
    expect((input as HTMLInputElement).value).toBe("Kazan");
  });

  it("Opens the list with a button", async () => {
    render(() => <CityPicker />);

    const trigger = screen.getByRole("button", { name: "Show Cities" });
    fireEvent.pointerDown(trigger, { pointerId: 1, pointerType: "mouse", button: 0 });

    const listbox = await screen.findByRole("listbox");
    expect(within(listbox).getAllByRole("option")).toHaveLength(CITIES.length);
  });

  it("does not open or accept entry in disabled state", () => {
    render(() => <CityPicker disabled />);

    const input = screen.getByRole("combobox", { name: "City" });
    expect(input).toBeDisabled();
    expect(document.querySelector('[data-slot="combobox-control"]')).toHaveAttribute(
      "data-disabled",
    );

    fireEvent.pointerDown(screen.getByRole("button", { name: "Show Cities" }), {
      pointerId: 1,
      pointerType: "mouse",
      button: 0,
    });
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("Supports the selection of multiple values with the caps in the field", async () => {
    const onChange = vi.fn();
    render(() => (
      <Combobox
        multiple
        options={CITIES}
        optionValue="name"
        optionTextValue="name"
        allowsEmptyCollection
        onChange={onChange}
        itemComponent={(itemProps) => (
          <ComboboxItem item={itemProps.item}>
            <ComboboxItemLabel>{itemProps.item.rawValue.name}</ComboboxItemLabel>
            <ComboboxItemIndicator />
          </ComboboxItem>
        )}
      >
        <ComboboxControl<City>>
          {(state) => (
            <>
              <For each={state.selectedOptions()}>
                {(city) => (
                  <span data-slot="test-chip">
                    {city.name}
                    <button
                      type="button"
                      aria-label={`Remove ${city.name}`}
                      onClick={() => state.remove(city)}
                    />
                  </span>
                )}
              </For>
              <ComboboxInput aria-label="Cities" />
              <ComboboxTrigger />
            </>
          )}
        </ComboboxControl>
        <ComboboxContent>
          <ComboboxEmpty>Nothing found</ComboboxEmpty>
          <ComboboxListbox />
        </ComboboxContent>
      </Combobox>
    ));

    const input = screen.getByRole("combobox", { name: "Cities" });
    type(input, "Mos");

    const option = await screen.findByRole("option", { name: "Moscow" });
    fireEvent.pointerDown(option, { pointerId: 1, pointerType: "mouse" });
    fireEvent.pointerUp(option, { pointerId: 1, pointerType: "mouse" });

    await waitFor(() => expect(onChange).toHaveBeenCalledTimes(1));
    expect(onChange.mock.calls[0]?.[0]).toStrictEqual([CITIES[0]]);

    // The selected value is shown by the consumer--and-prop `ComboboxControl`.
    const chip = await screen.findByText("Moscow", { selector: '[data-slot="test-chip"]' });
    expect(chip).toHaveAttribute("data-slot", "test-chip");

    fireEvent.click(screen.getByRole("button", { name: "Remove Moscow" }));
    await waitFor(() => expect(onChange).toHaveBeenCalledTimes(2));
    expect(onChange.mock.calls[1]?.[0]).toStrictEqual([]);
  });

  it("allows classes to be re-defined and throws arbitrary attributes", () => {
    render(() => (
      <CityPicker rootClass="root-class" inputClass="custom-class" data-testid="city" />
    ));

    const input = screen.getByTestId("city");
    expect(input.className).toContain("custom-class");
    expect(input).toHaveAttribute("aria-label", "City");
    expect(document.querySelector('[data-slot="combobox"]')?.className).toContain("root-class");
  });

  it("In Field receives id, description and error", () => {
    render(() => (
      <Field invalid>
        <FieldLabel>City</FieldLabel>
        <Combobox
          options={CITIES}
          optionValue="name"
          optionTextValue="name"
          itemComponent={(itemProps) => (
            <ComboboxItem item={itemProps.item}>
              <ComboboxItemLabel>{itemProps.item.rawValue.name}</ComboboxItemLabel>
            </ComboboxItem>
          )}
        >
          <ComboboxControl>
            <ComboboxInput />
            <ComboboxTrigger />
          </ComboboxControl>
          <ComboboxContent>
            <ComboboxListbox />
          </ComboboxContent>
        </Combobox>
        <FieldDescription>City of propiska</FieldDescription>
        <FieldError>No city found</FieldError>
      </Field>
    ));

    const input = screen.getByRole("combobox");
    const describedBy = input.getAttribute("aria-describedby") ?? "";

    expect(input).toHaveAttribute("id", screen.getByText("City").getAttribute("for"));
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(document.querySelector('[data-slot="combobox-control"]')).toHaveAttribute(
      "data-invalid",
    );
    expect(describedBy.split(" ")).toContain(screen.getByText("City of propiska").id);
    expect(describedBy.split(" ")).toContain(screen.getByRole("alert").id);
  });

  it("The contents of the frame are not out of the trigger", () => {
    render(() => (
      <Combobox<City>
        multiple
        options={CITIES}
        optionValue="name"
        optionTextValue="name"
        itemComponent={(itemProps) => (
          <ComboboxItem item={itemProps.item}>
            <ComboboxItemLabel>{itemProps.item.rawValue.name}</ComboboxItemLabel>
          </ComboboxItem>
        )}
      >
        <ComboboxControl>
          <ComboboxInput aria-label="Route" />
          <ComboboxTrigger />
        </ComboboxControl>
        <ComboboxContent>
          <ComboboxListbox />
        </ComboboxContent>
      </Combobox>
    ));

    const control = document.querySelector('[data-slot="combobox-control"]');
    // Fixed height and `flex-nowrap` They made the rainbows go away for
    // Field boundary: measurement showed scrollWidth 424 at lineWidth 382.
    expect(control?.className).toContain("flex-wrap");
    expect(control?.className).toContain("min-h-control-md");
    expect(control?.className.split(" ")).not.toContain("h-control-md");
  });

  it("Accepts the size of the framework", () => {
    render(() => (
      <Combobox<City>
        options={CITIES}
        optionValue="name"
        optionTextValue="name"
        itemComponent={(itemProps) => (
          <ComboboxItem item={itemProps.item}>
            <ComboboxItemLabel>{itemProps.item.rawValue.name}</ComboboxItemLabel>
          </ComboboxItem>
        )}
      >
        <ComboboxControl size="lg">
          <ComboboxInput aria-label="City" />
        </ComboboxControl>
      </Combobox>
    ));

    expect(document.querySelector('[data-slot="combobox-control"]')?.className).toContain(
      "min-h-control-lg",
    );
  });
});
