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
        <FieldLabel>Delivery city</FieldLabel>
        <NativeSelect
          value={city()}
          onChange={(event) => setCity(event.currentTarget.value)}
        >
          <NativeSelectOption value="">Select City</NativeSelectOption>
          <NativeSelectOptGroup label="Millions">
            <NativeSelectOption value="msk">Moscow</NativeSelectOption>
            <NativeSelectOption value="spb">St. Petersburg</NativeSelectOption>
          </NativeSelectOptGroup>
          <NativeSelectOptGroup label="Others">
            <NativeSelectOption value="sam">Samara</NativeSelectOption>
            <NativeSelectOption value="tgl">Toliatti</NativeSelectOption>
          </NativeSelectOptGroup>
        </NativeSelect>
        <FieldDescription>
          {city() ? `The city is selected: ${city()}` : "The time of delivery depends on the city."}
        </FieldDescription>
      </Field>

      <Field disabled>
        <FieldLabel>Tariff</FieldLabel>
        <NativeSelect value="standard">
          <NativeSelectOption value="standard">Standard</NativeSelectOption>
          <NativeSelectOption value="express">Express</NativeSelectOption>
        </NativeSelect>
      </Field>
    </div>
  );
}
