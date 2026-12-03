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
  { code: "ru", name: "Россия", capital: "Москва" },
  { code: "de", name: "Германия", capital: "Берлин" },
  { code: "jp", name: "Япония", capital: "Токио" },
  { code: "br", name: "Бразилия", capital: "Бразилиа" },
  { code: "ca", name: "Канада", capital: "Оттава" },
];

export default function SelectDemo() {
  const [country, setCountry] = createSignal<Country | null>(null);
  const [visited, setVisited] = createSignal<Country[]>([]);

  return (
    <div class="flex w-full max-w-sm flex-col gap-6">
      <Field>
        <FieldLabel>Страна</FieldLabel>
        <Select
          options={COUNTRIES}
          optionValue="code"
          optionTextValue="name"
          placeholder="Выберите страну"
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
          {country() ? `Столица — ${country()?.capital}` : "Столица появится после выбора"}
        </FieldDescription>
      </Field>

      <Field>
        <FieldLabel>Уже посещённые</FieldLabel>
        {/* Для `multiple` тип опции указывается явно: типы Kobalte выводят его
            из `value`, а массив значений читают как одну опцию. */}
        <Select<Country>
          multiple
          options={COUNTRIES}
          optionValue="code"
          optionTextValue="name"
          placeholder="Можно выбрать несколько"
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
          {visited().length > 0 ? `Выбрано стран: ${visited().length}` : "Пока ничего не отмечено"}
        </FieldDescription>
      </Field>
    </div>
  );
}
