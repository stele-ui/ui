import { For, createSignal } from "solid-js";
import {
  RadioGroup,
  RadioGroupDescription,
  RadioGroupItem,
  RadioGroupItemControl,
  RadioGroupItemDescription,
  RadioGroupItemIndicator,
  RadioGroupItemLabel,
  RadioGroupLabel,
} from "@stele-ui/ui";

const PLANS = [
  { value: "personal", label: "Personal", hint: "One developer, his projects." },
  { value: "team", label: "Command", hint: "Up to ten people and general settings." },
  { value: "company", label: "Corporate", hint: "ISO, audit and private registry." },
];

/** Tariff choice: Group heading, description and three points with clues. */
export default function RadioGroupDemo() {
  const [plan, setPlan] = createSignal("team");

  return (
    <div class="flex w-full max-w-md flex-col gap-3">
      <RadioGroup value={plan()} onChange={setPlan}>
        <RadioGroupLabel>Tariff</RadioGroupLabel>
        <RadioGroupDescription>You can change it any time.</RadioGroupDescription>

        <For each={PLANS}>
          {(item) => (
            <RadioGroupItem value={item.value}>
              <RadioGroupItemControl>
                <RadioGroupItemIndicator />
              </RadioGroupItemControl>
              <div class="grid gap-1">
                <RadioGroupItemLabel>{item.label}</RadioGroupItemLabel>
                <RadioGroupItemDescription>{item.hint}</RadioGroupItemDescription>
              </div>
            </RadioGroupItem>
          )}
        </For>
      </RadioGroup>

      <p class="text-sm text-muted-foreground">
        The tariff is selected: {PLANS.find((item) => item.value === plan())?.label ?? "not selected"}
      </p>
    </div>
  );
}
