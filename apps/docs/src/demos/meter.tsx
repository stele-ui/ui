import { Meter } from "@stele-ui/ui";

export default function MeterDemo() {
  return (
    <div class="flex w-full max-w-md flex-col gap-6">
      {/* The less download, the better: Optimum below the lower threshold. */}
      <Meter label="Loading Disk" unit="%" value={92} low={60} high={85} optimum={30} />

      {/* The more free memory, the better: Optimum above the upper threshold. */}
      <Meter
        label="Free memory"
        unit="GB"
        value={6}
        min={0}
        max={32}
        low={8}
        high={24}
        optimum={28}
      />

      {/* The norm is inside the corridor, and the exit beyond the threshold is considered a deviation. */}
      <Meter
        label="Shell temperature"
        unit="°C"
        value={54}
        min={0}
        max={100}
        low={40}
        high={75}
        optimum={55}
      />

      {/* Scale limit: no fill, maximum full
          The track. The right status is set the threshold. */}
      <div class="flex flex-col gap-6">
        <Meter
          label="Line for assembly"
          unit="objectives"
          value={0}
          min={0}
          max={50}
          low={10}
          high={30}
          optimum={0}
        />
        <Meter label="Artifacts Warehouse" unit="%" value={100} low={60} high={85} optimum={30} />
      </div>

      {/* Without threshold meter, it always shows the norm — it’s an honest “just value“ regime. */}
      <Meter label="Charging level" unit="%" value={64} />
    </div>
  );
}
