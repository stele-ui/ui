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
  { name: "Москва", region: "Центральный ФО" },
  { name: "Мурманск", region: "Северо-Западный ФО" },
  { name: "Казань", region: "Приволжский ФО" },
  { name: "Новосибирск", region: "Сибирский ФО" },
  { name: "Владивосток", region: "Дальневосточный ФО" },
];

export default function ComboboxDemo() {
  const [city, setCity] = createSignal<City | null>(null);
  const [route, setRoute] = createSignal<City[]>([]);

  return (
    <div class="flex w-full max-w-sm flex-col gap-6">
      <Field>
        <FieldLabel>Город</FieldLabel>
        <Combobox
          options={CITIES}
          optionValue="name"
          optionTextValue="name"
          placeholder="Начните вводить название"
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
            <ComboboxInput aria-label="Город" />
            <ComboboxTrigger />
          </ComboboxControl>
          <ComboboxContent>
            <ComboboxEmpty>Такого города нет в списке</ComboboxEmpty>
            <ComboboxListbox />
          </ComboboxContent>
        </Combobox>
        <FieldDescription>
          {city() ? `Федеральный округ — ${city()?.region}` : "Фильтр по мере ввода"}
        </FieldDescription>
      </Field>

      <Field>
        <FieldLabel>Маршрут поездки</FieldLabel>
        {/* Для `multiple` тип опции указывается явно: типы Kobalte выводят его
            из `value`, а массив значений читают как одну опцию. */}
        <Combobox<City>
          multiple
          options={CITIES}
          optionValue="name"
          optionTextValue="name"
          placeholder="Добавьте города"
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
                        aria-label={`Убрать ${item.name}`}
                        class="text-muted-foreground transition-colors duration-base hover:text-foreground"
                        onClick={() => state.remove(item)}
                      >
                        <X class="size-3.5" aria-hidden="true" />
                      </button>
                    </span>
                  )}
                </For>
                <ComboboxInput aria-label="Маршрут поездки" class="min-w-24" />
                <ComboboxTrigger />
              </>
            )}
          </ComboboxControl>
          <ComboboxContent>
            <ComboboxEmpty>Такого города нет в списке</ComboboxEmpty>
            <ComboboxListbox />
          </ComboboxContent>
        </Combobox>
        <FieldDescription>
          {route().length > 0
            ? `Городов в маршруте: ${route().length}`
            : "Каждый город добавляется плашкой"}
        </FieldDescription>
      </Field>
    </div>
  );
}
