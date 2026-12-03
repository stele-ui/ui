import { createSignal } from "solid-js";
import { Switch, SwitchControl, SwitchDescription, SwitchLabel, SwitchThumb } from "@stele-ui/ui";

/**
 * Переключатели приватности: трек с бегунком и подписью. Первый тумблер
 * собран вручную, второй отдаёт бегунок `SwitchControl` по умолчанию.
 */
export default function SwitchDemo() {
  const [telemetry, setTelemetry] = createSignal(true);
  const [beta, setBeta] = createSignal(false);

  return (
    <div class="flex w-full max-w-md flex-col gap-5">
      <Switch checked={telemetry()} onChange={setTelemetry}>
        <SwitchControl>
          <SwitchThumb />
        </SwitchControl>
        <div class="grid gap-1">
          <SwitchLabel>Анонимная статистика</SwitchLabel>
          <SwitchDescription>Помогает понять, какие экраны тормозят.</SwitchDescription>
        </div>
      </Switch>

      <Switch checked={beta()} onChange={setBeta}>
        <SwitchControl />
        <div class="grid gap-1">
          <SwitchLabel>Бета-функции</SwitchLabel>
          <SwitchDescription>Ранний доступ к тому, что ещё не готово.</SwitchDescription>
        </div>
      </Switch>

      <p class="text-sm text-muted-foreground">
        Статистика: {telemetry() ? "включена" : "выключена"}, бета-режим:{" "}
        {beta() ? "включён" : "выключен"}
      </p>
    </div>
  );
}
