import { createSignal } from "solid-js";
import { Button, Progress } from "@stele-ui/ui";

export default function ProgressDemo() {
  const [value, setValue] = createSignal(35);

  const add = (step: number) => setValue((current) => Math.min(100, current + step));

  return (
    <div class="flex w-full max-w-md flex-col gap-6">
      <Progress value={value()} label="Loading file Steel-ui-0.2.zip" showValue />

      <div class="flex flex-wrap gap-2">
        <Button size="sm" onClick={() => add(15)}>
          +15%
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setValue(0)}>
          Reset
        </Button>
      </div>

      {/* The range is at zero filling, 100 full
          The track. Both cases are the most crumbling, so they stand separately. */}
      <div class="flex flex-col gap-4">
        <Progress value={0} label="The line is empty" showValue />
        <Progress value={100} label="Compilation of documentation" showValue />
      </div>

      {/* The length is unknown: the stripe pulsates and doesn’t lie about interest. */}
      <Progress indeterminate label="Looking for an update" />

      {/* The range is not interest, but the steps of the pipline. */}
      <Progress value={3} min={0} max={7} label="Pipline steps" size="lg" showValue />
      <Progress value={2} min={0} max={7} label="Thick strip" size="sm" showValue />
    </div>
  );
}
