import { createSignal } from "solid-js";
import { DatePicker, Field, FieldDescription, FieldError, FieldLabel } from "@stele-ui/ui";

export default function DatePickerDemo() {
  const [shipping, setShipping] = createSignal<string | null>(null);
  const [period, setPeriod] = createSignal<string | null>("2026-05-20");
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div class="flex w-full max-w-sm flex-col gap-6">
      <Field>
        <FieldLabel>Дата отгрузки</FieldLabel>
        <DatePicker
          value={shipping()}
          onValueChange={(date) => setShipping(date?.toString() ?? null)}
          minValue={today}
        />
        <FieldDescription>Прошедшие даты недоступны.</FieldDescription>
      </Field>

      <Field invalid>
        <FieldLabel>Дата платежа</FieldLabel>
        <DatePicker placeholder="Пока не выбрана" />
        <FieldError>Без даты платёж не отправить.</FieldError>
      </Field>

      <Field>
        <FieldLabel>Дата отчёта</FieldLabel>
        <DatePicker
          value={period()}
          onValueChange={(date) => setPeriod(date?.toString() ?? null)}
          clearable={false}
        />
        <FieldDescription>Подвал выключен: дату выбирают, но не сбрасывают.</FieldDescription>
      </Field>

      <Field disabled>
        <FieldLabel>Дата закрытия периода</FieldLabel>
        <DatePicker defaultValue="2026-05-20" />
        <FieldDescription>Период закрыт — дата только для чтения.</FieldDescription>
      </Field>
    </div>
  );
}
