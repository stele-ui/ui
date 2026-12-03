import { Chart, Stat } from "@stele-ui/ui";

export default function StatDemo() {
  return (
    <div class="grid gap-6 md:grid-cols-3">
      <Stat label="Visits" value={12480} delta={4.2} deltaLabel="during the week" />
      <Stat label="Response time" value="118 ms" delta={-6.5} deltaLabel="by last week" />
      <Stat
        label="Refusals"
        value="1,8 %"
        delta={0.3}
        deltaLabel="24 hours"
        tone="muted"
        hint="Growth is not significant: sample is small"
      />
      <Stat label="Installations" value={312} delta={12} deltaLabel="monthly" class="md:col-span-2">
        <Chart
          data={[
            { label: "Feb", value: 180 },
            { label: "Mar", value: 224 },
            { label: "Apr", value: 312 },
          ]}
          type="bar"
          height={96}
          tone="muted"
          label="Monthly installation"
        />
      </Stat>
    </div>
  );
}
