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
  { value: "personal", label: "Личный", hint: "Один разработчик, свои проекты." },
  { value: "team", label: "Командный", hint: "До десяти человек и общие настройки." },
  { value: "company", label: "Корпоративный", hint: "SSO, аудит и приватный реестр." },
];

/** Выбор тарифа: заголовок группы, описание и три пункта с подсказками. */
export default function RadioGroupDemo() {
  const [plan, setPlan] = createSignal("team");

  return (
    <div class="flex w-full max-w-md flex-col gap-3">
      <RadioGroup value={plan()} onChange={setPlan}>
        <RadioGroupLabel>Тариф</RadioGroupLabel>
        <RadioGroupDescription>Можно сменить в любой момент.</RadioGroupDescription>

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
        Выбран тариф: {PLANS.find((item) => item.value === plan())?.label ?? "не выбран"}
      </p>
    </div>
  );
}
