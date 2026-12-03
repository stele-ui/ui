import { createSignal } from "solid-js";
import {
  Field,
  FieldDescription,
  FieldLabel,
  NativeSelect,
  NativeSelectOptGroup,
  NativeSelectOption,
} from "@stele-ui/ui";

export default function NativeSelectDemo() {
  const [city, setCity] = createSignal("");

  return (
    <div class="flex w-full max-w-sm flex-col gap-6">
      <Field>
        <FieldLabel>Город доставки</FieldLabel>
        <NativeSelect
          value={city()}
          onChange={(event) => setCity(event.currentTarget.value)}
        >
          <NativeSelectOption value="">Выберите город</NativeSelectOption>
          <NativeSelectOptGroup label="Миллионники">
            <NativeSelectOption value="msk">Москва</NativeSelectOption>
            <NativeSelectOption value="spb">Санкт-Петербург</NativeSelectOption>
          </NativeSelectOptGroup>
          <NativeSelectOptGroup label="Остальные">
            <NativeSelectOption value="sam">Самара</NativeSelectOption>
            <NativeSelectOption value="tgl">Тольятти</NativeSelectOption>
          </NativeSelectOptGroup>
        </NativeSelect>
        <FieldDescription>
          {city() ? `Выбран город: ${city()}` : "От города зависит срок доставки."}
        </FieldDescription>
      </Field>

      <Field disabled>
        <FieldLabel>Тариф</FieldLabel>
        <NativeSelect value="standard">
          <NativeSelectOption value="standard">Стандарт</NativeSelectOption>
          <NativeSelectOption value="express">Экспресс</NativeSelectOption>
        </NativeSelect>
      </Field>
    </div>
  );
}
