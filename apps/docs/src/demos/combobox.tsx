import { For, createSignal } from "solid-js";
import { X } from "lucide-solid";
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
  Field,
  FieldDescription,
  FieldLabel,
} from "@stele-ui/ui";

type City = { name: string; region: string };

const CITIES: City[] = [
  { name: "Moscow", region: "Central FF" },
  { name: "Murmansk", region: "Northwest FF" },
  { name: "Kazan", region: "Voluntary FF" },
  { name: "Newsibersk", region: "Siberian FF" },
  { name: "Vladivostok", region: "Far East FF" },
];

export default function ComboboxDemo() {
  const [city, setCity] = createSignal<City | null>(null);
  const [route, setRoute] = createSignal<City[]>([]);

  return (
    <div class="flex w-full max-w-sm flex-col gap-6">
      <Field>
        <FieldLabel>City</FieldLabel>
        <Combobox
          options={CITIES}
          optionValue="name"
          optionTextValue="name"
          placeholder="Start Entering Name"
          allowsEmptyCollection
          value={city()}
          onChange={setCity}
          itemComponent={(props) => (
            <ComboboxItem item={props.item}>
              <ComboboxItemLabel>{props.item.rawValue.name}</ComboboxItemLabel>
              <ComboboxItemDescription>{props.item.rawValue.region}</ComboboxItemDescription>
              <ComboboxItemIndicator />
            </ComboboxItem>
          )}
        >
          <ComboboxControl>
            <ComboboxInput aria-label="City" />
            <ComboboxTrigger />
          </ComboboxControl>
          <ComboboxContent>
            <ComboboxEmpty>There’s no city like this on the list</ComboboxEmpty>
            <ComboboxListbox />
          </ComboboxContent>
        </Combobox>
        <FieldDescription>
          {city() ? `Federal District — ${city()?.region}` : "Filter as input"}
        </FieldDescription>
      </Field>

      <Field>
        <FieldLabel>Travel route</FieldLabel>
        {/* For `multiple` The type of option is clearly stated: the types of Kobalte withdraw it
            from `value`, and the array of values read as one option. */}
        <Combobox<City>
          multiple
          options={CITIES}
          optionValue="name"
          optionTextValue="name"
          placeholder="Add Cities"
          allowsEmptyCollection
          value={route()}
          onChange={setRoute}
          itemComponent={(props) => (
            <ComboboxItem item={props.item}>
              <ComboboxItemLabel>{props.item.rawValue.name}</ComboboxItemLabel>
              <ComboboxItemIndicator />
            </ComboboxItem>
          )}
        >
          <ComboboxControl<City>>
            {(state) => (
              <>
                <For each={state.selectedOptions()}>
                  {(item) => (
                    <span class="flex items-center gap-1 rounded-xs bg-tag px-2 py-0.5 text-sm text-tag-foreground">
                      {item.name}
                      <button
                        type="button"
                        aria-label={`Remove ${item.name}`}
                        class="text-muted-foreground transition-colors duration-base hover:text-foreground"
                        onClick={() => state.remove(item)}
                      >
                        <X class="size-3.5" aria-hidden="true" />
                      </button>
                    </span>
                  )}
                </For>
                <ComboboxInput aria-label="Travel route" class="min-w-24" />
                <ComboboxTrigger />
              </>
            )}
          </ComboboxControl>
          <ComboboxContent>
            <ComboboxEmpty>There’s no city like this on the list</ComboboxEmpty>
            <ComboboxListbox />
          </ComboboxContent>
        </Combobox>
        <FieldDescription>
          {route().length > 0
            ? `Cities along the route: ${route().length}`
            : "Every city is added with a flak"}
        </FieldDescription>
      </Field>
    </div>
  );
}
