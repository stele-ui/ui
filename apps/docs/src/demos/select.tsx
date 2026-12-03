import { createSignal } from "solid-js";
import {
  Field,
  FieldDescription,
  FieldLabel,
  Select,
  SelectContent,
  SelectIcon,
  SelectItem,
  SelectItemDescription,
  SelectItemIndicator,
  SelectItemLabel,
  SelectListbox,
  SelectTrigger,
  SelectValue,
} from "@stele-ui/ui";

type Country = { code: string; name: string; capital: string };

const COUNTRIES: Country[] = [
  { code: "ru", name: "Russia", capital: "Moscow" },
  { code: "de", name: "Germany", capital: "Berlin" },
  { code: "jp", name: "Japan", capital: "Tokyo" },
  { code: "br", name: "Brazil", capital: "Brasilia" },
  { code: "ca", name: "Canada", capital: "Ottawa" },
];

export default function SelectDemo() {
  const [country, setCountry] = createSignal<Country | null>(null);
  const [visited, setVisited] = createSignal<Country[]>([]);

  return (
    <div class="flex w-full max-w-sm flex-col gap-6">
      <Field>
        <FieldLabel>Country</FieldLabel>
        <Select
          options={COUNTRIES}
          optionValue="code"
          optionTextValue="name"
          placeholder="Select Country"
          value={country()}
          onChange={setCountry}
          itemComponent={(props) => (
            <SelectItem item={props.item}>
              <SelectItemLabel>{props.item.rawValue.name}</SelectItemLabel>
              <SelectItemIndicator />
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
        <FieldDescription>
          {country() ? `Capital — ${country()?.capital}` : "The capital will appear after choice"}
        </FieldDescription>
      </Field>

      <Field>
        <FieldLabel>Already visited</FieldLabel>
        {/* For `multiple` The type of option is clearly stated: the types of Kobalte withdraw it
            from `value`, and the array of values read as one option. */}
        <Select<Country>
          multiple
          options={COUNTRIES}
          optionValue="code"
          optionTextValue="name"
          placeholder="You can choose a few"
          value={visited()}
          onChange={setVisited}
          itemComponent={(props) => (
            <SelectItem item={props.item}>
              <SelectItemLabel>{props.item.rawValue.name}</SelectItemLabel>
              <SelectItemDescription>{props.item.rawValue.capital}</SelectItemDescription>
              <SelectItemIndicator />
            </SelectItem>
          )}
        >
          <SelectTrigger>
            <SelectValue<Country>>
              {(state) => state.selectedOptions().map((item) => item.name).join(", ")}
            </SelectValue>
            <SelectIcon />
          </SelectTrigger>
          <SelectContent>
            <SelectListbox />
          </SelectContent>
        </Select>
        <FieldDescription>
          {visited().length > 0 ? `Selected countries: ${visited().length}` : "Nothing’s been noted yet"}
        </FieldDescription>
      </Field>
    </div>
  );
}
