import { createSignal } from "solid-js";
import { Calendar } from "@stele-ui/ui";

export default function CalendarDemo() {
  // The value can be kept in the normal ISO line, and the calendar takes it.
  const [value, setValue] = createSignal<string | null>("2026-05-15");

  return (
    <div class="flex flex-wrap items-start gap-6">
      <Calendar
        value={value()}
        onValueChange={(date) => setValue(date.toString())}
        // May 18 and 19 are busy slots: days are crossed and no choice is made.
        isDateUnavailable={(date) => {
          const iso = date.toString();
          return iso === "2026-05-18" || iso === "2026-05-19";
        }}
      />

      {/* Without importance, the calendar opens for today:
          The frame around the number is “today“, and the inversion is “chosen“. */}
      <Calendar />

      <div class="flex flex-col gap-2">
        <span class="label-mono">selected date</span>
        <span class="mono text-sm text-foreground">{value() ?? "—"}</span>
        <span class="max-w-56 text-sm text-muted-foreground">
          Month and year are chosen by hat lists, arrows are flailed for one month and are lost for one month
          The range limits.
        </span>
      </div>
    </div>
  );
}
