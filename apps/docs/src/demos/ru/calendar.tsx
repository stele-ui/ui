import { createSignal } from "solid-js";
import { Calendar } from "@stele-ui/ui";

export default function CalendarDemo() {
  // Значение можно держать обычной ISO-строкой — календарь принимает и её.
  const [value, setValue] = createSignal<string | null>("2026-05-15");

  return (
    <div class="flex flex-wrap items-start gap-6">
      <Calendar
        value={value()}
        onValueChange={(date) => setValue(date.toString())}
        // 18 и 19 мая — занятые слоты: дни перечёркнуты и не выбираются.
        isDateUnavailable={(date) => {
          const iso = date.toString();
          return iso === "2026-05-18" || iso === "2026-05-19";
        }}
      />

      {/* Без значения календарь открывается на сегодняшнем месяце:
          рамка вокруг числа — «сегодня», инверсия — «выбрано». */}
      <Calendar />

      <div class="flex flex-col gap-2">
        <span class="label-mono">выбранная дата</span>
        <span class="mono text-sm text-foreground">{value() ?? "—"}</span>
        <span class="max-w-56 text-sm text-muted-foreground">
          Месяц и год выбираются списками в шапке, стрелки листают по одному месяцу и гаснут на
          границах диапазона.
        </span>
      </div>
    </div>
  );
}
