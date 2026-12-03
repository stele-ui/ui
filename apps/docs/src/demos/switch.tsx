import { createSignal } from "solid-js";
import { Switch, SwitchControl, SwitchDescription, SwitchLabel, SwitchThumb } from "@stele-ui/ui";

/**
 * Privateity switches: track with runner and signature
 * Hand-held, second hand-held runner `SwitchControl` default.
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
          <SwitchLabel>Anonymous statistics</SwitchLabel>
          <SwitchDescription>It helps us understand the screens that are slowing down.</SwitchDescription>
        </div>
      </Switch>

      <Switch checked={beta()} onChange={setBeta}>
        <SwitchControl />
        <div class="grid gap-1">
          <SwitchLabel>Beta features</SwitchLabel>
          <SwitchDescription>Early access to what’s not ready.</SwitchDescription>
        </div>
      </Switch>

      <p class="text-sm text-muted-foreground">
        Statistics: {telemetry() ? "included" : "off"}, beta mode:{" "}
        {beta() ? "enabled" : "off"}
      </p>
    </div>
  );
}
