import { createSignal } from "solid-js";
import { DatePicker, Field, FieldDescription, FieldError, FieldLabel } from "@stele-ui/ui";

export default function DatePickerDemo() {
  const [shipping, setShipping] = createSignal<string | null>(null);
  const [period, setPeriod] = createSignal<string | null>("2026-05-20");
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div class="flex w-full max-w-sm flex-col gap-6">
      <Field>
        <FieldLabel>Date of shipment</FieldLabel>
        <DatePicker
          value={shipping()}
          onValueChange={(date) => setShipping(date?.toString() ?? null)}
          minValue={today}
        />
        <FieldDescription>The dates are not available.</FieldDescription>
      </Field>

      <Field invalid>
        <FieldLabel>Date of payment</FieldLabel>
        <DatePicker placeholder="Not yet selected" />
        <FieldError>You can’t send a paycheck without a date.</FieldError>
      </Field>

      <Field>
        <FieldLabel>Report date</FieldLabel>
        <DatePicker
          value={period()}
          onValueChange={(date) => setPeriod(date?.toString() ?? null)}
          clearable={false}
        />
        <FieldDescription>The basement is off: the date is chosen but not dropped.</FieldDescription>
      </Field>

      <Field disabled>
        <FieldLabel>Closing date</FieldLabel>
        <DatePicker defaultValue="2026-05-20" />
        <FieldDescription>The period is closed, the date is only for reading.</FieldDescription>
      </Field>
    </div>
  );
}
